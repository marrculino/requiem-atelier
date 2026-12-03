// RÉQUIEM Atelier — web service REST/JSON (Node puro, zero dependências)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const db = require('./store');
const PORT = Number(process.env.PORT || 3000);
const EM_PRODUCAO = process.env.NODE_ENV === 'production';
const ADMIN_KEY = process.env.ADMIN_KEY || (EM_PRODUCAO ? '' : 'requiem-admin-2026');
const SECRET = process.env.SECRET || (EM_PRODUCAO ? '' : 'chave-local-de-desenvolvimento-requiem');
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error('PORT deve ser um inteiro entre 1 e 65535.');
if (EM_PRODUCAO && (!ADMIN_KEY || ADMIN_KEY.length < 24 || !SECRET || SECRET.length < 32)) throw new Error('Em producao, configure ADMIN_KEY (minimo 24 caracteres) e SECRET (minimo 32 caracteres).');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const STATUS = ['recebida', 'em_producao', 'pronta', 'entregue', 'cancelada'];
const tentativas = new Map(); // rate limit por IP
const TRANSICOES = { recebida: ['em_producao', 'cancelada'], em_producao: ['pronta', 'cancelada'], pronta: ['entregue'], entregue: [], cancelada: [] };

db.semear('pecas', [
  { slug: 'corset-nocturne', nome: 'Corset Nocturne', cat: 'Corsets', material: 'Veludo e ilhoses de aço', preco: 890, tempo: 'frio', desc: 'Silhueta estruturada com 14 barbatanas.' },
  { slug: 'saia-croco-mini', nome: 'Saia Mini Látex Croco', cat: 'Látex', material: 'Látex texturizado croco', preco: 540, tempo: 'quente', desc: 'Acabamento espelhado, cintura alta.' },
  { slug: 'capa-obito', nome: 'Capa Óbito', cat: 'Casacos', material: 'Lã fria e forro de cetim', preco: 1250, tempo: 'frio', desc: 'Capuz profundo e fechamento oculto.' },
  { slug: 'top-raiz', nome: 'Top Raiz', cat: 'Tops', material: 'Renda orgânica bordada', preco: 420, tempo: 'ameno', desc: 'Bordado em relevo imitando raízes.' },
  { slug: 'luvas-relicario', nome: 'Luvas Relicário', cat: 'Acessórios', material: 'Couro ecológico', preco: 260, tempo: 'ameno', desc: 'Cano longo com botões de osso sintético.' },
  { slug: 'vestido-vigilia', nome: 'Vestido Vigília', cat: 'Vestidos', material: 'Tule plissado e seda', preco: 1480, tempo: 'ameno', desc: 'Barra assimétrica, peça de passarela.' },
  { slug: 'gargantilha-ossario', nome: 'Gargantilha Ossário', cat: 'Acessórios', material: 'Látex e correntes de aço cirúrgico', preco: 190, tempo: 'quente', desc: 'Camadas articuladas com fecho de ferro oxidado.' },
  { slug: 'calca-sepulcro', nome: 'Calça Sepulcro', cat: 'Látex', material: 'Látex fosco forrado', preco: 690, tempo: 'quente', desc: 'Modelagem justa com zíper lateral invisível.' }
]);

