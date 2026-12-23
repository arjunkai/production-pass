"""Makes the page on which the owner orders the four versions of each page without knowing which is which.

  pick.py <work folder> <where to put it>

Numbers 1 to 4 (1 to 3 with two arms) are drawn at random for each page and kept in `<work folder>-key/order.json`. Run it after chain.py has
finished. Open index.html; the line it gives at the end goes into `<work folder>-key/picks.json` (see collect.py)."""
import json, pathlib, random, shutil, subprocess, sys
work, out = (pathlib.Path(x).resolve() for x in sys.argv[1:3])
secret = work.with_name(work.name + "-key") / "order.json"; order = json.loads(secret.read_text()); code = order["arms"]; count = len(code) + 1
pages = order.get("pages") or [p for p in ("inbox", "ferry", "recipe", "invoices", "claim", "exhibition") if f"{p}-judge1" in order] or [k[:-7] for k in order if k.endswith("-judge1")]
for p in pages:
    if f"{p}-owner" not in order:
        v = ["before", *code]; random.SystemRandom().shuffle(v); order[f"{p}-owner"] = v
secret.write_text(json.dumps(order, indent=1))
if out.exists(): sys.exit(f"{out} exists already")
for p in pages:
    for n, v in enumerate(order[f"{p}-owner"], 1):
        t = (work / ("created/" + p if v == "before" else f"{p}-{code[v]}") / "index.html").read_text(encoding="utf-8")
        # Opened from disk, all versions share one storage: keep what each one saves apart, so they cannot disturb each other.
        apart = f"<script>(()=>{{const q='{p}{n}:';for(const m of ['getItem','setItem','removeItem']){{const f=Storage.prototype[m];Storage.prototype[m]=function(k,...r){{return f.call(this,q+k,...r)}}}}}})()</script>"
        i = t.lower().find("<head"); i = t.find(">", i) + 1
        d = out / p / str(n); d.mkdir(parents=True); (d / "index.html").write_text(t[:i] + apart + t[i:], encoding="utf-8")
