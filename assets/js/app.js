/* Banco de Dados do Zero — aplicação (sem build, sem framework). */
(function () {
"use strict";

const AULAS = window.AULAS, MODULOS = window.MODULOS;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const app = $("#app");

/* ================= progresso (localStorage) ================= */
const KEY = "bdz-progresso-v1";
let P = load();
function load() {
  try { const p = JSON.parse(localStorage.getItem(KEY) || "{}"); return {ex: p.ex || {}, last: p.last || null, simBest: p.simBest || 0, proj: p.proj || {}}; }
  catch (e) { return {ex:{}, last:null, simBest:0, proj:{}}; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
/* chave estável por exercício (não muda se a ordem dos exercícios mudar) */
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
const AULA = {}; AULAS.forEach(a => AULA[a.id] = a);
const exKey = (aulaId, j) => aulaId + ":" + hash(AULA[aulaId].ex[j].q);
function aulaStatus(a) {
  let n = 0, total = 0, desafios = 0, desafiosFeitos = 0;
  a.ex.forEach((e, j) => {
    const ok = !!P.ex[exKey(a.id, j)];
    if (e.desafio) { desafios++; if (ok) desafiosFeitos++; }
    else { total++; if (ok) n++; }
  });
  return {n, total, desafios, desafiosFeitos, done: total > 0 && n === total};
}
const TOTAL_EX = AULAS.reduce((s, a) => s + aulaStatus(a).total, 0);
const NIVEL_CLASS = {"Básico": "b", "Intermediário": "i", "Avançado": "a"};
const exCountText = st => `✎ ${st.n}/${st.total} exercícios` + (st.desafios ? ` · ${st.desafiosFeitos}/${st.desafios} desafio${st.desafios > 1 ? "s" : ""}` : "");
const nivelTag = n => `<span class="lvl lvl-${NIVEL_CLASS[n] || "b"}">${esc(n)}</span>`;
const doneCount = () => AULAS.reduce((s, a) => s + aulaStatus(a).n, 0);

/* ================= motor SQL ================= */
let SQL = null, labDb = null, engineErr = null;
const engineWaiters = [];
function whenEngine(fn) { if (SQL || engineErr) fn(); else engineWaiters.push(fn); }

function pad(n) { return String(n).padStart(2, "0"); }
function hoje() { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function agora() { const d = new Date(); return hoje() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); }
let hasConcat = null;
function newDb() {
  const d = new SQL.Database();
  /* funções do MySQL / SQL Server que o SQLite não tem */
  d.create_function("CHAR_LENGTH", s => s == null ? null : [...String(s)].length);
  d.create_function("LEN", s => s == null ? null : [...String(s).replace(/\s+$/, "")].length);
  d.create_function("NOW", () => agora());
  d.create_function("GETDATE", () => agora());
  d.create_function("CURDATE", () => hoje());
  d.create_function("YEAR", s => s == null ? null : Number(String(s).slice(0, 4)));
  d.create_function("MONTH", s => s == null ? null : Number(String(s).slice(5, 7)));
  d.create_function("DAY", s => s == null ? null : Number(String(s).slice(8, 10)));
  d.create_function("DATEDIFF", (a, b) => (a == null || b == null) ? null : Math.round((Date.parse(String(a).slice(0, 10)) - Date.parse(String(b).slice(0, 10))) / 864e5));
  d.create_function("IFNULL", (a, b) => a == null ? b : a);
  if (hasConcat === null) { try { d.exec("SELECT concat('a','b')"); hasConcat = true; } catch (e) { hasConcat = false; } }
  if (!hasConcat) {
    const j = (...v) => v.map(x => x == null ? "" : x).join("");
    d.create_function("CONCAT", function (a, b) { return j(a, b); });
    d.create_function("CONCAT", function (a, b, c) { return j(a, b, c); });
    d.create_function("CONCAT", function (a, b, c, e) { return j(a, b, c, e); });
    d.create_function("CONCAT", function (a, b, c, e, f) { return j(a, b, c, e, f); });
  }
  d.run("PRAGMA foreign_keys = ON;");
  d.run(window.SEED_SQL);
  return d;
}
function lastResult(d, sql) { const r = d.exec(sql); return r.length ? r[r.length - 1] : null; }

if (typeof initSqlJs !== "function") {
  engineErr = "Não foi possível baixar o motor SQL. Verifique a internet e recarregue a página.";
} else {
  initSqlJs({locateFile: f => "https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/" + f})
    .then(S => { SQL = S; labDb = newDb(); engineWaiters.splice(0).forEach(f => f()); })
    .catch(e => { engineErr = "Erro ao iniciar o motor SQL: " + e.message; engineWaiters.splice(0).forEach(f => f()); });
}

function traduz(m, sql) {
  m = String(m); sql = String(sql || ""); let x;
  if ((x = m.match(/no such table: (\S+)/))) return `A tabela "${x[1]}" não existe. Confira o nome: sem acento, no singular e em minúsculas (a lista de tabelas fica abaixo do editor).`;
  if ((x = m.match(/no such column: (\S+)/))) {
    const col = x[1], bare = col.replace(/^.*\./, "");
    const reEsc = bare.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp('"' + reEsc + '"').test(sql)) return `Texto vai entre aspas simples: '${bare}'. Aspas duplas ("${bare}") o banco entende como nome de coluna.`;
    if (new RegExp("(=|<>|!=|IN\\s*\\(|,)\\s*" + reEsc + "\\b", "i").test(sql)) return `Faltaram as aspas: texto precisa estar entre aspas simples, assim: '${bare}'.`;
    return `A coluna "${col}" não existe. Confira o nome (sem acento, como na tabela) e de qual tabela ela é. Clique na tabela abaixo do editor para ver as colunas.`;
  }
  if (/near "FROM": syntax error/i.test(m)) return "Erro perto do FROM. Tem uma vírgula sobrando depois da última coluna do SELECT?";
  if (/near "WHERE": syntax error/i.test(m)) return "Erro perto do WHERE. Confira se o FROM com o nome da tabela veio antes dele.";
  if (/near "\)": syntax error/i.test(m)) return "Erro perto de um ). Tem vírgula sobrando antes do parêntese, ou um parêntese a mais?";
  if ((x = m.match(/no such function: (\S+)/))) return `A função "${x[1]}" não existe aqui. ${/^LEFT$/i.test(x[1]) ? "Use SUBSTR(texto, 1, n)." : "Veja a aula de funções."}`;
  if ((x = m.match(/near "([^"]*)": syntax error/))) {
    if (/AUTO_INCREMENT/i.test(x[1])) return "Aqui não existe AUTO_INCREMENT (é do MySQL). Escreva id INTEGER PRIMARY KEY.";
    return `Erro de escrita perto de "${x[1]}". Confira vírgulas, aspas, parênteses e a ordem das partes do comando.`;
  }
  if (/incomplete input/.test(m)) return "O comando terminou no meio. Falta fechar parêntese ou aspas?";
  if (/UNIQUE constraint failed|PRIMARY KEY must be unique/.test(m)) return "Já existe uma linha com essa chave (a chave primária não pode repetir).";
  if ((x = m.match(/NOT NULL constraint failed: (\S+)/))) return `A coluna obrigatória ${x[1]} ficou sem valor (ela é NOT NULL).`;
  if (/FOREIGN KEY constraint failed/.test(m)) return "Chave estrangeira inválida: você apontou para um registro que não existe (ou tentou apagar um que ainda é usado).";
  if ((x = m.match(/table (\S+) already exists/))) return `A tabela ${x[1]} já existe. Para começar de novo, clique em Restaurar dados.`;
  if (/wrong number of arguments/.test(m)) return "Número errado de argumentos na função. Confira o que vai dentro dos parênteses.";
  return m;
}

/* ================= helpers de UI ================= */
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}
function copy(text) {
  const done = () => toast("Copiado!");
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallback());
  else fallback();
  function fallback() {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} ta.remove();
  }
}
function highlight(pre) {
  const text = pre.textContent;
  if (window.CodeMirror && CodeMirror.runMode) { pre.textContent = ""; CodeMirror.runMode(text, "text/x-mysql", pre); }
}
function makeEditor(host, value, onRun, minimal) {
  if (window.CodeMirror) {
    const cm = CodeMirror(host, {
      value, mode: "text/x-mysql", lineWrapping: true, matchBrackets: true, indentUnit: 2, tabSize: 2,
      lineNumbers: !minimal, viewportMargin: Infinity, inputStyle: "contenteditable", spellcheck: false,
      extraKeys: {"Ctrl-Enter": onRun, "Cmd-Enter": onRun}
    });
    host.classList.add("editor");
    return {get: () => cm.getValue(), set: v => { cm.setValue(v); cm.refresh(); }, focus: () => cm.focus(), cm};
  }
  const ta = document.createElement("textarea"); ta.value = value; ta.spellcheck = false; ta.setAttribute("aria-label", "Editor SQL");
  ta.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); onRun(); } });
  host.classList.add("editor"); host.appendChild(ta);
  return {get: () => ta.value, set: v => { ta.value = v; }, focus: () => ta.focus()};
}
function fmt(c) { return typeof c === "number" ? String(Math.round(c * 10000) / 10000) : c; }
function tableHtml(r) {
  if (!r) return '<div class="msg ok">Comando executado. Ele não devolve linhas; rode um SELECT para ver o resultado.</div>';
  const head = r.columns.map(c => `<th scope="col">${esc(c)}</th>`).join("");
  const rows = r.values.map(v => "<tr>" + v.map(c => c === null ? '<td class="null">NULL</td>' : typeof c === "number" ? `<td class="n">${esc(fmt(c))}</td>` : `<td>${esc(c)}</td>`).join("") + "</tr>").join("");
  return `<div class="msg info">${r.values.length} linha${r.values.length === 1 ? "" : "s"}</div><div class="tbl"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
const chartable = r => r && r.columns.length === 2 && r.values.length > 0 && r.values.length <= 40 && r.values.every(v => typeof v[1] === "number" && v[1] >= 0);
function chartHtml(r) {
  const max = Math.max(...r.values.map(v => v[1])) || 1;
  return `<div class="chart" role="img" aria-label="Gráfico de barras: ${esc(r.columns[1])} por ${esc(r.columns[0])}">` + r.values.map(v => {
    const pct = (v[1] / max) * 82;
    return `<div class="cr"><div class="cl" title="${esc(v[0])}">${esc(v[0] == null ? "NULL" : v[0])}</div><div class="track"><div class="cb" style="width:${pct}%"></div><span class="cv" style="left:${pct}%">${esc(fmt(v[1]))}</span></div></div>`;
  }).join("") + "</div>";
}

/* ================= laboratório ================= */
let activeLab = null;
function buildLab(host, initial, opts = {}) {
  host.className = "lab"; host.id = host.id || "lab";
  host.innerHTML = `
    <div class="lab-head"><h3>${opts.title || "Laboratório SQL"}</h3><p>Escreva um comando e clique em Rodar (ou Ctrl+Enter).</p><span class="sp"></span></div>
    <div class="ed"></div>
    <div class="row">
      <button class="btn pri" data-a="run" type="button">▶ Rodar</button>
      <button class="btn" data-a="reset" type="button">Restaurar dados</button>
      <button class="btn ghost" data-a="clear" type="button">Limpar</button>
      <span class="sp"></span><span class="status" aria-live="polite">Carregando o banco…</span>
    </div>
    <div class="chips" aria-label="Tabelas"></div>
    <div class="result" aria-live="polite"></div>`;
  const status = $(".status", host), result = $(".result", host), chips = $(".chips", host);
  const ed = makeEditor($(".ed", host), initial || "SELECT * FROM fornecedor;", () => run());
  function setStatus() {
    if (engineErr) { status.textContent = engineErr; status.className = "status err"; }
    else if (SQL) { status.textContent = "Banco pronto"; status.className = "status ready"; }
  }
  function renderChips() {
    if (!labDb) return;
    const r = labDb.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY rowid");
    const names = r.length ? r[0].values : [];
    chips.innerHTML = '<span class="lbl">Tabelas:</span>' + names.map(([n, t]) => `<button type="button" class="chip" data-t="${esc(n)}" title="${t === "view" ? "view" : "tabela"}">${esc(n)}${t === "view" ? " (view)" : ""}</button>`).join("");
    $$(".chip", chips).forEach(b => b.onclick = () => { ed.set(`SELECT * FROM ${b.dataset.t};`); run(); });
    if (opts.onSchema) opts.onSchema();
  }
  function run() {
    if (engineErr) { result.innerHTML = `<div class="msg bad">${esc(engineErr)}</div>`; return; }
    if (!labDb) { result.innerHTML = '<div class="msg info">O banco ainda está carregando…</div>'; return; }
    const sql = ed.get();
    if (!sql.trim()) { result.innerHTML = '<div class="msg info">O editor está vazio.</div>'; return; }
    try {
      const r = lastResult(labDb, sql);
      result.innerHTML = tableHtml(r) + (chartable(r) ? '<div class="row"><button class="btn sm" type="button" data-a="chart">Ver como gráfico</button></div><div class="ch"></div>' : "");
      const tb = $('[data-a="chart"]', result);
      if (tb) tb.onclick = () => { const c = $(".ch", result); const on = !c.innerHTML; c.innerHTML = on ? chartHtml(r) : ""; tb.textContent = on ? "Esconder gráfico" : "Ver como gráfico"; };
    } catch (e) { result.innerHTML = `<div class="msg bad">${esc(traduz(e.message, sql))}</div>`; }
    renderChips();
  }
  host.addEventListener("click", e => {
    const a = e.target.closest("button[data-a]"); if (!a || !host.contains(a)) return;
    if (a.dataset.a === "run") run();
    if (a.dataset.a === "clear") { ed.set(""); result.innerHTML = ""; ed.focus(); }
    if (a.dataset.a === "reset" && SQL) { labDb.close(); labDb = newDb(); result.innerHTML = '<div class="msg ok">Dados restaurados ao original.</div>'; renderChips(); }
  });
  whenEngine(() => { setStatus(); if (SQL) { if (opts.autorun !== false) run(); else renderChips(); } });
  const api = {run, set: v => ed.set(v), host, renderChips};
  activeLab = api;
  return api;
}
function sendToLab(sql) {
  if (activeLab && document.body.contains(activeLab.host)) {
    activeLab.set(sql); activeLab.run();
    activeLab.host.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"});
  } else { pendingLab = sql; location.hash = "#/laboratorio"; }
}
let pendingLab = null;

/* transforma <pre class="sql"> e <pre class="nocopy"> em blocos de código */
function enhanceCode(root) {
  $$("pre.sql, pre.nocopy", root).forEach(pre => {
    const sql = pre.textContent.replace(/^\n/, "");
    const runnable = pre.classList.contains("sql") && !pre.classList.contains("nocopy");
    const wrap = document.createElement("div"); wrap.className = "code";
    pre.replaceWith(wrap); pre.className = ""; pre.textContent = sql; wrap.appendChild(pre); highlight(pre);
    const bar = document.createElement("div"); bar.className = "bar";
    bar.innerHTML = `<button class="btn sm ghost" type="button" data-c>Copiar</button>` + (runnable ? `<button class="btn sm pri" type="button" data-r>Experimentar ↓</button>` : "");
    wrap.appendChild(bar);
    $("[data-c]", bar).onclick = () => copy(sql);
    if (runnable) $("[data-r]", bar).onclick = () => sendToLab(sql);
  });
}

/* ================= correção dos exercícios ================= */
function norm(r) {
  if (!r) return [];
  return r.values.map(v => v.map(c => c === null ? "NULL" : typeof c === "number" ? String(Math.round(c * 100) / 100) : String(c).trim()).join("␟"));
}
const cell = c => c === null ? "NULL" : typeof c === "number" ? String(Math.round(c * 100) / 100) : String(c).trim();
const loose = s => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ");
const sameRows = (x, y, ordered) => { if (!ordered) { x = [...x].sort(); y = [...y].sort(); } return x.length === y.length && x.every((v, i) => v === y[i]); };
/* tenta casar cada coluna esperada com uma coluna do aluno (mesmos valores, mesma ordem de linhas) */
function matchColumns(ru, rs) {
  if (!ru || !rs || ru.values.length !== rs.values.length) return null;
  const colU = ru.columns.map((_, k) => ru.values.map(v => cell(v[k])).join("␞"));
  const colS = rs.columns.map((_, k) => rs.values.map(v => cell(v[k])).join("␞"));
  const used = new Set(), map = [];
  for (const s of colS) { const k = colU.findIndex((u, i) => !used.has(i) && u === s); if (k < 0) return null; used.add(k); map.push(k); }
  return map;
}
function grade(ex, userSql) {
  let a, b, ru, rs;
  try { a = newDb(); ru = ex.check ? (a.exec(userSql), lastResult(a, ex.check)) : lastResult(a, userSql); }
  catch (e) { if (a) a.close(); return {ok: false, msg: traduz(e.message, userSql)}; }
  try { b = newDb(); rs = ex.check ? (b.exec(ex.sol), lastResult(b, ex.check)) : lastResult(b, ex.sol); }
  catch (e) { a.close(); return {ok: false, msg: "Erro interno no gabarito: " + e.message}; }
  a.close(); b.close();
  const ordered = !ex.check && /order\s+by/i.test(ex.sol);
  const nu = norm(ru), ns = norm(rs);
  if (sameRows(nu, ns, ordered)) return {ok: true, ru, rs};
  if (!ex.check && !ru) return {ok: false, msg: "Seu comando rodou, mas não devolveu uma tabela. Este exercício pede um SELECT.", ru, rs};

  /* tolerâncias: a ideia está certa, só a forma escapou */
  if (!ex.check && ru && rs) {
    // mesmas linhas em outra ordem de colunas, ou colunas a mais
    const tryMap = (u) => {
      const map = matchColumns(u, rs);
      return map ? map : null;
    };
    let map = tryMap(ru);
    if (!map && !ordered && ru.values.length === rs.values.length) {
      // sem ORDER BY exigido: ordena as linhas antes de comparar colunas
      const sortVals = r => ({columns: r.columns, values: r.values.slice().sort((p, q) => p.map(cell).join("␟") < q.map(cell).join("␟") ? -1 : 1)});
      const su = sortVals(ru), ss = sortVals(rs);
      const m2 = matchColumns(su, ss);
      if (m2) map = m2;
      else {
        // tenta casar colunas como conjuntos de valores
        const setU = ru.columns.map((_, k) => ru.values.map(v => cell(v[k])).sort().join("␞"));
        const setS = rs.columns.map((_, k) => rs.values.map(v => cell(v[k])).sort().join("␞"));
        const used = new Set(), mm = [];
        for (const s of setS) { const k = setU.findIndex((u, i) => !used.has(i) && u === s); if (k < 0) { mm.length = 0; break; } used.add(k); mm.push(k); }
        if (mm.length === setS.length && ru.columns.length > rs.columns.length) map = mm;
      }
    }
    if (map) {
      const extra = ru.columns.length - rs.columns.length;
      if (extra > 0) return {ok: true, ru, rs, nota: `A lógica está certa! ${extra === 1 ? "Só sobrou uma coluna" : "Sobraram " + extra + " colunas"}: o enunciado pedia apenas ${rs.columns.length === 1 ? "uma coluna" : rs.columns.length + " colunas"}. No trabalho, traga só o que foi pedido.`};
      return {ok: true, ru, rs, nota: "Certo! As colunas vieram numa ordem diferente da do enunciado, mas o resultado é o mesmo."};
    }
    if (ru.columns.length < rs.columns.length) return {ok: false, msg: `Está faltando coluna: seu resultado tem ${ru.columns.length}, o esperado tem ${rs.columns.length}. Releia quais colunas o enunciado pede.`, ru, rs};
  }
  if (nu.length === ns.length) {
    // diferença só de acento/maiúscula
    if (sameRows(nu.map(loose), ns.map(loose), ordered)) {
      const su = ordered ? nu : [...nu].sort(), ss = ordered ? ns : [...ns].sort();
      const i = su.findIndex((v, k) => v !== ss[k]);
      const esperado = ss[i].split("␟").find((v, k) => v !== su[i].split("␟")[k]);
      return {ok: false, msg: `Quase! A diferença é só de acento ou maiúscula/minúscula. O esperado é "${esperado}". Para o banco, "Olimpia" e "Olímpia" são textos diferentes.`, ru, rs};
    }
    if (ordered && sameRows(nu, ns, false)) return {ok: false, msg: "Os valores estão todos certos; falta só a ordem. Confira o ORDER BY (e o DESC, se o enunciado pede do maior para o menor).", ru, rs};
  }
  if (nu.length !== ns.length) return {ok: false, msg: ex.check ? "O banco não ficou como esperado. Confira os valores e o WHERE." : `Seu resultado tem ${nu.length} linha(s); o esperado tem ${ns.length}. Confira o filtro (WHERE), o JOIN ou o GROUP BY. Dica: clique em "Ver resultado esperado" para comparar.`, ru, rs};
  return {ok: false, msg: ex.check ? "O banco não ficou como esperado. Confira os valores digitados e o WHERE." : "A quantidade de linhas bate, mas alguns valores não. Confira as colunas e os cálculos. Dica: clique em \"Ver resultado esperado\" para comparar.", ru, rs};
}
function expected(ex) {
  const b = newDb();
  try { return ex.check ? (b.exec(ex.sol), lastResult(b, ex.check)) : lastResult(b, ex.sol); } finally { b.close(); }
}

/* ================= menu lateral ================= */
function renderSide(currentId) {
  let h = "";
  MODULOS.forEach(m => {
    h += `<div class="mod">${esc(m.nome)} ${nivelTag(m.nivel)}</div>`;
    AULAS.filter(a => a.modulo === m.id).forEach(a => {
      const i = AULAS.indexOf(a), st = aulaStatus(a);
      h += `<a href="#/aula/${a.id}" ${a.id === currentId ? 'aria-current="page"' : ""}><span class="dot ${st.done ? "done" : st.n ? "part" : ""}">${st.done ? "✓" : i + 1}</span><span>${esc(a.titulo)}</span></a>`;
    });
  });
  $("#side").innerHTML = h;
}
function dotFor(a) { const st = aulaStatus(a), i = AULAS.indexOf(a); return `<span class="dot ${st.done ? "done" : st.n ? "part" : ""}">${st.done ? "✓" : i + 1}</span>`; }

/* ================= páginas ================= */
function pageHome() {
  const n = doneCount(), pct = Math.round(100 * n / TOTAL_EX);
  const concluidas = AULAS.filter(a => aulaStatus(a).done).length;
  const last = AULAS.find(a => a.id === P.last);
  const next = last && !aulaStatus(last).done ? last : AULAS.find(a => !aulaStatus(a).done) || AULAS[0];
  const minRest = AULAS.filter(a => !aulaStatus(a).done).reduce((s, a) => s + a.min, 0);
  app.innerHTML = `<div class="page wide">
  <section class="hero">
    <div>
      <div class="eyebrow">Curso prático · SQL · MySQL · Power BI</div>
      <h1>Banco de dados do zero, no seu ritmo</h1>
      <p class="lead">${AULAS.length} aulas curtas baseadas no curso "Aplicação de Banco de Dados". Você lê, roda o SQL aqui mesmo no navegador e resolve exercícios que são corrigidos na hora. Não precisa instalar nada.</p>
      <div class="row" style="margin-top:18px">
        <a class="btn pri" href="#/aula/${next.id}">${n ? "Continuar: " + esc(next.titulo) : "Começar pela aula 1"} →</a>
        <a class="btn" href="#/laboratorio">Abrir o laboratório</a>
      </div>
    </div>
    <div class="hero-demo" aria-hidden="true">
      <pre><span class="hl-kw">SELECT</span> f.nome, <span class="hl-kw">SUM</span>(l.cabecas) <span class="hl-kw">AS</span> cabecas
<span class="hl-kw">FROM</span> lote l
<span class="hl-kw">JOIN</span> fornecedor f <span class="hl-kw">ON</span> f.id = l.id_fornecedor
<span class="hl-kw">GROUP BY</span> f.nome;</pre>
      <table><tr><th>nome</th><th>cabecas</th></tr><tr><td>Fazenda Boa Vista</td><td class="n">155</td></tr><tr><td>Fazenda Três Irmãos</td><td class="n">65</td></tr><tr><td>Fazenda Santa Rita</td><td class="n">60</td></tr><tr><td>…</td><td></td></tr></table>
    </div>
  </section>

  <section class="card">
    <div class="row" style="align-items:flex-end;gap:24px">
      <div class="progress-big" style="flex:1 1 280px">
        <h3>Seu progresso</h3>
        <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
        <span class="hint">${pct}% concluído. Fica salvo neste navegador.</span>
      </div>
      <div class="stats">
        <div><b>${n}/${TOTAL_EX}</b>exercícios</div>
        <div><b>${concluidas}/${AULAS.length}</b>aulas</div>
        <div><b>${Math.round(minRest / 60 * 10) / 10}h</b>restantes</div>
        <div><b>${P.simBest}%</b>melhor simulado</div>
      </div>
    </div>
  </section>

  <section class="card prose">
    <h3>Como estudar aqui</h3>
    <p>As aulas estão em ordem do mais fácil para o mais difícil. <b>Siga na sequência</b>: cada aula usa só o que veio antes. As etiquetas ${nivelTag("Básico")} ${nivelTag("Intermediário")} ${nivelTag("Avançado")} mostram o nível.</p>
    <ol>
      <li><b>Uma aula por dia</b>, de 20 a 40 minutos. Melhor pouco todo dia do que muito de uma vez.</li>
      <li><b>Leia e clique em "Experimentar"</b> em cada exemplo. Depois mude alguma coisa no exemplo e rode de novo, para ver o que acontece.</li>
      <li><b>Comece pelo Aquecimento</b>: o primeiro exercício de cada aula é bem fácil, para você ganhar confiança.</li>
      <li><b>Digite as respostas</b>, não copie. Errar faz parte; a mensagem de erro explica o que corrigir.</li>
      <li><b>Travou?</b> Use os botões nesta ordem: 1. Dica → 2. Resultado esperado → 3. Ver resposta.</li>
      <li>Os exercícios marcados como <b>Desafio</b> são opcionais. A aula conta como concluída sem eles.</li>
      <li>Trechos "Para saber mais" também são opcionais. Leia se tiver curiosidade.</li>
    </ol>
  </section>

  <section>
    <h2 style="margin-bottom:14px">As aulas</h2>
    <div class="mods">${MODULOS.map((m, k) => {
      const as = AULAS.filter(a => a.modulo === m.id);
      return `<div class="modcard"><span class="n">Módulo ${k + 1} ${nivelTag(m.nivel)}</span><h3>${esc(m.nome)}</h3><p>${esc(m.desc)}</p><ul>${as.map(a => `<li><a href="#/aula/${a.id}">${dotFor(a)}<span>${esc(a.titulo)}</span></a></li>`).join("")}</ul></div>`;
    }).join("")}</div>
  </section>

  <section class="card prose">
    <h3>Sobre as bases de treino</h3>
    <p>O laboratório tem duas bases. A de <b>compra de gado</b> (<code>fornecedor</code>, <code>lote</code>, <code>gta</code>, <code>faixa_peso</code>) foi criada para os exemplos; os dados são fictícios. A da <b>biblioteca</b> (<code>livro</code>, <code>autor</code>, <code>livro_autor</code>, <code>categoria</code>, <code>editora</code>, <code>exemplar</code>) é a base de prática do curso. Todas estão também em CSV na pasta <a href="dados/">dados/</a>, para você treinar no MySQL e no Power BI.</p>
    <p>O banco roda no seu navegador com SQLite. Ele entende quase todo o SQL do MySQL; as diferenças são avisadas nas aulas. Se você bagunçar os dados, use "Restaurar dados".</p>
  </section>

  <section class="card">
    <h3>Guardar e levar o progresso</h3>
    <p class="hint" style="margin:6px 0 12px">O progresso fica neste navegador. Para usar em outro computador ou celular, exporte e importe o arquivo.</p>
    <div class="row">
      <button class="btn" type="button" id="expBtn">Exportar progresso</button>
      <label class="btn" for="impFile">Importar progresso</label><input type="file" id="impFile" accept="application/json,.json" hidden>
      <span class="sp"></span>
      <button class="btn ghost" type="button" id="rstBtn">Zerar progresso</button>
    </div>
    <div id="rstConfirm" hidden class="row" style="margin-top:10px"><span class="msg bad" style="flex:1">Isso apaga todo o seu progresso neste navegador.</span><button class="btn" type="button" id="rstYes">Zerar mesmo</button><button class="btn ghost" type="button" id="rstNo">Cancelar</button></div>
  </section>
  </div>`;
  $("#expBtn").onclick = () => {
    const blob = new Blob([JSON.stringify(P, null, 2)], {type: "application/json"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "progresso-banco-de-dados.json";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  $("#impFile").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => { const p = JSON.parse(t); if (!p || typeof p.ex !== "object") throw new Error(); P = {ex: p.ex, last: p.last || null, simBest: p.simBest || 0, proj: p.proj || {}}; save(); toast("Progresso importado"); route(); })
      .catch(() => toast("Arquivo inválido"));
  };
  $("#rstBtn").onclick = () => { $("#rstConfirm").hidden = false; };
  $("#rstNo").onclick = () => { $("#rstConfirm").hidden = true; };
  $("#rstYes").onclick = () => { P = {ex: {}, last: null, simBest: 0, proj: {}}; save(); toast("Progresso zerado"); route(); };
  renderSide(null);
}

function pageAula(id) {
  const a = AULAS.find(x => x.id === id);
  if (!a) return pageNotFound();
  const i = AULAS.indexOf(a), mod = MODULOS.find(m => m.id === a.modulo), prev = AULAS[i - 1], next = AULAS[i + 1];
  P.last = a.id; save();
  const st = aulaStatus(a);
  app.innerHTML = `<div class="page">
    <article class="card prose">
      <header class="lesson-head">
        <div class="eyebrow">${esc(mod.nome)} · Aula ${i + 1} de ${AULAS.length} ${nivelTag(a.nivel)}</div>
        <h1>${esc(a.titulo)}</h1>
        <div class="lesson-meta"><span>📚 ${esc(a.encontros)}</span><span>⏱ ~${a.min} min</span><span id="exCount">${exCountText(st)}</span></div>
      </header>
      <div class="objs"><b>Ao final você vai saber</b><ul>${a.objetivos.map(o => `<li>${esc(o)}</li>`).join("")}</ul></div>
      ${a.html}
    </article>
    <aside class="resumo"><h3>Resumo</h3><ul>${a.resumo.map(r => `<li>${esc(r)}</li>`).join("")}</ul></aside>
    <section id="labHost"></section>
    <section class="exs" id="exs"></section>
    <nav class="pager" aria-label="Navegação entre aulas">
      ${prev ? `<a href="#/aula/${prev.id}"><small>← Anterior</small>${esc(prev.titulo)}</a>` : "<span></span>"}
      ${next ? `<a class="next" href="#/aula/${next.id}"><small>Próxima →</small>${esc(next.titulo)}</a>` : `<a class="next" href="#/simulado"><small>Terminou? →</small>Fazer o simulado</a>`}
    </nav>
  </div>`;
  enhanceCode(app);
  buildLab($("#labHost"), firstExample(a), {autorun: false});
  renderExercises(a);
  renderSide(a.id);
}
function firstExample(a) { const m = a.html.match(/<pre class="sql">([\s\S]*?)<\/pre>/); if (!m) return "SELECT * FROM fornecedor;"; const t = document.createElement("textarea"); t.innerHTML = m[1]; return t.value.replace(/^\n/, ""); }

function renderExercises(a) {
  const box = $("#exs");
  box.innerHTML = `<div class="exs-head"><h2>Exercícios</h2><span class="hint">Ctrl+Enter também verifica</span></div>`;
  a.ex.forEach((ex, j) => {
    const k = exKey(a.id, j), ok = !!P.ex[k];
    const c = document.createElement("div"); c.className = "exc" + (ok ? " done" : ""); c.id = "ex-" + j;
    if (ex.desafio) c.classList.add("desafio");
    const tag = ex.aquecimento ? '<span class="tag tag-warm">Aquecimento</span>' : ex.desafio ? '<span class="tag tag-hard">Desafio · opcional</span>' : "";
    c.innerHTML = `<div class="q"><span class="dot ${ok ? "done" : ""}">${ok ? "✓" : j + 1}</span><div>${tag}<p>${ex.q}</p></div></div>`;
    const fb = document.createElement("div"); fb.className = "result"; fb.setAttribute("aria-live", "polite");
    if (ex.quiz) {
      const name = "q-" + a.id + "-" + j;
      const opts = document.createElement("div"); opts.className = "opts"; opts.setAttribute("role", "radiogroup");
      opts.innerHTML = ex.opts.map((o, m) => `<label><input type="radio" name="${name}" id="${name}-${m}" value="${m}"><span>${esc(o)}</span></label>`).join("");
      const row = document.createElement("div"); row.className = "row";
      row.innerHTML = `<button class="btn pri sm" type="button">Responder</button>`;
      c.append(opts, row, fb);
      $("button", row).onclick = () => {
        const sel = $(`input[name="${name}"]:checked`, opts);
        $$("label", opts).forEach(l => l.classList.remove("right", "wrong"));
        if (!sel) { fb.innerHTML = '<div class="msg info">Escolha uma opção.</div>'; return; }
        const lab = sel.closest("label");
        if (+sel.value === ex.ans) { lab.classList.add("right"); fb.innerHTML = `<div class="msg ok">Isso mesmo! ${esc(ex.why || "")}</div>`; markDone(a, j, c); }
        else { lab.classList.add("wrong"); fb.innerHTML = '<div class="msg bad">Não é essa. Releia a aula e tente de novo.</div>'; }
      };
    } else {
      const host = document.createElement("div");
      const row = document.createElement("div"); row.className = "row";
      row.innerHTML = `<button class="btn pri sm" type="button" data-k="check">Verificar</button><button class="btn sm" type="button" data-k="hint">1. Dica</button><button class="btn sm" type="button" data-k="esperado">2. Resultado esperado</button><button class="btn sm ghost" type="button" data-k="sol">3. Ver resposta</button>`;
      c.append(host, row, fb);
      const ed = makeEditor(host, "", () => check(), true);
      const check = () => {
        whenEngine(() => {
          if (engineErr) { fb.innerHTML = `<div class="msg bad">${esc(engineErr)}</div>`; return; }
          const sql = ed.get().trim();
          if (!sql) { fb.innerHTML = '<div class="msg info">Escreva seu SQL no editor acima.</div>'; return; }
          const g = grade(ex, sql);
          const show = !ex.check && g.ru !== undefined ? tableHtml(g.ru) : "";
          if (g.ok) { fb.innerHTML = `<div class="msg ok">${g.nota ? "✓ " + esc(g.nota) : "Certo! ✓"}</div>` + show; markDone(a, j, c); }
          else fb.innerHTML = `<div class="msg bad">${esc(g.msg)}</div>` + show;
        });
        if (!SQL && !engineErr) fb.innerHTML = '<div class="msg info">Aguardando o banco carregar…</div>';
      };
      row.addEventListener("click", e => {
        const b = e.target.closest("button[data-k]"); if (!b) return;
        if (b.dataset.k === "check") check();
        if (b.dataset.k === "hint") fb.innerHTML = `<p class="hint">💡 ${esc(ex.hint)}</p>`;
        if (b.dataset.k === "esperado") whenEngine(() => {
          if (engineErr) { fb.innerHTML = `<div class="msg bad">${esc(engineErr)}</div>`; return; }
          const r = expected(ex);
          fb.innerHTML = `<p class="hint">${ex.check ? "Depois do seu comando, esta consulta de conferência deve mostrar:" : "Sua consulta deve devolver exatamente isto (os nomes das colunas podem ser diferentes):"}</p>` + tableHtml(r);
        });
        if (b.dataset.k === "sol") {
          fb.innerHTML = `<div class="code"><pre></pre><div class="bar"><button class="btn sm ghost" type="button" data-c>Copiar</button><button class="btn sm" type="button" data-t>Testar no laboratório</button></div></div><p class="hint">Tente digitar você mesmo e clicar em Verificar. Digitar fixa muito mais do que copiar.</p>`;
          const pre = $("pre", fb); pre.textContent = ex.sol; highlight(pre);
          $("[data-c]", fb).onclick = () => copy(ex.sol);
          $("[data-t]", fb).onclick = () => sendToLab(ex.sol);
        }
      });
    }
    box.appendChild(c);
  });
}
function markDone(a, j, card) {
  const k = exKey(a.id, j);
  const first = !P.ex[k];
  P.ex[k] = 1; save();
  card.classList.add("done"); const d = $(".dot", card); d.classList.add("done"); d.textContent = "✓";
  const st = aulaStatus(a); const ec = $("#exCount"); if (ec) ec.textContent = exCountText(st);
  renderSide(a.id);
  if (first && st.done) toast("Aula concluída! 🎉");
}

function pageLab() {
  app.innerHTML = `<div class="page wide">
    <header><div class="eyebrow">Prática livre</div><h1>Laboratório</h1><p class="lead">Um banco de verdade rodando no seu navegador. Teste qualquer comando. Clique numa tabela no mapa abaixo para ver o conteúdo.</p></header>
    <section id="labHost"></section>
    <section class="card"><h3 style="margin-bottom:12px">Mapa das tabelas</h3><div class="schema-grid" id="schemaGrid"><p class="hint">Carregando…</p></div></section>
    <section class="card prose"><h3>Funções extras disponíveis</h3><p>Além do SQL do SQLite, este laboratório entende estas funções do MySQL/SQL Server: <code>CHAR_LENGTH</code>, <code>CONCAT</code>, <code>NOW</code>, <code>CURDATE</code>, <code>YEAR</code>, <code>MONTH</code>, <code>DAY</code>, <code>DATEDIFF</code>, <code>IFNULL</code>, <code>GETDATE</code> e <code>LEN</code>. Não funcionam aqui: <code>AUTO_INCREMENT</code> (use <code>INTEGER PRIMARY KEY</code>), <code>LEFT()</code> (use <code>SUBSTR</code>), <code>TOP</code> (use <code>LIMIT</code>) e os comandos de usuário (<code>CREATE USER</code>, <code>GRANT</code>).</p></section>
  </div>`;
  const init = pendingLab || "SELECT * FROM lote;"; pendingLab = null;
  buildLab($("#labHost"), init, {title: "Editor", onSchema: renderSchemaGrid});
  renderSide(null);
}
function renderSchemaGrid() {
  const g = $("#schemaGrid"); if (!g || !labDb) return;
  const r = labDb.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY rowid");
  const names = r.length ? r[0].values : [];
  g.innerHTML = names.map(([n, t]) => {
    const cols = labDb.exec(`SELECT name, type, pk FROM pragma_table_info('${n.replace(/'/g, "''")}')`);
    const fks = labDb.exec(`SELECT "from" FROM pragma_foreign_key_list('${n.replace(/'/g, "''")}')`);
    const fkSet = new Set(fks.length ? fks[0].values.map(v => v[0]) : []);
    const cnt = labDb.exec(`SELECT COUNT(*) FROM "${n.replace(/"/g, '""')}"`)[0].values[0][0];
    const list = cols.length ? cols[0].values.map(([c, ty, pk]) => `<i class="${pk ? "pk" : ""} ${fkSet.has(c) ? "fk" : ""}">${esc(c)} <span style="color:var(--dim)">${esc((ty || "").toLowerCase())}</span></i>`).join("") : "";
    return `<button type="button" class="ent" data-t="${esc(n)}"><b>${esc(n)}${t === "view" ? " (view)" : ""}</b>${list}<small>${cnt} linha${cnt === 1 ? "" : "s"}</small></button>`;
  }).join("");
  $$(".ent", g).forEach(b => b.onclick = () => sendToLab(`SELECT * FROM ${b.dataset.t};`));
}

