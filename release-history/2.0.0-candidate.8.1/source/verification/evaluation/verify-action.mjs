import { isDeepStrictEqual } from 'node:util';

// Use the real tab sequence, including reverse travel after a control changes state.
export async function checkFocusPath(page, steps) {
  const trace=[];
  for(const [key,selector] of steps){
    await page.keyboard.press(key);
    const state=await page.evaluate(selector=>{
      const el=document.activeElement;
      return {id:el.id||el.tagName,match:el!==document.body&&el.matches(selector)&&el.checkVisibility()&&el.matches(':focus-visible')};
    },selector);
    trace.push({key,selector,...state});
    if(!state.match)return {status:'failed',trace};
  }
  return {status:trace.length?'passed':'unverified',trace};
}

// Both selectors are relative to each visible row. Include text spilling outside its grid track.
export async function checkRowSpace(rows, text, control, minimum=0) {
  const gaps=await rows.evaluateAll((items,{text,control})=>items.filter(el=>el.checkVisibility()).map(row=>{
    const target=row.querySelector(text),button=row.querySelector(control);
    if(!target?.checkVisibility()||!button?.checkVisibility())return null;
    const b=button.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(target);
    const lines=[...range.getClientRects()].filter(r=>r.width&&r.height);
    if(!lines.length||!b.width||!b.height)return null;
    return Math.min(...lines.map(r=>Math.max(b.left-r.right,r.left-b.right,b.top-r.bottom,r.top-b.bottom)));
  }),{text,control});
  return {gaps,status:!gaps.length||gaps.includes(null)?'unverified':gaps.some(g=>g<minimum)?'failed':'passed'};
}

// Run each pair on a fresh, disposable fixture. Never retry a write on timeout.
export async function checkTouchPair(page, {first, next, read, expected}) {
  const point = locator => locator.evaluate(el => {
    const b=el.getBoundingClientRect(), x=b.left+b.width/2, y=b.top+b.height/2;
    if(!el.checkVisibility() || x<0 || y<0 || x>=innerWidth || y>=innerHeight) throw Error('Target outside viewport');
    return [x,y];
  });
  const hits=[];
  await page.evaluate(()=>{
    window.__pcHits=[];
    const record=e=>{
      const node=e.target.closest('button,[role=button],input')??e.target;
      window.__pcHits.push({at:performance.now(),x:e.clientX,y:e.clientY,node:node.id||node.tagName,id:node.closest('[data-id]')?.dataset.id,label:node.getAttribute('aria-label')||node.innerText?.slice(0,60)});
      if(window.__pcHits.length===2)document.removeEventListener('pointerdown',record,true);
    };
    document.addEventListener('pointerdown',record,true);
  });
  const xy=await point(first);
  await page.touchscreen.tap(...xy);
  const initial=await read(page);
  await page.touchscreen.tap(...(next?await point(next):xy));
  hits.push(...await page.evaluate(()=>window.__pcHits));
  const second=await read(page);
  await page.reload();
  const actual=[initial,second,await read(page)];
  if(hits.length!==2||!hasEvidence(expected)||!hasEvidence(initial))return {status:'unverified',hits,actual};
  return {status:isDeepStrictEqual(actual,expected)?'passed':'failed',hits,actual,expected};
}

function hasEvidence(value) {
  if (typeof value === 'boolean' || Number.isFinite(value)) return true;
  if (typeof value === 'string') return value.trim().length > 0;
  return value != null && (Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype)
    && Object.values(value).some(hasEvidence);
}

// One intent per call. A deliberate second intent gets its own expected outcome.
export async function checkAction(page, { target, act, read, expected } = {}) {
  try {
    if (!page || target?.page() !== page || typeof act !== 'function' ||
        typeof read !== 'function' || !hasEvidence(expected)) {
      return { status: 'unverified', reason: 'Require a page locator, action, independent reader and nonempty expectation' };
    }
    if (await target.count() !== 1) return { status: 'unverified', reason: 'Expected one action target' };
    await act(target, page);
    const actual = await read(page);
    if (!hasEvidence(actual)) return { status: 'unverified', reason: 'Empty observation', expected };
    const ok = isDeepStrictEqual(actual, expected);
    return { status: ok ? 'passed' : 'failed', reason: ok ? 'match' : 'outcome-mismatch', expected, actual };
  } catch (error) {
    return { status: 'unverified', reason: String(error.message ?? error) };
  }
}

// Measure text lines, not button padding. The caller identifies a painted overlay.
export async function textCovered(target, overlay) {
  const node = await target.elementHandle();
  try {
    return await overlay.evaluateAll((layers, el) => {
      const visible = item => item.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      if (!el.isConnected || !visible(el)) throw new Error('Missing visible text target');
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      const lines = [];
      while (walker.nextNode()) {
        const text = walker.currentNode;
        if (!text.data.trim() || !visible(text.parentElement)) continue;
        range.selectNodeContents(text);
        lines.push(...range.getClientRects());
      }
      if (!lines.some(r => r.width && r.height && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight)) {
        throw new Error('No target text in viewport');
      }
      return layers.some(layer => {
        if (!visible(layer)) return false;
        const box = layer.getBoundingClientRect();
        return lines.some(line => {
          const left = Math.max(line.left, box.left, 0), right = Math.min(line.right, box.right, innerWidth);
          const top = Math.max(line.top, box.top, 0), bottom = Math.min(line.bottom, box.bottom, innerHeight);
          if (right <= left || bottom <= top) return false;
          // Include click-through notices in the stacking test. Restore before returning to the event loop.
          const style = layer.getAttribute('style');
          try {
            layer.style.setProperty('pointer-events', 'auto', 'important');
            const stack = document.elementsFromPoint((left + right) / 2, (top + bottom) / 2);
            const front = stack.find(item => layer.contains(item) || el.contains(item));
            return !!front && layer.contains(front);
          } finally {
            if (style === null) layer.removeAttribute('style');
            else layer.setAttribute('style', style);
          }
        });
      });
    }, node);
  } finally { await node.dispose(); }
}
