"""列出 Wikimedia Commons 某分类下长边≥2000像素的文件。用法：python3 tools/commons_cat.py "Category:Eighth Route Army" ..."""
import sys,json,urllib.parse,urllib.request,time,re
UA={'User-Agent':'kangri-cover-tool/1.0 (research)'}
def get(p):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
for c in sys.argv[1:]:
    time.sleep(8); print('##',c)
    try:
        d=get({'action':'query','format':'json','generator':'categorymembers','gcmtitle':c,'gcmtype':'file|subcat','gcmlimit':'60','prop':'imageinfo','iiprop':'size|extmetadata','iiextmetadatafilter':'LicenseShortName|ImageDescription'})
        n=0
        for pg in d.get('query',{}).get('pages',{}).values():
            t=pg['title']
            if t.startswith('Category:'): print('  [sub]',t); continue
            ii=(pg.get('imageinfo') or [{}])[0]; w,h=ii.get('width',0),ii.get('height',0)
            if max(w,h)>=2000 and n<14:
                m=ii.get('extmetadata',{}); n+=1
                print('  ',t,w,h,m.get('LicenseShortName',{}).get('value',''),'|',re.sub('<[^>]+>','',m.get('ImageDescription',{}).get('value',''))[:70])
    except Exception as e: print('  ERR',e)