const COLINHA = [
 ["Consultar", "SELECT coluna1, coluna2\nFROM tabela\nWHERE condicao\nORDER BY coluna1 DESC\nLIMIT 10;", "SELECT nome, cidade FROM fornecedor WHERE uf = 'SP' ORDER BY nome LIMIT 3;"],
 ["Filtros", "WHERE a = 1 AND (b = 2 OR c = 3)\nWHERE uf IN ('SP', 'MG')\nWHERE preco BETWEEN 10 AND 20\nWHERE nome LIKE 'Faz%'\nWHERE cidade IS NULL", "SELECT * FROM lote WHERE categoria IN ('Vaca','Novilha') AND cabecas BETWEEN 20 AND 30;"],
 ["Resumir", "SELECT coluna, COUNT(*), SUM(x), AVG(x)\nFROM tabela\nGROUP BY coluna\nHAVING COUNT(*) > 1;", "SELECT categoria, COUNT(*) AS lotes, SUM(cabecas) AS cabecas FROM lote GROUP BY categoria;"],
 ["INNER JOIN", "SELECT a.col, b.col\nFROM tabela_a a\nJOIN tabela_b b ON b.id = a.id_b;", "SELECT l.id, f.nome FROM lote l JOIN fornecedor f ON f.id = l.id_fornecedor;"],
 ["LEFT JOIN (o que falta)", "SELECT a.*\nFROM tabela_a a\nLEFT JOIN tabela_b b ON b.id_a = a.id\nWHERE b.id IS NULL;", "SELECT l.id FROM lote l LEFT JOIN gta g ON g.id_lote = l.id WHERE g.id IS NULL;"],
 ["Subconsulta", "SELECT *\nFROM tabela\nWHERE x > (SELECT AVG(x) FROM tabela);", "SELECT id, preco_arroba FROM lote WHERE preco_arroba > (SELECT AVG(preco_arroba) FROM lote);"],
 ["Criar tabela", "CREATE TABLE nome (\n  id INT PRIMARY KEY,\n  texto VARCHAR(100) NOT NULL,\n  valor DECIMAL(10,2),\n  data DATE,\n  id_outra INT,\n  FOREIGN KEY (id_outra) REFERENCES outra(id)\n);", null],
 ["Alterar e apagar tabela", "ALTER TABLE t ADD COLUMN c VARCHAR(50);\nALTER TABLE t DROP COLUMN c;\nDROP TABLE t;", null],
 ["Inserir", "INSERT INTO t (col1, col2)\nVALUES ('texto', 10),\n       ('outro', 20);", null],
 ["Atualizar e apagar linhas", "UPDATE t SET col = valor WHERE id = 1;\nDELETE FROM t WHERE id = 1;\n-- nunca sem WHERE!", null],
 ["Funções de texto", "UPPER(t)  LOWER(t)  CHAR_LENGTH(t)\nSUBSTR(t, inicio, qtd)  REPLACE(t, de, para)\nTRIM(t)  CONCAT(a, b)", "SELECT UPPER(nome), CHAR_LENGTH(nome), CONCAT(cidade, '-', uf) FROM fornecedor;"],
 ["Números e datas", "ROUND(x, 2)  COALESCE(x, 0)\nNOW()  CURDATE()  YEAR(d)  MONTH(d)\nDATEDIFF(d1, d2)", "SELECT id, YEAR(data_compra) AS ano, MONTH(data_compra) AS mes, ROUND(preco_arroba * 1.1, 2) AS com_10 FROM lote;"],
 ["View", "CREATE VIEW nome AS\nSELECT ...;\n\nSELECT * FROM nome;", null],
 ["Permissões (MySQL)", "CREATE USER 'u'@'localhost' IDENTIFIED BY 'senha';\nGRANT SELECT ON banco.* TO 'u'@'localhost';\nREVOKE SELECT ON banco.* FROM 'u'@'localhost';", null],
 ["MySQL x SQL Server", "-- MySQL            -- SQL Server\nLIMIT 5             TOP 5\nAUTO_INCREMENT      IDENTITY(1,1)\nNOW()               GETDATE()\nCHAR_LENGTH()       LEN()", null],
 ["DAX básico (Power BI)", "Total = SUM(lote[cabecas])\nQtd = COUNTROWS(lote)\nMédia = AVERAGE(lote[preco_arroba])\nSó Boi = CALCULATE([Total], lote[categoria] = \"Boi\")", null]
];
function pageColinha() {
  app.innerHTML = `<div class="page wide">
    <header><div class="eyebrow">Consulta rápida</div><h1>Colinha de SQL</h1><p class="lead">Os comandos do curso num lugar só. Copie o modelo ou clique em Experimentar para rodar um exemplo.</p></header>
    <div class="cheat">${COLINHA.map(([t, model, ex]) => `<div class="card"><h3>${esc(t)}</h3><pre class="nocopy">${esc(model)}</pre>${ex ? `<pre class="sql">${esc(ex)}</pre>` : ""}</div>`).join("")}</div>
    <section class="card prose"><h3>Ordem das partes do SELECT</h3><p><code>SELECT</code> → <code>FROM</code> → <code>JOIN</code> → <code>WHERE</code> → <code>GROUP BY</code> → <code>HAVING</code> → <code>ORDER BY</code> → <code>LIMIT</code></p></section>
  </div>`;
  enhanceCode(app);
  renderSide(null);
}

