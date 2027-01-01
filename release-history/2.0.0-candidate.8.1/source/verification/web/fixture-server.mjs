// Deterministic harness fixture, not a production archive application.
import http from 'node:http';

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Verification fixture</title>
<style>body{font:16px/1.5 system-ui;max-width:48rem;margin:2rem auto;padding:1rem}button,input{font:inherit;margin:.25rem;padding:.5rem}button:focus-visible,input:focus-visible{outline:3px solid #175cad}li{overflow-wrap:anywhere}dialog{max-width:80vw}#preview{opacity:0;transition:opacity 200ms}#preview[open]{opacity:1}@media(prefers-reduced-motion:reduce){#preview{transition:none}}</style>
<style>
#motion{margin-top:2rem;border-top:1px solid #bbb;padding-top:1rem}
#tabs{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-bottom:1px solid #bbb}
#tabs button{margin:0;border:0;background:transparent;color:#333;min-width:0;cursor:pointer}
#tabs button[aria-selected=true]{color:#175cad;font-weight:600}
#indicator{position:absolute;bottom:-1px;left:0;width:calc(100% / 3);height:3px;background:#175cad;pointer-events:none}
[role=tabpanel]{padding:1rem 0;min-height:3rem}
</style>
<main><h1>Verification fixture</h1><label>Account ID <input id="query"></label><ul id="results"></ul><button id="save">Save selection</button><p role="status" id="status"></p><button id="open">Preview selection</button><dialog id="preview" aria-label="Selection preview"><p>Selected account</p><button id="close">Close preview</button></dialog>
<section id="motion" aria-labelledby="motion-title"><h2 id="motion-title">Interruptible tabs</h2>
<div id="tabs" role="tablist" aria-label="Run views">
<button id="tab-overview" role="tab" aria-selected="true" aria-controls="panel-overview">Overview</button>
<button id="tab-queue" role="tab" aria-selected="false" aria-controls="panel-queue" tabindex="-1">Queue</button>
<button id="tab-results" role="tab" aria-selected="false" aria-controls="panel-results" tabindex="-1">Results</button>
<span id="indicator" aria-hidden="true"></span></div>
<div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview">Run overview</div>
<div id="panel-queue" role="tabpanel" aria-labelledby="tab-queue" hidden>Queued work</div>
<div id="panel-results" role="tabpanel" aria-labelledby="tab-results" hidden>Completed results</div>
</section></main>
<script>
const rows=['07','A07','08'];const q=document.querySelector('#query'), list=document.querySelector('#results'), status=document.querySelector('#status'), dialog=document.querySelector('#preview');
q.value=localStorage.getItem('selection')||'';
function render(){list.replaceChildren(...rows.filter(id=>!q.value||id===q.value).map(id=>{const li=document.createElement('li');li.textContent=id;return li}));}
q.addEventListener('input',render);render();
document.querySelector('#save').onclick=()=>{localStorage.setItem('selection',q.value);status.textContent='Saved '+q.value;};
document.querySelector('#open').onclick=()=>dialog.showModal();document.querySelector('#close').onclick=()=>dialog.close();

const tabs=[...document.querySelectorAll('[role=tab]')], indicator=document.querySelector('#indicator');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function selectTab(tab){
  if(tab.getAttribute('aria-selected')==='true') return;
  // Read presentation before cancelling; the previous destination is not the current position.
  const from=getComputedStyle(indicator).transform;
  indicator.getAnimations().forEach(animation=>animation.cancel());
  tabs.forEach(item=>{
    const selected=item===tab;
    item.setAttribute('aria-selected',String(selected));item.tabIndex=selected?0:-1;
    document.getElementById(item.getAttribute('aria-controls')).hidden=!selected;
  });
  const to='translateX('+tab.offsetLeft+'px)';
  indicator.style.transform=to;
  if(!reduced.matches) indicator.animate([{transform:from},{transform:to}],{duration:600,easing:'linear'});
}
tabs.forEach((tab,index)=>{
  tab.onclick=()=>selectTab(tab);
  tab.onkeydown=event=>{
    let next;
    if(event.key==='ArrowRight') next=(index+1)%tabs.length;
    if(event.key==='ArrowLeft') next=(index+tabs.length-1)%tabs.length;
    if(event.key==='Home') next=0;
    if(event.key==='End') next=tabs.length-1;
    if(next===undefined) return;
    event.preventDefault();tabs[next].focus();selectTab(tabs[next]);
  };
});
reduced.addEventListener('change',()=>{
  if(reduced.matches) indicator.getAnimations().forEach(animation=>animation.cancel());
});
</script></html>`;

http.createServer((req, res) => {
  if (req.url !== '/') { res.writeHead(404); res.end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
}).listen(4178, '127.0.0.1', () => console.log('Isolated fixture: http://127.0.0.1:4178'));
