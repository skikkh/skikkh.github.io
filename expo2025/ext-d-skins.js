// 中央北の棟に貼ってあった、ぼやけた写真の面を、素材の式で描き直す。写真の色は使わない。
// 元の形に付いた画像上の位置（3072画素を1500に縮めた座標）で、壁、窓、屋根、床の種類を分ける。
// 板の幅、合わせ目、色は、協会の360度実写（362・370・403〜407・480、リング上の内側29〜37番）と元の画像の正射影から読んだ。
// 文字と旗、絵の面は変えずに残す。
// トルコ館の赤い縦材、柱、梁。来場者の写真（撮影者3人、晴れ、曇り、雨）と協会の360度実写の、白い館名との比と色みに合わせた
const turkishRed=[.80,.12,.137]
const v=a=>`vec3(${a.map(x=>x.toFixed(3)).join(',')})`,f=x=>Number(x).toFixed(4)
const head=`
#define SKIN_D
float skinHash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453);}
float skinLine(float x,float p,float w){float q=x/p,a=max(fwidth(q),1e-5);return (1.-smoothstep(w/p*.5,w/p*.5+a,abs(fract(q+.5)-.5)))*min(1.,w/(p*a));}
`
// 1枚ずつの平らな板。幅pw、高さph、合わせ目の太さw。
const panel=(col,pw=.91,ph=0,w=.008,gloss=.05)=>`
 {vec2 idS=vec2(floor(alongS/${f(pw)}+.5),${ph?`floor(P.y/${f(ph)})`:'0.'});float jS=max(skinLine(alongS,${f(pw)},${f(w)}),${ph?`skinLine(P.y,${f(ph)},${f(w)})`:'0.'});
  base=${v(col)}*(.96+.08*skinHash(idS))*(.95+.10*texture2D(grain,vec2(alongS,P.y)*.37).g)*(1.-.58*jS);gloss=${f(gloss)};}`
// 波形や角波の板。lyなら横に走る。
const ribs=(col,p=.2,lying=false,depth=.34,axis='')=>`
 {float cS=(${axis||(lying?'P.y':'alongS')})/${f(p)},aS=fwidth(cS),kS=1.-smoothstep(.22,.62,aS),tS=fract(cS);
  float upS=smoothstep(.06,.10,tS)*(1.-smoothstep(.20,.24,tS)),dnS=smoothstep(.56,.60,tS)*(1.-smoothstep(.70,.74,tS));
  base=${v(col)}*(1.-.13*kS*step(.72,tS)-.10*kS*dnS)*(.95+.10*texture2D(grain,vec2(alongS*.21,P.y*.31)).g);
  n=normalize(n+${lying?'vec3(0.,1.,0.)':'(abs(n.y)>.7?vec3(1.,0.,0.):tanS)'}*(dnS-upS)*kS*${f(depth)});gloss=.055;}`
// 横や縦の細い板。間に影の溝が出る。
const slats=(col,p=.11,lying=true,gap=.16,deep=.55,lowS='.86',varS='.22')=>`
 {float cS=${lying?'(abs(n.y)>.7?alongS:P.y)':'alongS'}/${f(p)},aS=fwidth(cS),kS=1.-smoothstep(.25,.8,aS),tS=fract(cS);float rowS=floor(cS);
  vec2 gS=${lying?'vec2((abs(n.y)>.7?crossS:alongS)*.31+rowS*3.7,cS*.9)':'vec2(P.y*.31+rowS*3.7,cS*.9)'};
  float gapS=smoothstep(${f(1-gap)}-aS*.5,${f(1-gap)}+aS*.5,tS)*(1.-smoothstep(1.-aS*.5,1.,tS)*.5);
  base=${v(col)}*(${lowS}+${varS}*skinHash(vec2(rowS,floor(${lying?'(abs(n.y)>.7?crossS:alongS)':'P.y'}/2.7+rowS*.37))))*(.95+.10*texture2D(grain,gS).g)*(1.-${f(deep)}*mix(${f(gap)},gapS,kS));gloss=.035;}`
// 小叩きの塗り壁。大きなむらと細かい粒、遠くで消える凹凸。
const plaster=col=>`
 {vec2 qS=vec2(alongS,P.y);float nearS=1.-smoothstep(6.,38.,dist);float grS=texture2D(grain,qS*1.9).g,fiS=texture2D(grain,qS*7.3).r;
  float rubS=texture2D(grain,vec2(qS.x*.83+.13*sin(qS.y*1.3),qS.y*.36)).b;
  base=${v(col)}*(.93+.09*texture2D(grain,qS*.057).g+.025*rubS)*(1.+nearS*(.13*(grS-.5)+.10*(fiS-.5)));
  n=normalize(n+nearS*.10*(tanS*(texture2D(grain,qS*2.3).r-.5)+vec3(0.,1.,0.)*(texture2D(grain,qS*2.3+.37).b-.5)));gloss=.022;}`
// サウジアラビア館の壁の向き。向きの境目は、壁が1枚も無い角度に置く。等間隔に丸めると、境目に近い壁（面積の約2割）で画素ごとに向きが入れ替わり、目地が消えた。
export const saudiYaw=`float yawQ=mod(degrees(atan(n.x,-n.z))+360.,180.);if(yawQ<13.5)yawQ+=180.;
   yawQ=yawQ<23.5?19.:yawQ<32.5?29.:yawQ<41.5?35.:yawQ<49.?44.5:yawQ<64.5?58.:yawQ<78.?69.5:yawQ<101.?89.:yawQ<113.5?109.5:yawQ<130.?117.:yawQ<139.?135.:yawQ<162.?153.:yawQ<170.?165.:181.;`
