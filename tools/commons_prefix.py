import sys,json,urllib.parse,urllib.request,time,re
UA={'User-Agent':'kangri-cover-tool/1.0 (research)'}
def get(p):
    return json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p),headers=UA),timeout=30))
for pre in sys.argv[1:]:
    time.sleep(8)
    d=get({'action':'query','format':'json','generator':'allimages','gaiprefix':pre,'gailimit':'200','prop':'imageinfo','iiprop':'size|extmetadata','iiextmetadatafilter':'ImageDescription'})
    rows=[]
    for pg in d['query']['pages'].values():
        ii=pg['imageinfo'][0]; desc=re.sub('<[^>]+>','',ii.get('extmetadata',{}).get('ImageDescription',{}).get('value',''))
        desc=desc.replace('Picture from the archive of Mission Covenant Church of Sweden.','').strip()
        rows.append((pg['title'].replace('File:',''),ii['width'],ii['height'],desc[:80]))
    for r in sorted(rows): 
        if r[3] and r[3] not in('China.','China'): print(r)
    print('##',pre,len(rows))
