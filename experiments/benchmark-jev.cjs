const { randomInt } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { run } = require('../noted.cjs');

const routes = new Map([
  ['https://api.openai.com/v1/images/edits', 'generate'],
  ['https://api.openai.com/v1/responses', 'readback'],
  ['https://api.typesafe.ai/v1/systemone', 'jev'],
]);

async function benchmarkCase({ sample, source, directory, env, request = globalThis.fetch }) {
  let draft;
  const order = randomInt(2) === 0 ? ['baseline', 'jev'] : ['jev', 'baseline'];
  await fs.mkdir(directory, { mode: 0o700 });

  async function measure(name) {
    const calls = [];
    const label = order.indexOf(name) === 0 ? 'A' : 'B';
    let image;
    async function track(url, options) {
      const kind = routes.get(url);
      if (!kind) throw Error('Unexpected API route in benchmark.');
      const started = performance.now();
      const replayed = name === 'jev' && kind === 'generate' && calls.length === 0;
      let response, data;
      try {
        if (replayed) {
          data = draft.data;
          response = Response.json(data);
        } else {
          response = await request(url, options);
          data = await response.clone().json().catch(() => null);
        }
      } finally {
        const scores = kind === 'jev' && data?.answers && Object.fromEntries(
          Object.entries(data.answers).filter(([, answer]) => Number.isFinite(answer?.noul))
            .map(([question, answer]) => [question, answer.noul]),
        );
        calls.push({
          kind, replayed, status: response?.status ?? null,
          ms: replayed ? draft.ms : Math.round(performance.now() - started),
          model: data?.model ?? null,
          inputTokens: data?.usage?.input_tokens ?? null,
          outputTokens: data?.usage?.output_tokens ?? null,
          ...(scores ? { scores } : {}),
        });
      }
      if (kind === 'generate' && response.ok && typeof data?.data?.[0]?.b64_json === 'string') {
        image = Buffer.from(data.data[0].b64_json, 'base64');
        if (name === 'baseline') draft = { data, ms: calls.at(-1).ms };
      }
      return response;
    }

    const args = ['--sample', sample, '--text', source, '--out', path.join(directory, `${label}.pdf`)];
    if (name === 'jev') args.push('--jev');
    const started = performance.now();
    let error = null;
    try { await run(args, { env, request: track, log() {} }); }
    catch (failure) { error = failure.message; }
    const replayMs = calls.filter(call => call.replayed).reduce((total, call) => total + call.ms, 0);
    const pipelineMs = Math.round(performance.now() - started) + replayMs;
    if (image) await fs.writeFile(path.join(directory, `${label}.jpg`), image, { flag: 'wx', mode: 0o600 });
    return {
      label, exported: error === null, error, pipelineMs, calls,
      generationMs: calls.filter(call => call.kind === 'generate').reduce((total, call) => total + call.ms, 0),
      generationCalls: calls.filter(call => call.kind === 'generate').length,
      actualProviderCalls: calls.filter(call => !call.replayed).length,
      manualReprompts: 0,
    };
  }

  const baseline = await measure('baseline');
  return { baseline, jev: draft ? await measure('jev') : null };
}

async function main() {
  const [manifest, destination] = process.argv.slice(2);
  if (!manifest || !destination) throw Error('Usage: node experiments/benchmark-jev.cjs cases.json new-output-directory');
  const env = process.env;
  if (!env.OPENAI_API_KEY?.trim() || !env.TYPESAFE_API_KEY?.trim()) {
    throw Error('Set OPENAI_API_KEY and TYPESAFE_API_KEY in the environment before running a live benchmark.');
  }
  const cases = JSON.parse(await fs.readFile(manifest, 'utf8'));
  if (!Array.isArray(cases) || !cases.length || cases.some(item => typeof item?.sample !== 'string' || typeof item?.source !== 'string')) {
    throw Error('Provide a nonempty array of cases with sample and source file paths.');
  }
  const root = path.dirname(path.resolve(manifest));
  await fs.mkdir(destination, { mode: 0o700 });
  const results = [];
  for (const [index, item] of cases.entries()) {
    const sample = path.resolve(root, item.sample);
    const source = path.resolve(root, item.source);
    const folder = `case-${index + 1}`;
    const runResult = await benchmarkCase({ sample, source, directory: path.join(destination, folder), env });
    results.push({ folder, sample: item.sample, source: item.source, ...runResult });
  }
  const output = path.join(destination, 'report.json');
  await fs.writeFile(output, JSON.stringify({ results }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  console.log('Saved ' + output);
}

if (require.main === module) main().catch(error => {
  console.error('benchmark: ' + error.message);
  process.exitCode = 1;
});

module.exports = { benchmarkCase };