// サウジアラビア館の石張り。大きさ0.5〜0.8mの不揃いな多角形の石と、濃い細い目地（487番の朝、TECTURE MAG の昼、HETGALLERY の昼1〜9・14枚目）。
// 裏（南）と東の壁は石張りでなく平滑な塗り壁。協会362番（元の細かさ）では同じ距離のスペイン館の細い目地が見えるのに、ここには目地が無い。
// 会場の測量の時の昼の写真（元の離れた形）でも平滑。
export const saudiStoneHere=`((P.z>-206.&&P.x>-68.8&&P.x<-44.5&&(n.z>.5||n.x>.5&&P.x>-51.||P.z>-180.3+.083*P.x))?0.:1.)`
const cobble=col=>`
 {vec2 qS=vec2(alongS,P.y)/.50+vec2(17.3,41.7);float wideS=max(min(length(fwidth(qS)),2.4*length(fwidth(P))),1e-4),keepS=(1.-smoothstep(.22,.75,wideS))*${saudiStoneHere};float nearS=1.-smoothstep(6.,38.,dist);
  float toneS=.5,edgeS=1.;
  if(abs(n.y)<.7&&keepS>.01){vec2 iS=floor(qS),fS=fract(qS),oS,rS2,bS;float mS=9.;
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=vec2(skinHash(iS+g),skinHash(iS+g+37.2));vec2 r=g+.08+.84*h-fS;float d=dot(r,r);if(d<mS){mS=d;rS2=r;bS=g;}}
   for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=bS+vec2(x,y),h=vec2(skinHash(iS+g),skinHash(iS+g+37.2));vec2 r=g+.08+.84*h-fS;vec2 d=r-rS2;if(dot(d,d)>1e-4)edgeS=min(edgeS,dot(.5*(r+rS2),normalize(d)));}
   toneS=skinHash(iS+bS+5.1);}
  float jointS2=(1.-smoothstep(.0085,.0085+wideS*.6,edgeS))*.022/(.022+wideS)*keepS,grS=texture2D(grain,vec2(alongS,P.y)*1.9).g;
  base=${v(col)}*(.967+.066*mix(.5,toneS,keepS))*(.95+.08*texture2D(grain,vec2(alongS,P.y)*.057).g)*(1.+nearS*.10*(grS-.5))*(1.-.70*jointS2);
  {float zK=(P.x+42.77061)*-.1732015+(P.z+237.97895)*-.9848864,xK=(P.x+42.77061)*-.9848864-(P.z+237.97895)*-.1732015,aK=max(length(fwidth(P)),1e-4),dK=min(abs(zK-25.74),abs(zK-29.20));if(xK>18.&&xK<20.)base*=1.-.62*(1.-smoothstep(.014,.014+aK*.7,dK))*min(1.,.036/aK);if(P.y<3.79&&(xK-19.02)-.0835*(zK-29.22)>.035&&(xK-19.02)-.0835*(zK-29.22)<1.&&min(min(abs(zK-12.14),abs(zK-15.49)),abs(zK-20.84))<.66)base=${v(col)}*(.95+.08*texture2D(grain,vec2(alongS,P.y)*.057).g);float sK=(xK-20.29)*.852+(zK-29.41)*.523,eK=abs((zK-29.41)*.852-(xK-20.29)*.523);if(eK<.07&&sK>-.02&&sK<1.82&&P.y>6.36&&P.y<9.15){float fK=1.-smoothstep(.0,aK,min(min(min(sK,1.80-sK)-.05,9.13-P.y-.05),abs(abs(sK-.90)-.045)-.030));base=mix(vec3(.028,.032,.036),vec3(.016,.015,.014),fK);gloss=.05;}}
  n=normalize(n+nearS*.07*(tanS*(texture2D(grain,vec2(alongS,P.y)*2.3).r-.5)));gloss=.022;}`
// 窓硝子。画像上の矩形の縁に枠、中にnx×nyの桟。奥は暗い部屋か、薄いカーテン。
const glass=(nx=1,ny=1,frame=[.10,.105,.11],inner=[.030,.036,.042],cloth=0)=>`
 {vec2 gS=(atS-rS.xy)/(rS.zw-rS.xy),dS=(rS.zw-rS.xy);vec2 pxS=max(fwidth(atS),vec2(1e-4));vec2 mS=vec2(length(dFdx(atS)),length(dFdy(atS)));
  vec2 cS=gS*vec2(${f(nx)},${f(ny)});vec2 eS=min(fract(cS),1.-fract(cS))*dS/vec2(${f(nx)},${f(ny)});float scaleS=length(fwidth(P))/max(length(fwidth(atS)),1e-6);
  float barS=1.-smoothstep(.030,.030+scaleS*max(pxS.x,pxS.y),min(eS.x,eS.y)*scaleS);
  vec3 inS=${v(inner)}*(1.25-.5*fract(P.y*.31));${cloth?`inS=vec3(.30,.41,.42)*(.68+.38*sin(alongS*52.+sin(alongS*9.)*1.7)*(1.-smoothstep(.2,.7,fwidth(alongS*8.))));`:''}
  base=mix(inS,${v(frame)},barS);gloss=.05;paneS=1.-barS;}`
// 鉄骨の組み立てハウス。柱が1.855mごと、その間は上下2段の淡い板。一部の区画に細い筋交い。
const unit=(col,phase=0)=>`
 {float uS=(alongS-(${f(phase)}))/1.855,aS=max(fwidth(alongS),1e-4),pS=abs(fract(uS+.5)-.5)*1.855,bayS=floor(uS),tS=fract(uS);
  float postS=(1.-smoothstep(.030,.030+aS,pS))*min(1.,.06/aS);
  base=${v(col)}*(.965+.05*skinHash(vec2(bayS,floor(P.y/1.25))))*(.96+.08*texture2D(grain,vec2(alongS,P.y)*.33).g);
  base*=1.-.42*max(skinLine(P.y-.02,1.22,.012),skinLine(alongS-(${f(phase)})-.9275,1.855,.008)*step(1.22,P.y));
  float crossB=mod(bayS+40.,4.);
  if(crossB<.5&&P.y<3.4){float dS=min(abs(P.y/3.4-tS),abs(P.y/3.4-1.+tS))*1.6;base=mix(base,vec3(.80,.81,.80),(1.-smoothstep(.010,.010+aS,dS))*min(1.,.02/aS));}
  base=mix(base,vec3(.21,.225,.235),postS);gloss=.05;}`
