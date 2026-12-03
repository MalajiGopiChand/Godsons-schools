import Link from 'next/link';
export default function NotFound() {
  return (
    <main id="main" className="not-found container">
      <span className="eyebrow">LET’S FIND YOUR WAY</span>
      <h1>
        A little detour.
        <br />A new discovery.
      </h1>
      <p>
        The page you’re looking for isn’t here. Explore the school or use search to find what you
        need.
      </p>
      <div>
        <Link prefetch={false} href="/" className="button button-blue">
          Go to school home
        </Link>
        <Link prefetch={false} href="/search" className="button button-outline">
          Search the website
        </Link>
      </div>
    </main>
  );
}
