import { locale } from 'svelte-i18n';
import { storage } from '#lib/services/storage.ts';
import { isScrollbarMode, type ScrollbarMode } from '#lib/config/scrollbarModes.ts';

/** Реекспорт для наявних імпортерів: тип живе в конфігу. */
export type { ScrollbarMode };

class UIState {
	isMenuOpen = $state(false);
	theme = $state<'light' | 'dark'>('light');
	backgroundType = $state<0 | 1 | 2 | 3>(2);
	isThemeChanging = $state(false);
	isLangChanging = $state(false);
	// Debug toggles
	enableDynamicBackground = $state(true);
	enableBlurEffect = $state(true);

	/**
	 * Чим показувати положення на сторінці (SCROLLBAR).
	 *
	 * `custom` типово: файл канону застосовано саме тому, що нативна смуга
	 * забирає ширину сторінки — а тут вона помітна, бо сторінки вузькі, з
	 * великими полями, і поява смуги зсуває вміст. Відкриватися нативною після
	 * цього було б дивно.
	 *
	 * SYNC: значення продубльоване в скрипті першого кадру `src/app.html`, який
	 * не може імпортувати цей модуль. Розходження видно як мигання смуги під час
	 * гідрації — тобто рівно те, заради чого той скрипт і є.
	 */
	scrollbarMode = $state<ScrollbarMode>('custom');

	/**
	 * Чи діють одиночні літерні скорочення сайту (`T`, `L`, `B`).
	 *
	 * **Це виконання WCAG SC 2.1.4 Character Key Shortcuts, рівень A**
	 * (HOTKEYS-v8 § 3) — тобто мінімальний рівень доступності, а не зручність.
	 * Критерій вимагає одного з трьох: вимкнути, перепризначити або діяти лише
	 * у фокусі. Обрано перше — перемикач у наявних налаштуваннях; перепризначення
	 * коштувало б діалогу конфліктів заради трьох клавіш, а «лише у фокусі» на
	 * сайті-візитівці означає скорочення, яких немає.
	 *
	 * Кому це потрібно насправді: тим, хто вводить текст голосом. Диктування
	 * розсипається на одиночні літери, і кожна виконує команду — сторінка починає
	 * миготіти темами й мовами, і причини цього не видно.
	 *
	 * Типово `true`: вимикач для тих, кому він потрібен, а не для всіх.
	 */
	hotkeysEnabled = $state(true);

	constructor() {
		if (typeof window !== 'undefined') {
			// Тема: збережений вибір, інакше налаштування системи.
			//
			// `persist: false` тут — не оптимізація, а суть. Доти цей блок ішов
			// через звичайний `setTheme`, який ЗАВЖДИ пише у сховище, і в гілці
			// «збереженого вибору немає, система темна» одразу створював запис
			// `theme=dark`. Далі слухач нижче питає рівно `storage.get('theme')`,
			// щоб відрізнити «користувач обрав» від «беремо з системи» — і після
			// такого запису відповідь назавжди «обрав».
			//
			// Наслідок був асиметричний і тому непомітний: у світлій системі
			// `setTheme('light')` виходив по `this.theme === t` ще до запису, тож
			// стеження за системою працювало; у темній — не працювало ЖОДНОГО
			// разу. Відвідувач із темною системою, перемкнувши її на світлу,
			// лишався в темній темі без пояснення, бо сам він нічого не обирав.
			// `matchMedia` береться ОДИН раз і перевіряється один раз. Доти
			// перше звернення було під `window.matchMedia && …`, а друге (слухач
			// нижче) — голе. Тобто перевірка була, і не захищала: у середовищі
			// без `matchMedia` конструктор кидав саме на другому рядку. А цей
			// клас — module-level синглтон, який імпортує `+layout.svelte`, тож
			// виняток тут падає під час завантаження модуля й забирає сайт
			// цілком, а не лише перемикач теми.
			const darkQuery = window.matchMedia?.('(prefers-color-scheme: dark)') ?? null;
			const savedTheme = storage.get('theme') as 'light' | 'dark' | null;
			const initialTheme = savedTheme ?? (darkQuery?.matches ? 'dark' : 'light');

			// Напряму, а не через `setTheme`: той виходить достроково, коли тема
			// збігається з полем, і DOM лишався б синхронізованим лише завдяки
			// анти-FOUC скрипту в `app.html`. Той скрипт має власний `try/catch`,
			// тобто його відмова мовчазна — покладатися на неї як на єдине
			// джерело атрибута означало б тримати стан, який ніхто не виставив.
			this.theme = initialTheme;
			this.applyThemeToDocument(initialTheme);

			// Тип тла зі сховища
			const savedBg = storage.get('backgroundType') as '0' | '1' | '2' | '3' | null;
			if (savedBg) {
				this.backgroundType = parseInt(savedBg) as 0 | 1 | 2 | 3;
			}

			// Діагностичні перемикачі зі сховища
			const enableDynBg = storage.get('enableDynamicBackground');
			if (enableDynBg !== null) {
				this.enableDynamicBackground = enableDynBg === 'true';
			}
			const enableBlur = storage.get('enableBlurEffect');
			if (enableBlur !== null) {
				this.enableBlurEffect = enableBlur === 'true';
			}
			// Зберігається так само, як решта перемикачів: STORAGE-NAMESPACE-v8
			// вимагає, щоб стан жив під префіксом проєкту, а не голим ключем.
			const hotkeys = storage.get('hotkeysEnabled');
			if (hotkeys !== null) {
				this.hotkeysEnabled = hotkeys === 'true';
			}

			// Валідується при читанні: у сховищі вже може лежати режим, якого в
			// проєкті немає (стара збірка, чужий запис на спільному origin), і
			// присвоєння без перевірки дало б смугу, що не малює нічого.
			const mode = storage.get('scrollbarMode');
			if (isScrollbarMode(mode)) this.scrollbarMode = mode;
			
			// Стеження за системною темою. `persist: false` — з тієї ж причини,
			// що й вище: системна зміна не є вибором користувача, і записати її
			// означало б вимкнути це стеження після першого ж спрацювання.
			darkQuery?.addEventListener('change', (e) => {
				if (!storage.get('theme')) {
					this.setTheme(e.matches ? 'dark' : 'light', { persist: false });
				}
			});
		}
	}

