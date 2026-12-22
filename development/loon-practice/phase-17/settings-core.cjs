'use strict';
const fail = (code) => { const error = new Error(code); error.code = code; throw error; };
const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
const dict = () => Object.create(null);
const MAX = 32768;
const RESERVED = new Set(['__proto__','constructor','prototype']);
const isKey = (k) => typeof k === 'string' && k.length <= 96 && /^[a-z][a-z0-9_-]*(?:\.[a-z][a-z0-9_-]*)*$/i.test(k) && k.split('.').every(part => !RESERVED.has(part));
function record(input) {
  if (input === null || typeof input !== 'object') fail('E_SHAPE');
  const proto = Object.getPrototypeOf(input);
  if (proto !== null && proto !== Object.prototype) fail('E_SHAPE');
  const result = dict();
  const keys = Reflect.ownKeys(input);
  if (keys.length > 128) fail('E_LIMIT');
  for (const k of keys) {
    if (!isKey(k)) fail('E_KEY');
    const d = Object.getOwnPropertyDescriptor(input,k);
    if (!d || !d.enumerable || !own(d,'value')) fail('E_PROPERTY');
    result[k] = d.value;
  }
  return result;
}
function exact(input, fields) {
  const o = record(input);
  if (Object.keys(o).length !== fields.length || fields.some(k => !own(o,k))) fail('E_SHAPE');
  return o;
}
function frozen(input) {
  const out = dict();
  for (const k of Object.keys(input).sort()) out[k] = input[k];
  return Object.freeze(out);
}
// Only snapshot grammar: flat records in a small envelope. Scan before JSON.parse can discard duplicate names.
function parseSnapshot(s) {
  if (typeof s !== 'string') fail('E_SHAPE');
  if (s.length > MAX) fail('E_LIMIT');
  const t = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null|[{}:,]/y;
  let i=0;
  const next = () => {
    while (i<s.length && /[ \r\n\t]/.test(s[i])) i++;
    if (i===s.length) return undefined;
    t.lastIndex=i;
    const m=t.exec(s);
    if (!m) fail('E_JSON');
    i=t.lastIndex; return m[0];
  };
  function object(depth) {
    if (depth>2) fail('E_SHAPE');
    const o=dict();
    let token=next();
    if(token==='}') return o;
    for(let count=0;;count++) {
      if(count>=128) fail('E_LIMIT');
      if(!token || token[0]!=='"') fail('E_JSON');
      const k=JSON.parse(token);
      if(!isKey(k)) fail('E_KEY');
      if(own(o,k)) fail('E_DUPLICATE');
      if(next()!==':') fail('E_JSON');
      const value=next();
      if(value==='{') o[k]=object(depth+1);
      else { if(!value || /^[},:]$/.test(value)) fail('E_JSON'); o[k]=JSON.parse(value); }
      token=next();
      if(token==='}') return o;
      if(token!==',') fail('E_JSON');
      token=next();
    }
  }
  if(next()!=='{') fail('E_JSON');
  const o=object(1);
  if(next()!==undefined) fail('E_JSON');
  return o;
}
function createSettings(schema) {
  const spec=exact(schema,['flags','v1Keys']);
  const flags=dict(), defaults=dict(), legacy=record(spec.v1Keys);
  const inputFlags=record(spec.flags), legacyDest=new Set();
  if (Object.keys(inputFlags).length===0 || Object.keys(inputFlags).length>64) fail('E_SCHEMA');
  for(const k of Object.keys(inputFlags)) {
    if(!k.includes('.')) fail('E_SCHEMA');
    const d=exact(inputFlags[k],['type','default','remote']);
    if(d.type!=='boolean' || typeof d.default!=='boolean' || typeof d.remote!=='boolean') fail('E_SCHEMA');
    flags[k]=d.remote; defaults[k]=d.default;
  }
  for(const k of Object.keys(legacy)) {
    const dest=legacy[k];
    if(typeof dest!=='string' || !own(flags,dest) || legacyDest.has(dest)) fail('E_SCHEMA');
    legacyDest.add(dest);
  }
  const recognized=new WeakSet();
  const requireState=(s)=>{ if(!recognized.has(s)) fail('E_STATE'); };
  function validatedMap(input, scope) {
    const values=record(input);
    for(const k of Object.keys(values)) {
      if(!own(flags,k) || (scope==='remote' && !flags[k])) fail('E_FLAG');
      if(typeof values[k]!=='boolean' && !(scope==='patch' && values[k]===null)) fail('E_VALUE');
    }
    return values;
  }
  const revision=(n)=>{ if(!Number.isSafeInteger(n) || n<0 || Object.is(n,-0)) fail('E_REVISION'); return n; };
  function state(local,remote,remoteRevision) {
    const s=Object.freeze({version:2,remoteRevision,local:frozen(local),remote:frozen(remote)});
    recognized.add(s); return s;
  }
  return Object.freeze({
    initial:()=>state(dict(),dict(),0),
    effective(s) { requireState(s); return frozen(Object.assign(dict(),defaults,s.remote,s.local)); },
    setLocal(s, patch) {
      requireState(s);
      const values=validatedMap(patch,'patch'), local=Object.assign(dict(),s.local);
      for(const k of Object.keys(values)) { if(values[k]===null) delete local[k]; else local[k]=values[k]; }
      return state(local,s.remote,s.remoteRevision);
    },
    acceptRemote(s, envelope) {
      requireState(s);
      const e=exact(envelope,['version','revision','flags']);
      if(e.version!==2) fail('E_VERSION');
      if(revision(e.revision)<=s.remoteRevision) fail('E_STALE');
      return state(s.local,validatedMap(e.flags,'remote'),e.revision);
    },
    exportState(s) { requireState(s); return JSON.stringify(s); },
    importState(text) {
      const parsed=parseSnapshot(text);
      if(parsed.version===1) {
        const v=exact(parsed,['version','flags']), values=record(v.flags), local=dict();
        for(const k of Object.keys(values)) {
          if(!own(legacy,k)) fail('E_FLAG');
          if(typeof values[k]!=='boolean') fail('E_VALUE');
          local[legacy[k]]=values[k];
        }
        return state(local,dict(),0);
      }
      if(parsed.version!==2) fail('E_VERSION');
      const v=exact(parsed,['version','remoteRevision','local','remote']);
      const r=revision(v.remoteRevision), local=validatedMap(v.local,'local'), remote=validatedMap(v.remote,'remote');
      if(r===0 && Object.keys(remote).length) fail('E_REVISION');
      return state(local,remote,r);
    }
  });
}
const EXAMPLE_SCHEMA=Object.freeze({
  flags:Object.freeze({
    'display.banner':Object.freeze({type:'boolean',default:false,remote:true}),
    'display.badge':Object.freeze({type:'boolean',default:true,remote:true}),
    'diagnostics.verbose':Object.freeze({type:'boolean',default:false,remote:false})
  }),
  v1Keys:Object.freeze({banner:'display.banner',badge:'display.badge',debug:'diagnostics.verbose'})
});
module.exports={createSettings,EXAMPLE_SCHEMA};
