// Content delivery may expose a weak HTTP ETag. Conditional writes need the
// canonical storage ETag, paired with the same version of the JSON body.
function version(etag: string) {
  return etag.trim().replace(/^W\//, '');
}
export async function coherentSnapshot<T>(
  read: () => Promise<{ value: T; etag: string } | null>,
  metadata: () => Promise<{ etag: string }>,
) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const snapshot = await read();
    if (!snapshot) return null;
    const canonical = await metadata();
    if (snapshot.etag && version(snapshot.etag) === version(canonical.etag))
      return { ...snapshot, etag: canonical.etag };
  }
  throw new Error('Storage changed while reading.');
}
