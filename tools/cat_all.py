"""列出 Commons 分类下全部文件（不过滤尺寸），用于人工挑选。用法：python3 tools/cat_all.py "Category:xxx" ..."""
import sys,json,urllib.parse,urllib.request,time,re
UA={'User-Agent':'kangri-cover-tool/1.0 (research)'}
def get(p):
    return json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p),headers=UA),timeout=30))
for c in sys.argv[1:]:
    time.sleep(8); print('##',c)
    try:
        d=get({'action':'query','format':'json','generator':'categorymembers','gcmtitle':c,'gcmtype':'file|subcat','gcmlimit':'80','prop':'imageinfo','iiprop':'size|extmetadata','iiextmetadatafilter':'LicenseShortName|ImageDescription'})
        for pg in d.get('query',{}).get('pages',{}).values():
            ii=(pg.get('imageinfo') or [{}])[0]; m=ii.get('extmetadata',{})
            print('  ',pg['title'][:80],ii.get('width'),ii.get('height'),m.get('LicenseShortName',{}).get('value',''),'|',re.sub('<[^>]+>','',m.get('ImageDescription',{}).get('value',''))[:60].replace('\n',' '))
    except Exception as e: print('  ERR',e)
