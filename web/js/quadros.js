// Quadros do escritório: Recebíveis (Financeiro) e Editais (Buscador → Licitante → você).
// Módulo independente: cria os próprios botões na barra de baixo, as janelas e os atalhos (R e E).
// Só lê da API (/api/quadros/resumo, /api/recebiveis, /api/editais); quem escreve são os agentes.
import { lang } from './i18n.js';

const STR = {
  pt: {
    receb: 'Recebíveis', receb_title: 'Recebíveis', receb_sub: 'Notas da BPG Sistemas e da Consultec nos portais da transparência',
    receb_btn_title: 'Recebíveis (R)', editais: 'Editais', editais_title: 'Editais', editais_btn_title: 'Editais (E)',
    editais_sub: 'Buscador (PNCP) → Licitante → você', close: 'Fechar (Esc)', updated: 'atualizado {h}', loading: 'Carregando…',
    planilha: 'Planilha', k_aberto: 'A receber', k_vencido: 'Vencido', k_pagas: 'Pagas em 30 dias', k_div: 'Divergências',
    k_manual: 'Conferência manual', notas: '{n} notas', nota: '1 nota', all: 'Todas', so_vencidas: 'Só vencidas',
    busca: 'Cliente ou NF', t_clientes: 'Clientes', t_div: 'Divergências', t_pag: 'Pagamentos recentes',
    c_nf: 'NF', c_emissao: 'Emissão', c_venc: 'Vencimento', c_valor: 'Valor', c_sit: 'Situação', c_emp: 'Empenho', c_liq: 'Liquidação',
    c_pag: 'Pago em', c_atraso: 'Atraso', dias: '{n} d', maior_atraso: 'maior atraso {n} dias', vencido_de: 'vencido {v}',
    nada: 'Nada aqui.', sem_div: 'Nenhuma divergência entre o controle interno e os portais.', sem_pag: 'Nenhum pagamento nos últimos 30 dias.',
    indisponivel: 'Ainda não há dados: {e}', erro: 'Não consegui ler: {e}', demo: 'dados de demonstração',
    col_triagem: 'Triagem do Buscador', col_licitante: 'Com o Licitante', col_pronto: 'Relatório pronto', col_desc: 'Descartados',
    col_triagem_sub: 'Achados no PNCP hoje', col_licitante_sub: 'Na fila ou em análise', col_pronto_sub: 'Para você decidir',
    col_desc_sub: 'Últimos 30 dias', ver_desc: 'Mostrar descartados', esconder_desc: 'Esconder descartados',
    abre_em: 'propostas até {d}', em_dias: 'em {n} dias', hoje: 'hoje', encerrado: 'encerrado', relatorio: 'Relatório', matriz: 'Matriz',
    pncp: 'PNCP', plataforma: 'Plataforma', docs: 'Documentos ({n})', poc: 'POC', valor_ni: 'valor não informado',
    rec: { participar: 'Participar', participar_com_ressalvas: 'Participar com ressalvas', nao_participar: 'Não participar' },
    atende: 'atende {p}%', ultima_busca: 'Última busca {h}: {n} novos', vazio_col: '—', analisando: 'analisando',
  },
  en: {
    receb: 'Receivables', receb_title: 'Receivables', receb_sub: 'BPG Sistemas and Consultec invoices on the transparency portals',
    receb_btn_title: 'Receivables (R)', editais: 'Tenders', editais_title: 'Tenders', editais_btn_title: 'Tenders (E)',
    editais_sub: 'Finder (PNCP) → Bidder → you', close: 'Close (Esc)', updated: 'updated {h}', loading: 'Loading…',
    planilha: 'Spreadsheet', k_aberto: 'Receivable', k_vencido: 'Overdue', k_pagas: 'Paid in 30 days', k_div: 'Mismatches',
    k_manual: 'Manual checks', notas: '{n} invoices', nota: '1 invoice', all: 'All', so_vencidas: 'Overdue only',
    busca: 'Client or invoice', t_clientes: 'Clients', t_div: 'Mismatches', t_pag: 'Recent payments',
    c_nf: 'Inv.', c_emissao: 'Issued', c_venc: 'Due', c_valor: 'Amount', c_sit: 'Status', c_emp: 'Commitment', c_liq: 'Settlement',
    c_pag: 'Paid on', c_atraso: 'Late', dias: '{n} d', maior_atraso: 'longest delay {n} days', vencido_de: 'overdue {v}',
    nada: 'Nothing here.', sem_div: 'No mismatch between the internal control and the portals.', sem_pag: 'No payment in the last 30 days.',
    indisponivel: 'No data yet: {e}', erro: 'Could not read: {e}', demo: 'demo data',
    col_triagem: 'Finder triage', col_licitante: 'With the Bidder', col_pronto: 'Report ready', col_desc: 'Discarded',
    col_triagem_sub: 'Found on PNCP today', col_licitante_sub: 'Queued or being analysed', col_pronto_sub: 'For you to decide',
    col_desc_sub: 'Last 30 days', ver_desc: 'Show discarded', esconder_desc: 'Hide discarded',
    abre_em: 'bids until {d}', em_dias: 'in {n} days', hoje: 'today', encerrado: 'closed', relatorio: 'Report', matriz: 'Matrix',
    pncp: 'PNCP', plataforma: 'Platform', docs: 'Documents ({n})', poc: 'PoC', valor_ni: 'value not disclosed',
    rec: { participar: 'Bid', participar_com_ressalvas: 'Bid with caveats', nao_participar: 'Do not bid' },
    atende: 'meets {p}%', ultima_busca: 'Last search {h}: {n} new', vazio_col: '—', analisando: 'analysing',
  },
};

