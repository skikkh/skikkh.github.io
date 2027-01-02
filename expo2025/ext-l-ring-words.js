// 大屋根リングの柱の高い所と、通路をまたぐ梁の案内。協会の360度実写を柱の面ごとに真正面へ直して読んだ。
// 左が柱の番号（signPosts の行）と面、右が中身。;で2つ目の矢印、/で組、A-Bは丸札2枚。
// 587mは途中を梁が横切るので、字が梁の上と下に分かれる（末尾のb）。501pは梁の上に収めるため字が小さい（末尾のs）。
// 217mと、明るすぎて読めない面（203m・206m・230m・196m）は、同じ番号の札が必ず2面ずつ対になる決まりから、対の面の中身を入れた。
import {ShapeUtils,Vector2} from './lib/three.module.min.js'
import {glyphLoops} from './ext-l-ink.js'
const table=`
0p 47p 53p 55p|←XFPE/S13-S23
1p 48p|→rest4
49m 51m|→XFPE/S13-S23
50m 52m|←rest4
37p 40p|←いのち
38m 39m|→いのち
586m|←emover3
587m|←emover3b
54p 56p|→toilet
58m 60m|←toilet
57m 59m|↑WCL
62p 64p|→lift
66m 68m|←lift
69p 71p|←S12
73m 75m|→S12
77p 79p|←S11
81m|→S11
78p 80p|→W11
84p 85p|←rest
87m 88m|→rest
91p 93p|↑XPE
95m 97m|↑CFL
98p 100p|←S09
103m 104m|→S09
119p 120p|←S08
122m 124m|→S08
121p|↑XP
123m 125m|↑CFE;←L
4m 130m|→C19-C23/S01-S07/F森
126p 128p|←C19-C23/S01-S07/F森
5m 131m|←L/W07-W10/W西
127p 129p|→L/W07-W10/W西
128o|→XP/W11/S08-S23
130o|←E/W01-W06/C01-C18
132p|←esc
135m|→esc
6p 146p|←S01-S07/C19-C23/F森
147m 148m|→S01-S07/C19-C23/F森
21m 149m|←L/W07-W10/W西
32p 145p|→L/W07-W10/W西
146o|→XP/W11/S08-S23
148o|←E/W01-W06/C01-C18
151p 153p|↑SFXP;→L
155m 157m|↑E/C01-C18
158p 159p|→W06
162m|←W06
165p 167p|→lift
169m 171m|←lift
172p 174p|←C18
175m 176m|→C18
177p 179p|→toilet
181m 183m|←toilet
7m 196m|→C17
192p 194p|←C17
193p 195p|→emover6
197m 198m|←emover6
199p 201p|←C16
203m 205m|→C16
200p 202p|→W05
204m 206m|←W05
213p 215p|←C15
217m 219m|→C15
214p 216p|→W04
218m 220m|←W04
22m|↑EFP
222p 224p|↑SXL
228p|←C14
230m 232m|→C14
227p 229p|→W03
231m 233m|←W03
235p 237p|→W02
239m 241m|←W02
242p 244p|←C13
246m 247m|→C13
249p 251p|→W01
253m 255m|←W01
256p 258p|←C12
260m 262m|→C12
265p 267p|→lift
269m 271m|←lift
272p|←C11
10m 275m|→C11
278p 280p|↑WSXL
282m 284m|↑EFP
294p 295p|←C06-C10/F森/esc
11m 298m|→C06-C10/F森/esc
301p 303p|→toilet
305m 307m|←toilet
12p 316p|←C06-C10/F森/esc
318m 320m|→C06-C10/F森/esc
322p 325p|↑FWSL
327m 329m|↑EPX
338p 340p|←C05
342m 345m|→C05
24p 346p|←C04
348m 350m|→C04
359p 360p|←C03
362m 364m|→C03
375p 377p|↑FWSL
379m 381m|↑EPX
25p|←C02
383m 385m|→C02
382p|→info
384m 386m|←info
401p 402p|←C01
404m 406m|→C01
403p|→lift
405m 407m|←lift
26p 396p|→E01
398m 400m|←E01
415i 418i 420i|↑E02
421p|←P01
425m|→P01
423o 427o|↑P01
422p 424p|↑CW;↑SL
426m 428m|↑FX
429p|←P02-P16/F森/esc
15m|→P02-P16/F森/esc
27i 36i 430i 432i|↑E03-E07/E東
431o|→CWL/E01-E02/P01
431p|←P02-P16/esc;←F森
433m|→P02-P16/esc;→F森
433o|←XS/E08-E15/P17-P38
16p|←P02-P16/F森/esc
443m|→P02-P16/F森/esc
17i 35i 444i 446i|↑E03-E07/E東
442o|→CWL/E01-E02/P01
442p|←P02-P16/esc;←F森
445m|→P02-P16/esc;→F森
445o|←XS/E08-E15/P17-P38
448p 450p|↑CF;↑WL
452m 454m|↑XS
456i 458i 460i 462i|↑E08
463p 464p|←P02-P16
466m|→P02-P16
467m|←E09
465i 468i|↑E09
470p 471p|→lift
472m 474m|←lift
501p|←P17s
503m 504m|→P17
502p|↑CF;↑WL
28m 505m|↑XS
507p|→E10
511m|←E10
509i 513i|↑E10
34p 521p|←P18
523m 525m|→P18
542p|→E11
546m|←E11
547i|↑E11
30p|←P19
550m 552m|→P19
548p|→info
551m|←info
549i 553i|↑info
568p 570p|↑C
569p 571p|→E12/E13-E15
573m 575m|←E12/E13-E15
572m 574m|→XFSWL/P20-P38
576p 578p|←XFSWL/P20-P38
577p 579p|→lift
19m 580m|→XFSWL/P20-P38
31m 581m|←lift`
// 番号: [日本語, 英語, 日本語の字の間隔（標準は.14m）, 英語の長さ（m。書いてある物だけ実物に合わせて詰める）]
const names={
  C01:['ネパール館','Nepal Pavilion'],C02:['ルクセンブルク館','Luxembourg Pavilion'],C03:['ドイツ館','German Pavilion'],
  C04:['韓国館','Republic of Korea Pavilion'],C05:['コモンズ-F館','Commons-F Pavilion'],C11:['トルコ館','Republic of Türkiye Pavilion'],
  C12:['タイ館','Thailand Pavilion'],C13:['スペイン館','Spain Pavilion'],C14:['サウジアラビア館','Saudi Arabia Pavilion'],
  C15:['オーストラリア館','Australia Pavilion'],C16:['インドネシア館','Indonesia Pavilion'],C17:['インド館','India Pavilion - Bhārat'],
  C18:['ウズベキスタン館','Uzbekistan Pavilion'],W01:['テーマウィークスタジオ','Theme Weeks Studio'],W02:['TECH WORLD','TECH WORLD',.135],
  W03:['ガスパビリオン おばけワンダーランド','GAS PAVILION OBAKE WONDERLAND',.136],
  W04:['飯田グループ×大阪公立大学共同出展館','Joint Pavilion  Iida Group × Osaka Metropolitan Univ',.126],
  W05:['ORA外食パビリオン『宴～UTAGE～』','ORA Gaishoku Pavilion『～UTAGE～』',.118],W06:['ブルーオーシャン・ドーム','BLUE OCEAN DOME',.13],
  W11:['EXPO メッセ「WASSE」','EXPO Exhibition Center “WASSE”'],S08:['ベルギー館','Belgian Pavilion'],
  S09:['イタリア館','Italy Pavilion, also hosting the Holy See'],S11:['シンガポール館','Singapore Pavilion'],S12:['ブルガリア館','Bulgaria Pavilion'],
  E01:['関西パビリオン','KANSAI PAVILION'],E02:['大阪ヘルスケアパビリオン','Osaka Healthcare Pavilion Nest for Reborn',.129,1.54],
  E08:['電力館 可能性のタマゴたち','Electric Power Pavilion -Eggs of Possibilities',.128,1.49],E09:['ウーマンズ パビリオン','Women’s Pavilion in collaboration with Cartier',.134,1.44],
  E10:['日本館','Japan Pavilion'],E11:['EXPO ホール「シャインハット」','EXPO Hall “Shining Hat”',.134],
  E12:['EXPO ナショナルデーホール','EXPO National Day Hall “Ray Garden”',.128],P01:['アイルランド館','Ireland Pavilion'],
  P17:['カタール国館','State of Qatar Pavilion'],P18:['アラブ首長国連邦館','United Arab Emirates Pavilion'],P19:['カナダ館','Canada Pavilion']
}
const ink=0x2f3640,paper=0xf6f6ef,dark=0x252b30
const area=r=>r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-b[0]*a[1]},0)
const inside=([x,y],r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[e,f]=r[j];if(b>y!==f>y&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c}
// 閉じた輪の集まりを三角形にする。穴は、それを囲む外の輪へまとめる。
function solid(loops){
  const pts=[],tris=[],sets=[]
  for(const r of [...loops].sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))){const host=area(r)*area(loops[0])!==0&&sets.find(s=>inside(r[0],s[0])&&area(s[0])*area(r)<0);host?host.push(r):sets.push([r])}
  for(const set of sets){
    const o=pts.length,rings=set.map(r=>r.map(p=>new Vector2(...p)));pts.push(...set.flat())
    for(const t of ShapeUtils.triangulateShape(rings[0],rings.slice(1))){
      const [p,q,s]=t.map(i=>pts[o+i]),turn=(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0])
      tris.push(...(turn>0?t:[t[0],t[2],t[1]]).map(i=>o+i))
    }
  }
  return {pts,tris}
}
const bend=c=>{
  const off=Math.hypot(c[2]-(c[0]+c[4])/2,c[3]-(c[1]+c[5])/2),n=off<1?1:off<25?2:4
  return Array.from({length:n},(_,i)=>{const t=i/n,u=1-t;return [u*u*c[0]+2*u*t*c[2]+t*t*c[4],u*u*c[1]+2*u*t*c[3]+t*t*c[5]]})
}
const made=new Map()
function glyph(ch){
  if(!made.has(ch)){
    const {loops,adv}=glyphLoops(ch,700),s=solid(loops.map(q=>q.flatMap(bend)))
    made.set(ch,{pts:s.pts.map(([x,y])=>[x/1e3,y/1e3]),tris:s.tris,adv})
  }
  return made.get(ch)
}
// 横に並べる字。at は左端、base は字の下の線。wide は横の縮み
// 書体の表では全角の記号（“ ” ’ ×）を、欧文の中では字の形の幅に詰める
const latin=new Map()
function letter(ch){
  if(!'“”’×'.includes(ch))return glyph(ch)
  if(!latin.has(ch)){
    const q=glyph(ch),k=ch==='×'?.62:1,x=q.pts.map(p=>p[0]),a=Math.min(...x),b=Math.max(...x)
    latin.set(ch,{pts:q.pts.map(([u,v])=>[(u-a)*k+.05,ch==='×'?(v-.38)*k+.29:v]),tris:q.tris,adv:(b-a)*k+.1})
  }
  return latin.get(ch)
}
const span=(text,em,wide=1)=>[...text].reduce((s,ch)=>s+letter(ch).adv,0)*em*wide
function line(g,f,text,at,base,em,h,c,wide=1){
  let x=at
  for(const ch of text){const q=letter(ch);g.draw(f,q.pts.map(([a,b])=>[x+a*em*wide,base+b*em]),q.tris,h,c);x+=q.adv*em*wide}
}
const turned=f=>(u,v,h)=>f(v,-u,h) // 右へ90度回す（uが下向き、vが右向き）
// 縦に積む字。y は1字目の中心。英字は1字ずつ立てて積み、のばす棒とかぎ括弧は右へ回す。戻り値は最後の字の中心
function column(g,f,text,x,y,step,h,c){
  const em=step*.93;let last=y
  for(const ch of text){
    if(ch===' '){y-=step*.5;continue}
    if(ch==='　'){y-=step;continue}
    const q=glyph(ch)
    if('ー～「」『』'.includes(ch))g.draw(f,q.pts.map(([a,b])=>[x+(b-.38)*em,y-(a-.5)*em]),q.tris,h,c)
    else{
      const small='ャュョッァィゥェォ'.includes(ch)?.06:0
      g.draw(f,q.pts.map(([a,b])=>[x+(a-q.adv/2+small)*em,y+(b-(q.adv<.95?.366:.38)+small)*em]),q.tris,h,c)
    }
    last=y;y-=step*(/[A-Z]/.test(ch)?.94:1)
  }
  return last
}
// 絵の丸。k は半径36の図案から実寸への倍率
// d は重なりの順。会場の座標の丸めで約9m先からちらつくので、6倍に離す。
const pen=(g,f,x,y,k,h)=>{
  const p=(u,v,d)=>f(x+u*k,y-v*k,d)
  const flat=(pts,c,d)=>{const s=solid([pts.map(([a,b])=>[a,-b])]);g.draw((u,v,e)=>f(x+u*k,y+v*k,e),s.pts,s.tris,h+d*6,c)}
  const dot=(a,b,r,c,d)=>g.capsule(f,x+a*k,y-b*k,2*r*k,2*r*k,h+d*6,c)
  const bar=(pts,w,c,d)=>{for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[e,q]=pts[i],l=Math.hypot(e-a,q-b)||1,n=[-(q-b)/l*w/2,(e-a)/l*w/2];flat([[a+n[0],b+n[1]],[e+n[0],q+n[1]],[e-n[0],q-n[1]],[a-n[0],b-n[1]]],c,d)}for(const [a,b]of pts)dot(a,b,w/2,c,d)}
  return {p,flat,dot,bar}
}
const person=(q,x,y,s,c,d)=>{q.dot(x,y-9*s,3*s,c,d);q.flat([[x-4*s,y-5*s],[x+4*s,y-5*s],[x+4*s,y+3*s],[x+2.4*s,y+3*s],[x+2.4*s,y+12*s],[x-2.4*s,y+12*s],[x-2.4*s,y+3*s],[x-4*s,y+3*s]],c,d)}
const pictures={
  info(q){q.dot(0,-14,4.6,paper,.001);q.flat([[-4,-5],[4,-5],[4,18],[-4,18]],paper,.001)},
  lift(q){
    q.bar([[-15,-8],[15,-8],[15,18],[-15,18],[-15,-8]],2.6,paper,.001)
    for(const i of [-8,0,8]){q.dot(i,-1.5,2.3,paper,.001);q.flat([[i-3,1.8],[i+3,1.8],[i+3,9],[i+1.8,9],[i+1.8,16],[i-1.8,16],[i-1.8,9],[i-3,9]],paper,.001)}
    q.bar([[-6,-13],[-6,-26]],2.6,paper,.001);q.bar([[-11,-21],[-6,-26],[-1,-21]],2.6,paper,.001)
    q.bar([[7,-26],[7,-13]],2.6,paper,.001);q.bar([[2,-18],[7,-13],[12,-18]],2.6,paper,.001)
  },
  toilet(q){
    person(q,-9,-4,1.55,paper,.001)
    q.dot(9,-18,4.6,paper,.001);q.flat([[5,-11.5],[13,-11.5],[18,4],[13,4],[13,14.6],[5,14.6],[5,4],[0,4]],paper,.001)
  },
  rest(q){
    for(const s of [-1,1]){q.dot(4.2*s,-17,3.6,paper,.001);q.bar([[4.5*s,-10],[4.5*s,0],[13*s,1],[15.5*s,13]],5,paper,.001)}
    q.bar([[-11,6.5],[11,6.5]],2.6,paper,.001)
  },
  esc(q){
    q.bar([[-19,11],[-10,11],[10,-10],[19,-10]],10.5,paper,.001);q.bar([[-19,11],[-10,11],[10,-10],[19,-10]],5.2,dark,.00145)
    q.dot(-5,-22,3.8,paper,.001);q.flat([[-8.6,-16.5],[-1.4,-16.5],[-1.4,-5],[-8.6,2]],paper,.001)
  },
  plus(q){q.flat([[-5,-17],[5,-17],[5,17],[-5,17]],paper,.001);q.flat([[-17,-5],[17,-5],[17,5],[-17,5]],paper,.00105)},
  nursing(q){q.dot(-3,-15,5.5,paper,.001);q.flat([[-11,-7],[3,-7],[7,2],[15,3],[15,9],[4,9],[4,19],[-11,19]],paper,.001);q.dot(12,-3,4,paper,.001)},
  plan(q){
    q.bar([[-17,-14],[8,-14],[8,12],[-17,12],[-17,-14]],3.4,paper,.001);q.bar([[-17,-7],[8,-7]],3,paper,.001)
    q.dot(10,10,10.5,paper,.00125);q.bar([[10,4],[10,10],[14,12]],2.6,dark,.0016)
  }
}
// 丸札。数字は英字と同じ高さ（下の低い札 badge の数字は小さい）
const tint={C:0x228acc,W:0x2464a2,S:0xdf6951,E:0xd74559,P:0x25977e}
function tag(g,f,code,y,x=0,h=.003){
  g.capsule(f,x,y,.348,.193,h,paper,0);g.capsule(f,x,y,.344,.189,h+.0027,tint[code[0]])
  const em=.118,gap=.03,w=span(code,em)+gap,base=y-.366*em
  line(g,f,code[0],x-w/2,base,em,h+.0055,paper);line(g,f,code.slice(1),x-w/2+span(code[0],em)+gap,base,em,h+.0055,paper)
}
function picture(g,f,id,y,x=0,d=.305,h=.003){
  g.capsule(f,x,y,d,d,h,dark);pictures[id](pen(g,f,x,y,d/72,h))
}
function bus(g,f,y,h=.003){
  g.capsule(f,0,y,.305,.305,h,dark);g.capsule(f,0,y,.283,.283,h+.0027,paper)
  const q=pen(g,f,0,y,.305/72,h)
  q.flat([[-21,8],[-21,-11],[-18,-15],[18,-15],[21,-11],[21,8]],dark,.001)
  for(const [x,w] of [[-15,7],[-5,8],[6,8],[15.5,6]])q.flat([[x-w/2,-11],[x+w/2,-11],[x+w/2,0],[x-w/2,0]],paper,.00145)
  for(const x of [-12,12]){q.dot(x,8,5,dark,.0015);q.dot(x,8,2.2,paper,.0019)}
}
const side='rest plus nursing plan'.split(' ')
function small(g,f,y,first){
  const rows=[[first,first==='info'?'toilet':side[0]],['plus',first==='info'?'plan':side[2]],...(first==='info'?[]:[[null,'plan']])]
  rows.forEach((r,i)=>r.forEach((id,j)=>id&&picture(g,f,id,y-i*.188,j?.09:-.09,.147)))
  return y-(rows.length-1)*.188
}
// fit は英語の長さ（m）を実物に合わせて詰める所だけ
const words=(g,f,y,ja,en,step=.14,k=1,fit=0)=>{
  line(g,turned(f),en,-(y+step*.46),-.113,.075*k,.003,ink,fit?fit/span(en,.075*k):/[a-z]/.test(en)?1.07:1.2)
  return column(g,f,ja,.045,y,step,.003,ink)
}
// 前の物から次の物の中心までの間（m）
const gap={ab:.26,ac:.308,ap:.325,bb:.32,bc:.356,bp:.33,bt:.215,cb:.35,cc:.303,cp:.33,ct:.26,pt:.295,tp:.48,tb:.26,tc:.36,pb:.33,pc:.33}
// y は矢印の中心の高さ、beam は途中で面を横切る梁の有無
export function ringColumn(g,f,spec,y,beam){
  const top=y
  spec.split(';').forEach((part,order)=>{
    if(order)y=beam?top-(part[0]==='↑'?1.9:1.76):y-.485
    g.arrow(f,0,y,.207,.003,ink,part[0]==='↑'?0:part[0]==='←'?-1:1)
    let was='a'
    const next=kind=>{y-=gap[was+kind];was=kind}
    const label=(ja,en,step,fit,k)=>{next('t');y=words(g,f,y,ja,en,step,k,fit)}
    const disk=id=>{next('c');g.badge(f,id,0,y,.262,.262,.003,true)}
    const plate=id=>{next('b');tag(g,f,id,y)}
    const items=part.slice(1).split('/'),alone=items.length===1
    for(const item of items){
      if(item==='F森'){disk('F');label('静けさの森','Forest of Tranquility',.137)}
      else if(item==='W西'){disk('W');label('西ゲート','West Gate')}
      else if(item==='E東'){disk('E');label('東ゲート','East Gate')}
      else if(item==='いのち'){
        disk('X');next('t');const s=.14
        line(g,turned(f),'Inochi Park',-(y+s*.46),-.113,.075,.003,ink,1.07);line(g,turned(f),'Water Plaza',-(y-6.54*s),-.113,.075,.003,ink,1.07)
        y=column(g,f,'いのちパーク　ウォータープラザ',.045,y,s,.003,ink);next('p');picture(g,f,'esc',y)
      }else if(item.startsWith('emover')){
        next('p');bus(g,f,y);y-=.19
        const west=item==='emover6',split=item.endsWith('b'),small=(text,v)=>line(g,turned(f),text,-v,-.113,.075,.003,ink,1.07)
        const far=west?'Grand Ring West Terminal':'Grand Ring East Stop'
        line(g,turned(f),'e Mover',-y,0,.125,.003,ink)
        small(split?'e Mover':'e Mover '+far,y)
        y-=span('e Mover',.125)+.095
        if(split){y=top-1.66;small(far,y+.06)}
        g.capsule(f,.045,y,.13,.13,.003,ink)
        const n=glyph(item[6]);g.draw(f,n.pts.map(([a,b])=>[.045+(a-n.adv/2)*.1,y+(b-.366)*.1]),n.tris,.006,paper)
        y=column(g,f,west?'リング西ターミナル':'リング東停留所',.045,y-.15,.14,.003,ink);was='t'
        if(west){y-=.32;was='p';picture(g,f,'rest',y)}
      }else if(item==='info'){next('p');picture(g,f,'info',y);y=small(g,f,y-.287,'toilet')-.23;y=words(g,f,y,'サービス施設','Service Facilities',.137);was='t'}
      else if(item==='rest4'){next('p');picture(g,f,'rest',y);y=small(g,f,y-.287,'info')-.23;y=words(g,f,y,'休憩所','Rest Area');was='t'}
      else if(item==='toilet'||item==='rest'){next('p');picture(g,f,item,y);label(...(item==='rest'?['休憩所','Rest Area']:['トイレ','Toilets']))}
      else if(item==='P17s'){plate('P17');label(...names.P17,.107,0,.76)}
      else if(pictures[item]){next('p');picture(g,f,item,y)}
      else if(item.includes('-')){const [a,b]=item.split('-');plate(a);y-=.245;tag(g,f,b,y)}
      else if(/^[A-Z]\d\d$/.test(item)){
        plate(item)
        if(item==='S09')label(...names[item],.14,1.02)
        else if(alone||item==='E12')label(...names[item]) // ほかの行き先と並ぶ札は、番号だけ
        // 向かい合う09番は、同じ札でイタリア館とバチカン館の2段
        if(item==='S09'){y=top-1.65;tag(g,f,item,y);was='b';label('バチカン館','The Holy See Pavilion, hosted by Italy',.14,.95)}
      }else for(const id of item)disk(id)
    }
  })
}
export const ringFaces=table.trim().split('\n').flatMap(row=>{const [at,spec]=row.split('|');return at.split(' ').map(k=>[+k.slice(0,-1),k.slice(-1),spec])})
// 梁の面: [左右の柱のうち基準の柱の行, 向き, 番号, 矢印の向き, 梁の側（-1は中心寄り）]。右向きの矢印は左端、左向きは右端に付く
export const ringBeams=[[549,1,'info'],[553,-1,'info'],[163,-1,'W06'],[509,1,'E10'],[513,-1,'E10'],[465,1,'E09'],[468,-1,'E09'],[464,1,'E09',1,-1],[422,1,'P01',-1],[426,-1,'P01',1]]
export function ringBeam(g,f,id,dir){
  const y=4.64,to=dir>0?-1:1 // to は矢印のある端
  g.arrow(f,1.27*to,y,.215,.002,ink,dir)
  let u=.94*to
  if(id==='info'){
    u=.8*to;picture(g,f,'info',y,u,.33,.002)
    // 小さい丸は、上の段3つと下の段2つ
    const rows=[['toilet','rest','plan'],['plus','nursing']]
    rows.forEach((r,i)=>r.forEach((p,j)=>picture(g,f,p,y+.09-i*.18,u-to*(.27+j*.165),.147,.002)))
    u-=to*.71
  }else{tag(g,f,id,y,u,.002);u-=to*.23}
  const [ja,en]=id==='info'?['サービス施設','Service Facilities']:names[id],em=.13,a=span(ja,em),b=span(en,.078,.92)
  line(g,f,ja,to<0?u:u-a,y+.004,em,.002,ink);line(g,f,en,to<0?u:u-b,y-.108,.078,.002,ink,.92)
}
