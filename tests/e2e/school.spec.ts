import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';

test('all seven stories, academic tabs and desktop navigation work', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Empowering minds');
  await page.getByRole('button', { name: 'Pause school stories', exact: true }).click();
  await page.getByRole('button', { name: 'Show school story 7' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A curious mind');
  await page.getByRole('button', { name: 'Next school story', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Empowering minds');
  await page.getByRole('tab', { name: 'Senior secondary' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('The next chapter is yours');
  await page.getByRole('button', { name: 'About', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Our story', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Our story', exact: true }).focus();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'About', exact: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect(page.getByRole('button', { name: 'About', exact: true })).toBeFocused();
  expect(errors).toEqual([]);
});
test('gallery filtering, pagination, lightbox and search work', async ({ page }) => {
  await page.goto('/gallery');
  await expect(page.getByRole('button', { name: /Enlarge/ })).toHaveCount(30);
  await page.getByRole('button', { name: 'Show more photographs' }).click();
  await expect(page.getByRole('button', { name: /Enlarge/ })).toHaveCount(60);
  await page
    .getByRole('button', { name: /Enlarge/ })
    .first()
    .click();
  await expect(page.getByRole('dialog', { name: 'School photograph viewer' })).toBeVisible();
  await page.getByRole('button', { name: 'Next photograph', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('textbox', { name: 'Search school photographs' }).fill('Christmas');
  await expect(page.getByRole('status')).toContainText('photographs');
  expect(await page.getByRole('button', { name: /Enlarge/ }).count()).toBeGreaterThan(0);
  await page.goto('/search');
  await page.getByRole('textbox', { name: 'Search school pages and documents' }).fill('uniform');
  await expect(page.locator('.search-results')).toContainText('School uniform');
});
test('forms validate and persist an enquiry in the private school inbox', async ({
  page,
  request,
}) => {
  await page.goto('/admissions/enquiry');
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByText('Please enter your name.', { exact: true })).toBeVisible();
  await page.getByLabel('Parent / guardian name').fill('QA Parent');
  await page.getByLabel('Contact number').fill('9000000000');
  await page.getByRole('textbox', { name: 'Email address', exact: true }).fill('qa@example.com');
  await page.getByLabel('Class seeking admission').selectOption('Class 1');
  await page.getByLabel('Your message').fill('Please advise on the current admission process.');
  await page.getByRole('checkbox').check();
  // The public endpoint deliberately rejects submissions within 2.5 seconds.
  await expect.poll(() => page.evaluate(() => performance.now())).toBeGreaterThan(3500);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(
    page.getByRole('heading', { name: 'Thank you for getting in touch.' }),
  ).toBeVisible();
  await expect(page.getByRole('status')).toContainText('private inbox');
  const invalid = await request.post('/api/enquiries', { data: { name: 'x' } });
  expect(invalid.status()).toBe(400);
  const blocked = await request.post('/api/enquiries', {
    headers: { origin: 'https://example.com' },
    data: {},
  });
  expect(blocked.status()).toBe(403);
  const badPhone = await request.post('/api/enquiries', {
    data: {
      name: 'QA Parent',
      phone: '--------',
      email: 'qa@example.com',
      kind: 'contact',
      subject: 'Question',
      message: 'Please advise on admissions.',
      contactMethod: 'Email',
      consent: true,
      startedAt: Date.now() - 10000,
      requestId: crypto.randomUUID(),
    },
  });
  expect(badPhone.status()).toBe(400);
  const valid = await request.post('/api/enquiries', {
    data: {
      name: 'QA Parent',
      phone: '9000000000',
      email: 'qa@example.com',
      kind: 'admission',
      className: 'Class 1',
      year: '2026–2027',
      message: 'Please advise on admissions.',
      contactMethod: 'Email',
      consent: true,
      startedAt: Date.now() - 10000,
      requestId: crypto.randomUUID(),
    },
  });
  expect(valid.status()).toBe(200);
});
test('mobile menu, layouts and reduced motion work across requested viewports', async ({
  page,
}) => {
  for (const width of [360, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      String(width) + 'px overflow',
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'School navigation' })).toBeVisible();
  await page.getByRole('dialog').getByText('Parents', { exact: true }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Uniform', exact: true }).click();
  await expect(page).toHaveURL('/parents/uniform');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('School uniform');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: 'Play school stories', exact: true }),
  ).toBeVisible();
});
test('representative pages pass automated serious and critical accessibility checks', async ({
  page,
}) => {
  for (const route of [
    '/',
    '/admissions/enquiry',
    '/contact',
    '/gallery',
    '/parents/uniform',
    '/mandatory-public-disclosure',
  ]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    const issues = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(
      issues.map((i) => ({ id: i.id, nodes: i.nodes.map((n) => n.target) })),
      route,
    ).toEqual([]);
  }
});
test('contact forms have unique identifiers and visit-specific fields', async ({ page }) => {
  await page.goto('/contact');
  const duplicates = await page.locator('[id]').evaluateAll((nodes) => {
    const ids = nodes.map((n) => n.id);
    return ids.filter((id, i) => ids.indexOf(id) !== i);
  });
  expect(duplicates).toEqual([]);
  expect(await page.getByRole('textbox', { name: 'Subject', exact: true }).count()).toBe(1);
});
test('capture the final desktop and mobile presentation', async ({ page }) => {
  mkdirSync('docs/screenshots', { recursive: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page
    .locator('.hero-image.is-active img')
    .evaluate((img) => (img as HTMLImageElement).decode());
  await page.screenshot({ path: 'docs/screenshots/home-desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page
    .locator('.hero-image.is-active img')
    .evaluate((img) => (img as HTMLImageElement).decode());
  await page.screenshot({ path: 'docs/screenshots/home-mobile.png' });
  await page.goto('/contact');
  await page.screenshot({ path: 'docs/screenshots/contact-mobile.png' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/gallery');
  await page.screenshot({ path: 'docs/screenshots/gallery-desktop.png' });
});