const $ = (id) => document.getElementById(id);
const tr = (k, vars = {}) => {
  const d = STR[lang] || STR.pt;
  let s = k.split('.').reduce((o, p) => (o ? o[p] : undefined), d) ?? k.split('.').reduce((o, p) => (o ? o[p] : undefined), STR.pt) ?? k;
  for (const [a, b] of Object.entries(vars)) s = s.replaceAll(`{${a}}`, b);
  return s;
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (v) => (v === null || v === undefined || v === '' ? '—' : new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 }).format(Number(v)));
const brl0 = (v) => (v === null || v === undefined ? '—' : new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(Number(v)));
const dataBr = (s) => { if (!s) return '—'; const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); if (!m) return esc(s); return lang === 'en' ? `${m[2]}/${m[3]}/${m[1]}${m[4] ? ` ${m[4]}:${m[5]}` : ''}` : `${m[3]}/${m[2]}/${m[1]}${m[4] ? ` ${m[4]}:${m[5]}` : ''}`; };
const hora = (s) => { const d = s ? new Date(s) : null; return d && !isNaN(d) ? d.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'; };
const seguro = (u) => (typeof u === 'string' && /^https:\/\//i.test(u) ? u : '');
const COR = { paga: 'ok', liquidada: 'liq', empenhada: 'emp', sem_empenho: 'sem', manual_pendente: 'man', erro_portal: 'man', portal_desatualizado: 'old', nao_lido: 'man' };

let resumo = null;
let dadosR = null;
let dadosE = null;
let abaR = 'clientes';
let filtroSit = '';
let filtroEmp = '';
let soVencidas = false;
let busca = '';
let mostrarDesc = false;
const abertos = new Set();
let timer = null;

const ICONE_R = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9.5h17M7.5 14.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ICONE_E = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3.5V8h4M9 12.5h6M9 16h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

function montar() {
  if ($('qd-btn-receb')) return;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'quadros.css';
  document.head.appendChild(css);
  const barra = $('bottom');
  const antes = $('btn-uso') || null;
  const b1 = document.createElement('button');
  b1.id = 'qd-btn-receb';
  b1.className = 'cv-open qd-open hidden';
  b1.innerHTML = `${ICONE_R}<span class="qd-l"></span><span class="qd-badge red hidden"></span>`;
  b1.onclick = () => abrir('receb');
  const b2 = document.createElement('button');
  b2.id = 'qd-btn-editais';
  b2.className = 'cv-open qd-open hidden';
  b2.innerHTML = `${ICONE_E}<span class="qd-l"></span><span class="qd-badge hidden"></span>`;
  b2.onclick = () => abrir('editais');
  if (barra) { barra.insertBefore(b1, antes); barra.insertBefore(b2, antes); }
  for (const [id, titulo, sub] of [['qd-receb', 'receb_title', 'receb_sub'], ['qd-editais', 'editais_title', 'editais_sub']]) {
    const w = document.createElement('div');
    w.id = id;
    w.className = 'qd hidden';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    w.innerHTML = `<div class="qd-win"><header class="qd-head"><div class="qd-titles"><b data-qd="${titulo}"></b><small data-qd="${sub}"></small></div>
      <span class="qd-stamp"></span><span class="qd-acoes"></span><button class="cv-icon qd-close" data-qd-title="close">×</button></header>
      <div class="qd-scroll"><div class="qd-body"></div></div></div>`;
    w.addEventListener('click', (e) => { if (e.target === w) fechar(); });
    w.querySelector('.qd-close').onclick = fechar;
    document.body.appendChild(w);
  }
  textos();
  const lb = $('btn-lang');
  if (lb) lb.addEventListener('click', () => setTimeout(() => { textos(); render(); }, 0));
  window.addEventListener('keydown', tecla, true);
}

function textos() {
  document.querySelectorAll('[data-qd]').forEach((el) => { el.textContent = tr(el.dataset.qd); });
  document.querySelectorAll('[data-qd-title]').forEach((el) => { el.title = tr(el.dataset.qdTitle); });
  const b1 = $('qd-btn-receb');
  const b2 = $('qd-btn-editais');
  if (b1) { b1.querySelector('.qd-l').textContent = tr('receb'); b1.title = tr('receb_btn_title'); }
  if (b2) { b2.querySelector('.qd-l').textContent = tr('editais'); b2.title = tr('editais_btn_title'); }
}

function aberto() { return ['qd-receb', 'qd-editais'].find((id) => $(id) && !$(id).classList.contains('hidden')) || ''; }

function abrir(qual) {
  fechar();
  $(qual === 'receb' ? 'qd-receb' : 'qd-editais').classList.remove('hidden');
  carregar(qual);
  clearInterval(timer);
  timer = setInterval(() => carregar(qual), 15000);
}

function fechar() {
  ['qd-receb', 'qd-editais'].forEach((id) => $(id) && $(id).classList.add('hidden'));
  clearInterval(timer);
  timer = null;
}

function tecla(e) {
  const tag = e.target && e.target.tagName;
  const jan = aberto();
  if (jan) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fechar(); return; }
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    e.stopImmediatePropagation();  // com a janela aberta, as teclas não mexem no escritório
    return;
  }
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (document.querySelector('.cv:not(.hidden), .uso:not(.hidden), .ap:not(.hidden), .cd:not(.hidden)')) return;
  if ((e.key === 'r' || e.key === 'R') && resumo && resumo.recebiveis.disponivel) { e.preventDefault(); e.stopImmediatePropagation(); abrir('receb'); }
  if ((e.key === 'e' || e.key === 'E') && resumo && resumo.editais.disponivel) { e.preventDefault(); e.stopImmediatePropagation(); abrir('editais'); }
}

