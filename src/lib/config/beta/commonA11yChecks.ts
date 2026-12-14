import type { BetaCheck } from './types';

/**
 * Доступність (рівно те, чого axe не бачить), попередній перегляд теми
 * й налаштування смуги прокрутки. Винесено з `commonChecks.ts` для дотримання
 * межі розміру `.ts` (250 рядків, PROJECT-STRUCTURE-v8 § 7).
 */
export const COMMON_A11Y_CHECKS: readonly BetaCheck[] = [
	{
		id: 'common_15',
		tab: 'common',
		category: { uk: 'Прохід клавіатурою', en: 'Keyboard pass' },
		coverage: 'manual',
		text: {
			uk: 'Не торкаючись мишки, пройдіть головну лише клавішею Tab від початку до кінця. Рамка фокуса мусить бути видною на КОЖНОМУ кроці, а порядок — іти зверху вниз, як читається сторінка, без стрибків назад.',
			en: 'Without touching the mouse, walk the home page with Tab alone from start to finish. The focus ring must be visible at EVERY step, and the order must go top to bottom the way the page reads, without jumping back.'
		}
	},
	{
		id: 'common_16',
		tab: 'common',
		category: { uk: 'Прохід клавіатурою', en: 'Keyboard pass' },
		coverage: 'manual',
		text: {
			uk: 'Відкрийте меню шестерні й пройдіть Tab-ом п’ять-шість кроків. Фокус мусить лишатися ВСЕРЕДИНІ меню й не виходити на сторінку під ним; Esc мусить закривати меню й повертати фокус на саму шестерню.',
			en: 'Open the gear menu and walk five or six Tab steps. Focus must stay INSIDE the menu and never reach the page behind it; Esc must close it and return focus to the gear itself.'
		},
		steps: {
			uk: [
				'Відкрийте шестерню в шапці й натисніть Tab 5–6 разів підряд.',
				'Перевірте, що фокус не виходить на сторінку під меню, а натискання Esc повертає його на шестерню.'
			],
			en: [
				'Open the gear menu in the header and press Tab 5–6 times.',
				'Verify focus stays trapped inside the menu and pressing Esc returns focus to the gear trigger.'
			]
		}
	},
	{
		id: 'common_17',
		tab: 'common',
		category: { uk: 'Екранний читач', en: 'Screen reader' },
		coverage: 'manual',
		text: {
			uk: 'Увімкніть екранний читач (Windows: Ctrl+Win+Enter) і пройдіть шапку. Кожна кнопка мусить називатися тим, що вона робить — «Тема», «Мова», «Налаштування». Назви виду «кнопка», «зображення» або сам символ іконки означають дефект.',
			en: 'Turn on a screen reader (Windows: Ctrl+Win+Enter) and go through the header. Each button must be announced by what it does — «Theme», «Language», «Settings». Announcements like «button», «image» or the icon character itself mean a defect.'
		}
	},
	{
		id: 'common_18',
		tab: 'common',
		category: { uk: 'Прохід клавіатурою', en: 'Keyboard pass' },
		coverage: 'manual',
		negative: true,
		text: {
			uk: 'Пройдіть Tab-ом по головній і подивіться, чи фокус НЕ потрапляє на декоративні елементи: тло, розділювачі, іконки без дії. Кожна зупинка фокуса мусить щось робити — інакше на шляху до вмісту з’являються порожні кроки.',
			en: 'Tab through the home page and check that focus does NOT land on decorative elements: background, dividers, icons without an action. Every focus stop must do something — otherwise there are empty steps on the way to the content.'
		}
	},
	{
		id: 'common_19',
		tab: 'common',
		category: { uk: 'Вибір теми', en: 'Picking a theme' },
		coverage: 'manual',
		testid: 'settings-theme-dark-btn',
		text: {
			uk: 'На комп’ютері відкрийте шестерню й наведіть курсор на кнопку теми, якою ЗАРАЗ не користуєтесь, не натискаючи. Сторінка мусить показати цю тему цілком, а щойно курсор піде — повернутися до попередньої. Самі кнопки тем мусять бути пофарбовані кожна під СВОЮ тему, а не всі під поточну.',
			en: 'On a desktop, open the gear and hover the button of a theme you are NOT using, without clicking. The page must show that theme in full and return to the previous one as soon as the pointer leaves. The theme buttons themselves must each be coloured in THEIR OWN theme, not all in the current one.'
		},
		steps: {
			uk: [
				'Відкрийте шестерню в шапці й наведіть курсор на неактивну кнопку («Світла» або «Темна») в групі «Тема», не натискаючи.',
				'Переконайтеся, що обидві кнопки пофарбовані у кольори власних тем, сторінка показала передперегляд, а після відведення курсора повернулася попередня тема.'
			],
			en: [
				'Open the gear menu in the header and hover the inactive option («Light» or «Dark») under «Theme» without clicking.',
				'Verify both theme buttons keep their own theme styling, the page previews the hovered theme, and moving the pointer away restores the original theme.'
			]
		}
	},
	{
		id: 'common_20',
		tab: 'common',
		category: { uk: 'Смуга прокрутки', en: 'Scrollbar' },
		coverage: 'manual',
		testid: 'scrollbar-context-menu',
		text: {
			uk: 'На комп’ютері подивіться на смугу прокрутки праворуч: у спокої вона бліда й вузька, під курсором товщає й наливається кольором. Потягніть її — сторінка мусить іти за нею без ривків. Клацніть по ній правою кнопкою: мусить відкритися меню з двома режимами, і вибір «Стандартна» мусить повернути звичайну системну смугу.',
			en: 'On a desktop, look at the scrollbar on the right: at rest it is pale and thin, under the pointer it thickens and fills with colour. Drag it — the page must follow without stutter. Right-click it: a menu with two modes must open, and picking “Standard” must bring back the normal system scrollbar.'
		},
		steps: {
			uk: [
				'Наведіть курсор на праву авторську смугу прокрутки та потягніть її вгору й вниз.',
				'Клацніть правою кнопкою миші по смузі прокрутки та виберіть режим «Стандартна» — має повернутися системна смуга браузера.'
			],
			en: [
				'Hover the right-hand custom scrollbar and drag it up and down.',
				'Right-click the scrollbar and pick «Standard» to confirm it switches back to the browser’s native scrollbar.'
			]
		}
	},
	{
		id: 'common_21',
		tab: 'common',
		category: { uk: 'Смуга прокрутки', en: 'Scrollbar' },
		coverage: 'manual',
		negative: true,
		text: {
			uk: 'Оберіть «Стандартна» в тому меню й перезавантажте сторінку. Смуга мусить лишитися системною — власна НЕ мусить повернутися сама. Потім поверніть «Авторська» й перезавантажте ще раз: тепер на першому кадрі не мусить бути видно системної смуги, яка зникає за мить.',
			en: 'Pick “Standard” in that menu and reload the page. The scrollbar must stay the system one — the custom one must NOT come back on its own. Then switch back to “Author’s” and reload again: on the first frame there must be no system scrollbar that disappears a moment later.'
		},
		steps: {
			uk: [
				'Після перемикання на «Стандартна» натисніть F5 і переконайтеся, що авторська смуга не повернулася сама.',
				'Через шестерню («Смуга прокрутки» → «Авторська») або контекстне меню поверніть «Авторська», ще раз натисніть F5 і простежте за першим кадром завантаження.'
			],
			en: [
				'With «Standard» active, press F5 and verify the custom scrollbar does not reappear on its own.',
				'Switch back to «Author’s» (via scrollbar context menu or header Settings → «Scrollbar»), reload again, and confirm no native scrollbar flashes on the first frame.'
			]
		}
	}
];