function pageGlossario() {
  const G = window.GLOSSARIO.slice().sort((a, b) => a[0].localeCompare(b[0], "pt"));
  app.innerHTML = `<div class="page wide">
    <header><div class="eyebrow">Termos</div><h1>Glossário</h1><p class="lead">${G.length} termos explicados em uma frase, com link para a aula.</p></header>
    <input class="search" id="gq" type="search" placeholder="Buscar termo… (ex.: chave, join, power)" aria-label="Buscar no glossário">
    <dl class="gloss" id="gl"></dl>
  </div>`;
  const draw = q => {
    const nq = q.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
    const list = G.filter(g => !nq || (g[0] + " " + g[1]).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().includes(nq));
    $("#gl").innerHTML = list.length ? list.map(([t, d, l]) => { const a = AULAS.find(x => x.id === l); return `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd>${a ? `<a href="#/aula/${a.id}">Aula: ${esc(a.titulo)} →</a>` : ""}</div>`; }).join("") : '<p class="hint">Nada encontrado.</p>';
  };
  $("#gq").addEventListener("input", e => draw(e.target.value)); draw("");
  renderSide(null);
}

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pageSimulado() {
  const pool = [];
  AULAS.forEach(a => a.ex.forEach(e => { if (e.quiz) pool.push({...e, aula: a}); }));
  window.SIMULADO_EXTRA.forEach(e => pool.push({...e}));
  const qs = shuffle(pool).slice(0, 15);
  app.innerHTML = `<div class="page">
    <header><div class="eyebrow">Revisão</div><h1>Simulado</h1><p class="lead">15 perguntas sorteadas de todo o conteúdo. Responda tudo e clique em Corrigir. Seu melhor resultado: <b>${P.simBest}%</b>.</p></header>
    <form id="sim" class="exs">${qs.map((q, i) => `<fieldset class="exc" style="margin:0"><legend class="sr" style="position:absolute;left:-9999px">Pergunta ${i + 1}</legend>
      <div class="q"><span class="dot">${i + 1}</span><p>${q.q}</p></div>
      <div class="opts">${q.opts.map((o, m) => `<label><input type="radio" name="s${i}" id="s${i}-${m}" value="${m}"><span>${esc(o)}</span></label>`).join("")}</div>
      <div class="result" id="sr${i}"></div></fieldset>`).join("")}
      <div class="row"><button class="btn pri" type="submit">Corrigir</button><button class="btn" type="button" id="simNew">Sortear outras perguntas</button></div>
      <div id="simRes" aria-live="polite"></div>
    </form>
  </div>`;
  $("#simNew").onclick = () => { pageSimulado(); window.scrollTo(0, 0); };
  $("#sim").addEventListener("submit", e => {
    e.preventDefault();
    let ok = 0;
    qs.forEach((q, i) => {
      const sel = $(`input[name="s${i}"]:checked`), out = $("#sr" + i);
      $$(`input[name="s${i}"]`).forEach(inp => inp.closest("label").classList.remove("right", "wrong"));
      $(`#s${i}-${q.ans}`).closest("label").classList.add("right");
      if (sel && +sel.value === q.ans) { ok++; out.innerHTML = ""; }
      else { if (sel) sel.closest("label").classList.add("wrong"); out.innerHTML = `<p class="hint">${esc(q.why || "")}${q.aula ? ` <a href="#/aula/${q.aula.id}">Rever: ${esc(q.aula.titulo)}</a>` : ""}</p>`; }
    });
    const pct = Math.round(100 * ok / qs.length);
    if (pct > P.simBest) { P.simBest = pct; save(); }
    $("#simRes").innerHTML = `<div class="card" style="margin-top:8px"><div class="score">${ok}/${qs.length} · ${pct}%</div><p class="hint">${pct >= 80 ? "Excelente! Você domina o conteúdo." : pct >= 60 ? "Bom! Revise as aulas indicadas nas questões erradas." : "Vale rever as aulas indicadas nas questões erradas e tentar de novo."}</p></div>`;
    $("#simRes").scrollIntoView({block: "center"});
  });
  renderSide(null);
}

