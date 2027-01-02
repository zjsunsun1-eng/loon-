#!/usr/bin/env python3
"""Synthetic gate unit cases; never evidence for an actual plugin release."""
import copy,json,tempfile,unittest,subprocess,sys
from pathlib import Path as P
from gate import *
from preflight import inspect,MANDATORY
class TestGate(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.root=P(self.tmp.name)
  r=self.root
  self.doc='development/plugins/example.md'
  for p in (*MANDATORY,self.doc):f=r/p;f.parent.mkdir(parents=True,exist_ok=True);f.write_text('test policy only')
  before=b'#!name=Example\n[Argument]\nclean = switch,true,tag=clean\n[Rewrite]\n'
  line=r'response if ${clean} == true && ${url} ~= /^https:\/\/example\.invalid\/feed(?:\?|$)/ && ${response.status} == 200 then response.json.jq(" .items |= map(select(.kind != 9)) ")'
  after=before+line.encode()+b'\n'
  (r/'old.plugin').write_bytes(before);(r/'new.plugin').write_bytes(after)
  o={'items':[{'kind':9,'module':'test-ad'},{'kind':1,'module':'normal'}],'cursor':1};n={'items':[{'kind':1,'module':'normal'}],'cursor':2}
  def entry(x):return {'request':{'method':'GET','url':'https://example.invalid/feed'},'response':{'status':200,'content':{'text':json.dumps(x)}},'_loon':{'modifiedResponse':False}}
  self.h={'log':{'entries':[entry(o),entry(n)]}};(r/'a.har').write_bytes(dump(self.h))
  self.m={'policy':POLICY,'mode':'production','device_status':'pending','source_commit':'a'*40,'previous_deployment':'test-baseline','docs_root':'.','target_docs':[self.doc],'preflight':'preflight.json','inventory':{'example.plugin':sha1(before),'keep.js':'b'*40},'assets':[{'name':'example.plugin','before':'old.plugin','after':'new.plugin','before_sha256':sha(before),'after_sha256':sha(after)}],'captures':[{'id':'a','file':'a.har','sha256':sha((r/'a.har').read_bytes()),'upload_time':'2027-01-02T01:00:00+08:00'}],'changes':[{'asset':'example.plugin','rule_sha256':key(('[Rewrite]',line)),'strategy':'module','structure_evidence':'test synthetic kind 9','cases':[{'capture':'a','entry':0,'route':'example.invalid/feed','method':'GET','targets':[{'pointer':'/items/0','operation':'remove','value_sha256':sha(dump(o['items'][0])),'observed_type':'module','evidence':'test type','proof':[{'pointer':'/items/0/kind','value_sha256':sha(dump(9))}]}],'protected':[{'pointer':'/items/1','after_pointer':'/items/0','value_sha256':sha(dump(o['items'][1]))}]},{'capture':'a','entry':1,'route':'example.invalid/feed','method':'GET','targets':[]}]}]}
  self.pf()
 def tearDown(self):self.tmp.cleanup()
 def pf(self):
  (self.root/'preflight.json').write_bytes(dump(inspect(self.root,self.root,self.m['captures'],self.m['source_commit'],self.m['target_docs'])))
 def mitm_fixture(self,host='example.invalid',observed='example.invalid'):
  old=(self.root/'old.plugin').read_bytes()+b'[MITM]\nhostname = normal.invalid\n'
  new=(self.root/'new.plugin').read_bytes()+('[MITM]\nhostname = normal.invalid, '+host+'\n').encode()
  (self.root/'old.plugin').write_bytes(old);(self.root/'new.plugin').write_bytes(new)
  self.m['assets'][0].update(before_sha256=sha(old),after_sha256=sha(new));self.m['inventory']['example.plugin']=sha1(old)
  self.h['log']['entries'][0]['_loon']['mitmHost']=observed
  self.h['log']['entries'][0]['request']['url']='https://example.invalid/feed'
  # Exact literal route with optional http matches the captured plaintext HTTPS entry.
  line=rules(new)[0][1];line2=line.replace('^https:', '^https?:')
  new=new.replace(line.encode(),line2.encode());(self.root/'new.plugin').write_bytes(new);self.m['assets'][0]['after_sha256']=sha(new);self.m['changes'][0]['rule_sha256']=key(('[Rewrite]',line2))
  (self.root/'a.har').write_bytes(dump(self.h));self.m['captures'][0]['sha256']=sha((self.root/'a.har').read_bytes());self.pf()
 def test_mitm_literal_positive(self):
  self.mitm_fixture();self.assertEqual(verify(self.m,self.root)['decision'],'PASS')
 def test_mitm_no_observed_target(self):
  self.mitm_fixture(observed='other.invalid')
  with self.assertRaisesRegex(Exception,'MITM_ADDITION_WITHOUT_REAL_POSITIVE'):verify(self.m,self.root)
 def test_mitm_unrelated_host(self):
  self.mitm_fixture(host='unrelated.invalid')
  with self.assertRaisesRegex(Exception,'MITM_ADDITION_WITHOUT_REAL_POSITIVE'):verify(self.m,self.root)
 def test_mitm_wildcard_blocked(self):
  self.mitm_fixture(host='*.invalid')
  with self.assertRaisesRegex(Exception,'MITM_NONLITERAL_HOST'):verify(self.m,self.root)
 def restore_fixture(self):
  line=r'response if ${restore} == true && ${url} ~= /^https:\/\/example\.invalid\/feed(?:\?|$)/ && ${response.status} == 200 then response.json.jq("del(.cursor)")'
  old=(self.root/'old.plugin').read_bytes().replace(b'[Rewrite]',b'restore = switch,true,tag=restore\n[Rewrite]')+line.encode()+b'\n'
  (self.root/'old.plugin').write_bytes(old);self.m['assets'][0]['before_sha256']=sha(old);self.m['inventory']['example.plugin']=sha1(old)
  cases=[]
  for n,e in enumerate(self.h['log']['entries']):
   o=json.loads(e['response']['content']['text']);cases.append({'capture':'a','entry':n,'method':'GET','route':'example.invalid/feed','targets':[{'pointer':'/cursor','operation':'remove','observed_type':'int','evidence':'test actual removed link','proof':[{'pointer':'/cursor','value_sha256':sha(dump(o['cursor']))}],'value_sha256':sha(dump(o['cursor']))}],'protected':[{'pointer':'/items','value_sha256':sha(dump(o['items']))}]})
  self.m['restorations']=[{'asset':'example.plugin','switch':'restore','rule_sha256':key(('[Rewrite]',line)),'reason':'explicit user cancellation','cases':cases}]
 def test_restore_rule_and_switch(self):
  self.restore_fixture();self.assertEqual(verify(self.m,self.root)['decision'],'PASS')
 def test_restore_incomplete(self):
  self.restore_fixture();self.m['restorations'][0]['cases'].pop()
  with self.assertRaisesRegex(Exception,'RESTORATION_INCOMPLETE_CAPTURE'):verify(self.m,self.root)
 def test_restore_wrong_original(self):
  self.restore_fixture();self.m['restorations'][0]['cases'][0]['targets'][0]['value_sha256']='a'*64
  with self.assertRaisesRegex(Exception,'RESTORATION_TARGET_UNPROVEN'):verify(self.m,self.root)
 def test_restore_no_authorized_reason(self):
  self.restore_fixture();self.m['restorations'][0]['reason']=''
  with self.assertRaisesRegex(Exception,'RESTORATION_REASON_REQUIRED'):verify(self.m,self.root)
 def test_pass(self):
  result=verify(self.m,self.root);self.assertEqual(result['decision'],'PASS');self.assertEqual(result['device_status'],'pending');self.assertIn({'file':'keep.js','sha':'b'*40},result['files'])
 def reject(self,mutate,reason):
  mutate(self.m)
  with self.assertRaisesRegex(Exception,reason):verify(self.m,self.root)
 def test_no_har(self):self.reject(lambda m:m.update(captures=[]),'ORIGINAL_HAR_REQUIRED')
 def test_wrong_har_sha(self):self.reject(lambda m:m['captures'][0].update(sha256='a'*64),'HAR_SHA_MISMATCH')
 def test_no_real_original(self):
  del self.h['log']['entries'][0]['_loon'];(self.root/'a.har').write_bytes(dump(self.h));self.m['captures'][0]['sha256']=sha((self.root/'a.har').read_bytes());self.pf()
  with self.assertRaisesRegex(Exception,'ORIGINAL_RESPONSE_UNPROVEN'):verify(self.m,self.root)
 def test_wrong_candidate(self):self.reject(lambda m:m['assets'][0].update(after_sha256='a'*64),'ASSET_HASH_MISMATCH')
 def test_no_proof(self):self.reject(lambda m:m['changes'][0].update(structure_evidence=''),'STRUCTURE_EVIDENCE_REQUIRED')
 def test_guessed_module(self):self.reject(lambda m:m['changes'][0]['cases'][0]['targets'][0].update(value_sha256='a'*64),'MODULE_IDENTITY_MISMATCH')
 def test_field_requires_reason(self):self.reject(lambda m:m['changes'][0].update(strategy='field'),'FIELD_EXCEPTION_REASON_REQUIRED')
 def test_scope(self):self.reject(lambda m:m['changes'][0]['cases'][0].update(route='example.invalid/other'),'CAPTURE_ROUTE_MISMATCH')
 def test_no_positive(self):self.reject(lambda m:m['changes'][0].update(cases=m['changes'][0]['cases'][1:]),'NO_REAL_POSITIVE')
 def test_no_negative(self):
  def f(m):m['changes'][0]['cases']=m['changes'][0]['cases'][:1];m['changes'][0]['cases'][0]['protected']=[]
  self.reject(f,'NO_REAL_BUSINESS_NEGATIVE')
 def test_normal_protect(self):self.reject(lambda m:m['changes'][0]['cases'][0]['protected'][0].update(after_pointer='/items/1'),'list index out of range')
 def test_new_rule_uncovered(self):self.reject(lambda m:m.update(changes=[]),'UNCOVERED_RULE_DIFF')
 def test_known_device_fail(self):self.reject(lambda m:m.update(device_status='failed'),'KNOWN_DEVICE_FAILURE')
 def test_claimed_device(self):self.reject(lambda m:m.update(device_status='verified'),'DEVICE_EVIDENCE_REQUIRED')
 def test_live_mismatch(self):self.reject(lambda m:m['inventory'].update({'example.plugin':'a'*40}),'LIVE_BASELINE_MISMATCH')
 def test_policy_changed(self):
  (self.root/'AGENTS.md').write_text('changed')
  with self.assertRaisesRegex(Exception,'POLICY_DOCUMENT_CHANGED'):verify(self.m,self.root)
 def scope_fixture(self):
  ch=self.m['changes'][0];ch['cases']=ch['cases'][:1];ch['cases'][0]['protected']=[]
  self.h['log']['entries']=self.h['log']['entries'][:1]
  body=json.loads(self.h['log']['entries'][0]['response']['content']['text']);self.h['log']['entries'][0]['response']['content']['text']=json.dumps({'items':body['items'][:1]})
  ctrls=[]
  for i,name in enumerate(['normal-list','normal-settings'],1):
   self.h['log']['entries'].append({'request':{'method':'GET','url':'https://example.invalid/'+name},'response':{'status':200,'content':{'text':json.dumps({'normal':i})}},'_loon':{'modifiedResponse':False}})
   ctrls.append({'capture':'a','entry':i,'route':'example.invalid/'+name,'method':'GET','business_evidence':'synthetic control','protected':[{'pointer':'/normal','value_sha256':sha(dump(i))}]})
  ch['scope_controls']=ctrls;ch['scope_control_reason']='all positive endpoint has no sibling'
  (self.root/'a.har').write_bytes(dump(self.h));self.m['captures'][0]['sha256']=sha((self.root/'a.har').read_bytes());self.pf()
 def whole_object_fixture(self):
  self.scope_fixture();ch=self.m['changes'][0];ch['scope_control_shape']='whole_object_modules'
  o={'topic':{'title':'ad'},'topic_list':{'list':[1]}}
  self.h['log']['entries'][0]['response']['content']['text']=json.dumps(o)
  ch['cases'][0]['targets']=[{'pointer':'/'+k,'operation':'remove','value_sha256':sha(dump(v)),'observed_type':'dict','evidence':'synthetic module','proof':[{'pointer':'/'+k+'/'+next(iter(v)),'value_sha256':sha(dump(next(iter(v.values()))))}]} for k,v in o.items()]
  before=(self.root/'old.plugin').read_bytes()
  l=r'response if ${clean} == true && ${url} ~= /^https:\/\/example\.invalid\/feed(?:\?|$)/ && ${response.status} == 200 then response.json.jq("del(.topic,.topic_list)")'
  new=before+l.encode()+b'\n';(self.root/'new.plugin').write_bytes(new);self.m['assets'][0]['after_sha256']=sha(new);ch['rule_sha256']=key(('[Rewrite]',l));(self.root/'a.har').write_bytes(dump(self.h));self.m['captures'][0]['sha256']=sha((self.root/'a.har').read_bytes());self.pf()
 def test_scope_whole_object_pass(self):
  self.whole_object_fixture();self.assertEqual(verify(self.m,self.root)['decision'],'PASS')
 def test_scope_whole_object_partial_blocks(self):
  self.whole_object_fixture();self.reject(lambda m:m['changes'][0]['cases'][0]['targets'].pop(),'SCOPE_CONTROL_PARTIAL_OBJECT')
 def test_scope_whole_object_scalar_blocks(self):
  self.whole_object_fixture();e=self.h['log']['entries'][0]['response']['content'];o=json.loads(e['text']);o['normal']=1;e['text']=json.dumps(o);(self.root/'a.har').write_bytes(dump(self.h));self.m['captures'][0]['sha256']=sha((self.root/'a.har').read_bytes());self.pf()
  with self.assertRaisesRegex(Exception,'SCOPE_CONTROL_OBJECT_NOT_MODULES'):verify(self.m,self.root)
 def test_scope_whole_object_no_nested_proof(self):
  self.whole_object_fixture()
  def f(m):
   t=m['changes'][0]['cases'][0]['targets'][0];t['proof']=[{'pointer':t['pointer'],'value_sha256':t['value_sha256']}]
  self.reject(f,'SCOPE_CONTROL_PARTIAL_OBJECT')
 def test_scope_controls_pass(self):
  self.scope_fixture();r=verify(self.m,self.root);self.assertEqual(sum(x['kind']=='original_scope_excluded' for x in r['cases']),2)
 def test_scope_single_control_blocks(self):
  self.scope_fixture();self.reject(lambda m:m['changes'][0].update(scope_controls=m['changes'][0]['scope_controls'][:1]),'INSUFFICIENT_REAL_SCOPE_CONTROLS')
 def test_scope_control_hash_blocks(self):
  self.scope_fixture();self.reject(lambda m:m['changes'][0]['scope_controls'][0]['protected'][0].update(value_sha256='0'*64),'SCOPE_CONTROL_HASH_MISMATCH')
 def test_scope_matching_extra_blocks(self):
  self.scope_fixture();self.h['log']['entries'].append(copy.deepcopy(self.h['log']['entries'][0]));(self.root/'a.har').write_bytes(dump(self.h));self.m['captures'][0]['sha256']=sha((self.root/'a.har').read_bytes());self.pf()
  with self.assertRaisesRegex(Exception,'INCOMPLETE_MATCHING_HAR_COVERAGE'):verify(self.m,self.root)
 def test_scope_mixed_response_blocks(self):
  self.scope_fixture();e=self.h['log']['entries'][0]['response']['content'];body=json.loads(e['text']);body['cursor']=2;e['text']=json.dumps(body);(self.root/'a.har').write_bytes(dump(self.h));self.m['captures'][0]['sha256']=sha((self.root/'a.har').read_bytes());self.pf()
  with self.assertRaisesRegex(Exception,'SCOPE_CONTROL_MIXED_RESPONSE'):verify(self.m,self.root)
 def test_scope_other_host_blocks(self):
  self.scope_fixture();self.h['log']['entries'][1]['request']['url']='https://other.invalid/normal-list';(self.root/'a.har').write_bytes(dump(self.h));self.m['captures'][0]['sha256']=sha((self.root/'a.har').read_bytes());self.pf()
  with self.assertRaisesRegex(Exception,'SCOPE_CONTROL_NOT_EXCLUDED_BUSINESS'):verify(self.m,self.root)
 def test_scope_requires_reason(self):
  self.scope_fixture();self.reject(lambda m:m['changes'][0].update(scope_control_reason=''),'SCOPE_CONTROL_REASON_REQUIRED')
 def test_stale_pass_removed(self):
  r=self.root;out=r/'plan';out.write_text('old PASS');m=copy.deepcopy(self.m);m['captures']=[];(r/'m.json').write_bytes(dump(m))
  p=subprocess.run([sys.executable,str(P(__file__).with_name('gate.py')),str(r/'m.json'),'--root',str(r),'--out',str(out)],capture_output=True)
  self.assertNotEqual(p.returncode,0);self.assertFalse(out.exists())
if __name__=='__main__':unittest.main(verbosity=2)
