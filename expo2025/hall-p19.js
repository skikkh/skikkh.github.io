// P19 カナダ館の公開順路。左の屋根下から受付、川の中の部屋、氷河、宇宙の窓、撮影室を抜けて舞台前へ戻る。
// 部屋の並びは外形の測量面と会期中の写真を突き合わせた推定。間仕切りの寸法は公表図がなく、未確定。
import * as T from './lib/three.module.min.js'
import {Kit,K,Z,C,S,world,local,pierce,hide} from './hall-p19-kit.js'
import {bergs,sculpt} from './hall-p19-ice.js'
import {region} from './hall-p19-print.js'
import {surface} from './hall-p19-light.js'
import {tablet} from './hall-p19-ar.js'
import {openings,installFood} from './p19-food.js'

const F=.035,black=[.034,.036,.04],soot=[.095,.095,.10],white=[.90,.89,.87],shell=[.90,.90,.885],steel=[.80,.79,.72],red=[.82,.17,.15],dark=[.05,.05,.054],blue=[.19,.60,.82],navy=[.10,.26,.46]
export const ring={s:255.7,v:61.9,r:1.9}
const veil=[233.92,236.6,55.3,55.42]
// 屋根下の壁の基線と、舞台側へ張り出す傾斜壁
const lerp=(s,a,b)=>a[1]+(s-a[0])*(b[1]-a[1])/(b[0]-a[0])
const leftL=s=>lerp(s,[248.38,40.78],[275.89,38.92]),rightL=s=>lerp(s,[248.38,45.94],[271.32,44.39])
const leftC=s=>lerp(s,[248.38,46.09],[267.51,47.17]),rightC=s=>lerp(s,[248.37,53.07],[267.55,54.15])
const lean=(s,y)=>rightC(s)-.345*(y-.29)
// 傾斜壁の台形のくぼみ。北西から、閉じた扉、閉じた白い扉、出口。
const recess=[
 {a:255.05,b:256.95,c:255.35,d:256.5,top:2.35},{a:259.45,b:261.15,c:259.7,d:260.75,top:2.8},{a:264.3,b:266.2,c:264.55,d:265.85,top:2.6,open:true}]
const walls={
 desk:[233.9,248.12,38.95,45.55],river:[234.2,248.12,45.8,53.2],ice:[233.9,252.2,53.5,66.6],space:[252.5,258.85,54.6,66.6],photo:[259.2,267.2,54.9,62.8]
}
// 川の部屋への開口は、来場者写真に写る開口と紫の戸口の幅の比と左右のずれから、戸口の正面に置いた。
const doors={entry:[43.05,45.05,2.5],screen:[234.35,237.55,2.65],purple:[235.0,236.35,2.35],ice:[56.0,58.6,2.65],led:[59.35,61.25,2.7],exit:[264.55,265.85,2.45]}