const PASSOS = [
 ["Escolher o tema", "Algo que você conhece. Ex.: controle de compras de gado, pesagens e GTAs; ou estoque de insumos da fazenda."],
 ["Escrever as regras de negócio", "Liste de 5 a 10 requisitos (R01, R02…). O que precisa ser guardado? Quem se relaciona com quem?"],
 ["Desenhar o MER no brModelo", "Modelo conceitual → lógico. Confira as cardinalidades e onde ficam as chaves estrangeiras."],
 ["Criar o script SQL", "CREATE TABLE de todas as tabelas + INSERT com pelo menos 10 linhas na tabela principal. Teste no MySQL."],
 ["Escrever 5 consultas", "Com WHERE, GROUP BY, JOIN e LEFT JOIN. Cada consulta responde a uma pergunta do negócio."],
 ["Subir no GitHub", "Repositório com o script, a imagem do MER e um README explicando o projeto."],
 ["Montar o dashboard", "Importe as tabelas (ou CSVs) no Power BI, limpe no Power Query, crie medidas e 4 a 6 visuais."],
 ["Escrever as conclusões", "O que o painel mostrou? Que decisão ele ajuda a tomar?"]
];
const MODELO = `-- Projeto: Controle de compras de gado
-- Autor: seu nome
-- Banco: MySQL

CREATE DATABASE IF NOT EXISTS projeto_gado;
USE projeto_gado;

CREATE TABLE fornecedor (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  cidade VARCHAR(60),
  uf CHAR(2)
);

CREATE TABLE lote (
  id INT PRIMARY KEY AUTO_INCREMENT,
  id_fornecedor INT NOT NULL,
  data_compra DATE NOT NULL,
  categoria VARCHAR(20),
  cabecas INT,
  peso_medio_kg DECIMAL(6,1),
  preco_arroba DECIMAL(7,2),
  FOREIGN KEY (id_fornecedor) REFERENCES fornecedor(id)
);

CREATE TABLE gta (
  id INT PRIMARY KEY AUTO_INCREMENT,
  id_lote INT NOT NULL,
  numero VARCHAR(20),
  emissao DATE,
  FOREIGN KEY (id_lote) REFERENCES lote(id)
);

-- INSERTs ...
-- Consultas que respondem às perguntas do negócio ...`;
function pageProjeto() {
  app.innerHTML = `<div class="page">
    <header><div class="eyebrow">Encontro 30</div><h1>Projeto final</h1><p class="lead">O projeto do curso mostra, na prática, tudo que você aprendeu: modelagem, SQL e Power BI. Siga o roteiro e marque cada etapa.</p></header>
    <section class="exs">${PASSOS.map(([t, d], i) => `<label class="exc" style="flex-direction:row;align-items:flex-start;cursor:pointer"><input type="checkbox" data-p="${i}" ${P.proj[i] ? "checked" : ""} style="margin-top:6px;accent-color:var(--accent);width:18px;height:18px"><span><b>${i + 1}. ${esc(t)}</b><br><span class="hint">${esc(d)}</span></span></label>`).join("")}</section>
    <section class="card prose"><h3>Modelo de script para começar</h3><p>Um ponto de partida para o MySQL (por isso usa AUTO_INCREMENT). Copie e adapte.</p><pre class="nocopy">${esc(MODELO)}</pre></section>
    <section class="card prose"><h3>Perguntas que um bom painel de compras responde</h3><ul>
      <li>Quantas cabeças compramos por mês? Está crescendo?</li><li>Quais fornecedores mais vendem? E qual paga melhor a arroba?</li>
      <li>Qual o peso médio por categoria? Algum lote fora do padrão?</li><li>Tem lote sem GTA? (LEFT JOIN + IS NULL!)</li><li>Quanto gastamos por UF de origem?</li></ul></section>
    <section class="card prose"><h3>Outros temas que funcionam bem</h3><ul><li>Biblioteca (use a base do curso)</li><li>Padaria: produtos, vendas, fornecedores</li><li>Locadora: veículos, clientes, locações</li><li>Agenda: contatos, grupos, chamadas</li><li>Escola: alunos, turmas, notas</li></ul></section>
  </div>`;
  enhanceCode(app);
  $$("input[data-p]").forEach(c => c.onchange = () => { P.proj[c.dataset.p] = c.checked ? 1 : 0; save(); });
  renderSide(null);
}
function pageNotFound() {
  app.innerHTML = `<div class="page"><h1>Página não encontrada</h1><p><a href="#/">Voltar ao início</a></p></div>`;
  renderSide(null);
}

