"""按文件名前缀列出 Commons 文件（容错版）。用法：python3 tools/cp2.py "前缀1" ..."""
import sys,json,urllib.parse,urllib.request,time,re
UA={'User-Agent':'kangri-cover-tool/1.0 (research)'}
def get(p):
    return json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p),headers=UA),timeout=30))
for pre in sys.argv[1:]:
    time.sleep(6)
    try:
        d=get({'action':'query','format':'json','generator':'allimages','gaiprefix':pre,'gailimit':'200','prop':'imageinfo','iiprop':'size|extmetadata','iiextmetadatafilter':'ImageDescription'})
    except Exception as e:
        print('ERR',pre,e,flush=True); continue
    rows=[]
    for pg in d.get('query',{}).get('pages',{}).values():
        ii=(pg.get('imageinfo') or [{}])[0]; md=ii.get('extmetadata') or {}
        desc=re.sub('<[^>]+>','',md.get('ImageDescription',{}).get('value','') if isinstance(md,dict) else '')
        rows.append((pg['title'].replace('File:',''),ii.get('width'),ii.get('height'),desc[:110].replace('\n',' ')))
    for r in sorted(rows): print(r,flush=True)
    print('##',pre,len(rows),flush=True)
