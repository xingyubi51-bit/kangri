"""封面合成脚本（ImageMagick）。
配置表 C 里是每章的封面文字：(第一行白字, 第二行黄字, 副题, 裁切重心, 文字靠左/靠右, 字号缩放)。
运行前需要准备：raw/NN.jpg（素材原图，来源见 content/封面素材来源.md）与 fonts/NotoSansSC_900Black.ttf（思源黑体，SIL OFL）。
输出：covers/第NNN章_封面.jpg（1920×1080）。素材原图体积较大，未随源码打包。
"""
import subprocess,os,sys
F='fonts/NotoSansSC-Black.otf'  # 思源黑体 Black（SIL OFL），可从 notofonts/noto-cjk 仓库下载
TRIM={40:'7%',41:'2%'}  # 个别扫描件带白边，先裁掉
C={ # n: (l1,l2,sub,gravity,side,scale)
1:("三支军队，一场考试","谁学得最快？","1931 · 日军、国军、红军，各自手里有什么牌","center","L",1),
2:("头号敌人是苏联","先动手的却是中国","日本陆军的脑子里，到底装着什么","center","L",1),
3:("铁轨被炸毁后","火车照常通过","柳条湖：一场自编自演的爆炸","center","L",1),
4:("那一夜，枪在库里","“不抵抗”背后","东北军的编制、部署与命令链","center","L",1),
5:("一万多人","吞下整个东北","日军只做对了一件事：抱紧铁路","center","L",1),
6:("第一次，有人","把日军拦在江边","江桥抗战：马占山与嫩江桥","center","R",0.72),
7:("一座没打响的城","改写了东北","锦州：撤退、国联与关东军的两只手","center","L",1),
8:("老套筒对飞机","他们没有番号","东北义勇军：弱者的战术与困境","center","L",1),
9:("雪地里几十个人","点燃一支火种","东北抗日游击队的严寒求生","center","L",1),
10:("四小时拿下闸北？","结果打了一个多月","一·二八：日本海军陆战队的巷战算盘","center","L",0.9),
11:("把每一栋楼","变成堡垒","十九路军与第五军：闸北、江湾、庙行","center","L",1),
12:("大雾里的","背后一刀","浏河登陆：侧背登陆战术首次登场","center","L",1),
13:("协定签字之后","三方各自改了什么","淞沪停战：一座巨大的战术试验场","center","L",0.9),
14:("十五天，五场仗","红军怎么赢的","四次反“围剿”与运动战的成型","center","L",1),
15:("对手不再上当","碉堡一座接一座","第五次“围剿”：红军遇到的死局","center","L",1),
16:("八万六千人出发","不足一万到陕北","长征路上，战术是怎么被逼出来的","center","L",0.95),
17:("一百多名骑兵","进了省会","热河：十几万守军，十几天丢一省","center","L",1),
18:("背着大刀","摸向敌后","喜峰口夜袭：白天失利，夜里反击","center","L",1),
19:("炮火和飞机下","三天血战","古北口：中央军的阵地防御","center","L",1),
20:("没有大仗的四年","日军在演习","华北驻屯军：从一千多人到五千多人","center","L",1),
21:("德式钢盔","真能脱胎换骨？","“调整师”：计划六十个，只完成约二十个","center","L",1),
22:("这份计划","写中了一半","甲案、乙案与“以空间换时间”","center","L",1),
23:("东京的两份文件","写下对华战争","“一击论”与“不扩大论”之争","center","L",1),
24:("雪夜奔袭","百灵庙","绥远抗战：傅作义部的一场胜仗","center","R",0.9),
25:("一次扣留","改变三支军队","西安事变与国共再合作的军事账","center","L",1),
26:("战争前夜","三方家底全摊开","兵力、装备、编制、战术总表","center","L",1),
27:("一个士兵“失踪”","一座城不开门","卢沟桥之夜：战争怎样从演习里滑出来","center","L",1),
28:("两位将军","倒在同一天","南苑之战：二十九军没来得及回头","center","L",1),
29:("三条铁路","同时开打","日军华北方面军：把“决战”押在平原上","center","L",1),
30:("战车爬不上山","飞机用不着爬","南口战役（上）：山地防御的第一课","center","L",0.95),
31:("防线不是从","最强处崩开的","南口战役（下）：侧翼上的那道缝","center","L",1),
32:("同一场仗","数字对不上","平型关：一一五师的一次伏击","center","L",1),
33:("四万多人","凭什么走进敌后","洛川会议与独立自主的山地游击战","center","L",0.95),
34:("飞机在夜里","被烧了","雁门关、原平与阳明堡夜袭","center","L",1),
35:("南怀化的凌晨","一座反复易手的山头","忻口战役（上）：军长、师长与逐点争夺","center","L",0.95),
36:("正面守住了","背后却被绕开","忻口战役（下）：被另一个方向改写的结局","center","L",1),
37:("山西的账","正规战阶段结束","娘子关、太原：旧关小路与五天守城","center","L",1),
38:("三个师，三块山区","怎样在敌后站住","晋察冀、晋冀豫、晋西北：根据地的开辟","center","L",0.9),
39:("为什么偏偏","是上海？","淞沪会战的由来：把战场拉向长江下游","center","L",1),
40:("先发制人","一周没吃下","八一三：虹口、公大纱厂与攻坚火力的缺口","center","R",0.85),
41:("援军在江边","一天登陆","吴淞、川沙口：舰炮、滩头与两个师团","center","L",1),
42:("一个村子","一天易手几次","罗店：逐村逐屋的消耗战","center","L",1),
43:("六百人守一座城","撑了两天左右","宝山与蕴藻浜：重武器缺口下的层层防御","center","L",1),
44:("一道线","被从中间撕开","大场之战：国军为什么收回苏州河","center","L",1),
45:("八百壮士","其实约四百人","四行仓库：一座孤楼的军事账与舆论账","center","L",1),
46:("“六比〇”","只是开头","淞沪空战与海军：中国空军与海防的有限作用","south","L",1),
47:("同一招","隔了五年多","金山卫登陆：日军第十军的侧背突击","center","L",1),
48:("一个月的计划","打了三个月","淞沪会战战术总评：三方各改了什么","center","L",1),
49:("修了好几年的线","只守了十几天","吴福线与锡澄线：国防工事为什么没挡住","center","L",1),
50:("东京画的线","前线没认","日军越过“制令线”：“南京必须攻占”的形成","center","L",1),
51:("守城的人","先收走渡船","南京保卫战（上）：背靠长江的首都怎样布防","center","L",1),
52:("一份油印的命令","两种后果","南京保卫战（下）：城破之后，撤退为何失序","center","L",1),
53:("六个星期","三十万以上","南京大屠杀：日本侵略军的战争罪行","center","L",1),
54:("不到一个月","两百多公里","华北平原的战线：津浦线与平汉线上的日军推进","center","L",1),
55:("守了四十天的河","一夜就过去了","山东黄河防线：第三集团军的撤退与鲁南的真空","center","L",1),
56:("收了七座县城","又把铁路拆了","八路军在敌后：1937年冬的“扰、袭、破”","center","L",1),
57:("二万人分八路","一个月后退回","晋察冀军区的建立与反“围攻”","center","L",1),
58:("三仗","三种打法","神头岭、响堂铺、长乐村：第一二九师的伏击与急袭","center","L",1),
59:("打到了黄河边","没能站到对岸","临汾、风陵渡与黄河晋陕防线","center","L",1),
60:("“不以国民政府为对手”","兵不够用了","1938年初日军战略调整：一份声明背后的兵力账","center","L",0.9),
61:("原定守三天","打了四天半","滕县与临沂：台儿庄之前的两次阻击","center","L",1),
62:("一个师，一座镇","一间屋一间屋地争","台儿庄（上）：巷战与寸土必争","center","L",0.9),
63:("两支日军","各被拦在一边","台儿庄（下）：外线机动与围攻","center","L",1),
64:("赢了一仗","没赢下战局","台儿庄的得与失：日军的教训与国军的自我评估","center","L",1),
65:("一座空城","换走六十万人","徐州会战后期：突围与分散的战术","center","L",1),
66:("十二个师围一个","师团没围住","兰封战役：土肥原师团的孤立与国军的围歼尝试","center","L",0.9),
67:("三十米的口子","淹出黄泛区","花园口决堤：战术意图、实施与民众灾难","center","L",1),
68:("守武汉","不死守武汉","武汉会战总体态势：积小胜为大胜","center","L",1),
69:("沉船几十艘","守了不到一周","马当、湖口与九江：长江要塞的攻防","center","L",1),
}
CROP={63:'2253x1267+1004+811',64:'1728x1136+240+176'}  # 第063章：取雕像头部一带；第064章：取砖墙展品部分，裁去展框；第067章素材已用 Pillow 预先从《豫省黄河全图》左段（黄河与堤防）裁成 3600×2025（原图过宽，ImageMagick 受限）
def run(args): subprocess.run(args,check=True)
def base(n,g):
    out=f'tmp_base_{n}.jpg'
    if n==1:
        args=['convert']
        for k,gv in (('01a','center'),('01b','center'),('01c','north')):
            args+=['(',f'raw/{k}.jpg','-resize','640x1080^','-gravity',gv,'-extent','640x1080','-colorspace','Gray','-contrast-stretch','1%x1%',')']
        args+=['+append','-fill','#ffffff','-draw','rectangle 638,0 642,1080','-draw','rectangle 1278,0 1282,1080',out]
        run(args); return out
    src=f'raw/{n:02d}.jpg'
    pre=['-shave',TRIM[n]] if n in TRIM else []
    if n==35: pre=['-gravity','east','-crop','53%x100%+0+0','+repage']  # 取跨页右半，避开装订缝
    if n==24: pre=['-gravity','south','-crop','100%x74%+0+0','+repage']  # 裁掉原图上自带的竖排题字
    if n in CROP: pre=['-crop',CROP[n],'+repage']
    if n==40: pre=['-gravity','center','-crop','93%x88%+0+0','+repage']
    run(['convert',src]+pre+['-resize','1920x1080^','-gravity',g,'-extent','1920x1080',out])
    return out
