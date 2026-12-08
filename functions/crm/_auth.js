// Login do CRM: Cloudflare Access (Zero Trust) na frente de prmbcleaning.com/crm*.
// Esta funcao confere de novo o "passe" (JWT) que o Access entrega. Sem passe valido = 403,
// mesmo que o Access esteja mal configurado ou desligado. Variaveis no wrangler.toml:
//   ACCESS_TEAM_DOMAIN (ex.: prmbcleaning.cloudflareaccess.com), ACCESS_AUD (Application Audience tag),
//   ALLOWED_EMAILS (lista separada por virgula).

const enc = new TextEncoder();

function b64urlToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function b64urlJson(s) {
  return JSON.parse(new TextDecoder().decode(b64urlToBytes(s)));
}

function readCookie(request, name) {
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

let certCache = { at: 0, keys: [] };

async function accessKeys(team) {
  if (Date.now() - certCache.at < 3600_000 && certCache.keys.length) return certCache.keys;
  const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error('certs ' + r.status);
  const j = await r.json();
  certCache = { at: Date.now(), keys: j.keys || [] };
  return certCache.keys;
}

// Devolve { email } quando o passe vale, ou { deny: 'motivo' } (o motivo aparece na tela de recusa, sem segredos).
const clean = (v) => String(v ?? '').replace(/[\s\uFEFF]+/g, '');

export async function verifyUser(request, env) {
  const url = new URL(request.url);
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (local && env.CRM_DEV_BYPASS === 'sim') return { email: 'dev@localhost' };

  const team = clean(env.ACCESS_TEAM_DOMAIN).replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const aud = clean(env.ACCESS_AUD);
  if (!team || !aud) return { deny: 'login ainda nao configurado no servidor' };
  const token = request.headers.get('Cf-Access-Jwt-Assertion') || readCookie(request, 'CF_Authorization');
  if (!token) return { deny: 'sem passe do login (entre pelo endereco prmbcleaning.com/crm)' };
  const parts = token.split('.');
  if (parts.length !== 3) return { deny: 'passe com formato invalido' };
  try {
    const header = b64urlJson(parts[0]);
    const payload = b64urlJson(parts[1]);
    let keys;
    try {
      keys = await accessKeys(team);
    } catch (e) {
      return { deny: 'nao consegui buscar as chaves do login (' + e.message + ')' };
    }
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk || header.alg !== 'RS256') return { deny: 'chave do passe nao encontrada' };
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
    if (!ok) return { deny: 'assinatura do passe invalida' };
    const now = Math.floor(Date.now() / 1000);
    const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!auds.includes(aud)) return { deny: 'passe de outro aplicativo (aud diferente)' };
    if (payload.exp < now) return { deny: 'passe vencido, entre de novo' };
    if (payload.iss !== `https://${team}`) return { deny: 'emissor do passe diferente (' + String(payload.iss) + ')' };
    const allowed = String(env.ALLOWED_EMAILS || '').toLowerCase().split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
    const email = String(payload.email || '').trim().toLowerCase();
    if (!email) return { deny: 'passe sem e-mail' };
    if (!allowed.includes(email)) return { deny: 'e-mail nao autorizado: ' + email };
    return { email };
  } catch (e) {
    return { deny: 'erro ao conferir o passe (' + e.message + ')' };
  }
}
