import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

/**
 * Базовий набір за CODE-QUALITY-v8 § 6.4.1.
 *
 * До цього конфіг починався блоком із семи `'off'` без жодного коментаря —
 * вимкнено було рівно те, чим пакет виражає власні CRITICAL і HIGH. `npm run
 * lint` давав нуль попереджень, і саме цей нуль ішов у звіт про якість. Порожній
 * звіт означав не «порушень немає», а «ніхто не питав».
 *
 * Правило з нулем порушень стоїть у `error` — щоб нуль лишався перевіреним.
 * Там, де борг є, стоїть `warn` із числом у коментарі: `off` ховає борг і
 * робить його невимірним, `warn` лишає його в звіті. Числа мають лише
 * зменшуватися.
 */
export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		},
		rules: {
			// --- Анти-патерни SVELTE-CORE-v8 § 6: ідіоми Svelte 4 та SvelteKit < 2.12.
			// Нуль звернень зараз; без правила наступний `writable()` дав би зелену збірку.
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: 'svelte/store',
							importNames: ['writable', 'readable', 'derived'],
							message:
								'Svelte 5: стан — $state/$derived у класі-контролері (.svelte.ts). SVELTE-CORE-v8, анти-патерни.'
						},
						{
							name: '$app/stores',
							message:
								'Deprecated із SvelteKit 2.12: `import { page } from "$app/state"`. SVELTE-CORE-v8 § 1.8.'
						}
					]
				}
			],

			// --- SECURITY-v8 § 13. CSP цих конструкцій не дозволяє, тож помилка
			// виявилася б лише в рантаймі у відвідувача. Нуль звернень.
			'no-eval': 'error',
			'no-implied-eval': 'error',
			'no-new-func': 'error',
			'no-script-url': 'error',

			// --- I18N-v8 § 4.3, HIGH. Без аргументу метод бере локаль СИСТЕМИ, а не
			// мову сайту: у розробника з українською системою на українському сайті
			// вивід збігається, ламається він в англійській версії. Нуль звернень.
			'no-restricted-syntax': [
				'error',
				{
					selector:
						'CallExpression[arguments.length=0][callee.property.name=/^toLocale(String|DateString|TimeString)$/]',
					message:
						'I18N-v8 § 4.3: передайте локаль явно — без неї береться локаль системи, а не мова сайту.'
				}
			],

			// --- SECURITY-v8 § 5. Правило вже є у flat/recommended — тут воно підняте
			// явно, щоб зміна пресету не зняла його мовчки.
			'svelte/no-at-html-tags': 'error',

			// --- ACCESSIBILITY-v8 § 10.5: a11y-попередження компілятора Svelte.
			'svelte/valid-compile': 'error',

			// --- Глушник, який більше нічого не глушить.
			//
			// Правило є у пресеті; тут воно підняте явно, бо вже спрацювало не
			// формально. `svelte-ignore` у Svelte діє не лише на наступний
			// елемент, а й на все його ПІДДЕРЕВО, і в `PianoModal` два рядки,
			// написані про тло модалки, мовчки накривали сімнадцять клавіш —
			// `<div onclick>` без ролі й таб-порядку. Коли клавіші стали
			// `<button>`, саме це правило одразу сказало, що другий глушник
			// зайвий. Без нього він лишився б у файлі й накрив би наступну таку
			// помилку так само тихо.
			'svelte/no-unused-svelte-ignore': 'error',

			// --- SVELTE-CORE-v8 § 1.5: голі Set/Map/Date як реактивний стан. Нуль.
			'svelte/prefer-svelte-reactivity': 'error',

			// --- CODE-QUALITY-v8 § 1: `@ts-ignore` без причини. Нуль звернень.
			'@typescript-eslint/ban-ts-comment': 'error',

			// --- CODE-QUALITY-v8, анти-патерни: `console.log` у продакшн-коді.
			// Було десять викликів, і половина з них — у гарячих місцях: на
			// кожній зміні тла, на кожному ресайзі, на кожному монтуванні. Вони
			// їхали у бандл відвідувача разом із `new Date().toISOString()`
			// поруч, тобто виконувалися й тоді, коли консоль ніхто не відкривав.
			//
			// `warn` і `error` лишаються дозволеними: це не сліди налагодження,
			// а свідомі повідомлення фасаду сховища, міграції та `errorLogger` —
			// єдиних місць, де в цьому проєкті взагалі є що сказати консолі.
			// Окремого LogService тут немає, тому межа проходить саме тут.
			'no-console': ['error', { allow: ['warn', 'error'] }],

			// --- Розібраний борг: правила, доведені до нуля й підняті в 'error' ---
			// Комент вище цього блоку колись обіцяв, що кожне з них має стати
			// 'error'. Стало: 2026-08-19 їхні числа дійшли до нуля, і 'error'
			// тепер тримає цей нуль перевіреним (CODE-QUALITY-v8 § 6.4.1,
			// останній пункт). Повернути 'warn' означає знову дозволити борг —
			// це видно в diff, на відміну від його тихого накопичення.

			// SVELTE-UI-v8 § 1.5, HIGH. Було 24 місця, потім 20, тепер 0. Ціна
			// ключа не нульова: дублікат кидає помилку в РАНТАЙМІ, а не на
			// збірці, тож ключ береться з поля, яке код і так вважає унікальним
			// (id, slug, src), а не з першого-ліпшого рядка. Там, де елементи
			// навмисно повторюються — клони каруселі, подвоєний список для
			// стрічки — ключем служить позиція, і це записано поруч.
			'svelte/require-each-key': 'error',

			// CODE-QUALITY-v8 § 1, HIGH. Було 4 місця, потім 2, тепер 0.
			// Останній `as any` приховував не відсутність типу, а його
			// наявність: `color` уже був у `NewsItemSchema`.
			'@typescript-eslint/no-explicit-any': 'error',

			// --- Борг, що лишається: 5 місць ---

			// SEO-v8 § 1.5. Було 13, потім 11, тепер 5. Різниця з `${base}/…` не
			// косметична: resolve() типізований проти списку реальних маршрутів.
			// П'ять, що лишилися, — там, де адреса приходить ВИРАЗОМ, який
			// лінтер перевірити не може: два зовнішні посилання соцмереж і одне
			// конкурсу зі словника, `replaceState` та посилання на неіснуючі
			// `/news/*` у чернетці. Тобто це не борг коду, а межа правила —
			// але 'warn' із числом чесніше за 'off' із поясненням.
			'svelte/no-navigation-without-resolve': 'warn',

			// Було 16 місць, потім 11, тепер 0. Службові імена не рахуються
			// боргом: `_`-префікс, залишок деструктуризації та параметр catch —
			// це ідіоми, а не техборг.
			'@typescript-eslint/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_?e$',
					// const { updatedAt, ...rest } = obj — стандартна ідіома «прибрати ключ».
					ignoreRestSiblings: true
				}
			]
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				parser: ts.parser
			}
		}
	},
	{
		// SECURITY-v8 § 5.3: JSON-LD збирається з власних даних сайту, а не з
		// вводу відвідувача. Це єдиний {@html} у проєкті, і він лишається винятком
		// із записаною причиною — правило нижче тримає межу для решти файлів.
		files: ['src/routes/+layout.svelte'],
		rules: {
			'svelte/no-at-html-tags': 'off'
		}
	},
	{
		// `.cjs` — це CommonJS за визначенням: `require()` тут не техборг, а формат.
		files: ['**/*.cjs'],
		rules: {
			'@typescript-eslint/no-require-imports': 'off'
		}
	},
	{
		// Скрипти в `scripts/` — CLI-інструменти, і `console.log` тут не слід
		// налагодження, а ЄДИНИЙ спосіб віддати результат: саме його читає
		// людина в терміналі й крок CI у логу прогону. Заборона стосується
		// коду, який їде в браузер відвідувача, а не цих файлів.
		files: ['scripts/**'],
		rules: {
			'no-console': 'off'
		}
	},
	{
		/*
		 * `.claude/` — не вихідний код, а робочі копії інструментів. Паралельна
		 * сесія кладе туди git-worktree з ПОВНОЮ копією проєкту, разом із
		 * `tsconfig.json`; без цього рядка eslint бачить два корені конфігурації й
		 * розбирає чужу копію як свою. Заміряно 26.08 у `Slovko`: один
		 * `.claude/worktrees/…/src/lib/utils/storageMigration.ts` дав `Parsing
		 * error` — тобто `eslint .` став червоний на коді, якого в проєкті немає.
		 * Урок узятий з `VetCrewGames`, де цей рядок уже стоїть.
		 */
		ignores: ['build/', '.svelte-kit/', 'dist/', 'static/', '.claude/']
	},

	/**
	 * STORAGE-NAMESPACE-v10 § 4: прямий доступ до Web Storage заборонений у коді застосунку.
	 *
	 * Origin спільний із сусідніми проєктами, тож ключ без префікса — це не
	 * дрібниця, а чужі дані. Доти заборона трималася лише на рядку в AGENTS.md,
	 * і три проєкти з восьми вже її порушували, чого не помітив ніхто.
	 *
	 * Перевіряються голі глобали й доступ через `window`, `globalThis` та `self`.
	 */
	{
		files: ['src/**/*.{js,ts,svelte}'],
		rules: {
			'no-restricted-globals': [
				'error',
				{ name: 'localStorage', message: 'STORAGE-NAMESPACE-v8: лише через фасад storage.' },
				{ name: 'sessionStorage', message: 'STORAGE-NAMESPACE-v8: лише через фасад storage.' }
			],
			'no-restricted-properties': [
				'error',
				...['window', 'globalThis', 'self'].flatMap((object) => [
					{ object, property: 'localStorage', message: 'STORAGE-NAMESPACE-v10: лише через фасад storage.' },
					{ object, property: 'sessionStorage', message: 'STORAGE-NAMESPACE-v10: лише через фасад storage.' }
				])
			]
		}
	},
	{
		// Три категорії, і кожна законна за самим каноном:
		//   1. Фасад — тут прямий доступ Є реалізацією (Крок 3).
		//   2. Модуль міграції — читає ключі БЕЗ префікса, і це єдине легальне
		//      місце, де так можна (Крок 4). Лежить у services/ або utils/
		//      залежно від проєкту, тому шаблон без шляху.
		//   3. Тести фасаду й e2e — вони мусять читати й засівати сирі ключі,
		//      інакше нічим довести, що префікс справді додається.
		files: [
			'src/lib/services/storage.ts',
			'src/lib/services/storage/**',
			'src/lib/config/storage.ts',
			'**/storageMigration.ts',
			'**/*.test.ts',
			'**/*.spec.ts',
			'**/*.test.js',
			'**/*.spec.js',
			'**/storage.test.ts',
			'**/storage.spec.ts',
			'tests/**',
			'e2e/**'
		],
		rules: {
			'no-restricted-globals': 'off',
			'no-restricted-properties': 'off'
		}
	}
);
