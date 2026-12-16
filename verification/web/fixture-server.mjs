// Deterministic harness fixture, not a production archive application.
import http from 'node:http';

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Verification fixture</title>
<style>body{font:16px/1.5 system-ui;max-width:48rem;margin:2rem auto;padding:1rem}button,input{font:inherit;margin:.25rem;padding:.5rem}button:focus-visible,input:focus-visible{outline:3px solid #175cad}li{overflow-wrap:anywhere}dialog{max-width:80vw}#preview{opacity:0;transition:opacity 200ms}#preview[open]{opacity:1}@media(prefers-reduced-motion:reduce){#preview{transition:none}}</style>
<main><h1>Verification fixture</h1><label>Account ID <input id="query"></label><ul id="results"></ul><button id="save">Save selection</button><p role="status" id="status"></p><button id="open">Preview selection</button><dialog id="preview" aria-label="Selection preview"><p>Selected account</p><button id="close">Close preview</button></dialog></main>
<script>
const rows=['07','A07','08'];const q=document.querySelector('#query'), list=document.querySelector('#results'), status=document.querySelector('#status'), dialog=document.querySelector('#preview');
q.value=localStorage.getItem('selection')||'';
function render(){list.replaceChildren(...rows.filter(id=>!q.value||id===q.value).map(id=>{const li=document.createElement('li');li.textContent=id;return li}));}
q.addEventListener('input',render);render();
document.querySelector('#save').onclick=()=>{localStorage.setItem('selection',q.value);status.textContent='Saved '+q.value;};
document.querySelector('#open').onclick=()=>dialog.showModal();document.querySelector('#close').onclick=()=>dialog.close();
</script></html>`;

http.createServer((req, res) => {
  if (req.url !== '/') { res.writeHead(404); res.end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
}).listen(4178, '127.0.0.1', () => console.log('Isolated fixture: http://127.0.0.1:4178'));
