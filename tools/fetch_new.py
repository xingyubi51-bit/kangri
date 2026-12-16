"""第105–144章补配素材下载（带限流重试）。素材清单见 content/封面素材来源.md。用法：python3 tools/fetch_new.py [章号...]"""
import urllib.parse,urllib.request,time,os,sys
UA={'User-Agent':'kangri-cover-tool/1.1 (https://github.com/xingyubi51-bit/kangri; cover research) python-urllib'}
L=[
(129,"Unit 731 War Crime Exhibition Hall 1.jpg",3840),
(136,"Shajiabang scenic spot, Changshu 20241110.jpg",3840),
(137,"Yang Jingyu Memorial Park.jpg",None),
(138,"Chinese troops at Ramgarh Training Center NARA 111-SC-193543.tif",3840),
(112,"Taihang Wuzhi Mountain 1.jpg",3840),
(118,"View near Zhumadian West Station.jpg",None),
(131,"Fuxing Village Zunhua Tangshan Hebei China.jpg",3840),
(144,"CAVE DWELLINGS, I-CHANG GORGE, RIVER YANGTSZE.jpg",3115),
(139,"231227-F-IO108-005 A C-46 flies over the Hump.jpg",3840),
]
only=[int(x) for x in sys.argv[1:]]
for n,name,w in L:
    if only and n not in only: continue
    out=f'raw/{n:02d}.jpg'
    if os.path.exists(out) and os.path.getsize(out)>50000: continue
    u='https://commons.wikimedia.org/wiki/Special:FilePath/'+urllib.parse.quote(name.replace(' ','_'))+(f'?width={w}' if w else '')
    for i in range(6):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=180).read()
            open(out,'wb').write(d); print(n,len(d),flush=True); break
        except Exception as e:
            print(n,'retry',i,e,flush=True); time.sleep(20+10*i)
    time.sleep(6)