// 赤と青の細い縦桟。約1.3mごとに色が替わり、間は暗い。
const bars=()=>`
 {float cS=alongS/.105,aS=fwidth(cS),kS=1.-smoothstep(.25,.8,aS),tS=fract(cS),bandS=fract(alongS/2.62+.15*sin(floor(alongS/1.31)*2.7));
  vec3 redS=bandS<.5?vec3(.64,.095,.085):vec3(.085,.185,.50);float gapS=smoothstep(.52-aS*.5,.52+aS*.5,tS);
  base=mix(redS*(.86+.22*skinHash(vec2(floor(cS),2.))),vec3(.045,.045,.052),mix(.48,gapS,kS));gloss=.05;}`
const mirror=(pw=1.2,ph=2.4)=>`{base=vec3(.42,.46,.50);paneS=2.;jointS=max(skinLine(alongS,${f(pw)},.010),skinLine(P.y,${f(ph)},.010));gloss=.06;}`
const flat=(col,gloss=.03)=>`{base=${v(col)}*(.94+.12*texture2D(grain,vec2(alongS+crossS*.7,P.y+crossS)*.29).g);gloss=${f(gloss)};}`
const stucco=[.815,.785,.765],black=[.050,.054,.064],white=[.70,.715,.72],cedar=[.72,.585,.495],pine=[.93,.85,.745]
const metal=[.50,.55,.59],lathe=[.36,.36,.355],step=[.43,.43,.425],pale=[.70,.705,.71],fin=[.66,.68,.70],stair=[.17,.18,.22],trim=[.060,.056,.062]
const plans={
 // サウジアラビア館の塗り壁と、壁の小さな開口
 '3-31-0':[['atS.x>22.&&atS.x<330.&&atS.y>266.&&atS.y<752.&&abs(n.y)<.7&&dot(base,vec3(.333))>.62',cobble(stucco)],[0,200,750,786,cobble(stucco),[[22,266,322,752]]],['atS.x>737.&&atS.y>1120.&&atS.x<1158.&&(atS.x<867.||atS.y>1264.)&&dot(base,vec3(.333))>.30',cobble(stucco)],[866,1150,1157,1500,cobble(stucco)],
  ...[[55,506,69,540],[72,506,79,540],[58,557,64,571],[66,557,73,571]].map(q=>[...q,glass(1,1,[.33,.32,.31])]),
  [38,604,107,671,glass(3,5,[.33,.32,.31])],[62,684,116,768,glass(3,4,[.33,.32,.31])],[20,728,50,746,glass(2,2,[.33,.32,.31])]],
 '3-7-0':[[1,592,1309,667,ribs([.70,.725,.735],.45)],[0,986,1212,1243,panel([.50,.515,.53],1.2,3.3,.010)],[224,1155,270,1173,glass(3,1)],[604,1209,638,1227,glass(2,1)],
  [0,668,1000,752,panel([.49,.505,.52],1.2,3.3,.010)],[283,752,998,806,panel([.52,.495,.455],.91,0,.007)],
  [0,668,174,807,glass(6,4)],[176,752,283,806,glass(6,1)],[1000,749,1115,807,panel([.055,.055,.060],.91,2.3,.012,.08)],[1212,1040,1449,1243,glass(8,5)],
  [0,482,938,523,slats([.54,.345,.245],.12,true,.10)],[0,524,884,591,slats([.54,.345,.245],.215,false,.08)],[1319,1007,1356,1037,slats([.54,.345,.245],.215,false,.08)],
  [1310,595,1350,668,panel([.49,.505,.52])],[1350,609,1426,668,panel([.49,.505,.52])],[1212,995,1437,1036,panel([.40,.45,.50])],[1385,843,1435,986,panel(black)],
  [124,843,1385,986,mirror(1.18,2.39)],[0,1243,1452,1500,mirror(1.18,2.39)],[0,807,124,986,mirror(1.18,2.39)]],
 // トルコ館の黒い壁とモナコ館の明るい金属の壁
 '3-5-0':[[12,649,343,778,ribs([.060,.056,.062],.30),[[285.5,724.5,312.5,748.5]]],[285.5,724.5,312.5,748.5,crescent()],
  [1072,46,1317,57,flat(trim)],[639,207,733,212,flat(trim)],[638,636,732,641,flat(trim)],
  [1463,491,1482,515,flat([.34,.35,.36])],[1486,342,1497,365,flat(pale)],[702,243,721,306,flat(pale)],[450,1166,467,1229,flat(trim)],[1495,638,1499,831,flat(trim)],
  [1265,461,1293,581,panel(metal,1.2,2.4)],[1294,465,1319,581,panel(metal,1.2,2.4)],[1319,465,1345,581,panel(metal,1.2,2.4)],[1345,476,1463,581,glass(4,1,[.48,.49,.49])],
  [1054,1042,1071,1087,flat(metal,.06)],[224,906,244,952,flat(metal,.06)],[882,65,913,254,panel(metal,1.2,2.4)],[1490,981,1499,1101,flat(metal,.06)],[1494,423,1499,459,flat(metal,.06)],[1494,582,1499,637,flat(metal,.06)],
  [691,658,740,720,flat(metal,.06)],[742,1089,1071,1500,ribs(pale,.45)],[639,643,690,720,flat([.30,.31,.32])],[12,954,449,1500,gravel([.50,.455,.415])],[381,791,468,855,ribs([.060,.056,.062],.30)],
  ...[[49,755,61,768],[109,755,121,768],[169,755,181,768]].map(q=>[...q,glass(2,1,[.45,.45,.46])]),[286,749,312,777,panel([.42,.43,.44],.8,2.1)],
  [343,655,465,778,panel([.52,.56,.60],.9,0)],[0,584,12,1484,flat(turkishRed,.05)],[0,1462,10,1499,flat([.82,.775,.765])],[742,803,960,1087,flat(turkishRed,.05)],
  [0,0,468,584,panel([.50,.55,.59],1.2,2.4)],[468,200,639,1026,panel([.50,.55,.59],1.2,2.4)],[1072,165,1486,365,panel([.50,.55,.59],1.2,2.4)],[1072,1102,1243,1500,panel([.50,.55,.59],1.2,2.4)],
  [1243,1130,1500,1475,panel([.50,.55,.59],1.2,2.4)],[1265,403,1495,460,panel([.50,.55,.59],1.2,2.4)],[742,5,779,254,panel([.50,.55,.59],1.2,2.4)],[912,74,956,254,panel([.50,.55,.59],1.2,2.4)],[868,12,1070,66,panel([.50,.55,.59],1.2,2.4)],
  [639,308,740,613,flat([.090,.095,.125])],[639,722,733,1027,ribs(white,.33)],[1072,366,1265,581,flat([.70,.70,.69])],
  [468,1027,742,1500,mirror(1.22,2.6)],[742,255,1070,795,mirror(1.22,2.6)],[960,818,1054,1087,mirror(1.22,2.6)],[1072,832,1490,1102,mirror(1.22,2.6)],[779,8,883,254,mirror(1.22,2.6)],
  [12,778,380,855,glass(9,1,[.48,.49,.49])],[12,857,225,951,glass(6,1,[.48,.49,.49])],[1072,58,1340,165,glass(7,1,[.40,.41,.42])],[1340,67,1498,164,glass(4,1,[.40,.41,.42])]],
 // 夜の地球の黒い板と、隣の淡い灰色の2階建て
 '3-6-0':[[357,870,441,1085,flat([.196,.265,.347],.05)],[283,345,370,475,`{base=mix(vec3(.160,.196,.247),vec3(.902,.925,.945),smoothstep(.42,.58,dot(base,vec3(.333))));gloss=.03;}`],[232,271,294,345,flat([.267,.275,.282])],[1007,398,1051,475,flat([.666,.657,.629])],[1034,952,1047,983,flat([.690,.706,.737])],[1033,985,1051,1108,flat([.304,.307,.299])],
  [317,866,357,1084,flat(fin)],[966,393,1008,473,flat([.28,.28,.285])],[925,393,966,473,flat(pale)],[974,313,1002,344,flat(fin)],[943,310,974,344,flat(fin)],[999,941,1034,1107,flat(fin)],
  [234,344,284,473,flat([.28,.31,.34])],[793,900,999,1107,ribs(pale,.45)],[475,291,527,344,flat(pale)],
  [0,852,317,1500,panel([.092,.092,.096],1.53,3.65,.022,.06)],[746,557,1046,850,panel([.092,.092,.096],1.53,3.65,.022,.06),[[750,630,782,668]]],
  [233,272,352,345,panel([.092,.092,.096],1.53,3.65,.022,.06),[[256,275,292,314]]],[368,349,461,474,panel([.092,.092,.096],1.53,3.65,.022,.06)],[837,388,885,474,panel([.092,.092,.096],1.53,3.65,.022,.06)],
  [432,290,476,345,flat([.055,.055,.058])],[527,297,848,345,glass(12,1,[.16,.17,.18])],
  ...[[95,1092,120,1122],[97,1228,120,1250],[98,1398,120,1415],[998,715,1024,737],[998,786,1022,806]].map(q=>[...q,glass(1,2,[.40,.42,.43],[.05,.07,.075],1)]),
  [0,209,233,474,panel([.60,.585,.55],.91,0,.010)],[550,1107,1050,1500,panel([.60,.585,.55],.91,0,.010)],[440,872,550,1084,panel([.60,.585,.55],.91,0,.010)],[352,289,433,345,panel([.60,.585,.55],.91)],[848,297,945,345,panel([.60,.585,.55],.91)],
  [602,547,705,850,panel([.60,.585,.55],.91)],[1000,900,1045,940,panel([.60,.585,.55],.91)],
  [12,346,102,372,glass(1,3,[.62,.62,.61])],[12,400,102,460,glass(2,1,[.62,.62,.61],[.30,.35,.38])],[460,382,837,474,glass(12,1,[.62,.62,.61],[.17,.21,.24])],
  [565,1152,653,1490,glass(2,10,[.62,.62,.61],[.17,.21,.24])],[785,1162,926,1235,glass(3,1,[.50,.49,.47])],[926,1145,1048,1235,glass(4,2,[.62,.62,.61],[.17,.21,.24])],
  [797,1243,888,1315,glass(1,2,[.62,.62,.61],[.30,.35,.38])],[815,1370,888,1400,glass(3,1,[.62,.62,.61],[.17,.21,.24])],[797,1420,888,1490,glass(1,2,[.62,.62,.61],[.30,.35,.38])],[1017,1240,1050,1500,glass(1,5,[.62,.62,.61],[.17,.21,.24])],
  ...[[690,1263,764,1310],[690,1434,764,1480],[922,1432,995,1478]].map(q=>[...q,glass(1,2,[.44,.43,.41])]),
  [435,522,602,850,panel([.50,.53,.58],.91,2.7)],[550,866,792,1107,panel([.50,.53,.58],.91,2.7)],[705,552,746,850,panel([.50,.53,.58],.91,2.7)],[885,391,1007,474,panel([.50,.53,.58],.91,2.7),[[925,391,1007,474]]],
  [0,475,170,850,ribs(white,.33)],[170,493,435,850,ribs(white,.33)],[317,1129,550,1467,flat([.19,.195,.205])],
  // 東の壁の外側の鉄骨と軒の小口は黒（Sora-03、来場者2人の写真）
  ['dot(P.xz-vec2(38.85,-196.5),vec2(.9716802,.2362996))>-.40&&dot(P.xz-vec2(38.85,-196.5),vec2(.9716802,.2362996))<1.46&&dot(P.xz-vec2(38.85,-196.5),vec2(.2362996,-.9716802))>-.3&&dot(P.xz-vec2(38.85,-196.5),vec2(.2362996,-.9716802))<34.6&&P.y<7.59','{base=vec3(.058,.058,.061)*(.93+.14*texture2D(grain,vec2(P.x+P.z,P.y)*.41).g);gloss=.07;/* kogeiFrame */}']],
 // コモンズ-F館の黒い角波、デジタルウォレットパークの箱
 '3-4-0':[[0,811,510,1500,ribs([.045,.048,.056],.20),[[226,812,386,940],[60,1160,200,1195],[0,1400,529,1500]]],[510,811,716,975,ribs([.045,.048,.056],.20)],[510,976,715,1500,ribs(white,.33)],
  [317,527,545,557,ribs([.42,.58,.62],.28)],[477,576,617,612,ribs([.42,.58,.62],.28)],[336,613,498,705,panel([.27,.32,.35],.95,2.3,.012)]],
 // 木の大階段の棟
 // トイレ6の木、段、石は ext-w-steps-wood.js が描く。ここではD12の平らな色の5面だけを残す。
 '3-17-0':[[624,508,647,716,flat([.247,.231,.200])],[590,369,619,720,flat([.276,.270,.257])],[803,986,820,1325,flat([.114,.581,.772],.05)],[720,953,777,1329,flat([.529,.646,.719],.05)],[672,956,712,1331,flat([.455,.587,.672],.05)]],
 // デジタルウォレットパークの休憩棟
 '3-17-1':[[1186,10,1497,520,duo()],[1054,21,1164,106,flat([.117,.118,.118])],[1478,520,1499,1009,flat([.608,.608,.608])],[1401,464,1428,613,flat([.608,.608,.608])],[1443,445,1458,620,flat([.608,.608,.608])],[1305,505,1363,516,flat([.608,.608,.608])],
  [694,226,741,295,flat([.699,.580,.472])],[716,147,734,221,flat([.823,.758,.689])],[749,192,867,240,flat([.326,.345,.359])],[749,245,821,289,flat([.245,.281,.309])],
  [1397,925,1500,1486,panel([.608,.608,.608],.91,2.7,.008)],[7,1235,1043,1247,flat(fin)],[7,975,1043,987,flat(fin)],[1363,845,1391,1493,flat(fin)],
  [1004,188,1120,258,flat([.16,.165,.17])],[882,188,998,258,flat([.16,.165,.17])],[882,114,1120,183,flat(pale)],[1306,514,1362,580,flat([.60,.60,.60])],[1360,623,1458,838,flat([.60,.60,.60])],
  [18,994,1028,1222,unit([.646,.692,.714])],[1060,272,1294,870,unit([.646,.692,.714])],[18,1252,1028,1482,unit([.731,.738,.724],-203.51)],
  [28,1322,133,1405,glass(2,1,[.72,.73,.73])],[145,1322,250,1405,glass(2,1,[.72,.73,.73])],[497,1322,600,1405,glass(2,1,[.72,.73,.73])],
  [378,1334,486,1478,glass(2,1,[.50,.51,.52])],[612,1334,720,1478,glass(2,1,[.50,.51,.52])],
  [1062,880,1292,1477,bars()],[18,310,1055,960,ribs([.826,.864,.871],.52,false,.5)],
  [0,0,756,140,slats([.706,.518,.337],.14,true,.05,.5)],[308,242,646,302,slats([.639,.431,.247],.14,true,.05,.5)],[1070,36,1148,88,slats([.714,.529,.349],.14,true,.05,.5)],[0,150,298,300,flat([.706,.518,.337])],
  [308,145,690,240,flat([.698,.678,.647])]],
 // らぽっぽファームの黒い箱、灰色の休憩棟
 '3-18-0':[[757,1271,1128,1321,duo()],[671,370,759,474,duo()],[687,475,759,620,duo()],[745,683,759,756,duo()],[749,757,759,887,duo()],[390,745,502,770,flat([.275,.195,.158])],[721,1010,738,1116,flat([.113,.128,.176])],[585,752,636,802,flat([.379,.393,.425])],[726,753,745,803,flat([.384,.393,.425])],
  [469,371,478,749,flat(pale)],[749,886,758,1500,flat(pale)],[478,514,486,749,flat(pale)],[478,377,691,570,flat(step)],[690,527,733,570,flat([.33,.33,.33])],[714,485,757,515,flat(step)],
  [738,538,746,570,flat([.39,.40,.42])],[742,619,750,660,flat([.39,.40,.42])],[746,709,754,750,flat([.39,.40,.42])],[750,628,758,660,flat([.39,.40,.42])],[754,759,757,777,flat([.51,.505,.49])],[705,606,746,749,flat([.51,.505,.49])],
  [533,483,593,515,flat(pale)],[478,441,537,472,flat(pale)],[593,483,712,515,flat([.36,.38,.40])],[520,751,562,764,flat([.88,.875,.84])],
  [0,757,384,1005,panel([.045,.048,.058],1.9,2.9,.05,.05),[[306,926,368,996]]],[0,1005,498,1500,panel([.045,.048,.058],1.9,2.9,.05,.05)],
  [587,800,742,1005,slats([.36,.215,.165],.09,true,.34,.75)],[689,1402,724,1500,slats([.36,.215,.165],.09,true,.34,.75)],[384,851,485.4,1005,glass(1,2,[.80,.81,.815],[.115,.140,.165])],[485.4,851,587,1005,glass(1,2,[.80,.81,.815],[.115,.140,.165])],
  [384,779,440,851,glass(1,1,[.10,.10,.11])],[485,770,575,851,glass(1,1,[.10,.10,.11])],[664,760,720,903,glass(1,2,[.10,.10,.11])],[689,1033,722,1113,glass(1,1,[.10,.10,.11])],[689,1113,735,1402,glass(1,4,[.10,.10,.11])],
  [498,1283,681,1500,slats([.42,.255,.215],.12,true,.06)],[610,1005,681,1283,slats([.42,.255,.215],.12,true,.06)],[498,1005,607,1283,ribs(white,.33)],
  [0,372,236,750,ribs(white,.33)],[236,372,470,750,flat([.49,.498,.514])],
  [487,571,704,659,panel([.49,.49,.482],1.87,0,.055)],[487,660,704,750,panel([.49,.49,.482],1.87,0,.055)],[759,1321,1127,1409,panel([.49,.49,.482],1.87,0,.055)],[759,1411,1127,1498,panel([.49,.49,.482],1.87,0,.055)],
  [492,596,616,624,glass(6,1,[.22,.22,.22])],[534,684,616,694,glass(4,1,[.22,.22,.22])],[662,684,702,694,glass(2,1,[.22,.22,.22])],[870,1434,911,1465,glass(2,1,[.22,.22,.22])],[956,1434,1038,1465,glass(4,1,[.22,.22,.22])],
  // らぽっぽファームの日よけの上。空中写真と LIVE JAPAN の写真で生成り
  ['n.y>.7&&P.y>2.2&&P.y<3.9&&P.x<-22.&&P.z>-159.3&&P.z<-148.5',flat([.86,.81,.68])]],
 // スシローの鏡の壁、まねき食品の木の壁
 '3-35-0':[[643,328,745,340,flat([.325,.349,.396])],[803,929,931,938,flat([.341,.365,.404])],[802,1008,916,1061,panel(lathe,1.86,.457,.006)],[876,1009,886,1028.2,panel([.17,.18,.22],1.31,2.4,.012)],[801,939,960,1008,panel([.44,.47,.49],.6,0,.008)],[746,339,952,467,ribs([.596,.655,.682],.45)],[765,352,869,421,solar()],[337,247,704,252,flat([.47,.50,.52])],
  [894,975,955,989,flat([.40,.43,.45])],[17,877,58,900,flat(pale)],[78,786,190,1016,flat([.88,.88,.865])],[621,326,642,764,flat([.27,.29,.34])],[697,549,718,764,flat([.27,.29,.34])],[643,330,662,340,flat(stair)],
  [943,577,956,588,flat(stair)],[802,946,808,956,flat(stair)],[937,960,942,971,flat(stair)],
  [430,98,635,152,panel([.263,.255,.271],2.7,.60,.012)],[635,98,736,152,mirror(2.4,1.2),[[677,109,736,152]]],[677,109,736,152,glass(6,2,[.36,.35,.33],[.05,.052,.05])],[736,98,763,152,water()],[763,98,927,109,mirror(2.4,1.2)],[763,109,927,152,shutters()],[927,98,954,152,panel([.263,.255,.271],2.7,.60,.012)],[430,152,941,204,panel([.459,.486,.518],2.7,.60,.010)],[0,204,328,764,panel([.561,.58,.627],.91,2.7)],[747,751,802,1060,panel([.443,.49,.525],.91,2.7)],[747,1060,962,1500,panel([.149,.149,.204],.91,2.7)],
  [400,1315,747,1500,slats(pine,.143,true,.10,.45,'.955','.07')],[322,1222,470,1310,slats(pine,.143,true,.10,.45,'.955','.07')],[108,1297,126,1500,slats(pine,.143,true,.10,.45,'.955','.07')],[0,1285,108,1410,slats(pine,.143,true,.10,.45,'.955','.07')],
  [192,1030,470,1216,panel([.667,.659,.643],1.9,0,.010)],[401,1059,440,1090,glass(2,1,[.16,.17,.18],[.05,.10,.16])],[210,1158,274,1213,panel([.545,.502,.443],.62,1.05,.03)],
  [0,464,183,764,ribs(white,.33)],[405,327,620,764,ribs(white,.33)],[470,956,747,1310,ribs(white,.33)],[340,253,390,764,flat([.553,.553,.561])],[642,453,697,764,flat([.553,.553,.561])]],
 // リングサイドマーケットプレイス西の軒裏。携帯では画像の並びが違うので、向きと高さで決める
 // アゼルバイジャン館。白い格子の奥の、薄い青灰色の塗り壁（482番の朝、755番の夕方）
 '3-4-1':[['abs(n.y)<.7',panel([.545,.58,.62],1.82,0,.008)],['n.y<-.7',panel([.545,.58,.62],1.82,0,.008)],['n.y>.7&&P.y>9.',ribs([.80,.82,.82],.45)],['n.y>.7&&P.y<1.',flat([.14,.15,.17])],
  [724,509,1429,766,flat([.80,.82,.82])],[1096,509,1429,766,skylights()],...[745,797,851,903,955,1008,1060].map(q=>[q,576,q+35,702,glass(1,9,[.70,.72,.72],[.36,.41,.47])]),
  // 通路の側の壁の窓と扉。上に欄間がある。
  ...[[1220.6,296,1252.4,2,2],[1310.5,296.5,1341.7,2,1],[1219.2,363.4,1291.9,6,3],[1310.5,363.9,1341.7,2,1],[1220.1,431.3,1291.9,6,3],[1310.5,430.8,1341.7,2,2]].flatMap(([a,b,c,n,m])=>[[a,b,c,b+15,glass(n,1,[.72,.71,.69])],[a,b+15.6,c,b+(b>430?42.5:51.8),glass(m,1,[.72,.71,.69])]]),
  [1370,445,1386.6,473.3,panel([.324,.318,.31],.9,2.2,.010)],[672.8,433.2,750.4,474.8,glass(4,1,[.44,.435,.42])]],
 '3-3-0':[[290,1405,480,1497,flat([.329,.369,.392])],['n.y<-.6',panel([.235,.24,.245],.91,0,.008)],['n.y>.6&&P.y>4.',ribs(white,.45)]]
}
// スシローの正面。ガラスの奥に、木の柱で区切った黄土色の横桟の戸が並ぶ。404番。
function shutters(){return `
 {float bayS=alongS/2.52,pS=abs(fract(bayS)-.5)*2.52,aS=max(fwidth(alongS),1e-4),rowS=P.y/.055,rS2=fract(rowS),kS=1.-smoothstep(.2,.7,fwidth(rowS));
  base=vec3(.70,.535,.315)*(.95+.08*skinHash(vec2(floor(bayS),floor(rowS))))*(1.-.34*kS*smoothstep(.70,.80,rS2)-.05*(1.-kS));
  float postS=max(1.-smoothstep(.09,.09+aS,1.26-pS),1.-smoothstep(.11,.11+aS,abs(P.y-3.45)));base=mix(base,vec3(.60,.455,.33)*(.95+.1*texture2D(grain,vec2(alongS,P.y)*.7).g),postS);
  gloss=.05;paneS=.62;}`}
