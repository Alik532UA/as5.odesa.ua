import type { BetaCheck } from './types';

/**
 * Наскрізна вкладка: шапка, підвал, теми, мова, шрифти.
 *
 * Кожен пункт написаний ПІСЛЯ читання коду, а не замість (BETA-CHECKLIST-v8
 * § 7.2). У джерелі канону з дев'яноста пунктів вісім описували неправду, і три
 * з них були просто вигадані — тестувальник поставив би «не працює» справному
 * коду, і кожен такий пункт коштує двічі.
 *
 * Кілька пунктів нижче — `covered`. Вони лишаються в списку саме тому, що
 * покриті: це контрольна група. Якщо людина знайде тут поломку, новина гірша за
 * звичайний баг — вона означає дефект ТЕСТА, і знецінює зелені прогони.
 */
export const COMMON_CHECKS: readonly BetaCheck[] = [
	{
		id: 'common_1',
		tab: 'common',
		category: { uk: 'Шрифт', en: 'Typeface' },
		coverage: 'manual',
		text: {
			uk: 'Подивіться на заголовок «Одеська школа мистецтв №5» у шапці. Літери мусять бути вузькі й рівні (шрифт e-Ukraine), а не звичайні системні як у Word.',
			en: 'Look at the "Odesa School of Arts №5" heading in the header. The letters must be narrow and even (the e-Ukraine font), not the default system font you see in Word.'
		}
	},
	{
		id: 'common_2',
		tab: 'common',
		category: { uk: 'Консоль браузера', en: 'Browser console' },
		coverage: 'manual',
		negative: true,
		text: {
			uk: 'Відкрийте консоль браузера (F12, вкладка Console) і перезавантажте сторінку. Червоних рядків, що починаються зі слова «Refused», бути НЕ мусить.',
			en: 'Open the browser console (F12, Console tab) and reload the page. There must be NO red lines starting with the word "Refused".'
		}
	},
	{
		id: 'common_3',
		tab: 'common',
		category: { uk: 'Вибір теми', en: 'Picking a theme' },
		coverage: 'manual',
		testid: 'header-settings-btn',
		text: {
			uk: 'Натисніть шестерню в шапці, оберіть темну тему й перезавантажте сторінку. Сайт мусить одразу відкритися темним — світлого спалаху на початку завантаження бути не мусить.',
			en: 'Press the gear icon in the header, pick the dark theme and reload the page. The site must come up dark right away, with no flash of light colours while it loads.'
		},
		steps: {
			uk: [
				'У правому краї шапки натисніть іконку налаштувань (шестерня).',
				'У групі «Тема» виберіть «Темна» і натисніть F5 (оновлення сторінки).',
				'Перевірте, що сторінка одразу з’являється темною без білого чи світлого спалаху.'
			],
			en: [
				'In the right side of the header, press the settings (gear) icon.',
				'Under «Theme», select «Dark» and reload the page (F5).',
				'Verify the page appears dark immediately with no bright flash during loading.'
			]
		}
	},
	{
		id: 'common_4',
		tab: 'common',
		category: { uk: 'Системна тема', en: 'System theme' },
		coverage: 'covered',
		test: 'src/lib/states/ui.svelte.test.ts',
		text: {
			uk: 'Не торкаючись шестерні на сайті, перемкніть тему в налаштуваннях системи (світла ↔ темна). Кольори сайту мусять змінитися разом із нею.',
			en: 'Without touching the gear on the site, switch the theme in your system settings (light ↔ dark). The site colours must change along with it.'
		}
	},
	{
		id: 'common_5',
		tab: 'common',
		category: { uk: 'Системна тема', en: 'System theme' },
		coverage: 'covered',
		test: 'src/lib/states/ui.svelte.test.ts',
		negative: true,
		testid: 'header-settings-btn',
		text: {
			uk: 'Оберіть тему шестернею в шапці, а потім перемкніть тему системи. Тепер сайт перемикатися НЕ мусить — ваш власний вибір головніший за системний.',
			en: 'Pick a theme with the gear in the header, then switch your system theme. Now the site must NOT follow it — your own choice outranks the system one.'
		},
		steps: {
			uk: [
				'Відкрийте шестерню в шапці й оберіть у групі «Тема» пункт «Світла» або «Темна».',
				'Змініть системну тему на протилежну й переконайтеся, що сайт зберіг обрану вами тему.'
			],
			en: [
				'Open the gear menu in the header and select «Light» or «Dark» under «Theme».',
				'Switch the OS theme to the opposite one and confirm the site keeps your chosen theme.'
			]
		}
	},
	{
		id: 'common_6',
		tab: 'common',
		category: { uk: 'Меню на телефоні', en: 'Mobile menu' },
		coverage: 'manual',
		testid: 'header-burger-btn',
		text: {
			uk: 'На телефоні натисніть кнопку меню в шапці. Меню мусить розкритися на весь екран, а поточна сторінка в ньому — бути підкресленою.',
			en: 'On a phone, press the menu button in the header. The menu must open full-screen, and the page you are on must be underlined in it.'
		},
		steps: {
			uk: [
				'Відкрийте будь-яку сторінку на телефоні (або звузьте вікно) й натисніть кнопку меню в шапці.',
				'Перевірте, що меню розгортається на весь екран і активний пункт у ньому підкреслений.'
			],
			en: [
				'Open any page on a phone (or narrow window) and tap the burger menu button in the header.',
				'Verify the menu expands full-screen and the active route is underlined inside it.'
			]
		}
	},
	{
		id: 'common_7',
		tab: 'common',
		category: { uk: 'Клавіатура в меню', en: 'Keyboard in the menu' },
		coverage: 'manual',
		negative: true,
		testid: 'header-burger-btn',
		text: {
			uk: 'Відкрийте меню кнопкою в шапці й натискайте Tab. Рамка фокуса мусить ходити по пунктах меню й повертатися на хрестик; вийти на сторінку під меню вона НЕ мусить.',
			en: 'Open the menu with the header button and press Tab repeatedly. The focus ring must cycle through the menu items and return to the close button; it must NOT escape to the page behind the menu.'
		},
		steps: {
			uk: [
				'На вузькому екрані відкрийте меню кнопкою в шапці.',
				'Натискайте Tab до проходження всіх пунктів та переконайтеся, що фокус циклічно повертається на кнопку закриття (хрестик), не виходячи на сторінку.'
			],
			en: [
				'On mobile viewport width open the menu from the header.',
				'Press Tab repeatedly across all links and confirm focus wraps back to the close button instead of escaping behind the overlay.'
			]
		}
	},
	{
		id: 'common_8',
		tab: 'common',
		category: { uk: 'Розмір під палець', en: 'Touch targets' },
		coverage: 'manual',
		negative: true,
		// Пункт питає про три елементи, а локатор називає один — той, з якого
		// починається перевірка. Інваріант § 5.3 вимагає саме назвати вхід, а не
		// перелічити все; прибрати поле, не знайшовши локатора, було б рівно тією
		// помилкою, проти якої він написаний.
		testid: 'header-settings-btn',
		text: {
			uk: 'На телефоні натисніть пальцем шестерню, кнопку меню й посилання в підвалі. Жодне з них НЕ мусить вимагати цілитися — влучати треба з першого разу.',
			en: 'On a phone, tap the gear, the menu button and the footer links with your finger. None of them must require aiming — each should hit on the first try.'
		}
	},
	{
		id: 'common_9',
		tab: 'common',
		category: { uk: 'Мова', en: 'Language' },
		coverage: 'testable',
		text: {
			uk: 'Перемкніть мову на English у шестерні. Написи мусять стати англійськими, і сторінка не мусить смикнутися чи втратити прокрутку.',
			en: 'Switch the language to English with the gear. All labels must become English, and the page must not jump or lose its scroll position.'
		},
		steps: {
			uk: [
				'Прокрутіть трохи сторінку вниз і натисніть шестерню в шапці.',
				'У групі «Мова» перемкніться на EN і перевірте, що всі підписи стали англійськими, а позиція прокрутки не змінилася.'
			],
			en: [
				'Scroll down slightly and open the gear icon in the header.',
				'Switch to EN under «Language» and verify all labels translate while scroll position stays intact.'
			]
		}
	},
	{
		id: 'common_10',
		tab: 'common',
		category: { uk: 'Перехід до вмісту', en: 'Skip to content' },
		coverage: 'testable',
		testid: 'skip-to-content-link',
		text: {
			uk: 'Клацніть у порожнє місце сторінки й натисніть Tab один раз. Угорі мусить з’явитися напис «Перейти до основного контенту», який працює як посилання.',
			en: 'Click an empty spot on the page and press Tab once. A "Skip to main content" link must appear at the top and must work as a link.'
		}
	},
	{
		id: 'common_11',
		tab: 'common',
		category: { uk: 'Контраст', en: 'Contrast' },
		coverage: 'testable',
		text: {
			uk: 'Пройдіть сторінку очима в темній темі. Жоден напис не мусить зникати, зливаючись із тлом, і жодна кнопка не мусить ставати нечитною.',
			en: 'Look through the page in the dark theme. No text must disappear into its background, and no button must become unreadable.'
		}
	},
	/*
	 * Два пункти нижче — єдиний спосіб підтвердити WCAG SC 2.1.4 (HOTKEYS-v8 § 6).
	 * Машина бачить, що перемикач є й що обробник його читає; що він СПРАВДІ
	 * відрізає клавіші — різне твердження, і перевіряється лише прогоном.
	 */
	{
		id: 'common_12',
		tab: 'common',
		category: { uk: 'Гарячі клавіші', en: 'Keyboard shortcuts' },
		coverage: 'manual',
		testid: 'settings-hotkeys-on-btn',
		text: {
			uk: 'Клацніть у порожнє місце сторінки й натисніть клавішу T. Тема мусить перемкнутися. Так само L перемикає мову, а B — тло за спиною сторінки.',
			en: 'Click an empty spot on the page and press the T key. The theme must switch. In the same way L switches the language and B switches the background behind the page.'
		},
		steps: {
			uk: [
				'Клацніть на порожній ділянці сторінки (поза полем вводу) і натисніть T — тема має перемкнутися.',
				'Натисніть L (перемкнеться мова) та B (зміниться «Динамічний фон»).'
			],
			en: [
				'Click an empty area outside any input and press T to confirm theme switches.',
				'Press L to switch language and B to cycle the «Dynamic Background» mode.'
			]
		}
	},
	{
		id: 'common_14',
		tab: 'common',
		category: { uk: 'Зменшений рух', en: 'Reduced motion' },
		coverage: 'manual',
		testid: 'debug-background-2-btn',
		text: {
			uk: 'Увімкніть у налаштуваннях системи «зменшити рух» (Windows: Спеціальні можливості → Візуальні ефекти; iOS: Доступність → Рух) і поверніться на сайт. Тло за спиною сторінки мусить завмерти й не рухатися при прокрутці.',
			en: 'Turn on "reduce motion" in your system settings (Windows: Accessibility → Visual effects; iOS: Accessibility → Motion) and return to the site. The background behind the page must freeze and stop moving as you scroll.'
		}
	},
	{
		id: 'common_13',
		tab: 'common',
		category: { uk: 'Гарячі клавіші', en: 'Keyboard shortcuts' },
		coverage: 'manual',
		negative: true,
		testid: 'settings-hotkeys-off-btn',
		text: {
			uk: 'У шестерні знайдіть «Гарячі клавіші» й натисніть «Вимк». Тепер клавіші T, L і B змінювати НІЧОГО не мусять, а Esc мусить і далі закривати меню.',
			en: 'In the gear menu find "Keyboard shortcuts" and press "Off". Now the T, L and B keys must change NOTHING, while Esc must still close the menu.'
		},
		steps: {
			uk: [
				'Відкрийте шестерню в шапці й у розширеному меню знайдіть «Гарячі клавіші».',
				'Натисніть «Вимк», клацніть на сторінку й натисніть T, L, B — змін не має бути.',
				'Відкрийте шестерню знову і натисніть Esc — меню має закритися.'
			],
			en: [
				'Open the gear menu in the header and locate «Keyboard shortcuts».',
				'Select «Off», click on the page and press T, L, and B — nothing should change.',
				'Reopen the gear menu and press Esc — confirm the menu still closes.'
			]
		}
	}
];