async function pegar(url) {
  const r = await fetch(url, { cache: 'no-store' });
  return r.json();
}

async function atualizarResumo() {
  try {
    resumo = await pegar('/api/quadros/resumo');
  } catch { return; }
  const b1 = $('qd-btn-receb');
  const b2 = $('qd-btn-editais');
  if (!b1 || !b2) return;
  b1.classList.toggle('hidden', !resumo.recebiveis.disponivel);
  b2.classList.toggle('hidden', !resumo.editais.disponivel);
  const v = resumo.recebiveis.vencidas || 0;
  const bd1 = b1.querySelector('.qd-badge');
  bd1.textContent = v;
  bd1.classList.toggle('hidden', !v);
  bd1.title = tr('vencido_de', { v: brl0(resumo.recebiveis.valor_vencido) });
  const n = (resumo.editais.triagem || 0) + (resumo.editais.fila || 0) + (resumo.editais.relatorios_7d || 0);
  const bd2 = b2.querySelector('.qd-badge');
  bd2.textContent = n;
  bd2.classList.toggle('hidden', !n);
}

async function carregar(qual) {
  const jan = $(qual === 'receb' ? 'qd-receb' : 'qd-editais');
  const corpo = jan.querySelector('.qd-body');
  if (!(qual === 'receb' ? dadosR : dadosE)) corpo.innerHTML = `<div class="qd-msg">${esc(tr('loading'))}</div>`;
  try {
    const d = await pegar(qual === 'receb' ? '/api/recebiveis' : '/api/editais');
    if (qual === 'receb') dadosR = d; else dadosE = d;
  } catch (err) {
    corpo.innerHTML = `<div class="qd-msg">${esc(tr('erro', { e: err.message || err }))}</div>`;
    return;
  }
  render();
}

