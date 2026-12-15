"""在 Wikimedia Commons 检索候选封面素材（长边≥2000像素），打印标题/尺寸/授权。用法：python3 tools/commons_search.py 关键词1 关键词2 ..."""
import sys,json,urllib.parse,urllib.request,re
UA={'User-Agent':'kangri-cover-tool/1.0 (research; contact: none)'}
def q(term,limit=25):
    p={'action':'query','format':'json','generator':'search','gsrsearch':term+' filetype:bitmap','gsrnamespace':'6','gsrlimit':str(limit),
       'prop':'imageinfo','iiprop':'size|extmetadata|url','iiextmetadatafilter':'LicenseShortName|Artist|ImageDescription'}
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
    out=[]
    for pg in d.get('query',{}).get('pages',{}).values():
        ii=(pg.get('imageinfo') or [{}])[0]
        w,h=ii.get('width',0),ii.get('height',0)
        if max(w,h)>=2000:
            m=ii.get('extmetadata',{})
            out.append((pg['title'],w,h,m.get('LicenseShortName',{}).get('value',''),re.sub('<[^>]+>','',m.get('ImageDescription',{}).get('value',''))[:90]))
    return out
import time
for t in sys.argv[1:]:
    time.sleep(10)
    print('##',t)
    try:
        for r in q(t): print(' ',r)
    except Exception as e: print('  ERR',e)
