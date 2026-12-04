const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { run } = require('./noted.cjs');
const { benchmarkCase } = require('./experiments/benchmark-jev.cjs');

const jpeg = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAAMAAgBAREA/8QAFQABAQAAAAAAAAAAAAAAAAAABgn/xAAfEAACAwEBAAIDAAAAAAAAAAABAgMEBQYRAAcSEyP/2gAIAQEAAD8AoS3Y9F9ddicX7Gvi9zHR6P4c/wBEYkiFC1PJ/PKvBAEX1mCVbPgEvqQS+WP1SXH2xj5HQ5NzB38unp5mjBJVuUrkCzQWYXUq8ckbgq6MpIKkEEEg/P/Z', 'base64');

async function setup(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'noted-cli-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const sample = path.join(dir, 'sample.jpg'), text = path.join(dir, 'notes.txt'), out = path.join(dir, 'notes.pdf');
  await fs.writeFile(sample, jpeg);
  await fs.writeFile(text, 'Short synthetic note.\nSecond line.');
  return { dir, sample, text, out, args: ['--sample', sample, '--text', text, '--out', out] };
}

function mock(transcription) {
  const routes = [];
  return { routes, request: async (url, { headers, body, redirect }) => {
    routes.push(url);
    assert.equal(headers.Authorization, 'Bearer fake-test-only');
    assert.equal(redirect, 'error');
    if (url.endsWith('/images/edits')) {
      assert.ok(body.get('prompt').includes('Short synthetic note.'));
      assert.equal(body.get('image').type, 'image/jpeg');
      assert.equal(body.get('output_format'), 'jpeg');
      return Response.json({ data: [{ b64_json: jpeg.toString('base64') }] });
    }
    const payload = JSON.parse(body);
    assert.equal(payload.store, false);
    assert.ok(payload.input[0].content[1].image_url.startsWith('data:image/jpeg;base64,'));
    return Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: transcription }] }] });
  }};
}

test('CLI sends one edit and one readback, then embeds the generated JPEG', async t => {
  const { args, out } = await setup(t);
  const { request, routes } = mock('Short synthetic note. Second line.');
  await run(args, { env: { OPENAI_API_KEY: 'fake-test-only', TYPESAFE_API_KEY: 'unused-key' }, request, log() {} });
  const pdf = await fs.readFile(out);
  if (process.platform !== 'win32') assert.equal((await fs.stat(out)).mode & 0o077, 0);
  assert.match(pdf.toString('latin1'), /^%PDF-1\.4/);
  assert.ok(pdf.includes(jpeg));
  const xref = Number(/startxref\n(\d+)/.exec(pdf.toString('latin1'))[1]);
  assert.equal(pdf.subarray(xref, xref + 4).toString(), 'xref');
  assert.deepEqual(routes, ['https://api.openai.com/v1/images/edits', 'https://api.openai.com/v1/responses']);
  await assert.rejects(run(args, { env: { OPENAI_API_KEY: 'fake-test-only' }, request }), /already exists/);
  assert.equal(routes.length, 2);
});

test('verification failure leaves no PDF and does not retry paid calls', async t => {
  const { args, out } = await setup(t);
  const { request, routes } = mock('Wrong words.');
  await assert.rejects(run(args, { env: { OPENAI_API_KEY: 'fake-test-only' }, request }), /did not pass text verification/);
  await assert.rejects(fs.access(out), { code: 'ENOENT' });
  assert.equal(routes.length, 2);
});

test('help and missing credentials do not call OpenAI', async t => {
  const { args } = await setup(t);
  const request = () => assert.fail('Unexpected API call');
  await run(['--help'], { env: {}, request, log: text => assert.match(text, /Usage: noted/) });
  await assert.rejects(run(args, { env: {}, request }), /Set OPENAI_API_KEY/);
});

const jevEnv = { OPENAI_API_KEY: 'openai-test-only', TYPESAFE_API_KEY: 'typesafe-test-only' };
const jevRoute = 'https://api.typesafe.ai/v1/systemone';
const imageRoute = 'https://api.openai.com/v1/images/edits';
const readbackRoute = 'https://api.openai.com/v1/responses';

// These bytes exercise JPEG header checks in the mock. The API never sees them.
const referenceJpeg = Buffer.from(jpeg);
const frame = referenceJpeg.indexOf(Buffer.from([0xff, 0xc0]));
referenceJpeg.writeUInt16BE(1024, frame + 5);
referenceJpeg.writeUInt16BE(1024, frame + 7);
const draftJpeg = Buffer.concat([referenceJpeg.subarray(0, 2), Buffer.from([0xff, 0xfe, 0, 3, 1]), referenceJpeg.subarray(2)]);
const revisedJpeg = Buffer.concat([referenceJpeg.subarray(0, 2), Buffer.from([0xff, 0xfe, 0, 3, 2]), referenceJpeg.subarray(2)]);

