// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { collectTestIds, testIdExists } from '../vitest/support/testids';
import { BETA_CHECKS, BETA_TABS, BETA_UNCOVERED_ROUTES, checksByCoverage } from '#lib/config/beta/index.ts';
import { HIDDEN_ROUTES } from '#lib/config/site.ts';

/**
 * Інваріанти чеклиста бета-тестування (BETA-CHECKLIST-v8 § 5).
 *
 * ## Навіщо перевіряти список для людини машиною
 *
 * Найдорожча пастка чеклистів — не помилка в пункті, а ВІДСТАВАННЯ: код
 * змінився, пункт лишився, і людина ставить «перевірено» на тому, чого вже
 * немає. У джерелі канону такий пункт прожив 46 комітів, і причина, чому цього
 * не побачила жодна перевірка, важливіша за сам пункт: поле `testid` було
 * необовʼязкове. Автор шукав локатор, не знайшов, прибрав поле — і пункт став
 * неперевірним. Перевірка мовчала не тому, що помилилася, а тому, що її
 * позбавили входу.
 *
 * Тому тут `testid` обовʼязковий скрізь, де в тексті є «натисніть», і його
 * існування звіряється з розміткою.
 *
 * ## Зворотний експеримент (AI-AGENT-PITFALLS-v8 § 1.1)
 *
 * Прогнано перед комітом, по одному на кожен інваріант — опис у коміті.
 */

const TAB_IDS = BETA_TABS.map((t) => t.id);
const KNOWN_TESTIDS = collectTestIds('src');

/**
 * Джерела САМОЇ сторінки й рядка пункта — окремо від решти проєкту.
 *
 * Правила § 8 говорять про те, що є на цій сторінці: `beta-version-text`,
 * знайдений у чужому компоненті, нічого не довів би.
 */
const PAGE_SOURCE = readFileSync('src/routes/beta-test-checklists/+page.svelte', 'utf8');
const ROW_SOURCE = readFileSync('src/lib/components/beta/BetaCheckItem.svelte', 'utf8');

