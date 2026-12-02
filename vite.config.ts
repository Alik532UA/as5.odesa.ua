import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { defineConfig } from 'vite';

// Версія береться з package.json під час збірки, а не дублюється в коді (VERSIONING-v8 § 1).
const pkg = JSON.parse(readFileSync('./package.json', 'utf-8')) as { version: string };

/**
 * Хеш власного інлайн-скрипта з `app.html` (SECURITY-v8 § 6.3, § 16).
 */
function inlineScriptHash(): `sha256-${string}` {
	const html = readFileSync('src/app.html', 'utf8');
	const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
	if (scripts.length !== 1) {
		throw new Error(
			`app.html: очікується рівно один інлайн <script>, знайдено ${scripts.length}. ` +
				'Хеш у CSP покриває лише один — інакше решта мовчки заблокується.'
		);
	}
	const body = scripts[0][1].replace(/\r\n/g, '\n');
	return `sha256-${createHash('sha256').update(body).digest('base64')}`;
}

export const kitCsp = {
	mode: 'hash',
	directives: {
		'default-src': ['self'],
		'script-src': ['self', 'https://www.googletagmanager.com', inlineScriptHash()],
		'style-src': ['self', 'unsafe-inline'],
		'img-src': ['self', 'data:', 'https:'],
		'font-src': ['self'],
		'media-src': ['self', 'https://carolinegabriel.com'],
		'connect-src': [
			'self',
			'https://www.googletagmanager.com',
			'https://*.google-analytics.com',
			'https://*.analytics.google.com'
		],
		'object-src': ['none'],
		'base-uri': ['self'],
		'form-action': ['self']
	}
} satisfies NonNullable<Parameters<typeof sveltekit>[0]>['csp'];

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// defaults to rune mode for the project, except for `node_modules`.
				runes: ({ filename }) => {
					const relativePath = relative(import.meta.dirname, filename);
					const pathSegments = relativePath.toLowerCase().split(sep);
					const isExternalLibrary = pathSegments.includes('node_modules');
					return isExternalLibrary ? undefined : true;
				}
			},
			version: { pollInterval: 60000 },
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: '404.html',
				precompress: true,
				strict: true
			}),
			paths: {
				base: ''
			},
			csp: kitCsp,
			prerender: {
				crawl: true,
				entries: [
					'/',
					'/about',
					'/history',
					'/competitions',
					'/admission',
					'/documents',
					'/test',
					'/beta-test-checklists',
					'/sitemap.xml'
				],
				handleHttpError: ({ path, referrer, message }) => {
					if (referrer === '/test' && /^\/news\/\d+$/.test(path)) {
						console.warn(`[prerender] відоме биття чернетки: ${path} (з ${referrer})`);
						return;
					}
					throw new Error(message);
				}
			}
		})
	],

	define: {
		__APP_VERSION__: JSON.stringify(pkg.version)
	},

	build: {
		rolldownOptions: {
			output: {
				manualChunks: (id) => {
					if (id.includes('node_modules/svelte/')) return 'svelte';
					if (id.includes('node_modules/svelte-i18n/')) return 'i18n';
					if (id.includes('node_modules/zod/')) return 'validation';
				}
			}
		},
		cssCodeSplit: true,
		chunkSizeWarningLimit: 500
	}
});
