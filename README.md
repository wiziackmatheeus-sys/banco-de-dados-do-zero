# Banco de Dados do Zero

Site de estudo de **banco de dados, SQL e Power BI**, baseado no conteúdo do curso *Aplicação de Banco de Dados* (Qualifica SP).

- 21 aulas curtas em 7 módulos, **em ordem do mais fácil ao mais difícil** (Básico → Intermediário → Avançado): consultas, filtros, cadastro, criação de tabelas, funções, GROUP BY, MER, JOINs, normalização, MySQL, permissões, SQL Server, Power BI, subconsultas e projeto final
- **Laboratório SQL no navegador**: um banco SQLite de verdade roda na página ([sql.js](https://github.com/sql-js/sql.js)), sem instalar nada
- **Exercícios corrigidos na hora**, com aquecimento fácil no começo de cada aula, desafios opcionais e ajuda em 3 passos (dica, resultado esperado, resposta). A correção é tolerante: aceita colunas a mais ou fora de ordem e avisa quando a diferença é só de acento, ordem ou aspas
- Colinha, glossário, simulado com perguntas sorteadas e roteiro do projeto final
- Progresso salvo no navegador, com exportar/importar
- Tema claro e escuro, funciona no celular

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo `banco-de-dados-do-zero`). Pode ser público.
2. Envie todos os arquivos desta pasta para o repositório. O `index.html` precisa ficar na raiz.
   - Pelo site: **Add file → Upload files**, arraste o conteúdo da pasta e clique em **Commit changes**.
   - Ou pelo GitHub Desktop: clone o repositório, copie os arquivos para a pasta e faça **Commit** e **Push**.
3. No repositório, vá em **Settings → Pages**.
4. Em **Build and deployment**, escolha **Source: Deploy from a branch**, branch **main**, pasta **/ (root)** e clique em **Save**.
5. Depois de 1 ou 2 minutos, o site fica disponível em `https://SEU-USUARIO.github.io/banco-de-dados-do-zero/`.

## Testar no computador

Abrir o `index.html` com dois cliques funciona na maioria dos navegadores. Se algo não carregar, rode um servidor local dentro da pasta, por exemplo:

```
npx serve .
```

## Estrutura

```
index.html            página única (as seções são trocadas pelo endereço #/...)
assets/css/style.css  visual
assets/js/content.js  conteúdo das aulas, glossário e simulado  ← edite aqui para mudar textos e exercícios
assets/js/seed.js     tabelas e dados do laboratório
assets/js/app.js      laboratório, correção, progresso e páginas
dados/                CSVs das bases para praticar no MySQL e no Power BI
```

### Como adicionar um exercício

Em `assets/js/content.js`, dentro de `ex:[...]` da aula:

```js
{q:"Enunciado", sol:"SELECT ...;", hint:"Dica"}                          // exercício de SQL
{q:"Enunciado", sol:"UPDATE ...;", check:"SELECT ... ORDER BY id", hint:"Dica"} // quando muda dados
{quiz:true, q:"Pergunta", opts:["A","B","C"], ans:1, why:"Explicação"}   // múltipla escolha
```

Para mudar a **ordem das aulas**, o aquecimento ou os desafios, edite o bloco "TRILHA" no fim de `content.js`.

O `sol` é o gabarito: a correção roda o `sol` e a resposta do aluno em bancos novos e compara os resultados.

## Créditos

- Conteúdo baseado nos temas do curso *Aplicação de Banco de Dados* — Programa Qualifica SP.
- Base da biblioteca: material de prática do curso. Base de gado: dados fictícios criados para os exemplos.
- Bibliotecas: [sql.js](https://github.com/sql-js/sql.js) e [CodeMirror 5](https://codemirror.net/5/), carregadas por CDN.
