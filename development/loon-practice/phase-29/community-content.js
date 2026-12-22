/* Community announcements archive: isolated synthetic protocol ONLY. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory();
  else root.CommunityArchive=factory();
}(this,function(){
  'use strict';
  var freeze=Object.freeze,own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  var dict=function(){return Object.create(null);};
  var base=freeze({maxBytes:524288,maxDepth:32,maxNodes:16384,maxArray:4096,maxLine:32768,maxLines:4096});
  function fault(code){var e=new Error(code);e.code=code;throw e;}
  function forbidden(k){return k==='__proto__'||k==='prototype'||k==='constructor';}
  function options(raw){
    if(!raw||typeof raw!=='object'||(Object.getPrototypeOf(raw)!==Object.prototype&&Object.getPrototypeOf(raw)!==null)||
       (typeof Object.getOwnPropertySymbols==='function'&&Object.getOwnPropertySymbols(raw).length))fault('config');
    var out={events:false,archives:false,version:undefined};
    Object.getOwnPropertyNames(raw).forEach(function(k){
      var d=Object.getOwnPropertyDescriptor(raw,k);
      if(!own(out,k)||!d||!d.enumerable||!own(d,'value')||
        (k==='version'?typeof d.value!=='number':typeof d.value!=='boolean'))fault('config');
      out[k]=d.value;
    });
    if(!own(raw,'version'))fault('config');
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
  function scan(s,b,counter){
    if(!counter)utf8Count(s,b.maxBytes);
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
      ws();if((counter?++counter.nodes:++n)>b.maxNodes||depth>b.maxDepth)fault('limit');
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

  // Scope labels and exact evidence only. No ad/key heuristics, URL inference, or coercion.
  var textProof=freeze([
    [['kind'],'partner-offer'],[['placement'],'partner-rail'],
    [['campaign','disclosure'],'paid-placement'],[['campaign','source'],'community-board']
  ]);
  function exactString(s,n,value){
    return !!n&&n.type==='string'&&JSON.parse(s.slice(n.start,n.end))===value;
  }
  function knownFields(row,required,optional){
    if(!row||row.type!=='object')return false;
    var fields=row.fields;
    return required.every(function(k){return own(fields,k);})&&Object.keys(fields).every(function(k){
      return required.indexOf(k)>=0||optional.indexOf(k)>=0;
    });
  }
  function target(s,row){
    if(!knownFields(row,['kind','placement','campaign','safety','navigation','images','comments'],['id','title']))return false;
    if(['id','title'].some(function(k){return own(row.fields,k)&&row.fields[k].type!=='string';}))return false;
    if(!knownFields(at(row,['campaign']),['disclosure','source'],[])||
       !knownFields(at(row,['safety']),['official','emergency'],[]))return false;
    if(!textProof.every(function(p){return exactString(s,at(row,p[0]),p[1]);}))return false;
    var official=at(row,['safety','official']), emergency=at(row,['safety','emergency']),
      nav=at(row,['navigation']), images=at(row,['images']), comments=at(row,['comments']);
    return !!(official&&official.type==='boolean'&&official.value===false&&
      emergency&&emergency.type==='boolean'&&emergency.value===false&&
      nav&&nav.type==='null'&&images&&images.type==='array'&&!images.values.length&&
      comments&&comments.type==='null');
  }
  function finish(source,cuts,removed){
    if(!removed)return freeze({ok:true,changed:false,body:source,removed:0,reason:'unmodified'});
    cuts.sort(function(a,b){return a[0]-b[0];});
    var parts=[],prev=0;
    cuts.forEach(function(x){parts.push(source.slice(prev,x[0]));prev=x[1];});
    parts.push(source.slice(prev));
    return freeze({ok:true,changed:true,body:parts.join(''),removed:removed,reason:'explicit-partner'});
  }
  function json(source,flags){
    var root=scan(source,base), cuts=[], count=0;
    ['events','archives'].forEach(function(stream){
      if(!flags[stream])return;
      var arr=at(root,[stream]);
      if(!arr||arr.type!=='array')fault('shape');
      var rows=arr.values, marks=[], n=0;
      rows.forEach(function(row){var remove=target(source,row);marks.push(remove);if(remove)n++;});
      if(!n)return;
      if(n===rows.length)fault('all-removal');
      count+=n;
      for(var i=0,j;i<rows.length;i=j){
        if(!marks[i]){j=i+1;continue;}
        for(j=i+1;j<rows.length&&marks[j];j++);
        cuts.push(j===rows.length?[rows[i-1].end,rows[j-1].end]:[rows[i].start,rows[j].start]);
      }
    });
    return finish(source,cuts,count);
  }
  function framed(source,flags){
    utf8Count(source,base.maxBytes);
    var cursor=0,end,upto,raw,node,name,row,cut=[],lines=0,ctx={nodes:0}, stats={
      events:{rows:0,cut:0},archives:{rows:0,cut:0}
    };
    while(cursor<source.length){
      if(++lines>base.maxLines)fault('limit');
      end=source.indexOf('\n',cursor);
      if(end<0)fault('truncated');
      upto=end>cursor&&source.charAt(end-1)==='\r'?end-1:end;
      if(upto-cursor>base.maxLine)fault('limit');
      raw=source.slice(cursor,upto);
      if(raw.indexOf('\r')!==-1)fault('invalid');
      if(!/^[ \t]*$/.test(raw)){
        node=scan(raw,base,ctx);
        var stream=at(node,['stream']);
        name=exactString(raw,stream,'events')?'events':exactString(raw,stream,'archives')?'archives':null;
        row=at(node,['record']);
        if(name&&flags[name]&&knownFields(node,['stream','record'],[])&&row&&row.type==='object'){
          stats[name].rows++;
          if(target(raw,row)){stats[name].cut++;cut.push([cursor,end+1]);}
        }
      }
      cursor=end+1;
    }
    ['events','archives'].forEach(function(s){
      if(stats[s].cut&&stats[s].cut===stats[s].rows)fault('all-removal');
    });
    return finish(source,cut,cut.length);
  }
  function edit(source,config){
    var pass=function(ok,reason){return freeze({ok:ok,changed:false,body:source,removed:0,reason:reason});};
    try{
      var f=options(config);
      if(f.version!==1&&f.version!==2)return pass(true,'unknown-version');
      if(!f.events&&!f.archives)return pass(true,'off');
      return f.version===1?json(source,f):framed(source,f);
    }catch(e){return pass(false,e.code||'invalid');}
  }
  return freeze({edit:edit});
}));
