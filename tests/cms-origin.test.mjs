import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tsImport } from 'tsx/esm/api';
const { sameOrigin } = await tsImport('../src/lib/cms/origin.ts', import.meta.url);
test('origin validation uses browser-facing host without accepting cross-site requests', () => {
  const req = (origin) =>
    new Request('http://localhost:3001/api/admin/login', {
      headers: { host: '127.0.0.1:3001', ...(origin ? { origin } : {}) },
    });
  assert.equal(sameOrigin(req('http://127.0.0.1:3001')), true);
  for (const bad of [
    'https://example.com',
    'http://127.0.0.1:3002',
    'https://127.0.0.1:3001',
    'null',
    'http://127.0.0.1:3001/evil',
    'http://127.0.0.1:3001?x=1',
    '',
  ])
    assert.equal(sameOrigin(req(bad)), false, bad);
});
