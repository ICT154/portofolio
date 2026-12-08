import { expect, test } from '@playwright/test';

test('home renders with security headers and zero console/CSP errors', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (msg) => {
		if (msg.type() === 'error') errors.push(msg.text());
	});
	page.on('pageerror', (err) => errors.push(err.message));

	const response = await page.goto('/');
	expect(response).not.toBeNull();
	expect(response!.status()).toBe(200);

	const headers = response!.headers();
	expect(headers['x-content-type-options']).toBe('nosniff');
	expect(headers['x-frame-options']).toBe('DENY');
	expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
	expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
	expect(headers['x-request-id']).toBeTruthy();

	await expect(page.getByRole('heading', { level: 1 })).toContainText('Reliable APIs.');
	await expect(page.getByRole('link', { name: 'View case studies' })).toBeVisible();
	await expect(page.getByRole('button', { name: /copy radengozal@gmail\.com/i })).toBeVisible();
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		'https://ahmadghozali.my.id/og-image.png'
	);
	await expect(page.locator('.telemetry-bg canvas')).toBeAttached();
	await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
	expect(errors).toEqual([]);
});

test('mobile viewport has no horizontal overflow and supports navigation menu', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto('/');

	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow).toBeLessThanOrEqual(1);

	const toggle = page.getByRole('button', { name: /open navigation menu/i });
	await expect(toggle).toBeVisible();
	await toggle.click();

	const mobileNav = page.locator('#mobile-nav');
	await expect(mobileNav).toBeVisible();
	await mobileNav.getByRole('link', { name: 'Security' }).click();
	await expect(page).toHaveURL(/\/security$/);
	await expect(mobileNav).toBeHidden();
});

test('theme toggle updates data-theme and persists across reload', async ({ page }) => {
	await page.goto('/');
	const initial = await page.evaluate(() => document.documentElement.dataset.theme);

	await page
		.locator('.desktop-nav')
		.getByRole('button', { name: /switch to (dark|light) theme/i })
		.click();

	const toggled = await page.evaluate(() => document.documentElement.dataset.theme);
	expect(toggled).not.toBe(initial);

	await page.reload();
	const persisted = await page.evaluate(() => document.documentElement.dataset.theme);
	expect(persisted).toBe(toggled);
});

test('motion toggle pauses background animation and persists across reload', async ({ page }) => {
	await page.goto('/');
	const bg = page.locator('.telemetry-bg');
	await expect(bg).toHaveAttribute('data-motion', 'active');

	const pauseBtn = page
		.locator('.desktop-nav')
		.getByRole('button', { name: /pause background animation/i });
	await pauseBtn.click();

	await expect(bg).toHaveAttribute('data-motion', 'paused');
	await expect(
		page.locator('.desktop-nav').getByRole('button', { name: /resume background animation/i })
	).toHaveAttribute('aria-pressed', 'true');

	await page.reload();
	await expect(bg).toHaveAttribute('data-motion', 'paused');
});

test('project detail renders case study content and Mermaid SVG', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (err) => errors.push(err.message));

	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/projects/elysia-whatsapp-bot');
	await expect(page.locator('.telemetry-bg')).toHaveClass(/quiet/);
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Elysia WhatsApp Bot API');
	await expect(page.getByRole('heading', { name: 'Architecture' })).toBeVisible();
	await expect(page.getByRole('complementary', { name: 'On this page' })).toBeVisible();
	await expect(page.getByRole('link', { name: /Repository/i })).toHaveAttribute(
		'href',
		'https://github.com/ICT154/elysia-whatsapp-bot'
	);
	await page.locator('.diagram').scrollIntoViewIfNeeded();
	await expect(page.locator('.diagram svg')).toBeVisible({ timeout: 10_000 });
	expect(errors).toEqual([]);
});

test('about page renders experience, education, and certifications', async ({ page }) => {
	await page.goto('/about');
	await expect(page.getByRole('heading', { name: /Where I’ve built/i })).toBeVisible();
	await expect(page.getByText('Footprint IT')).toBeVisible();
	await expect(page.getByText('PT Lintas Teknologi Madani')).toBeVisible();
	await expect(page.getByText('Politeknik Praktisi Bandung')).toBeVisible();
	await expect(page.getByText('AWS AI Academy 2026')).toBeVisible();
});

test('playground sends requests, shows headers, and demonstrates 422 validation', async ({
	page
}) => {
	await page.goto('/playground');
	await expect(page.getByRole('heading', { name: 'API playground' })).toBeVisible();

	await page.getByLabel('Endpoint').selectOption('echo');
	await page.getByRole('button', { name: 'Send request' }).click();
	await expect(page.locator('.response .output')).toContainText('Hello from the playground');
	await expect(page.getByRole('button', { name: 'Copy JSON' })).toBeVisible();

	await page.getByRole('tab', { name: /Headers/i }).click();
	await expect(page.locator('.headers-table')).toContainText('x-request-id');

	await page.getByRole('button', { name: 'Unknown field (422)' }).click();
	await page.getByRole('button', { name: 'Send request' }).click();
	await page.getByRole('tab', { name: 'Body' }).click();
	await expect(page.locator('.response .output')).toContainText('validation_failed');
});

test('API, OpenAPI, RSS, and sitemap endpoints respond with valid contracts', async ({
	request
}) => {
	const health = await request.get('/api/health');
	expect(health.ok()).toBeTruthy();
	const healthBody = (await health.json()) as Record<string, unknown>;
	expect(healthBody.status).toBe('ok');
	expect(typeof healthBody.version).toBe('string');
	expect(typeof healthBody.uptimeSeconds).toBe('number');

	const projects = await request.get('/api/v1/projects?tag=TypeScript&limit=2');
	expect(projects.ok()).toBeTruthy();
	const projectsBody = (await projects.json()) as { data: unknown[]; meta: { count: number } };
	expect(projectsBody.meta.count).toBeGreaterThan(0);

	const badProjects = await request.get('/api/v1/projects?limit=99');
	expect(badProjects.status()).toBe(400);

	const openapi = await request.get('/openapi.json');
	expect(openapi.ok()).toBeTruthy();
	expect(openapi.headers()['cross-origin-resource-policy']).toBe('cross-origin');

	const rss = await request.get('/rss.xml');
	expect(rss.ok()).toBeTruthy();
	expect(await rss.text()).toContain('<rss version="2.0"');

	const sitemap = await request.get('/sitemap.xml');
	expect(sitemap.ok()).toBeTruthy();
	expect(await sitemap.text()).toContain('<urlset');

	const ogImage = await request.get('/og-image.png');
	expect(ogImage.ok()).toBeTruthy();
	expect(ogImage.headers()['content-type']).toContain('image/png');

	const missing = await request.get('/this-page-does-not-exist');
	expect(missing.status()).toBe(404);
	expect(await missing.text()).toContain('noindex,nofollow');
});
