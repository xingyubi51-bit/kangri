"""Commons 批量检索（只打印长边≥1600 的文件，★=≥2000）。用法：python3 tools/cs4.py 关键词..."""
import sys,json,urllib.parse,urllib.request,re,time
UA={'User-Agent':'kangri-cover-tool/1.0 (research; contact: none)'}
def q(term,limit=25):
    p={'action':'query','format':'json','generator':'search','gsrsearch':term,'gsrnamespace':'6','gsrlimit':str(limit),
       'prop':'imageinfo','iiprop':'size|extmetadata','iiextmetadatafilter':'LicenseShortName'}
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    for i in range(3):
        try:
            d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30)); break
        except Exception as e:
            time.sleep(8); d={}
    out=[]
    for pg in d.get('query',{}).get('pages',{}).values():
        ii=(pg.get('imageinfo') or [{}])[0]
        w,h=ii.get('width',0),ii.get('height',0)
        out.append((pg['title'].replace('File:',''),w,h,ii.get('extmetadata',{}).get('LicenseShortName',{}).get('value','')))
    return out
for t in sys.argv[1:]:
    time.sleep(2.5); print('##',t,flush=True)
    for r in q(t):
        if max(r[1],r[2])>=1600: print('  ','★' if max(r[1],r[2])>=2000 else ' ',r[0][:85],r[1],r[2],r[3],flush=True)