function render() {
  const jan = aberto();
  if (jan === 'qd-receb') renderR();
  if (jan === 'qd-editais') renderE();
}

// ---------------------------------------------------------------- Recebíveis
function renderR() {
  const jan = $('qd-receb');
  const corpo = jan.querySelector('.qd-body');
  const d = dadosR;
  if (!d) return;
  if (!d.ok) { corpo.innerHTML = `<div class="qd-msg">${esc(tr('indisponivel', { e: d.erro || '' }))}</div>`; return; }
  jan.querySelector('.qd-stamp').textContent = tr('updated', { h: hora(d.atualizado_em) }) + (d.demo ? ` · ${tr('demo')}` : '');
  jan.querySelector('.qd-acoes').innerHTML = d.planilha ? `<a class="qd-btn" href="/api/recebiveis/planilha" download>${esc(tr('planilha'))}</a>` : '';
  const t = d.totais || {};
  const kpis = [
    ['k_aberto', brl(t.aberto), t.qtd_abertas, ''], ['k_vencido', brl(t.vencido), t.qtd_vencidas, 'red'],
    ['k_pagas', brl(t.pagas_30d), t.qtd_pagas_30d, 'green'], ['k_div', String(t.divergencias || 0), null, t.divergencias ? 'amber' : ''],
  ];
  const sits = d.por_situacao || [];
  const totalSit = sits.reduce((a, s) => a + (s.qtd || 0), 0) || 1;
  const barra = sits.map((s) => `<button class="qd-seg s-${COR[s.situacao] || 'man'}${filtroSit === s.situacao ? ' on' : ''}" data-sit="${esc(s.situacao)}" style="flex:${s.qtd}" title="${esc(s.rotulo)}: ${s.qtd} · ${esc(brl(s.valor))}"></button>`).join('');
  const legenda = sits.map((s) => `<button class="qd-chip c-${COR[s.situacao] || 'man'}${filtroSit === s.situacao ? ' on' : ''}" data-sit="${esc(s.situacao)}"><i></i>${esc(s.rotulo)} <b>${s.qtd}</b> <span>${esc(brl0(s.valor))}</span></button>`).join('');
  const empresas = ['', ...new Set((d.por_empresa || []).map((e) => e.empresa))];
  const abas = [['clientes', 't_clientes', (d.clientes || []).filter((c) => c.qtd).length], ['div', 't_div', (d.divergencias || []).length], ['pag', 't_pag', (d.pagamentos_recentes || []).length]];
  corpo.innerHTML = `
    <section class="qd-kpis">${kpis.map(([k, v, n, c]) => `<div class="qd-kpi ${c}"><small>${esc(tr(k))}</small><b>${esc(v)}</b>${n !== null && n !== undefined ? `<span>${esc(n === 1 ? tr('nota') : tr('notas', { n }))}</span>` : ''}</div>`).join('')}</section>
    <section class="qd-sitbar">${barra}</section>
    <section class="qd-legend">${legenda}</section>
    <section class="qd-filtros">
      <div class="qd-tabs">${abas.map(([id, k, n]) => `<button class="qd-tab${abaR === id ? ' on' : ''}" data-aba="${id}">${esc(tr(k))} <span>${n}</span></button>`).join('')}</div>
      <div class="qd-seg-emp">${empresas.map((e) => `<button class="${filtroEmp === e ? 'on' : ''}" data-emp="${esc(e)}">${esc(e || tr('all'))}</button>`).join('')}</div>
      <label class="qd-check"><input type="checkbox" id="qd-sovenc" ${soVencidas ? 'checked' : ''}> ${esc(tr('so_vencidas'))}</label>
      <input id="qd-busca" class="qd-q" type="search" placeholder="${esc(tr('busca'))}" value="${esc(busca)}" autocomplete="off" spellcheck="false">
    </section>
    <section class="qd-lista">${abaR === 'clientes' ? listaClientes(d) : abaR === 'div' ? listaNotas(d.divergencias || [], tr('sem_div'), true) : listaNotas(d.pagamentos_recentes || [], tr('sem_pag'), false)}</section>`;
  corpo.querySelectorAll('[data-sit]').forEach((b) => { b.onclick = () => { filtroSit = filtroSit === b.dataset.sit ? '' : b.dataset.sit; renderR(); }; });
  corpo.querySelectorAll('[data-aba]').forEach((b) => { b.onclick = () => { abaR = b.dataset.aba; renderR(); }; });
  corpo.querySelectorAll('[data-emp]').forEach((b) => { b.onclick = () => { filtroEmp = b.dataset.emp; renderR(); }; });
  corpo.querySelectorAll('[data-cli]').forEach((b) => { b.onclick = () => { const k = b.dataset.cli; abertos.has(k) ? abertos.delete(k) : abertos.add(k); renderR(); }; });
  $('qd-sovenc').onchange = (e) => { soVencidas = e.target.checked; renderR(); };
  const q = $('qd-busca');
  q.oninput = () => { busca = q.value; const pos = q.selectionStart; renderR(); const n = $('qd-busca'); n.focus(); n.setSelectionRange(pos, pos); };
}

