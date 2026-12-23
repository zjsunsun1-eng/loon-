const fs=require('node:fs');
const host='https://api.paper-demo.invalid/v1/shelf';
const base={data:{cards:[
 {id:'n1',kind:'book',title:'Promotion',commercial:'none',source:'catalog',protected:true},
 {id:'a1',kind:'promotion',commercial:'paid',source:'ad-platform-fixture',protected:false,title:'Sponsored',buttons:[{kind:'buy'}]},
 {id:'n2',kind:'promotion',commercial:'paid',source:'ad-platform-fixture',protected:true,title:'Owned subscription'},
 {id:'n3',kind:'promotion',commercial:'paid',source:'new-platform',protected:false},
 {id:'n4',kind:'promotion',commercial:'paid',source:'ad-platform-fixture'},
 {id:'a2',kind:'promotion',commercial:'paid',source:'ad-platform-fixture',protected:false,title:'Ad variant',footer:{text:'Sponsored'}},
 {id:'n5',kind:'unknown',commercial:'paid',source:'ad-platform-fixture',protected:false}
],cursor:'next-token'},meta:{account:'fixture',page:'1'}};
const j=JSON.stringify(base).replace('"page":"1"','"page":900719925474099312345');
const desired=j.replace(/\{"id":"a1".*?\}\]\},/,'').replace(/\{"id":"a2".*?\}\},/,'');
const entries=[];
function add(name,body=j,{url=host,method='GET',status=200,req={},res={},expected=body,encoding}={}){
 entries.push({startedDateTime:'2026-12-23T00:00:00.000Z',time:1,_case:name,_expected:expected,
 request:{method,url,httpVersion:'HTTP/1.1',headers:Object.entries(req).map(([name,value])=>({name,value})),queryString:[],cookies:[],headersSize:-1,bodySize:0},
 response:{status,statusText:'fixture',httpVersion:'HTTP/1.1',cookies:[],headers:Object.entries({'content-type':'application/json','cache-control':'no-store',...res}).map(([name,value])=>({name,value})),content:{size:Buffer.byteLength(body),mimeType:'application/json',text:body,...(encoding?{encoding}:{})},redirectURL:'',headersSize:-1,bodySize:-1},cache:{},timings:{send:0,wait:1,receive:0}});
}
add('positive: two whole cards, preserve big decimal and other rows',j,{expected:desired});
add('wrong host',j,{url:host.replace('api.','other.')});
add('host suffix lookalike',j,{url:host.replace('.invalid','.invalid.evil.test')});
add('wrong URL',j,{url:host+'/detail'});
add('unproven query',j,{url:host+'?mode=other'});
add('POST',j,{method:'POST'});
add('304',j,{status:304});
add('partial 206',j,{status:206});
add('range request',j,{req:{Range:'bytes=0-9'}});
add('conditional request',j,{req:{'If-None-Match':'fixture'}});
add('compressed body',j,{res:{'Content-Encoding':'gzip'}});
add('signed body',j,{res:{'X-Signature':'fixture'}});
add('length uncertain',j,{res:{'Content-Length':String(j.length)}});
add('cacheable',j,{res:{'cache-control':'public'}});
add('media type invalid',j,{res:{'content-type':'application/xml'}});
add('malformed',j.slice(0,-1));
add('duplicate keys',j.replace('"page":','"page":2,"page":'));
add('unsafe key',j.replace('"meta":','"__proto__":{},"meta":'));
add('unknown shape','{"data":{"tiles":[]}}');
add('only ads, preserve unknown empty-page behavior',JSON.stringify({data:{cards:[base.data.cards[1],base.data.cards[5]]}}));
add('idempotence',desired);
add('base64 not decoded',Buffer.from(j).toString('base64'),{encoding:'base64'});
fs.writeFileSync('synthetic.har',JSON.stringify({log:{version:'1.2',creator:{name:'self-authored simulated fixture',version:'1'},entries}},null,2));
