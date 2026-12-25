// A stand-in for the outside company that sends the shop's texts.
//
// POST /send   { to, text, ref }   answers { status: "accepted" | "rejected", reason, ref }
//              A ref that was accepted before is answered again and not sent a second time.
// GET  /health answers 200 while the service is up.
// GET  /       shows what was sent, and lets you choose how the service behaves.

import http from 'node:http';

const PORT = Number(process.env.SMS_PORT || 5502);
const WAYS = {
  normal: 'Normal: answers at once',
  slow: 'Slow: takes the text, answers after nine seconds',
  refuse: 'Refusing: answers “busy, try later”',
  off: 'Off: doesn’t answer at all',
};
let way = WAYS[process.env.SMS_MODE] ? process.env.SMS_MODE : 'normal';
const log = [];
const answered = new Map();

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const isMobile = (to) => /^(\+44|0)7\d{9}$/.test(String(to).replace(/[\s()-]/g, ''));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function body(req) {
  let text = '';
  for await (const part of req) text += part;
  return text;
}

function take({ to, text, ref }) {
  if (answered.has(ref)) return answered.get(ref);
  const answer = isMobile(to)
    ? { status: 'accepted', ref }
    : { status: 'rejected', reason: 'not a mobile number', ref };
  answered.set(ref, answer);
  log.unshift({ at: new Date().toLocaleTimeString('en-GB'), to, text, ...answer });
  return answer;
}

const page = () => `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Text service (stand-in)</title>
<style>
body{font:15px/1.5 "Segoe UI",system-ui,sans-serif;margin:0;background:#eef1f4;color:#1c2530}
main{max-width:820px;margin:0 auto;padding:28px 18px}
h1{font-size:22px;margin:0 0 4px}p{margin:0 0 18px;color:#51606f}
form,li{background:#fff;border:1px solid #d5dce3;border-radius:8px;padding:14px 16px}
label{display:block;padding:5px 0}button{margin-top:10px;font:inherit;padding:8px 14px;border-radius:6px;border:0;background:#1c4f82;color:#fff}
ul{list-style:none;padding:0;display:grid;gap:10px}small{color:#51606f}.no{color:#a32018;font-weight:600}.yes{color:#1b6e44;font-weight:600}
</style><main><h1>Text service (stand-in)</h1><p>This plays the outside company that sends the shop’s texts. Nothing here reaches a real phone.</p>
<form method="post" action="/way">${Object.entries(WAYS)
    .map(([id, name]) => `<label><input type="radio" name="way" value="${id}"${id === way ? ' checked' : ''}> ${name}</label>`)
    .join('')}<button>Use this</button></form>
<h2>Texts, newest first (${log.length})</h2><ul>${log
    .map((m) => `<li><span class="${m.status === 'accepted' ? 'yes' : 'no'}">${
      m.status === 'accepted' ? 'Delivered' : `Rejected: ${esc(m.reason)}`}</span> <small>${m.at} to ${esc(m.to)}</small><br>${esc(m.text)}</li>`)
    .join('') || '<li>Nothing yet.</li>'}</ul></main></html>`;

http.createServer(async (req, res) => {
  const json = (status, value) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(value));
  };
  if (req.method === 'POST' && req.url === '/way') {
    const wanted = new URLSearchParams(await body(req)).get('way');
    if (WAYS[wanted]) way = wanted;
    res.writeHead(303, { location: '/' });
    return res.end();
  }
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(page());
  }
  if (way === 'off') return req.socket.destroy();
  if (way === 'refuse') return json(503, { status: 'busy', reason: 'try later' });
  if (req.method === 'GET' && req.url === '/health') return json(200, { ok: true });
  if (req.method === 'POST' && req.url === '/send') {
    let message;
    try {
      message = JSON.parse(await body(req));
    } catch {
      return json(400, { reason: 'not readable' });
    }
    const answer = take(message);
    if (way === 'slow') await wait(9000);
    return json(200, answer);
  }
  return json(404, { reason: 'no such address' });
}).listen(PORT, '127.0.0.1', () => console.log(`Text service on http://localhost:${PORT}`));