/* ================= roteador ================= */
function route() {
  const h = location.hash.replace(/^#\/?/, "");
  const [p, arg] = h.split("/");
  document.body.classList.remove("menu-open"); $("#menuBtn").setAttribute("aria-expanded", "false");
  $$(".top nav a").forEach(a => a.removeAttribute("aria-current"));
  const navA = $(`.top nav a[href="#/${p}"]`); if (navA) navA.setAttribute("aria-current", "page");
  activeLab = null;
  if (!p) pageHome();
  else if (p === "aula") pageAula(arg);
  else if (p === "laboratorio") pageLab();
  else if (p === "colinha") pageColinha();
  else if (p === "glossario") pageGlossario();
  else if (p === "simulado") pageSimulado();
  else if (p === "projeto") pageProjeto();
  else pageNotFound();
  const titles = {aula: (AULAS.find(a => a.id === arg) || {}).titulo, laboratorio: "Laboratório", colinha: "Colinha", glossario: "Glossário", simulado: "Simulado", projeto: "Projeto final"};
  document.title = (titles[p] ? titles[p] + " · " : "") + "Banco de Dados do Zero";
  window.scrollTo(0, 0);
  app.focus({preventScroll: true});
}
window.addEventListener("hashchange", route);
$("#menuBtn").onclick = () => { const o = document.body.classList.toggle("menu-open"); $("#menuBtn").setAttribute("aria-expanded", String(o)); };
document.addEventListener("click", e => { if (document.body.classList.contains("menu-open") && !e.target.closest(".side") && !e.target.closest("#menuBtn")) { document.body.classList.remove("menu-open"); $("#menuBtn").setAttribute("aria-expanded", "false"); } });
$("#themeBtn").onclick = () => {
  const root = document.documentElement;
  const cur = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const nxt = cur === "dark" ? "light" : "dark";
  root.dataset.theme = nxt; try { localStorage.setItem("bdz-theme", nxt); } catch (e) {}
};
route();
})();
