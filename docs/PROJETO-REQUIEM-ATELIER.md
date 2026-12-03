# Projeto RÉQUIEM Atelier

**Disciplina:** Projeto em Computação Aplicada · **Instituição:** UNINOVE  
**Aluno:** Marcus Vinicius de Morais · **RA:** 3023106548  
**Local e ano:** São Paulo, 2026  
**Repositório:** https://github.com/marrculino/requiem-atelier

## 1. Resumo executivo

O RÉQUIEM Atelier digitaliza o atendimento de um ateliê autoral: apresenta um catálogo, recebe pedidos sob medida, gera um protocolo para acompanhamento e oferece uma área de operação. O sistema é composto por uma interface web, uma API REST/JSON em Node.js e um adaptador de persistência NoSQL. A implementação local usa documentos JSON para facilitar a demonstração; o adaptador remoto foi preparado para a API REST da Technoworks e precisa ser alinhado ao apidoc oficial antes da integração.

O tema visual é uma missa de réquiem em cinco movimentos: Kyrie (coleção), Dies Irae (clima), Lacrimosa (pedido), Vigília (acompanhamento) e Lux Aeterna (administração).

## 2. Objetivos e critérios verificáveis

| Objetivo | Evidência verificável |
|---|---|
| Operações REST para catálogo, pedido, consulta e administração | Rotas documentadas na seção 11 e implementadas em server.js |
| Persistência NoSQL | Coleções pecas, encomendas e contatos; adaptador em store.js |
| Catálogo inicial | Oito documentos de peças semeados em server.js |
| Acompanhamento sem dados pessoais | Consulta pública retorna protocolo, peça, status e data |
| Integração de API externa | Previsão de sete dias via Open-Meteo no navegador |
| Controles de segurança e privacidade | Cifra AES-GCM, consentimento, validação, rate limit, cabeçalhos e CSV seguro |
| Verificação automatizada | node test.js executa verificações HTTP de ponta a ponta |

## 3. Termo de abertura (SMART)

**Problema:** pedidos recebidos por mensagens dispersas dificultam rastrear status e proteger dados pessoais.

**Objetivo específico:** entregar uma aplicação web com catálogo, encomenda sob medida, protocolo público e painel restrito, apoiada por API REST/JSON e persistência NoSQL.

**Medição:** nove rotas descritas, três coleções, oito peças semeadas, integração de clima e suíte de testes de integração. A integração Technoworks depende da validação do contrato oficial da API.

**Viabilidade:** Node.js 18 ou superior, sem dependências externas na execução local; adaptador de persistência isolado em store.js.

**Relevância:** exercita separação cliente/serviço/dados, HTTP, API externa, NoSQL, segurança e LGPD.

**Prazo:** entrega acadêmica planejada para dezembro de 2026. **Premissas:** execução demonstrativa; sem envio de e-mail ou pagamento. **Restrições:** projeto individual, prazo definido e escopo sem framework.

## 4. EAP e entregas

| Fase | Entrega |
|---|---|
| 1. Concepção | Nome, linguagem visual, paleta e navegação temática |
| 2. Dados | Coleções e adaptador local/remoto |
| 3. Serviço | Endpoints REST, validação e regras de negócio |
| 4. Interface | Catálogo, filtros, clima, encomenda, protocolo e painel |
| 5. Segurança e privacidade | Cifra, consentimento, honeypot, rate limit, CSP e CSV seguro |
| 6. Verificação e comunicação | Teste de integração, README e documentação técnica |

## 5. Cronograma planejado

| Etapa | Ago | Set | Out | Nov | Dez |
|---|:---:|:---:|:---:|:---:|:---:|
| Concepção e identidade | ■ | ■ | | | |
| Modelagem de dados | | ■ | ■ | | |
| Serviço REST | | | ■ | ■ | |
| Interface e Open-Meteo | | | ■ | ■ | ■ |
| Segurança e LGPD | | | | ■ | ■ |
| Testes e documentação | | | | | ■ |

Este quadro representa o planejamento original; não é um registro de horas executadas.

## 6. Estimativa de custos

Estimativa acadêmica individual de 80 horas. Os valores são referência de custo de trabalho, não despesas efetivamente pagas.

| Atividade | Horas | R$/h | Custo |
|---|---:|---:|---:|
| Modelagem e API | 30 | 25 | R$ 750,00 |
| Interface e design | 25 | 20 | R$ 500,00 |
| Segurança | 10 | 25 | R$ 250,00 |
| Testes e documentação | 15 | 15 | R$ 225,00 |
| Ferramentas | — | — | R$ 0,00 |
| Subtotal | 80 | | R$ 1.725,00 |
| Contingência (10%) | — | | R$ 172,50 |
| **Total estimado** | **80** | | **R$ 1.897,50** |

## 7. Riscos e respostas

| ID | Risco | Probabilidade / impacto | Resposta |
|---|---|---|---|
| R1 | Exposição de dados pessoais | Média / alto | Cifrar nome e e-mail; ocultá-los na consulta pública; limitar coleta |
| R2 | Spam automatizado | Alta / médio | Honeypot, tempo mínimo e limite por IP |
| R3 | Banco remoto indisponível ou contrato divergente | Média / médio | Isolar adaptador e validar endpoints, autenticação e formato no apidoc |
| R4 | Open-Meteo indisponível | Média / baixo | Informar indisponibilidade; catálogo e pedidos não dependem do clima |
| R5 | Acesso indevido ao painel | Baixa / alto | Chave administrativa, comparação em tempo constante e configuração obrigatória em produção |
| R6 | Prazo de projeto individual | Média / médio | Escopo restrito, entregas por fase e suíte automatizada |

