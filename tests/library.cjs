// Run against the static preview. See EDITING.md for setup.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8000/';

async function checkCriteria(page, tasks, lang) {
  const examples = {
    mounting: ['lens-seat', 'lens'], insertion: ['usb-c', 'mac-usb'], locking: ['ffc', 'bottle'],
    loosening: ['m3-loosen', 'cabinet'], inspection: ['gauge-inspect', 'keycap']
  };
  // Terminal quality checks feed a specific skill. Other quality and safety checks stay out.
  const terminal = {'ffc': 'stable', 'cabinet': 'open_hold_s'};
  const evidence = {
    lens: ['lifted', 'inserted'],
    'usb-c': ['depth', 'contacts', 'retained'],
    'm3-loosen': ['undo.tool_engaged', 'undo.tool_drive', 'undo.pitch']
  };
  const panel = page.locator('#metric-panel');
  const english = await page.evaluate(() => window.MILLI_RULES_EN);
  const normalize = text => text.normalize('NFKC').replace(/\s/g, '').replace('圈','turns');
  for (const [axis, keys] of Object.entries(examples)) {
    const tab = page.locator('#axis-tabs .axis[data-axis=' + axis + ']');
    if (axis !== 'mounting') await tab.click();
    assert.equal(await tab.getAttribute('aria-selected'), 'true');
    for (const key of keys) {
      const row = tasks.find(t => t.task === key);
      assert(row && axis in row.criteria, key);
      if (key !== 'lens-seat') await panel.locator('[data-example-domain=' + row.domain + ']').click();
      const sample = await panel.evaluate(el => {
        const card = el.querySelector('.metric-example');
        const rows = [...card.querySelectorAll('dl > div')];
        return {
          domain: el.querySelector('[data-example-domain][aria-pressed=true]').dataset.exampleDomain,
          hash: card.querySelector('.metric-title a').hash,
          note: card.querySelector('p').innerText.trim(),
          rules: rows.map(r => r.dataset.rule),
          criteria: rows.map(r => ['dt', 'dd'].map(tag => r.querySelector(tag).innerText.trim())),
          fits: [document.documentElement, el, card].every(e => e.scrollWidth <= e.clientWidth + 1)
        };
      });
      assert.equal(sample.domain, row.domain, key);
      const route = row.station ? [row.station, row.sub, 'ac', 'head'] : ['everyday', key, 'ac'];
      assert.equal(sample.hash, '#workcells/' + route.join('/'), key);
      assert(sample.note && sample.fits, key);
      assert.equal(/[\u4e00-\u9fff]/.test(sample.note), lang === 'zh', key);
      assert([2, 3].includes(sample.criteria.length) && sample.criteria.flat().every(Boolean), key);
      if (terminal[key]) assert(sample.rules.includes(terminal[key]), key + ' lacks its terminal outcome');
      const values = sample.criteria.map(([, v]) => normalize(v));
      for (const [i, value] of values.entries()) {
        const rule = row.rules.find(r => r.key === sample.rules[i]);
        const label = key + ' / ' + sample.rules[i];
        assert(rule, label);
        assert.equal(rule.score_axis, axis, label);
        assert.equal(rule.group, rule.key === terminal[key] ? 'quality' : axis, label);
        const conditional = key === 'lens' || (key === 'usb-c' && rule.key === 'alignment') ||
          (key === 'm3-loosen' && ['undo.angle', 'undo.drift'].includes(rule.key));
        assert.deepEqual(rule.credit_evidence, conditional ? evidence[key] : [], label);
        assert(normalize(english[rule.requirement]).includes(value),
          label + ' has an unexpected threshold or unit ' + value);
      }
      if (key === 'lens-seat') assert.deepEqual(values, ['≤50μm', '<12μm', '<0.08°']);
    }
  }
}


async function checkTaskLayout(page) {
  const viewport = page.viewportSize();
  if (viewport.width <= 760) return;
  const checkHeight = async () => {
    const {row, list, detail, content} = await page.locator('.catalog-body').evaluate(body => {
      const rail = body.querySelector('.index-list');
      return {row: body.offsetHeight, list: rail.offsetHeight,
        detail: body.querySelector('#viewer').offsetHeight, content: rail.scrollHeight};
    });
    assert(detail > 0 && content > list, 'The full task index must scroll independently');
    assert.equal(row, detail, 'The task list must not extend the page below the details');
    assert(list <= detail, 'The task list must fit beside the current task');
  };
  await page.setViewportSize({width: viewport.width, height: 2500});
  await checkHeight();
  const checks = page.locator('#viewer > .gates > summary');
  await checks.click();
  await checkHeight();
  await checks.click();
  await checkHeight();
  await page.setViewportSize(viewport);
  await page.waitForFunction(() => {
    const active = document.querySelector('#stations [aria-pressed=true]').getBoundingClientRect();
    return active.top >= document.querySelector('.search').getBoundingClientRect().bottom - 1 &&
      active.bottom <= document.querySelector('.index-list').getBoundingClientRect().bottom + 1;
  });
}

