// VT Vídeos: servidor mínimo (sem dependências) que envia o roteiro para o HeyGen
// e devolve o vídeo. A chave da API fica só aqui no servidor, nunca vai para o navegador.
//
// Uso:  HEYGEN_API_KEY=sua_chave node server.js     (ou MOCK=1 node server.js para testar sem chave)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const API_KEY = process.env.HEYGEN_API_KEY || '';
const MOCK = process.env.MOCK === '1' || !API_KEY;
const BASE = process.env.HEYGEN_BASE || 'https://api.heygen.com';
const MAX_SCRIPT = 600;            // vídeos curtos
const PUBLIC = path.join(__dirname, 'public');
const APP_PASSWORD = process.env.APP_PASSWORD || '';
const hash = s => crypto.createHash('sha256').update(s).digest();
const badTries = [];
function passwordOk(req) {
  if (!APP_PASSWORD) return true;
  let given = '';
  try { given = decodeURIComponent(String(req.headers['x-app-password'] || '')); } catch {}
  return crypto.timingSafeEqual(hash(given), hash(APP_PASSWORD));
}
// freia quem tenta adivinhar a senha: depois de 20 erros em 10 minutos, bloqueia
function tooManyBad() { while (badTries.length && Date.now() - badTries[0] > 600000) badTries.shift(); return badTries.length >= 20; }

// campos extras do corpo de criação (ex.: proporção do vídeo), em JSON: HEYGEN_EXTRA_JSON='{"aspect_ratio":"9:16"}'
let EXTRA = {};
try { if (process.env.HEYGEN_EXTRA_JSON) EXTRA = JSON.parse(process.env.HEYGEN_EXTRA_JSON); } catch { console.error('HEYGEN_EXTRA_JSON inválido, ignorado'); }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.mp4': 'video/mp4', '.png': 'image/png' };
const mockJobs = new Map();

function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function mockStatus(id) {
  const t0 = mockJobs.get(id);
  if (!t0) return { status: 'failed', error: 'vídeo não encontrado' };
  const s = (Date.now() - t0) / 1000;
  return s < 3 ? { status: 'queued' } : s < 7 ? { status: 'processing' } : { status: 'completed', videoUrl: '/mock.mp4' };
}
function readBody(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    let d = '';
    req.on('data', c => { d += c; if (d.length > limit) { reject(new Error('corpo grande demais')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch { reject(new Error('JSON inválido')); } });
  });
}
const clean = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