	toggleMenu = () => {
		this.isMenuOpen = !this.isMenuOpen;
		// Взаємне виключення — тут, а не в `$effect` у шапці, де воно було раніше.
		// Ефект, що стежив за двома полями й гасив одне з них, — це те саме правило,
		// але записане там, де його не видно жодному іншому власнику стану.
		if (this.isMenuOpen) this.isSettingsOpen = false;
		// Блокуємо скрол при відкритому меню
		if (typeof document !== 'undefined') {
			document.body.style.overflow = this.isMenuOpen ? 'hidden' : '';
		}
	};

	closeMenu = () => {
		this.isMenuOpen = false;
		if (typeof document !== 'undefined') {
			document.body.style.overflow = '';
		}
	};

	/**
	 * Випадайка налаштувань у шапці.
	 *
	 * **Тут, а не в самій шапці, і причина не в розмірі файла.** Вона взаємно
	 * виключна з мобільним меню, а те живе тут — тобто правило «одночасно відкрите
	 * лише одне» мало двох власників у двох файлах і трималося `$effect`-ом, який
	 * стежив за одним полем і гасив інше. Другий споживач (гаряча клавіша `Esc`) не
	 * мав до цього стану доступу взагалі.
	 */
	isSettingsOpen = $state(false);

	toggleSettings = () => {
		if (this.isMenuOpen) this.closeMenu();
		this.isSettingsOpen = !this.isSettingsOpen;
	};

	closeSettings = () => {
		this.isSettingsOpen = false;
	};

	/**
	 * Тривалість блюру, яким прикривається перемикання теми чи мови.
	 * Одне джерело для `setTimeout` і для CSS-переходу в `+layout.svelte`
	 * (`.theme-transition-overlay`, 0.3s) — розійшовшись, вони дали б або
	 * миготіння, або зайву паузу.
	 */
	private static readonly BLUR_MS = 300;

	/**
	 * Проводить зміну під блюром: показати завісу, дочекатися, застосувати,
	 * прибрати. `set` каже, який саме прапорець піднімати, бо тема й мова
	 * малюють ту саму завісу з різних причин.
	 */
	private async underBlur(set: (on: boolean) => void, apply: () => void) {
		const withBlur = this.enableBlurEffect;
		if (withBlur) {
			set(true);
			await new Promise((r) => setTimeout(r, UIState.BLUR_MS));
		}

		apply();

		if (withBlur) {
			setTimeout(() => set(false), UIState.BLUR_MS);
		}
	}

	/**
	 * Зміна мови (I18N-v8 § 5.1: мова — стан контролера, не компонента).
	 *
	 * Доти ця функція жила в `HeaderSection.svelte` і звідти писала в
	 * `ui.isLangChanging` напряму. Тобто поле стану мало рівно одного
	 * записувача, і той був у розмітці: перемкнути мову звідкись іще означало б
	 * скопіювати таймінги блюру разом із ним, а розійшовшись, копії дали б
	 * завісу, яка не зникає.
	 */
	setLanguage = async (lang: string) => {
		await this.underBlur(
			(on) => (this.isLangChanging = on),
			() => locale.set(lang)
		);
	};

	/**
	 * Синхронізує DOM із темою. Нічого не зберігає й не читає стану — саме тому
	 * її можна викликати і з конструктора, і зі зміни теми.
	 */
	private applyThemeToDocument(t: 'light' | 'dark') {
		if (typeof document === 'undefined') return;
		document.documentElement.setAttribute('data-theme', t);
		// Tell browser we handle color schemes — prevents auto-dark-mode.
		// `only light`, а не `light dark`: те саме, що в скрипті першого кадру
		// (UI-UX-v9 `UIUX-ONLY-LIGHT`).
		const csMeta = document.querySelector('meta[name="color-scheme"]');
		if (csMeta) csMeta.setAttribute('content', t === 'dark' ? 'dark' : 'only light');
		document.documentElement.classList.toggle('dark-theme', t === 'dark');
	}