// 角の映像面。水面の映像を、動かない青から藤色のぼかしと水の筋で表す。
function water(){return `
 {vec2 qS=vec2(alongS*.8,P.y);float wS=texture2D(grain,vec2(qS.x*.55,qS.y*.16)).g+.5*texture2D(grain,vec2(qS.x*1.7,qS.y*.41)).r;
  base=mix(vec3(.30,.33,.70),vec3(.10,.34,.70),smoothstep(.8,5.4,P.y))*(.72+.55*wS);base+=vec3(.20,.22,.25)*smoothstep(.95,1.25,wS);gloss=.02;}`}
// 木の大階段の縦板。幅約25cm（361番の拡大で、矢印の軸に6.5枚）。合わせ目の上に、約70cmごとの留め具。
function boards(){return `
 {float idS=floor(alongS/.255),jS=skinLine(alongS,.255,.013),fadeS=1.-smoothstep(.02,.09,fwidth(P.y));
  float knotS=skinLine(P.y-.10,.70,.022)*(1.-smoothstep(.010,.020+fwidth(alongS),abs(fract(alongS/.255+.5)-.5)*.255))*fadeS;
  base=vec3(.74,.685,.68)*(.93+.12*skinHash(vec2(idS,7.)))*(.94+.12*texture2D(grain,vec2(alongS*1.9+idS*.37,P.y*.19)).g)*(1.-.62*jS)*(1.-.42*knotS);gloss=.035;}`}
