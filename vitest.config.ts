import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(
	viteConfig,
	defineConfig({
		resolve: {
			conditions: ['browser']
		},
		test: {
			globals: true,
			environment: 'jsdom',
			include: ['src/**/*.{test,spec}.ts'],
			coverage: {
				provider: 'v8',
				reporter: ['text', 'json', 'html'],
				exclude: ['node_modules/', 'build/', '.svelte-kit/', 'static/']
			}
		}
	})
);
