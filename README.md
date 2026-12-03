# Projeto RÉQUIEM Atelier

Aplicação web para um ateliê de moda autoral, com catálogo, encomendas sob medida, acompanhamento por protocolo e painel administrativo. Projeto acadêmico da disciplina Projeto em Computação Aplicada (UNINOVE).

**GitHub:** https://github.com/marrculino/requiem-atelier  
**Aluno:** Marcus Vinicius de Morais · **RA:** 3023106548

## Requisitos

- Node.js 18 ou superior
- Nenhuma dependência externa para executar a aplicação local

## Executar localmente

```bash
node server.js
```

Abra http://localhost:3000. Chave local do painel: `requiem-admin-2026`.

Para executar a suíte de integração incluída:

```bash
node test.js
```

A aplicação cria as coleções JSON em `data/` ao iniciar. Esses dados são locais e ficam fora do Git.

## Configuração

Copie `.env.example` para `.env` ou exporte as variáveis antes de iniciar. Node não carrega `.env` automaticamente; no Windows PowerShell, por exemplo:

```powershell
$env:ADMIN_KEY = 'uma-chave-local-segura'
$env:SECRET = 'uma-chave-de-cifra-com-pelo-menos-32-caracteres'
node server.js
```

Em produção, `NODE_ENV=production`, `ADMIN_KEY` (mínimo de 24 caracteres) e `SECRET` (mínimo de 32 caracteres) são obrigatórios. Mantenha os valores de `SECRET` estáveis e protegidos: trocar a chave impede decifrar os dados já gravados.

| Variável | Uso |
|---|---|
| `PORT` | Porta HTTP (padrão: 3000) |
| `ADMIN_KEY` | Chave enviada no cabeçalho `X-Admin-Key` |
| `SECRET` | Segredo usado para derivar a chave AES-256-GCM |
| `TECHNOWORKS_URL` | URL base do adaptador REST remoto |
| `TECHNOWORKS_KEY` | Token Bearer do banco remoto |

O adaptador Technoworks pressupõe `GET/POST {URL}/{coleção}` e `PUT {URL}/{coleção}/{id}`. Confirme e ajuste esses caminhos e o formato de resposta conforme o apidoc oficial da API Technoworks antes de usar o serviço remoto; essa integração depende do ambiente da instituição.

## Funcionalidades

- Catálogo de oito peças e filtro por categoria
- Sugestão de peças conforme a temperatura e previsão de sete dias (Open-Meteo)
- Formulário de encomenda com validação, consentimento LGPD, honeypot e limite de envio
- Nome e e-mail protegidos com AES-256-GCM no banco local
- Protocolo aleatório de 64 bits para consultar o andamento sem mostrar dados pessoais
- Painel protegido por chave, resumo, atualização controlada de status e exportação CSV
- Armazenamento NoSQL local em documentos JSON e adaptador REST configurável

## API principal

| Método | Rota | Acesso |
|---|---|---|
| GET | `/api/saude` | Público |
| GET | `/api/pecas?cat=` | Público |
| POST | `/api/encomendas` | Público, exige consentimento LGPD |
| GET | `/api/acompanhar/:protocolo` | Público, somente status e peça |
| POST | `/api/contato` | Público |
| GET | `/api/admin/encomendas` | Cabeçalho `X-Admin-Key` |
| PATCH | `/api/admin/encomendas/:id` | Cabeçalho `X-Admin-Key` |
| GET | `/api/admin/resumo` | Cabeçalho `X-Admin-Key` |
| GET | `/api/admin/export.csv` | Cabeçalho `X-Admin-Key` |

Fluxo de status: `recebida → em_producao → pronta → entregue`. A encomenda pode ser cancelada enquanto está recebida ou em produção.

## Estrutura

```
server.js            HTTP, API, validações e regras de negócio
store.js             adaptador NoSQL local / REST
public/index.html    interface responsiva
test.js              testes de integração da API
 docs/PROJETO-REQUIEM-ATELIER.md documentação técnica e relação com os critérios
```

## Limites conhecidos

- A autenticação administrativa usa uma chave compartilhada; não há usuários individuais, sessão ou redefinição de senha.
- O limitador por IP e o banco JSON atendem demonstrações locais, não são mecanismos distribuídos para produção.
- HTTPS, backup e política operacional de retenção dos dados precisam ser fornecidos pelo ambiente de hospedagem.
- A conexão Technoworks requer validação com o apidoc oficial da API.
- A API de clima depende de rede e da disponibilidade do Open-Meteo; o catálogo continua disponível sem ela.

## Documentação

Veja [docs/PROJETO-REQUIEM-ATELIER.md](docs/PROJETO-REQUIEM-ATELIER.md) para arquitetura, dados, critérios atendidos, segurança, riscos, teste e referências.