// 蹴込みの無い鋼の段。踏み面と段鼻は淡い鋼、段と段の間は奥が見えて暗い。
function steps(){return `
 {float edgeS=smoothstep(.10,.30,dot(base,vec3(.333)));
  base=abs(n.y)>.7?vec3(.40,.43,.46)*(1.-.35*skinLine(alongS,.030,.012)):mix(vec3(.045,.052,.062),vec3(.42,.46,.49),edgeS);gloss=.05;}`}
// 屋根の太陽電池。8列7段の黒い板と、銀色の細い枠。
function solar(){return `
 {vec2 gS=(atS-rS.xy)/(rS.zw-rS.xy)*vec2(8.,7.),eS=min(fract(gS),1.-fract(gS)),aS=max(fwidth(gS),vec2(1e-4));float jS=1.-min(smoothstep(.025,.025+aS.x,eS.x),smoothstep(.03,.03+aS.y,eS.y));
  vec2 cS=abs(fract(gS*vec2(10.,6.))-.5);float lS=(1.-smoothstep(.2,.6,max(aS.x,aS.y)*8.))*smoothstep(.46,.49,max(cS.x,cS.y));
  base=mix(vec3(.045,.060,.095)*(1.+.5*lS),vec3(.52,.55,.57),jS);gloss=.10;paneS=.45*(1.-jS);}`}
