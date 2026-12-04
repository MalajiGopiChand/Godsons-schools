/* eslint-disable @next/next/no-img-element -- Authenticated CMS thumbnails use the private media proxy directly. */
'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Images,
  GraduationCap,
  Settings,
  LogOut,
  Search,
  Upload,
  Check,
  Globe,
  Save,
  RotateCcw,
  History,
  Mail,
  Menu,
  X,
  BookOpen,
  PanelTop,
  Eye,
  Plus,
  Trash2,
  Download,
  LoaderCircle,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Layers,
  Link2,
} from 'lucide-react';
import type { CmsField, PublicCms, Enquiry } from '@/lib/cms/types';
import { RichEditor } from './rich-editor';

type State = {
  session: { email: string; csrf: string; mustChangePassword: boolean };
  revision: number;
  draft: PublicCms;
  published: PublicCms;
  defaults: PublicCms;
  pages: { route: string; title: string; description: string; visible: boolean }[];
  history: { id: string; date: string }[];
  audit: { date: string; action: string }[];
  enquiries: Enquiry[];
  storage: string;
  counts: { photographs: number; documents: number; albums: number };
  albums: { slug: string; title: string; images: string[] }[];
};
type Media = {
  id: string;
  name: string;
  href: string;
  type: string;
  size: number;
  original?: boolean;
};
type Section =
  | 'overview'
  | 'pages'
  | 'slides'
  | 'school'
  | 'navigation'
  | 'academics'
  | 'facilities'
  | 'media'
  | 'albums'
  | 'documents'
  | 'enquiries'
  | 'history'
  | 'settings';