(out / "shots.cjs").write_text("""const {chromium}=require(process.argv[2]);const fs=require('fs'),path=require('path');(async()=>{const b=await chromium.launch({channel:'chrome'});
for(const p of process.argv.slice(3))for(const n of 'NUMS')for(const [s,o] of [['wide',{viewport:{width:1920,height:1000}}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
const c=await b.newContext(o),g=await c.newPage();await g.goto('file:///'+path.join(__dirname,p,n,'index.html').replace(/\\\\/g,'/'));await g.evaluate(()=>document.fonts.ready);await g.waitForTimeout(500);
await g.screenshot({path:path.join(__dirname,p,n,s+'.png'),fullPage:true});await c.close()}await b.close()})()""".replace("NUMS", "1234"[:count]), encoding="utf-8")
subprocess.run(["node", str(out / "shots.cjs"), str(work / "node_modules/playwright-core"), *pages], check=True); (out / "shots.cjs").unlink()
names = {"inbox": "Support inbox", "ferry": "Ferry booking", "recipe": "Recipe", "invoices": "Invoices", "claim": "Insurance claim", "exhibition": "Exhibition", "rota": "Staff rota", "guesthouse": "Guesthouse", "reading": "Reading log"}
(out / "index.html").write_text("""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pick your favourites</title>
<style>body{margin:0;font:16px/1.5 system-ui,sans-serif;background:#f3f3f1;color:#1b1b1a}header{position:sticky;top:0;z-index:2;background:#fff;border-bottom:1px solid #cfcfca;padding:12px 24px;display:flex;gap:24px;align-items:center;flex-wrap:wrap}
h1{font-size:18px;margin:0}.g{display:flex;border:1px solid #85857f;border-radius:6px;overflow:hidden}.g button{border:0;border-radius:0;background:#fff}.g button[aria-pressed=true]{background:#1b1b1a;color:#fff}
button{font:inherit;padding:6px 14px;border:1px solid #85857f;border-radius:6px;background:#fff;color:inherit;cursor:pointer}button:focus-visible,a:focus-visible{outline:3px solid #2563c9;outline-offset:2px}
main{padding:20px 24px 60px}#row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}#row.wide:not(.one) .pane{height:calc(50vh - 120px);min-height:360px}#row.phone{grid-template-columns:repeat(__N__,390px);justify-content:center}figure{margin:0}
.bar{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap}.bar b{font-size:20px}.pane{height:calc(100vh - 220px);min-height:420px;overflow:auto;border:1px solid #cfcfca;background:#fff}.pane img{width:100%;display:block}
#row.one{display:block}#row.one figure{display:none}#row.one figure.on{display:block}#row.one.phone .pane{width:410px;margin:auto}.picked{background:#1b1b1a;color:#fff}p{margin:0 0 14px;max-width:90ch}#line{font:15px/1.5 ui-monospace,monospace;background:#fff;border:1px solid #cfcfca;padding:5px 12px}a{color:#1d4f9f}</style>
<header><h1>Pick your favourites</h1><div class="g" id="pages"></div><div class="g" id="size"></div><div class="g" id="view"></div><div id="line"></div><button id="copy">Copy my picks</button></header>
<main><p>__MANY__ versions of the same page. Scroll each picture, or open the real page to try it. Then press the versions in order, best first. Press again to undo one.</p><p><label>Why that order? A few words are plenty, and "too close to call" is an answer. <input id="why" style="font:inherit;width:min(60ch,100%);padding:6px 10px;border:1px solid #85857f;border-radius:6px"></label></p><div id="row"></div></main>
<script>const P=__P__,s={page:Object.keys(P)[0],size:'wide',view:'side',on:1},pick=Object.fromEntries(Object.keys(P).map(k=>[k,[]])),why={};const $=i=>document.getElementById(i);
const grp=(id,o,k)=>{$(id).innerHTML='';for(const [v,t] of Object.entries(o)){const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',s[k]===v);b.onclick=()=>{s[k]=v;draw()};$(id).append(b)}};
const nth=['1st','2nd','3rd','4th'];function said(){const t=Object.keys(P).map(k=>P[k]+': '+(pick[k].join(' > ')||'not picked')+(why[k]?' ('+why[k]+')':'')).join('.  ');$('line').textContent=t;return t}
function draw(){$('why').value=why[s.page]||'';$('why').oninput=e=>{why[s.page]=e.target.value.trim();said()};grp('pages',P,'page');grp('size',{wide:'Wide window',phone:'Phone'},'size');grp('view',{side:'Side by side',one:'One at a time (keys 1 to __N__)'},'view');const r=$('row');r.className=s.size+(s.view==='one'?' one':'');r.innerHTML='';
for(let n=1;n<__N__+1;n++){const f=document.createElement('figure');f.className=n===s.on?'on':'';const i=pick[s.page].indexOf(n);f.innerHTML=`<div class="bar"><b>${n}</b><a target="_blank" href="${s.page}/${n}/index.html">Open the real page</a><button class="${i<0?'':'picked'}">${i<0?'Pick as '+nth[pick[s.page].length]:nth[i]}</button></div><div class="pane"><img alt="Version ${n}" src="${s.page}/${n}/${s.size}.png"></div>`;
f.querySelector('button').onclick=()=>{const a=pick[s.page];i<0?a.push(n):a.splice(i,1);draw()};r.append(f)}said()}
addEventListener('keydown',e=>{if(e.target.tagName!=='INPUT'&&'1234'.slice(0,__N__).includes(e.key)&&s.view==='one'){const y=document.querySelector('figure.on .pane').scrollTop;s.on=+e.key;draw();requestAnimationFrame(()=>document.querySelector('figure.on .pane').scrollTop=y)}});
$('copy').onclick=async()=>{const t=said();try{await navigator.clipboard.writeText(t);$('copy').textContent='Copied'}catch{getSelection().selectAllChildren($('line'))}setTimeout(()=>$('copy').textContent='Copy my picks',1500)};draw()</script></html>""".replace("__MANY__", {3: "Three", 4: "Four"}[count]).replace("__N__", str(count)).replace("__P__", json.dumps({p: names.get(p, p) for p in pages})), encoding="utf-8")
print("open", out / "index.html")
