// Exercise the actual page and MP4 decoders. Requires a Chromium build with H.264 support.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8000/';
const failures = [];

async function run(page) {
  const root = base + '?lang=en';
  await page.goto(root);
  const click = selector => page.locator(selector).click();
  const ready = selector => page.waitForFunction(s => {
    const films = [...document.querySelectorAll(s)];
    return films.length > 0 && films.every(v => v.videoWidth > 0 && v.readyState >= 2 && !v.error);
  }, selector);
  const video = '#viewer .task-film';
  const time = () => page.locator(video).evaluate(v => v.currentTime);
  const count = selector => page.locator(selector).count();
  const tasks = await page.evaluate(() => window.MILLI_UNIFIED.tasks);
  const taskHash = (row, arm) => '#workcells/' + (row.station
    ? [row.station, row.sub, arm, 'head'] : [row.domain, row.task, arm]).join('/');

  const groups = await page.evaluate(() => window.MILLI_MOSAIC.groups);
  const cuts = page.locator('#mosaic .mw-cuts button');
  assert.equal(groups.length, 6);
  assert.equal(await cuts.count(), groups.length);
  assert.equal(await count('#mosaic video'), 1);
  await page.locator('#mosaic').scrollIntoViewIfNeeded();
  await ready('#mosaic video');
  await page.waitForFunction(() => {
    const v = document.querySelector('#mosaic video');
    return !v.paused && v.currentTime > 0;
  });
  await click('#mosaic .mw-toggle');
  assert(await page.locator('#mosaic video').evaluate(v => v.paused));

  const shown = new Set();
  for (const [i, group] of groups.entries()) {
    await cuts.nth(i).click();
    assert.equal(group.length, 18);
    const hits = await page.locator('#mosaic .mw-hit[data-shot]').evaluateAll(links =>
      links.map(a => [Number(a.dataset.shot), a.getAttribute('href')]).sort((a,b) => a[0]-b[0]));
    const expected = group.map(([key, arm], shot) => {
      const row = tasks.find(t => t.task === key);
      assert(row?.replay_robots.includes(arm), 'Unsupported mosaic replay ' + key + '/' + arm);
      shown.add(key);
      return [shot, taskHash(row, arm)];
    });
    assert.deepEqual(hits, expected, 'Mosaic group ' + (i+1));
  }
  assert.equal(shown.size, 93);
  assert.deepEqual(shown, new Set(tasks.map(row => row.task)));

  // All three domains open the shared player without leaving the mosaic.
  await cuts.first().click();
  for (const domain of ['industrial','everyday','scientific']) {
    const shot = groups[0].findIndex(([key]) => tasks.find(t=>t.task===key).domain === domain);
    assert(shot >= 0);
    const link = page.locator('#mosaic [data-shot="'+shot+'"]');
    const href = await link.getAttribute('href');
    await link.click();
    await ready('.theater .task-film');
    assert.equal(await page.locator('.theater .task-link').getAttribute('href'), href);
    await click('.theater .dismiss');
    await page.waitForSelector('dialog',{state:'hidden'});
    assert(await page.locator('#mosaic video').evaluate(v => v.paused));
  }

  for (const [hash, fps] of [['5/0/ac/head',30], ['everyday/lens/ac',25], ['scientific/s17/dual_piper',50]]) {
    await page.goto(root + '#workcells/' + hash);
    await ready(video);
    await page.waitForFunction(s => document.querySelector(s).currentTime > 0, video);
    await click('#viewer [data-action=play]');
    await click('#viewer [data-action=back]');
    const before = await time();
    await click('#viewer [data-action=next]');
    assert(Math.abs((await time()) - before - 1/fps) < .001);
    if (fps !== 50) {
      await page.selectOption('#viewer [data-views]', 'main');
      assert.equal(await page.locator('.deck').getAttribute('data-view'), 'main');
    }
    await page.selectOption('#viewer [data-speed]', '0.5');
    assert.equal(await page.locator(video).evaluate(v => v.playbackRate), .5);
    const menu = page.locator('#viewer [data-chapters]');
    const mark = page.locator('#viewer [data-frame]').nth(1);
    const target = await menu.count() ? (await menu.selectOption({index:1}))[0]
      : (await mark.click(), await mark.getAttribute('data-frame'));
    assert(Math.abs((await time())*fps - Number(target)) < 1);
    await click('.compare-link');
    await ready('.compare-grid video');
    assert.equal(await count('.compare-grid video'), 2);
    if (fps === 50) {
      await page.selectOption('#partner','s01');
      await ready('.compare-grid video');
      assert.equal(await count('.compare-grid video[src$="s01.mp4"]'), 1);
    } else {
      await page.selectOption('#partner','all');
      await ready('.compare-grid video');
      assert.equal(await count('.compare-grid video'), fps === 30 ? 4 : 6);
    }
    await click('.comparison .dismiss');
    await page.waitForSelector('dialog',{state:'hidden'});
  }

  await page.goto(base+'everyday/?lang=zh#library/keycap/panda/close');
  await page.waitForURL('**/?lang=zh#workcells/everyday/keycap/panda');
  await ready(video);
  assert.equal(await page.locator('.deck').getAttribute('data-view'), 'detail');
  assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');

  // Check every recorded route, one video at a time, including the final decoded frame.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(root+'#workcells');
  const sources = new Set();
  for (const row of tasks) {
    for (const arm of row.replay_robots) {
      const hash = taskHash(row, arm);
      await page.goto(root+hash);
      await page.waitForFunction(([key,arm]) =>
        document.querySelector('#viewer').dataset.selection === key+'/'+arm, [row.task,arm]);
      await ready(video);
      const info = await page.locator(video).evaluate(v => {
        const frame = document.querySelector('.deck input');
        return {source:v.src,frames:+frame.max+1,duration:v.duration,
          fps:+document.querySelector('.frame-no').textContent.match(/(\d+) fps/)[1]};
      });
      assert(!sources.has(info.source), 'Duplicate recording '+hash+' '+info.source);
      sources.add(info.source);
      assert(Math.abs(info.frames/info.fps-info.duration)<.05,'Invalid duration '+hash);
      assert.equal(await count('.task-score li'),Object.keys(row.criteria).length);
      assert.equal(await count('.metric-list tbody tr'),row.rules.filter(r => r.score_axis).length);
      assert.equal(await count('#viewer > .gates dt'),row.rules.filter(r => !r.score_axis).length);
      if (row.science) {
        assert.equal(info.fps, 50);
        assert.equal(info.frames, row.science.frames);
        assert.equal(await count('.trials tbody tr'),row.science.episodes.length);
        assert.equal(await count('#viewer [data-chapters] option, #viewer [data-frame]'),row.science.chapters.length);
      }
      await page.locator('.deck input').press('End');
      await page.waitForFunction(s=>{
        const v=document.querySelector(s);
        return !v.seeking && v.currentTime>v.duration-.085 && v.readyState>=2;
      },video);
    }
  }
  assert.equal(sources.size,255);
  console.log('Decoded', sources.size, 'distinct task–robot replays. Six mosaic groups, seeking, comparison and old routes passed.');
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1360,height:1000}});
    page.on('pageerror',e=>failures.push(e.message));
    page.on('response',r=>{if(r.status()>=400)failures.push(r.status()+' '+r.url())});
    page.setDefaultTimeout(8000);
    try { await run(page); }
    catch(error) { console.error('At',page.url(),failures.slice(-5));throw error; }
    assert.deepEqual(failures,[]);
  } finally { await browser.close(); }
})();
