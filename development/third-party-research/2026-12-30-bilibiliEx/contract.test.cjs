// Independent abstract module-contract fixture; no upstream code or real HAR.
const assert = require('node:assert/strict');
const positive = v => [true, 1, '1'].includes(v);
function prune(list, enabled=true) {
  if (!enabled || !Array.isArray(list)) return list;
  return list.filter(item => !(item && typeof item === 'object' &&
    positive(item.syntheticAdFlag)));
}
function blankModule(state, key, enabled=true) {
  if (!enabled || !state || typeof state !== 'object' || !Array.isArray(state[key])) return state;
  return {...state, [key]: []};
}
const normal={syntheticAdFlag:false, text:'广告这个词在普通评论中'}, ad={syntheticAdFlag:true}, unknown={text:'推广'}, empty={syntheticAdFlag:0};
assert.deepEqual(prune([normal,ad,unknown,empty]),[normal,unknown,empty]);
assert.deepEqual(prune([normal,{syntheticAdFlag:1},{syntheticAdFlag:'1'}]),[normal]);
assert.deepEqual(prune([normal,ad],false),[normal,ad]);
assert.deepEqual(prune([null,'unexpected',unknown]),[null,'unexpected',unknown]);
assert.equal(prune(null),null);
assert.deepEqual(prune(prune([normal,ad])),[normal]);
const state={module:[1],payments:[2],player:{quality:4},comments:[normal]};
assert.deepEqual(blankModule(state,'module'),{...state,module:[]});
assert.deepEqual(blankModule(state,'module',false),state);
assert.deepEqual(blankModule(state,'missing'),state);
assert.deepEqual(blankModule({module:1},'module'),{module:1});
assert.deepEqual(blankModule(blankModule(state,'module'),'module'),blankModule(state,'module'));
assert.deepEqual({...state,...blankModule(state,'module')}.module,[]);
console.log('12/12 independent abstract assertions passed');