/** Маршрути з файлової системи, а не другий список «на око». */
function realRoutes(): string[] {
	const out = ['/'];
	for (const entry of readdirSync('src/routes', { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		if (existsSync(`src/routes/${entry.name}/+page.svelte`)) out.push(`/${entry.name}`);
	}
	return out;
}

describe('чеклист бета-тестування', () => {
	it('перевірка жива: пункти, вкладки й локатори знайдено', () => {
		expect(BETA_CHECKS.length, 'жодного пункта — інваріанти нижче перевіряли б порожнечу').toBeGreaterThan(10);
		expect(BETA_TABS.length).toBeGreaterThan(1);
		expect(KNOWN_TESTIDS.length, 'локаторів не зібрано — § 5.3 став би зеленим на всьому').toBeGreaterThan(20);
	});

	it('кожен маршрут заявлений рівно однією вкладкою (§ 5.1)', () => {
		const claimed = new Map<string, string[]>();
		for (const tab of BETA_TABS) {
			for (const route of tab.routes) claimed.set(route, [...(claimed.get(route) ?? []), tab.id]);
		}

		// Сторінка є, а перевіряти її нічим — найтихіший спосіб втратити покриття.
		const uncovered = realRoutes().filter(
			(r) => !claimed.has(r) && !BETA_UNCOVERED_ROUTES.includes(r)
		);
		expect(uncovered, 'сторінка є, а вкладки для неї немає').toEqual([]);

		const twice = [...claimed].filter(([, tabs]) => tabs.length > 1).map(([r, t]) => `${r} → ${t.join(', ')}`);
		expect(twice, 'маршрут заявлено двічі — незрозуміло, де його перевіряти').toEqual([]);

		// Виняток, що застарів, гниє так само тихо, як відсутній пункт.
		const stale = BETA_UNCOVERED_ROUTES.filter((r) => !realRoutes().includes(r));
		expect(stale, 'у переліку винятків маршрут, якого немає').toEqual([]);

		// Два списки, що суперечать один одному. Знайдено зворотним
		// експериментом: додати заявлений маршрут у винятки — і перевірка
		// лишалася ЗЕЛЕНОЮ, бо кожен список окремо виглядав правильним.
		const both = BETA_UNCOVERED_ROUTES.filter((r) => claimed.has(r));
		expect(both, 'маршрут і заявлений вкладкою, і записаний у винятки').toEqual([]);
	});

	it('covered називає файл тесту, і файл існує (§ 5.2)', () => {
		const missing = BETA_CHECKS.filter((c) => c.test && !existsSync(c.test)).map((c) => `${c.id} → ${c.test}`);
		expect(missing, 'названий файл тесту не існує — твердження про покриття гниє швидше за чеклист').toEqual([]);

		const noTest = BETA_CHECKS.filter((c) => c.coverage === 'covered' && !c.test).map((c) => c.id);
		expect(noTest, 'covered без назви файлу — таке покриття неможливо перевірити').toEqual([]);

		// Зворотне: одне з двох неправда — або рівень, або назва.
		const extra = BETA_CHECKS.filter((c) => c.coverage !== 'covered' && c.test).map((c) => c.id);
		expect(extra, 'manual/testable називає тест — тоді це covered').toEqual([]);
	});

	it('пункт, що просить натиснути, називає ІСНУЮЧИЙ локатор (§ 5.3)', () => {
		const asksToPress = BETA_CHECKS.filter((c) => /натисн/i.test(c.text.uk));
		expect(asksToPress.length, 'жодного пункта з «натисніть» — перевірка мертва').toBeGreaterThan(3);

		const naked = asksToPress.filter((c) => !c.testid).map((c) => c.id);
		expect(naked, 'неперевірний за побудовою: просить натиснути те, що не можна назвати').toEqual([]);

		const unknown = BETA_CHECKS.filter((c) => c.testid && !testIdExists(c.testid, KNOWN_TESTIDS)).map(
			(c) => `${c.id} → ${c.testid}`
		);
		expect(unknown, 'локатора немає в розмітці — пункт описує елемент, якого немає').toEqual([]);
	});

	it('id унікальні й мають форму {вкладка}_{номер} (§ 5.4)', () => {
		const seen = new Set<string>();
		const dupes = BETA_CHECKS.filter((c) => (seen.has(c.id) ? true : (seen.add(c.id), false))).map((c) => c.id);
		expect(dupes, 'дублікат id — прогрес двох пунктів злипнеться в один').toEqual([]);

		const malformed = BETA_CHECKS.filter((c) => !new RegExp(`^(${TAB_IDS.join('|')})_\\d+$`).test(c.id)).map(
			(c) => c.id
		);
		expect(malformed).toEqual([]);

		const wrongTab = BETA_CHECKS.filter((c) => !c.id.startsWith(`${c.tab}_`)).map((c) => `${c.id} (${c.tab})`);
		expect(wrongTab, 'id каже одну вкладку, поле — іншу').toEqual([]);
	});

	it('обидві мови непорожні, і переклад справді зроблено (§ 5.4)', () => {
		const CYRILLIC = /[А-Яа-яІіЇїЄєҐґ]/;
		const bad: string[] = [];
		for (const { id, text } of BETA_CHECKS) {
			if (text.uk.trim().length < 20) bad.push(`${id}: український текст порожній або надто короткий`);
			if (text.en.trim().length < 20) bad.push(`${id}: англійський текст порожній або надто короткий`);
			if (!CYRILLIC.test(text.uk)) bad.push(`${id}: в українському тексті немає кирилиці`);
			// Забутий переклад — це скопійований український рядок, і ТИП цього
			// не бачить: обидва поля заповнені, обидва рядки.
			if (CYRILLIC.test(text.en)) bad.push(`${id}: в англійському тексті кирилиця — переклад забули`);
		}
		for (const tab of BETA_TABS) {
			if (!tab.title.uk.trim() || !tab.title.en.trim()) bad.push(`вкладка ${tab.id}: порожня назва`);
			if (CYRILLIC.test(tab.title.en)) bad.push(`вкладка ${tab.id}: кирилиця в англійській назві`);
		}
		expect(bad, bad.join('\n')).toEqual([]);
	});

	it('у кожній вкладці є пункт для людини і пункт-межа (§ 5.4)', () => {
		const bad: string[] = [];
		for (const tab of BETA_TABS) {
			const own = BETA_CHECKS.filter((c) => c.tab === tab.id);
			if (own.length === 0) bad.push(`${tab.id}: вкладка без жодного пункта`);
			// Вкладка, де все покрито машиною, марнує час людини.
			if (!own.some((c) => c.coverage === 'manual')) bad.push(`${tab.id}: жодного пункта manual`);
			// Найдорожчі дефекти тихі: ліміт, який перестав діяти, виглядає
			// точно так само, як ліміт, що діє. «Не мусить» треба питати окремо.
			if (!own.some((c) => c.negative)) bad.push(`${tab.id}: жодної перевірки межі`);
			/*
			 * § 3.4 `BETA-LEVEL-BALANCE` — сильніша умова, ніж «хоч один manual».
			 *
			 * Контрольна група корисна доти, доки лишається групою, а не списком:
			 * кожен `covered` витрачає час живої людини там, де автотест уже
			 * дивиться. У сусідньому проєкті набору перекіс дійшов до 26 `covered`
			 * проти 15 `manual`, тобто половина чеклиста була контрольною групою.
			 */
			const n = (level: string) => own.filter((c) => c.coverage === level).length;
			if (n('covered') > n('manual')) {
				bad.push(`${tab.id}: covered ${n('covered')} > manual ${n('manual')} — контрольна`);
			}
		}
		expect(bad, bad.join('\n')).toEqual([]);
	});

	it('текст написаний для людини, а не для розробника (§ 2.1)', () => {
		const bad: string[] = [];
		for (const { id, text } of BETA_CHECKS) {
			// Номер малює сторінка з позиції; вписаний розійдеться з нею на
			// першій же вставці.
			if (/^\s*\d+[.)]/.test(text.uk) || /^\s*\d+[.)]/.test(text.en)) {
				bad.push(`${id}: текст починається з номера`);
			}
			// Оціночні слова: двоє людей поставлять різні позначки на тому
			// самому екрані.
			for (const word of ['коректно', 'адекватн', 'нормальн', 'правильно працю']) {
				if (text.uk.toLowerCase().includes(word)) bad.push(`${id}: оціночне слово «${word}» замість видимого вияву`);
			}
			// Внутрішні назви: людина, яка згодилася потикати сайт, не знає, що
			// таке локатор, `$state` чи `.svelte`.
			for (const word of ['$state', '.svelte', 'data-testid', 'localStorage', 'prerender']) {
				if (text.uk.includes(word)) bad.push(`${id}: внутрішня назва «${word}» у тексті для людини`);
			}
			// Два різні апострофи ламають пошук по чеклисту — а шукати в ньому
			// доводиться щоразу, коли зі звіту треба знайти пункт за словом.
			if (text.uk.includes("'")) bad.push(`${id}: прямий апостроф; у цьому проєкті вживається ’`);
		}
		const CYRILLIC_RE = /[А-Яа-яІіЇїЄєҐґ]/;
		for (const { id, steps } of BETA_CHECKS) {
			if (!steps) continue;
			if (steps.uk.length === 0 || steps.uk.length !== steps.en.length) {
				bad.push(`${id}: порожні або непарні кроки перевірки`);
			}
			for (const s of steps.uk) {
				if (!s.trim() || /^\s*\d+[.)]/.test(s)) bad.push(`${id}.steps.uk: порожній чи нумерований крок`);
				if (s.includes("'")) bad.push(`${id}.steps.uk: прямий апостроф; уживайте ’`);
			}
			for (const s of steps.en) {
				if (!s.trim() || /^\s*\d+[.)]/.test(s) || CYRILLIC_RE.test(s)) {
					bad.push(`${id}.steps.en: недійсний або неперекладений крок`);
				}
			}
		}
		expect(bad, bad.join('\n')).toEqual([]);
	});

	it('рівні йдуть manual → testable → covered зі збереженим порядком (§ 3)', () => {
		for (const tab of BETA_TABS) {
			const groups = checksByCoverage(tab.id);
			expect(groups.map((g) => g.coverage), tab.id).toEqual(
				['manual', 'testable', 'covered'].filter((c) => groups.some((g) => g.coverage === c))
			);
			// Порядок оголошення всередині рівня тематичний — сортування за id
			// чи за текстом розсипало б розділи.
			for (const group of groups) {
				const declared = BETA_CHECKS.filter((c) => c.tab === tab.id && c.coverage === group.coverage);
				expect(group.checks.map((c) => c.id), `${tab.id}/${group.coverage}`).toEqual(declared.map((c) => c.id));
			}
		}
	});

	/**
	 * § 3.4 `BETA-LEVEL-BALANCE`.
	 *
	 * Контрольна група корисна рівно доти, доки вона лишається групою, а не
	 * списком: `covered` дописують тому, що «тест же є», а не тому, що людині
	 * варто це перевіряти, — і тоді пів години її часу йде туди, де автотест уже
	 * дивиться. Інваріанта тут не було зовсім; зараз перекосу немає, і саме тому
	 * його варто закріпити, доки він не з'явився.
	 */
	it('у вкладці covered не переважає manual (§ 3.4)', () => {
		const skewed = BETA_TABS.map((tab) => {
			const n = (coverage: string) =>
				BETA_CHECKS.filter((c) => c.tab === tab.id && c.coverage === coverage).length;
			return { id: tab.id, manual: n('manual'), covered: n('covered') };
		}).filter((row) => row.covered > row.manual);

		expect(
			skewed.map((r) => `${r.id}: covered ${r.covered} > manual ${r.manual}`),
			'контрольна група більша за роботу — людина витрачається там, де машина вже дивиться'
		).toEqual([]);
	});

	/**
	 * § 2.4: категорія непорожня двома мовами.
	 *
	 * Поля не було зовсім, і вкладка «Спільне для сайту» показувала двадцять
	 * один пункт суцільним стовпцем: тема, клавіатура, шрифт, смуга прокрутки й
	 * читалка — усе поряд, без жодного шва. Категорія не мусить бути
	 * унікальною: вкладка каже, ЩО перевіряти (маршрут), категорія — з якого
	 * боку, тож одна законно повторюється в кількох пунктах.
	 */
	it('категорія непорожня двома мовами, і переклад зроблено (§ 2.4)', () => {
		const bad: string[] = [];
		for (const check of BETA_CHECKS) {
			if (!check.category?.uk.trim() || !check.category?.en.trim()) {
				bad.push(`${check.id}: порожня категорія`);
				continue;
			}
			// Кирилиця в англійському полі — забутий переклад, якого ТИП не бачить.
			if (/[а-яїєґі]/i.test(check.category.en)) bad.push(`${check.id}: en-категорія кирилицею`);
			if (!/[а-яїєґі]/i.test(check.category.uk)) bad.push(`${check.id}: uk-категорія без кирилиці`);
		}
		expect(bad, bad.join('\n')).toEqual([]);
	});

	/**
	 * § 5.6 `BETA-LOCATOR-PER-CHECK` + TESTID-AND-NAMING § 1.2.
	 *
	 * Обидва правила стояли в каноні, і не падало жодне: за форму `id`
	 * (`{вкладка}_{номер}`) і за форму локатора (без підкреслень) відповідали
	 * різні перевірки, а місце, де одне переходить у друге, не дивився ніхто.
	 */
	it('локатор пункта виходить із id чистим, без підкреслень (§ 5.6)', () => {
		const inRow = [...ROW_SOURCE.matchAll(/data-testid="(beta-[^"]*)"/g)].map((m) => m[1]);
		expect(inRow.length, 'перевірка мертва: локаторів у рядку не знайдено').toBeGreaterThan(0);

		expect(
			inRow.filter((id) => /\{\s*check\.id\s*\}/.test(id)),
			'локатор бере check.id без переведення в kebab-case'
		).toEqual([]);
		expect(inRow.filter((id) => id.includes('_')), 'підкреслення в локаторі').toEqual([]);
	});

	/**
	 * § 8.5.1 `BETA-VERSION-VISIBLE` і § 8.4 `BETA-SCREEN-LINKS`.
	 *
	 * Підказка «позначено на версії X» на пункті стояла з самого початку, а якої
	 * версії ЦЯ сторінка — не було написано ніде: число, з яким нема чого
	 * порівняти. Перелік маршрутів вкладки так само лежав у даних і читався лише
	 * інваріантом § 5.1 вище.
	 */
	it('на сторінці видно версію, екрани вкладки й вихід (§ 8.4, § 8.5.1)', () => {
		expect(PAGE_SOURCE, 'підказці про чужу версію нема з чим порівнятися').toContain(
			'data-testid="beta-version-text"'
		);
		expect(PAGE_SOURCE, 'перелік екранів лишився лише для перевірок').toContain(
			'data-testid="beta-screen-'
		);
		expect(PAGE_SOURCE, 'тестувальник приходить за прямим посиланням і лишається в пастці').toContain(
			'data-testid="beta-home-link"'
		);
	});

	/** § 6.2.1 `BETA-REPORT-HINT-SPLIT`: у відмови буфера власний локатор. */
	it('успіх копіювання й відмова буфера мають різні локатори (§ 6.2.1)', () => {
		expect(PAGE_SOURCE).toContain('data-testid="beta-report-hint"');
		expect(PAGE_SOURCE).toContain('data-testid="beta-report-failed-hint"');
	});

	/**
	 * § 4.0 `BETA-NOINDEX-OVER-DISALLOW` — перевірка ПРОТИЛЕЖНОГО.
	 *
	 * Цей проєкт дійшов до правила раніше за канон і тримав його як «записане
	 * відхилення». Канон 9.16 визнав, що помилявся він, а не проєкт: `Disallow`
	 * забороняє ЗАВАНТАЖЕННЯ, тож краулер не читає `noindex` ніколи, і адреса,
	 * на яку хтось послався ззовні, потрапляє в індекс голим URL — назавжди, бо
	 * прибирає його рівно той тег, до якого краулер не дійшов.
	 *
	 * Тепер це вибір за правилом, і в нього є сторож: рядок `Disallow` на
	 * приховану сторінку не має з'явитися «для надійності».
	 */
	it('прихована сторінка НЕ закрита Disallow — інакше noindex не читають (§ 4.0)', () => {
		const site = readFileSync('src/lib/config/site.ts', 'utf8');
		const hiddenJson = JSON.parse(readFileSync('src/lib/i18n/hidden-routes.json', 'utf8')) as Record<
			string,
			string
		>;
		expect(site).toContain('hidden-routes.json');
		for (const slug of Object.values(hiddenJson)) {
			expect(HIDDEN_ROUTES).toContain(`/${slug}`);
		}

		const robots = readFileSync('static/robots.txt', 'utf8');
		const disallowed = [...robots.matchAll(/^\s*Disallow:\s*(\S+)/gm)].map((m) => m[1]);

		const wrong = HIDDEN_ROUTES.filter((route) =>
			disallowed.some((rule) => rule !== '/' && route.startsWith(rule))
		);
		expect(
			wrong,
			'Disallow забирає в краулера саме той запит, у відповіді на який лежить noindex'
		).toEqual([]);
	});
});
