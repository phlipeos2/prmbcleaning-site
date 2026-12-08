// CRM da PRMB Cleaning (so leitura na web). Quem grava e o Claude, pelo crm/crm.py (wrangler -> D1).
import { verifyUser } from './_auth.js';

export const STAGES = [
  ['lead', 'Leads em potencial'],
  ['contatado', 'Prospectados (aguardando)'],
  ['follow_up', 'Sem resposta (follow-up)'],
  ['conversando', 'Em conversa'],
  ['negociando', 'Negociando valores'],
  ['fechado', 'Fechados'],
  ['declinou', 'Declinaram'],
];
const STAGE_LABEL = Object.fromEntries(STAGES);
const SEGMENT_LABEL = {
  apartamentos: 'Apartamentos / administradoras', temporada: 'Temporada / Airbnb', comercial: 'Comercial',
  residencial: 'Residencial', outro: 'Outro',
};
const TYPE_LABEL = {
  email_enviado: 'E-mail enviado', followup_enviado: 'Follow-up enviado', resposta: 'Resposta recebida',
  nota: 'Nota', fase: 'Mudou de fase',
};
const REPLY_LABEL = {
  positivo: 'interessado', pediu_info: 'pediu informação', pediu_preco: 'pediu preço', agora_nao: 'agora não',
  indicacao: 'indicou outra pessoa', descadastro: 'pediu para não receber', fora_escritorio: 'resposta automática',
  devolvido: 'e-mail voltou',
};

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function todayUtah(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function br(d) {
  if (!d) return '';
  const [y, m, day] = String(d).slice(0, 10).split('-');
  return `${day}/${m}/${y}`;
}

function daysAgo(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

const CSS = `
:root{--bg:#f6f8f9;--card:#fff;--ink:#14212b;--ink2:#51606b;--line:#e3e8eb;--bar:#0e8bb0;--track:#eef2f4;--warn:#b54708;--warnbg:#fff4e5;--ok:#067647;--okbg:#ecfdf3}
@media (prefers-color-scheme:dark){:root{--bg:#0f1316;--card:#14181c;--ink:#e8edf0;--ink2:#9aa7b0;--line:#263038;--bar:#1a9cc4;--track:#1d252b;--warn:#f79009;--warnbg:#2b1d0b;--ok:#47cd89;--okbg:#0b2b1c}}
*{box-sizing:border-box}a{color:var(--bar)}body{margin:0;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink)}
header{background:var(--card);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:2}
.wrap{max-width:1180px;margin:0 auto;padding:0 16px}
.top{display:flex;align-items:center;gap:18px;min-height:56px;flex-wrap:wrap}
.brand{font-weight:700;letter-spacing:.2px}.brand span{color:var(--ink2);font-weight:500}
nav a{color:var(--ink2);text-decoration:none;padding:6px 10px;border-radius:8px;font-weight:500}
nav a.on,nav a:hover{color:var(--ink);background:var(--track)}
.who{margin-left:auto;color:var(--ink2);font-size:13px}
main{padding:20px 0 48px}h1{font-size:22px;margin:4px 0 16px}h2{font-size:16px;margin:0 0 12px}
.grid{display:grid;gap:14px}.tiles{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.two{grid-template-columns:1.3fr 1fr}@media (max-width:860px){.two{grid-template-columns:1fr}}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}
.tile .n{font-size:30px;font-weight:700;line-height:1.1}.tile .l{color:var(--ink2);font-size:13px;margin-top:4px}
.funnel{display:grid;gap:8px}.frow{display:grid;grid-template-columns:200px 1fr 44px;gap:10px;align-items:center;text-decoration:none;color:inherit;border-radius:8px;padding:2px 4px}
.frow:hover{background:var(--track)}.frow .lab{font-size:14px}.frow .num{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.track{height:18px;background:var(--track);border-radius:4px;overflow:hidden}.fill{height:100%;background:var(--bar);border-radius:0 4px 4px 0;min-width:2px}
@media (max-width:560px){.frow{grid-template-columns:120px 1fr 36px}.frow .lab{font-size:12.5px}}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top;font-size:14px}
th{color:var(--ink2);font-weight:600;font-size:12.5px;text-transform:uppercase;letter-spacing:.3px}
td a{color:var(--ink);font-weight:600}.muted{color:var(--ink2)}.small{font-size:12.5px}
.tag{display:inline-block;font-size:12px;padding:2px 8px;border-radius:999px;background:var(--track);color:var(--ink2);white-space:nowrap}
.late{background:var(--warnbg);color:var(--warn);font-weight:600}.good{background:var(--okbg);color:var(--ok);font-weight:600}
.board{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(230px,1fr);gap:12px;overflow-x:auto;padding-bottom:8px}
.col{background:var(--track);border-radius:12px;padding:10px;min-height:120px}.col h3{font-size:13.5px;margin:2px 4px 10px;display:flex;justify-content:space-between}
.mini{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:8px;display:block;text-decoration:none;color:inherit}
.mini b{display:block}.mini:hover{border-color:var(--bar)}
form.f{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}form.f select,form.f input{font:inherit;padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)}
form.f button{font:inherit;padding:7px 14px;border:0;border-radius:8px;background:var(--bar);color:#fff;font-weight:600}
.tl{list-style:none;margin:0;padding:0}.tl li{padding:10px 0;border-bottom:1px solid var(--line)}
.empty{color:var(--ink2);padding:10px 0}
`;

function page(title, active, user, body) {
  const link = (href, key, label) => `<a href="/crm/${href}" class="${active === key ? 'on' : ''}">${label}</a>`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(title)} · CRM PRMB</title><style>${CSS}</style></head><body>
<header><div class="wrap top"><div class="brand">PRMB Cleaning <span>· CRM</span></div>
<nav>${link('dashboard', 'dash', 'Painel')}${link('funil', 'funil', 'Funil')}${link('empresas', 'emp', 'Empresas')}${link('atividades', 'atv', 'Atividades')}</nav>
<div class="who">${esc(user.email)}</div></div></header><main class="wrap">${body}</main></body></html>`;
}

function stageTag(stage) {
  return `<span class="tag">${esc(STAGE_LABEL[stage] || stage)}</span>`;
}

function dueTag(date, today) {
  if (!date) return '';
  if (date < today) return `<span class="tag late">⚠ atrasado · ${br(date)}</span>`;
  if (date === today) return `<span class="tag late">● hoje</span>`;
  return `<span class="tag">${br(date)}</span>`;
}

async function all(env, sql, ...binds) {
  const r = await env.DB.prepare(sql).bind(...binds).all();
  return r.results || [];
}

async function dashboard(env, user) {
  const today = todayUtah();
  const week = daysAgo(today, 7);
  const [counts, sent, replies, contacted, due, recent, segs] = await Promise.all([
    all(env, 'SELECT stage, COUNT(*) n FROM companies GROUP BY stage'),
    all(env, "SELECT COUNT(*) n FROM activities WHERE type IN ('email_enviado','followup_enviado') AND substr(happened_at,1,10) >= ?", week),
    all(env, "SELECT COUNT(DISTINCT company_id) n FROM activities WHERE type = 'resposta' AND company_id IN (SELECT company_id FROM activities WHERE type = 'email_enviado')"),
    all(env, "SELECT COUNT(DISTINCT company_id) n FROM activities WHERE type = 'email_enviado'"),
    all(env, 'SELECT id, name, stage, next_action, next_action_date FROM companies WHERE next_action_date IS NOT NULL ORDER BY next_action_date LIMIT 12'),
    all(env, 'SELECT a.type, a.happened_at, a.summary, a.subject, c.id cid, c.name FROM activities a JOIN companies c ON c.id = a.company_id ORDER BY a.happened_at DESC, a.id DESC LIMIT 10'),
    all(env, "SELECT segment, COUNT(*) n, SUM(stage IN ('conversando','negociando')) conv, SUM(stage = 'fechado') won FROM companies GROUP BY segment ORDER BY n DESC"),
  ]);
  const by = Object.fromEntries(counts.map((r) => [r.stage, r.n]));
  const total = counts.reduce((s, r) => s + r.n, 0);
  const max = Math.max(1, ...STAGES.map(([k]) => by[k] || 0));
  const nContacted = contacted[0]?.n || 0;
  const rate = nContacted ? Math.round((100 * (replies[0]?.n || 0)) / nContacted) : 0;
  const overdue = due.filter((d) => d.next_action_date <= today).length;
  const active = (by.conversando || 0) + (by.negociando || 0);

  const tiles = [
    [total, 'empresas no CRM'],
    [nContacted, 'já prospectadas por e-mail'],
    [sent[0]?.n || 0, 'e-mails enviados nos últimos 7 dias'],
    [`${rate}%`, `responderam (${replies[0]?.n || 0} de ${nContacted})`],
    [active, 'em conversa ou negociando'],
    [overdue, 'ações para hoje ou atrasadas'],
  ].map(([n, l]) => `<div class="card tile"><div class="n">${esc(n)}</div><div class="l">${esc(l)}</div></div>`).join('');

  const funnel = STAGES.map(([k, label]) => {
    const n = by[k] || 0;
    const pct = total ? Math.round((100 * n) / total) : 0;
    return `<a class="frow" href="/crm/empresas?fase=${k}" title="${esc(label)}: ${n} empresa(s), ${pct}% do total">
<span class="lab">${esc(label)}</span><span class="track">${n ? `<span class="fill" style="display:block;width:${(100 * n) / max}%"></span>` : ''}</span><span class="num">${n}</span></a>`;
  }).join('');

  const dueRows = due.length
    ? due.map((d) => `<tr><td><a href="/crm/empresa/${d.id}">${esc(d.name)}</a><div class="small muted">${esc(STAGE_LABEL[d.stage])}</div></td><td>${esc(d.next_action || '')}</td><td>${dueTag(d.next_action_date, today)}</td></tr>`).join('')
    : '<tr><td colspan="3" class="empty">Nada agendado.</td></tr>';

  const feed = recent.length
    ? recent.map((a) => `<li><span class="tag">${esc(TYPE_LABEL[a.type] || a.type)}</span> <a href="/crm/empresa/${a.cid}">${esc(a.name)}</a>
<div class="small muted">${br(a.happened_at)}${a.summary ? ' · ' + esc(a.summary) : a.subject ? ' · ' + esc(a.subject) : ''}</div></li>`).join('')
    : '<li class="empty">Sem atividades ainda.</li>';

  const segRows = segs.map((s) => `<tr><td>${esc(SEGMENT_LABEL[s.segment] || s.segment)}</td><td>${s.n}</td><td>${s.conv || 0}</td><td>${s.won || 0}</td></tr>`).join('');

  return page('Painel', 'dash', user, `<h1>Painel de prospecção <span class="muted small">· hoje ${br(today)} (horário de Utah)</span></h1>
<div class="grid tiles">${tiles}</div>
<div class="grid two" style="margin-top:14px">
 <div class="card"><h2>Funil</h2><div class="funnel" role="list">${funnel}</div>
  <p class="small muted" style="margin:12px 0 0">Clique numa fase para ver as empresas.</p></div>
 <div class="card"><h2>Próximas ações</h2><table><thead><tr><th>Empresa</th><th>Ação</th><th>Quando</th></tr></thead><tbody>${dueRows}</tbody></table></div>
</div>
<div class="grid two" style="margin-top:14px">
 <div class="card"><h2>Últimas atividades</h2><ul class="tl">${feed}</ul></div>
 <div class="card"><h2>Por tipo de cliente</h2><table><thead><tr><th>Tipo</th><th>Empresas</th><th>Conversando</th><th>Fechados</th></tr></thead><tbody>${segRows || '<tr><td colspan="4" class="empty">Vazio.</td></tr>'}</tbody></table></div>
</div>`);
}

async function board(env, user) {
  const today = todayUtah();
  const rows = await all(env, `SELECT c.id, c.name, c.stage, c.segment, c.next_action, c.next_action_date,
    (SELECT MAX(happened_at) FROM activities WHERE company_id = c.id) last FROM companies c ORDER BY c.next_action_date IS NULL, c.next_action_date, c.name`);
  const cols = STAGES.map(([k, label]) => {
    const items = rows.filter((r) => r.stage === k);
    const cards = items.map((r) => `<a class="mini" href="/crm/empresa/${r.id}"><b>${esc(r.name)}</b>
<span class="small muted">${esc(SEGMENT_LABEL[r.segment] || r.segment)}${r.last ? ' · último contato ' + br(r.last) : ''}</span>
${r.next_action ? `<div class="small" style="margin-top:6px">${esc(r.next_action)} ${dueTag(r.next_action_date, today)}</div>` : ''}</a>`).join('');
    return `<section class="col"><h3><span>${esc(label)}</span><span class="muted">${items.length}</span></h3>${cards || '<div class="empty small">—</div>'}</section>`;
  }).join('');
  return page('Funil', 'funil', user, `<h1>Funil</h1><div class="board">${cols}</div>`);
}

async function companies(env, user, url) {
  const fase = url.searchParams.get('fase') || '';
  const seg = url.searchParams.get('seg') || '';
  const busca = (url.searchParams.get('q') || '').trim();
  const where = [];
  const binds = [];
  if (STAGE_LABEL[fase]) { where.push('c.stage = ?'); binds.push(fase); }
  if (SEGMENT_LABEL[seg]) { where.push('c.segment = ?'); binds.push(seg); }
  if (busca) { where.push('(c.name LIKE ? OR c.domain LIKE ? OR c.city LIKE ?)'); binds.push(`%${busca}%`, `%${busca}%`, `%${busca}%`); }
  const today = todayUtah();
  const rows = await all(env, `SELECT c.*, (SELECT COUNT(*) FROM contacts WHERE company_id = c.id AND is_generic = 0) people,
     (SELECT MAX(happened_at) FROM activities WHERE company_id = c.id) last
     FROM companies c ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY c.updated_at DESC LIMIT 500`, ...binds);
  const opt = (list, cur) => list.map(([k, l]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(l)}</option>`).join('');
  const body = rows.length
    ? rows.map((r) => `<tr><td><a href="/crm/empresa/${r.id}">${esc(r.name)}</a><div class="small muted">${esc(r.domain || '')}${r.city ? ' · ' + esc(r.city) : ''}</div></td>
<td>${stageTag(r.stage)}</td><td class="small">${esc(SEGMENT_LABEL[r.segment] || r.segment)}</td>
<td class="small">${r.people ? `${r.people} pessoa(s)` : '<span class="tag">só e-mail genérico</span>'}</td>
<td class="small">${r.last ? br(r.last) : '—'}</td><td class="small">${esc(r.next_action || '')} ${dueTag(r.next_action_date, today)}</td></tr>`).join('')
    : '<tr><td colspan="6" class="empty">Nenhuma empresa com esse filtro.</td></tr>';
  return page('Empresas', 'emp', user, `<h1>Empresas <span class="muted small">(${rows.length})</span></h1>
<form class="f" method="get"><select name="fase"><option value="">Todas as fases</option>${opt(STAGES, fase)}</select>
<select name="seg"><option value="">Todos os tipos</option>${opt(Object.entries(SEGMENT_LABEL), seg)}</select>
<input name="q" placeholder="Buscar nome, site ou cidade" value="${esc(busca)}"><button>Filtrar</button></form>
<div class="card" style="overflow-x:auto"><table><thead><tr><th>Empresa</th><th>Fase</th><th>Tipo</th><th>Responsável</th><th>Último contato</th><th>Próxima ação</th></tr></thead><tbody>${body}</tbody></table></div>`);
}