async function check(page, lang) {
  const root = base + '?lang=' + lang;
  const count = selector => page.locator(selector).count();
  const click = selector => page.locator(selector).click();
  const active = () => page.locator('#phone-stations').inputValue();
  await page.goto(root);
  const { tasks, by_dimension } = await page.evaluate(() => window.MILLI_UNIFIED);
  assert.equal(tasks.length, 63);
  assert.equal(tasks.reduce((n, task) => n + task.robots.length, 0), 435);
  assert.equal(tasks.reduce((n, task) => n + task.replay_robots.length, 0), 225);
  assert.equal(await count('#robot-coverage a'),13);
  assert.equal(await count('#robot-filter option'),14);
  assert.deepEqual(Object.values(by_dimension), [31, 43, 28, 13, 9]);
  const missing = await page.evaluate(() => window.MILLI_UNIFIED.tasks
    .flatMap(row => row.rules.flatMap(rule => [rule.requirement, rule.window]))
    .filter(text => /[\u4e00-\u9fff]/.test(text) && !window.MILLI_RULES_EN[text]));
  assert.deepEqual(missing, []);
  assert.equal(await count('[data-showcase], #skill-pairs, #pair, #pair-options, #pair-play'), 0);
  assert.equal(await count('.hero a[href="#library"]'), 1);
  assert.equal(await count('.showcase .segments, .showcase a[href="#library"]'), 0);
  await page.locator('#mosaic').scrollIntoViewIfNeeded();
  assert.equal(await count('#mosaic .mw-hit[data-shot]'), 18);
  assert.equal(await count('#mosaic .mw-cuts button'), 4);
  // Reduced motion keeps the poster interactive without starting the movie.
  assert(await page.locator('#mosaic video').evaluate(v => v.paused && v.currentTime === 0));
  await page.locator('#mosaic .mw-cuts button').nth(1).click();
  assert.equal(await count('#mosaic .mw-cuts button:nth-child(2)[aria-current=step]'), 1);
  assert(await page.locator('#mosaic video').evaluate(v => v.paused));
  assert.equal(await count('#matrix tbody tr'), 63);
  assert.equal(await count('a[href*="everyday/index.html"]'), 0);
  assert.equal(await count('#splits li'), 4);
  assert.equal(await count('[data-copy^="install"]'), 3);
  const evaluation = page.locator('#evaluation');
  assert.equal(await evaluation.locator('input, output, button, details').count(), 0);
  await page.evaluate(() => document.fonts.ready);
  const formulas = await evaluation.locator('math[data-equation]').evaluateAll(items => items.map(el => ({
    name: el.dataset.equation, text: el.textContent, numbers: [...el.querySelectorAll('mn')].map(n => +n.textContent),
    fits: el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().height > 0
  })));
  const points = await page.evaluate(() => window.MILLI_UNIFIED.points);
  assert.deepEqual(formulas.map(f => f.name),
    ['milli','functional','credit','component','episode','task-skill','task','safety']);
  for (const f of formulas) assert(f.fits, f.name);
  const byName = Object.fromEntries(formulas.map(f => [f.name,f]));
  assert.deepEqual(byName.credit.numbers, [100, 100*points.max_partial, 100, 0]);
  assert.equal(byName.milli.text.split('∑').length - 1, 2);
  for (const key of ['functional', 'safety']) {
    assert.equal(byName[key].text.split('∑').length - 1, 1);
    assert(byName[key].text.includes('100%'));
  }
  assert(byName.credit.text.includes(lang === 'zh' ? '通过' : 'Pass'));
  await checkCriteria(page, tasks, lang);
  await click('.hero .actions a[href="#library"]');
  await page.waitForSelector('.library-item');
  if (lang === 'en' && page.viewportSize().width > 1000) {
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.locator('[data-key=rj45]').hover();
    await page.waitForSelector('.grid-frame video', {state: 'attached'});
    await click('[data-key=rj45]');
    await page.waitForSelector('#viewer .task-film');
    assert.equal(await count('#viewer > .gates h4'), 2);
    await click('.task-score [data-score=locking]');
    assert.equal(await count('.measure-card dt'), 3);
    assert.equal(await count('.measure-card .outcome-label'), 2);
    await page.keyboard.press('Escape');
    await page.emulateMedia({reducedMotion: 'reduce'});
    await click('[data-layout=grid]');
  }
  const all = [];
  do {
    all.push(...await page.locator('.library-item').evaluateAll(items => items.map(i => i.dataset.key)));
    if (await page.locator('#page-nav [data-step="1"]').isDisabled()) break;
    await click('#page-nav [data-step="1"]');
  } while (all.length < 64);
  assert.deepEqual(all.slice(0, 2), ['rj45', 'lens']);
  assert.deepEqual(all.sort(), tasks.map(t => t.task).sort());
  await click('#domains [data-domain=everyday]');
  await page.selectOption('#axis-filter', 'inspection');
  assert.equal(await count('.library-item'), 2);
  await click('[data-key=keycap]');
  assert.equal(await active(), 'keycap');
  await page.selectOption('#robot', 'tianji');
  await page.reload();
  assert.equal(await active(), 'keycap');
  assert.equal(await page.locator('#robot').inputValue(), 'tianji');
  assert.equal(await count('#stations [data-key]'), 2);
  await click('[data-layout=grid]');
  await page.fill('#find', 'no-such-task');
  await click('#clear-search');
  assert.equal(await count('.library-item'), 12);
  await page.fill('#find', 'Kinova Gen3');
  assert.equal(await page.locator('#matches').textContent(), '30 / 63');
  await page.fill('#find', '');
  // A supported arm may have no published footage. Never label a different recording as that arm.
  const unseen = tasks.find(t => t.task === 'lens').robots.filter(arm => !tasks.some(t => t.replay_robots.includes(arm)));
  assert.equal(unseen.length,7);
  for (const arm of unseen) {
    await page.selectOption('#robot-filter', arm);
    assert(await page.isVisible('#replay-note'));
    assert((await page.locator('.grid-frame').first().innerText()).includes('AC-One'));
  }
  await click('[data-key=lens]');
  assert.equal(await page.locator('#robot').inputValue(),'ac');
  assert.equal(await count('#robot option'),6);
  await page.selectOption('#robot','piper');
  await page.reload();
  assert.equal(await page.locator('#robot-filter').inputValue(),unseen.at(-1));
  assert.equal(await page.locator('#robot').inputValue(),'piper');
  await page.selectOption('#robot-filter', 'ac');
  assert(!(await page.isVisible('#replay-note')));
  await page.goto(root + '#matrix');
  await page.waitForSelector('#matrix .matrix-scroll');
  assert.equal(await count('details#matrix, #matrix summary'), 0);
  for (const domain of ['industrial', 'everyday', '']) {
    await click('#matrix-content [data-domain="' + domain + '"]');
    const rows = tasks.filter(r => !domain || r.domain === domain);
    assert.equal(await count('#matrix tbody tr'), rows.length);
    for (const axis of Object.keys(by_dimension)) {
      const expected = rows.filter(r => axis in r.criteria).map(r => r.task);
      const actual = await page.locator('#matrix td[data-axis=' + axis + '] button')
        .evaluateAll(buttons => buttons.map(b => b.dataset.task));
      assert.deepEqual(actual.sort(), expected.sort());
    }
  }
  await click('#matrix .spot[data-task=lens] >> nth=0');
  await click('.measure-card a');
  await page.waitForSelector('#viewer .task-film');
  assert.equal(await active(), 'lens');
  await checkTaskLayout(page);
  await page.goto(root + '#workcells/5/0/ac/head');
  await page.waitForSelector('#viewer .task-film');
  await checkTaskLayout(page);
  await click('.reset-panel summary');
  await page.waitForSelector('#blowup');
  assert.equal(await active(), 'icsp');
  assert.equal(await count('[data-eye=head][aria-pressed=true]'), 1);
  await click('[data-eye=left_wrist]');
  await click('#language');
  assert.equal(await count('[data-eye=left_wrist][aria-pressed=true]'), 1);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    for (const [lang, width] of [['en', 1366], ['zh', 820], ['en', 375]]) {
      const page = await browser.newPage({viewport: {width, height: 900}, reducedMotion: 'reduce'});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.setDefaultTimeout(6000);
      await page.route('**/*.mp4', route => route.fulfill({status: 204}));
      await check(page, lang);
      assert.deepEqual(errors, []);
      console.log(lang, width, 'passed');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