	/**
	 * @param options.persist `true` (типово) — це ВИБІР користувача, і його
	 * треба запам'ятати. `false` — тему нав'язала система або перше
	 * завантаження; запис зробив би її «вибором» і назавжди відрізав стеження
	 * за системною темою (див. конструктор).
	 */
	/**
	 * Показує тему «на пробу», поки курсор на її кнопці; `null` — вертає обрану
	 * (THEME-SWITCHER § 2.2).
	 *
	 * НЕ чіпає `theme` і нічого не зберігає: малює документ напряму. Інакше
	 * підсвітка `.active` їхала б за курсором, а після відведення сторінка
	 * лишалася б у тій темі, на якій мишу востаннє тримали — тобто випадковий
	 * рух через панель мовчки міняв би настройку.
	 *
	 * `isThemeChanging` гасить прев'ю: `setTheme` тримає завісу, і за цей час
	 * курсор зазвичай іде з кнопки — `previewTheme(null)` повернув би СТАРУ
	 * тему поверх щойно обраної.
	 */
	previewedTheme = $state<'light' | 'dark' | null>(null);

	previewTheme = (t: 'light' | 'dark' | null) => {
		if (typeof document === 'undefined' || this.isThemeChanging) return;
		this.previewedTheme = t;
		this.startThemeShift();
		this.applyThemeToDocument(t ?? this.theme);
	};

	/** Знімає клас плавного переходу, коли той доїхав (§ 5). */
	private shiftTimer: ReturnType<typeof setTimeout> | null = null;

	/**
	 * Вмикає плавний перехід кольорів на час зміни теми.
	 *
	 * Тривалість із ЗАПАСОМ над 0,56 с із `global.css`, а не те саме число —
	 * щоб не тримати копію тривалості у двох місцях. Знімає клас ЛИШЕ таймер:
	 * зняття в обробнику обривало б перехід на половині, бо вибір теми ховає
	 * панель, а її прибирання кличе `previewTheme(null)`.
	 */
	private startThemeShift() {
		if (typeof document === 'undefined') return;
		document.documentElement.classList.add('theme-shifting');
		if (this.shiftTimer) clearTimeout(this.shiftTimer);
		this.shiftTimer = setTimeout(() => {
			document.documentElement.classList.remove('theme-shifting');
			this.shiftTimer = null;
		}, 900);
	}

	setTheme = async (
		t: 'light' | 'dark',
		options: { withBlur?: boolean; persist?: boolean } = {}
	) => {
		// Прев'ю могло вже намалювати цю тему в документі, а `theme` лишається
		// обраною — тож порівнюємо саме її, і клік по кнопці під курсором працює.
		if (this.theme === t) {
			this.previewTheme(null);
			return;
		}
		this.previewedTheme = null;
		this.startThemeShift();

		const persist = options.persist ?? true;
		const apply = () => {
			this.theme = t;
			this.applyThemeToDocument(t);
			if (persist) storage.set('theme', t);
		};

		// `withBlur: false` — старт і системна зміна: там завіса недоречна,
		// бо показувати перехід нема від чого.
		if (options.withBlur === false) {
			apply();
			return;
		}

		await this.underBlur((on) => (this.isThemeChanging = on), apply);
	};

	setScrollbarMode = (mode: ScrollbarMode) => {
		this.scrollbarMode = mode;
		storage.set('scrollbarMode', mode);
	};

	setBackgroundType = (type: 0 | 1 | 2 | 3) => {
		this.backgroundType = type;
		// Нуль не зберігається навмисно: «немає тла» виражає прапорець
		// `enableDynamicBackground`, і збережений нуль перекрив би тип, до
		// якого користувач повернеться, увімкнувши тло знову.
		if (type !== 0) {
			storage.set('backgroundType', type.toString());
		}
	};

	toggleDynamicBackground = () => {
		this.enableDynamicBackground = !this.enableDynamicBackground;
		storage.set('enableDynamicBackground', this.enableDynamicBackground.toString());
	};

	toggleBlurEffect = () => {
		this.enableBlurEffect = !this.enableBlurEffect;
		storage.set('enableBlurEffect', this.enableBlurEffect.toString());
	};

	/**
	 * Вмикає й вимикає літерні скорочення сайту (`ui/ServiceLayer.svelte`).
	 *
	 * `Escape` цим НЕ керується: SC 2.1.4 говорить про клавіші-символи, а
	 * `Escape` до них не належить — і залишити людину в модалці без клавіатурного
	 * виходу означало б зламати § 6 ACCESSIBILITY-v8 заради виконання § 3 HOTKEYS.
	 *
	 * Службові серії `V` і `R` теж лишаються: 55 натискань однієї літери поспіль
	 * не набираються ні диктуванням, ні тремтінням руки, а саме від випадкового
	 * набору цей перемикач і захищає.
	 */
	toggleHotkeys = () => {
		this.hotkeysEnabled = !this.hotkeysEnabled;
		storage.set('hotkeysEnabled', this.hotkeysEnabled.toString());
	};
}

export const ui = new UIState();
