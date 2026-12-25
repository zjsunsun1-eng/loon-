import zipfile, hashlib, json, pathlib, shutil, sys, struct
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
root=pathlib.Path(__file__).parent
ipa=root/'TencentVideo-9.05.10-preroll-clean-v1.ipa'
binary=root/'v1-main.bin'
out=root/'TencentVideo-9.05.10-adclean-v3-stability.ipa'
main='Payload/live4iphoneRel.app/live4iphoneRel'
patches=json.loads((root/'patches.json').read_text())
def digest(p):
 with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
assert digest(ipa)=='662a3e0c3041e844fcbf0bbdac19ca9c3619921f74db517f4c5c4f7e8a5507f8'
assert digest(binary)=='3b7e93f47e1cf455395614d0516a191a8e3d4cb6ceeb7617984885f94d449a8e'
data=bytearray(binary.read_bytes()); original=bytes(data)
assert data[0xb6bc2cc:0xb6bc2d0].hex()=='0a000014'
cs=Cs(CS_ARCH_ARM64,CS_MODE_ARM); exact=set()
for p in patches:
 off=int(p['offset'],16);old=bytes.fromhex(p['before']);new=bytes.fromhex(p['after'])
 assert len(old)==len(new) and off%4==0 and len(new)%4==0
 assert data[off:off+len(old)]==old,(p['name'],data[off:off+len(old)].hex())
 assert all(i not in exact for i in range(off,off+len(old)))
 for i,(a,b) in enumerate(zip(old,new)):
  if a!=b:exact.add(off+i)
 data[off:off+len(new)]=new
 p['old_disassembly']=[f"{i.mnemonic} {i.op_str}" for i in cs.disasm(old,off)]
 p['new_disassembly']=[f"{i.mnemonic} {i.op_str}" for i in cs.disasm(new,off)]
 assert len(p['old_disassembly'])==len(old)//4==len(p['new_disassembly'])
assert all(data[i]==original[i] for i in range(0xb6bc2cc,0xb6bc2d0))
for off in exact: assert data[off]!=original[off]
# Full binary diff with chunk comparison, only listed offsets.
actual=set()
for k in range(0,len(data),1<<20):
 a=original[k:k+(1<<20)]; b=data[k:k+(1<<20)]
 if a!=b: actual.update(k+i for i,(x,y) in enumerate(zip(a,b)) if x!=y)
assert actual==exact
with zipfile.ZipFile(ipa) as src, zipfile.ZipFile(out,'w',allowZip64=True) as dst:
 dst.comment=src.comment
 for e in src.infolist():
  if e.filename==main:
   dst.writestr(e,data,compress_type=e.compress_type,compresslevel=6)
  else:
   with src.open(e) as fi,dst.open(e,'w') as fo:shutil.copyfileobj(fi,fo,1<<20)
with zipfile.ZipFile(ipa) as a,zipfile.ZipFile(out) as b:
 assert b.testzip() is None
 x,y=a.infolist(),b.infolist();assert len(x)==len(y)==4793
 changed=[]
 for i,j in zip(x,y):
  assert (i.filename,i.file_size,i.external_attr,i.compress_type,i.date_time)==(j.filename,j.file_size,j.external_attr,j.compress_type,j.date_time),(i.filename,'metadata')
  if i.CRC!=j.CRC:changed.append(i.filename)
 assert changed==[main]
 with b.open(main) as f:assert hashlib.file_digest(f,'sha256').hexdigest()==hashlib.sha256(data).hexdigest()
evidence={'input_ipa_sha256':digest(ipa),'output_ipa_sha256':digest(out),'output_bytes':out.stat().st_size,'main_binary_sha256':hashlib.sha256(data).hexdigest(),'patches':patches,'v1_preroll_preserved':True,'changed_byte_offsets':[hex(i) for i in sorted(exact)],'archive_entries':4793,'crc_test':'passed','changed_archive_entries':changed,'requires_resigning':True,'device_validation':'pending'}
(root/'v3-evidence.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(evidence,ensure_ascii=False,indent=2))

