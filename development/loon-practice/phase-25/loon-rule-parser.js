/* Phase25 documented subset parser. It does not compile regexes or execute any rule/script. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.LoonRuleParser=factory();
}(this,function(){
  'use strict';
  var freeze=Object.freeze,own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  var dict=function(){return Object.create(null);};
  var ident=/^[A-Za-z_][A-Za-z0-9_]*$/;
  function bad(c){var e=new Error(c);e.code=c;throw e;}
  function plain(o){return o&&typeof o==='object'&&(Object.getPrototypeOf(o)===null||Object.getPrototypeOf(o)===Object.prototype);}
  function fields(o){
    if(!plain(o)||(typeof Object.getOwnPropertySymbols==='function'&&Object.getOwnPropertySymbols(o).length))bad('E_OPTIONS');
    return Object.getOwnPropertyNames(o);
  }
  function get(o,k){
    var d=Object.getOwnPropertyDescriptor(o,k);if(!d||!own(d,'value')||!d.enumerable)bad('E_OPTIONS');return d.value;
  }
  function deep(o){
    if(o&&typeof o==='object'){
      Object.keys(o).forEach(function(k){deep(o[k]);});freeze(o);
    }return o;
  }
  function literal(type,value){return {kind:'literal',type:type,value:value};}
  function groups(src){
    var count=0,depth=0,inClass=false,i,c;
    for(i=0;i<src.length;i++){
      c=src.charAt(i);
      if(c==='\\'){if(++i===src.length)bad('E_REGEX');continue;}
      if(inClass){if(c===']')inClass=false;continue;}
      if(c==='['){inClass=true;continue;}
      if(c==='('){
        if(++depth>32)bad('E_LIMIT');
        if(src.charAt(i+1)!=='?')count++;
        else if(!/^\(\?(?:[:=!]|<[=!])/.test(src.slice(i)))bad('E_UNSUPPORTED');
      }else if(c===')'&&--depth<0)bad('E_REGEX');
    }
    if(inClass||depth!==0)bad('E_REGEX');
    return count;
  }
  function regex(source,flags){
    if(!source||source.length>1024||!/^[ims]*$/.test(flags)||/(.).*\1/.test(flags))bad('E_REGEX');
    return {kind:'regex',source:source,flags:flags,groups:groups(source)};
  }
  function lexer(text){
    var out=[],i=0,n=text.length;
    function token(t,v){if(out.length>=256)bad('E_LIMIT');out.push({t:t,v:v});}
    function variable(){
      if(text.slice(i,i+2)!=='\${')bad('E_SYNTAX');
      var end=text.indexOf('}',i+2);if(end<0)bad('E_SYNTAX');
      var v=text.slice(i+2,end);i=end+1;return v;
    }
    while(i<n){
      var c=text.charAt(i),q=text.slice(i,i+2),m,p,flag,end,val,parts,ch,inClass;
      if(c===' '||c==='\t'){i++;continue;}
      if(q==='=='||q==='~='||q==='&&'||q==='||'){token(q);i+=2;continue;}
      if(q==='\${'){token('variable',variable());continue;}
      if('()[],|={}'.indexOf(c)>=0){token(c);i++;continue;}
      if(c==='"'){
        i++;parts=[];val='';end=false;
        while(i<n){
          ch=text.charAt(i++);
          if(ch==='"'){end=true;break;}
          if(ch==='\\'){
            ch=text.charAt(i++);
            if(ch==='$'&&text.charAt(i)==='{'){val+='\${';i++;}
            else if(ch==='"'||ch==='\\')val+=ch;
            else if(ch==='n')val+='\n';else if(ch==='r')val+='\r';else if(ch==='t')val+='\t';else bad('E_ESCAPE');
          }else if(ch==='$'&&text.charAt(i)==='{'){
            i--;if(val)parts.push(val);val='';parts.push({variable:variable()});
          }else val+=ch;
        }
        if(!end)bad('E_SYNTAX');
        if(parts.length){if(val)parts.push(val);token('template',parts);}else token('string',val);
        continue;
      }
      if(c.charCodeAt(0)===96){
        i++;val='';end=false;
        while(i<n){
          ch=text.charAt(i++);
          if(ch.charCodeAt(0)===96){
            if(text.charCodeAt(i)===96){i++;val+=ch;}
            else {end=true;break;}
          }else val+=ch;
        }
        if(!end)bad('E_SYNTAX');
        token('raw',val);continue;
      }
      if(c==='/'){
        p=++i;end=-1;inClass=false;
        while(i<n){
          ch=text.charAt(i++);
          if(ch==='\\'){i++;continue;}
          if(ch==='['&&!inClass)inClass=true;
          else if(ch===']'&&inClass)inClass=false;
          else if(ch==='/'&&!inClass){end=i-1;break;}
        }
        if(end<0)bad('E_REGEX');
        flag='';while(i<n&&/[A-Za-z]/.test(text.charAt(i)))flag+=text.charAt(i++);
        token('regex',regex(text.slice(p,end),flag));continue;
      }
      m=/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(text.slice(i));
      if(m){
        val=Number(m[0]);if(!isFinite(val)||(Math.floor(val)===val&&Math.abs(val)>9007199254740991)||1/val===-Infinity)bad('E_VALUE');
        token('number',val);i+=m[0].length;continue;
      }
      m=/^[A-Za-z_][A-Za-z0-9_.-]*/.exec(text.slice(i));
      if(!m)bad('E_SYNTAX');
      token('word',m[0]);i+=m[0].length;
    }
    out.push({t:'end'});return out;
  }
  function modern(text,dialect,types){
    var ts=lexer(text), pos=0,depth=0,phase,condition=null,trigger=null,actions=[],opts=[],known=dict(),guaranteed=dict();
    var script=dialect==='script-v2',optsSeen=dict();
    function is(t,v){return ts[pos].t===t&&(v===undefined||ts[pos].v===v);}
    function take(t,v){if(!is(t,v))bad('E_SYNTAX');return ts[pos++].v;}
    function accept(t,v){if(!is(t,v))return false;pos++;return true;}
    function variable(name,where){
      var scope='builtin',type,key,m;
      if(name==='url'||name==='request.method')type='string';
      else if(name==='response.status')type='number';
      else if((m=/^(request|response)\.header\['([!#$%&*+.^_|~A-Za-z0-9-]+)'\]$/.exec(name))){
        type='string|null';key=m[2].toLowerCase();name=m[1]+".header['"+key+"']";
      }else if(own(types,name)){scope='argument';type=types[name];}
      else if((m=/^([A-Za-z_][A-Za-z0-9_]*)\.(0|[1-9][0-9]*)$/.exec(name))){
        if(script||where!=='action'||!own(known,m[1])||!own(guaranteed,m[1])||Number(m[2])>known[m[1]])bad('E_CAPTURE');
        return {kind:'var',scope:'capture',name:name,type:'string',capture:m[1],index:Number(m[2])};
      }else bad('E_VARIABLE');
      if(scope==='builtin'&&phase!=='request'&&phase!=='response')bad('E_PHASE');
      if(name.indexOf('response.')===0&&phase==='request')bad('E_PHASE');
      var r={kind:'var',scope:scope,name:name,type:type};if(key!==undefined)r.header=key;return r;
    }
    function atom(where){
      if(is('number'))return literal('number',take('number'));
      if(is('string'))return literal('string',take('string'));
      if(is('raw'))return literal('string',take('raw'));
      if(is('word','true')||is('word','false'))return literal('boolean',take('word')==='true');
      if(accept('word','null'))return literal('null',null);
      if(is('variable'))return variable(take('variable'),where);
      if(is('regex'))return take('regex');
      if(is('template'))return {kind:'template',type:'string',parts:take('template').map(function(p){return typeof p==='string'?p:variable(p.variable,where);})};
      bad('E_VALUE');
    }
    function compare(){
      if(accept('(')){
        if(++depth>24)bad('E_LIMIT');var sub=or();take(')');depth--;return sub;
      }
      var left=atom('condition'),op=is('==')?'==':'~=',right,capture=null;take(op);right=atom('condition');
      if(op==='=='){
        if(!left.type||!right.type|| (left.type!==right.type&&
           !(left.type==='string|null'&&(right.type==='string'||right.type==='null'))&&
           !(right.type==='string|null'&&(left.type==='string'||left.type==='null'))))bad('E_TYPE');
      }else{
        if(left.type!=='string'&&left.type!=='string|null')bad('E_TYPE');
        if(right.kind!=='regex'&&!(right.kind==='var'&&right.scope==='argument'&&right.type==='string'))bad('E_TYPE');
        if(accept('word','as')){
          capture=take('word');
          if(script||right.kind!=='regex'||!ident.test(capture)||own(known,capture)||own(types,capture))bad('E_CAPTURE');
          known[capture]=right.groups;
        }
      }
      return {kind:'compare',op:op,left:left,right:right,capture:capture};
    }
    function and(){var x=compare();while(accept('&&'))x={kind:'and',left:x,right:compare()};return x;}
    function or(){var x=and();while(accept('||'))x={kind:'or',left:x,right:and()};return x;}
    function facts(node){
      if(node.kind==='compare'){
        var u=node.op==='~='&&node.left.kind==='var'&&node.left.name==='url';
        var set=dict();if(node.capture!==null)set[node.capture]=true;
        return {captures:set,guard:u,urls:u&&node.right.kind==='regex'?1:0};
      }
      var l=facts(node.left),r=facts(node.right),out=dict();
      Object.keys(l.captures).forEach(function(k){if(node.kind==='and'||own(r.captures,k))out[k]=true;});
      if(node.kind==='and')Object.keys(r.captures).forEach(function(k){out[k]=true;});
      return {captures:out,guard:node.kind==='and'?l.guard||r.guard:l.guard&&r.guard,urls:node.kind==='and'?l.urls+r.urls:0};
    }
    function value(){
      if(accept('[')){
        var vals=[];do{vals.push(atom('action'));}while(accept(','));
        take(']');return {kind:'array',items:vals};
      }
      if(script&&accept('{')){
        var refs=[],used=dict(),v;
        do{v=variable(take('variable'),'action');if(v.scope!=='argument'||own(used,v.name))bad('E_VARIABLE');used[v.name]=true;refs.push(v);}while(accept(','));
        take('}');return {kind:'bindings',items:refs};
      }
      return atom('action');
    }
    function fixed(v){return v.kind==='literal'&&v.type==='string';}
    function localRefs(v,groupsAllowed){
      var parts=v.kind==='template'?v.parts:v.kind==='literal'&&v.type==='string'?[v.value]:[];
      parts.forEach(function(p){if(typeof p!=='string')return;
        var re=/\$([0-9]+)/g,m;while((m=re.exec(p)))if(groupsAllowed===null||Number(m[1])>groupsAllowed)bad('E_CAPTURE');
      });
    }
    function validate(name,args,info){
      var sig,row;
      if(script){
        if(name!=='script'||args.length<1||args.length>2||!fixed(args[0])||!args[0].value||
           (args.length===2&&!fixed(args[1])&&args[1].kind!=='bindings'))bad('E_ACTION');
        return;
      }
      if(name==='url.replace')sig=['string'];
      else if(name==='redirect')sig=['number','string'];
      else if(name==='reject')sig=args.length===2?['number','string']:['number'];
      else if(/^(?:reject_img|reject_dict|reject_array|reject_video)$/.test(name))sig=['number'];
      else if((row=/^(request|response)\.(header|body|json)\.(set|add|del|delete|replace|jq|jq_file)$/.exec(name))){
        if(row[1]!==phase)bad('E_PHASE');
        if(row[2]==='header'&&/^(set|add)$/.test(row[3]))sig=['string','string'];
        else if(row[2]==='header'&&row[3]==='del')sig=['string'];
        else if(row[2]==='header'&&row[3]==='replace')sig=['string','regex','replacement'];
        else if(row[2]==='body'&&row[3]==='replace')sig=['regex','replacement'];
        else if(row[2]==='json'&&/^(add|replace)$/.test(row[3]))sig=['string','any'];
        else if(row[2]==='json'&&/^(delete|jq|jq_file)$/.test(row[3]))sig=['string'];
      }
      if(!sig||sig.length!==args.length)bad('E_ACTION');
      if(/^(?:url\.replace|redirect|reject)/.test(name)&&phase!=='request')bad('E_PHASE');
      if((name==='redirect'||name==='url.replace')&&info.urls!==1)bad('E_GUARD');
      if(name==='redirect'&&(args[0].kind!=='literal'||[302,307].indexOf(args[0].value)<0))bad('E_TYPE');
      if(name.indexOf('reject')===0&&(args[0].kind!=='literal'||Math.floor(args[0].value)!==args[0].value||args[0].value<100||args[0].value>599))bad('E_TYPE');
      function scalar(v,i,values){
        var s=sig[i];
        if(s==='regex'){if(v.kind!=='regex')bad('E_TYPE');}
        else if(s==='replacement'){if(v.type!=='string')bad('E_TYPE');localRefs(v,values[i-1].groups);}
        else if(s==='any'){if(!v.type)bad('E_TYPE');localRefs(v,null);}
        else if(v.type!==s)bad('E_TYPE');
        else if(/^(url\.replace|redirect)$/.test(name))localRefs(v,null);
      }
      if(args.some(function(x){return x.kind==='array';})){
        if(!row||/^(jq|jq_file)$/.test(row[3])||!args.every(function(x){return x.kind==='array'&&x.items.length===args[0].items.length;}))bad('E_ACTION');
        args[0].items.forEach(function(_,i){var vals=args.map(function(x){return x.items[i];});vals.forEach(function(v,j){scalar(v,j,vals);});});
      }else args.forEach(function(v,i){scalar(v,i,args);});
    }
    phase=take('word');
    var http=phase==='request'||phase==='response';
    if(http){take('word','if');condition=or();}
    else if(script&&phase==='cron'){
      trigger=atom('condition');if(!fixed(trigger)&&!(trigger.kind==='var'&&trigger.type==='string'))bad('E_TYPE');
    }else if(!script||(phase!=='generic'&&phase!=='network-changed'))bad('E_PHASE');
    take('word','then');
    var info=condition?facts(condition):{guard:false,urls:0,captures:dict()};
    guaranteed=info.captures;
    if(script&&phase==='response'&&!info.guard)bad('E_GUARD');
    do{
      if(actions.length>=32)bad('E_LIMIT');
      var name=take('word'),args=[];take('(');
      if(!is(')'))do{args.push(value());}while(accept(','));
      take(')');validate(name,args,info);actions.push({name:name,args:args});
    }while(!script&&accept('|'));
    if(script&&accept('word','with')){
      do{
        var k=take('word');take('=');var v=atom('option');
        if(own(optsSeen,k))bad('E_OPTION');optsSeen[k]=true;
        if(k==='tag'||k==='img_url'){if(!fixed(v))bad('E_OPTION');}
        else if(k==='requires_body'||k==='binary_body_mode'){if(!http||v.kind!=='literal'||v.type!=='boolean')bad('E_OPTION');}
        else if(k==='enable'||k==='debug'){if(v.type!=='boolean')bad('E_OPTION');}
        else if(k==='timeout'){
          if(!(v.kind==='var'&&v.scope==='argument'&&(v.type==='number'||v.type==='string'))&&
             !(v.kind==='literal'&&v.type==='number'&&v.value>0))bad('E_OPTION');
        }else bad('E_OPTION');
        opts.push({name:k,value:v});
      }while(accept(','));
    }
    take('end');
    return {kind:script?'script':'rewrite',phase:phase,condition:condition,actions:actions,options:opts,trigger:trigger};
  }

  function split(text,separator){
    var out=[],start=0,i,c,q=false,braces=0;
    for(i=0;i<text.length;i++){
      c=text.charAt(i);
      if(c==='\\'){i++;continue;}
      if(c==='"'){q=!q;continue;}
      if(q)continue;
      if(c==='{')braces++;
      else if(c==='}'&&--braces<0)bad('E_SYNTAX');
      if(!braces&&(separator===','?c===',':c===' '||c==='\t')){
        var v=text.slice(start,i).trim();if(v||separator===',')out.push(v);start=i+1;
      }
    }
    if(q||braces)bad('E_SYNTAX');
    var last=text.slice(start).trim();if(last||separator===',')out.push(last);
    if(out.length>64)bad('E_LIMIT');
    return out;
  }
  function fixedText(s){
    if(s.charAt(0)!=='"')return s;
    var t=lexer(s);
    if(t.length!==2||t[0].t!=='string')bad('E_VALUE');
    return t[0].v;
  }
  function argument(text){
    var m=/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(text);if(!m)bad('E_SYNTAX');
    var list=split(m[2],','),control=list.shift(),properties=dict(),rawVals=[],options=[];
    if(['input','select','switch'].indexOf(control)<0)bad('E_UNSUPPORTED');
    list.forEach(function(p){
      var kv=/^(type|tag|desc)\s*=(.*)$/.exec(p);
      if(kv){if(own(properties,kv[1]))bad('E_OPTION');properties[kv[1]]=fixedText(kv[2].trim());}
      else {if(Object.keys(properties).length||p==='')bad('E_VALUE');rawVals.push(p);}
    });
    var type=own(properties,'type')?properties.type.toLowerCase():control==='switch'?'boolean':'string';
    if(control==='switch'?type!=='boolean':['string','number'].indexOf(type)<0)bad('E_TYPE');
    if((control==='input'&&rawVals.length>1)||(control==='switch'&&rawVals.length!==1)||(control==='select'&&!rawVals.length))bad('E_VALUE');
    var values=rawVals.map(function(p){
      if(type==='string')return fixedText(p);
      if(type==='boolean'){if(p!=='true'&&p!=='false')bad('E_TYPE');return p==='true';}
      var n=lexer(p);if(n.length!==2||n[0].t!=='number')bad('E_TYPE');return n[0].v;
    });
    ['tag','desc'].forEach(function(k){if(own(properties,k))options.push({name:k,value:properties[k]});});
    return {kind:'argument',name:m[1],control:control,type:type,values:values,
      hasDefault:values.length>0,defaultValue:values.length?values[0]:null,options:options};
  }
  function legacyRewrite(text){
    // URL token is separate from operand splitting: regex quotes/braces aren't config delimiters here.
    var m=/^(\S+)[ \t]+(\S+)(?:[ \t]+(.*))?$/.exec(text.trim());
    if(!m)bad('E_SYNTAX');
    var phase=m[2].indexOf('response-')===0?'response':'request',arity={
      'header-add':2,'header-del':1,'response-header-add':2,'response-header-del':1,
      'request-body-json-del':1,'response-body-json-del':1
    };
    if(!own(arity,m[2]))bad('E_UNSUPPORTED');
    var values=split(m[3]||'',' ');
    if(values.length!==arity[m[2]])bad('E_ACTION');
    return {kind:'legacy-rewrite',phase:phase,pattern:regex(m[1],''),action:{name:m[2],args:values}};
  }
  function legacyScript(text,types){
    var m=/^http-(request|response)[ \t]+(\S+)[ \t]+(.+)$/.exec(text.trim());
    if(!m)bad('E_UNSUPPORTED');
    var raw=split(m[3],','), opts=[], parsed=dict();
    raw.forEach(function(field){
      var kv=/^([a-z-]+)\s*=\s*(.+)$/.exec(field);if(!kv)bad('E_OPTION');
      var k=kv[1],v=kv[2],node;
      if(own(parsed,k))bad('E_OPTION');
      if(k==='script-path'||k==='tag'||k==='img-url')node=literal('string',fixedText(v));
      else if(k==='argument'){
        if(v.charAt(0)==='{'){
          if(v.charAt(v.length-1)!=='}')bad('E_VALUE');
          var used=dict(),refs=split(v.slice(1,-1),',').map(function(name){
            if(!own(types,name)||own(used,name))bad('E_VARIABLE');used[name]=true;
            return {kind:'var',scope:'argument',name:name,type:types[name]};
          });
          node={kind:'bindings',items:refs};
        }else node=literal('string',fixedText(v));
      }else if(['requires-body','binary-body-mode','enable','enabled','debug'].indexOf(k)>=0){
        var binding=/^\{([A-Za-z_][A-Za-z0-9_]*)\}$/.exec(v);
        if(v==='true'||v==='false')node=literal('boolean',v==='true');
        else if(binding&&/^(enable|enabled|debug)$/.test(k)&&types[binding[1]]==='boolean')node={kind:'var',scope:'argument',name:binding[1],type:'boolean'};
        else bad('E_OPTION');
      }else if(k==='timeout'){
        var num=lexer(v);if(num.length!==2||num[0].t!=='number'||num[0].v<=0)bad('E_OPTION');node=literal('number',num[0].v);
      }else bad('E_OPTION');
      parsed[k]=node;opts.push({name:k,value:node});
    });
    if(!own(parsed,'script-path')||!parsed['script-path'].value||(own(parsed,'enable')&&own(parsed,'enabled')))bad('E_OPTION');
    return {kind:'legacy-script',phase:m[1],pattern:regex(m[2],'i'),options:opts};
  }
  function parse(raw,options){
    try {
      if(typeof raw!=='string'||!raw.trim()||/[\r\n\x00]/.test(raw))bad('E_INPUT');
      if(raw.length>8192)bad('E_LIMIT');
      var keys=fields(options);if(keys.some(function(k){return k!=='dialect'&&k!=='types';}))bad('E_OPTIONS');
      var mode=get(options,'dialect'), types=dict();
      if(own(options,'types')){
        var t=get(options,'types'), kk=fields(t);if(kk.length>256)bad('E_LIMIT');
        kk.forEach(function(k){
          var tp=get(t,k);if(!ident.test(k)||['boolean','string','number'].indexOf(tp)<0||k==='url')bad('E_OPTIONS');
          types[k]=tp;
        });
      }
      var ast;
      if(mode==='rewrite-v2'||mode==='script-v2')ast=modern(raw,mode,types);
      else if(mode==='argument')ast=argument(raw);
      else if(mode==='rewrite-legacy')ast=legacyRewrite(raw);
      else if(mode==='script-legacy')ast=legacyScript(raw,types);
      else bad('E_DIALECT');
      return freeze({ok:true,raw:raw,ast:deep(ast)});
    }catch(e){return freeze({ok:false,raw:raw,code:e.code||'E_INPUT'});}
  }
  return freeze({parse:parse});
}));
