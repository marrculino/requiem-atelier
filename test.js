// Teste automatizado de ponta a ponta (node test.js)
const assert = require('assert'), server = require('./server');
server.listen(0, async () => {
  const b = `http://localhost:${server.address().port}`, J = { 'Content-Type': 'application/json' }, A = { 'X-Admin-Key': process.env.ADMIN_KEY || 'requiem-admin-2026' };
  const ped = { peca: 'Corset Nocturne', nome: 'Ana Souza', email: 'ana@ex.com', cep: '01000-000', lgpd: true, abertoEm: 0 };
  assert.equal((await fetch(b + '/api/saude')).status, 200);
  assert.ok((await (await fetch(b + '/api/pecas')).json()).length >= 8);
  assert.equal((await fetch(b + '/api/encomendas', { method: 'POST', headers: J, body: JSON.stringify({ ...ped, lgpd: false }) })).status, 400);
  const ok = await fetch(b + '/api/encomendas', { method: 'POST', headers: J, body: JSON.stringify(ped) }); assert.equal(ok.status, 201);
  const rp = await (await fetch(b + '/api/admin/encomendas', { headers: A })).json();
  const ac = await fetch(b + '/api/acompanhar/' + rp[0].protocolo); assert.equal(ac.status, 200);
  const acj = await ac.json(); assert.equal(acj.status, 'recebida'); assert.ok(!('email' in acj) && !('nome' in acj)); // sem dados pessoais
  assert.equal((await fetch(b + '/api/acompanhar/RQ-ZZZZZZ')).status, 404);
  assert.equal((await fetch(b + '/api/admin/encomendas')).status, 401);
  const l = await (await fetch(b + '/api/admin/encomendas', { headers: A })).json(); assert.equal(l[0].email, 'ana@ex.com');
  assert.equal((await fetch(b + '/api/admin/encomendas/' + l[0]._id, { method: 'PATCH', headers: { ...J, ...A }, body: JSON.stringify({ status: 'em_producao' }) })).status, 200);
  assert.equal((await fetch(b + '/api/admin/encomendas/' + l[0]._id, { method: 'PATCH', headers: { ...J, ...A }, body: JSON.stringify({ status: 'pronta' }) })).status, 200);
  assert.ok((await (await fetch(b + '/api/admin/export.csv', { headers: A })).text()).includes('RQ-'));
  console.log('✔ todos os testes passaram'); server.close(); process.exit(0);
});