function passa(n, cliente = '') {
  if (filtroSit && n.situacao !== filtroSit) return false;
  if (filtroEmp && !((n.empresa === 'bpg' && /BPG/i.test(filtroEmp)) || (n.empresa === 'consultec' && /Consultec/i.test(filtroEmp)))) return false;
  if (soVencidas && !(n.dias_atraso > 0)) return false;
  const q = busca.trim().toLowerCase();
  if (q && !(`${cliente} ${n.cliente || ''} nf ${n.nf}`.toLowerCase().includes(q))) return false;
  return true;
}

function linhaNota(n, comCliente) {
  const sit = `<span class="qd-sit c-${COR[n.situacao] || 'man'}"><i></i>${esc(n.rotulo || n.situacao)}</span>`;
  const atraso = n.dias_atraso > 0 ? `<span class="qd-atraso">${esc(tr('dias', { n: n.dias_atraso }))}</span>` : '';
  const pag = n.data_pagamento ? dataBr(n.data_pagamento) : (n.previsao_pagamento ? `<em>${dataBr(n.previsao_pagamento)}?</em>` : '—');
  return `<tr>${comCliente ? `<td class="cli">${esc(n.cliente || '')}</td>` : ''}<td>${esc(n.nf)}</td><td>${dataBr(n.emissao)}</td><td>${dataBr(n.vencimento)}</td>
    <td class="num">${esc(brl(n.valor))}</td><td>${sit}${n.divergencia ? `<div class="qd-div">${esc(n.divergencia)}</div>` : ''}</td>
    <td>${esc(n.empenho || '—')}</td><td>${esc(n.liquidacao || '—')}</td><td>${pag}</td><td>${atraso}</td></tr>`;
}

function cabecalho(comCliente) {
  return `<tr>${comCliente ? `<th>${esc(tr('t_clientes'))}</th>` : ''}<th>${esc(tr('c_nf'))}</th><th>${esc(tr('c_emissao'))}</th><th>${esc(tr('c_venc'))}</th><th class="num">${esc(tr('c_valor'))}</th>
    <th>${esc(tr('c_sit'))}</th><th>${esc(tr('c_emp'))}</th><th>${esc(tr('c_liq'))}</th><th>${esc(tr('c_pag'))}</th><th>${esc(tr('c_atraso'))}</th></tr>`;
}

