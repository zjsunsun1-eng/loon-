/* Bounded offline structure-only JSON comparison; no route or promotion inference. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory();
  else root.SchemaDiff=factory();
}(this,function(){
  'use strict';
  var freeze=Object.freeze, limitsDefault=freeze({maxSamples:32,maxNodes:16384,maxDepth:24,maxPaths:2048});
  var own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  var dict=function(){return Object.create(null);};
  function fail(code){var e=new Error(code);e.code=code;throw e;}
  function keys(o){
    if(typeof Object.getOwnPropertySymbols==='function'&&Object.getOwnPropertySymbols(o).length)fail('E_PROPERTY');
    return Object.getOwnPropertyNames(o);
  }
  function value(o,k){
    var d=Object.getOwnPropertyDescriptor(o,k);
    if(!d||!d.enumerable||!own(d,'value'))fail('E_PROPERTY');
    return d.value;
  }
  function plain(o) {
    if(!o || typeof o!=='object'||Array.isArray(o)||
       (Object.getPrototypeOf(o)!==null&&Object.getPrototypeOf(o)!==Object.prototype))fail('E_SHAPE');
  }
  function rec(o,allowed,required){
    plain(o);var out=dict();
    keys(o).forEach(function(k){if(allowed.indexOf(k)<0)fail('E_SHAPE');out[k]=value(o,k);});
    required.forEach(function(k){if(!own(out,k))fail('E_SHAPE');});
    return out;
  }
  function bounds(o){
    if(o===undefined)return limitsDefault;
    var b=rec(o,Object.keys(limitsDefault),[]),out=dict();
    Object.keys(limitsDefault).forEach(function(k){
      var n=own(b,k)?b[k]:limitsDefault[k];
      if(typeof n!=='number'||Math.floor(n)!==n||n<0||n>limitsDefault[k])fail('E_LIMIT');
      out[k]=n;
    });
    return out;
  }
  function array(a,cap){
    if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype)fail('E_SHAPE');
    if(a.length>cap)fail('E_LIMIT');
    if(keys(a).length!==a.length+1)fail('E_PROPERTY');
    return a.length;
  }
  function metadata(input){
    if(input===undefined)return null;
    var m=rec(input,['route','version'],[]),r={};
    Object.keys(m).sort().forEach(function(k){
      var s=m[k], cap=k==='route'?128:64;
      if(typeof s!=='string'||!s||s.length>cap||!/^[A-Za-z0-9_./:-]+$/.test(s)||s.indexOf('://')>=0)fail('E_META');
      r[k]=s;
    });
    return freeze(r);
  }
  function keyPath(k) {
    if(k.length>128 || /[\x00-\x1f\x7f]/.test(k) || k==='__proto__'||k==='prototype'||k==='constructor')fail('E_PROPERTY');
    return k.replace(/~/g,'~0').replace(/\//g,'~1').replace(/\*/g,'~2');
  }
  function declared(raw,map,cap){
    var out=dict();if(raw===undefined)return out;
    plain(raw);var ks=keys(raw);if(ks.length>cap)fail('E_LIMIT');
    ks.forEach(function(p){
      if(!own(map,p)||!own(map[p].types,'string'))fail('E_ENUM');
      var a=value(raw,p),n=array(a,32),labels=[],i,s;
      for(i=0;i<n;i++){
        s=value(a,String(i));
        if(typeof s!=='string'||s.length>64||!/^[A-Za-z0-9_.:-]+$/.test(s)||labels.indexOf(s)>=0)fail('E_ENUM');
        labels.push(s);
      }
      out[p]=freeze(labels.sort());
    });
    return out;
  }
  function side(input,b){
    var arg=rec(input,['samples','meta','enums'],['samples']), a=arg.samples;
    var n=array(a,b.maxSamples), map=dict(), nodes=0, mapSize=0, pending=[],i;
    if(n===0)fail('E_SAMPLES');
    function visit(v,p,parent,segment,depth){
      if(++nodes>b.maxNodes||depth>b.maxDepth)fail('E_LIMIT');
      var t=v===null?'null':Array.isArray(v)?'array':typeof v;
      if(['null','array','object','string','number','boolean'].indexOf(t)<0)fail('E_VALUE');
      if(t==='number'&&!isFinite(v))fail('E_VALUE');
      if(t==='string'&&v.length>65536)fail('E_LIMIT');
      if(!own(map,p)){
        if(++mapSize>b.maxPaths)fail('E_LIMIT');
        map[p]={types:dict(),present:0,objects:0,items:0,parent:parent,segment:segment,children:[]};
        if(parent!==null)map[parent].children.push(p);
      }
      var entry=map[p];entry.types[t]=1;entry.present++;
      if(t!=='array'&&t!=='object')return;
      if(pending.indexOf(v)>=0)fail('E_CYCLE');
      pending.push(v);
      if(t==='array'){
        var n=array(v,b.maxNodes-nodes),i;
        if(n>0)entry.items+=n;
        for(i=0;i<n;i++)visit(value(v,String(i)),p+'/*',p,'*',depth+1);
      }else{
        plain(v);entry.objects++;
        var ns=keys(v);
        if(ns.length>b.maxNodes-nodes)fail('E_LIMIT');
        ns.forEach(function(k){
          var seg=keyPath(k);visit(value(v,k),p+'/'+seg,p,seg,depth+1);
        });
      }
      pending.pop();
    }
    for(i=0;i<n;i++)visit(value(a,String(i)),'',null,'',0);
    Object.keys(map).forEach(function(p){
      var e=map[p];e.labels=freeze(Object.keys(e.types).sort());
      e.optional=e.parent!==null&&e.segment!=='*'&&e.present<map[e.parent].objects;
      e.children.sort();
    });
    return {n:n,map:map,mapSize:mapSize,nodes:nodes,meta:metadata(arg.meta),enums:declared(arg.enums,map,b.maxPaths)};
  }
  function same(a,b){return a.length===b.length&&a.every(function(k,i){return k===b[i];});}
  function candidate(path,src,other){
    var p=src[path].parent;
    if(p===null)return false;
    if(!own(other,p))return candidate(p,src,other);
    return src[path].segment==='*'?other[p].items>0:other[p].objects>0;
  }
  function compare(left,right,limits){
    try{
      var b=bounds(limits),a=side(left,b),z=side(right,b),am=a.map,zm=z.map;
      var union=dict(), changes=[],hyp=[],missing=[],added=[];
      Object.keys(am).concat(Object.keys(zm)).forEach(function(p){union[p]=true;});
      function change(kind,p,before,after){changes.push(freeze({kind:kind,path:p,before:before,after:after}));}
      Object.keys(union).sort().forEach(function(p){
        var x=am[p],y=zm[p];
        if(!x||!y){
          var present=x||y,src=x?am:zm,other=x?zm:am;
          if(candidate(p,src,other)){
            (x?missing:added).push(p);
            if(own(other,present.parent))change(x?'removed':'added',p,x?x.labels:null,y?y.labels:null);
          }
          return;
        }
        if(!same(x.labels,y.labels))change('types',p,x.labels,y.labels);
        if(x.optional!==y.optional)change('optionality',p,x.optional,y.optional);
        if(own(a.enums,p)&&own(z.enums,p)&&!same(a.enums[p],z.enums[p]))change('enum',p,a.enums[p],z.enums[p]);
      });
      // Use compact interned signatures. Never pair by field value, sibling position, or name resemblance.
      var intern=dict(), next=0, groups=dict();
      function sig(p,m){
        var e=m[p];
        if(e.signature)return e.signature;
        var k=JSON.stringify([e.labels,e.optional,e.children.map(function(c){return [m[c].segment,sig(c,m)];})]);
        if(!own(intern,k))intern[k]=++next;
        e.signature=intern[k];
        return e.signature;
      }
      function group(p,m,kind){
        var key=String(sig(p,m));
        if(!own(groups,key))groups[key]={from:[],to:[]};
        groups[key][kind].push(p);
      }
      missing.forEach(function(p){group(p,am,'from');});
      added.forEach(function(p){group(p,zm,'to');});
      Object.keys(groups).forEach(function(k){
        var g=groups[k];
        if(!g.from.length||!g.to.length)return;
        var single=g.from.length===1&&g.to.length===1;
        hyp.push(freeze({kind:single?(am[g.from[0]].parent===zm[g.to[0]].parent?'rename':'move'):'ambiguous',
          from:freeze(g.from),to:freeze(g.to)}));
      });
      hyp.sort(function(x,y){return x.from[0]<y.from[0]?-1:x.from[0]>y.from[0]?1:0;});
      return freeze({ok:true,oldMeta:a.meta,newMeta:z.meta,stats:freeze({oldSamples:a.n,newSamples:z.n,oldPaths:a.mapSize,newPaths:z.mapSize,oldNodes:a.nodes,newNodes:z.nodes}),
        changes:freeze(changes),hypotheses:freeze(hyp)});
    } catch(e){return freeze({ok:false,code:e.code||'E_INPUT'});}
  }
  return freeze({compare:compare});
}));