// 屋上の砂利。粒と、まばらな濃淡。
function skylights(){return `
 {float skyS=0.;vec2 oS;
  oS=atS-vec2(1221.4,654.2);oS=vec2(oS.x*.906+oS.y*.423,oS.y*.906-oS.x*.423)/vec2(15.,9.);skyS=max(skyS,1.-length(oS));
  oS=atS-vec2(1147.9,697.8);oS=vec2(oS.x*.574+oS.y*.819,oS.y*.574-oS.x*.819)/vec2(16.,9.);skyS=max(skyS,1.-length(oS));
  oS=atS-vec2(1238.7,722.4);oS=vec2(oS.x*.819-oS.y*.574,oS.y*.819+oS.x*.574)/vec2(15.,9.);skyS=max(skyS,1.-length(oS));
  float kS=max(fwidth(skyS),1e-3);base=mix(base,vec3(.62,.64,.64),smoothstep(-kS,kS,skyS));base=mix(base,vec3(.30,.34,.36),smoothstep(.16-kS,.16+kS,skyS));}`}
function gravel(col){return `
 {vec2 qS=vec2(P.x,P.z);float kS=1.-smoothstep(.004,.03,length(fwidth(qS))),cS=skinHash(floor(qS/.018)),dS=texture2D(grain,qS*.21).g;
  base=${v(col)}*(.90+.20*dS)*(1.+kS*.42*(cS-.5));gloss=.02;}`}