function listaNotas(lista, vazio, comCliente) {
  const ns = lista.filter((n) => passa(n, n.cliente));
  if (!ns.length) return `<div class="qd-msg">${esc(vazio)}</div>`;
  return `<div class="qd-tablewrap"><table class="qd-table">${cabecalho(comCliente)}${ns.map((n) => linhaNota(n, comCliente)).join('')}</table></div>`;
}

function listaClientes(d) {
  const cs = (d.clientes || []).map((c) => ({ ...c, vis: (c.notas || []).filter((n) => passa(n, c.cliente)) })).filter((c) => c.vis.length);
  if (!cs.length) return `<div class="qd-msg">${esc(tr('nada'))}</div>`;
  return cs.map((c) => {
    const k = c.entidade;
    const ab = abertos.has(k) || busca.trim() || filtroSit;
    const piores = [...new Set(c.vis.map((n) => n.situacao))].map((s) => `<i class="dot c-${COR[s] || 'man'}"></i>`).join('');
    return `<div class="qd-cli${ab ? ' open' : ''}"><button class="qd-cli-head" data-cli="${esc(k)}">
      <span class="nome">${esc(c.cliente)} <small>${esc(c.uf || '')}</small></span><span class="dots">${piores}</span>
      <span class="meta">${esc(c.vis.length === 1 ? tr('nota') : tr('notas', { n: c.vis.length }))} · ${esc(brl(c.aberto))}${c.vencido ? ` · <b class="red">${esc(tr('vencido_de', { v: brl(c.vencido) }))}</b>` : ''}${c.maior_atraso ? ` · ${esc(tr('maior_atraso', { n: c.maior_atraso }))}` : ''}</span>
      <span class="ver">${esc(c.verificacao || '')}${c.erro ? ' ⚠' : ''}</span></button>
      ${ab ? `<div class="qd-tablewrap"><table class="qd-table">${cabecalho(false)}${c.vis.map((n) => linhaNota(n, false)).join('')}</table></div>` : ''}</div>`;
  }).join('');
}

// ---------------------------------------------------------------- Editais
function renderE() {
  const jan = $('qd-editais');
  const corpo = jan.querySelector('.qd-body');
  const d = dadosE;
  if (!d) return;
  if (!d.ok) { corpo.innerHTML = `<div class="qd-msg">${esc(tr('indisponivel', { e: d.erro || '' }))}</div>`; return; }
  const ub = d.ultima_busca;
  jan.querySelector('.qd-stamp').textContent = (ub ? tr('ultima_busca', { h: hora(ub.quando), n: (ub.novos || []).length }) : tr('updated', { h: hora(d.atualizado_em) })) + (d.demo ? ` · ${tr('demo')}` : '');
  jan.querySelector('.qd-acoes').innerHTML = '';
  const eds = d.editais || [];
  const cols = [
    ['col_triagem', 'col_triagem_sub', eds.filter((e) => e.status === 'triagem')],
    ['col_licitante', 'col_licitante_sub', eds.filter((e) => e.status === 'fila_licitante' || e.status === 'em_analise')],
    ['col_pronto', 'col_pronto_sub', eds.filter((e) => e.status === 'analisado')],
  ];
  const desc = eds.filter((e) => e.status === 'descartado' || e.status === 'erro');
  corpo.innerHTML = `<div class="qd-cols">${cols.map(([t, s, l]) => `<div class="qd-col"><div class="qd-col-head"><b>${esc(tr(t))}</b><span>${l.length}</span><small>${esc(tr(s))}</small></div>
      <div class="qd-col-list">${l.length ? l.map(cartao).join('') : `<div class="qd-vazio">${esc(tr('vazio_col'))}</div>`}</div></div>`).join('')}</div>
    ${desc.length ? `<div class="qd-desc"><button class="qd-btn" id="qd-tdesc">${esc(tr(mostrarDesc ? 'esconder_desc' : 'ver_desc'))} (${desc.length})</button>
      ${mostrarDesc ? `<div class="qd-desc-list">${desc.map((e) => `<div class="qd-desc-it"><b>${esc(e.orgao)}</b> <small>${esc(e.uf || '')}</small> — ${esc((e.objeto || '').slice(0, 140))}<em>${esc(e.motivo_triagem || '')}</em></div>`).join('')}</div>` : ''}</div>` : ''}`;
  const td = $('qd-tdesc');
  if (td) td.onclick = () => { mostrarDesc = !mostrarDesc; renderE(); };
  corpo.querySelectorAll('[data-docs]').forEach((b) => { b.onclick = () => { const k = `docs:${b.dataset.docs}`; abertos.has(k) ? abertos.delete(k) : abertos.add(k); renderE(); }; });
}

