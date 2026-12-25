import os,zipfile,struct,hashlib,shutil,copy,json
from pathlib import Path
from capstone import Cs,CS_ARCH_ARM64,CS_MODE_ARM
root=Path('txipa')
original=root/'tencent.ipa'
out=Path('txipa-patch/TencentVideo-9.05.10-preroll-clean-v1.ipa')
binary_name='Payload/live4iphoneRel.app/live4iphoneRel'
binary=root/'Payload__live4iphoneRel.app__live4iphoneRel'
patched=Path('txipa-patch/live4iphoneRel')
def sha(path):
 h=hashlib.sha256()
 with open(path,'rb') as f:
  for x in iter(lambda:f.read(1024*1024),b''):h.update(x)
 return h.hexdigest()
assert sha(original)=='64521fd42228fe791f5da3891fd75426ea84c37aa9307032f0ac7205df0dbd1e'
# Existing native conditional: tbz w23,#0,#0xb6bc2f4. Change only to unconditional same local destination.
offset=0xb6bc2cc; dest=0xb6bc2f4
md=Cs(CS_ARCH_ARM64,CS_MODE_ARM)
shutil.copyfile(binary,patched)
with open(patched,'r+b') as f:
 f.seek(offset);old=f.read(4);op=next(md.disasm(old,offset))
 assert op.mnemonic=='tbz' and op.op_str=='w23, #0, #0xb6bc2f4',(op.mnemonic,op.op_str)
 new=struct.pack('<I',0x14000000|(((dest-offset)//4)&0x03ffffff))
 newop=next(md.disasm(new,offset));assert newop.mnemonic=='b' and newop.op_str=='#0xb6bc2f4'
 f.seek(offset);f.write(new)
# Exact binary diff and guard surrounding control flow
diff=[]
with open(binary,'rb') as a,open(patched,'rb') as b:
 pos=0
 while True:
  x,y=a.read(1<<20),b.read(1<<20)
  assert len(x)==len(y)
  if not x:break
  if x!=y:diff.extend(pos+i for i,(u,v) in enumerate(zip(x,y)) if u!=v)
  pos+=len(x)
assert 0<len(diff)<=4 and all(offset<=d<offset+4 for d in diff),diff
assert binary.stat().st_size==patched.stat().st_size
with open(patched,'rb') as f:
 f.seek(0xb6bc230);dis=[(hex(i.address),i.mnemonic,i.op_str) for i in md.disasm(f.read(16),0xb6bc230)]
 assert dis[1][1:] == ('cmp','x0, #1') and dis[2][1:] == ('b.ne','#0xb6bc274'),dis
# Preserve all entries, metadata, resources, signatures and entitlements; signature of modified app is no longer valid until re-signed.
with zipfile.ZipFile(original) as zi,zipfile.ZipFile(out,'w',allowZip64=True) as zo:
 zo.comment=zi.comment
 for item in zi.infolist():
  info=copy.copy(item)
  if item.is_dir():
   zo.writestr(info,b'');continue
  with zo.open(info,'w',force_zip64=item.file_size>=2**31) as dst:
   if item.filename==binary_name:
    with open(patched,'rb') as src:shutil.copyfileobj(src,dst,1024*1024)
   else:
    with zi.open(item) as src:shutil.copyfileobj(src,dst,1024*1024)
with zipfile.ZipFile(original) as a,zipfile.ZipFile(out) as b:
 af,bf=a.infolist(),b.infolist();assert len(af)==len(bf)
 changes=[]
 for i,j in zip(af,bf):
  assert i.filename==j.filename and i.file_size==j.file_size and i.external_attr==j.external_attr,(i.filename,j.filename)
  if i.CRC!=j.CRC:changes.append(i.filename)
 assert changes==[binary_name],changes
 assert b.testzip() is None
 # Read patched executable in final archive and compare its digest to staged binary
 h=hashlib.sha256()
 with b.open(binary_name) as f:
  for x in iter(lambda:f.read(1<<20),b''):h.update(x)
 assert h.hexdigest()==sha(patched)
 report={'scope':'pre-roll ad type 1 only; preserve other strategy paths','input_ipa_sha256':sha(original),'output_ipa_sha256':sha(out),'output_ipa_bytes':out.stat().st_size,'binary_before_sha256':sha(binary),'binary_after_sha256':sha(patched),'instruction_offset':hex(offset),'original_instruction':old.hex(),'patched_instruction':new.hex(),'changed_byte_offsets':[hex(x) for x in diff],'all_zip_entries':len(af),'changed_zip_entries':changes,'zip_crc_test':'passed','native_no_ad_branch':hex(dest),'non_preroll_branch_guard':dis,'requires_resigning':True,'device_validation':'not performed'}
 Path('txipa-patch/evidence.json').write_text(json.dumps(report,indent=2)+'\n')
 print(json.dumps(report,indent=2))
