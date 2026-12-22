/* Phase 18 experimental pure argument adapter. No Loon, network, or storage side effects. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  else root.LoonParameterAdapter = api;
}(this, function () {
  'use strict';
  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var dict = function () { return Object.create(null); };
  var freeze = Object.freeze;
  var allowedName = /^[a-z][a-z0-9_-]*(?:\.[a-z][a-z0-9_-]*)*$/i;
  var reserved = /(?:^|\.)(?:__proto__|prototype|constructor)(?:\.|$)/i;
  var maxText = 131072;
  function fail(code) { var e = new Error(code); e.code = code; throw e; }
  function rejection(e) { return freeze({ok:false,code:e.code || 'E_INPUT'}); }
  function record(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) fail('E_SHAPE');
    var p=Object.getPrototypeOf(raw), names=Object.getOwnPropertyNames(raw), out=dict();
    if (p!==null && p!==Object.prototype) fail('E_SHAPE');
    if (typeof Object.getOwnPropertySymbols==='function' && Object.getOwnPropertySymbols(raw).length) fail('E_KEY');
    if (names.length>64) fail('E_LIMIT');
    names.sort().forEach(function(k) {
      if (!allowedName.test(k) || reserved.test(k) || k.length>96) fail('E_KEY');
      var d=Object.getOwnPropertyDescriptor(raw,k);
      if (!d || !d.enumerable || !has(d,'value')) fail('E_PROPERTY');
      out[k]=d.value;
    });
    return out;
  }
  function parseFlat(s) {
    if(typeof s!=='string') fail('E_SHAPE');
    if(s.length>maxText) fail('E_LIMIT');
    // Native parser validates grammar; narrow lexer then prevents duplicate decoded keys.
    var parsed; try { parsed=JSON.parse(s); } catch (e) { fail('E_JSON'); }
    var out=record(parsed), re=/"(?:[^"\\\u0000-\u001F]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/g, m, seen=dict();
    Object.keys(out).forEach(function(k){ if(out[k]!==null && typeof out[k]==='object') fail('E_VALUE'); });
    while((m=re.exec(s))) {
      if(!/^[ \t\r\n]*:/.test(s.slice(re.lastIndex))) continue;
      var k=JSON.parse(m[0]);
      if(has(seen,k)) fail('E_DUPLICATE');
      seen[k]=true;
    }
    return out;
  }
  function valid(d,x) {
    if(x===null) return d.nullable===true;
    return d.type==='boolean' ? typeof x==='boolean'
      : d.type==='enum' ? typeof x==='string' && d.values.indexOf(x)!==-1
      : d.type==='string' ? typeof x==='string' && x.length<=256
      : typeof x==='number' && Math.abs(x)<=9007199254740991 && Math.floor(x)===x && 1/x!==-Infinity;
  }
  function schema(raw) {
    var out=record(raw);
    Object.keys(out).forEach(function(k){
      var d=record(out[k]);
      if (Object.keys(d).some(function(n){return ['type','default','nullable','values'].indexOf(n)<0;})) fail('E_SCHEMA');
      if (!has(d,'default') || ['boolean','integer','string','enum'].indexOf(d.type)<0 ||
          (has(d,'nullable') && typeof d.nullable!=='boolean') || (d.type!=='enum' && has(d,'values'))) fail('E_SCHEMA');
      if(d.type==='enum') {
        if(!Array.isArray(d.values) || d.values.length<1 || d.values.length>32) fail('E_SCHEMA');
        var labels=[], i, item;
        for(i=0;i<d.values.length;i++) {
          item=Object.getOwnPropertyDescriptor(d.values,String(i));
          if(!item || !has(item,'value') || typeof item.value!=='string' || item.value.length>256 || labels.indexOf(item.value)>=0) fail('E_SCHEMA');
          labels.push(item.value);
        }
        d.values=freeze(labels);
      }
      if(!valid(d,d.default)) fail('E_SCHEMA');
      out[k]=freeze(d);
    });
    return freeze(out);
  }
  function create(s1,s2,renames) {
    var specs={1:schema(s1),2:schema(s2)}, fwd=record(renames===undefined?dict():renames), back=dict();
    Object.keys(fwd).forEach(function(k) {
      var n=fwd[k];
      if(typeof n!=='string' || !has(specs[1],k) || has(specs[2],k) || !has(specs[2],n) ||
          has(specs[1],n) || has(back,n) || specs[1][k].type!==specs[2][n].type) fail('E_SCHEMA');
      back[n]=k;
    });
    var products = typeof WeakSet === 'function' ? new WeakSet() : null;
    // WeakSet is runtime-required for non-retaining identity; no new language syntax.
    if(!products) fail('E_ENGINE');
    function result(version,values) { var out=freeze({ok:true,version:version,values:freeze(values)}); products.add(out); return out; }
    function checked(r) { if(!r || !products.has(r)) fail('E_STATE'); }
    function decode(raw,mode) {
      try {
        if(mode!=='typed-v2' && mode!=='legacy-json') fail('E_MODE');
        var v=mode==='typed-v2'?2:1, values=raw===undefined?dict():mode==='typed-v2'?record(raw):parseFlat(raw);
        Object.keys(values).forEach(function(k){
          if(!has(specs[v],k)) fail('E_KEY');
          if(!valid(specs[v][k],values[k])) fail('E_VALUE');
        });
        return result(v,values);
      } catch(e) { return rejection(e); }
    }
    function migrate(r, target) {
      try {
        checked(r);
        if(target!==1 && target!==2) fail('E_VERSION');
        if(target===r.version) return r;
        var values=dict(), from=specs[r.version], to=specs[target], map=target===2?fwd:back;
        Object.keys(from).forEach(function(k){
          var n=has(map,k)?map[k]:k, present=has(r.values,k);
          if(!has(to,n)) { if(present) fail('E_LOSS'); return; }
          var value=present?r.values[k]:from[k].default;
          if(from[k].type!==to[n].type || !valid(to[n],value)) fail('E_LOSS');
          if(present || value!==to[n].default) values[n]=value;
        });
        return result(target,record(values));
      } catch(e) { return rejection(e); }
    }
    return freeze({
      decode:decode,migrate:migrate,
      effective:function(r){
        try {
          checked(r);
          var o=dict(), desc=specs[r.version];
          Object.keys(desc).forEach(function(k){o[k]=has(r.values,k)?r.values[k]:desc[k].default;});
          return freeze({ok:true,version:r.version,values:freeze(o)});
        } catch(e) { return rejection(e); }
      },
      encodeLegacy:function(r){
        var old=migrate(r,1);
        if(!old.ok) return old;
        var text=JSON.stringify(old.values);
        return text.length<=maxText?freeze({ok:true,text:text}):freeze({ok:false,code:'E_LIMIT'});
      }
    });
  }
  return freeze({create:create});
}));
