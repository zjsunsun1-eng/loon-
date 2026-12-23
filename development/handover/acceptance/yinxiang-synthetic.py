"""Re-run archived Yinxiang test using fresh synthetic fixture only; not real 19:44 response."""
from pathlib import Path
import json, sys, tempfile, shutil, subprocess
ROOT=Path(__file__).resolve().parents[3]
ARCHIVE=ROOT/'development/snapshots/2026-12-22/yinxiang-mitm-2039'
sample={'icon':{'2x':{'dark':'https://cdn.yinxiang.com/market/fixture/top/dark2x.png','light':'https://cdn.yinxiang.com/market/fixture/top/light2x.png'},'3x':{'dark':'https://cdn.yinxiang.com/market/fixture/top/dark3x.png','light':'https://cdn.yinxiang.com/market/fixture/top/light3x.png'}},'url':'https://fixture.invalid/marketing','activity_type':0}
encoded=json.dumps(sample,ensure_ascii=False,separators=(',',':'))
fixture={'homepage_topbar':encoded,'home_promotion_for_eight_years':encoded,'other':'fixture-only','show_knowledge_graph':'true','member':'false','ordinary_notes':'keep'}
with tempfile.TemporaryDirectory() as tmp:
    p=Path(tmp)
    for name in ('candidate.plugin','rollback.plugin','test.py'):shutil.copyfile(ARCHIVE/name,p/name)
    (p/'public-config.json').write_text(json.dumps(fixture,ensure_ascii=False))
    print('SYNTHETIC ONLY: old test.py calls its input public-config; here it is a generated fixture, not historical HTTP response.',flush=True)
    subprocess.run([sys.executable,'-B','test.py'],cwd=p,check=True)