const sections: [Section, string, typeof FileText][] = [
  ['overview', 'Overview', LayoutDashboard],
  ['pages', 'All website pages', FileText],
  ['slides', 'Homepage slides', PanelTop],
  ['school', 'School & contact', Globe],
  ['navigation', 'Menus & pathways', Link2],
  ['academics', 'Academics', GraduationCap],
  ['facilities', 'Facilities', BookOpen],
  ['media', 'Media library', Images],
  ['albums', 'Photo albums', Layers],
  ['documents', 'Documents', FileText],
  ['enquiries', 'Enquiries', Mail],
  ['history', 'Versions & activity', History],
  ['settings', 'Account & backups', Settings],
];
export function AdminDashboard() {
  const router = useRouter();
  const mediaDialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<State | null>(null),
    [section, setSection] = useState<Section>('overview'),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(''),
    [error, setError] = useState(''),
    [mobileMenu, setMobileMenu] = useState(false);
  const [route, setRoute] = useState('/'),
    [pageSearch, setPageSearch] = useState(''),
    [fieldSearch, setFieldSearch] = useState(''),
    [fieldKind, setFieldKind] = useState('all'),
    [fields, setFields] = useState<CmsField[]>([]),
    [previewKey, setPreviewKey] = useState(0),
    [mediaPicker, setMediaPicker] = useState<{
      onSelect: (href: string) => void;
      kind: 'images' | 'documents' | 'all';
    } | null>(null);
  useEffect(() => {
    if (mediaPicker) mediaDialog.current?.showModal();
  }, [mediaPicker]);
  const frame = useRef<HTMLIFrameElement>(null),
    observer = useRef<MutationObserver | null>(null),
    file = useRef<HTMLInputElement>(null),
    backupFile = useRef<HTMLInputElement>(null);
  const load = useCallback(async () => {
    const response = await fetch('/api/admin/content', { cache: 'no-store' });
    if (response.status === 401) {
      router.replace('/admin/login');
      return;
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load school content.');
    setState(data);
  }, [router]);
  useEffect(() => {
    Promise.resolve()
      .then(load)
      .catch((e) => setError(e.message));
    return () => observer.current?.disconnect();
  }, [load]);
  useEffect(() => {
    function leave(event: BeforeUnloadEvent) {
      if (dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    }
    window.addEventListener('beforeunload', leave);
    return () => window.removeEventListener('beforeunload', leave);
  }, [dirty]);
  async function request(path: string, body: unknown, method = 'POST') {
    if (!state) throw new Error('Please reload.');
    const response = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-cms-csrf': state.session.csrf },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'The change could not be completed.');
    return result;
  }
  function update(fn: (draft: PublicCms) => void) {
    setState((previous) => {
      if (!previous) return previous;
      const draft = structuredClone(previous.draft);
      fn(draft);
      return { ...previous, draft };
    });
    setDirty(true);
    setNotice('');
  }
  async function save() {
    if (!state) throw new Error('Please reload.');
    const result = await request(
      '/api/admin/content',
      { revision: state.revision, content: state.draft },
      'PUT',
    );
    setState((previous) => (previous ? { ...previous, revision: result.revision } : previous));
    setDirty(false);
    return result.revision as number;
  }
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  async function publish() {
    if (!window.confirm('Publish the saved website changes for all visitors?')) return;
    await run(async () => {
      const revision = await save();
      await request('/api/admin/content', { action: 'publish', revision });
      await load();
      setPreviewKey((n) => n + 1);
      setNotice('Your website changes are now published.');
    });
  }
  function chooseMedia(
    onSelect: (href: string) => void,
    kind: 'images' | 'documents' | 'all' = 'images',
  ) {
    setMediaPicker({ onSelect, kind });
  }
  function collectFields() {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    observer.current?.disconnect();
    const scan = () => {
      const map = new Map<string, CmsField>();
      for (const node of doc.querySelectorAll<HTMLElement>('[data-cms-fields]'))
        try {
          for (const field of JSON.parse(node.dataset.cmsFields || '[]') as CmsField[])
            map.set(field.key, field);
        } catch {}
      setFields([...map.values()]);
    };
    scan();
    previewDraft();
    observer.current = new MutationObserver(scan);
    observer.current.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-cms-fields'],
    });
    doc.addEventListener(
      'click',
      (event) => {
        if ((event.target as Element).closest('a')) event.preventDefault();
      },
      true,
    );
    doc.addEventListener('submit', (event) => event.preventDefault(), true);
  }
  const previewDraft = useCallback(() => {
    frame.current?.contentWindow?.postMessage(
      { type: 'godson-cms-preview', content: state?.draft },
      window.location.origin,
    );
  }, [state?.draft]);
  useEffect(() => {
    if (section === 'pages') previewDraft();
  }, [previewDraft, section]);
  async function uploadFile(chosen: File) {
    if (!state) return;
    setBusy(true);
    setError('');
    try {
      let candidate = chosen;
      if (chosen.type.startsWith('image/') && chosen.size > 3.8 * 1024 * 1024) {
        const image = await createImageBitmap(chosen);
        const ratio = Math.min(1, 2000 / image.width, 2000 / image.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * ratio);
        canvas.height = Math.round(image.height * ratio);
        canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/webp', 0.84),
        );
        image.close();
        if (blob)
          candidate = new File([blob], chosen.name.replace(/\.[^.]+$/, '.webp'), {
            type: 'image/webp',
          });
      }
      if (candidate.size > 4 * 1024 * 1024)
        throw new Error('Choose a PDF or photograph smaller than 4 MB.');
      const data = new FormData();
      data.set('file', candidate);
      const response = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'x-cms-csrf': state.session.csrf },
        body: data,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Upload failed.');
      setNotice('Your file was uploaded. Choose it from the media library to use it on a page.');
      setPreviewKey((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setBusy(false);
      if (file.current) file.current.value = '';
    }
  }
  async function changePassword(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (data.newPassword !== data.confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    await run(async () => {
      await request('/api/admin/password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        email: data.email,
      });
      await load();
      setNotice('Your sign-in details have been updated. Other sessions are signed out.');
      setSection('overview');
    });
  }
  function downloadBackup() {
    if (!state) return;
    const blob = new Blob(
      [
        JSON.stringify(
          { schema: 1, exportedAt: new Date().toISOString(), content: state.draft },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    );
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = 'godson-website-backup.json';
    anchor.click();
    URL.revokeObjectURL(href);
  }
  function go(next: Section) {
    setSection(next);
    setMobileMenu(false);
    setError('');
    setNotice('');
  }
  if (!state)
    return (
      <main id="main" className="admin-loading">
        <LoaderCircle className="spin" />
        <h1>Preparing your school dashboard…</h1>
        {error ? <p role="alert">{error}</p> : null}
      </main>
    );
  const mustChange = state.session.mustChangePassword;
  const active = mustChange ? 'settings' : section;
  const title = sections.find((s) => s[0] === active)?.[1] || 'School administration';
  const allPages = [
    ...state.pages,
    ...state.draft.extraAlbums
      .filter((a) => !state.pages.some((p) => p.route === '/gallery/albums/' + a.slug))
      .map((a) => ({
        route: '/gallery/albums/' + a.slug,
        title: a.title,
        description: a.title,
        visible: true,
      })),
  ];
  const pageMeta = state.draft.metadata[route] ||
    allPages.find((p) => p.route === route) || {
      title: 'School page',
      description: '',
      visible: true,
    };
  const list = fields.filter(
    (f) =>
      (fieldKind === 'all' ||
        (fieldKind === 'global'
          ? f.key.includes('|@global|')
          : fieldKind === f.kind && !f.key.includes('|@global|'))) &&
      (f.label + ' ' + f.value).toLowerCase().includes(fieldSearch.toLowerCase()),
  );
  const changeCollection = (name: keyof PublicCms['collections'], value: unknown) =>
    update((d) => {
      (d.collections as unknown as Record<string, unknown>)[name] = value;
    });
  return (
    <main
      id="main"
      className="admin-shell"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMobileMenu(false);
      }}
    >
      <aside id="admin-navigation" className={'admin-sidebar ' + (mobileMenu ? 'open' : '')}>
        <div className="admin-brand">
          <Image
            src="/images/legacy/images-image-logo.jpg"
            width={68}
            height={47}
            alt="Godson Public School"
          />
          <span>
            Godson<span>Website administration</span>
          </span>
          <button
            className="admin-menu-close"
            aria-label="Close admin navigation"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>
        <div className="admin-sidebar-label">YOUR SCHOOL WEBSITE</div>
        <nav aria-label="Administration">
          {sections.map(([id, label, Icon]) => (
            <button
              key={id}
              className={active === id ? 'active' : ''}
              onClick={() => go(id)}
              disabled={mustChange && id !== 'settings'}
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === 'enquiries' && state.enquiries.filter((e) => e.status === 'new').length ? (
                <small>{state.enquiries.filter((e) => e.status === 'new').length}</small>
              ) : null}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link href="/" target="_blank" prefetch={false}>
            <ExternalLink size={16} />
            View website
          </Link>
          <button
            onClick={() =>
              run(async () => {
                await request('/api/admin/logout', {});
                router.replace('/admin/login');
              })
            }
          >
            <LogOut size={16} />
            Sign out
          </button>
          <small>
            Signed in as
            <br />
            {state.session.email}
          </small>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <button
              className="admin-mobile-trigger"
              aria-label="Open admin navigation"
              aria-expanded={mobileMenu}
              aria-controls="admin-navigation"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>
            <span>GODSON PUBLIC SCHOOL</span>
            <span className="admin-top-divider">/</span>
            <strong>{title}</strong>
          </div>
          <div>
            <span className={'admin-save-state ' + (dirty ? 'dirty' : '')}>
              <span />
              {dirty ? 'Unpublished changes' : 'Content up to date'}
            </span>
            {!mustChange ? (
              <>
                <button
                  className="admin-button secondary"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await save();
                      setPreviewKey((n) => n + 1);
                      setNotice('Draft saved. Review it in the page preview before publishing.');
                    })
                  }
                >
                  <Save size={16} />
                  Save draft
                </button>
                <button className="admin-button primary" disabled={busy} onClick={publish}>
                  {busy ? <LoaderCircle size={16} className="spin" /> : <Globe size={16} />}Publish
                  changes
                </button>
              </>
            ) : null}
          </div>
        </header>
        <div className="admin-workspace">
          <div className="admin-page-heading">
            <div>
              <span className="eyebrow">SCHOOL CONTENT MANAGER</span>
              <h1>{mustChange ? 'Make this account yours.' : title}</h1>
              <p>
                {mustChange
                  ? 'Set your own password before making changes to the school website.'
                  : 'Keep your school’s information clear, current and ready for every family.'}
              </p>
            </div>
            <span className="admin-storage">
              <ShieldCheck size={16} />
              {state.storage}
            </span>
          </div>
          {error ? (
            <div className="admin-alert error" role="alert">
              {error}
              <button aria-label="Dismiss error" onClick={() => setError('')}>
                <X size={16} />
              </button>
            </div>
          ) : null}
          {notice ? (
            <div className="admin-alert success" role="status">
              <Check size={18} />
              {notice}
            </div>
          ) : null}
          <fieldset className="admin-content" disabled={busy}>
            {active === 'overview' ? (
              <>
                <div className="admin-stats">
                  {[
                    [allPages.length, 'Website pages', FileText],
                    [state.counts.photographs, 'School photographs', Images],
                    [state.counts.albums, 'Photo albums', Layers],
                    [
                      state.enquiries.filter((e) => e.status === 'new').length,
                      'New enquiries',
                      Mail,
                    ],
                  ].map(([value, label, Icon]) => {
                    const Graphic = Icon as typeof FileText;
                    return (
                      <article key={String(label)}>
                        <Graphic size={24} />
                        <strong>{String(value)}</strong>
                        <span>{String(label)}</span>
                      </article>
                    );
                  })}
                </div>
                <div className="admin-overview-grid">
                  <section className="admin-card admin-welcome">
                    <span className="eyebrow">A LITTLE UPDATE. A BIG DIFFERENCE.</span>
                    <h2>
                      Your website,
                      <br />
                      in your hands.
                    </h2>
                    <p>
                      Every page starts with the school’s existing content. Edit a page, save a
                      draft and publish when it feels right.
                    </p>
                    <button className="admin-button primary" onClick={() => go('pages')}>
                      Edit website pages
                    </button>
                    <Image
                      src="/images/legacy/images-image-facl-school.jpg"
                      alt="Godson Public School campus"
                      width={430}
                      height={280}
                    />
                  </section>
                  <section className="admin-card">
                    <h2>Quick updates</h2>
                    <div className="admin-quick-links">
                      {[
                        ['Update admission information', 'school', GraduationCap],
                        ['Change homepage photographs', 'slides', PanelTop],
                        ['Upload photos or school PDFs', 'media', Upload],
                        ['Review parent enquiries', 'enquiries', Mail],
                      ].map(([label, id, Icon]) => {
                        const Graphic = Icon as typeof FileText;
                        return (
                          <button key={String(id)} onClick={() => go(id as Section)}>
                            <Graphic size={21} />
                            <span>{String(label)}</span>
                            <ChevronRight size={17} />
                          </button>
                        );
                      })}
                    </div>
                    <div className="admin-hint">
                      <strong>Save first. Publish when ready.</strong>
                      <p>
                        Draft changes are visible in your preview. Families see the published
                        version.
                      </p>
                    </div>
                  </section>
                </div>
                <section className="admin-card">
                  <h2>Recent activity</h2>
                  <Activity items={state.audit.slice(0, 6)} />
                </section>
              </>
            ) : null}
            {active === 'pages' ? (
              <div className="admin-pages">
                <aside className="admin-page-list">
                  <label className="admin-search">
                    <Search size={17} />
                    <input
                      placeholder="Find a page…"
                      aria-label="Find a website page"
                      value={pageSearch}
                      onChange={(e) => setPageSearch(e.target.value)}
                    />
                  </label>
                  <div>
                    {allPages
                      .filter((p) =>
                        (p.title + ' ' + p.route).toLowerCase().includes(pageSearch.toLowerCase()),
                      )
                      .map((p) => (
                        <button
                          className={route === p.route ? 'active' : ''}
                          key={p.route}
                          onClick={() => {
                            setRoute(p.route);
                            setFields([]);
                            setFieldSearch('');
                            setFieldKind('all');
                          }}
                        >
                          <FileText size={16} />
                          <span>
                            {p.title}
                            <small>{p.route}</small>
                          </span>
                        </button>
                      ))}
                  </div>
                </aside>
                <section className="admin-page-editor">
                  <div className="admin-card">
                    <div className="admin-card-heading">
                      <div>
                        <h2>{pageMeta.title}</h2>
                        <p>{route}</p>
                      </div>
                      <button
                        className="admin-button ghost"
                        onClick={() =>
                          run(async () => {
                            if (
                              !window.confirm(
                                'Restore this page’s original school content to the draft?',
                              )
                            )
                              return;
                            const revision = await save();
                            await request('/api/admin/content', {
                              action: 'reset-page',
                              route,
                              revision,
                            });
                            await load();
                            setPreviewKey((n) => n + 1);
                          })
                        }
                      >
                        <RotateCcw size={15} />
                        Restore defaults
                      </button>
                    </div>
                    <div className="admin-fields-grid">
                      <label>
                        Page title
                        <input
                          value={pageMeta.title}
                          onChange={(e) =>
                            update((d) => {
                              d.metadata[route] = { ...pageMeta, title: e.target.value };
                            })
                          }
                        />
                      </label>
                      <label>
                        Page visibility
                        <select
                          value={pageMeta.visible ? 'published' : 'hidden'}
                          disabled={route === '/'}
                          onChange={(e) =>
                            update((d) => {
                              d.metadata[route] = {
                                ...pageMeta,
                                visible: e.target.value === 'published',
                              };
                            })
                          }
                        >
                          <option value="published">Visible on website</option>
                          <option value="hidden">Hidden from website</option>
                        </select>
                      </label>
                      <label className="full">
                        Search description
                        <textarea
                          rows={2}
                          value={pageMeta.description}
                          onChange={(e) =>
                            update((d) => {
                              d.metadata[route] = { ...pageMeta, description: e.target.value };
                            })
                          }
                        />
                      </label>
                    </div>
                  </div>
                  <div className="admin-editor-columns">
                    <section className="admin-card admin-field-panel">
                      <div className="admin-card-heading">
                        <h2>Page content</h2>
                        <span>{fields.length} editable fields</span>
                      </div>
                      <p className="admin-help">
                        All existing text, links, images and formatted tables appear below. Use the
                        preview to find the right part of the page. Homepage carousel photographs
                        are managed under Homepage slides.
                      </p>
                      <label className="admin-search">
                        <Search size={17} />
                        <input
                          aria-label="Find editable content"
                          placeholder="Search this page’s content…"
                          value={fieldSearch}
                          onChange={(e) => setFieldSearch(e.target.value)}
                        />
                      </label>
                      <div className="admin-filter-tabs">
                        {[
                          ['all', 'All'],
                          ['text', 'Text'],
                          ['html', 'Tables & content'],
                          ['image', 'Images'],
                          ['link', 'Links'],
                          ['global', 'Header & footer'],
                        ].map(([id, label]) => (
                          <button
                            className={fieldKind === id ? 'active' : ''}
                            key={id}
                            onClick={() => setFieldKind(id)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      {!fields.length ? (
                        <div className="admin-empty">
                          <LoaderCircle className="spin" size={24} />
                          <p>Loading the page’s default content…</p>
                        </div>
                      ) : null}
                      {list.map((f) => (
                        <div className="admin-edit-field" key={f.key}>
                          <div>
                            <label htmlFor={'edit-' + f.key}>
                              {f.kind === 'image'
                                ? 'School photograph'
                                : f.kind === 'link'
                                  ? 'Link destination'
                                  : f.kind === 'html'
                                    ? 'Formatted page content'
                                    : f.label}
                            </label>
                            <button
                              title="Use original value"
                              aria-label={'Restore original ' + f.label}
                              onClick={() =>
                                update((d) => {
                                  delete d.fields[f.key];
                                })
                              }
                            >
                              <RotateCcw size={14} />
                            </button>
                          </div>
                          {f.kind === 'html' ? (
                            <RichEditor
                              label="Edit formatted page content"
                              value={state.draft.fields[f.key] ?? f.value}
                              onChange={(value) =>
                                update((d) => {
                                  d.fields[f.key] = value;
                                })
                              }
                            />
                          ) : f.kind === 'image' ? (
                            <div className="admin-image-field">
                              <img
                                src={state.draft.fields[f.key] ?? f.value}
                                alt="Selected school media"
                              />
                              <div>
                                <input
                                  id={'edit-' + f.key}
                                  value={state.draft.fields[f.key] ?? f.value}
                                  onChange={(e) =>
                                    update((d) => {
                                      d.fields[f.key] = e.target.value;
                                    })
                                  }
                                />
                                <button
                                  className="admin-button secondary"
                                  onClick={() =>
                                    chooseMedia((href) =>
                                      update((d) => {
                                        d.fields[f.key] = href;
                                      }),
                                    )
                                  }
                                >
                                  Choose photograph
                                </button>
                              </div>
                            </div>
                          ) : (
                            <textarea
                              id={'edit-' + f.key}
                              rows={f.value.length > 100 ? 4 : 2}
                              value={state.draft.fields[f.key] ?? f.value}
                              onChange={(e) =>
                                update((d) => {
                                  d.fields[f.key] = e.target.value;
                                })
                              }
                            />
                          )}
                          <small>
                            {f.key.includes('|@global|')
                              ? 'Applies to the shared header or footer on every page.'
                              : f.kind === 'html'
                                ? 'Edit directly in the formatted content. Official PDFs are replaced through the media library.'
                                : f.kind === 'link'
                                  ? 'Use a school page, HTTPS link, mailto: or tel: destination.'
                                  : 'Original school content is available with the restore control.'}
                          </small>
                        </div>
                      ))}
                    </section>
                    <section className="admin-preview">
                      <div>
                        <span>
                          <Eye size={16} />
                          Live draft preview
                        </span>
                        <button
                          onClick={() => setPreviewKey((n) => n + 1)}
                          aria-label="Refresh page preview"
                        >
                          <RotateCcw size={16} />
                        </button>
                      </div>
                      <iframe
                        key={route + previewKey}
                        ref={frame}
                        title="School page draft preview"
                        src={route + '?adminPreview=1'}
                        onLoad={collectFields}
                      />
                      <small>Preview changes here. Save your draft before refreshing.</small>
                    </section>
                  </div>
                </section>
              </div>
            ) : null}
            {(['slides', 'school', 'navigation', 'academics', 'facilities'] as Section[]).includes(
              active,
            ) ? (
              <section className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <h2>
                      {active === 'slides'
                        ? 'Every homepage story. Ready to update.'
                        : active === 'school'
                          ? 'School identity & contact details'
                          : active === 'navigation'
                            ? 'Menus and visitor pathways'
                            : active === 'academics'
                              ? 'Academic programmes'
                              : 'Campus facilities'}
                    </h2>
                    <p>
                      Existing school data is prefilled. Save a draft, then publish your updates.
                    </p>
                  </div>
                </div>
                {active === 'school' ? (
                  <DataEditor
                    value={state.draft.collections.schoolInfo}
                    onChange={(value) => changeCollection('schoolInfo', value)}
                    chooseMedia={chooseMedia}
                  />
                ) : active === 'navigation' ? (
                  <>
                    <h3>Main navigation</h3>
                    <DataEditor
                      value={state.draft.collections.navigation}
                      onChange={(value) => changeCollection('navigation', value)}
                      chooseMedia={chooseMedia}
                    />
                    <h3>Homepage pathways</h3>
                    <DataEditor
                      value={state.draft.collections.pathways}
                      onChange={(value) => changeCollection('pathways', value)}
                      chooseMedia={chooseMedia}
                    />
                  </>
                ) : (
                  <DataEditor
                    value={
                      active === 'slides'
                        ? state.draft.collections.slides
                        : active === 'academics'
                          ? state.draft.collections.programmes
                          : state.draft.collections.facilities
                    }
                    onChange={(value) =>
                      changeCollection(
                        active === 'slides'
                          ? 'slides'
                          : active === 'academics'
                            ? 'programmes'
                            : 'facilities',
                        value,
                      )
                    }
                    chooseMedia={chooseMedia}
                  />
                )}
              </section>
            ) : null}
            {active === 'media' ? (
              <section className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <h2>Every image. Every school document.</h2>
                    <p>
                      The original school collection is here, ready to use. Upload approved new
                      photographs or PDFs.
                    </p>
                  </div>
                  <button className="admin-button primary" onClick={() => file.current?.click()}>
                    <Upload size={16} />
                    Upload media
                  </button>
                </div>
                <MediaLibrary
                  key={previewKey}
                  onSelect={(href) => {
                    navigator.clipboard?.writeText(window.location.origin + href);
                    setNotice('Media address copied. Choose this item when editing a page.');
                  }}
                  kind="all"
                />
              </section>
            ) : null}
            {active === 'albums' ? (
              <section className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <h2>School memories, beautifully organised.</h2>
                    <p>Manage the existing albums or create a collection for a new event.</p>
                  </div>
                  <button
                    className="admin-button primary"
                    onClick={() => {
                      const name = window.prompt('New album name');
                      if (!name) return;
                      const slug = name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '');
                      if (!slug) return;
                      update((d) => d.extraAlbums.push({ slug, title: name, images: [] }));
                    }}
                  >
                    <Plus size={16} />
                    New album
                  </button>
                </div>
                <div className="admin-albums">
                  {[
                    ...state.albums,
                    ...state.draft.extraAlbums.filter(
                      (a) => !state.albums.some((x) => x.slug === a.slug),
                    ),
                  ].map((album) => {
                    const added = state.draft.extraAlbums.find((a) => a.slug === album.slug);
                    const photos = [...new Set([...album.images, ...(added?.images || [])])].filter(
                      (src) => !state.draft.hiddenMedia.includes(src),
                    );
                    return (
                      <details key={album.slug}>
                        <summary>
                          <span>{added?.title || album.title}</span>
                          <small>{photos.length} photographs</small>
                        </summary>
                        <div className="admin-album-body">
                          <label>
                            Album name
                            <input
                              value={added?.title || album.title}
                              onChange={(e) =>
                                update((d) => {
                                  let item = d.extraAlbums.find((a) => a.slug === album.slug);
                                  if (!item) {
                                    item = { slug: album.slug, title: album.title, images: [] };
                                    d.extraAlbums.push(item);
                                  }
                                  item.title = e.target.value;
                                })
                              }
                            />
                          </label>
                          <button
                            className="admin-button secondary"
                            onClick={() =>
                              chooseMedia((href) =>
                                update((d) => {
                                  let item = d.extraAlbums.find((a) => a.slug === album.slug);
                                  if (!item) {
                                    item = { slug: album.slug, title: album.title, images: [] };
                                    d.extraAlbums.push(item);
                                  }
                                  if (!item.images.includes(href)) item.images.push(href);
                                }),
                              )
                            }
                          >
                            <Plus size={16} />
                            Add photograph
                          </button>
                          <div className="admin-album-photos">
                            {photos.map((src) => (
                              <div key={src}>
                                <img src={src} alt="School album photograph" />
                                <button
                                  aria-label="Remove photograph from gallery"
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        'Hide this photograph from the website gallery? The original file is retained.',
                                      )
                                    )
                                      update((d) => d.hiddenMedia.push(src));
                                  }}
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </details>
                    );
                  })}
                </div>
              </section>
            ) : null}
            {active === 'documents' ? (
              <section className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <h2>Official school documents</h2>
                    <p>
                      Original PDFs are retained. Add or replace the published document links here
                      and in each page’s formatted content.
                    </p>
                  </div>
                  <button
                    className="admin-button primary"
                    onClick={() =>
                      chooseMedia((href) => {
                        const title = window.prompt('Document title');
                        if (title)
                          update((d) =>
                            d.extraDocuments.push({ title, href, category: 'School documents' }),
                          );
                      }, 'documents')
                    }
                  >
                    <Plus size={16} />
                    Add document
                  </button>
                </div>
                <label className="admin-help">
                  To replace an existing certificate, open its website page, choose “Tables &
                  content”, and update the document link using an uploaded PDF.
                </label>
                <DataEditor
                  value={state.draft.extraDocuments}
                  onChange={(value) =>
                    update((d) => {
                      d.extraDocuments = value as PublicCms['extraDocuments'];
                    })
                  }
                  chooseMedia={chooseMedia}
                />
                <MediaLibrary
                  onSelect={(href) => {
                    navigator.clipboard?.writeText(href);
                    setNotice(
                      'Document address copied. Use it in the relevant page’s document link.',
                    );
                  }}
                  kind="documents"
                />
              </section>
            ) : null}
            {active === 'enquiries' ? (
              <section className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <h2>Conversations with your school.</h2>
                    <p>
                      Admission, contact and campus-visit enquiries are private to this dashboard.
                    </p>
                  </div>
                </div>
                {!state.enquiries.length ? (
                  <div className="admin-empty">
                    <Mail size={36} />
                    <h3>No enquiries yet.</h3>
                    <p>
                      Submitted website enquiries will appear here. Existing messages in the
                      school’s email inbox are not imported.
                    </p>
                  </div>
                ) : (
                  <div className="admin-enquiries">
                    {state.enquiries.map((item) => (
                      <details key={item.id}>
                        <summary>
                          <span>
                            <strong>{item.name}</strong>
                            <small>
                              {item.kind} · {new Date(item.createdAt).toLocaleDateString('en-IN')}
                            </small>
                          </span>
                          <span className={'admin-badge ' + item.status}>{item.status}</span>
                        </summary>
                        <div>
                          <p>{item.message}</p>
                          <dl>
                            {Object.entries(item)
                              .filter(
                                ([k]) => !['id', 'message', 'status', 'createdAt'].includes(k),
                              )
                              .map(([key, value]) => (
                                <div key={key}>
                                  <dt>{pretty(key)}</dt>
                                  <dd>{value}</dd>
                                </div>
                              ))}
                          </dl>
                          <label>
                            Enquiry status
                            <select
                              value={item.status}
                              onChange={(e) =>
                                run(async () => {
                                  await request('/api/admin/content', {
                                    action: 'enquiry',
                                    id: item.id,
                                    status: e.target.value,
                                    revision: state.revision,
                                  });
                                  await load();
                                })
                              }
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="closed">Closed</option>
                            </select>
                          </label>
                        </div>
                      </details>
                    ))}
                  </div>
                )}
              </section>
            ) : null}
            {active === 'history' ? (
              <>
                <section className="admin-card">
                  <h2>Published website versions</h2>
                  <p>Restore a saved version to your draft, review it, then publish when ready.</p>
                  <div className="admin-versions">
                    {state.history.length ? (
                      state.history.map((h) => (
                        <div key={h.id}>
                          <History size={20} />
                          <span>{new Date(h.date).toLocaleString('en-IN')}</span>
                          <button
                            className="admin-button secondary"
                            onClick={() =>
                              run(async () => {
                                if (
                                  !window.confirm('Restore this published version into the draft?')
                                )
                                  return;
                                await request('/api/admin/content', {
                                  action: 'restore',
                                  id: h.id,
                                  revision: state.revision,
                                });
                                await load();
                                setDirty(false);
                                setNotice(
                                  'The saved version is now in your draft. Publish to make it live.',
                                );
                              })
                            }
                          >
                            Restore to draft
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="admin-empty">
                        Your first published update will create the first version backup.
                      </div>
                    )}
                  </div>
                </section>
                <section className="admin-card">
                  <h2>Activity history</h2>
                  <Activity items={state.audit} />
                </section>
              </>
            ) : null}
            {active === 'settings' ? (
              <div className="admin-settings-grid">
                <section className="admin-card">
                  <span className="admin-lock">
                    <ShieldCheck size={25} />
                  </span>
                  <h2>{mustChange ? 'Set a new password.' : 'Administrator sign-in'}</h2>
                  <p>
                    {mustChange
                      ? 'The initial account is ready. Choose your own password before publishing any school updates.'
                      : 'Changing these details signs out other sessions.'}
                  </p>
                  <form onSubmit={changePassword} className="admin-account-form">
                    <label>
                      Login email
                      <input
                        name="email"
                        type="email"
                        defaultValue={state.session.email}
                        required
                      />
                    </label>
                    <label>
                      Current password
                      <input
                        name="currentPassword"
                        type="password"
                        autoComplete="current-password"
                        required
                        maxLength={128}
                      />
                    </label>
                    <label>
                      New password
                      <input
                        name="newPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={10}
                        maxLength={128}
                      />
                    </label>
                    <label>
                      Confirm new password
                      <input
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={10}
                        maxLength={128}
                      />
                    </label>
                    <button className="admin-button primary" type="submit">
                      <LockIcon />
                      Update sign-in details
                    </button>
                  </form>
                </section>
                {!mustChange ? (
                  <section className="admin-card">
                    <h2>Your content, backed up.</h2>
                    <p>
                      Download the current draft as a website content backup. Passwords, session
                      secrets and private enquiries are excluded.
                    </p>
                    <button className="admin-button secondary" onClick={downloadBackup}>
                      <Download size={17} />
                      Download content backup
                    </button>
                    <button
                      className="admin-button ghost"
                      onClick={() => backupFile.current?.click()}
                    >
                      <Upload size={17} />
                      Import content backup
                    </button>
                    <div className="admin-hint">
                      <strong>Review before publishing.</strong>
                      <p>
                        Imported content stays in the draft until you publish. Media files remain in
                        their existing school library.
                      </p>
                    </div>
                  </section>
                ) : null}
              </div>
            ) : null}
          </fieldset>
        </div>
      </div>
      <input
        ref={file}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
        hidden
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) void uploadFile(selected);
        }}
      />
      <input
        ref={backupFile}
        type="file"
        accept="application/json"
        hidden
        onChange={async (e) => {
          const selected = e.target.files?.[0];
          if (!selected) return;
          try {
            const backup = JSON.parse(await selected.text());
            if (backup.schema !== 1 || !backup.content)
              throw new Error('Choose a valid school content backup.');
            setState({ ...state, draft: backup.content });
            setDirty(true);
            setNotice(
              'Backup loaded into the draft. Save it to validate and review it before publishing.',
            );
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Invalid backup.');
          }
        }}
      />
      {mediaPicker ? (
        <dialog
          ref={mediaDialog}
          onCancel={() => setMediaPicker(null)}
          className="admin-media-modal"
          aria-modal="true"
          aria-label="Choose school media"
        >
          <div className="admin-card-heading">
            <div>
              <h2>Choose from your school library.</h2>
              <p>Use existing school media or upload an approved new file.</p>
            </div>
            <button
              className="admin-icon-button"
              aria-label="Close media library"
              onClick={() => setMediaPicker(null)}
            >
              <X />
            </button>
          </div>
          <button
            className="admin-button secondary"
            disabled={busy}
            onClick={() => file.current?.click()}
          >
            <Upload size={16} />
            Upload a file
          </button>
          <MediaLibrary
            key={previewKey}
            kind={mediaPicker.kind}
            onSelect={(href) => {
              mediaPicker.onSelect(href);
              setMediaPicker(null);
            }}
          />
        </dialog>
      ) : null}
    </main>
  );
}
function LockIcon() {
  return <ShieldCheck size={17} />;
}
function pretty(value: string) {
  return value.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (s) => s.toUpperCase());
}
function Activity({ items }: { items: { date: string; action: string }[] }) {
  return (
    <div className="admin-activity">
      {items.length ? (
        items.map((item, i) => (
          <div key={item.date + i}>
            <span />
            <p>
              {item.action}
              <small>{new Date(item.date).toLocaleString('en-IN')}</small>
            </p>
          </div>
        ))
      ) : (
        <p>No changes yet. Your school’s original content is ready to edit.</p>
      )}
    </div>
  );
}
function DataEditor({
  value,
  onChange,
  chooseMedia,
  label = '',
}: {
  value: unknown;
  onChange: (value: unknown) => void;
  chooseMedia: (select: (href: string) => void, kind?: 'images' | 'documents' | 'all') => void;
  label?: string;
}) {
  if (typeof value === 'string') {
    const image = ['image', 'photo', 'src'].includes(label),
      long = ['text', 'description', 'vision'].includes(label);
    return (
      <label className={long || image ? 'full' : ''}>
        {pretty(label)}
        {image ? (
          <div className="admin-image-field">
            <img src={value} alt="Current school photograph" />
            <div>
              <input value={value} onChange={(e) => onChange(e.target.value)} />
              <button
                className="admin-button secondary"
                type="button"
                onClick={() => chooseMedia(onChange)}
              >
                Choose photograph
              </button>
            </div>
          </div>
        ) : long ? (
          <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input value={value} onChange={(e) => onChange(e.target.value)} />
        )}
      </label>
    );
  }
  if (Array.isArray(value))
    return (
      <div className="admin-records">
        {value.map((item, index) => (
          <details key={index} open={value.length < 3}>
            <summary>
              {typeof item === 'object' && !Array.isArray(item)
                ? item.title || item.name || item.line || item.label || 'Item ' + (index + 1)
                : typeof item === 'string'
                  ? item
                  : 'Item ' + (index + 1)}
              <small>{index + 1}</small>
            </summary>
            <div className="admin-record-body">
              <DataEditor
                value={item}
                label={label}
                onChange={(next) => {
                  const all = [...value];
                  all[index] = next;
                  onChange(all);
                }}
                chooseMedia={chooseMedia}
              />
              <div className="admin-record-actions">
                <button
                  type="button"
                  className="admin-button ghost"
                  disabled={index === 0}
                  onClick={() => {
                    const all = [...value];
                    [all[index - 1], all[index]] = [all[index], all[index - 1]];
                    onChange(all);
                  }}
                >
                  Move up
                </button>
                <button
                  type="button"
                  className="admin-button danger"
                  onClick={() => {
                    if (window.confirm('Remove this item from the draft?'))
                      onChange(value.filter((_, i) => i !== index));
                  }}
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              </div>
            </div>
          </details>
        ))}
        {value.length ? (
          <button
            className="admin-button secondary"
            type="button"
            onClick={() => {
              const template = structuredClone(value.at(-1));
              onChange([...value, template]);
            }}
          >
            <Plus size={16} />
            Duplicate item
          </button>
        ) : (
          <p className="admin-help">No extra items yet. Use the add control above to create one.</p>
        )}
      </div>
    );
  if (value && typeof value === 'object')
    return (
      <div className="admin-fields-grid">
        {Object.entries(value).map(([key, item]) => (
          <DataEditor
            key={key}
            label={key}
            value={item}
            onChange={(next) => onChange({ ...value, [key]: next })}
            chooseMedia={chooseMedia}
          />
        ))}
      </div>
    );
  return null;
}
function MediaLibrary({
  onSelect,
  kind,
}: {
  onSelect: (href: string) => void;
  kind: 'images' | 'documents' | 'all';
}) {
  const [items, setItems] = useState<Media[]>([]),
    [query, setQuery] = useState(''),
    [page, setPage] = useState(0),
    [total, setTotal] = useState(0),
    [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        fetch(
          '/api/admin/media?kind=' + kind + '&page=' + page + '&q=' + encodeURIComponent(query),
          { signal: controller.signal },
        )
          .then((r) => r.json())
          .then((d) => {
            if (d.error) throw new Error(d.error);
            setItems(d.items);
            setTotal(d.total);
          })
          .catch((e) => {
            if (e.name !== 'AbortError') setError(e.message);
          }),
      200,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, page, kind]);
  return (
    <div className="admin-library">
      <div className="admin-library-tools">
        <label className="admin-search">
          <Search size={17} />
          <input
            placeholder="Search photographs or documents…"
            aria-label="Search media library"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </label>
        <span>{total} items</span>
      </div>
      {error ? (
        <p role="alert" className="admin-error">
          {error}
        </p>
      ) : null}
      <div className="admin-media-grid">
        {items.map((item) => (
          <button key={item.id} type="button" onClick={() => onSelect(item.href)}>
            {item.type === 'application/pdf' ? (
              <span className="admin-pdf">
                <FileText size={35} />
                <small>PDF</small>
              </span>
            ) : (
              <img src={item.href} alt={item.name} loading="lazy" />
            )}
            <strong>{item.name}</strong>
            <small>
              {item.original ? 'Original school media' : 'Uploaded media'} ·{' '}
              {Math.round(item.size / 1024)} KB
            </small>
          </button>
        ))}
      </div>
      <div className="admin-pagination">
        <button
          className="admin-button secondary"
          disabled={!page}
          onClick={() => setPage((p) => p - 1)}
        >
          Previous
        </button>
        <span>
          {page + 1} / {Math.max(1, Math.ceil(total / 30))}
        </span>
        <button
          className="admin-button secondary"
          disabled={(page + 1) * 30 >= total}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
