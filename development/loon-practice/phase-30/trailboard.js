/* TrailBoard trail conditions: isolated lab-only, no real interception or external access. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module&&module.exports)module.exports=factory();
 else root.TrailBoard=factory();
}(this,function(){
 'use strict';
 var freeze=Object.freeze,own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
 var dict=function(){return Object.create(null);};
 var ROUTE='https://trail.example/lab/conditions';
 var limits=freeze({maxBytes:262144,maxDepth:32,maxNodes:16384,maxArray:4096});
 function fault(code){var e=new Error(code);e.code=code;throw e;}
 function forbidden(k){return k==='__proto__'||k==='prototype'||k==='constructor';}
 function slot(o,k){
  var d=o&&Object.getOwnPropertyDescriptor(o,k);
  return d&&d.enumerable&&own(d,'value')?d.value:undefined;
 }
 function plain(o){
  return o&&typeof o==='object'&&(Object.getPrototypeOf(o)===null||Object.getPrototypeOf(o)===Object.prototype);
 }
 function mask(o){
  var f={events:false,rail:false};
  if(o===undefined)return f;
  if(!plain(o)||(typeof Object.getOwnPropertySymbols==='function'&&Object.getOwnPropertySymbols(o).length))fault('config');
  Object.getOwnPropertyNames(o).forEach(function(k){
   if(!own(f,k)||typeof slot(o,k)!=='boolean')fault('config');f[k]=slot(o,k);
  });
  return f;
 }
 function mime(v){return typeof v==='string'&&/^application\/json(?:[ \t]*;[ \t]*charset[ \t]*=[ \t]*(?:utf-8|"utf-8"))?(?![\s\S])/i.test(v);}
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

  function fields(node,required,optional){
    if(!node||node.type!=='object')return false;
    return required.every(function(k){return own(node.fields,k);})&&Object.keys(node.fields).every(function(k){
      return required.indexOf(k)!==-1||optional.indexOf(k)!==-1;
    });
  }
  function strict(s,node,type,value){
    return !!node&&node.type===type&&(type==='string'?JSON.parse(s.slice(node.start,node.end)):node.value)===value;
  }
  function removable(s,row){
    if(!fields(row,['type','channel','proof','safety','navigation','mapTiles','commentThread'],['id','title']))return false;
    if(['id','title'].some(function(k){return own(row.fields,k)&&row.fields[k].type!=='string';}))return false;
    if(!fields(at(row,['proof']),['paid','disclosure'],[])||!fields(at(row,['safety']),['closure','emergency'],[]))return false;
    var tiles=at(row,['mapTiles']);
    return strict(s,at(row,['type']),'string','placement')&&strict(s,at(row,['channel']),'string','funding-carousel')&&
      strict(s,at(row,['proof','paid']),'boolean',true)&&strict(s,at(row,['proof','disclosure']),'string','trailboard-sponsor')&&
      strict(s,at(row,['safety','closure']),'boolean',false)&&strict(s,at(row,['safety','emergency']),'boolean',false)&&
      strict(s,at(row,['navigation']),'null',null)&&!!tiles&&tiles.type==='array'&&!tiles.values.length&&
      strict(s,at(row,['commentThread']),'null',null);
  }
  function edit(input,opts){
    var source;
    function leave(ok,reason){return freeze({ok:ok,changed:false,body:source,removed:0,reason:reason});}
    try{
      source=slot(input,'body');
      var f=mask(opts);
      if(!f.events&&!f.rail)return leave(true,'off');
      if(!plain(input)||slot(input,'url')!==ROUTE||slot(input,'method')!=='GET'||slot(input,'status')!==200||
        slot(input,'complete')!==true||!mime(slot(input,'mimeType')))return leave(true,'scope');
      var root=scan(source,limits), removed=0,cuts=[];
      [f.events?['conditions','events']:null,f.rail?['rail']:null].forEach(function(p){
        if(!p)return;
        var list=at(root,p);if(!list||list.type!=='array')fault('shape');
        var rows=list.values,marks=[],n=0,i,j;
        rows.forEach(function(r){var hit=removable(source,r);marks.push(hit);if(hit)n++;});
        if(!n)return;
        if(n===rows.length)fault('all-removal');
        removed+=n;
        for(i=0;i<rows.length;i=j){
          if(!marks[i]){j=i+1;continue;}
          for(j=i+1;j<rows.length&&marks[j];j++);
          cuts.push(j===rows.length?[rows[i-1].end,rows[j-1].end]:[rows[i].start,rows[j].start]);
        }
      });
      if(!removed)return leave(true,'unmodified');
      cuts.sort(function(a,b){return a[0]-b[0];});
      var parts=[],cursor=0;
      cuts.forEach(function(c){parts.push(source.slice(cursor,c[0]));cursor=c[1];});
      parts.push(source.slice(cursor));
      return freeze({ok:true,changed:true,body:parts.join(''),removed:removed,reason:'explicit-sponsor'});
    }catch(e){return leave(e.code==='shape'||e.code==='all-removal',e.code||'invalid');}
  }
  return freeze({edit:edit,ROUTE:ROUTE});
}));