## 8. Backlog e critérios de aceite

| ID | História | Critério de aceite | Situação |
|---|---|---|---|
| US01 | Filtrar coleção | Seleção mostra peças da categoria | Implementado |
| US02 | Solicitar peça sob medida | Campos validados no cliente e novamente na API | Implementado |
| US03 | Consentir com uso dos dados | Sem consentimento explícito a API rejeita o pedido | Implementado |
| US04 | Acompanhar pedido | Protocolo retorna estado sem nome ou e-mail | Implementado |
| US05 | Consultar sugestões por clima | Temperatura e previsão orientam seleção | Implementado; requer rede |
| US06 | Operar pedidos | Painel mostra totais e permite transições válidas | Implementado |
| US07 | Exportar dados | Administração autenticada exporta CSV protegido | Implementado |
| US08 | Trocar armazenamento | Adaptador seleciona modo local ou REST | Remoto requer apidoc |

## 9. Arquitetura distribuída

Navegador (HTML, CSS e JavaScript) → HTTP/JSON → API Node.js → store.js → documentos JSON locais ou, quando configurada, API REST Technoworks. O navegador consulta Open-Meteo por HTTPS. O navegador não acessa diretamente as coleções: o serviço valida entrada e controla regras e permissões.

## 10. Modelo de dados NoSQL

| Coleção | Campos principais | Observações |
|---|---|---|
| pecas | slug, nome, cat, material, preco, tempo, desc | Oito registros iniciais |
| encomendas | protocolo, peca, nome, email, cep, medidas, obs, status, criadoEm | Nome e e-mail cifrados |
| contatos | nome, mensagem, criadoEm | Entrada validada e limitada |

Os arquivos locais ficam em data/ e são ignorados pelo Git. O armazenamento JSON serve à demonstração; não oferece concorrência, backup ou durabilidade de um banco gerenciado.

## 11. Contrato da API

| Método | Rota | Resultado esperado | Acesso |
|---|---|---|---|
| GET | /api/saude | Estado do serviço e modo do banco | Público |
| GET | /api/pecas?cat=... | Peças, opcionalmente filtradas | Público |
| POST | /api/encomendas | 201 e protocolo; 400 para dados inválidos ou falta de consentimento | Público |
| GET | /api/acompanhar/RQ-<16 hex> | Status sem dados pessoais | Público |
| POST | /api/contato | 201 após validar mensagem | Público |
| GET | /api/admin/encomendas | Lista decifrada | X-Admin-Key |
| PATCH | /api/admin/encomendas/:id | Atualiza transição permitida | X-Admin-Key |
| GET | /api/admin/resumo | Total e distribuição por status | X-Admin-Key |
| GET | /api/admin/export.csv | Exportação CSV | X-Admin-Key |

Fluxo: recebida → em_producao → pronta → entregue. Cancelamento permitido em recebida ou em_producao. Saltos inválidos são rejeitados com HTTP 409.

## 12. Interface

- **Kyrie:** catálogo filtrável, ilustrações SVG, preço e categoria.
- **Dies Irae:** temperatura e máximas previstas para sete dias via Open-Meteo; São Paulo como padrão quando geolocalização não está disponível.
- **Lacrimosa:** formulário, consentimento e emissão de protocolo.
- **Vigília:** consulta pública e linha do tempo.
- **Lux Aeterna:** painel com chave, totais, atualização de status e CSV.

O layout é responsivo, respeita prefers-reduced-motion e escapa texto fornecido por usuários antes de inseri-lo na interface.

## 13. Segurança e LGPD

| Ameaça / requisito | Controle aplicado |
|---|---|
| Exposição de dados | AES-256-GCM em nome e e-mail; a consulta pública não retorna contatos |
| Integridade da cifra | IV aleatório e tag GCM |
| Validação | Formatos, limites de tamanho e validação no servidor |
| Spam | Honeypot, tempo mínimo e até 60 requisições por minuto por IP |
| Acesso administrativo | Cabeçalho secreto, timingSafeEqual e segredos fortes em produção |
| Fórmula em CSV | Aspas escapadas e prefixo protetor para células que iniciam com =, +, - ou @ |
| Cabeçalhos web | nosniff, X-Frame-Options, Referrer-Policy e CSP |
| Arquivo estático | Caminho resolvido e limitado ao diretório public |
| Minimização | Dados necessários ao orçamento/confecção e consentimento obrigatório |

A chave de cifra deve ser persistente, privada e incluída em backup seguro. Se for perdida ou trocada, os dados existentes não poderão ser decifrados. Em produção também são necessários HTTPS, rotação e proteção de segredos, backup, retenção e exclusão de dados com procedimento definido, além de identidades administrativas individuais.

## 14. Verificação

Executar node test.js com Node.js 18 ou superior. A suíte usa o servidor HTTP real em porta temporária e verifica saúde, quantidade mínima de peças, consentimento, criação de encomenda, consulta sem dados pessoais, protocolo inexistente, bloqueio do painel sem chave, leitura administrativa, mudança de status e exportação CSV.

## 15. Referências

- Node.js, documentação oficial: https://nodejs.org/docs/
- Open-Meteo, documentação: https://open-meteo.com/en/docs
- Lei nº 13.709/2018 (LGPD): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- OWASP Top 10: https://owasp.org/www-project-top-ten/
- MDN Web Docs: https://developer.mozilla.org/
- Technoworks: contrato e apidoc oficiais da API a validar antes do serviço remoto.
