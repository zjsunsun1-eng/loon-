(function(){
 var C=CacheDiagnosis,res=[],v1='a'.repeat(64),v2='b'.repeat(64),url='https://cache.example.invalid/assets/main.js?v=v2',old='https://cache.example.invalid/assets/main.js?v=v1',expected={url:url,digest:v2};
 function test(n,f){try{res.push({name:n,pass:!!f()});}catch(e){res.push({name:n,pass:false,error:String(e)});}}
 function obs(status,response,other){var o={requestUrl:url,status:status,response:response||{}};for(var k in other)o[k]=other[k];return o;}
 test('200 exact body digest is download only',function(){var x=C.inspect(expected,obs(200,{digest:v2,etag:'"v2"'}));return x.ok&&x.download==='matched'&&x.load==='unknown'&&!x.linked;});
 test('version query cannot prove actual bytes',function(){var x=C.inspect(expected,obs(200,{digest:v1,etag:'"v2"'}));return x.download==='mismatch'&&x.cache==='stale-bytes';});
 test('wrong URL not confirmed even exact digest',function(){var x=C.inspect(expected,obs(200,{digest:v2},{requestUrl:old}));return x.cache==='url-mismatch'&&x.download==='unknown';});
 test('304 verified cached bytes exact',function(){var x=C.inspect(expected,obs(304,{etag:'W/"v2"'},{ifNoneMatch:'"v2"',cached:{url:url,etag:'W/"v2"',digest:v2}}));return x.download==='matched'&&x.cache==='revalidated'&&!x.linked;});
 test('304 mismatched cached value',function(){var x=C.inspect(expected,obs(304,{etag:'"old"'},{ifNoneMatch:'"old"',cached:{url:url,etag:'"old"',digest:v1}}));return x.download==='mismatch'&&x.cache==='stale-bytes';});
 test('304 no cached bytes or mismatched key cannot claim download',function(){return C.inspect(expected,obs(304,{etag:'"x"'},{ifNoneMatch:'"x"'})).download==='unknown'&&C.inspect(expected,obs(304,{etag:'"x"'},{ifNoneMatch:'"x"',cached:{url:old,digest:v2,etag:'"x"'}})).download==='unknown';});
 test('304 no-store conservatively unproved',function(){var x=C.inspect(expected,obs(304,{etag:'"x"',cacheControl:'no-store'},{ifNoneMatch:'"x"',cached:{url:url,digest:v2,etag:'"x"'}}));return x.download==='unknown'&&x.policy.noStore;});
 test('status 503 no response bytes confirmed',function(){var x=C.inspect(expected,obs(503,{digest:v2}));return x.download==='error'&&!x.linked;});
 test('fresh download and exact same run load+function',function(){var x=C.inspect(expected,obs(200,{digest:v2},{loaded:{digest:v2,run:'run-a'},functional:{digest:v2,run:'run-a',passed:true}}));return x.linked;});
 test('functional evidence mismatched run',function(){var x=C.inspect(expected,obs(200,{digest:v2},{loaded:{digest:v2,run:'run-a'},functional:{digest:v2,run:'run-b',passed:true}}));return x.function==='mismatch'&&!x.linked;});
 test('failed functional check',function(){var x=C.inspect(expected,obs(200,{digest:v2},{loaded:{digest:v2,run:'run-a'},functional:{digest:v2,run:'run-a',passed:false}}));return x.function==='failed'&&!x.linked;});
 test('load without matching download separate evidence only',function(){var x=C.inspect(expected,obs(200,{digest:v1},{loaded:{digest:v2,run:'run-a'},functional:{digest:v2,run:'run-a',passed:true}}));return x.load==='matched'&&x.function==='matched'&&!x.linked;});
 test('cache-control normalized and duplicated age invalidates age value',function(){var x=C.inspect(expected,obs(200,{digest:v2,age:42,cacheControl:'public, max-age=120, no-cache'}));var y=C.inspect(expected,obs(200,{cacheControl:'max-age=1, max-age=2'}));return x.policy.ageSeconds===42&&x.policy.maxAgeSeconds===120&&x.policy.noCache&&y.policy.maxAgeSeconds===null;});
 test('invalid free text or malformed expected digest cannot yield proof',function(){var x=C.inspect(expected,obs(200,{digest:v2,raw:'synthetic secret'}));return !x.ok&&JSON.stringify(x).indexOf('synthetic secret')<0&&!C.inspect({url:url,digest:'bad'},obs(200,{digest:v2})).ok;});
 return JSON.stringify(res);
}())
