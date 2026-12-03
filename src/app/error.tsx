'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="not-found container">
      <span className="eyebrow">LET’S TRY THAT AGAIN</span>
      <h1>A small interruption.</h1>
      <p>This page could not load. Please try again, or contact the school on 044 25656611.</p>
      <button className="button button-blue" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
