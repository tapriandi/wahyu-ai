import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/gemini.js';

function response() {
  return {
    code: 200, headers: {}, body: null,
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

// Jalankan serial: environment dan fetch dipulihkan setelah pemeriksaan.
test('Gemini proxy: method, config, validation, payload size, upstream and timeout', async () => {
  const oldKey = process.env.GEMINI_API_KEY;
  const oldFetch = globalThis.fetch;
  const call = async (body, method = 'POST') => {
    const res = response();
    await handler({ method, body }, res);
    return res;
  };
  const valid = {
    contents: [{ parts: [{ text: 'Extract profile' }, { inlineData: { mimeType: 'image/png', data: 'aGVsbG8=' } }] }],
    generationConfig: { responseSchema: { type: 'OBJECT' } },
  };
  try {
    assert.equal((await call({}, 'GET')).code, 405);
    delete process.env.GEMINI_API_KEY;
    assert.equal((await call(valid)).code, 503);
    process.env.GEMINI_API_KEY = 'test-key';
    assert.equal((await call('{')).code, 400);
    assert.equal((await call({})).code, 400);
    assert.equal((await call('x'.repeat(4_000_001))).code, 413);
    const invalid = structuredClone(valid);
    invalid.contents[0].parts[1].inlineData.mimeType = 'text/html';
    assert.equal((await call(invalid)).code, 400);
    globalThis.fetch = async (url, options) => {
      assert.equal(options.headers['x-goog-api-key'], 'test-key');
      assert.ok(!url.includes('test-key'));
      assert.equal(JSON.parse(options.body).generationConfig.maxOutputTokens, 2048);
      return { ok: true, json: async () => ({ candidates: [] }) };
    };
    assert.deepEqual((await call(valid)).body, { candidates: [] });
    globalThis.fetch = async () => ({ ok: false, status: 429 });
    assert.equal((await call(valid)).code, 429);
    globalThis.fetch = async () => { throw Object.assign(new Error(), { name: 'TimeoutError' }); };
    assert.equal((await call(valid)).code, 504);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldKey;
  }
});
