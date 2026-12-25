// Read-only normal-mode observation for known JCE request envelopes.
// Does not forward extra headers, write body data, or alter requests.
(function () {
  'use strict';
  const prefix='dot.txvideo.v29.';
  try {
    const u=String($request.url||''), b=$request.body;
    if ($request.method!=='POST'||!/^https?:\/\/(?:iacc\.qq\.com|iconn-acc\.video\.qq\.com)\/(?:\?[^#]*)?$/i.test(u))return;
    const route=/\/\/iconn-acc\.video\.qq\.com\//i.test(u)?'cloud':'primary';
    const stamp=new Date(Date.now()+8*3600*1000).toISOString().slice(0,19).replace('T',' ');
    const isBytes=b instanceof Uint8Array;
    let status='unrecognized';
    if(isBytes&&b.length>=94&&b.length<=16*1024*1024&&b[0]===19&&b[b.length-1]===3){
      const n=(b[1]*16777216+b[2]*65536+b[3]*256+b[4]);
      if(n===b.length&&b[89]===31&&b[90]===139&&b[91]===8){
        const cmd=b[8]*65536+b[9]*256+b[10];
        status='cmd='+cmd+'; route='+route+'; len='+b.length;
        // Only known static command identifiers are persisted; no body, IDs, credentials, URLs.
        if(cmd===129278||cmd===89205||cmd===129513)$persistentStore.write(stamp+'; '+status,prefix+'sent.'+cmd);
      }
    }
    // This last observed state distinguishes request-side hook/runtime from response-side absence.
    $persistentStore.write(stamp+'; route='+route+'; '+(isBytes?'binary':'not_binary')+'; '+status,prefix+'last-request');
  }catch{}finally{$done({});}
}());
