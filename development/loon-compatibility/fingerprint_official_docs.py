"""Official Loon documentation content fingerprints; no third-party target probes."""
import concurrent.futures, hashlib, html.parser, json, re, subprocess, unicodedata
DOCS=("Plugin/","Rewrite/rewrite_v2/","Script/script_v2/","Script/script_api/","MitM/")
VOID=set("area base br col embed hr img input link meta param source track wbr".split())
SKIP={"script","style","nav","button","footer","aside"}
class Text(html.parser.HTMLParser):
 def __init__(self):
  super().__init__(); self.stack=[];self.capture=False;self.skip=0;self.text=[];self.done=False
 def handle_starttag(self,t,attrs):
  if self.done:return
  if t=="article" and not self.capture:self.capture=True;self.stack=[t];return
  if not self.capture:return
  if t not in VOID:self.stack.append(t)
  if t in SKIP:self.skip+=1
  if t in ("p","pre","tr","li","h1","h2","h3","h4","br"):self.text.append(" ")
 def handle_endtag(self,t):
  if not self.capture or self.done:return
  if t in self.stack:
   while self.stack:
    last=self.stack.pop()
    if last in SKIP:self.skip=max(self.skip-1,0)
    if t==last:break
   if not self.stack:self.done=True
 def handle_data(self,x):
  if self.capture and not self.done and not self.skip:self.text.append(x)
 def normalized(self):
  return re.sub(r"\s+"," ",unicodedata.normalize("NFC","".join(self.text))).strip()
def get(path):
 url="https://nsloon.app/docs/"+path
 try:
  result=subprocess.run(["curl","--compressed","-fsSL","--max-time","9",url],capture_output=True,check=True)
  p=Text();p.feed(result.stdout.decode("utf8",errors="strict")); text=p.normalized()
  if len(text)<300: return path,{"url":url,"status":"unavailable_article"}
  return path,{"url":url,"status":"ok","normalized_sha256":hashlib.sha256(text.encode()).hexdigest(),"normalized_chars":len(text)}
 except (ValueError,OSError,subprocess.SubprocessError):return path,{"url":url,"status":"unavailable"}
if __name__=="__main__":
 with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool: print(json.dumps(dict(pool.map(get,DOCS)),indent=2))