async function company(env, user, id) {
  const today = todayUtah();
  const c = (await all(env, 'SELECT * FROM companies WHERE id = ?', id))[0];
  if (!c) return null;
  const [contacts, acts] = await Promise.all([
    all(env, 'SELECT * FROM contacts WHERE company_id = ? ORDER BY is_primary DESC, is_generic ASC, id', id),
    all(env, 'SELECT a.*, ct.email FROM activities a LEFT JOIN contacts ct ON ct.id = a.contact_id WHERE a.company_id = ? ORDER BY a.happened_at DESC, a.id DESC', id),
  ]);
  const people = contacts.length
    ? contacts.map((p) => `<tr><td>${esc(p.name || '—')}${p.is_primary ? ' <span class="tag good">principal</span>' : ''}</td><td>${esc(p.role || '')}</td>
<td>${esc(p.email || '')}${p.is_generic ? ' <span class="tag">genérico</span>' : ''}${p.email_check === 'valid' ? ' <span class="tag good">✓ conferido</span>' : ''}</td><td class="small muted">${esc(p.source || '')}</td></tr>`).join('')
    : '<tr><td colspan="4" class="empty">Sem contatos.</td></tr>';
  const onlyGeneric = contacts.length && contacts.every((p) => p.is_generic);
  const tl = acts.length
    ? acts.map((a) => `<li><span class="tag">${esc(TYPE_LABEL[a.type] || a.type)}</span> <b>${br(a.happened_at)}</b>${a.email ? ' · ' + esc(a.email) : ''}
${a.subject ? `<div>${esc(a.subject)}</div>` : ''}${a.summary ? `<div class="small muted">${esc(a.summary)}</div>` : ''}</li>`).join('')
    : '<li class="empty">Sem histórico.</li>';
  return page(c.name, 'emp', user, `<p class="small"><a href="/crm/empresas">← Empresas</a></p>
<h1>${esc(c.name)} ${stageTag(c.stage)}</h1>
<div class="grid two"><div class="card"><h2>Dados</h2><table><tbody>
<tr><th>Tipo</th><td>${esc(SEGMENT_LABEL[c.segment] || c.segment)}</td></tr>
<tr><th>Site</th><td>${c.website ? `<a href="${esc(c.website)}" rel="noopener noreferrer" target="_blank">${esc(c.website)}</a>` : esc(c.domain || '—')}</td></tr>
<tr><th>Cidade</th><td>${esc(c.city || '—')}</td></tr>
<tr><th>Follow-ups</th><td>${c.followups_sent} de 2</td></tr>
${c.reply_type ? `<tr><th>Resposta</th><td>${esc(REPLY_LABEL[c.reply_type] || c.reply_type)}</td></tr>` : ''}
<tr><th>Próxima ação</th><td>${esc(c.next_action || '—')} ${dueTag(c.next_action_date, today)}</td></tr>
<tr><th>Origem</th><td class="small">${esc(c.source || '—')}</td></tr>
${c.notes ? `<tr><th>Notas</th><td class="small">${esc(c.notes)}</td></tr>` : ''}
</tbody></table></div>
<div class="card"><h2>Pessoas</h2>${onlyGeneric ? '<p class="small"><span class="tag late">⚠ só e-mail genérico</span> ainda falta achar o responsável.</p>' : ''}
<table><thead><tr><th>Nome</th><th>Cargo</th><th>E-mail</th><th>Fonte</th></tr></thead><tbody>${people}</tbody></table></div></div>
<div class="card" style="margin-top:14px"><h2>Histórico</h2><ul class="tl">${tl}</ul></div>`);
}

