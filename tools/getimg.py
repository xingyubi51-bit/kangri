"""下载 Commons 文件。用法：python3 tools/getimg.py "File:xxx.jpg" 输出路径 [最大宽度]"""
import sys,urllib.parse,urllib.request,time
UA={'User-Agent':'kangri-cover-tool/1.0 (research)'}
name=sys.argv[1].replace('File:','').replace(' ','_'); out=sys.argv[2]; w=sys.argv[3] if len(sys.argv)>3 else None
u='https://commons.wikimedia.org/wiki/Special:FilePath/'+urllib.parse.quote(name)+(f'?width={w}' if w else '')
for i in range(4):
    try:
        d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=120).read(); open(out,'wb').write(d); print(out,len(d)); break
    except Exception as e:
        print('retry',e); time.sleep(10)