def make(n):
    l1,l2,sub,g,side,sc=C[n]
    b=base(n,g)
    out=f'covers/第{n:03d}章_封面.jpg'
    L=(side=='L')
    sat='38' if n in (16,17,18,26) else '70'
    args=['convert',b,'-modulate','100,'+sat+',100','-sigmoidal-contrast','3,50%','-fill','#2a1a0a','-colorize','10%']
    # side gradient + bottom gradient
    args+=['(','-size','1080x1920','gradient:#000000e6-#00000000','-rotate','-90' if L else '90',')','-composite']
    args+=['(','-size','1920x340','gradient:#00000000-#000000f2',')','-gravity','south','-composite']
    args+=['-gravity','northwest']
    # badge
    args+=['-fill','#FFD21F','-stroke','none','-draw','rectangle 80,64 340,142']
    args+=['-font',F,'-pointsize','54','-fill','#111111','-annotate','+100+70',f'第{n:03d}章']
    args+=['-fill','white','-stroke','black','-strokewidth','8','-pointsize','46','-annotate','+365+76','烽火中的学习']
    args+=['-stroke','none','-fill','white','-pointsize','46','-annotate','+365+76','烽火中的学习']
    def line(txt,col,ps,y,sw):
        ps=int(min(ps,1560/len(txt)))
        if L:
            gx=80; 
            return ['-gravity','northwest',f'-pointsize',str(ps),'-stroke','black','-strokewidth',str(sw),'-fill','black','-annotate',f'+{gx}+{y}',txt,'-stroke','none','-fill',col,'-annotate',f'+{gx}+{y}',txt]
        return ['-gravity','northeast',f'-pointsize',str(ps),'-stroke','black','-strokewidth',str(sw),'-fill','black','-annotate',f'+80+{y}',txt,'-stroke','none','-fill',col,'-annotate',f'+80+{y}',txt]
    p1=int(150*sc); p2=int(176*sc)
    args+=line(l1,'#FFFFFF',p1,300,18)
    args+=line(l2,'#FFD21F',p2,300+int(p1*1.28),20)
    # sub
    args+=['-gravity','southwest' if L else 'southeast','-fill','#D7261E','-stroke','none','-draw','rectangle 0,0 0,0']
    sx=80
    subps=min(58,int(1700/len(sub)))
    args+=['-pointsize',str(subps),'-stroke','black','-strokewidth','8','-fill','black','-annotate',f'+{sx}+70',sub,'-stroke','none','-fill','white','-annotate',f'+{sx}+70',sub]
    args+=['-quality','92',out]
    run(args)
    if n==1:
        # labels on panels
        a=['convert',out,'-font',F,'-pointsize','70','-gravity','northwest']
        for x,t in ((250,'日军'),(890,'国军'),(1530,'红军')):
            a+=['-stroke','black','-strokewidth','10','-fill','black','-annotate',f'+{x}+810',t,'-stroke','none','-fill','#FFD21F','-annotate',f'+{x}+810',t]
        a+=['-quality','92',out]; run(a)
    return out
if __name__=='__main__':
    ns=[int(x) for x in sys.argv[1:]] or sorted(C)
    for n in ns: make(n); print('cover',n)
    for f in os.listdir('.'):
        if f.startswith('tmp_base_'): os.remove(f)
