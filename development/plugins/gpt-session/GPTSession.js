// Loon local request script. No external requests. Stores only AES-GCM sealed data.
(function () {
  const finish = value => $done({response:{status:200,headers:{
    'Content-Type':'application/json','Cache-Control':'no-store'
  },body:JSON.stringify(value)}});
  try {
    if ($request.url !== 'http://gpt-session.invalid/v1' || $request.method !== 'POST')
      return finish({ok:false});
    const headers=$request.headers||{};
    if(!Object.keys(headers).some(k=>k.toLowerCase()==='x-gt-local' && headers[k]==='33'))
      return finish({ok:false});
    const body = JSON.parse($request.body);
    if (!/^[a-zA-Z0-9_-]{43}$/.test(body.slot)) return finish({ok:false});
    const k='GPTSession.33.'+body.slot;
    if(body.op==='read')return finish({ok:true,box:$persistentStore.read(k)||''});
    if(body.op==='erase')return finish({ok:!!$persistentStore.write('',k)});
    if(body.op==='write' && typeof body.box==='string' && body.box.length<60000 &&
       /^[a-zA-Z0-9_-]{16}\.[a-zA-Z0-9_-]{24,}$/.test(body.box)){
      return finish({ok:!!$persistentStore.write(body.box,k)});
    }
  } catch (_) {}
  finish({ok:false});
})();