async function activities(env, user) {
  const rows = await all(env, 'SELECT a.*, c.name, c.id cid FROM activities a JOIN companies c ON c.id = a.company_id ORDER BY a.happened_at DESC, a.id DESC LIMIT 300');
  const body = rows.length
    ? rows.map((a) => `<tr><td class="small">${br(a.happened_at)}</td><td><span class="tag">${esc(TYPE_LABEL[a.type] || a.type)}</span></td>
<td><a href="/crm/empresa/${a.cid}">${esc(a.name)}</a></td><td class="small">${esc(a.subject || '')}${a.summary ? `<div class="muted">${esc(a.summary)}</div>` : ''}</td></tr>`).join('')
    : '<tr><td colspan="4" class="empty">Sem atividades.</td></tr>';
  return page('Atividades', 'atv', user, `<h1>Atividades</h1><div class="card" style="overflow-x:auto"><table><thead><tr><th>Data</th><th>O quê</th><th>Empresa</th><th>Detalhe</th></tr></thead><tbody>${body}</tbody></table></div>`);
}

const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};

const html = (body, status = 200) => new Response(body, { status, headers: HEADERS });

export async function onRequestGet({ request, env, params }) {
  const user = await verifyUser(request, env);
  if (!user.email) {
    return html(`<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Acesso restrito</title><div style="font:16px system-ui;padding:40px"><p>Acesso restrito. Entre com o e-mail autorizado.</p><p style="color:#667;font-size:13px">Motivo: ${esc(user.deny)}</p></div>`, 403);
  }
  if (!env.DB) return html('Banco não conectado (binding DB).', 500);
  const seg = Array.isArray(params.path) ? params.path : params.path ? [params.path] : [];
  const url = new URL(request.url);
  try {
    if (seg.length === 0) return Response.redirect(new URL('/crm/dashboard', url), 302);
    if (seg[0] === 'dashboard') return html(await dashboard(env, user));
    if (seg[0] === 'funil') return html(await board(env, user));
    if (seg[0] === 'empresas') return html(await companies(env, user, url));
    if (seg[0] === 'atividades') return html(await activities(env, user));
    if (seg[0] === 'empresa' && /^\d+$/.test(seg[1] || '')) {
      const out = await company(env, user, Number(seg[1]));
      if (out) return html(out);
    }
    return html(page('Não encontrado', '', user, '<h1>Página não encontrada</h1>'), 404);
  } catch (e) {
    return html(page('Erro', '', user, `<h1>Erro</h1><p class="muted">${esc(e.message)}</p>`), 500);
  }
}
