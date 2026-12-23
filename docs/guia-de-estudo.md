# Guia de Estudo: Salesforce + React + IA

Este guia resume o que o projeto faz, onde está cada parte e o que você precisa saber explicar.

# O que você construiu

| Aula | Tema | Arquivos principais |
|---|---|---|
| 1 | Repositório e Git | `README.md`, `.gitignore` |
| 2 | Serviço de saúde da conta | `force-app/main/default/classes/AccountHealthService.cls` |
| 3 | Testes Apex | `AccountHealthServiceTest.cls` |
| 4 | IA via callout | `AiSummaryService.cls`, `AiSummaryServiceTest.cls` |
| 5 | Componente LWC | `AccountHealthController.cls`, `force-app/main/default/lwc/accountHealthCard/` |
| 6 | Servidor Node | `react-app/server/server.js`, `react-app/server/server.test.js` |
| 7 | Painel React | `react-app/src/App.jsx`, `react-app/src/api.js` |
| 8 | APIs públicas | `react-app/server/public-apis.js`, `react-app/src/PublicLookup.jsx` |

# Como as partes se conversam

```text
Página da Conta (Salesforce)
  └─ LWC accountHealthCard
       └─ AccountHealthController (Apex)
            ├─ AccountHealthService: calcula o score
            └─ AiSummaryService: chama o Claude (credencial External Credential)

Painel React (navegador)
  └─ /api (Vite encaminha para a porta 3001)
       └─ Servidor Node (server.js)
            ├─ Salesforce REST (opcional; sem token, usa dados demo)
            ├─ Claude (SDK, chave no .env)
            └─ BrasilAPI e IBGE (public-apis.js)
```

## Conceitos para saber explicar

- **Regra de negócio em uma Classe de Serviço.** O controller só recebe e devolve. O componente só mostra.
- **Testes sem chamar a IA de verdade.** o `HttpCalloutMock` simula a resposta. Testes que gastam créditos são um erro comum.
- **Chave fora do código.** No Salesforce, fica na External Credential. No Node, fica no ´.env´, que está no ´.gitignore´.
- **Validação na entrada.** O servidor recusa Ids e CEPs com formato inválido antes de chamar qualquer API.
- **Timeout.** Toda chamada externa tem limite de tempo. Sem isso, uma API lenta trava o sistema.
- **Regra duplicada.** O score existe em Apex e em JavaScript. O teste em `AccountHealthServiceTest.cls` protegem as duas versões
- **`WITH_USER_MODE` e `with sharing`.** Respeitam a permissão do usuário que está logado.

## O que ainda não foi feito

-[ ] Conectar a uma org Salesforce com `sf org login web`.
-[ ] Fazer o deploy do Apex e do LWC: `sf project deploy start --source-dir force-app`.
-[ ] Rodar os testes em Apex na org: `sf apex run test --code-coverage --wait 10`.
-[ ] Configurar a External Credential `Anthropic` e o permission set da aula 4.
-[ ] Testar o componente na página de uma conta.

## Próximos passos sugeridos

1. Fazer o deploy e rodar os testes em uma org de desenvolvedor gratuita.
2. Usar o roteiro de demo em `docs/06-vender-para-cientes.md`
3. Adicionar cache das consultas de CEP no servidor.