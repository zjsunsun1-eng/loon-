'use strict';
const { createHash } = require('node:crypto');
const digest = value => createHash('sha256').update(value, 'utf8').digest('hex');

// Read-only parser for a deliberately small, statically analyzable subset.
// Do not feed raw HARs, credentials, or unsanitized private configs into reports.
const LIMIT = Object.freeze({ text: 256 * 1024, lines: 4000, line: 8192, pattern: 1024, actions: 32, flags: 32 });
const sections = new Set(['rewrite', 'script', 'argument', 'mitm', 'rule', 'general', 'host', 'ip rewrite', 'proxy', 'proxy group', 'plugin']);
const metadataSection = new Set(['mitm', 'rule']);
const parseSection = new Set(['rewrite', 'script']);
const id = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
const reservedFlags = new Set(['__proto__', 'constructor', 'prototype', 'url', 'true', 'false']);
const domainText = /^(?:\*\.)?(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

// Find a delimiter only outside quoted text, regex literals and paired brackets.
// Never compile selector strings. Any unrecognized nesting fails closed.
function splitTop(input, delimiter, regexLiterals = false) {
  const out = [];
  const stack = [];
  let quote = '', regexClass = false, escaped = false, start = 0;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (quote === '/') {
        if (c === '[') regexClass = true;
        if (c === ']') regexClass = false;
        if (regexClass || c !== '/') continue;
      } else if (c !== quote) continue;
      quote = '';
      continue;
    }
    if (c === '"' || c === "'" || c === '`' || (regexLiterals && c === '/')) { quote = c; continue; }
    if (c === '(' || c === '{' || c === '[') stack.push({ '(': ')', '{': '}', '[': ']' }[c]);
    else if (c === ')' || c === '}' || c === ']') { if (stack.pop() !== c) return null; }
    else if (!stack.length && input.startsWith(delimiter, i)) {
      out.push(input.slice(start, i).trim());
      i += delimiter.length - 1;
      start = i + 1;
    }
  }
  if (quote || stack.length) return null;
  out.push(input.slice(start).trim());
  return out;
}
function flagSet(flags, name, value) {
  if (!id.test(name) || reservedFlags.has(name) || (Object.hasOwn(flags, name) && flags[name] !== value)) return false;
  if (!Object.hasOwn(flags, name) && Object.keys(flags).length >= LIMIT.flags) return false;
  flags[name] = value;
  return true;
}
function selector(term) {
  // Regex literal with escaped slash, slash in a character class, and optional modifier suffix.
  const m = /^\$\{url\}\s*~=\s*\/(.+)\/[A-Za-z]*$/.exec(term);
  if (!m) return null;
  const tail = term.slice(term.lastIndexOf('/') + 1);
  if (!['','i'].includes(tail) || !m[1].startsWith('^') || m[1].length > LIMIT.pattern) return null;
  if (/(^|[^\\])(?:\\\\)*\//.test(m[1])) return null;
  return '/' + m[1] + '/' + tail;
}
function readEnable(settings, flags) {
  if (settings == null) return { disabled: false, opaque: false };
  const parts = splitTop(settings, ',');
  if (!parts) return { disabled: false, opaque: true };
  let seen = false, disabled = false, opaque = false;
  for (const part of parts) {
    const m = /^enable\s*=\s*(.*?)$/.exec(part);
    if (!m) {
      // Other options may affect body availability, but are not selector predicates.
      if (!/^[A-Za-z][A-Za-z0-9_-]*\s*=/.test(part)) opaque = true;
      continue;
    }
    if (seen) { opaque = true; continue; }
    seen = true;
    if (m[1] === 'false') disabled = true;
    else if (m[1] !== 'true' && m[1] !== '') {
      const v = /^\$\{([A-Za-z_][A-Za-z0-9_]*)\}$/.exec(m[1]);
      if (!v || !flagSet(flags, v[1], true)) opaque = true;
    } else if (m[1] === '') opaque = true;
  }
  return { disabled: disabled && !opaque, opaque };
}
function actionType(section,text,phase){
 const m=/^([A-Za-z][A-Za-z.\d_]*)\s*\(([\s\S]*)\)$/.exec(text);
 if(!m)return 'other';
 const token=m[1], args=splitTop(m[2],',',true);
 if(!args||args.some(x=>!x))return 'other';
 const n=args.length;
 if(section==='script')return token==='script'&&(n===1||n===2)?'script':'other';
 if(phase==='request'&&token==='redirect')return n===2?'terminal':'other';
 if(phase==='request'&&/^(?:reject(?:_(?:img|dict|array|video))?)$/.test(token))
  return n===1||n===2?'terminal':'other';
 if((token===phase+'.body.mock'||token===phase+'.body.mock_file')&&n>=2&&n<=(phase==='response'?4:3))
  return phase==='response'?'terminal':'body';
 const m2=/^(request|response)\.(header|json|body)\.([A-Za-z_]+)$/.exec(token);
 if(!m2||m2[1]!==phase)return 'other';
 const ty=m2[2],arities=ty==='header'?{add:2,set:2,del:1,replace:3}:ty==='json'?{add:2,delete:1,replace:2,jq:1,jq_file:1}:{replace:2};
 return Object.hasOwn(arities,m2[3])&&arities[m2[3]]===n?(ty==='header'?'header':'body'):'other';
}
function parseV2(section, input, mode) {
  const m = /^(request|response)\s+if\s+(.*?)$/.exec(input);
  if (!m) return null;
  const phase = m[1];
  const flags = Object.create(null);
  const toks = splitTop(m[2], ' then ', true);
  let pattern = null, opaque = false, routeOpaque = false, roles = [{role:'other'}], disabled = false;
  if (!toks || toks.length !== 2 || !toks[1]) return { phase, pattern, flags, opaque: true, roles, disabled };
  const terms = splitTop(toks[0], '&&', true);
  const alternatives = splitTop(toks[0], '||', true);
  if (!alternatives || alternatives.length !== 1) { routeOpaque = true; opaque = true; }
  if (!terms) {opaque = true;routeOpaque = true;}
  for (const term of terms || []) {
    const atom = /^(?:\$\{([A-Za-z_][A-Za-z0-9_]*)\}|Flag\(\s*["']([A-Za-z_][A-Za-z0-9_]*)["']\s*\))\s*==\s*(true|false)$/.exec(term);
    const pat = selector(term);
    if (pat && pattern === null) pattern = pat;
    else if (atom && (atom[1] || mode === 'sanitized') && flagSet(flags, atom[1] ?? atom[2], atom[3] === 'true')) continue;
    else {
      opaque = true;
      if (!/^\$\{(?:request\.method|response\.status)\}\s*==\s*(?:"(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)"|[1-5][0-9]{2})$/.test(term)) routeOpaque = true;
    }
  }
  if (pattern === null) opaque = true;
  let actions = toks[1];
  if (section === 'script') {
    const script = splitTop(actions, ' with ');
    if (!script || script.length > 2) opaque = true;
    else {
      actions = script[0];
      const e = readEnable(script[1], flags);
      disabled = e.disabled;
      opaque ||= e.opaque;
    }
  }
  // Descriptor only. Option values, action arguments, destinations and mock bodies are not retained.
  const parts = splitTop(actions, '|', true);
  if (!parts || parts.length > LIMIT.actions || (section === 'script' && parts.length !== 1)) opaque = true;
  else {
    roles = parts.map(a => {
      const role = actionType(section, a, phase);
      const header = role === 'header' ? /\(\s*["']([A-Za-z0-9_-]{1,80})["']/.exec(a)?.[1].toLowerCase() : undefined;
      return { role, ...(header ? { header } : {}), ruleKey: digest(a) };
    });
    if (roles.some(r => r.role === 'other')) opaque = true;
  }
  return { phase, pattern, flags, opaque, routeOpaque, roles, disabled };
}
function parseLegacy(section, input) {
  const flags = Object.create(null);
  let phase = 'unknown', roles = ['other'], raw = null, opaque = false, disabled = false, action = '', header;
  if (section === 'script') {
    const m = /^http-(request|response)\s+(\S+)\s+(.*)$/.exec(input);
    if (!m) return null;
    phase = m[1]; raw = m[2]; roles = ['script']; action = m[3];
    const opts = readEnable(m[3], flags);
    disabled = opts.disabled;
    // Older configuration has historically used implicit URL matching modifiers.
    opaque = true;
  } else {
    const m = /^(\S+)\s+([A-Za-z0-9-]+)(?:\s+(.*))?$/.exec(input);
    if (!m) return null;
    raw = m[1];
    const op = m[2];
    action = m[2] + (m[3] == null ? '' : ' ' + m[3]);
    if (/^(?:302|307|reject(?:-(?:200|img|dict|array))?)$/.test(op)) {
      phase = 'request'; roles = ['terminal'];
    } else if (/^(?:(?:request|response)-)?header-(?:add|del|replace|replace-regex)$/.test(op)) {
      phase = op.startsWith('response-') ? 'response' : 'request'; roles = ['header'];
      header = /^([A-Za-z0-9_-]{1,80})(?:\s|$)/.exec(m[3] || '')?.[1].toLowerCase();
    } else if (/^(?:request|response)-body-(?:json-(?:add|del|replace)|replace|replace-regex)$/.test(op)) {
      phase = op.startsWith('response-') ? 'response' : 'request'; roles = ['body'];
    } else if (op === 'mock-response-body') {
      phase = 'response'; roles = ['terminal'];
    }
    // Do not assert phase/precedence definitively for legacy matcher or conversion syntax.
    opaque = true;
  }
  const pattern = raw.startsWith('^') && raw.length <= LIMIT.pattern ? raw : null;
  return { phase, roles: roles.map(role => ({role, ...(header ? {header} : {}), ruleKey: digest(action)})), pattern, flags, opaque, routeOpaque:true, disabled };
}
function parseConfig(text, { name = 'config', mode = 'plugin' } = {}) {
  if (typeof text !== 'string' || Buffer.byteLength(text) > LIMIT.text) throw new RangeError('Invalid type or config exceeds byte limit');
  if (!['plugin', 'local', 'sanitized'].includes(mode)) throw new RangeError('Unsupported parser mode');
  if (typeof name !== 'string' || !/^[A-Za-z0-9_.:/-]{1,128}$/.test(name)) throw new RangeError('Invalid source name');
  const all = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  if (all.length > LIMIT.lines) throw new RangeError('Configuration exceeds line limit');
  const rows = [], unknown = [], metadata = { mitm: [], route: [] };
  let section = '';
  let argumentFlags = null;
  if (mode === 'plugin') {
    argumentFlags = new Set();
    let inArguments = false;
    for (const raw of all) {
      if (raw.length > LIMIT.line) continue;
      const x = raw.trim();
      if (x.startsWith('[')) inArguments = /^\[argument\]$/i.test(x);
      if (inArguments) {
        const sw = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*switch\s*,\s*(?:true|false)(?:\s*,|\s*$)/.exec(x);
        if (sw) argumentFlags.add(sw[1]);
      }
    }
  }
  for (let i = 0; i < all.length; i++) {
    const line = i + 1, raw = all[i];
    const loc = { line, source: name };
    if (raw.length > LIMIT.line) { unknown.push({ ...loc, section, reason: 'line limit exceeded' }); continue; }
    const input = raw.trim();
    if (!input || input.startsWith('#') || input.startsWith(';') || input.startsWith('//')) continue;
    if (input.startsWith('[')) {
      section = /^\[([A-Za-z ]{1,32})\]$/.exec(input)?.[1]?.toLowerCase() ?? '';
      if (!sections.has(section)) { section = ''; unknown.push({ ...loc, section, reason: 'unknown section' }); }
      continue;
    }
    if (metadataSection.has(section)) {
      if (section === 'mitm') {
        const m = /^hostname\s*=\s*(.*)$/i.exec(input);
        if (!m) { unknown.push({ ...loc, section, reason: 'unsupported MitM metadata' }); continue; }
        for (const d of m[1].split(',').map(x => x.trim())) {
          if (d.length <= 253 && domainText.test(d)) metadata.mitm.push({ ...loc, domain: d.toLowerCase(), ruleKey: digest('mitm:' + d.toLowerCase()) });
          else unknown.push({ ...loc, section, reason: 'unsupported MitM domain' });
        }
      } else {
        const m = /^DOMAIN(-SUFFIX)?\s*,\s*([^,]+)\s*,\s*([^,]+)(?:\s*,.*)?$/i.exec(input);
        const d = m?.[2].trim() ?? '';
        if (d.length <= 253 && domainText.test(d) && !d.startsWith('*.')) metadata.route.push({ ...loc, kind: m[1] ? 'suffix' : 'domain', domain: d.toLowerCase(), policyKey: digest(m[3].trim()), ruleKey: digest(input) });
        else unknown.push({ ...loc, section, reason: 'unsupported route metadata' });
      }
      continue;
    }
    if (!parseSection.has(section)) {
      if (!section) unknown.push({ ...loc, section, reason: 'unclassified line' });
      continue;
    }
    const row = parseV2(section, input, mode) ?? parseLegacy(section, input);
    if (!row) { unknown.push({ ...loc, section, reason: 'unsupported rule syntax' }); continue; }
    if (row.disabled) continue;
    // Only explicit user-supplied Flag values, or declared plugin switches, are Boolean claims.
    if (mode === 'local' && Object.keys(row.flags).length) row.opaque = true;
    if (argumentFlags && Object.keys(row.flags).some(f => !argumentFlags.has(f))) row.opaque = true;
    if (row.opaque) unknown.push({ ...loc, section, reason: 'selector or action not fully modeled' });
    for (const [actionIndex, role] of row.roles.entries()) {
      rows.push({ ...loc, actionIndex, section, phase: row.phase, ...role, pattern: row.pattern, flags: { ...row.flags }, opaque: row.opaque, routeOpaque: Boolean(row.routeOpaque), declarationKey: digest(input) });
    }
  }
  return { rows, metadata, unknown };
}
module.exports = { parseConfig, LIMIT };