// トルコの国旗。規格の比（高さ1に対し、外円の径.5、内円の径.4、星の径.25）で描く。周りは黒い角波の壁。
function crescent(){return `
 {vec2 q0=(atS-vec2(286.9,726.8))/vec2(24.9,20.2);vec2 qS=vec2(q0.x*1.5,q0.y-.5);float aS=max(fwidth(qS.x)+fwidth(qS.y),1e-4)*.6;
  float cS=smoothstep(-aS,aS,.25-length(qS-vec2(.5,0.)))*smoothstep(-aS,aS,length(qS-vec2(.5625,0.))-.2);
  vec2 tS=qS-vec2(.5625-.2+.3333+.125,0.);tS=vec2(-tS.x,tS.y);float rS2=length(tS),gS=atan(tS.y,tS.x);gS=abs(mod(gS+.6283185,1.2566371)-.6283185);
  float sS=rS2*cos(gS-1.2566371)-.125*.309017;cS=max(cS,smoothstep(aS,-aS,sS));
  float inS=step(0.,q0.x)*step(q0.x,1.)*step(0.,q0.y)*step(q0.y,1.);
  base=mix(vec3(.060,.056,.062),mix(vec3(.62,.018,.030),vec3(.80),cS),inS);gloss=.04;}`}
function stone(){return `
 {vec2 qS=vec2(alongS/.42,P.y/.055);qS.x+=skinHash(vec2(floor(qS.y),3.))*4.;vec2 iS=floor(qS),aS=fwidth(qS);float kS=1.-smoothstep(.3,1.,aS.y);vec2 eS=min(fract(qS),1.-fract(qS))*vec2(.42,.055);
  base=vec3(.31,.305,.295)*(.72+.56*mix(.5,skinHash(iS),kS))*(.8+.4*texture2D(grain,vec2(alongS,P.y)*1.7).g)*(1.-.6*kS*(1.-smoothstep(.002,.006,min(eS.x,eS.y))));gloss=.03;}`}
