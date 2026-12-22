import subprocess,sys
EX=r'''fromstream(3|truncate_stream(inputs|select(.[0][0:2]==["log","entries"])))
 | select(type=="object" and .response.status==200)
 | select((.request.url|type)=="string" and (.request.url|split("?")[0])=="https://api.weibo.cn/2/statuses/container_detail_comment")
 | {original:.response._loonOriginal.content,captured:.response.content}
 | map_values(if type=="object" and (.text|type)=="string" and (.text|length)<=3500000 then {text,encoding} else null end)'''
try:
    result=subprocess.run(["jq","--stream","-cn",EX,sys.argv[1]],stderr=subprocess.DEVNULL,timeout=90)
    if result.returncode: raise ValueError("bad input")
except Exception:
    raise SystemExit("Phase 4 input extraction failed (raw input withheld)")
