import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tsImport } from 'tsx/esm/api';
const { coherentSnapshot } = await tsImport('../src/lib/cms/snapshot.ts', import.meta.url);
test('weak delivery ETags use the canonical ETag for a conditional write', async () => {
  const snapshot = await coherentSnapshot(
    async () => ({ value: { revision: 7 }, etag: 'W/"version-7"' }),
    async () => ({ etag: '"version-7"' }),
  );
  assert.deepEqual(snapshot, { value: { revision: 7 }, etag: '"version-7"' });
});
test('a concurrent change never pairs a stale body with a newer write ETag', async () => {
  let reads = 0;
  const snapshot = await coherentSnapshot(
    async () => {
      reads++;
      return { value: { revision: reads }, etag: 'W/"version-' + reads + '"' };
    },
    async () => ({ etag: '"version-2"' }),
  );
  assert.equal(reads, 2);
  assert.equal(snapshot.value.revision, 2);
  await assert.rejects(
    coherentSnapshot(
      async () => ({ value: { revision: 1 }, etag: '"old"' }),
      async () => ({ etag: '"new"' }),
    ),
    /Storage changed/,
  );
});
