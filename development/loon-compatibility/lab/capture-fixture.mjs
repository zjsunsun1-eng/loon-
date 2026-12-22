import http from 'node:http';
import {gzipSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';

const body=JSON.stringify({fixture:true,version:1,items:[
  {id:1,kind:'normal',paid:true}, {id:2,kind:'fixture-promotion',paid:true},
  {id:3,kind:'fixture-promotion',paid:false}, {id:4,kind:'future',metadata:{nested:[1,2]}}
]});
const fixtureServer=http.createServer((req,res)=>{
  const send=(code,headers,data)=>{res.writeHead(code,headers);res.end(data);};
  if(req.method!=='GET') return send(405,{},'GET only');
  if(req.url==='/loon-lab/bytes') return send(200,{'Content-Type':'application/octet-stream'},Buffer.from(Array.from({length:256},(_,i)=>i)));
  if(req.url==='/loon-lab/mock') return send(404,{'Content-Type':'text/plain'},'unmodified mock-negative');
  if(req.url==='/loon-lab/headers') return send(200,{'Content-Type':'application/json'},
    JSON.stringify({fixture:true,received:req.headers['x-loon-lab']==='synthetic'}));
  if(req.url!=='/loon-lab/feed') return send(404,{},'unknown route');
  if(req.headers['x-fixture-case']==='error') return send(503,{'Content-Type':'application/json'},body);
  if(req.headers['x-fixture-case']==='gzip') return send(200,{'Content-Type':'application/json','Content-Encoding':'gzip'},gzipSync(body));
  return send(200,{'Content-Type':'application/json'},body);
});

if(process.argv[2]==='--serve') {
  const host=process.argv[3]||'127.0.0.1';
  // Deliberate opt-in to serving only a self-owned numeric LAN address. No DNS or wildcard binds.
  const x=host.split('.');
  if(x.length!==4||x.some(v=>!/^(0|[1-9]\d{0,2})$/.test(v)||Number(v)>255)||
     !(/^(127\.0\.0\.1|10\.|192\.168\.)/.test(host)||(/^172\./.test(host)&&Number(x[1])>=16&&Number(x[1])<=31)))
    throw Error('Use loopback or an explicit private LAN IPv4 address');
  fixtureServer.listen(18283,host,()=>console.log('Synthetic lab listening at '+host+':18283'));
} else {
  await new Promise((resolve,reject)=>{fixtureServer.once('error',reject);fixtureServer.listen(0,'127.0.0.1',resolve);});
  const port=fixtureServer.address().port;
  function exchange(path, mode, edited) {
    return new Promise((resolve,reject)=>{
      const r=http.get({host:'127.0.0.1',port,path,headers:mode?{'X-Fixture-Case':mode}:{}},res=>{
        const got=[];res.on('data',x=>got.push(x));res.on('end',()=>{
          const data=Buffer.concat(got), isBin=path.endsWith('/bytes')||mode==='gzip';
          const headerNames=['content-type','content-encoding'];
          resolve({startedDateTime:'2000-01-01T00:00:00.000Z',time:0,cache:{},
            request:{method:'GET',url:'http://192.0.2.10:18283'+path,httpVersion:'HTTP/1.1',cookies:[],headers:mode?[{name:'X-Fixture-Case',value:mode}]:[],queryString:[],headersSize:-1,bodySize:0},
            response:{status:res.statusCode,statusText:res.statusMessage,httpVersion:'HTTP/1.1',cookies:[],headers:headerNames.filter(h=>h in res.headers).map(h=>({name:h,value:res.headers[h]})),
              content:{size:data.length,mimeType:res.headers['content-type'],text:isBin?data.toString('base64'):data.toString('utf8'),...(isBin?{encoding:'base64'}:{})},redirectURL:'',headersSize:-1,bodySize:data.length},
            timings:{send:0,wait:0,receive:0},_expectEdited:edited});
        });res.on('error',reject);
      });r.on('error',reject);
    });
  }
  try {
    const entries=[];
    for(const x of [['/loon-lab/feed','',true],['/loon-lab/bytes','',true],['/loon-lab/feed','gzip',false],['/loon-lab/feed','error',false]])
      entries.push(await exchange(...x));
    writeFileSync(new URL('./synthetic.har',import.meta.url),
      JSON.stringify({log:{version:'1.2',creator:{name:'original-loopback-fixture',version:'1.0'},comment:'Synthetic HTTP loopback only; sanitized fixed host/time. Not a Loon/iOS capture.',entries}},null,2)+'\n');
  } finally { await new Promise(resolve=>fixtureServer.close(resolve)); }
}
