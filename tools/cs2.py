"""限量版 Commons 检索：每个关键词只列前 N 条（长边≥2000）。用法：python3 tools/cs2.py N 关键词..."""
import sys,json,urllib.parse,urllib.request,re,time
UA={'User-Agent':'kangri-cover-tool/1.0 (research)'}
N=int(sys.argv[1])
for t in sys.argv[2:]:
    time.sleep(12); print('##',t)
    p={'action':'query','format':'json','generator':'search','gsrsearch':t+' filetype:bitmap','gsrnamespace':'6','gsrlimit':'30','prop':'imageinfo','iiprop':'size|extmetadata','iiextmetadatafilter':'LicenseShortName|ImageDescription'}
    try:
        d=json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p),headers=UA),timeout=30))
        n=0
        for pg in sorted(d.get('query',{}).get('pages',{}).values(),key=lambda x:x.get('index',0)):
            ii=(pg.get('imageinfo') or [{}])[0]; w,h=ii.get('width',0),ii.get('height',0)
            if max(w,h)>=2000 and n<N:
                n+=1; m=ii.get('extmetadata',{})
                print('  ',pg['title'][5:90],w,h,m.get('LicenseShortName',{}).get('value',''),'|',re.sub('<[^>]+>','',m.get('ImageDescription',{}).get('value',''))[:50].replace('\n',' '))
    except Exception as e: print('  ERR',e)
