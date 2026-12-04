// Next may normalize request.url to the internal server hostname. Host retains
// the browser-facing authority (including its port) on both localhost and Vercel.
export function sameOrigin(request: Request) {
  try {
    const origin = new URL(request.headers.get('origin') || '');
    const url = new URL(request.url);
    const protocol = process.env.VERCEL ? 'https:' : url.protocol;
    const host = request.headers.get('host') || url.host;
    return (
      origin.origin === protocol + '//' + host &&
      origin.pathname === '/' &&
      !origin.search &&
      !origin.hash
    );
  } catch {
    return false;
  }
}
