/* Bounded synthetic display transform; no runtime jq, network, or resource access. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.GuardedDisplay=factory();
}(this,function(){
  'use strict';
  var freeze=Object.freeze,own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  var dict=function(){return Object.create(null);};
  var base=freeze({maxBytes:524288,maxDepth:32,maxNodes:16384,maxArray:4096});
  function fault(code){var e=new Error(code);e.code=code;throw e;}
  function forbidden(k){return k==='__proto__'||k==='prototype'||k==='constructor';}
  function keys(o){
    if(typeof Object.getOwnPropertySymbols==='function'&&Object.getOwnPropertySymbols(o).length)fault('contract');
    return Object.getOwnPropertyNames(o);
  }
  function data(o,k){
    var d=Object.getOwnPropertyDescriptor(o,k);
    if(!d||!own(d,'value')||!d.enumerable)fault('contract');return d.value;
  }
  function record(o,req,opt){
    if(!o||typeof o!=='object'||(Object.getPrototypeOf(o)!==null&&Object.getPrototypeOf(o)!==Object.prototype))fault('contract');
    var a=dict(),ks=keys(o);
    if(ks.length>req.length+opt.length)fault('contract');
    ks.forEach(function(k){if(req.indexOf(k)<0&&opt.indexOf(k)<0)fault('contract');a[k]=data(o,k);});
    req.forEach(function(k){if(!own(a,k))fault('contract');});return a;
  }
  function list(a,min,max){
    if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype||a.length>max||a.length<min||keys(a).length!==a.length+1)fault('contract');
    var r=[],i;for(i=0;i<a.length;i++)r.push(data(a,String(i)));return r;
  }
  function integer(n,max){return typeof n==='number'&&Math.floor(n)===n&&n>=0&&n<=max&&1/n!==-Infinity;}
  function path(a,min){
    return list(a,min,16).map(function(k){
      if(typeof k==='string'&&k.length<=128&&!forbidden(k)&&!/[\x00-\x1f\x7f]/.test(k))return k;
      if(integer(k,9007199254740991))return k;
      fault('contract');
    });
  }
  function bounded(x){
    if(x===undefined)return base;
    var o=record(x,[],Object.keys(base)),out=dict();
    Object.keys(base).forEach(function(k){
      var v=own(o,k)?o[k]:base[k];
      if(!integer(v,base[k]))fault('contract');out[k]=v;
    });
    return out;
  }
  function utf8Count(s,cap){
    if(typeof s!=='string')fault('input');
    if(s.length>cap)fault('limit');
    var n=0,i,x,y;
    for(i=0;i<s.length;i++){
      x=s.charCodeAt(i);
      if(x<128)n++;
      else if(x<2048)n+=2;
      else if(x>=55296&&x<=56319){
        y=s.charCodeAt(++i);if(!(y>=56320&&y<=57343))fault('unicode');n+=4;
      }else if(x>=56320&&x<=57343)fault('unicode');
      else n+=3;
      if(n>cap)fault('limit');
    }
  }
  function scan(s,b){
    utf8Count(s,b.maxBytes);
    var i=0,n=0;
    function ws(){while(i<s.length&&' \t\r\n'.indexOf(s.charAt(i))!==-1)i++;}
    function string(decode){
      var start=i++,c;
      while(i<s.length){
        c=s.charCodeAt(i++);
        if(c===34){
          // Validate all string escape grammar even when the string is not part of selection.
          var v;try{v=JSON.parse(s.slice(start,i));}catch(_){fault('invalid');}
          return decode?v:undefined;
        }
        if(c===92)i++;
      }
      fault('invalid');
    }
    function digit(c){return c>=48&&c<=57;}
    function digits(){
      var start=i;while(digit(s.charCodeAt(i)))i++;
      if(start===i)fault('invalid');
    }
    function number(){
      if(s.charAt(i)==='-')i++;
      if(s.charAt(i)==='0')i++;else digits();
      if(s.charAt(i)==='.'){i++;digits();}
      if(s.charAt(i)==='e'||s.charAt(i)==='E'){
        i++;if(s.charAt(i)==='-'||s.charAt(i)==='+')i++;digits();
      }
    }
    function node(depth){
      ws();if(++n>b.maxNodes||depth>b.maxDepth)fault('limit');
      var start=i,c=s.charAt(i),values,fields,v,key,type;
      if(c==='"'){string(false);type='string';}
      else if(c==='{'||c==='['){
        var isArray=c==='[',closing=isArray?']':'}';
        type=isArray?'array':'object';
        if(isArray)values=[];else fields=dict();
        i++;ws();
        if(s.charAt(i)!==closing)for(;;){
          if(isArray){
            if(values.length>=b.maxArray)fault('limit');
            values.push(node(depth+1));
          }else{
            if(s.charAt(i)!=='"')fault('invalid');
            key=string(true);
            if(forbidden(key))fault('key');
            if(own(fields,key))fault('duplicate');
            ws();if(s.charAt(i++)!==':')fault('invalid');
            fields[key]=node(depth+1);
          }
          ws();if(s.charAt(i)!==',')break;
          i++;ws();
        }
        if(s.charAt(i++)!==closing)fault('invalid');
      }else if(s.slice(i,i+4)==='true'){i+=4;type='boolean';v=true;}
      else if(s.slice(i,i+5)==='false'){i+=5;type='boolean';v=false;}
      else if(s.slice(i,i+4)==='null'){i+=4;type='null';v=null;}
      else if(c==='-'||digit(s.charCodeAt(i))){number();type='number';}
      else fault('invalid');
      return {type:type,start:start,end:i,fields:fields,values:values,value:v};
    }
    var r=node(0);ws();if(i!==s.length)fault('invalid');return r;
  }
  function at(node,p){
    for(var i=0;i<p.length;i++){
      var k=p[i];
      if(!node)return null;
      if(typeof k==='number'&&node.type==='array')node=node.values[k];
      else if(typeof k==='string'&&node.type==='object'&&own(node.fields,k))node=node.fields[k];
      else return null;
    }
    return node||null;
  }
  function edit(source,contract){
    function leave(ok,reason){return freeze({ok:ok,changed:false,body:source,removed:0,reason:reason});}
    try{
      var c=record(contract,['enabled','target','evidence','protect'],['limits']);
      if(typeof c.enabled!=='boolean')fault('contract');
      if(!c.enabled)return leave(true,'off');
      var targ=path(c.target,0), lim=bounded(c.limits), seen=dict();
      function unique(p){
        var k=JSON.stringify(p);if(own(seen,k))fault('contract');seen[k]=true;return p;
      }
      var evidence=list(c.evidence,2,16).map(function(proof){
        var q=record(proof,['path','value'],[]), v=q.value, type=v===null?'null':typeof v;
        if(['string','boolean','null'].indexOf(type)<0||(type==='string'&&v.length>128))fault('contract');
        return {path:unique(path(q.path,1)),type:type,value:v};
      });
      var protect=list(c.protect,1,16).map(function(p){return unique(path(p,1));});
      var target=at(scan(source,lim),targ);
      if(!target||target.type!=='array')return leave(true,'shape');
      var rows=target.values, marks=[], removed=0;
      rows.forEach(function(row){
        var hit=row.type==='object'&&protect.every(function(p){
          var n=at(row,p);return n&&n.type==='boolean'&&n.value===false;
        })&&evidence.every(function(p){
          var n=at(row,p.path);
          return n&&n.type===p.type&&(n.type==='string'?JSON.parse(source.slice(n.start,n.end)):n.value)===p.value;
        });
        marks.push(Boolean(hit));if(hit)removed++;
      });
      if(!removed)return leave(true,'unmodified');
      if(removed===rows.length)return leave(true,'all-removal');
      var i=0,start,j,lo,hi,cursor=0,parts=[];
      while(i<rows.length){
        if(!marks[i]){i++;continue;}
        start=i;for(j=i+1;j<rows.length&&marks[j];j++);
        if(j===rows.length){lo=rows[start-1].end;hi=rows[j-1].end;}
        else{lo=rows[start].start;hi=rows[j].start;}
        parts.push(source.slice(cursor,lo));cursor=hi;i=j;
      }
      parts.push(source.slice(cursor));
      return freeze({ok:true,changed:true,body:parts.join(''),removed:removed,reason:'explicit-promo'});
    }catch(e){return leave(false,e.code||'invalid');}
  }
  return freeze({edit:edit});
}));