const send = (res, code, data, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self' https://api.open-meteo.com; img-src 'self' data:; frame-ancestors 'none'" }); res.end(type === 'application/json' ? JSON.stringify(data) : data); };
const body = req => new Promise((ok, no) => {
  let b = '', excedeu = false;
  req.on('data', c => { if (excedeu) return; b += c; if (Buffer.byteLength(b) > 1e5) { excedeu = true; no(Object.assign(new Error('grande'), { status: 413 })); } });
  req.on('end', () => { if (excedeu) return; try { ok(JSON.parse(b || '{}')); } catch { no(Object.assign(new Error('json'), { status: 400 })); } });
});
const limpa = (v, n = 200) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, n);
const admin = req => { const a = Buffer.from(String(req.headers['x-admin-key'] || '')), b = Buffer.from(ADMIN_KEY); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const cifra = t => { const iv = crypto.randomBytes(12), k = crypto.createHash('sha256').update(SECRET).digest(), c = crypto.createCipheriv('aes-256-gcm', k, iv); const e = Buffer.concat([c.update(t, 'utf8'), c.final()]); return [iv, c.getAuthTag(), e].map(x => x.toString('base64')).join('.'); };
const decifra = s => { try { const [iv, tag, e] = s.split('.').map(x => Buffer.from(x, 'base64')), k = crypto.createHash('sha256').update(SECRET).digest(), d = crypto.createDecipheriv('aes-256-gcm', k, iv); d.setAuthTag(tag); return Buffer.concat([d.update(e), d.final()]).toString('utf8'); } catch { return '[ilegível]'; } };

async function api(req, res, url) {
  const ip = req.socket.remoteAddress, agora = Date.now();
  if (tentativas.size > 10000) for (const [chave, tempos] of tentativas) if (!tempos.length || agora - tempos[tempos.length - 1] > 60000) tentativas.delete(chave);
  const hist = (tentativas.get(ip) || []).filter(t => agora - t < 60000); hist.push(agora); tentativas.set(ip, hist);
  if (hist.length > 60) return send(res, 429, { erro: 'Muitas requisições. Aguarde um minuto.' });
  const rota = `${req.method} ${url.pathname}`;
  if (rota === 'GET /api/saude') return send(res, 200, { status: 'ok', banco: db.modo, hora: new Date().toISOString() });
  if (rota === 'GET /api/pecas') { const q = limpa(url.searchParams.get('cat')); const l = await db.listar('pecas'); return send(res, 200, q ? l.filter(p => p.cat === q) : l); }
  if (rota === 'POST /api/encomendas') {
    const b = await body(req);
    if (b.site) return send(res, 201, { mensagem: 'Recebido.' }); // honeypot: bots preenchem; finge sucesso
    if (Date.now() - Number(b.abertoEm) < 4000) return send(res, 429, { erro: 'Envio rápido demais. Releia o formulário.' });
    if (b.lgpd !== true) return send(res, 400, { erro: 'É necessário aceitar o termo da LGPD.' });
    const e = { peca: limpa(b.peca, 80), nome: limpa(b.nome, 100), email: limpa(b.email, 120).toLowerCase(), cep: limpa(b.cep, 9), medidas: limpa(b.medidas, 300), obs: limpa(b.obs, 500) };
    const pecas = await db.listar('pecas');
    if (!pecas.some(p => p.nome === e.peca) || e.nome.length < 3 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.email) || !/^\d{5}-?\d{3}$/.test(e.cep)) return send(res, 400, { erro: 'Confira peça, nome, e-mail e CEP.' });
    const doc = await db.inserir('encomendas', { ...e, email: cifra(e.email), nome: cifra(e.nome), status: 'recebida', protocolo: 'RQ-' + crypto.randomBytes(8).toString('hex').toUpperCase() });
    return send(res, 201, { mensagem: 'Encomenda registrada.', protocolo: doc.protocolo });
  }
  const ac = url.pathname.match(/^\/api\/acompanhar\/(RQ-[0-9A-Fa-f]{16})$/);
  if (ac && req.method === 'GET') { // público: devolve só status, nunca dados pessoais
    const e = (await db.listar('encomendas')).find(x => x.protocolo === ac[1].toUpperCase());
    return e ? send(res, 200, { protocolo: e.protocolo, peca: e.peca, status: e.status, criadoEm: e.criadoEm }) : send(res, 404, { erro: 'Protocolo não encontrado.' });
  }
  if (rota === 'POST /api/contato') {
    const b = await body(req); if (b.site) return send(res, 201, {});
    const c = { nome: limpa(b.nome, 100), mensagem: limpa(b.mensagem, 800) };
    if (c.nome.length < 2 || c.mensagem.length < 5) return send(res, 400, { erro: 'Preencha nome e mensagem.' });
    await db.inserir('contatos', c); return send(res, 201, { mensagem: 'Mensagem enviada.' });
  }
  if (url.pathname.startsWith('/api/admin')) {
    if (!admin(req)) return send(res, 401, { erro: 'Chave administrativa inválida.' });
    const lista = async () => (await db.listar('encomendas')).map(e => ({ ...e, nome: decifra(e.nome), email: decifra(e.email), _proximosStatus: TRANSICOES[e.status] || [] })).reverse();
    if (rota === 'GET /api/admin/encomendas') return send(res, 200, await lista());
    if (rota === 'GET /api/admin/export.csv') { const l = await lista(); const csv = ['protocolo,nome,email,cep,peca,status,criadoEm', ...l.map(e => [e.protocolo, e.nome, e.email, e.cep, e.peca, e.status, e.criadoEm].map(v => '"' + String(v).replace(/"/g, '""').replace(/^[=+\-@]/, "'$&") + '"').join(','))].join('\n'); return send(res, 200, csv, 'text/csv; charset=utf-8'); }
    const m = url.pathname.match(/^\/api\/admin\/encomendas\/([\w-]+)$/);
    if (m && req.method === 'PATCH') {
      const b = await body(req);
      if (!STATUS.includes(b.status)) return send(res, 400, { erro: 'Status invalido.', validos: STATUS });
      const encomendas = await db.listar('encomendas'), atual = encomendas.find(e => e._id === m[1]);
      if (!atual) return send(res, 404, { erro: 'Nao encontrada.' });
      if (!TRANSICOES[atual.status]?.includes(b.status)) return send(res, 409, { erro: 'Transicao nao permitida.', statusAtual: atual.status, proximosStatus: TRANSICOES[atual.status] || [] });
      await db.atualizar('encomendas', m[1], { status: b.status });
      return send(res, 200, { mensagem: 'Atualizado.' });
    }
    if (rota === 'GET /api/admin/resumo') { const l = await lista(), por = {}; l.forEach(e => por[e.status] = (por[e.status] || 0) + 1); return send(res, 200, { total: l.length, porStatus: por }); }
  }
  send(res, 404, { erro: 'Rota inexistente.' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    const publico = path.resolve(__dirname, 'public'), f = path.resolve(publico, decodeURIComponent(url.pathname === '/' ? 'index.html' : url.pathname.slice(1)));
    if (!f.startsWith(publico + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return send(res, 404, 'Nao encontrado', 'text/plain');
    send(res, 200, fs.readFileSync(f), MIME[path.extname(f)] || 'application/octet-stream');
  } catch (e) { if (res.headersSent || res.destroyed) return; send(res, e.status || 400, { erro: e.status === 413 ? 'Corpo excede 100 KB.' : 'Requisicao invalida.' }); }
});
if (require.main === module) server.listen(PORT, () => console.log(`RÉQUIEM em http://localhost:${PORT} | banco: ${db.modo}`));
module.exports = server;
