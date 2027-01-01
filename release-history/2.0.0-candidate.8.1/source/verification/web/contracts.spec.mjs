import { test, expect } from '@playwright/test';
import { checkAction, checkFocusPath, checkTouchPair, checkRowSpace, textCovered } from '../evaluation/verify-action.mjs';

test('a status reachable only by script cannot anchor reverse keyboard travel',async({page})=>{
  await page.setContent('<button id="mark">Mark</button><span id="result" tabindex="-1">Saved</span><button id="undo">Undo</button>');
  await page.locator('#mark').evaluate(el=>el.remove());
  await page.locator('#result').focus();
  const result=await checkFocusPath(page,[['Tab','#undo'],['Shift+Tab','#result']]);
  expect(result.status).toBe('failed');expect(result.trace.map(s=>s.match)).toEqual([true,false]);
});

test('a narrow grid can overlap its own controls without overflowing the page',async({page})=>{
  await page.setContent('<article style="display:grid;grid-template-columns:45px 80px"><span style="white-space:nowrap">Long manuscript title</span><button>Save</button></article>');
  const check=()=>checkRowSpace(page.locator('article'),'span','button',4);
  expect((await check()).status).toBe('failed');
  await page.locator('article').evaluate(row=>row.style.gridTemplateColumns='max-content 80px');
  await page.locator('article').evaluate(row=>row.style.gap='8px');
  expect((await check()).status).toBe('passed');
});

test('personal marks tolerate repeated taps without blocking another item or immediate undo',async({browser})=>{
  const page=await browser.newPage({hasTouch:true,viewport:{width:320,height:640}});
  try{
    await page.goto(new URL('../../design/atlas/mark.html',import.meta.url).href);
    await page.locator('#set-r17').focus();
    const path=await checkFocusPath(page,[['Enter','#set-r17'],['Tab','#undo-r17'],['Shift+Tab','#set-r17'],['Tab','#undo-r17'],['Enter','#set-r17']]);
    expect(path.status,JSON.stringify(path.trace)).toBe('passed');
    const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('coast-notebook-v1')||'[]'));
    for(const [selector,ids] of [[null,['r17']],['#undo-r17',[]],['#set-r71',['r17','r71']]]){
      await page.evaluate(()=>localStorage.clear());await page.reload();
      const result=await checkTouchPair(page,{first:page.locator('#set-r17'),next:selector&&page.locator(selector),read,expected:[['r17'],ids,ids]});
      expect(result.status,JSON.stringify(result)).toBe('passed');
      expect(result.hits.map(h=>h.id)).toEqual(['r17',selector==='#set-r71'?'r71':'r17']);
    }
    await page.getByText('现场',{exact:true}).tap();await expect(page.locator('output')).toHaveText('还剩 1 场');
    await expect(page.locator('nav button span:last-child')).toHaveText(['2/3','2/2','1/2']);
    await page.locator('#undo-r17').tap();expect(await read(page)).toEqual(['r71']);
    await expect(page.locator('nav button span:last-child')).toHaveText(['1/3','1/2','0/2']);
    await expect(page.locator('[data-id=r91] button')).toHaveCount(0);
  }finally{await page.close()}
});

test('same names do not share permissions; changing filters does not retarget undo', async ({ page }) => {
  await page.goto(new URL('../../design/atlas/action.html', import.meta.url).href);
  const row = id => page.locator(`[data-id=${id}] button`);
  const approve = page.locator('#approve');
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('coast-pass-v1') || '[]'));
  await expect(row('p53')).toHaveCount(0);
  for (const id of ['p35', 'p23']) {
    await row(id).click();
    for (const key of ['Tab', 'Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      await expect(page.locator('dialog :focus')).toHaveCount(1);
    }
    await page.keyboard.press('Escape');
    await expect(row(id)).toBeFocused();
    await row(id).click();
    expect(await textCovered(approve, page.locator('footer'))).toBe(false);
    const result = await checkAction(page, { target: approve, act: b => b.dblclick(), read,
      expected: id === 'p35' ? ['p35'] : ['p35', 'p23'] });
    expect(result.status).toBe('passed');
    await expect(page.locator('dialog')).toBeHidden();
    const next = row(id === 'p35' ? 'p23' : 'p35');
    const box = await next.boundingBox();
    await page.mouse.click(box.x + box.width/2, box.y + box.height/2);
    expect(await page.locator('dialog').isVisible()).toBe(true);
    await page.keyboard.press('Escape');
  }
  await page.getByRole('button', { name: '岛台厅', exact: true }).click();
  await expect(page.locator('#count span')).toHaveText(['待放行0','已放行1','停演1']);
  await row('p23').click();
  await approve.click();
  await expect(page.locator('#count span')).toHaveText(['待放行1','已放行0','停演1']);
  await expect(page.locator('[data-id=p23] span')).toHaveText('待放行');
  await expect(page.locator('footer')).toContainText('已撤销');
  await page.reload();
  expect(await read()).toEqual(['p35']);
  await expect(row('p35')).toHaveAccessibleName('撤销沙洲厅 · 17:53 晚钟');
});