function cartao(e) {
  const dias = e.dias_para_abertura;
  const prazo = dias === null || dias === undefined ? '' : dias < 0 ? tr('encerrado') : dias === 0 ? tr('hoje') : tr('em_dias', { n: dias });
  const urg = dias !== null && dias !== undefined && dias <= 3 ? ' urg' : '';
  const rec = e.recomendacao ? `<span class="qd-rec r-${esc(e.recomendacao)}">${esc(tr(`rec.${e.recomendacao}`))}${e.percentuais ? ` · ${esc(tr('atende', { p: e.percentuais.atende_pct }))}` : ''}</span>` : '';
  const arq = (nome) => `/api/editais/arquivo?id=${encodeURIComponent(e.id)}&nome=${encodeURIComponent(nome)}`;
  const links = [
    e.relatorio ? `<a href="${arq(e.relatorio)}" target="_blank" rel="noopener">${esc(tr('relatorio'))}</a>` : '',
    e.matriz ? `<a href="${arq(e.matriz)}" download>${esc(tr('matriz'))}</a>` : '',
    seguro(e.link_pncp) ? `<a href="${esc(seguro(e.link_pncp))}" target="_blank" rel="noopener noreferrer">${esc(tr('pncp'))}</a>` : '',
    seguro(e.link_sistema_origem) ? `<a href="${esc(seguro(e.link_sistema_origem))}" target="_blank" rel="noopener noreferrer">${esc(e.plataforma || tr('plataforma'))}</a>` : '',
    (e.documentos || []).length ? `<button class="qd-link" data-docs="${esc(e.id)}">${esc(tr('docs', { n: e.documentos.length }))}</button>` : '',
  ].filter(Boolean).join('');
  const docs = abertos.has(`docs:${e.id}`) ? `<ul class="qd-docs">${(e.documentos || []).map((d) => `<li>${d.arquivo ? `<a href="${arq(d.arquivo)}" target="_blank" rel="noopener">${esc(d.tipo)} — ${esc(d.titulo)}</a>` : `${esc(d.tipo)} — ${esc(d.titulo)}`}</li>`).join('')}</ul>` : '';
  return `<article class="qd-card${urg}"><div class="qd-card-top"><span class="qd-prod p-${esc(e.produto || '')}">${esc(e.produto_nome || e.produto || '')}</span>
      ${e.status === 'em_analise' ? `<span class="qd-pulse">${esc(tr('analisando'))}</span>` : ''}${e.poc ? `<span class="qd-poc">${esc(tr('poc'))}</span>` : ''}<span class="qd-uf">${esc(e.uf || '')}</span></div>
    <b class="qd-org">${esc(e.orgao)}</b><small class="qd-mun">${esc(e.municipio || '')}</small>
    <p class="qd-obj">${esc(e.objeto || '')}</p>
    <div class="qd-card-meta"><span>${e.valor ? esc(brl0(e.valor)) : esc(tr('valor_ni'))}</span><span class="qd-prazo${urg}">${esc(tr('abre_em', { d: dataBr(e.abertura) }))}${prazo ? ` · ${esc(prazo)}` : ''}</span></div>
    ${rec}${links ? `<div class="qd-links">${links}</div>` : ''}${docs}</article>`;
}

montar();
atualizarResumo();
setInterval(atualizarResumo, 30000);
