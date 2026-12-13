import json from '@rollup/plugin-json';
import nodeResolve from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';
import typescript from '@rollup/plugin-typescript';
import copy from 'rollup-plugin-copy';
import css from 'rollup-plugin-import-css';
import { buildTranslations } from 'translations';

const isProduction = process.env.BUILD === 'production';
const doTranslations = process.env.TRANSLATIONS === 'true';

if (doTranslations) {
	console.info('Building translations');
	await buildTranslations('./src/client/json/i18n/translations.json', './src/client/json/i18n/', undefined, '\t');
}

export default [
	{
		input: './src/client/ts/application.ts',
		output: {
			file: `./build/client/js/application.js`,
			format: 'esm'
		},
		plugins: [
			css(),
			//isProduction ? del({ targets: 'build/*' }) : null,
			json({
				compact: true,
			}),
			typescript(),
			nodeResolve({
			}),
			isProduction ? terser() : null,
			copy({
				copyOnce: true,
				targets: [
					{ src: 'src/client/index.html', dest: 'build/client/' },
				]
			}),
		],
		onwarn: function onwarn(warning, warn) {
			// Disable circular dependencies in modules
			if (warning.code == 'CIRCULAR_DEPENDENCY' && warning.importer && warning.importer.startsWith('node_modules/')) {
				return;
			}
			warn(warning);
		},
	}
];
