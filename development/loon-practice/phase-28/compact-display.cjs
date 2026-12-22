/* Compact primary synthetic selector: no complete JSON AST. Independent P13 validator still required. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.CompactDisplay=factory();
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
  function scan(s,b,target,checks){
    utf8Count(s,b.maxBytes);
    var i=0,n=0,found=null;
    var selector=dict();
    checks.forEach(function(check){
      var trie=selector;
      check.path.forEach(function(k){var key=typeof k==='number'?'n'+k:'s'+k;
        if(!own(trie,key))trie[key]=dict();trie=trie[key];});
      trie.match=check;
    });
    function ws(){while(i<s.length&&' \t\r\n'.indexOf(s.charAt(i))!==-1)i++;}
    function string(decode){
      var start=i++,c,esc=false,j;
      while(i<s.length){
        c=s.charCodeAt(i++);
        if(c===34)return decode?(esc?JSON.parse(s.slice(start,i)):s.slice(start+1,i-1)):undefined;
        if(c<32)fault('invalid');
        if(c!==92)continue;
        esc=true;c=s.charAt(i++);
        if(c==='u'){
          if(i+4>s.length)fault('invalid');
          for(j=0;j<4;j++)if('0123456789abcdefABCDEF'.indexOf(s.charAt(i++))===-1)fault('invalid');
        }else if(!c||'"\\/bfnrt'.indexOf(c)===-1)fault('invalid');
      }
      fault('invalid');
    }
    function digit(c){return c>=48&&c<=57;}
    function digits(){var start=i;while(digit(s.charCodeAt(i)))i++;if(start===i)fault('invalid');}
    function number(){
      if(s.charAt(i)==='-')i++;
      if(s.charAt(i)==='0')i++;else digits();
      if(s.charAt(i)==='.'){i++;digits();}
      if(s.charAt(i)==='e'||s.charAt(i)==='E'){
        i++;if(s.charAt(i)==='-'||s.charAt(i)==='+')i++;digits();
      }
    }
    function node(depth,seek,probe,counter){
      ws();if(++n>b.maxNodes||depth>b.maxDepth)fault('limit');
      var c=s.charAt(i),v,type,field,childProbe,row,j=0,isTarget=seek&&depth===target.length;
      var match=probe&&probe.match;
      if(c==='"'){v=string(match&&match.type==='string');type='string';}
      else if(c==='{'||c==='['){
        var isArray=c==='[',closing=isArray?']':'}',seen=isArray?null:dict();
        type=isArray?'array':'object';
        var plan=isTarget&&isArray?{rows:[],removed:0}:null;
        i++;ws();
        if(s.charAt(i)!==closing)for(;;){
          if(isArray){
            if(j>=b.maxArray)fault('limit');
            if(plan){
              row={start:i,end:0,hit:false};var local={count:0},object=s.charAt(i)==='{';
              node(depth+1,false,object?selector:null,local);
              row.end=i;row.hit=object&&local.count===checks.length;
              if(row.hit)plan.removed++;
              plan.rows.push(row);
            }else{
              childProbe=probe&&probe['n'+j];
              node(depth+1,seek&&target[depth]===j,childProbe,counter);
            }
            j++;
          }else{
            if(s.charAt(i)!=='"')fault('invalid');
            field=string(true);
            if(forbidden(field))fault('key');
            if(own(seen,field))fault('duplicate');
            seen[field]=true;ws();if(s.charAt(i++)!==':')fault('invalid');
            childProbe=probe&&probe['s'+field];
            node(depth+1,seek&&target[depth]===field,childProbe,counter);
          }
          ws();if(s.charAt(i)!==',')break;i++;ws();
        }
        if(s.charAt(i++)!==closing)fault('invalid');
        if(plan)found=plan;
      }else if(s.slice(i,i+4)==='true'){i+=4;type='boolean';v=true;}
      else if(s.slice(i,i+5)==='false'){i+=5;type='boolean';v=false;}
      else if(s.slice(i,i+4)==='null'){i+=4;type='null';v=null;}
      else if(c==='-'||digit(s.charCodeAt(i))){number();type='number';}
      else fault('invalid');
      if(match&&counter&&match.type===type&&match.value===v)counter.count++;
    }
    node(0,true,null,null);ws();if(i!==s.length)fault('invalid');return found;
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
      var protect=list(c.protect,1,16).map(function(p){return {path:unique(path(p,1)),type:'boolean',value:false};});
      var target=scan(source,lim,targ,evidence.concat(protect));
      if(!target)return leave(true,'shape');
      var rows=target.rows, removed=target.removed;
      if(!removed)return leave(true,'unmodified');
      if(removed===rows.length)return leave(true,'all-removal');
      var i=0,start,j,lo,hi,cursor=0,parts=[];
      while(i<rows.length){
        if(!rows[i].hit){i++;continue;}
        start=i;for(j=i+1;j<rows.length&&rows[j].hit;j++);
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
