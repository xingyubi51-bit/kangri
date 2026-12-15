"""Commons 检索（打印所有尺寸，标出≥2000）。用法：python3 tools/cs3.py 关键词..."""
import sys,json,urllib.parse,urllib.request,re,time
UA={'User-Agent':'kangri-cover-tool/1.0 (research; contact: none)'}
def q(term,limit=20):
    p={'action':'query','format':'json','generator':'search','gsrsearch':term,'gsrnamespace':'6','gsrlimit':str(limit),
       'prop':'imageinfo','iiprop':'size|extmetadata|url','iiextmetadatafilter':'LicenseShortName|Artist|ImageDescription'}
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
    out=[]
    for pg in d.get('query',{}).get('pages',{}).values():
        ii=(pg.get('imageinfo') or [{}])[0]
        w,h=ii.get('width',0),ii.get('height',0)
        m=ii.get('extmetadata',{})
        out.append((pg['title'],w,h,m.get('LicenseShortName',{}).get('value',''),re.sub('<[^>]+>','',m.get('ImageDescription',{}).get('value',''))[:80]))
    return out
for t in sys.argv[1:]:
    time.sleep(7)
    print('##',t,flush=True)
    try:
        for r in q(t):
            if r[1]>=1500 or r[2]>=1500: print('  ',('★' if max(r[1],r[2])>=2000 else ' '),r,flush=True)
    except Exception as e: print('  ERR',e,flush=True)