function bays(k){
 const z=Z.bay
 // 下地の白い床。前庭の舗装から段差なく入る。
 k.flat([[248.38,40.78],[275.89,38.92],[273.13,44.83],[271.32,44.39],[248.38,45.94]],F,shell,K.paint,z)
 k.flat([[248.38,46.09],[267.51,47.17],[267.55,54.15],[248.37,53.07]],F,shell,K.paint,z)
 // 川を表す青い塗り分け。幅の広い流れと、氷の割れ目のような小片。写真から読んだ形で、輪郭は概略。
 const stream=[[267.5,50.1],[267.5,53.6],[265.6,53.0],[264.1,53.35],[262.2,52.2],[260.4,52.0],[258.7,50.9],[257.0,51.25],[255.4,50.3],[254.6,50.0],[256.2,49.7],[257.6,50.05],[259.0,49.6],[260.6,50.1],[262.0,49.5],[263.6,49.9],[265.4,49.3]]
 k.flat(stream,F+.004,blue,K.paint,z)
 k.flat([[266.8,51.2],[264.8,51.9],[263.0,51.1],[264.9,50.6]],F+.007,[.38,.72,.88],K.paint,z)
 for(const p of [[[263.9,48.2],[262.2,48.55],[262.5,48.05]],[[261.6,48.6],[260.1,49.0],[259.7,48.5],[260.9,48.2]],[[258.9,48.0],[257.6,48.45],[257.3,48.0],[258.3,47.7]],[[256.6,48.7],[255.4,49.15],[255.1,48.7]],[[266.6,48.4],[265.4,48.9],[265.0,48.3]],[[259.6,47.5],[258.6,47.55],[259.0,47.2]],[[262.0,47.55],[261.0,47.75],[261.1,47.4]],[[264.8,47.55],[263.5,47.7],[264.0,47.35]],[[256.3,47.5],[255.0,47.7],[255.4,47.3]],[[258.0,49.1],[257.2,49.35],[257.0,48.95]],[[265.9,47.85],[264.9,48.05],[265.2,47.7]]])k.flat(p,F+.004,blue,K.paint,z)
 // 入口側は細い筋が何本か奥へ延びる。
 for(const p of [[[275.0,40.4],[272.2,41.2],[269.6,40.7],[266.4,41.5],[262.6,41.1],[258.8,41.7],[258.7,41.5],[262.6,40.75],[266.3,41.1],[269.6,40.25],[272.3,40.75],[275.3,39.9]],[[273.9,43.2],[270.6,42.6],[267.2,43.3],[263.2,42.7],[259.2,43.1],[255.8,42.6],[255.7,42.4],[259.2,42.75],[263.3,42.3],[267.2,42.8],[270.7,42.1],[274.1,42.7]],[[270.2,41.9],[268.2,42.15],[268.4,41.75]],[[261.2,41.9],[259.9,42.2],[260.0,41.8]],[[265.2,44.1],[263.4,44.4],[263.6,43.9]]])k.flat(p,F+.004,blue,K.paint,z)
 // 既設の壁は床上約30cmで終わる。床との隙間を同じ白で受ける。
 const foot=(a,b)=>k.wall(a,b,0,.32,shell,K.matte,z)
 foot([248.4,40.79],[275.85,38.93]);foot([248.4,45.93],[271.3,44.4]);foot([248.4,46.1],[267.5,47.16]);foot([248.4,40.8],[248.4,43.05]);foot([248.4,45.05],[248.4,45.93]);foot([248.4,46.1],[248.4,53.05])
 let from=248.4;for(const e of recess){foot([from,rightC(from)],[e.a,rightC(e.a)]);from=e.b}foot([from,rightC(from)],[267.5,rightC(267.5)])
 // 台形のくぼみ。左右の見込みは傾斜壁から鉛直の扉までの深さ。
 for(const e of recess){
  const back=54.86,A=[e.a,0,rightC(e.a)+.1],B=[e.b,0,rightC(e.b)+.1],G=[e.c,e.top,lean(e.c,e.top)],D=[e.d,e.top,lean(e.d,e.top)]
  const a=[e.c,0,back],b=[e.d,0,back],g=[e.c,e.top,back],d=[e.d,e.top,back]
  k.poly([A,a,g,G],shell,K.matte,z);k.poly([B,b,d,D],shell,K.matte,z);k.poly([G,g,d,D],[.8,.8,.79],K.matte,z)
  k.flat([[e.a,rightC(e.a)],[e.b,rightC(e.b)],[e.d,back],[e.c,back]],F+.001,[.6,.6,.58],K.matte,z)
  if(!e.open){k.poly([a,b,d,g],[.82,.82,.8],K.matte,z);k.box([e.d-.18,1.02,back-.05],[.03,.03,.12],[.3,.3,.3],K.metal,z);k.box([e.d-.18,1.02,back-.1],[.13,.025,.025],[.3,.3,.3],K.metal,z)}
 }
 // 入口の暗い開口と枠
 const [v0,v1,h]=doors.entry
 for(const v of [v0,v1])k.box([248.26,h/2,v],[.3,h,.05],[.3,.31,.32],K.matte,z)
 k.box([248.26,h,(v0+v1)/2],[.3,.05,v1-v0],[.3,.31,.32],K.matte,z)
 // 正面入口の青い札。壁は1m上がるごとに約2cm内へ傾く。
 sign(k,'entrance',[[0,0],[.77,0],[1,1],[.06,.67]],([a,b])=>{
  // 実物は開口の左の外壁の面。歩行動画 LGA2JUZCGQ4 の18・20・23秒からカメラを解いて置いた（誤差20cm前後）。
  const [n0,n1,n2]=[.932,.251,.262],l=Math.hypot(n0,n2),w=1.32*a,h=.86*b
  const x=233.70+n2/l*w-n0/l*n1*h+n0*.02,y=1.08+l*h,z=152.4-n0/l*w-n2/l*n1*h+n2*.02,q=local(x,z)
  return [q[0],y,q[1]]
 },z)
 // 壁の筋交いと梯子
 for(const [a,b] of [[[271.2,.1,leftL(271.2)+.14],[266.4,3.9,leftL(266.4)+.14]],[[266.2,.1,leftL(266.2)+.14],[266.2,3.95,leftL(266.2)+.14]],[[271.6,3.9,leftL(271.6)+.14],[249,3.95,leftL(249)+.14]]])k.rod(a,b,.075,steel,K.matte,z,6)
 for(const q of [-.2,.2])k.rod([273.2+q,.1,leftL(273.2)+.18],[272.5+q,3.7,leftL(272.5)+.18],.022,steel,K.matte,z,5)
 for(let j=1;j<12;j++){const t=j/12,s=273.2-.7*t;k.rod([s-.2,.1+3.6*t,leftL(s)+.18],[s+.2,.1+3.6*t,leftL(s)+.18],.014,steel,K.matte,z,5)}
 // 行列を整える黒い柱と帯
 const post=(s,v)=>{k.lathe([s,v],[[.0,F+.02],[.17,F+.02],[.17,F],[.17,F]],dark,K.metal,z,14);k.lathe([s,v],[[.17,F],[.165,F+.025],[.03,F+.05],[.028,1.0],[.034,1.0],[.034,1.06],[0,1.06]],dark,K.metal,z,12)}
 for(const line of queue)for(let j=0;j<line.length;j++){
  post(...line[j]);if(!j)continue
  const [a,b]=[line[j-1],line[j]];k.poly([[a[0],.92,a[1]],[b[0],.92,b[1]],[b[0],.97,b[1]],[a[0],.97,a[1]]],dark,K.matte,z)
 }
 // 舞台。三段の青い段と濃い灰の床。
 const L=[248.5,252.9]
 k.poly([[L[0],.74,leftC(L[0])],[L[1],.74,leftC(L[1])],[L[1],.74,lean(L[1],.74)-.02],[L[0],.74,lean(L[0],.74)-.02]],[.24,.26,.28],K.gloss,z)
 for(let j=0;j<4;j++){const s=L[1]+j*.34,t=.74-j*.1766,n=t-.1766;k.wall([s,leftC(s)],[s,lean(s,.5)-.02],Math.max(F,n),t,navy,K.matte,z);if(j<3)k.poly([[s,n,leftC(s)],[s+.34,n,leftC(s)],[s+.34,n,lean(s,.5)-.02],[s,n,lean(s,.5)-.02]],[.14,.34,.56],K.matte,z)}
 // 吊り画面、音響、照明
 const r=region('screen');k.poly([[248.62,2.1,51.0],[248.62,2.1,47.7],[248.62,4.35,47.7],[248.62,4.35,51.0]],[1,1,1],K.lamp,z,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]].map(q=>[q[0]+4,q[1]]))
 k.box([248.56,3.22,49.35],[.1,2.36,3.42],dark,K.matte,z);k.rod([248.7,4.62,47.5],[248.7,4.62,51.2],.11,dark,K.metal,z,8)
 for(let j=0;j<5;j++)k.box([255.8,5.05+j*.36,49.3],[.55,.33,.74],dark,K.matte,z)
 k.rod([255.8,6.7,49.3],[255.8,8.4,49.3],.02,dark,K.metal,z,5)
 for(const s of [257.4,263.6]){
  for(const [y,q] of [[5.75,-.17],[5.75,.17],[6.05,0]])k.rod([s+q,y,47.2],[s+q,y,51.0],.025,dark,K.metal,z,5)
  for(let v=47.4;v<51;v+=.72){k.rod([s-.17,5.75,v],[s,6.05,v+.36],.013,dark,K.metal,z,4);k.rod([s+.17,5.75,v],[s,6.05,v+.36],.013,dark,K.metal,z,4);k.lathe([s,v+.2],[[.0,5.62],[.1,5.6],[.12,5.36],[.13,5.32]],dark,K.metal,z,9)}
 }
 // 屋根裏。クリーム色の膜と、同じ色の密な格子梁。膜は測った屋根の下面から10cm内側に張る。
 const rows=[[249.2,7.4,7.7,7.9,8.2,7.6],[253,7.4,7.6,7.9,8.2,8.1],[257,7.3,7.5,7.8,8.1,8.35],[266.6,7.25,7.4,7.7,8.0,8.3]],cols=[46.3,47.4,48.4,49.4,50.4],cream=[.93,.90,.77],frame=[.74,.72,.62]
 const roof=(s,v)=>{let i=1,j=1;while(i<3&&s>rows[i][0])i++;while(j<4&&v>cols[j])j++;const p=(s-rows[i-1][0])/(rows[i][0]-rows[i-1][0]),q=(v-cols[j-1])/(cols[j]-cols[j-1]),h=(r,c)=>rows[r][c+1];return (h(i-1,j-1)*(1-p)+h(i,j-1)*p)*(1-q)+(h(i-1,j)*(1-p)+h(i,j)*p)*q}
 k.sheet((i,j)=>{const s=249.2+17.4*i,v=46.3+4.1*j;return [s,roof(s,v)-.1,v]},12,8,cream,K.matte,z)
 k.sheet((i,j)=>{const s=249.2+17.2*i,y=5.15+j*(Math.min(7.9,roof(s,50.4)-.2)-5.15);return [s,y,lean(s,y)-.05]},12,4,cream,K.matte,z)
 const bar=(a,b,r=.042)=>k.rod(a,b,r,frame,K.matte,z,5),spans=[]
 for(let n=0;n<7;n++){
  const s=249.9+2.65*n,l=leftC(s)+.16,top=[l,47.5,48.6,49.7,50.45].map(v=>[s,roof(s,v)-.24,v]),low=[47.0,48.05,49.15,50.0].map(v=>[s,6.42,v]),skew=[7.0,6.35,5.7,5.05].map(y=>[s,y,lean(s,y)-.15]),inner=[6.0,5.35,4.7].map(y=>[s,y,lean(s,y)-.62])
  if(n<6)k.rod([s,.3,l],[s,roof(s,l)-.2,l],.085,frame,K.matte,z,6)
  for(const c of [top,[...low,inner[0]],[top[4],...skew],[low[3],...inner,skew[3]]])for(let j=1;j<c.length;j++)bar(c[j-1],c[j],.055)
  for(let j=0;j<4;j++){bar(top[j],low[j]);bar(low[j],top[j+1])}
  for(let j=0;j<3;j++){bar(skew[j],inner[j]);bar(inner[j],skew[j+1])}
  spans.push({top,low,skew,inner})
 }
 for(let n=1;n<spans.length;n++){const a=spans[n-1],b=spans[n]
  for(const c of ['top','low','skew'])for(let j=0;j<a[c].length;j++){if(c!=='low'||j%2)bar(a[c][j],b[c][j]);if(j&&(n+j)%2)bar(a[c][j-1],b[c][j]);else if(j)bar(a[c][j],b[c][j-1])}
  bar(a.inner[2],b.inner[2]);const l=[[a.top[0][0],3.6,a.top[0][2]],[b.top[0][0],roof(b.top[0][0],b.top[0][2])-.3,b.top[0][2]]];if(n<6)bar(...l)
 }
 // 演壇に近い旗。正面右のカナダ国旗だけ図柄が確実なので、他は色の並びのみ写す。
 const cloth=(s,v,colors,maple)=>{
  k.lathe([s,v],[[.16,F],[.15,F+.05],[.02,F+.07],[.018,2.5],[.04,2.52],[0,2.6]],[.6,.46,.2],K.metal,z,10)
  const p=region('flag')
  k.sheet((i,j)=>{const t=i*2.1,w=.05+.15*(1-j)*i;return [s+.03+.27*i*(.55+.45*(1-j)),2.42-1.42*j-.36*i*(1-.55*j)-.04*Math.sin(t*3),v+w*Math.sin(i*15+j*2)*.55]},14,8,[1,1,1],maple?K.print:K.matte,z,false,maple?(i,j)=>[p[0]+(p[2]-p[0])*i,p[3]+(p[1]-p[3])*j]:null)
  if(!maple){const n=k.c.length;for(let j=n-135*3;j<n;j+=3){const q=colors[Math.min(colors.length-1,((j-n+135*3)/3/15|0)*colors.length/9|0)];k.c[j]=q[0];k.c[j+1]=q[1];k.c[j+2]=q[2]}}
 }
 const Y=[.86,.66,.1],G=[.06,.36,.17],B=[.06,.16,.46],R=[.68,.07,.08],W=[.86,.86,.84]
 ;[[B,Y],[B,W],[R,B],[W,R],[Y,G],[G,Y],[B,B],[B,W],[W,G],[Y,R]].forEach((c,j)=>cloth(254.4+.33*j,leftC(254.4)+.34,c,false))
 cloth(251.6,lean(251.6,2.4)-.55,null,true);cloth(250.7,lean(250.7,2.4)-.6,null,true)
}
// 四角でない板。絵は外接する長方形に対して歪ませずに置く。
function sign(k,name,outline,at,z){const r=region(name);k.poly(outline.map(at),[1,1,1],K.print,z,outline.map(([a,b])=>[r[0]+(r[2]-r[0])*a,r[1]+(r[3]-r[1])*b]))}
export const queue=[
 [[270.6,43.05],[267.9,43.02],[265.2,43.0],[262.5,42.98],[259.8,42.96],[257.1,42.94]],
 [[272.0,41.35],[269.0,41.4],[266.0,41.45],[263.0,41.5],[260.0,41.55],[257.0,41.6],[254.0,41.65],[251.3,41.7]],
]
// 白い壁の赤い立体文字。字ごとに上下へずれる。輪郭は来場者の正面写真から。
function letters(k){
 const bar={
  C:[[[0,0],[1,0],[1,.36],[.68,.36],[.68,.14],[.32,.14],[.32,.86],[.68,.86],[.68,.64],[1,.64],[1,1],[0,1]]],
  A:[[[0,0],[.3,0],[.36,.2],[.64,.2],[.7,0],[1,0],[.68,1],[.32,1]],[[.42,.36],[.58,.36],[.5,.74]]],
  N:[[[0,0],[.3,0],[.3,.56],[.7,0],[1,0],[1,1],[.7,1],[.7,.46],[.3,1],[0,1]]],
  D:[[[0,0],[.7,0],[1,.16],[1,.84],[.7,1],[0,1]],[[.31,.15],[.31,.85],[.62,.85],[.69,.77],[.69,.23],[.62,.15]]]
 }
 // 写真の1画素を 6.5mm と置いた [字,左,右,上,下]
 const word=[['C',17,67,107,240],['A',72,126,88,280],['N',128,182,107,302],['A',188,235,118,325],['D',228,277,100,272],['A',273,313,122,230]]
 const u=.0065,v0=40.98,y0=2.58
 const solid=(outline,hole,s0,s1,at)=>{
  const shape=new T.Shape(outline.map(p=>new T.Vector2(...p)));if(hole)shape.holes=[new T.Path(hole.map(p=>new T.Vector2(...p)))]
  const pts=shape.extractPoints(1),all=[...pts.shape,...pts.holes.flat()],faces=T.ShapeUtils.triangulateShape(pts.shape,pts.holes)
  for(const [s,n] of [[s0,-1],[s1,1]]){const o=all.map(p=>{const [y,v]=at(p.x,p.y);return k.vert([s,y,v],[n,0,0],red,K.matte,Z.bay)});for(const f of faces)k.x.push(o[f[0]],o[f[1]],o[f[2]])}
  for(const ring of [pts.shape,...pts.holes])ring.forEach((p,j)=>{const q=ring[(j+1)%ring.length],a=at(p.x,p.y),b=at(q.x,q.y);k.poly([[s0,a[0],a[1]],[s1,a[0],a[1]],[s1,b[0],b[1]],[s0,b[0],b[1]]],red.map(v=>v*.8),K.matte,Z.bay)})
 }
 // 写真の左は南西。外から奥を見て左が v の小さい側。
 for(const [c,a,b,t,d] of word)solid(bar[c][0],bar[c][1],248.47,248.63,(x,y)=>[y0-(d+(t-d)*y-88)*u,v0+(a+(b-a)*x-17)*u])
 const leaf=[[0,-1],[.19,-.63],[.42,-.74],[.33,-.24],[.6,-.5],[.67,-.37],[.95,-.42],[.85,-.1],[.95,0],[.51,.36],[.56,.53],[.06,.47],[.08,1],[-.08,1],[-.06,.47],[-.56,.53],[-.51,.36],[-.95,0],[-.85,-.1],[-.95,-.42],[-.67,-.37],[-.6,-.5],[-.33,-.24],[-.42,-.74],[-.19,-.63]]
 solid(leaf,null,248.47,248.6,(x,y)=>[y0-(128-88+y*18)*u,v0+(319-17+x*17)*u])
}
function room([a,b,c,d],k,top,color,kind,z,holes={}){
 const l=e=>holes[e]||[]
 k.opened([a,c],[b,c],0,top,l('sw'),color,kind,z);k.opened([a,d],[b,d],0,top,l('ne'),color,kind,z)
 k.opened([a,c],[a,d],0,top,l('nw'),color,kind,z);k.opened([b,c],[b,d],0,top,l('se'),color,kind,z)
}
function jamb(k,p,q,axis,h,color,kind,z,glow=0){
 // 壁厚の見込み。axis 's' は s 方向に抜ける開口。
 const [a,b]=p,[c,d]=q,at=(s,y,v)=>axis==='s'?[s,y,v]:[v,y,s]
 for(const v of [c,d])k.poly([at(a,0,v),at(b,0,v),at(b,h,v),at(a,h,v)],color,kind,z,[[glow,0],[glow,0],[glow,0],[glow,0]])
 k.poly([at(a,h,c),at(b,h,c),at(b,h,d),at(a,h,d)],color,kind,z,[[glow,0],[glow,0],[glow,0],[glow,0]])
}
function desk(k){
 const w=walls.desk,z=Z.desk,e=doors.entry,q=doors.screen
 k.flat([[w[0],w[2]],[w[1]+.3,w[2]],[w[1]+.3,45.8],[w[0],45.8]],F,[.09,.092,.098],K.gloss,z)
 room(w,k,3.6,[.17,.168,.165],K.matte,z,{se:[[e[0]-w[2],e[1]-w[2],e[2]]],ne:[[q[0]-w[0],q[1]-w[0],q[2]]]})
 k.flat([[w[0],w[2]],[w[1],w[2]],[w[1],w[3]],[w[0],w[3]]],3.6,black,K.matte,z)
 // 端末の受渡し台。端末の寸法と持ち手は意匠設計者の写真、台の形は未確認。
 k.box([242.6,.5,39.45],[5.4,.94,.62],[.05,.052,.055],K.matte,z);k.box([242.6,.985,39.45],[5.5,.03,.68],[.12,.12,.12],K.metal,z)
 for(let j=0;j<9;j++)for(let l=0;l<3;l++)device(k,[240.25+j*.58,1.02+l*.035,39.45],l,z)
 for(let j=0;j<5;j++)k.box([237.2+j*2.3,3.5,42.3],[.9,.05,.16],[1,.84,.62],K.lamp,z,0,.75)
}
// 寝かせて重ねた端末。白い筐体、丸い角、折れた持ち手。
function device(k,[s,y,v],lift,z){
 const c=[.72,.73,.72];k.box([s,y+.012,v-.05],[.29,.024,.225],c,K.matte,z);if(lift===2){const r=region('tablet');k.poly([[s-.125,y+.0255,v+.04],[s+.125,y+.0255,v+.04],[s+.125,y+.0255,v-.14],[s-.125,y+.0255,v-.14]],[.25,.25,.25],K.print,z,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])}
 k.rod([s,y+.012,v+.06],[s,y+.05,v+.24],.016,c,K.matte,z,6)
}
function river(k){
 const w=walls.river,z=Z.river,q=doors.screen,p=doors.purple
 k.flat([[w[0],45.7],[w[1],45.7],[w[1],w[3]],[w[0],w[3]]],F,[.035,.04,.042],K.gloss,z)
 room(w,k,5.2,[.05,.055,.056],K.matte,z,{sw:[[q[0]-w[0],q[1]-w[0],q[2]]],ne:[[p[0]-w[0],p[1]-w[0],p[2]]]})
 k.flat([[w[0],w[2]],[w[1],w[2]],[w[1],w[3]],[w[0],w[3]]],5.2,black,K.matte,z)
 // 受付との間の、明るい灰色の枠
 jamb(k,[45.5,45.85],[q[0],q[1]],'v',q[2],[.42,.43,.42],K.matte,z)
 for(const s of [q[0],q[1]])for(const v of [45.52,45.83])k.box([s,q[2]/2,v],[.09,q[2],.05],[.46,.47,.46],K.metal,z)
 for(const v of [45.52,45.83])k.box([(q[0]+q[1])/2,q[2],v],[q[1]-q[0]+.09,.09,.05],[.46,.47,.46],K.metal,z)
 // 天井から垂れる水面の膜。端が張られ、中央がたわむ。
 const hem=(i,j)=>{const s=w[0]+.7+(w[1]-w[0]-1.5)*i,v=w[2]+.55+(w[3]-w[2]-1.1)*j;return [s,3.35+.9*(1-j)*(.35+.65*i)+.25*Math.abs(i-.4)-.38*Math.sin(Math.PI*i)*Math.sin(Math.PI*j)+.05*Math.sin(i*19+j*7),v]}
 k.sheet(hem,48,26,[.1,.42,.36],K.water,z)
 for(const [i,j] of [[0,0],[.34,0],[.67,0],[1,0],[0,1],[.34,1],[.67,1],[1,1]]){const q=hem(i,j);k.rod(q,[q[0],5.2,q[2]+(j?.25:-.25)],.008,[.35,.35,.35],K.metal,z,4)}
 // 主展示へ抜ける紫の戸口
 jamb(k,[53.15,53.75],[p[0],p[1]],'v',p[2],[.42,.40,.86],K.lamp,z,.82)
 k.flat([[p[0],53.1],[p[1],53.1],[p[1],53.8],[p[0],53.8]],F+.002,[.1,.085,.2],K.matte,z)
 // 戸口の奥の目隠し。受付側の写真では戸口の面全体が紫に光り、氷河側の写真には紫が写らない。形は推定。
 {const [a,b,v0,v1]=veil,h=2.62;k.wall([a,v0],[b,v0],0,h,[.42,.40,.84],K.lamp,z,[.88,0,.70,0]);k.wall([a,v1],[b,v1],0,h,soot,K.rib,Z.ice,[0,0,b-a,1]);k.wall([b,v0],[b,v1],0,h,soot,K.matte,Z.ice);k.poly([[a,h,v0],[b,h,v0],[b,h,v1],[a,h,v1]],soot,K.matte,Z.ice)}
}
function hall(k,mobile){
 const w=walls.ice,z=Z.ice,p=doors.purple,o=doors.ice,h=8.1
 k.flat([[w[0],53.45],[w[1]+.35,53.45],[w[1]+.35,w[3]],[w[0],w[3]]],F,[.018,.02,.023],K.gloss,z)
 // 黒い折板。北東の長い壁は数mごとに少し折れる。
 const fold=[];for(let j=0;j<=9;j++)fold.push([w[0]+(w[1]-w[0])*j/9,w[3]-(j%2?.16:0)])
 for(let j=1;j<fold.length;j++)k.wall(fold[j-1],fold[j],0,h,soot,K.rib,z,[(j-1)*2.04,0,j*2.04,1])
 k.wall([w[0],w[2]],[w[0],w[3]],0,h,soot,K.rib,z)
 k.opened([w[1],w[2]],[w[1],w[3]],0,h,[[o[0]-w[2],o[1]-w[2],o[2]]],soot,K.rib,z)
 k.opened([w[0],w[2]],[w[1],w[2]],0,h,[[p[0]-w[0],p[1]-w[0],p[2]]],soot,K.rib,z)
 // 舞台側の下部だけ、滑らかな濃灰の壁が一段前に出る。
 const a=236.75;k.wall([a,53.72],[w[1],53.72],0,3.02,[.15,.15,.152],K.matte,z);k.wall([a,w[2]],[a,53.72],0,3.02,[.15,.15,.152],K.matte,z);k.poly([[a,3.02,w[2]],[w[1],3.02,w[2]],[w[1],3.02,53.72],[a,3.02,53.72]],[.075,.08,.086],K.matte,z)
 k.wall([a,53.735],[w[1],53.735],0,.1,[.03,.03,.032],K.matte,z)
 // 赤い表示灯のある消火設備の箱
 k.box([241.1,1.32,53.76],[.24,.56,.06],[.12,.12,.125],K.matte,z);
 disc(k,[241.1,1.24,53.8],.07,[1,.09,.06],K.lamp,z,1.1);k.box([241.1,1.47,53.795],[.16,.15,.01],[.66,.62,.6],K.matte,z)
 // 奥の南西の隅は、外装の谷が床上5.54mまで下がる。内側を同じ折板の下がり壁で包む。
 {const s0=248.1,v1=54.98,y=5.36;k.wall([s0,v1],[w[1],v1],y,h,soot,K.rib,z,[0,0,w[1]-s0,1]);k.wall([s0,w[2]],[s0,v1],y,h,soot,K.rib,z,[0,0,v1-w[2],1]);k.poly([[s0,y,w[2]],[w[1],y,w[2]],[w[1],y,v1],[s0,y,v1]],soot,K.matte,z)}
 // 奥の壁の高い位置に、黒い枠の開口部
 for(const v of [55.6,57.2,58.8])k.box([w[1]-.06,5.4,v],[.1,2.3,.1],[.055,.056,.06],K.metal,z);for(const y of [4.25,5.0,5.75,6.55])k.box([w[1]-.06,y,57.2],[.1,.09,3.3],[.055,.056,.06],K.metal,z);k.wall([w[1]-.03,55.6],[w[1]-.03,58.8],4.25,6.55,[.04,.041,.045],K.matte,z)
 // 天井。黒い下地、銀黒の空調、縦横の吊り材と小さな灯。
 k.flat([[w[0],w[2]],[w[1],w[2]],[w[1],w[3]],[w[0],w[3]]],h,[.012,.012,.014],K.matte,z)
 const pipe=[.13,.135,.145]
 for(const v of [54.7,57.6,60.5,63.4,66.0])k.rod([w[0],7.15,v],[w[1],7.15,v],.03,pipe,K.metal,z,5)
 for(let j=0;j<9;j++){const s=w[0]+1+j*2.05;k.rod([s,7.2,w[2]],[s,7.2,w[3]-.2],.03,pipe,K.metal,z,5);k.rod([s,7.85,w[2]],[s,7.85,w[3]-.2],.022,pipe,K.metal,z,4);for(let l=0;l<6;l++)k.rod([s,l%2?7.2:7.85,53.8+l*2.1],[s,l%2?7.85:7.2,55.9+l*2.1],.014,pipe,K.metal,z,4)}
 for(const s of [238.6,244.4,249.4])k.rod([s,7.62,w[2]],[s,7.62,w[3]-.2],.3,[.05,.052,.058],K.metal,z,10)
 for(const [s,v] of [[236,56],[238.2,62.4],[240.2,57.4],[242.3,64.6],[243.6,60.2],[246.2,55.8],[247.3,62.9],[250.2,57.6],[250.6,64.4]]){k.box([s,6.98,v],[.16,.2,.2],[.62,.62,.6],K.matte,z,.4);disc(k,[s,6.87,v],.055,[1,.98,.92],K.lamp,z,.9,true)}
 for(const [s,v,d] of [[243.2,66.2,-1],[250.3,54.0,1],[237.3,66.2,-1]]){k.box([s,4.65,v],[.3,.44,.26],[.16,.165,.17],K.matte,z,.35*d);k.rod([s,4.75,v],[s,4.95,v-d*.4],.03,[.1,.1,.1],K.metal,z,5)}
 // 次の部屋への開口と避難灯
 jamb(k,[252.15,252.55],[o[0],o[1]],'s',o[2],[.03,.031,.034],K.matte,z)
 const r=region('exitlight');k.poly([[252.12,2.8,57.62],[252.12,2.8,56.98],[252.12,3.14,56.98],[252.12,3.14,57.62]],[1,1,1],K.lamp,z,[[r[0]+4,r[1]],[r[2]+4,r[1]],[r[2]+4,r[3]],[r[0]+4,r[3]]])
 sculpt(k,mobile)
}
function disc(k,[s,y,v],r,color,kind,z,glow,down=false){const o=[];for(let j=0;j<14;j++){const a=j/14*6.2832;o.push(down?[s+r*Math.cos(a),y,v+r*Math.sin(a)]:[s+r*Math.cos(a),y+r*Math.sin(a),v])}k.poly(o,color,kind,z,o.map(()=>[glow,0]))}
function space(k){
 const w=walls.space,z=Z.space,o=doors.ice,l=doors.led,{s,v}=ring,c=[s,v]
 k.flat([[w[0]-.1,w[2]],[w[1]+.35,w[2]],[w[1]+.35,w[3]],[w[0]-.1,w[3]]],F,[.018,.019,.021],K.gloss,z)
 room(w,k,5.1,[.04,.041,.045],K.rib,z,{nw:[[o[0]-w[2],o[1]-w[2],o[2]]],se:[[l[0]-w[2],l[1]-w[2],l[2]]]})
 k.flat([[w[0],w[2]],[w[1],w[2]],[w[1],w[3]],[w[0],w[3]]],5.1,[.012,.012,.014],K.matte,z)
 // 円筒の外皮、床から浮いた裾の光、脚
 k.lathe(c,[[1.86,.24],[1.92,.27],[1.92,.93],[1.86,.97],[1.8,.97]],[.03,.031,.034],K.metal,z,72)
 k.lathe(c,[[1.55,.2],[1.84,.2]],[1,.82,.58],K.lamp,z,60,0,Math.PI*2,[1.15,0,1.15,0]);k.lathe(c,[[1.5,F],[1.5,.24]],[.2,.17,.13],K.matte,z,40)
 for(let j=0;j<8;j++){const a=(j+.5)/8*Math.PI*2,u=[s+1.9*Math.cos(a),v+1.9*Math.sin(a)];k.rod([u[0],F,u[1]],[u[0],.3,u[1]],.03,[.05,.05,.055],K.metal,z,6)}
 // 手すり。支柱と二本の丸管
 const pipe=(r,y,t)=>k.sheet((i,j)=>{const a=i*Math.PI*2,b=j*Math.PI*2,q=r+t*Math.cos(b);return [s+q*Math.cos(a),y+t*Math.sin(b),v+q*Math.sin(a)]},72,7,[.05,.05,.055],K.metal,z)
 pipe(1.97,1.1,.026);pipe(1.95,.94,.016)
 for(let j=0;j<16;j++){const a=j/16*Math.PI*2;k.rod([s+1.94*Math.cos(a),.6,v+1.94*Math.sin(a)],[s+1.97*Math.cos(a),1.1,v+1.97*Math.sin(a)],.014,[.05,.05,.055],K.metal,z,5)}
 // 八枚一組の盤を内側へ傾けて巡らせる。盤の下端は暖色の光。
 const p=region('panels'),n=16
 for(let j=0;j<n;j++)k.lathe(c,[[1.63,.5],[1.8,.965]],[1,1,1],K.print,z,5,(j+.012)/n*Math.PI*2,(j+.988)/n*Math.PI*2,[p[0]+(p[2]-p[0])*((j%8)/8),p[1],p[0]+(p[2]-p[0])*((j%8+1)/8),p[3]])
 for(let j=0;j<n;j++){const a=j/n*Math.PI*2,q=[Math.cos(a),Math.sin(a)];k.rod([s+1.62*q[0],.5,v+1.62*q[1]],[s+1.79*q[0],.97,v+1.79*q[1]],.018,[.3,.31,.32],K.metal,z,5)}
 k.lathe(c,[[1.52,.43],[1.63,.5]],[1,.84,.55],K.lamp,z,72,0,Math.PI*2,[1.25,0,1.25,0])
 // 黒い窓枠と、中央の円、周囲六枚の扇形の窓。角は丸い。
 k.lathe(c,[[0,.4],[1.42,.4],[1.47,.43],[1.52,.43]],[.022,.023,.026],K.metal,z,72)
 const pane=(points,y)=>k.flat(points.map(([r,a])=>[s+r*Math.cos(a),v+r*Math.sin(a)]),y,[1,1,1],K.earth,z)
 pane(Array.from({length:40},(_,j)=>[.47,j/40*Math.PI*2]),.408);k.lathe(c,[[.47,.408],[.485,.425],[.53,.425],[.56,.4]],[.03,.031,.034],K.metal,z,48)
 for(let j=0;j<6;j++){
  const m=(j+.5)/6*Math.PI*2,o=[],q=(r,a)=>o.push([r,m+a])
  for(let i=0;i<=4;i++)q(.68+.07*(1-Math.sin(i/4*Math.PI/2)),-.30-.06*Math.sin(i/4*Math.PI/2)-0*i)
  for(let i=0;i<=5;i++){const b=i/5*Math.PI/2;q(1.26+.1*Math.sin(b),-.37-.03+.075*(1-Math.cos(b)))}
  for(let i=0;i<=8;i++)q(1.36,-.32+.64*i/8)
  for(let i=5;i>=0;i--){const b=i/5*Math.PI/2;q(1.26+.1*Math.sin(b),.40-.075*(1-Math.cos(b)))}
  for(let i=4;i>=0;i--)q(.68+.07*(1-Math.sin(i/4*Math.PI/2)),.30+.06*Math.sin(i/4*Math.PI/2))
  pane(o,.408)
  // 縁の細い見込み
  o.forEach((a,i)=>{const b=o[(i+1)%o.length],e=t=>[s+t[0]*Math.cos(t[1]),v+t[0]*Math.sin(t[1])],[x,y]=e(a),[x2,y2]=e(b);k.rod([x,.412,y],[x2,.412,y2],.011,[.035,.036,.04],K.metal,z,4)})
 }
 // 撮影室への開口。片側の縁に白い光の線が走り、上で折れる。
 jamb(k,[258.8,259.25],[l[0],l[1]],'s',l[2],[.12,.122,.125],K.matte,z)
 for(const [a,b] of [[[258.8,F,61.42],[258.8,2.35,61.5]],[[258.8,2.35,61.5],[258.8,3.15,62.35]]])k.rod(a,b,.022,[1,.9,.72],K.lamp,z,5,1.7)
 // 端末の返却台
 k.box([258.3,.5,56.9],[.62,.93,3.0],[.05,.052,.056],K.matte,z);k.box([258.3,.98,56.9],[.68,.03,3.06],[.13,.13,.135],K.metal,z)
 for(let j=0;j<5;j++)for(let i=0;i<2;i++)device(k,[258.3,1.0+i*.035,55.75+j*.57],i+1,z)
}
function photo(k){
 const w=walls.photo,z=Z.photo,l=doors.led,x=doors.exit,h=3.62,top=5.05
 k.flat([[w[0]-.1,54.82],[w[1],54.82],[w[1],w[3]],[w[0]-.1,w[3]]],F,[.8,.815,.82],K.gloss,z)
 // 白い壁の上は黒く抜け、濃紺の鉄骨と黒い空調が見える。
 k.opened([w[0],w[2]],[w[1],w[2]],0,h,[[x[0]-w[0],x[1]-w[0],x[2]],[266.05-w[0],266.85-w[0],2.2]],white,K.matte,z)
 k.wall([w[0],w[3]],[w[1],w[3]],0,h,white,K.matte,z);k.wall([w[1],w[2]],[w[1],w[3]],0,h,white,K.matte,z)
 k.opened([w[0],w[2]],[w[0],w[3]],0,h,[[l[0]-w[2],l[1]-w[2],l[2]]],white,K.matte,z)
 for(const [a,b] of [[[w[0],w[2]],[w[1],w[2]]],[[w[1],w[2]],[w[1],w[3]]],[[w[1],w[3]],[w[0],w[3]]],[[w[0],w[3]],[w[0],w[2]]]])k.wall(a,b,h,top,[.03,.034,.045],K.rib,z)
 k.flat([[w[0],w[2]],[w[1],w[2]],[w[1],w[3]],[w[0],w[3]]],top,[.016,.017,.02],K.matte,z)
 for(const [a,b] of [[[260,4.85,55],[266.8,4.85,62.7]],[[266.8,4.85,55],[260,4.85,62.7]],[[259.3,4.85,58.9],[267.1,4.85,58.9]],[[266.9,h,56.3],[266.9,4.9,58.9]],[[263.2,4.85,55],[263.2,4.85,62.7]]])k.rod(a,b,.07,[.035,.05,.085],K.metal,z,6)
 k.rod([259.4,4.5,56.2],[267.0,4.5,56.2],.24,[.05,.05,.055],K.metal,z,10);for(const s of [260.6,262.6,264.6])k.box([s,4.24,56.2],[.6,.08,.5],[.03,.03,.034],K.metal,z)
 for(const [s,v] of [[260.6,60.8],[262.4,58.2],[264.4,60.8],[266,58.2]]){k.rod([s,4.8,v],[s,4.6,v],.02,[.1,.1,.1],K.metal,z,4);k.lathe([s,v],[[.05,4.62],[.07,4.6],[.08,4.42]],[.12,.12,.12],K.metal,z,10);disc(k,[s,4.43,v],.065,[1,.98,.95],K.lamp,z,1.5,true)}
 // 地図。端末を返して入った背中側、暗い開口の脇。
 let r=region('map');k.poly([[w[0]+.02,.06,59.12],[w[0]+.02,.06,55.22],[w[0]+.02,3.6,55.22],[w[0]+.02,3.6,59.12]],[1,1,1],K.print,z,[[r[2],r[1]],[r[0],r[1]],[r[0],r[3]],[r[2],r[3]]])
 // 山湖の壁。舞台側の隅に、上へ細る赤い面。
 r=region('lake',0,.0,1,1);k.poly([[w[1]-.02,.1,62.0],[w[1]-.02,.1,57.4],[w[1]-.02,3.55,57.05],[w[1]-.02,3.55,62.0]],[1,1,1],K.print,z,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])
 k.poly([[w[1]-.025,F,57.4],[w[1]-.025,F,56.6],[w[1]-.025,h,56.05],[w[1]-.025,h,57.05]],[.76,.1,.1],K.matte,z);k.wall([w[1]-.03,62.02],[w[1]-.03,56.05],3.55,h+.02,[.76,.1,.1],K.matte,z)
 // 黄葉の壁
 r=region('forest');k.poly([[261.4,.1,w[3]-.02],[266.4,.1,w[3]-.02],[266.4,3.55,w[3]-.02],[261.4,3.55,w[3]-.02]],[1,1,1],K.print,z,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]);k.wall([261.35,w[3]-.025],[266.45,w[3]-.025],3.55,h+.02,[.76,.1,.1],K.matte,z)
 // 六枚の肖像の壁。向かって左が出口側。
 r=region('mosaic');k.poly([[264.2,F,w[2]+.02],[260.78,F,w[2]+.02],[260.78,h,w[2]+.02],[264.2,h,w[2]+.02]],[1,1,1],K.print,z,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])
 // 閉じた白い扉。下から外光がもれ、手前に黄色い点字鋲。
 k.wall([260.62,w[2]+.03],[259.62,w[2]+.03],.05,2.2,[.8,.8,.78],K.matte,z);for(const s of [259.6,260.64])k.box([s,1.12,w[2]+.03],[.05,2.24,.05],[.7,.7,.68],K.matte,z);k.box([260.12,2.23,w[2]+.03],[1.09,.05,.05],[.7,.7,.68],K.matte,z)
 k.wall([260.6,w[2]+.045],[259.65,w[2]+.045],.036,.052,[1,1,.98],K.lamp,z,[1.6,0,1.6,0]);k.rod([259.8,1.02,w[2]+.1],[259.95,1.02,w[2]+.1],.012,[.5,.5,.5],K.metal,z,5);k.box([260.1,2.12,w[2]+.07],[.28,.06,.06],[.55,.55,.55],K.metal,z)
 k.flat([[259.7,55.28],[260.5,55.28],[260.5,55.5],[259.7,55.5]],F+.004,[.85,.62,.05],K.matte,z);for(let i=0;i<8;i++)for(let j=0;j<2;j++)k.lathe([259.75+i*.1,55.33+j*.12],[[.018,F+.004],[.014,F+.009],[0,F+.009]],[.8,.57,.04],K.matte,z,6)
 r=region('exitlight');k.box([259.95,2.52,w[2]+.08],[.46,.26,.1],[.9,.92,.9],K.matte,z);k.poly([[260.16,2.4,w[2]+.135],[259.74,2.4,w[2]+.135],[259.74,2.63,w[2]+.135],[260.16,2.63,w[2]+.135]],[1,1,1],K.lamp,z,[[r[0]+4,r[1]],[r[2]+4,r[1]],[r[2]+4,r[3]],[r[0]+4,r[3]]])
 // 隣の浅い戸口
 k.poly([[266.05,0,54.6],[266.85,0,54.6],[266.85,2.2,54.6],[266.05,2.2,54.6]],[.72,.72,.7],K.matte,z);jamb(k,[54.6,w[2]],[266.05,266.85],'v',2.2,white,K.matte,z)
 // 出口の見込み。舞台前の外光が差す。
 jamb(k,[54.8,w[2]],[x[0],x[1]],'v',x[2],white,K.matte,z)
 k.wall([265.98,w[2]-.03],[265.85,w[2]-.03],0,2.6,white,K.matte,z)
 // 赤い縦溝の案内台。右の高い部分は角が丸く、左へ低い机が続く。
 const o=[262.0,55.98],out=[];const R=.3,half=[.62,.42]
 for(const [cx,cz,a0] of [[half[0]-R,half[1]-R,0],[-half[0]+R,half[1]-R,Math.PI/2],[-half[0]+R,-half[1]+R,Math.PI],[half[0]-R,-half[1]+R,Math.PI*1.5]])for(let j=0;j<=6;j++){const a=a0+j/6*Math.PI/2;out.push([o[0]+cx+R*Math.cos(a),o[1]+cz+R*Math.sin(a)])}
 const flute=(line,y0,y1,shut)=>{const L=shut?[...line,line[0]]:line;let run=0;for(let j=1;j<L.length;j++){const a=L[j-1],b=L[j],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(d/.045));for(let i=0;i<n;i++){const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],q=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n],e=[(b[1]-a[1])/(d||1)*.02,-(b[0]-a[0])/(d||1)*.02],m=[(p[0]+q[0])/2+(run%3?0:e[0]*-1),(p[1]+q[1])/2+(run%3?0:e[1]*-1)];k.wall(p,m,y0,y1,run%3?red:[.5,.03,.03],K.matte,z);k.wall(m,q,y0,y1,run%3?red:[.6,.04,.04],K.matte,z);run++}}}
 flute(out,F,1.1,true);k.flat(out.map(([a,b])=>[o[0]+(a-o[0])*1.03,o[1]+(b-o[1])*1.03]),1.12,[.8,.075,.07],K.matte,z);flute(out.map(([a,b])=>[o[0]+(a-o[0])*1.03,o[1]+(b-o[1])*1.03]),1.09,1.12,true)
 k.box([263.35,.74,55.9],[1.5,.05,.66],[.8,.075,.07],K.matte,z);k.wall([262.6,56.02],[263.9,56.02],F,.72,[.45,.03,.035],K.matte,z);flute([[263.75,56.22],[264.08,56.22],[264.08,55.58]],F,.72,false)
 // 押印台。三角の案内と二つの赤い印
 r=region('stamp');k.poly([[263.5,.78,55.86],[263.18,.78,55.86],[263.18,1.12,55.8],[263.5,1.12,55.8]],[1,1,1],K.print,z,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]);k.box([263.35,.775,55.98],[.4,.015,.22],dark,K.matte,z)
 for(const s of [263.23,263.47]){k.box([s,.8,55.99],[.09,.035,.07],red,K.matte,z);k.lathe([s,55.99],[[.016,.81],[.016,.87],[.028,.885],[.026,.925],[0,.935]],red,K.matte,z,10)}
 // 赤い木の椅子。写真に写る向きのまま、壁ごとに置く。
 for(const [s,v,t] of chairs)adirondack(k,s,v,t,z)
 // 出口を指す青い札の自立柱
 k.lathe([264.25,57.0],[[.0,F+.02],[.17,F+.02],[.16,F+.04],[.022,F+.055],[.026,.98],[0,.98]],dark,K.metal,z,12);{const o=[[.09,0],[.94,.02],[1,.60],[0,1]],at=e=>([a,b])=>[264.25-(a-.5)*.72,1.0+.52*b,57+e];sign(k,'exit',o,at(.012),z);k.poly(o.map(at(-.012)),[.34,.65,.80],K.matte,z)}
 // 衣装の木机と画架
 k.box([266.2,.72,60.9],[.7,.035,1.5],[.62,.45,.26],K.matte,z);for(const a of [-.28,.28])for(const b of [-.62,.62])k.rod([266.2+a,F,60.9+b],[266.2+a*.8,.72,60.9+b],.016,[.5,.5,.5],K.metal,z,5)
 k.sheet((i,j)=>[265.93+.5*i,.745+.05*Math.sin(Math.PI*i)*Math.sin(Math.PI*j)+.012*Math.sin(i*17+j*9),60.3+.52*j],12,10,[.045,.055,.05],K.matte,z);k.sheet((i,j)=>[265.95+.46*i,.745+.045*Math.sin(Math.PI*i)*Math.sin(Math.PI*j)+.01*Math.sin(i*13-j*11),60.95+.5*j],12,10,[.03,.035,.06],K.matte,z)
}
export const chairs=[[260.05,55.95,0],[260.05,58.75,0],[262.4,62.05,-Math.PI/2],[265.0,62.05,-Math.PI/2],[266.45,58.3,Math.PI]]
// アディロンダック型。放射状の背板五枚、幅広の肘、傾いた座。
function adirondack(k,s,v,turn,z){
 const ct=Math.cos(turn),st=Math.sin(turn),at=(x,y,w)=>[s+x*ct-w*st,y,v+x*st+w*ct],board=(p,color=red)=>{k.poly(p.map(q=>at(...q)),color,K.matte,z)}
 const slab=(a,b,c,d,t=.022)=>{const n=[a,b,c,d];board(n);board(n.map(q=>[q[0],q[1]-t,q[2]]));for(let j=0;j<4;j++){const p=n[j],q=n[(j+1)%4];board([p,q,[q[0],q[1]-t,q[2]],[p[0],p[1]-t,p[2]]],[.62,.045,.04])}}
 for(let j=0;j<6;j++){const x=.42-j*.1,y=.38-j*.022;slab([x,y,-.27],[x,y,.27],[x-.088,y-.019,.27],[x-.088,y-.019,-.27])}
 for(let j=-2;j<=2;j++){const a=j*.098,b=j*.142,top=1.02-.035*j*j;slab([-.12,.27,a-.044],[-.12,.27,a+.044],[-.42,top,b+.064],[-.42,top,b-.064],.02)}
 for(const e of [-1,1]){slab([.44,.57,e*.29],[.44,.57,e*.43],[-.34,.55,e*.4],[-.34,.55,e*.3]);slab([.4,.57,e*.31],[.4,.57,e*.335],[.4,.04,e*.335],[.4,.04,e*.31],.09);const a=[[.44,.36,e*.3],[.44,.27,e*.3],[-.52,.03,e*.3],[-.52,.1,e*.3]];board(a);board(a.map(q=>[q[0],q[1],q[2]-e*.03]));slab([-.3,.55,e*.31],[-.3,.55,e*.34],[-.3,.12,e*.34],[-.3,.12,e*.31],.06)}
}