test('unreadable records never look like an empty shift or authorize overwrites', async ({ page }) => {
  await page.goto(new URL('../../design/atlas/action.html', import.meta.url).href);
  await page.evaluate(() => localStorage.setItem('coast-pass-v1', '"p32"'));
  await page.reload();
  await expect(page.locator('footer')).toContainText('无法读取');
  await expect(page.locator('article button:enabled')).toHaveCount(0);
  await expect(page.locator('#count')).toBeEmpty();
  await expect(page.locator('article')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('coast-pass-v1'))).toBe('"p32"');
});

test('a click-through notice can still obscure the decision', async ({ page }) => {
  await page.setContent('<button>Approve</button><aside style="position:fixed;inset:0;background:white;pointer-events:none">Saved</aside>');
  const target = page.locator('button');
  const probe = { target, act: b => b.click(), read: () => textCovered(target, page.locator('aside')), expected: false };
  expect((await checkAction(page, probe)).status).toBe('failed');
  await page.locator('aside').evaluate(el => el.hidden = true);
  expect((await checkAction(page, probe)).status).toBe('passed');
  expect((await checkAction(page, { ...probe, read: () => [] })).status).toBe('unverified');
});

test('exact identity, durable readback and reachable dialog dismissal', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveText(['07', 'A07', '08']);
  await page.screenshot({ path: testInfo.outputPath('default.png'), fullPage: true });
  await page.getByLabel('Account ID').fill('07');
  await expect(page.getByRole('listitem')).toHaveText(['07']);
  await page.getByRole('button', { name: 'Save selection', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Saved 07');
  await page.reload();
  await expect(page.getByLabel('Account ID')).toHaveValue('07');
  await expect(page.getByRole('listitem')).toHaveText(['07']);
  await page.screenshot({ path: testInfo.outputPath('saved.png'), fullPage: true });
  // Near-miss IDs must not match, and an unsaved query must not replace the saved identity.
  await page.getByLabel('Account ID').fill('7');
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('Account ID')).toHaveValue('07');
  await page.getByLabel('Account ID').fill('A07');
  await expect(page.getByRole('listitem')).toHaveText(['A07']);
  await page.getByRole('button', { name: 'Save selection', exact: true }).click();
  await page.reload();
  await expect(page.getByLabel('Account ID')).toHaveValue('A07');
  await expect(page.getByRole('listitem')).toHaveText(['A07']);
  const open = page.getByRole('button', { name: 'Preview selection', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Selection preview' });
  for (let i = 0; i < 5; i++) {
    await open.click();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(open).toBeFocused();
  }
  await open.click();
  await expect(dialog).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('preview.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Save selection', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(open).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('five rapid retargets keep position and the last intent without locking input', async ({ page }, testInfo) => {
  await page.goto('/');
  const indicator = page.locator('#indicator');
  const reduced = testInfo.project.name === 'reduced';
  for (const name of ['Queue', 'Overview', 'Results', 'Queue', 'Overview']) {
    const previous = reduced ? null : await indicator.evaluate(node => node.getBoundingClientRect().x);
    const tab = page.getByRole('tab', { name, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    if (!reduced) {
      const start = await pauseAt(indicator, 0);
      expect(Math.abs(start.x - previous)).toBeLessThan(0.75);
      await pauseAt(indicator, 0.4);
    }
  }
  if (!reduced) await indicator.evaluate(node => node.getAnimations().forEach(animation => animation.play()));
  const overview = page.getByRole('tab', { name: 'Overview', exact: true });
  await expect(page.getByRole('tab', { selected: true })).toHaveCount(1);
  await expect(page.getByRole('tabpanel')).toHaveText('Run overview');
  await expect.poll(async () => Math.abs((await indicator.boundingBox()).x - (await overview.boundingBox()).x)).toBeLessThan(0.75);
  await expect.poll(() => indicator.evaluate(node => node.getAnimations().length)).toBe(0);
});

// Seek the browser's real animation, not a fixture-owned imitation clock.
async function pauseAt(indicator, fraction) {
  return indicator.evaluate((node, progress) => {
    const animation = node.getAnimations()[0];
    if (!animation) throw new Error('Expected a running indicator animation');
    animation.pause();
    const duration = animation.effect.getComputedTiming().duration;
    animation.currentTime = duration * progress;
    return { x: node.getBoundingClientRect().x, duration };
  }, fraction);
}

for (const fraction of [0.3, 0.7]) {
  test(`tab reversal at ${fraction * 100}% preserves presentation position`, async ({ page }, testInfo) => {
    await page.goto('/');
    const overview = page.getByRole('tab', { name: 'Overview', exact: true });
    const queue = page.getByRole('tab', { name: 'Queue', exact: true });
    const indicator = page.locator('#indicator');
    const start = (await overview.boundingBox()).x;
    const target = (await queue.boundingBox()).x;
    const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    expect(reduced).toBe(testInfo.project.name === 'reduced');
    await queue.click();
    if (reduced) {
      expect(await indicator.evaluate(node => node.getAnimations().length)).toBe(0);
      expect(Math.abs((await indicator.boundingBox()).x - target)).toBeLessThan(0.75);
    } else {
      const sampled = await pauseAt(indicator, fraction);
      expect(sampled.duration).toBeGreaterThan(0);
      // Expected position comes from tab geometry, independently of animation keyframes.
      expect(Math.abs(sampled.x - (start + (target - start) * fraction))).toBeLessThan(0.75);
      await overview.click();
      const reversed = await pauseAt(indicator, 0);
      expect(Math.abs(reversed.x - sampled.x)).toBeLessThan(0.75);
      await indicator.evaluate(node => node.getAnimations().forEach(animation => animation.play()));
    }
    if (reduced) await overview.click();
    await expect(overview).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveText('Run overview');
    await expect.poll(async () => (await indicator.boundingBox()).x).toBeCloseTo(start, 0);
    await expect.poll(() => indicator.evaluate(node => node.getAnimations().length)).toBe(0);
  });
}

test('a third tab takes ownership while the indicator is moving', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/');
  const indicator = page.locator('#indicator');
  const results = page.getByRole('tab', { name: 'Results', exact: true });
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  expect(reduced).toBe(testInfo.project.name === 'reduced');
  await page.getByRole('tab', { name: 'Queue', exact: true }).click();
  const before = reduced ? null : await pauseAt(indicator, 0.3);
  await results.click();
  if (!reduced) {
    const retargeted = await pauseAt(indicator, 0);
    expect(Math.abs(retargeted.x - before.x)).toBeLessThan(0.75);
    await page.locator('#motion').screenshot({ path: testInfo.outputPath('third-tab-interrupted.png') });
    await indicator.evaluate(node => node.getAnimations().forEach(animation => animation.play()));
  }
  await expect(results).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { selected: true })).toHaveCount(1);
  await expect(page.getByRole('tabpanel')).toHaveText('Completed results');
  const target = (await results.boundingBox()).x;
  await expect.poll(async () => Math.abs((await indicator.boundingBox()).x - target)).toBeLessThan(0.75);
  await expect.poll(() => indicator.evaluate(node => node.getAnimations().length)).toBe(0);
  await page.locator('#motion').screenshot({ path: testInfo.outputPath('third-tab-settled.png') });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('reduced motion cancels travel and preserves keyboard selection', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const indicator = page.locator('#indicator');
  const queue = page.getByRole('tab', { name: 'Queue', exact: true });
  await queue.click();
  await pauseAt(indicator, 0.7);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => indicator.evaluate(node => node.getAnimations().length)).toBe(0);
  expect(Math.abs((await indicator.boundingBox()).x - (await queue.boundingBox()).x)).toBeLessThan(0.75);
  await expect(queue).toBeFocused();
  await page.keyboard.press('End');
  const results = page.getByRole('tab', { name: 'Results', exact: true });
  await expect(results).toBeFocused();
  await expect(results).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveText('Completed results');
  expect(await indicator.evaluate(node => node.getAnimations().length)).toBe(0);
  expect(Math.abs((await indicator.boundingBox()).x - (await results.boundingBox()).x)).toBeLessThan(0.75);
  if (testInfo.project.name === 'reduced') {
    // Keep the outward focus outline inside the capture instead of cropping at the section edge.
    await page.screenshot({ path: testInfo.outputPath('reduced-keyboard.png'), fullPage: true });
  }
});
