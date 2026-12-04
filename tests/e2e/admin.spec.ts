import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import { contentKey } from '../../src/lib/cms/types';

const inputPath = '.local/admin-test-input.json';
const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(process.env.BASE_URL || '');
test('admin edits, publishes, uploads, restores and protects school content', async ({
  page,
  request,
}) => {
  test.setTimeout(180000);
  test.skip(
    !local || !existsSync(inputPath),
    'Run with isolated localhost storage and private test input.',
  );
  const input = JSON.parse(readFileSync(inputPath, 'utf8'));
  const origin = process.env.BASE_URL!;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  expect((await request.get('/api/admin/content')).status()).toBe(401);
  expect((await request.get('/api/admin/media')).status()).toBe(401);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
  const loginAxe = await new AxeBuilder({ page }).analyze();
  expect(
    loginAxe.violations.filter((v) => ['serious', 'critical'].includes(v.impact || '')),
  ).toEqual([]);
  const bad = await request.post('/api/admin/login', {
    headers: { origin },
    data: { email: input.email, password: 'incorrect-example-password' },
  });
  expect(bad.status()).toBe(401);
  await page.getByLabel('Email address', { exact: true }).fill(input.email);
  await page.getByLabel('Password', { exact: true }).fill(input.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole('heading', { name: 'Make this account yours.' })).toBeVisible();
  let state = await (await page.request.get('/api/admin/content')).json();
  expect(state.pages.length).toBeGreaterThanOrEqual(98);
  expect(state.draft.collections.slides).toHaveLength(7);
  expect(state.counts.photographs).toBeGreaterThanOrEqual(748);
  expect(state.session.mustChangePassword).toBe(true);
  const oldCookie = (await page.context().cookies()).find((c) => c.name === 'godson_admin')!;
  expect(oldCookie.httpOnly).toBe(true);
  expect(oldCookie.sameSite).toBe('Strict');
  const denied = await page.request.put('/api/admin/content', {
    headers: { origin, 'x-cms-csrf': state.session.csrf },
    data: { revision: state.revision, content: state.draft },
  });
  expect(denied.status()).toBe(403);
  await page.getByLabel('Current password', { exact: true }).fill(input.password);
  await page.getByLabel('New password', { exact: true }).fill(input.newPassword);
  await page.getByLabel('Confirm new password', { exact: true }).fill(input.newPassword);
  await page.getByRole('button', { name: 'Update sign-in details' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
  state = await (await page.request.get('/api/admin/content')).json();
  const original = structuredClone(state.defaults);
  const mutate = async (path: string, data: unknown, method = 'POST') => {
    const response = await page.request.fetch(path, {
      method,
      headers: { origin, 'x-cms-csrf': state.session.csrf },
      data,
    });
    expect(response.ok(), await response.text()).toBe(true);
    return response.json();
  };
  expect(
    (
      await request.get('/api/admin/content', {
        headers: { cookie: 'godson_admin=' + oldCookie.value },
      })
    ).status(),
  ).toBe(401);
  expect(
    (await page.request.put('/api/admin/content', { headers: { origin }, data: {} })).status(),
  ).toBe(403);
  expect(
    (
      await page.request.put('/api/admin/content', {
        headers: { origin: 'https://example.com', 'x-cms-csrf': state.session.csrf },
        data: {},
      })
    ).status(),
  ).toBe(403);
  await page.getByRole('button', { name: 'All website pages', exact: true }).click();
  const preview = page.frameLocator('iframe[title="School page draft preview"]');
  await expect(preview.getByRole('heading', { level: 1 })).toContainText('Empowering minds');
  await expect(page.locator('.admin-edit-field').first()).toBeVisible();
  await page.getByRole('textbox', { name: 'Find editable content' }).fill('Empowering minds');
  const headline = page
    .locator('.admin-edit-field')
    .filter({ has: page.locator('textarea') })
    .filter({ hasText: 'Empowering minds.' })
    .first();
  await headline.locator('textarea').fill('Learning with purpose.');
  await expect(preview.getByRole('heading', { level: 1 })).toContainText('Learning with purpose');
  expect(await (await request.get('/')).text()).not.toContain('Learning with purpose.');
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Draft saved');
  expect(await (await request.get('/')).text()).not.toContain('Learning with purpose.');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Publish changes', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('now published');
  expect(await (await request.get('/')).text()).toContain('Learning with purpose.');
  state = await (await page.request.get('/api/admin/content')).json();
  const stale = await page.request.put('/api/admin/content', {
    headers: { origin, 'x-cms-csrf': state.session.csrf },
    data: { revision: state.revision - 1, content: state.draft },
  });
  expect(stale.status()).toBe(409);
  await page.getByRole('button', { name: 'Homepage slides', exact: true }).click();
  await page.locator('.admin-records summary').first().click();
  await page.getByRole('button', { name: 'Choose photograph' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Choose school media' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Choose school media' })).toHaveCount(0);
  const upload = await page.request.post('/api/admin/media', {
    headers: { origin, 'x-cms-csrf': state.session.csrf },
    multipart: {
      file: {
        name: 'School test photo.jpg',
        mimeType: 'image/jpeg',
        buffer: readFileSync('public/images/legacy/images-image-slider-04.jpg'),
      },
    },
  });
  expect(upload.ok(), await upload.text()).toBe(true);
  const image = (await upload.json()).item;
  expect((await request.get(image.href)).status()).toBe(404);
  const badImage = await page.request.post('/api/admin/media', {
    headers: { origin, 'x-cms-csrf': state.session.csrf },
    multipart: {
      file: {
        name: 'test.svg',
        mimeType: 'image/svg+xml',
        buffer: Buffer.from(
          '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
        ),
      },
    },
  });
  expect(badImage.status()).toBe(400);
  const pdfPath = JSON.parse(readFileSync('docs/asset-inventory.json', 'utf8')).find(
    (a: { local: string; status: string }) => a.status === 'downloaded' && a.local.endsWith('.pdf'),
  ).local;
  const pdfUpload = await page.request.post('/api/admin/media', {
    headers: { origin, 'x-cms-csrf': state.session.csrf },
    multipart: {
      file: {
        name: 'School test document.pdf',
        mimeType: 'application/pdf',
        buffer: readFileSync('public' + pdfPath),
      },
    },
  });
  expect(pdfUpload.ok(), await pdfUpload.text()).toBe(true);
  const pdf = (await pdfUpload.json()).item;
  const policy = JSON.parse(readFileSync('src/data/school.json', 'utf8')).pages.find(
    (p: { html: string; route: string }) => p.route === '/about/school-details',
  );
  const draft = structuredClone(state.draft);
  draft.collections.slides[0].image = image.href;
  draft.collections.schoolInfo.phone = '044 12345678';
  draft.extraAlbums.push({
    slug: 'qa-school-event',
    title: 'School Event QA',
    images: [image.href],
  });
  draft.extraDocuments.push({
    title: 'School QA Document',
    href: pdf.href,
    category: 'School documents',
  });
  draft.metadata['/'].description = 'School CMS verification description';
  const htmlKey = contentKey('pages', policy.route, 'html', policy.html);
  draft.fields[htmlKey] =
    policy.html +
    '<p>Verified school information update.</p><script>window.cmsInjected=true</script>';
  let result = await mutate(
    '/api/admin/content',
    { content: draft, revision: state.revision },
    'PUT',
  );
  await mutate('/api/admin/content', { action: 'publish', revision: result.revision });
  expect((await request.get(image.href)).status()).toBe(200);
  expect((await request.get(pdf.href)).headers()['content-type']).toBe('application/pdf');
  const raw = await (await request.get('/about/school-details')).text();
  expect(raw).toContain('Verified school information update.');
  expect(raw).not.toContain('window.cmsInjected');
  expect(await (await request.get('/gallery/albums/qa-school-event')).text()).toContain(
    'School Event QA',
  );
  expect(await (await request.get('/sitemap.xml')).text()).toContain(
    '/gallery/albums/qa-school-event',
  );
  const schoolHome = await (await request.get('/')).text();
  expect(schoolHome).toContain('044 12345678');
  expect(schoolHome).toContain('School CMS verification description');
  await page.reload();
  await page.getByRole('button', { name: 'Overview', exact: true }).click();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact || ''))).toEqual(
    [],
  );
  mkdirSync('test-results', { recursive: true });
  await page.screenshot({ path: 'test-results/admin-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Open admin navigation' }).click();
  await page.getByRole('button', { name: 'Enquiries', exact: true }).click();
  await page.screenshot({ path: 'test-results/admin-mobile.png', fullPage: true });
  const enquiryId = crypto.randomUUID();
  const enquiry = {
    name: 'CMS Test Parent',
    phone: '9000000000',
    email: 'school-test@example.com',
    kind: 'contact',
    subject: 'School CMS verification',
    contactMethod: 'Email',
    message: 'This is an isolated test of the private school inbox.',
    consent: true,
    startedAt: Date.now() - 10000,
    requestId: enquiryId,
  };
  expect((await request.post('/api/enquiries', { headers: { origin }, data: enquiry })).ok()).toBe(
    true,
  );
  expect((await request.post('/api/enquiries', { headers: { origin }, data: enquiry })).ok()).toBe(
    true,
  );
  state = await (await page.request.get('/api/admin/content')).json();
  expect(state.enquiries.filter((e: { id: string }) => e.id === enquiryId)).toHaveLength(1);
  await mutate('/api/admin/content', {
    action: 'enquiry',
    id: enquiryId,
    status: 'contacted',
    revision: state.revision,
  });
  state = await (await page.request.get('/api/admin/content')).json();
  expect(state.enquiries.find((e: { id: string }) => e.id === enquiryId).status).toBe('contacted');
  result = await mutate('/api/admin/content', {
    action: 'restore',
    id: state.history[0].id,
    revision: state.revision,
  });
  state = await (await page.request.get('/api/admin/content')).json();
  expect(state.draft.extraAlbums).toHaveLength(0);
  result = await mutate(
    '/api/admin/content',
    { content: original, revision: result.revision },
    'PUT',
  );
  await mutate('/api/admin/content', { action: 'publish', revision: result.revision });
  expect(await (await request.get('/')).text()).not.toContain('Learning with purpose.');
  await mutate('/api/admin/logout', {});
  expect((await page.request.get('/api/admin/content')).status()).toBe(401);
  expect(errors).toEqual([]);
});
