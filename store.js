// Camada NoSQL (documentos JSON). Local: arquivos em /data. Remoto: API REST/JSON (Technoworks apidoc).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const BASE = process.env.TECHNOWORKS_URL, KEY = process.env.TECHNOWORKS_KEY;
const dir = path.join(__dirname, 'data');
const file = c => path.join(dir, c + '.json');
const load = c => {
  try {
    const d = JSON.parse(fs.readFileSync(file(c), 'utf8'));
    if (!Array.isArray(d)) throw new Error('A colecao deve conter uma lista.');
    return d;
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw new Error('Falha ao ler a colecao ' + c + ': ' + e.message);
  }
};
const save = (c, d) => {
  fs.mkdirSync(dir, { recursive: true });
  const destino = file(c), temporario = destino + '.' + process.pid + '.tmp';
  fs.writeFileSync(temporario, JSON.stringify(d, null, 2));
  fs.renameSync(temporario, destino);
};
const remote = async (m, p, body) => {
  const r = await fetch(BASE.replace(/\/+$/, '') + '/' + p, { method: m, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error('Technoworks HTTP ' + r.status);
  return r.status === 204 ? null : r.json();
};
module.exports = {
  modo: BASE ? 'technoworks-rest' : 'local-nosql',
  async listar(c) { const d = BASE ? await remote('GET', c) : load(c); if (!Array.isArray(d)) throw new Error('Resposta remota invalida para ' + c); return d; },
  async inserir(c, doc) {
    doc = { _id: crypto.randomUUID(), criadoEm: new Date().toISOString(), ...doc };
    if (BASE) return remote('POST', c, doc);
    const d = load(c); d.push(doc); save(c, d); return doc;
  },
  async atualizar(c, id, patch) {
    if (BASE) return remote('PUT', `${c}/${id}`, patch);
    const d = load(c), i = d.findIndex(x => x._id === id);
    if (i < 0) return null; d[i] = { ...d[i], ...patch }; save(c, d); return d[i];
  },
  async semear(c, docs) { if (!BASE && !load(c).length) docs.forEach(x => this.inserir(c, x)); }
};
