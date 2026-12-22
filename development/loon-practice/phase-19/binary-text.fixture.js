(function(){
 var B=BinaryText, result=[];
 function eq(a,b){return JSON.stringify(a)===JSON.stringify(b);}
 function bytes(a){return Array.prototype.slice.call(a);}
 function test(n,fn){try{result.push({name:n,pass:!!fn()});}catch(e){result.push({name:n,pass:false,error:String(e)});}}
 function bad(fn){try{fn();return false;}catch(e){return true;}}
 [['',''],['f','Zg=='],['fo','Zm8='],['foo','Zm9v'],['foob','Zm9vYg=='],['fooba','Zm9vYmE='],['foobar','Zm9vYmFy']].forEach(function(p){
 test('RFC 4648 '+p[0],function(){return B.encodeBase64(B.encodeUTF8(p[0]))===p[1]&&B.decodeUTF8(B.decodeBase64(p[1]))===p[0];});});
 test('UTF8 multilingual',function(){return eq(bytes(B.encodeUTF8('Aé中😀')), [65,195,169,228,184,173,240,159,152,128])&&B.decodeUTF8(new Uint8Array([65,195,169,228,184,173,240,159,152,128]))==='Aé中😀';});
 test('BOM is preserved as data',function(){return B.decodeUTF8(new Uint8Array([239,187,191,65]))==='\ufeffA';});
 test('NUL and maximum scalar',function(){var s='\u0000\udbff\udfff';return B.decodeUTF8(B.encodeUTF8(s))===s;});
 ['AB==','AAB=','a b=','Zg','Zg===','Zg--','Zg==AAAA','éAAA'].forEach(function(s){test('noncanonical base64 '+s,function(){return bad(function(){B.decodeBase64(s);});});});
 [[0xc0,0x80],[0xe0,0x80,0x80],[0xed,0xa0,0x80],[0xf4,0x90,0x80,0x80],[0xff],[0xf0,0x9f],[0xe2,0x28,0xa1],[0x80]].forEach(function(v){test('invalid UTF8 '+v.join(','),function(){return bad(function(){B.decodeUTF8(new Uint8Array(v));});});});
 test('unpaired surrogates',function(){return bad(function(){B.encodeUTF8('\ud800');})&&bad(function(){B.encodeUTF8('\udc00');});});
 test('view range and independent copy',function(){var original=new Uint8Array([9,1,2,8]);var q=B.copyBytes(original.subarray(1,3));original[1]=7;return eq(bytes(q),[1,2])&&B.encodeBase64(original.subarray(1,3))==='BwI=';});
 test('ArrayBuffer exact',function(){return eq(bytes(B.copyBytes(new Uint8Array([1,2,3]).buffer)),[1,2,3]);});
 test('reject other views and shared buffers if exposed',function(){return bad(function(){B.copyBytes(new DataView(new ArrayBuffer(4)));})&&(typeof SharedArrayBuffer!=='function'||bad(function(){B.copyBytes(new Uint8Array(new SharedArrayBuffer(4)));}));});
 test('bounded inputs',function(){return bad(function(){B.encodeBase64(new Uint8Array(1048577));})&&bad(function(){B.encodeUTF8('中'.repeat(350000));})&&bad(function(){B.decodeBase64('AAAA'.repeat(349526));});});
 return JSON.stringify(result);
}())