async function heygen(method, p, body) {
  const r = await fetch(BASE + p, {
    method,
    headers: { 'x-api-key': API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = { raw: text.slice(0, 300) }; }
  if (!r.ok) throw Object.assign(new Error('O HeyGen recusou o pedido (HTTP ' + r.status + ')'), { detail: json });
  return json;
}
const pick = (o, ...keys) => { for (const k of keys) { const v = k.split('.').reduce((a, x) => (a == null ? a : a[x]), o); if (v != null) return v; } return null; };

async function createVideo({ script, avatarId, voiceId }) {
  if (MOCK) {
    const id = 'mock_' + Date.now();
    mockJobs.set(id, Date.now());
    return { id };
  }
  const payload = { type: 'avatar', avatar_id: avatarId, script, ...(voiceId ? { voice_id: voiceId } : {}), ...EXTRA };
  const out = await heygen('POST', '/v3/videos', payload);
  const id = pick(out, 'data.video_id', 'video_id', 'data.id', 'id');
  if (!id) throw Object.assign(new Error('Resposta do HeyGen sem id de vídeo'), { detail: out });
  return { id };
}
async function getVideo(id) {
  if (MOCK) {
    return mockStatus(id);
  }
  const out = await heygen('GET', '/v3/videos/' + encodeURIComponent(id));
  const status = String(pick(out, 'data.status', 'status') || 'processing').toLowerCase();
  if (status === 'completed') return { status, videoUrl: pick(out, 'data.video_url', 'video_url') };
  if (status === 'failed' || status === 'cancelled') return { status: 'failed', error: pick(out, 'data.failure_message', 'failure_message', 'data.error.message', 'error.message') || 'falhou' };
  return { status: status === 'queued' || status === 'pending' ? 'queued' : 'processing' };
}

// ---------- animar imagem (Runway) ----------
const RUNWAY_KEY = process.env.RUNWAYML_API_SECRET || '';
const RUNWAY_MOCK = process.env.MOCK === '1' || !RUNWAY_KEY;
const RUNWAY_BASE = process.env.RUNWAYML_BASE_URL || 'https://api.dev.runwayml.com';
const RUNWAY_MODEL = 'gen4.5';
const MAX_PROMPT = 1000;
const RATIOS = ['1280:720', '720:1280', '960:960'];
const REALISM = ' Photorealistic, natural and subtle motion, realistic physics and lighting, keep the same face, identity and details as the input image, stable camera, no distortion.';

async function runway(method, p, body) {
  const r = await fetch(RUNWAY_BASE + p, {
    method,
    headers: { Authorization: 'Bearer ' + RUNWAY_KEY, 'X-Runway-Version': '2024-11-06', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = { raw: text.slice(0, 300) }; }
  if (!r.ok) throw Object.assign(new Error('O Runway recusou o pedido (HTTP ' + r.status + ')'), { detail: json });
  return json;
}
async function createAnimation({ image, prompt, ratio, duration, realism }) {
  if (RUNWAY_MOCK) {
    const id = 'mock_' + Date.now();
    mockJobs.set(id, Date.now());
    return { id };
  }
  let promptText = prompt;
  if (realism && (promptText + REALISM).length <= MAX_PROMPT) promptText += REALISM;
  const out = await runway('POST', '/v1/image_to_video', { model: RUNWAY_MODEL, promptImage: image, promptText, ratio, duration });
  if (!out.id) throw Object.assign(new Error('Resposta do Runway sem id de tarefa'), { detail: out });
  return { id: out.id };
}
async function getAnimation(id) {
  if (RUNWAY_MOCK) return mockStatus(id);
  const out = await runway('GET', '/v1/tasks/' + encodeURIComponent(id));
  if (out.status === 'SUCCEEDED') return { status: 'completed', videoUrl: out.output && out.output[0] };
  if (out.status === 'FAILED' || out.status === 'CANCELLED') return { status: 'failed', error: out.failure || 'falhou' };
  return { status: out.status === 'RUNNING' ? 'processing' : 'queued' };
}

// limite simples por IP: 10 pedidos de criação por minuto
const hits = new Map();
function limited(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  arr.push(now); hits.set(ip, arr); return arr.length > 10;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (req.method === 'GET' && url.pathname === '/api/config') return send(res, 200, { mock: MOCK, maxScript: MAX_SCRIPT, animMock: RUNWAY_MOCK, maxPrompt: MAX_PROMPT, needPassword: !!APP_PASSWORD });
    if (url.pathname.startsWith('/api/')) {
      if (tooManyBad()) return send(res, 429, { error: 'Muitas senhas erradas. Espere 10 minutos.' });
      if (!passwordOk(req)) { badTries.push(Date.now()); return send(res, 401, { error: 'Senha errada ou em branco.' }); }
    }
    // só JSON: impede que outro site aberto no navegador dispare gerações pagas neste servidor
    if (req.method === 'POST' && !String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'Envie JSON.' });
    if (req.method === 'POST' && url.pathname === '/api/animations') {
      if (limited(req.socket.remoteAddress)) return send(res, 429, { error: 'Muitos pedidos. Espere um minuto.' });
      const b = await readBody(req, 7000000);
      const image = String(b.image || ''), prompt = clean(b.prompt, MAX_PROMPT + 1);
      if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(image)) return send(res, 400, { error: 'Escolha uma imagem (JPG, PNG ou WebP).' });
      if (image.length > 5000000) return send(res, 400, { error: 'Imagem grande demais (máximo 5 MB).' });
      if (!prompt) return send(res, 400, { error: 'Escreva como a imagem deve se mexer.' });
      if (prompt.length > MAX_PROMPT) return send(res, 400, { error: `Prompt longo demais (máximo ${MAX_PROMPT} caracteres).` });
      if (b.consent !== true) return send(res, 400, { error: 'Confirme que você tem direito de usar a imagem.' });
      const ratio = RATIOS.includes(b.ratio) ? b.ratio : '720:1280';
      const duration = b.duration === 10 ? 10 : 5;
      return send(res, 200, await createAnimation({ image, prompt, ratio, duration, realism: b.realism !== false }));
    }
    const a = url.pathname.match(/^\/api\/animations\/([\w.-]{1,120})$/);
    if (req.method === 'GET' && a) return send(res, 200, await getAnimation(a[1]));
    if (req.method === 'POST' && url.pathname === '/api/videos') {
      if (limited(req.socket.remoteAddress)) return send(res, 429, { error: 'Muitos pedidos. Espere um minuto.' });
      const b = await readBody(req);
      const script = clean(b.script, MAX_SCRIPT + 1), avatarId = clean(b.avatarId, 200), voiceId = clean(b.voiceId, 200);
      if (!script) return send(res, 400, { error: 'Escreva o que a pessoa vai falar.' });
      if (script.length > MAX_SCRIPT) return send(res, 400, { error: `Roteiro longo demais (máximo ${MAX_SCRIPT} caracteres).` });
      if (!MOCK && !avatarId) return send(res, 400, { error: 'Informe o ID do avatar (veja na sua conta do HeyGen).' });
      if (b.consent !== true) return send(res, 400, { error: 'Confirme que o avatar é do serviço ou de uma pessoa que autorizou o uso da imagem.' });
      return send(res, 200, await createVideo({ script, avatarId, voiceId }));
    }
    const m = url.pathname.match(/^\/api\/videos\/([\w.-]{1,120})$/);
    if (req.method === 'GET' && m) return send(res, 200, await getVideo(m[1]));

    if (req.method === 'GET') {
      let rel = url.pathname === '/' ? '/index.html' : url.pathname;
      if (rel === '/mock.mp4' && !MOCK && !RUNWAY_MOCK) rel = '/__none';
      const file = path.normalize(path.join(PUBLIC, rel));
      if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
      fs.readFile(file, (e, data) => {
        if (e) { res.writeHead(404); return res.end('Não encontrado'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
        res.end(data);
      });
      return;
    }
    res.writeHead(405); res.end();
  } catch (e) {
    console.error('erro:', e.message, e.detail ? JSON.stringify(e.detail).slice(0, 300) : '');
    send(res, 502, { error: e.message || 'erro interno', detail: e.detail && typeof e.detail === 'object' ? (e.detail.message || e.detail.error || undefined) : undefined });
  }
});
// com chave paga e acessível pela rede, a senha é obrigatória
if (!['127.0.0.1', 'localhost', '::1'].includes(HOST) && (!MOCK || !RUNWAY_MOCK) && APP_PASSWORD.length < 8) {
  console.error('Defina APP_PASSWORD (8 caracteres ou mais) para publicar o app com chave de API.');
  process.exit(1);
}
server.listen(PORT, HOST, () => console.log(`VT Vídeos em http://${HOST}:${PORT}  (animar imagem: ${RUNWAY_MOCK ? 'TESTE' : 'Runway'} | pessoa falando: ${MOCK ? 'TESTE' : 'HeyGen'})`));