function mockJev(scores, transcriptions = ['Short synthetic note. Second line.']) {
  const routes = [];
  const prompts = [];
  let lastImage = draftJpeg;
  let review = 0;
  let readback = 0;
  const request = async (url, { headers, body, redirect }) => {
    routes.push(url);
    assert.equal(redirect, 'error');
    assert.equal(headers.Authorization, url === jevRoute ? 'Bearer typesafe-test-only' : 'Bearer openai-test-only');
    if (url === jevRoute) {
      assert.equal(headers['TypeSafe-Danger-Zone-Images'], 'true');
      const payload = JSON.parse(body);
      assert.equal(payload.model, 'jev-1.14.0');
      assert.equal(payload.state.expected, 'Short synthetic note.\nSecond line.');
      assert.equal(payload.assets[payload.state.reference].data_base64, referenceJpeg.toString('base64'));
      assert.equal(payload.assets[payload.state.generated].data_base64, lastImage.toString('base64'));
      const questions = ['similarity', 'naturalVariation', 'legibility', 'math', 'artifacts'];
      assert.deepEqual(Object.keys(payload.questions), questions);
      assert.ok(Object.values(payload.questions).every(question => question.type === 'noul'));
      assert.ok(review < scores.length, 'Unexpected extra Jev evaluation');
      const result = scores[review++];
      if (typeof result === 'number') return new Response('private upstream error', { status: result });
      const answers = Object.fromEntries(questions.map(name => [name, { type: 'noul', noul: result[name] ?? 0.95 }]));
      return Response.json({ answers, model: 'jev-1.14.0', usage: { input_tokens: 1200, output_tokens: 10 } });
    }
    if (url === imageRoute) {
      prompts.push(body.get('prompt'));
      if (prompts.length === 1) {
        assert.deepEqual(Buffer.from(await body.get('image').arrayBuffer()), referenceJpeg);
      } else {
        const [target, reference] = body.getAll('image[]');
        assert.deepEqual(Buffer.from(await target.arrayBuffer()), lastImage);
        assert.deepEqual(Buffer.from(await reference.arrayBuffer()), referenceJpeg);
        lastImage = revisedJpeg;
      }
      return Response.json({ data: [{ b64_json: lastImage.toString('base64') }] });
    }
    assert.equal(url, readbackRoute);
    const payload = JSON.parse(body);
    assert.equal(payload.store, false);
    assert.equal(payload.input[0].content[1].image_url, 'data:image/jpeg;base64,' + lastImage.toString('base64'));
    assert.ok(readback < transcriptions.length, 'Unexpected extra OCR request');
    return Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: transcriptions[readback++] }] }] });
  };
  return { request, routes, prompts };
}

test('paired benchmark shares the initial image and Jev only exports the checked refinement', async t => {
  const { dir, sample, text } = await setup(t);
  await fs.writeFile(sample, referenceJpeg);
  const { request, routes, prompts } = mockJev([{ naturalVariation: 0.1 }, {}], Array(2).fill('Short synthetic note. Second line.'));
  const directory = path.join(dir, 'benchmark');
  const report = await benchmarkCase({ sample, source: text, directory, env: jevEnv, request });
  assert.deepEqual(routes, [imageRoute, readbackRoute, jevRoute, imageRoute, jevRoute, readbackRoute]);
  assert.match(prompts[1], /slightly less regular/);
  assert.equal(report.baseline.generationCalls, 1);
  assert.equal(report.jev.generationCalls, 2);
  assert.equal(report.jev.actualProviderCalls, 4);
  assert.equal(report.jev.calls[0].replayed, true);
  assert.equal(report.jev.calls.filter(call => call.kind === 'jev').reduce((sum, call) => sum + call.inputTokens, 0), 2400);
  assert.ok(report.baseline.exported && report.jev.exported);
  assert.deepEqual(await fs.readFile(path.join(directory, `${report.baseline.label}.jpg`)), draftJpeg);
  assert.deepEqual(await fs.readFile(path.join(directory, `${report.jev.label}.jpg`)), revisedJpeg);
  assert.ok((await fs.readFile(path.join(directory, `${report.jev.label}.pdf`))).includes(revisedJpeg));
});

test('Jev never bypasses the exact text check', async t => {
  const { sample, args, out } = await setup(t);
  await fs.writeFile(sample, referenceJpeg);
  const { request, routes, prompts } = mockJev([{}, {}, {}], ['Wrong number 2.', 'Wrong number 3.', 'Wrong number 4.']);
  await assert.rejects(run([...args, '--jev'], { env: jevEnv, request }), /did not pass text verification/);
  assert.match(prompts[1], /Correct the transcription/);
  assert.equal(routes.filter(url => url === imageRoute).length, 3);
  await assert.rejects(fs.access(out), { code: 'ENOENT' });
});

test('Jev failures stop at the retry limit, with no export on uncertainty or service errors', async t => {
  for (const [name, scores, error, generations] of [
    ['retry limit', Array(3).fill({ math: 0.1 }), /after two refinements/, 3],
    ['uncertain', [{ similarity: 0.5 }], /Jev was uncertain/, 1],
    ['provider error', [402], /^Jev returned HTTP 402\. No PDF written\.$/, 1],
  ]) {
    await t.test(name, async subtest => {
      const { sample, args, out } = await setup(subtest);
      await fs.writeFile(sample, referenceJpeg);
      const { request, routes } = mockJev(scores);
      await assert.rejects(run([...args, '--jev'], { env: jevEnv, request }), { message: error });
      assert.equal(routes.filter(url => url === imageRoute).length, generations);
      assert.ok(!routes.includes(readbackRoute));
      await assert.rejects(fs.access(out), { code: 'ENOENT' });
    });
  }
});

test('Jev opt-in validates its key and reference before any network call', async t => {
  const { args } = await setup(t);
  const request = () => assert.fail('Unexpected API call');
  await assert.rejects(run([...args, '--jev'], { env: { OPENAI_API_KEY: 'fake-test-only' }, request }), /TYPESAFE_API_KEY/);
  await assert.rejects(run([...args, '--jev'], { env: jevEnv, request }), /280–1568 pixels/);
});
