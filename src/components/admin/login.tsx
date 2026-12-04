'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LockKeyhole, Eye, EyeOff, LoaderCircle } from 'lucide-react';
export function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [visible, setVisible] = useState(false);
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Please try again.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Could not connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main id="main" className="admin-login">
      <div className="admin-login-story">
        <Link href="/">
          <Image
            src="/images/legacy/images-image-logo.jpg"
            alt="Godson Public School"
            width={110}
            height={75}
          />
        </Link>
        <span className="eyebrow light">GODSON PUBLIC SCHOOL</span>
        <h1>
          Your school.
          <br />
          Your stories.
          <br />
          Your website.
        </h1>
        <p>One place to keep every page, photograph and school update in good hands.</p>
        <small>Website administration · Chennai</small>
      </div>
      <section className="admin-login-panel">
        <div className="admin-login-card">
          <span className="admin-lock">
            <LockKeyhole size={24} />
          </span>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your school.</h2>
          <p>Use your administrator account to manage the website.</p>
          <form onSubmit={submit}>
            <label>
              Email address
              <input
                name="email"
                type="email"
                defaultValue="godsonsschool@gamail.com"
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <span className="admin-password-input">
                <input
                  name="password"
                  type={visible ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  maxLength={128}
                />
                <button
                  type="button"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible((v) => !v)}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            {error ? (
              <p className="admin-error" role="alert">
                {error}
              </p>
            ) : null}
            <button className="button button-blue" type="submit" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle className="spin" size={18} />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
          <Link href="/" className="admin-back">
            Return to the school website
          </Link>
          <p className="admin-login-note">
            Your session is protected. Changes are published only when you choose to publish them.
          </p>
        </div>
      </section>
    </main>
  );
}
