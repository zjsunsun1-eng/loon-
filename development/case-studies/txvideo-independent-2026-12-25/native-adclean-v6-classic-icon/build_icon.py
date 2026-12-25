import io, os, zipfile, hashlib, plistlib, copy, json
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).parent
source=ROOT.parent/'TencentVideo-9.05.10-adclean-v5-feed.ipa'
out=ROOT.parent/'TencentVideo-9.05.10-adclean-v6-classic-icon.ipa'
app='Payload/live4iphoneRel.app/'
def sha(b): return hashlib.sha256(b).hexdigest()
def fsha(p):
 with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
assert fsha(source)=='c9cdece028bbdcbce8c1eb6093ff6b3de5d7013f648c01fc3909368acc3348ec'
image=Image.open(ROOT/'classic-source.png').convert('RGB')
assert image.size==(512,512)
# Standalone legacy icon files named uniquely, so iOS doesn't use the compiled campaign AppIcon.
icons={'ClassicAppIcon60x60@2x.png':120,'ClassicAppIcon60x60@3x.png':180,
 'ClassicAppIcon76x76@2x~ipad.png':152,'ClassicAppIcon83.5x83.5@2x~ipad.png':167,
 'ClassicAppIcon76x76.png':76}
assets={}
for name,size in icons.items():
 b=io.BytesIO()
 image.resize((size,size),Image.Resampling.LANCZOS).save(b,format='PNG',optimize=True)
 assets[app+name]=b.getvalue()
with zipfile.ZipFile(source) as a:
 old_data=a.read(app+'Info.plist');old=plistlib.loads(old_data);new=copy.deepcopy(old)
 for key,files in [('CFBundleIcons',['ClassicAppIcon60x60']),('CFBundleIcons~ipad',['ClassicAppIcon60x60','ClassicAppIcon76x76','ClassicAppIcon83.5x83.5'])]:
  primary=new[key]['CFBundlePrimaryIcon']
  primary['CFBundleIconFiles']=files
  primary.pop('CFBundleIconName',None)
  primary.pop('NSAppIconComplementingColorNames',None)
 new['CFBundleIconFiles']=['ClassicAppIcon60x60']
 assert new['CFBundleIdentifier']==old['CFBundleIdentifier']
 # Verify only the specified icon keys changed in the property list.
 allowed={'CFBundleIcons','CFBundleIcons~ipad','CFBundleIconFiles'}
 assert all(old.get(k)==new.get(k) for k in set(old)|set(new) if k not in allowed)
 assert new['CFBundleIcons']['CFBundleAlternateIcons']==old['CFBundleIcons']['CFBundleAlternateIcons']
 with zipfile.ZipFile(out,'w',allowZip64=True) as b:
  b.comment=a.comment
  for entry in a.infolist():
   data=plistlib.dumps(new,fmt=plistlib.FMT_XML,sort_keys=False) if entry.filename==app+'Info.plist' else a.read(entry)
   b.writestr(entry,data)
  for k,v in assets.items():b.writestr(k,v,compress_type=zipfile.ZIP_DEFLATED)
# Verify by comparing CRC, sizes, metadata, and SHA of executable, and test archives fully.
with zipfile.ZipFile(source) as a,zipfile.ZipFile(out) as b:
 assert b.testzip() is None
 oldset=set(a.namelist());newset=set(b.namelist())
 assert newset-oldset==set(assets) and oldset<=newset
 modified=[n for n in oldset if (a.getinfo(n).CRC,a.getinfo(n).file_size)!=(b.getinfo(n).CRC,b.getinfo(n).file_size)]
 assert modified==[app+'Info.plist'],modified
 exe=app+'live4iphoneRel'
 exe_sha=sha(b.read(exe))
 assert exe_sha==sha(a.read(exe))=='9b8bd43d125385687dfc61b35ac0afd4de83f10a7525f9327a92ef5ecb4ec6b8'
 assert all(a.read(n)==b.read(n) for n in oldset if n in (app+'Assets.car',app+'OriginalDefault.png',app+'OriginalDefaultDark.png',app+'OriginalDefaultTinted.png'))
 for n,size in icons.items():
  im=Image.open(io.BytesIO(b.read(app+n)));im.verify();assert im.size==(size,size) and im.mode=='RGB'
 ev={'input_sha256':fsha(source),'output_sha256':fsha(out),'output_bytes':out.stat().st_size,'old_entries':len(a.infolist()),'new_entries':len(b.infolist()),'modified_original_entries':modified,'new_icons':icons,'executable_sha256':exe_sha,'icon_source_sha256':fsha(ROOT/'classic-source.png'),'icon_source':'Official Tencent Video Mac App Store listing, classic white-background flat mark','static_zip_test':'passed','device_test':'pending','version_label':'V6 icon-only, original app version 9.05.10 build 25345 unchanged'}
 (ROOT/'evidence.json').write_text(json.dumps(ev,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps(ev,ensure_ascii=False,indent=2))

