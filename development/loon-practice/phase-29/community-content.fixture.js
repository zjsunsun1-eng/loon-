/* Public-contract development cases, not an independent oracle. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory(require('./community-content.js'));
  else root.communityContentFixture=factory(root.CommunityArchive);
}(this,function(api){
  'use strict';
  var checks=[];
  function test(name,pass){if(!pass)throw Error('FAIL '+name);checks.push(name);}
  function edit(s,v,e,a){return api.edit(s,{version:v,events:!!e,archives:!!a});}
  function no(r,s,ok,reason){return r.ok===ok&&!r.changed&&r.body===s&&r.removed===0&&r.reason===reason;}
  var p='{"id":"promo","title":"伙伴声援","kind":"partner-offer","placement":"partner-rail","campaign":{"disclosure":"paid-placement","source":"community-board"},"safety":{"official":false,"emergency":false},"navigation":null,"images":[],"comments":null}';
  var keep='{"id":"notice","title":"\\u5c55\\u89c8","revision":9007199254740993,"negative":-0,"date":1e400,"images":[{"href":"local:asset"}],"comments":{"thread":27}}';
  var image=p.replace('"images":[]','"images":["protected-image"]');
  var nav=p.replace('"navigation":null','"navigation":{"href":"campaign:details"}');
  var comment=p.replace('"comments":null','"comments":{}');
  var official=p.replace('"official":false','"official":true');
  var emergency=p.replace('"emergency":false','"emergency":true');
  var protectedRows=[image,nav,comment,official,emergency,p.replace('"emergency":false','"emergency":"false"'),
    p.replace(',"comments":null',''),p.replace('"images":[]','"images":null'),
    p.replace('"source":"community-board"','"source":"off-board"'),
    p.replace('"placement":"partner-rail"','"placement":"ordinary"'),
    p.replace('"id":"promo"','"id":123'),p.replace('"title":"伙伴声援"','"title":null'),
    p.replace('"id":"promo"','"id":"promo","future":true'),
    p.replace('"official":false','"official":false,"verified":false'),
    p.replace('"disclosure":"paid-placement"','"disclosure":"paid-placement","future":0')];
  var prefix=' { "events":[ ', sep=' ], "archives":[ ', tail=' ], "normal": {"number":9E900} }\r\n';
  var raw=prefix+p+' ,\n '+keep+sep+keep+' , '+p+tail;
  var both=edit(raw,1,true,true), one=edit(raw,1,true,false), other=edit(raw,1,false,true);
  test('v1 dual transactional exact-only removal',both.ok&&both.removed===2&&both.body===prefix+keep+sep+keep+tail);
  test('v1 independent module flags',one.body===prefix+keep+sep+keep+' , '+p+tail&&other.body===prefix+p+' ,\n '+keep+sep+keep+tail);
  test('default flags disabled exact raw',no(api.edit(raw,{version:1}),raw,true,'off'));
  test('unknown version pass-through',no(edit(raw,3,true,true),raw,true,'unknown-version'));
  test('invalid flag no coercion',no(api.edit(raw,{version:1,events:'true'}),raw,false,'config'));
  var calls=0, hostile={version:1};Object.defineProperty(hostile,'events',{enumerable:true,get:function(){calls++;return true;}});
  test('no configuration getters invoked',no(api.edit(raw,hostile),raw,false,'config')&&calls===0);
  test('official, emergency, references and unknown shapes protect',protectedRows.every(function(r){
    var data=prefix+r+','+keep+sep+keep+tail;return no(edit(data,1,true,true),data,true,'unmodified');
  }));
  var h=prefix+p+sep+keep+','+p+tail;
  test('v1 all target aborts other authorized stage',no(edit(h,1,true,true),h,false,'all-removal'));
  h=prefix+p+','+keep+' ], "archives":false}';
  test('v1 selected wrong shape aborts prior authorized stage',no(edit(h,1,true,true),h,false,'shape')&&edit(h,1,true,false).removed===1);
  h=prefix+keep+','+p+' ]}';
  test('v1 selected absent field aborts; inactive missing allowed',no(edit(h,1,true,true),h,false,'shape')&&edit(h,1,true,false).removed===1);
  h=raw.replace('"normal":','"no\\u0072mal":null,"normal":');
  test('v1 duplicate aliases anywhere abort',no(edit(h,1,true,true),h,false,'duplicate'));
  function line(stream,record,nl,extra){return '{"stream":"'+stream+'","record":'+record+(extra||'')+'}'+nl;}
  var control=' {"control":"heartbeat","cursor":"safe"} \r\n', blank=' \t\r\n\n';
  var unknown=line('future',p,'\n'), tagged=line('events',p,'\r\n',',"cursor":"safe"');
  var offArchive=line('archives',p,'\r\n')+line('archives',keep,'\n');
  var original=blank+line('events',p,'\r\n')+unknown+tagged+line('events',keep,'\n')+control+offArchive;
  var wanted=blank+unknown+tagged+line('events',keep,'\n')+control+offArchive;
  test('v2 mixed line endings, blank, control, inactive and unknown preserved bytewise',edit(original,2,true,false).body===wanted);
  test('v2 unknown wrapper and control are not editable evidence',no(edit(tagged+control,2,true,true),tagged+control,true,'unmodified'));
  test('v2 selected stream absent valid no-op',no(edit(offArchive,2,true,false),offArchive,true,'unmodified'));
  test('v2 unknown frame cannot justify removing every known record',no(edit(line('events',p,'\n')+tagged,2,true,false),line('events',p,'\n')+tagged,false,'all-removal'));
  h=original+line('archives',keep,'');test('v2 partial EOF terminal never commits prior eligible rows',no(edit(h,2,true,false),h,false,'truncated'));
  h=original+'{"stream":"events","str\\u0065am":"events"}\n';
  test('v2 duplicate known or unknown line aborts entire response',no(edit(h,2,true,false),h,false,'duplicate'));
  h=original+'{"stream":"events","x":[01]}\n';test('v2 malformed late frame preserved',no(edit(h,2,true,false),h,false,'invalid'));
  h=original+'{"stream":"events"}\r{"stream":"events"}\n';
  test('v2 CR only separators unsafe',no(edit(h,2,true,false),h,false,'invalid'));
  h=original+'"'+String.fromCharCode(0xd800)+'"\n';test('v2 invalid raw surrogate aborts',no(edit(h,2,true,false),h,false,'unicode'));
  h=original+Array(32769).join('x')+'1\n';test('v2 oversized complete frame fails open',no(edit(h,2,true,false),h,false,'limit'));
  h=original.replace('"campaign":{"disclosure"','"campaign":{"pro\\u0074otype":0,"disclosure"');
  test('reserved JSON keys rejected anywhere',no(edit(h,2,true,false),h,false,'key'));
  test('idempotence and exact pass through on repeats',no(edit(wanted,2,true,false),wanted,true,'unmodified'));
  var seed=5217874,runs=0;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed;}
  function group(n){var x=[{text:keep,drop:false}];for(var i=1;i<n;i++)x.push(random()%5<2?{text:p,drop:true}:{text:protectedRows[random()%protectedRows.length],drop:false});return x;}
  for(var k=0;k<160;k++){
    var e=group(2+random()%15),a=group(2+random()%9);
    for(var mask=0;mask<4;mask++){
      var E=!!(mask&1),A=!!(mask&2), before=prefix+e.map(text).join(',')+sep+a.map(text).join(',')+tail;
      function text(x){return x.text;}
      function select(x){return !x.drop;}
      var ed=E?e.filter(select):e,ad=A?a.filter(select):a;
      var expected=prefix+ed.map(text).join(',')+sep+ad.map(text).join(',')+tail, removed=e.length+a.length-ed.length-ad.length;
      var actual=edit(before,1,E,A);
      if(!actual.ok||actual.removed!==removed||actual.body!==expected)throw Error('v1 random divergence');
      var ef=e.map(function(x,i){return {data:line('events',x.text,i%2?'\r\n':'\n'),drop:x.drop};});
      var af=a.map(function(x,i){return {data:line('archives',x.text,i%2?'\n':'\r\n'),drop:x.drop};});
      function wire(x){return x.data;}
      before=blank+ef.map(wire).join('')+control+af.map(wire).join('')+unknown;
      expected=blank+(E?ef.filter(select):ef).map(wire).join('')+control+(A?af.filter(select):af).map(wire).join('')+unknown;
      actual=edit(before,2,E,A);
      if(!actual.ok||actual.removed!==removed||actual.body!==expected)throw Error('v2 random divergence');
      runs+=2;
    }
  }
  test('1280 generated raw-contract cases across protocols and masks',runs===1280);
  return Object.freeze(checks);
}));