// 文字や旗や絵の矩形は除いて、矩形ごとに素材を割り当てる。
// 棟ごとの壁の向き（5度きざみの中心）。面の向きは画面の微分から出るため細かく揺れ、会場の原点から測ると目地が乱れる。
const yaw={'3-31-0':0.03042,'3-7-0':0.07614,'3-5-0':0.00947,'3-6-0':0.06436,'3-4-0':0.08443,'3-17-0':0.06183,'3-17-1':0.07265,'3-18-0':0.06533,'3-35-0':0.08094,'3-3-0':0.02814,'3-4-1':0.0714}
// D12 赤と青に塗り分けた細い桟と、間の灰色の部品。元の絵は平らな塗り分けなので、にじまない2色と灰色に直す。
function duo(){return `{float hiD=max(base.r,max(base.g,base.b)),satD=hiD-min(base.r,min(base.g,base.b));
  base=(satD<.13?vec3(floor(dot(base,vec3(.333))*5.+.5)/5.):base.r>base.b?vec3(.755,.290,.300):vec3(.300,.410,.665))*(.95+.10*texture2D(grain,vec2(P.x+P.z,P.y)*.31).g);gloss=.04;}`}
const box=q=>`(atS.x>${f(q[0])}&&atS.y>${f(q[1])}&&atS.x<${f(q[2])}&&atS.y<${f(q[3])})`
// 館名の壁（saudi-light.js）を、隣の棟と同じ石張りにする。along は壁に沿った長さの式、lamp は夜の灯り。
export function saudiWallStone(m,along,tan,extra){
 const at='float lambert=sat(dot(n,sun));',end='if(any(isnan(result))'
 m.fragmentShader=m.fragmentShader.replace('void main(){',head+'void main(){').replace(at,`{vec3 tanS=${tan};float alongS=${along};${cobble(stucco)}}
  ${at}`).replace(end,extra+end)
 return m
}
export function skinPhotos(meshes){
 let n=0
 for(const o of meshes){
  const plan=plans[o.userData?.label],m=o.material
  if(!plan||!m?.fragmentShader||m.fragmentShader.includes('SKIN_D'))continue
  const at='float lambert=sat(dot(n,sun));',end='if(any(isnan(result))'
  if(!m.fragmentShader.includes(at)||!m.fragmentShader.includes(end)||!m.fragmentShader.includes('void main(){'))continue
  m.fragmentShader=m.fragmentShader.replace('void main(){',head+'void main(){float paneS=0.,jointS=0.;').replace(at,`
  {
   vec2 atS=U*1500.;vec4 rS;
   float yawS=atan(n.x,-n.z);${o.userData.label==='3-31-0'?saudiYaw+'yawS=radians(yawQ);//':''}yawS=floor((yawS-${f(yaw[o.userData.label]||0)})/.0872665+.5)*.0872665+${f(yaw[o.userData.label]||0)};
   vec3 tanS=abs(n.y)>.7?vec3(1.,0.,0.):vec3(cos(yawS),0.,sin(yawS));float alongS=dot(P,tanS),crossS=P.z;
   ${plan.map(([a,b,c,d,code,not])=>typeof a==='string'?`if(${a}){${b}}`:`if(${box([a,b,c,d])}${(not||[]).map(q=>'&&!'+box(q)).join('')}){rS=vec4(${f(a)},${f(b)},${f(c)},${f(d)});${code}}`).join('\n   ')}
  }
  ${at}`).replace(end,`${o.userData.label==='3-7-0'?`
  // タイ館の北西の鏡は、スペイン館の段が映る式（ext-d-thai-front.js）に任せる
  if(n.x<-.55&&n.z<-.12&&P.x>-30.3&&P.x<-24.9&&P.z<-276.6&&P.z>-287.2)paneS=0.;
  if(n.x>.9&&P.x>-9.&&P.x<-3.&&P.y<4.6&&P.z>-263.&&P.z<-213.6)paneS=0.;`:''}
  if(paneS>0.){
   vec3 rayS=reflect(-view,n);vec3 skyS=atmosphere(vec3(rayS.x,max(rayS.y,.02),rayS.z))*.84;
   vec3 lowS=mix(vec3(.43,.42,.41),vec3(.10,.14,.075),smoothstep(-.10,.04,rayS.y));
   if(rayS.y<.13)skyS=mix(lowS,skyS,smoothstep(.02,.13,rayS.y));
   if(paneS>1.5)result=mix(mix(mix(skyS,vec3(.33,.37,.42),.10)*(1.-.45*jointS)*mix(1.,.30,after),result,.0),result,power);
   else result=mix(result,skyS,paneS*(.06+.60*pow(1.-max(dot(n,view),0.),4.))*(1.-.75*after));
  }
  ${end}`)
  m.needsUpdate=true;n++
 }
 return n
}
/*補*/