// 通れる床。体の幅を引いた矩形の和集合から、氷・柵・台の接地範囲を除く。
const body=.28
const inner=([a,b,c,d])=>[a+body,b-body,c+body,d-body]
const free=[inner(walls.desk),inner(walls.river),inner([walls.ice[0],walls.ice[1],53.72,walls.ice[3]-.16]),inner(walls.space),inner(walls.photo),
 [247.6,249,doors.entry[0]+.2,doors.entry[1]-.2],[doors.screen[0]+.2,doors.screen[1]-.2,45,46.4],[doors.purple[0]+.2,doors.purple[1]-.2,52.6,54.4],
 [251.7,253,doors.ice[0]+.2,doors.ice[1]-.2],[258.3,259.8,doors.led[0]+.2,doors.led[1]-.2],[doors.exit[0]+.2,doors.exit[1]-.2,52.4,55.5]]
const boxes=[veil,[239.85,245.35,39.1,39.8],[257.95,258.68,55.35,58.45],[261.35,264.15,55.5,56.45],[265.8,266.6,60.1,61.7]]
const around=(s,v,c,e,a,b)=>((s-c)/(a+body))**2+((v-e)/(b+body))**2<1
const posts=queue.flat()
function belt(s,v){
 for(const l of queue)for(let j=1;j<l.length;j++){const [a,b]=l[j-1],p=l[j][0]-a,q=l[j][1]-b,t=Math.min(1,Math.max(0,((s-a)*p+(v-b)*q)/(p*p+q*q)));if((s-a-t*p)**2+(v-b-t*q)**2<.0529)return true}
 return posts.some(([a,b])=>(s-a)**2+(v-b)**2<.12)
}
// 平面だけの判定。戻り値は床高、壁や展示物なら false、館の外は undefined。
export function plan(s,v){
 if(s<233.4||s>281||v<38.3||v>67.1)return undefined
 for(const [a,b,c,d] of free)if(s>a&&s<b&&v>c&&v<d){
  for(const b of bergs){if(around(s,v,b.s,b.v,b.foot[0]-.12,b.foot[1]-.12))return false}
  if(around(s,v,247.86-2,55.44,1.02,.8)||around(s,v,ring.s,ring.v,ring.r+.06,ring.r+.06))return false
  for(const [a,b,c,d] of boxes)if(s>a-body&&s<b+body&&v>c-body&&v<d+body)return false
  for(const [a,b] of chairs)if((s-a)**2+(v-b)**2<.46)return false
  if((s-264.25)**2+(v-57)**2<.16)return false
  return F
 }
 // 屋根下の二つの広間
 if(s>248.4&&s<=276.2&&v>leftL(s)-.1&&v<rightL(s)+.1&&s<273.15){
  if(v<leftL(s)+.36||v>rightL(s)-.32||s<248.72)return false
  return belt(s,v)?false:F
 }
 if(s>248.4&&s<=267.5&&v>leftC(s)-.1&&v<rightC(s)+.4)return s<254.35||v<leftC(s)+(s<258?.72:.42)||v>rightC(s)-.86?false:F
 if(s<=267.5)return s<248.5||v>53.1?false:v>38.6&&v<53?false:undefined
 // 前庭への取り付き。二つの開口の間の柱だけを塞ぐ。
 if(v<leftL(s)-.2||v>53.35||s>281)return undefined
 if(s<275.9&&v<leftL(s)+.36)return false
 const pier=lerp(s,[267.55,45.5],[273.2,45.1])
 if(s<273.4&&v>rightL(s)-.32&&v<Math.max(pier,s<267.9?47.5:0)+.3)return false
 return belt(s,v)?false:s<276?F*Math.max(0,1-(s-267.5)/6):0
}
export function installHall({meshes,light,mobile}){
 const shellMesh=meshes.find(m=>m.userData.label==='3-56-0'&&m.geometry.index.count>=46929*3)
 let cut=0
 const gate=openings(shellMesh)
 if(shellMesh){
  // 対象の面が測量時と同じ位置にある場合だけ加工する。隣館の面番号には触れない。
  const p=shellMesh.geometry.attributes.position,a=shellMesh.geometry.index.array,q=a[46842*3+1],e=local(p.getX(q),p.getZ(q))
  if(Math.abs(e[0]-267.55)<.1&&Math.abs(e[1]-54.15)<.1){
   const cuts=[]
   for(const r of recess)for(const face of [46842,46843])cuts.push({face,axis:'s',hole:[[r.a,-1],[r.b,-1],[r.d,r.top],[r.c,r.top]]})
   const d=doors.entry;for(const face of [46552,46553])cuts.push({face,axis:'v',hole:[[d[0],-1],[d[1],-1],[d[1],d[2]],[d[0],d[2]]]})
   cut=pierce(shellMesh,[...cuts,...gate.cuts])
   hide(shellMesh,[46531,46532,46533,46534,46653,46654,46494,46499,46649,46652,...gate.faces])
  }
 }
 const k=new Kit()
 bays(k);letters(k);desk(k);river(k);hall(k,mobile);space(k);photo(k)
 const look=surface(light,mobile),mesh=new T.Mesh(k.geometry(),look.material)
 mesh.name='P19 館内';mesh.userData.group=56;mesh.castShadow=mesh.receiveShadow=false
 meshes.push(mesh)
 const hand=tablet(light,mobile);meshes.push(...hand.meshes)
 // 右棟の店
 const food=installFood({open:gate.open&&cut>0,light,mobile});if(food)meshes.push(...food.meshes)
 let closed=false
 return {
  cut,vertices:k.size+(food?.vertices??0),triangles:k.x.length/3+(food?.triangles??0),
  floor(x,z,eye){
   if(x<201||x>268||z<96||z>158)return undefined
   if(Number.isFinite(eye)&&(eye<.4||eye>4.2))return undefined
   const [s,v]=local(x,z),q=plan(s,v);return q===undefined&&food?food.floor(s,v):q
  },
  update(camera,seconds){
   if(closed)return
   const [s,v]=local(camera.position.x,camera.position.z),y=camera.position.y
   hand.update(camera,seconds,s,v,y,mobile)
  },
  dispose(){if(closed)return;closed=true;look.dispose();hand.dispose();food?.dispose()}
 }
}
export {walls,doors,recess,leftL,rightL,leftC,rightC,F}
