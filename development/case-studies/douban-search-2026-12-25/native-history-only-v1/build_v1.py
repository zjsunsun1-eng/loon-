import zipfile, hashlib, json, pathlib, shutil, sys, struct
sys.path.insert(0,str(pathlib.Path(__file__).parent.parent/'txipa-v3/pylibs'))
from capstone import Cs,CS_ARCH_ARM64,CS_MODE_ARM
root=pathlib.Path(__file__).parent; ipa=root/'original.ipa'; main='Payload/Frodo.app/Frodo';out=root/'Douban-7.137.1-search-history-only-v1.ipa'
def sha(f):
 with open(f,'rb') as r:return hashlib.file_digest(r,'sha256').hexdigest()
assert sha(ipa)=='e299dc9a903b237c55d08a1d2a91f77475d4c09e12203017c28dc9c46f60cfde'
with zipfile.ZipFile(ipa) as z: original=z.read(main)
assert hashlib.sha256(original).hexdigest()=='e4c5b0afa2541b8d483eb742e470a2408add4d2ed4e815b7faa4a276fe783021'
patches=[
 (0x1f6e6fc,'c0008052','00008052','SearchHotDataSource numberOfSectionsInTableView: 6 recommendation sections -> 0; header is separate'),
 (0x1f53b90,'24615894','b4605894','search-history update: reloadSections -> reloadData (no invalid section indices)'),
 (0x1f541f8,'8a5f5894','1a5f5894','search-history/recommend refresh: reloadSections -> reloadData (no invalid indices)'),
 (0x1f5044c,'36060037','31000014','recommendation table footer: existing no-footer path, no extra view allocated'),
]
data=bytearray(original); exact=set(); report=[]; cs=Cs(CS_ARCH_ARM64,CS_MODE_ARM)
for off,before,after,reason in patches:
 old,new=bytes.fromhex(before),bytes.fromhex(after)
 assert data[off:off+4]==old
 assert off%4==0
 data[off:off+4]=new
 exact.update(off+i for i,(a,b) in enumerate(zip(old,new)) if a!=b)
 dis=lambda byt: [f'{i.mnemonic} {i.op_str}' for i in cs.disasm(byt,0x100000000+off)]
 report.append(dict(offset=hex(off),before=before,after=after,reason=reason,old_disassembly=dis(old),new_disassembly=dis(new)))
actual=set()
for k in range(0,len(data),1<<20):
 a=original[k:k+(1<<20)]; b=data[k:k+(1<<20)]
 if a!=b: actual.update(k+i for i,(x,y) in enumerate(zip(a,b)) if x!=y)
assert actual==exact
# Native tableHeaderView construction and history access remain unchanged.
for off in [0x1f50404,0x1f50414,0x1f534b4,0x1f535d8,0x1f53c3c,0x1f53c90,0x1f54264,0x1f5772c,0x1f46ca8,0x1f46cb4,0x1f4d848,0x1f53dd8]:
 assert data[off:off+4]==original[off:off+4]
with zipfile.ZipFile(ipa) as src,zipfile.ZipFile(out,'w',allowZip64=True) as dst:
 dst.comment=src.comment
 for e in src.infolist():
  if e.filename==main:dst.writestr(e,data,compress_type=e.compress_type,compresslevel=6)
  else:
   with src.open(e) as fi,dst.open(e,'w') as fo:shutil.copyfileobj(fi,fo,1<<20)
with zipfile.ZipFile(ipa) as a,zipfile.ZipFile(out) as b:
 assert b.testzip() is None
 x,y=a.infolist(),b.infolist();assert len(x)==len(y)==902
 changed=[]
 for i,j in zip(x,y):
  assert (i.filename,i.file_size,i.external_attr,i.compress_type,i.date_time)==(j.filename,j.file_size,j.external_attr,j.compress_type,j.date_time),(i.filename,'metadata')
  if i.CRC!=j.CRC:changed.append(i.filename)
 assert changed==[main]
 assert hashlib.sha256(b.read(main)).hexdigest()==hashlib.sha256(data).hexdigest()
evidence=dict(input_ipa_sha256=sha(ipa),output_ipa_sha256=sha(out),output_bytes=out.stat().st_size,original_main_sha256=hashlib.sha256(original).hexdigest(),patched_main_sha256=hashlib.sha256(data).hexdigest(),patches=report,exact_changed_byte_offsets=[hex(i) for i in sorted(exact)],archive_entries=902,crc_test='passed',changed_entries=changed,history_header_preserved=True,normal_search_results_preserved=True,existing_dylibs_preserved=True,requires_resigning=True,device_validation='pending')
(root/'evidence.json').write_text(json.dumps(evidence,indent=2,ensure_ascii=False)+'\n')
print(json.dumps(evidence,indent=2,ensure_ascii=False))
