const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { run } = require('./noted.cjs');

const jpeg = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAAMAAgBAREA/8QAFQABAQAAAAAAAAAAAAAAAAAABgn/xAAfEAACAwEBAAIDAAAAAAAAAAABAgMEBQYRAAcSEyP/2gAIAQEAAD8AoS3Y9F9ddicX7Gvi9zHR6P4c/wBEYkiFC1PJ/PKvBAEX1mCVbPgEvqQS+WP1SXH2xj5HQ5NzB38unp5mjBJVuUrkCzQWYXUq8ckbgq6MpIKkEEEg/P/Z', 'base64');

async function setup(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'noted-cli-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const sample = path.join(dir, 'sample.jpg'), text = path.join(dir, 'notes.txt'), out = path.join(dir, 'notes.pdf');
  await fs.writeFile(sample, jpeg);
  await fs.writeFile(text, 'Short synthetic note.\nSecond line.');
  return { out, args: ['--sample', sample, '--text', text, '--out', out] };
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
  await run(args, { env: { OPENAI_API_KEY: 'fake-test-only' }, request, log() {} });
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
