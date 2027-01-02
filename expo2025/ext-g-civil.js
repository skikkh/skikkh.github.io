// 「文明の森」と休憩所の大テント。エンパワーリングゾーン P33、バーレーン館の北隣の人工芝。以前は低木の植え床で、展示もテントもなかった。
// 高さ: 会場の点群（棟5.85m、軒3.6m、丸太3.3〜4.05m。いずれも最も高い点）。
// 位置: 大阪市の2025年の空中写真（1画素約0.4m）。形と高さ: 協会の360度実写 26-1、27-1〜3、28-2〜4、29-0・3・4。
// 本数133、樹種（約6500年前のチェコのオークの埋もれ木）、最大で高さ約4m・直径約1m、鉄板の台: wood.jp と会期中の現地写真。
// 丸太の位置は、前半の72本が空中写真の暗い点、残りは暗い範囲への推定。1本ごとの高さ、節、枝ぶりは写真の印象に合わせた近似。
// 案内板は色の帯だけを描き、本文は文字の担当Lの一覧に従って入れる（読めない行を模様で埋めない）。QRコード、三角コーンは置いていない。
import {clearPosts} from './ext-g-antenna.js'
import * as T from './lib/three.module.min.js'
import {pen2d} from './ext-l-ink.js'
import {workbench} from './facility-kit.js'
import {firstPrint} from './panel-print.js'
const at=[116.8,138.2,127.2,141.2,127.2,142.5,111.2,147.2,127.5,146.8,120.5,136.8,126.8,164.5,112.8,144.8,127.5,150.2,127.5,151.5,116.8,141.5,127.5,144.8,106.8,151.2,126.8,154.2,108.2,152.2,126.2,144.2,119.5,138.2,124.8,147.5,123.2,140.2,126.8,157.5,109.2,153.2,125.5,162.5,125.2,164.2,124.8,155.5,121.5,138.8,125.5,157.5,117.8,153.5,115.5,144.5,123.5,161.5,122.5,142.2,116.5,157.8,120.8,140.2,122.2,146.8,124.5,149.8,120.8,161.2,115.2,157.2,119.5,160.2,123.5,143.2,110.8,153.8,120.2,141.5,116.8,144.8,121.2,159.8,119.8,150.2,119.8,144.8,110.8,152.5,112.2,153.5,123.8,152.8,112.8,155.8,111.8,154.8,122.2,144.2,115.5,155.8,119.2,143.5,119.5,153.5,122.2,156.8,118.5,158.2,119.2,147.8,123.8,141.5,123.8,144.5,116.2,146.8,114.8,149.5,123.5,146.2,118.2,156.2,122.2,153.5,120.5,146.2,116.8,148.2,119.8,151.5,113.5,154.2,113.5,150.8,121.5,150.2,127.4,165.8,127.4,161.5,127.4,155.5,114.2,146.2,111.8,148.8,116.2,152.5,118.2,136.8,115.2,142.5,110.8,150.5,123.2,148.5,116.2,139.8,125.8,152.5,120.8,148.5,117.8,150.5,124.2,158.8,118.5,140.8,114.2,152.5,120.5,158.2,125.2,160.5,125.5,145.8,120.8,155.5,118.2,146.2,127.2,159.5,126.2,148.8,123.2,138.2,125.2,140.2,123.8,157.2,123.8,163.2,122.8,155.2,125.5,142.5,123.2,150.8,116.2,154.2,122.5,158.5,121.8,151.8,127.8,163.2,115.8,150.8,114.8,147.8,120.8,143.2,125.8,150.8,112.2,151.8,119.8,156.8,118.2,142.5,122.2,162.2,125.2,153.8,122.8,160.2,118.5,149.2,114.2,143.8,118.5,152.2,115.2,140.8,118.8,154.8,124.5,151.5,109.5,151.8,112.8,146.2,114.2,156.2,118.2,144.5,113.2,149.2,116.8,155.5,126.2,156.2,112.2,150.2,114.8,154.5,120.8,152.8,123.8,154.2,126.2,147.2,127.2,152.8]
// 会場の点群から樹木として読まれていた幹のうち、丸太の位置と重なる高さ。
const tall=[[122.72,139.9,4.05],[120.02,140.12,4.05],[127.13,142.47,3.9],[118.93,142.82,3.6],[125.84,143.88,3.6],[118.24,144.03,3.9],[119.84,144.12,3.6],[121.74,144.11,4.05],[126.05,145.78,3.9],[126.96,146.68,3.6],[121.96,147.11,4.05],[114.56,146.55,3.9],[127.18,150.28,3.45],[127.49,151.67,3.75],[127.11,155.78,3.3],[126.62,156.68,3.3],[124.53,157.99,3.75],[123.25,161.3,3.45]]
const lawn=[[100.3,120.2],[102.5,120.8],[108,122.9],[112.6,126.1],[117.4,130.2],[122.6,134.9],[127.6,139.6],[128.4,141.2],[128.4,166.3],[127.9,166.6],[91.5,141.5]]
const sides=lawn.map(([x,z],i)=>{const [u,v]=lawn[(i+1)%lawn.length],l=Math.hypot(u-x,v-z),a=(z-v)/l,b=(u-x)/l;return [a,b,a*x+b*z]})
const onLawn=(x,z)=>sides.every(([a,b,k])=>a*x+b*z>=k)
const rand=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647
// 芝に立つ若木。1〜3本目の植えますは bahrain-visit.js の lawn、残る2本はここで描く。丸太をここへ重ねない。
// 展示台の中心と、題字の台の中心。向きは北東の芝の縁と平行。28-3・28-4 の足元の位置から測った。
const booth=[120.85,135.31],title=[124.6,137.9],along=.745
const pits=[[109.86,148.39],[113.28,147.3],[113.81,143.95],[117.5,139.4],[117.75,143.2]]
// 点群から植えられていた木のうち、芝の上でこの若木でないもの（丸太、テントの柱と棟、展示台）は立てない。
export const civilTree=(x,z)=>x>91&&x<129&&z>120&&z<167&&onLawn(x,z)&&!pits.some(([u,w])=>Math.hypot(x-u,z-w)<.95)
// 園路から近く見える21本。協会の360度実写の足元の位置から測り（地点28は(127.5,134.6)、地点29は(131.8,151.9)、縦の画角78.8度）、輪郭も写真ごとに作り分ける。
// x, z, 根元の半径, 高さ, 太さの変わり方（根元から先まで等間隔）, 先の裂け, 荒れ, 枝と角 [向きx, 向きz, 付け根の高さ, 張り出し, 立ち上がり, 根元の半径, 先の半径], 折れ残った板 [向き, 半分の幅, 高さ]
const heroes=[
 [127.4,152.62,.385,3.8,[1.06,1,.98,1,1.03,1.05],.04,.8,[]], // 29-0の左端、29-4の柱状の1本
 [127.35,151.03,.43,2.90,[1.12,1.0,1.02,1.14,1.06,.98],.14,1.3,[[-.15,.95,1.66,.32,.02,.20,.10],[.5,-.8,.55,.10,-.25,.16,.12]],[[-1.30,1.02,.56],[1.75,.86,.40],[.22,.15,.66]]], // 左へ短い角。先は太い2本と間の細い1本に裂ける
 [123.7,147.8,.44,3.95,[1.08,1.04,1,.86,.62,.50],.11,1.3,[]], // 先細りの1本
 [127.42,148.42,.42,2.2,[1.0,1.12,1.18,1.08,1.0,.95],.16,1.6,[[.55,-.72,1.95,.36,1.35,.12,.055],[.62,-.76,1.05,.30,.45,.17,.08]],[[1.9,.55,.42],[.6,.20,.50],[-1.6,.45,.25],[3.3,.5,.38]]], /// 右上へ長く反る枝
 [124.3,142.8,.26,3.45,[1.05,1,.98,.97,.95],.05,.8,[]],
 [126.95,143.5,.42,4.1,[1.04,1,.98,1,1.0],.07,.75,[]],
 [126.95,140.95,.43,3.12,[1.0,.98,1.05,1.16,1.36,1.22],.20,1.35,[[.69,.72,2.72,.34,.03,.24,.10]]], // 28-3の手前。頭が左へ張り出す
 [125.1,143.0,.36,3.36,[1.04,1,1,1,1],.05,.8,[]],
 [125.35,140.85,.27,3.2,[1.1,1,.97,.95,.92],.06,.8,[]],
 [121.4,141.3,.44,2.5,[1.05,1,.96,1.0,1.06],.10,1.2,[[-.69,-.72,2.2,.85,2.95,.22,.085,1],[.69,.72,2.1,.78,2.75,.19,.055,1],[.62,.78,2.9,.52,1.75,.12,.05,1]]], // 28-3の題字の後ろの二股。右の腕が長く、左は先が2本に分かれる。高さ約5m
 [127.0,165.4,.44,2.85,[1.0,.92,.98,1.15,1.4],.16,1.3,[[.375,.927,2.45,.75,.12,.27,.12]]], // 斧の形
 [126.8,163.2,.40,3.85,[1.15,1.05,1.0,.95,.82,.70],.22,1.5,[[.36,.93,2.1,.42,.40,.17,.08],[-.37,-.92,3.1,.14,.32,.18,.11]]],
 [125.0,163.75,.33,2.55,[1.05,1,1,1.02],.10,.9,[]],
 [126.2,160.1,.31,2.8,[1.05,1,.97,.95],.12,.9,[]],
 [126.9,156.6,.60,3.0,[1.0,.96,1.05,1.25,1.48,1.62],.15,1.5,[[.375,.927,2.45,.62,.42,.34,.16],[-.375,-.927,2.4,.24,.62,.28,.12],[.9,.2,1.3,.12,.1,.24,.16]]], // 頭が大きく開いた1本
 [127.4,158.2,.17,2.4,[1.1,1,.95,.9],.12,.9,[]],
 [125.1,155.5,.42,3.75,[1.05,1,.98,.94,.86,.74],.30,1.3,[]],
 [124.05,154.2,.29,3.45,[1.06,1,.98,.93,.84],.24,1.1,[]],
 [121.75,151.2,.40,3.35,[1.05,1,1,.98,.96],.08,.9,[]],
 [122.65,148.45,.42,3.1,[1.05,1,.98,1,1],.06,.85,[]],
 [119.0,139.0,.39,4.1,[1.05,1,1.02,.97],.08,.9,[]]]
export const civilLogs=(()=>{
 const r=rand(6500),out=heroes.map(([x,z,rad,h,prof,tear,rough,limbs,crown],i)=>({x,z,r:rad,h,prof,tear,rough,limbs,crown,hero:true,seed:7919*(i+3),turn:0,kind:(i*.37+.11)%1})),spots=[]
 for(let i=0;i<at.length;i+=2)spots.push([at[i],at[i+1]])
 // 写真で測った1本ごとに、いちばん近い推定の位置を外す。本数は133のまま。
 for(const q of out.slice()){let k=0;for(let i=1;i<spots.length;i++)if(Math.hypot(spots[i][0]-q.x,spots[i][1]-q.z)<Math.hypot(spots[k][0]-q.x,spots[k][1]-q.z))k=i;spots.splice(k,1)}
 for(const [px,pz] of spots){
  const s=r(),big=r()<.2,rad=big?.36+.12*r():.20+.15*r(),kind=r(),g=r();let x=px,z=pz
  for(let turn=0;turn<6;turn++){
   for(const [u,w] of pits){const d=Math.hypot(x-u,z-w);if(d<1.75){const k=1.75/(d||1);x=u+(x-u)*k;z=w+(z-w)*k}}
   // 題字と展示台の範囲は空ける。
   {const k=(x-booth[0])*.678-(z-booth[1])*.735,w=(x-booth[0])*.735+(z-booth[1])*.678;if(k>-1.85&&w>-1.9&&w<6.6){x-=(k+1.86)*.678;z+=(k+1.86)*.735}}
   // 題字の後ろの綱より手前には立てない。
   {const u=(x-title[0])*.735+(z-title[1])*.678,w=(z-title[1])*.735-(x-title[0])*.678;if(u>-2.6&&u<1.9&&w<4.75){x-=(4.8-w)*.678;z+=(4.8-w)*.735}}
   for(const q of out){const d=Math.hypot(x-q.x,z-q.z);if(d<1.08){x=q.x+(x-q.x)*1.08/(d||1);z=q.z+(z-q.z)*1.08/(d||1)}}
  }
  const seen=tall.find(([u,w])=>Math.hypot(x-u,z-w)<.75),h=seen?seen[2]:big?2.6+1.0*r():1.8+1.6*s
  // 平らに切られた柱、裂けて細る木、節と角の残る木の3つに分ける。
  const type=kind<.45?0:kind<.80?1:2,limbs=[]
  if(type===2)for(let e=0;e<1+(g>.55);e++){const t=r()*6.283;limbs.push([Math.cos(t),Math.sin(t),h*(.28+.40*r()),.10+.16*r(),.04+.22*r(),rad*.42,rad*.26])}
  out.push({x,z,r:rad,h,seed:1+Math.floor(r()*2e6),turn:r()*6.283,kind,limbs,
   prof:type===0?[1.05,1,.98,.97,.97]:type===1?[1.08,1,.98,.92+.06*g,.72+.2*g]:[1.12,1,1.02,1.08+.12*g,1.0],tear:[.05,.28,.18][type],rough:[.8,1.1,1.4][type]})
 }
 return out
})()
// テント。中心、向き、一辺15.3m。棟は北東の辺と平行。
const tent=[105.6,137.35],turn=42.6*Math.PI/180,half=7.65,tc=Math.cos(turn),ts=Math.sin(turn)
const T2=(u,v)=>[tent[0]+u*tc-v*ts,tent[1]+u*ts+v*tc]
// 案内板の位置。空中写真の灰色の台。
const boards=[[104.8,124.4],[107.1,123.7],[106.9,126.1],[108.9,125.2],[108.8,127.7],[111.3,126.8],[113.9,129.1],[113.8,132],[116.4,131.3],[116,133.9],[118.6,133.2]]
const square=(x,z,h)=>[[x-h,z-h],[x+h,z-h],[x+h,z+h],[x-h,z+h],[x-h,z-h]]
// 金の支柱と赤い綱。1本ずつ、28-3・29-0・29-4の足元の位置から測った。
const ropes=[
 [[120.34,137.81],[120.4,139.65],[121.5,140.5],[123.1,141.1],[125.2,139.75],[126.15,140.2],[127.5,139.93],[127.8,141.42],[127.93,142.6],[128,144.2],[128,145.76],[128.05,147.1],[127.95,148.5],[127.82,150.08],[127.86,151.65],[127.9,153.14],[127.8,154.71],[127.85,156.18],[127.46,157.85],[126.65,159.35],[126.66,160.63],[127.27,162.15],[127.62,163.8],[127.77,165.47]]]
export const civilBlocks=[
 ...civilLogs.map(l=>({points:square(l.x,l.z,l.r*.85),h:l.h})),
 ...boards.map(([x,z])=>({points:square(x,z,.55),h:1.9})),
 ...[-half,half].flatMap(v=>[-half,-2.55,2.55,half].map(u=>({points:square(...T2(u,v),.14),h:3}))),
 {points:[T2(-half,-half),T2(-2.55,-half)],h:.95},{points:[T2(2.55,-half),T2(half,-half)],h:.95},
 {points:[T2(half,-half),T2(half,half)],h:.95},
 ...ropes.map(points=>({points,h:.9})),
 {points:square(...booth,1.1),h:2.3},{points:[[126.0,138.9],[123.2,136.95]],h:1.1}]
// 展示の芝の中の測量値は、盛り土の立体を作る前に平らな床へ戻す（後からだと土の山が芝の上に残る）。
export function civilFloor(cells){
 for(const t of cells.values()){
  if(t.shadowOnly||t.x>129||t.x+8<91||t.z>167||t.z+8<120)continue
  let any=false
  for(let i=0;i<1600;i++)if(onLawn(t.x+i%40/5,t.z+Math.floor(i/40)/5)){any=true;if(t.data[4*i])(t.interior??=new Uint8Array(1600))[i]=2;t.data[4*i+2]=0;if(t.grass)t.grass[i]=0}
  if(!any)continue
  const limit=t.bankLimit
  t.bankLimit=rows=>{
   if(limit)rows=limit(rows)
   const keep=[]
   for(let i=0;i<rows.length;i+=9)if(!onLawn(rows[i],rows[i+2]))for(let j=0;j<9;j++)keep.push(rows[i+j])
   return keep.length===rows.length?rows:new Float32Array(keep)
  }
 }
}
export function civilTurf(plaza){
 const tag='float lambert=sat(dot(n,sun));',source=plaza.fragmentShader
 if(source.includes('float civilEdge=')||!source.includes(tag)||!source.includes('vec2 soilWidth='))return
 const f=v=>v.toFixed(5)
 plaza.fragmentShader=source.replace(tag,`
    if(P.x>91.&&P.x<129.&&P.z>120.&&P.z<167.&&abs(P.y)<.03){
      float civilWidth=clamp(.54*length(soilWidth),.018,.21);
      float civilEdge=smoothstep(-civilWidth,civilWidth,${sides.map(([a,b,k])=>`dot(P.xz,vec2(${f(a)},${f(b)}))-(${f(k)})`).reduce((a,b)=>`min(${a},${b})`)});
      float civilPile=textureLod(grass,P.xz*.69,clamp(log2(max(.5,dist*.33)),0.,5.)).g-.379;
      base=mix(base,vec3(.343,.400,.203)*(1.+.52*civilPile+.15*(sampleGrit.r-.466)),civilEdge);
      vitrified*=1.-civilEdge;
    }
    `+tag)
 plaza.needsUpdate=true
}
// 乱数の順番を保つため、行は消さずに印だけを付ける。
export function clearCivil(trees){clearPosts(trees);for(const row of trees)if(civilTree(row[0],row[1]))row.hallFork=true}
const hash=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)}
// 角度は1周でつながる、なめらかな乱れ。
const wave=(a,t,fa,ft,k)=>{
 const x=((a/6.2831853)%1+1)%1*fa,y=t*ft,i=Math.floor(x),j=Math.floor(y),u=(x-i)**2*(3-2*(x-i)),v=(y-j)**2*(3-2*(y-j)),A=i%fa,B=(i+1)%fa
 return (hash(A,j,k)*(1-u)+hash(B,j,k)*u)*(1-v)+(hash(A,j+1,k)*(1-u)+hash(B,j+1,k)*u)*v}
// 1本ごとの木肌の描き方。離れた木とつながらないよう、U.xには木ごとの番号×10mを足してある。
const charBark=`
float logHash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float logNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(logHash(i),logHash(i+vec2(1.,0.)),f.x),mix(logHash(i+vec2(0.,1.)),logHash(i+vec2(1.,1.)),f.x),f.y);}
// 戻り値: 高さ、割れの深さ、焦げて四角く割れた所、欠片ごとの濃淡
vec4 charSkin(vec2 q,float fineOn){
  float x=q.x+.045*(logNoise(vec2(q.x*4.,q.y*1.3))-.5)+.012*(logNoise(vec2(q.x*13.,q.y*5.))-.5);
  // 太さの違う繊維を重ね、短く途切れさせる
  float strand=smoothstep(.20,.80,logNoise(vec2(x*24.,q.y*1.5)))*.46+smoothstep(.22,.78,logNoise(vec2(x*53.+3.,q.y*3.4)))*.32+smoothstep(.25,.75,logNoise(vec2(x*31.+7.,q.y*9.)))*.22;
  float thread=mix(.5,smoothstep(.2,.8,logNoise(vec2(x*128.,q.y*8.))),fineOn);
  // 割れの幅をそろえる（ゆるい所で黒い斑にならないよう、傾きで割る）
  vec2 crackAt=vec2(x*7.5+3.,q.y*.62),nickAt=vec2(x*19.+9.,q.y*1.9);
  float c0=logNoise(crackAt),c1=logNoise(crackAt+vec2(.08,0.)),d0=logNoise(nickAt),d1=logNoise(nickAt+vec2(.08,0.));
  float fissure=abs(c0-.5)/max(.35,abs(c1-c0)*12.5),nick=abs(d0-.5)/max(.35,abs(d1-d0)*12.5);
  float split=(1.-smoothstep(.012,.050,fissure))*smoothstep(.40,.56,logNoise(vec2(q.x*2.3+5.,q.y*.75)));
  split=max(split,.7*(1.-smoothstep(.02,.09,nick))*smoothstep(.50,.66,logNoise(vec2(q.x*4.1+8.,q.y*1.4))));
  // 炭のように、縦長の四角いかけらへ割れた肌
  float zone=.85*smoothstep(.62,.76,logNoise(vec2(q.x*1.55+2.,q.y*.62+4.)));
  float column=x*29.+1.5*logNoise(vec2(x*13.,q.y*11.))+.5*logNoise(q*47.),c=floor(column);
  float row=q.y*(9.+13.*logHash(vec2(c,3.)))+7.*logHash(vec2(c,1.))+.9*logNoise(vec2(x*37.,q.y*19.)),w=floor(row);
  vec2 g=abs(vec2(fract(column),fract(row))-.5);
  float gap=max(smoothstep(.36,.49,g.x),smoothstep(.40,.49,g.y))*mix(.5,1.,fineOn),chip=logHash(vec2(c,w)+.5);
  float height=mix(.78*strand+.26*thread,.34+.24*chip+.16*strand-.30*gap,zone)-.95*split;
  return vec4(height,max(split,gap*zone*.7),zone,chip);
}
`
// 木ごとの形: 鋸で平らに切られた柱が大半で、ひび割れ、こぶ、抜けた節、枝の跡が1本ずつ違う。折れて尖った先は一部だけ。
function timber(scene,light,ground,mobile){
 // 形のデータを軽くするため、東西に並べた順で6万5千頂点ごとの束に分ける（番号は2バイト、色と面の向きは1バイト）。画面の外の束は描かない。
 let P=[],U=[],C=[],J=[],seam=[]
 const sheaves=[],bundle=()=>{if(P.length)sheaves.push([P,U,C,J,seam]);P=[];U=[];C=[];J=[];seam=[]}
 const ring=(o,n,rows)=>{for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=o+j*(n+1)+i;J.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}
 for(const [index,l] of [...civilLogs.entries()].sort((a,b)=>a[1].x-b[1].x)){
  if(P.length>3*42000)bundle()
  const n=l.hero?(mobile?28:56):mobile?14:26,m=l.hero?(mobile?14:38):mobile?7:16
  const r=rand(l.seed),k=l.seed%997,y0=ground(l.x,l.z)+.03,lean=l.hero?[(r()-.5)*.08,(r()-.5)*.08]:[(r()-.5)*.17,(r()-.5)*.17],oval=.84+.16*r(),base=P.length/3,g=l.rough,own=(index%29)*10
  const flat=l.tear<.13,tilt=flat?[(r()-.5)*.22,(r()-.5)*.22]:[0,0],bow=[(r()-.5)*.10,(r()-.5)*.10]
  // 黒から灰褐色まで。日に焼けて灰色に抜けた木が数本に1本まじる。
  const pale=r(),tone=(pale>.84?1.18:pale>.60?1.04:.80+.20*r()),brown=r()
  const col=[.330*tone*(1+.09*brown),.312*tone,.300*tone*(1-.05*brown)]
  const prof=t=>{const x=t*(l.prof.length-1),i=Math.min(l.prof.length-2,Math.floor(x)),f=x-i,u=f*f*(3-2*f);return l.prof[i]*(1-u)+l.prof[i+1]*u}
  const step=v=>{const x=Math.min(1,Math.max(0,(v-.34)/.30));return x*x*(3-2*x)}
  // 先に残った板状の部分 [向き, 半分の幅, 高さm]。幅いっぱいに立ち、上は不ぞろいに折れている。
  const shard=a=>{let v=0;for(const [ca,cw,ch] of l.crown){const d=Math.abs(Math.atan2(Math.sin(a-ca),Math.cos(a-ca))),e=Math.min(1,Math.max(0,(cw+.06-d)/.13));v=Math.max(v,e*e*(3-2*e)*ch*(.88+.24*wave(a,0,23,1,k+13)))}return v}
  const top=a=>l.crown?l.h+shard(a)+.10*(wave(a,0,17,1,k+3)-.5):flat?l.h+l.r*(tilt[0]*Math.cos(a)+tilt[1]*Math.sin(a))+.015*(wave(a,0,17,1,k+3)-.5):l.h*(1-.46*l.tear*(1.05*step(.25+.75*wave(a,0,4,1,k+1))+.42*step(wave(a,0,9,1,k+2))+.26*wave(a,0,25,1,k+3)))
  // こぶ [向き, 高さの割合, 出, 幅m, 中の穴]
  const knots=Array.from({length:l.hero?6:3},()=>[r()*6.283,.10+.80*r(),.10+.24*r()*r()*g,.09+.13*r(),r()<.45?1.5:.35])
  // 縦に長く裂けた溝を1〜3本。上の口まで届くものと途中で閉じるものがある。
  const rifts=Array.from({length:1+Math.floor(r()*3)},()=>[r()*6.283,r()<.6?1:.3+.5*r(),.30+.6*r(),.10+.16*r(),.05+.05*r()])
  const flare=.03+.13*r()*g
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const a=i%n/n*6.2831853,t=j/m,h=top(a)*t,twist=a+t*.22*(l.kind-.5)
   let q=prof(t)*(1+g*(.13*(wave(twist,t,3,1.3,k+4)-.5)+.075*(wave(twist,t,8,2.2,k+5)-.5)+.045*(wave(twist,t,21,3.2,k+6)-.5)))
   q+=flare*Math.exp(-t*l.h*3.4)*(.4+1.2*wave(a,0,5,1,k+8))
   for(const [ka,kt,kl,depth,wide] of rifts){
    const da=Math.sin((twist-ka-.12*Math.sin(t*7+ka))/2)*2,dt=Math.max(0,Math.abs(t-kt)-kl*.5)*l.h/.35
    q-=depth*g*Math.exp(-Math.pow(da/(wide*1.4),2)-dt*dt)
   }
   for(const [ka,kt,kh,kw,hole] of knots){const da=Math.sin((a-ka)/2)*2*l.r/kw,dt=(t-kt)*l.h/(kw*1.25),d=da*da+dt*dt;q+=kh*(Math.exp(-d)-hole*Math.exp(-d*6.5))}
   if(!flat)q*=1-.42*l.tear*Math.pow(t,7)*(.6+.8*wave(a,0,7,1,k+11))
   const R=l.r*q,c=Math.cos(a+l.turn),s=Math.sin(a+l.turn),b=4*t*(1-t)
   P.push(l.x+R*c+(lean[0]*t*.5+bow[0]*b)*l.h*.5,y0+h,l.z+R*oval*s+(lean[1]*t*.5+bow[1]*b)*l.h*.5);U.push(own+i/n*6.2831853*l.r,h);C.push(...col)
  }
  ring(base,n,m);for(let j=0;j<=m;j++)seam.push(base+j*(n+1),base+j*(n+1)+n)
  // 木口。平らな切り口は年輪、折れた口は落ちくぼんだ黒い中身。
  {
   const o=base+m*(n+1),z=P.length/3,rows=flat?1:3;let x=0,y=0,w=0;for(let i=0;i<n;i++){x+=P[3*(o+i)]/n;y+=P[3*(o+i)+1]/n;w+=P[3*(o+i)+2]/n}
   const deep=flat?0:l.crown?.35:l.h*l.tear*.55+.05
   for(let e=0;e<=rows;e++)for(let i=0;i<=n;i++){
    const q=3*(o+i),f=1-.999*e/rows,u=P[q]-x,v=P[q+2]-w
    P.push(x+u*f,flat?y+(P[q+1]-y)*f:P[q+1]*(1-e/rows)+(y-deep)*(e/rows)-(e===1?deep*.5:0),w+v*f);U.push(own+u*f,-50+v*f);C.push(...col.map(v=>v*(flat?1:.55)))
   }
   ring(z,n,rows)
  }
  // 残った枝と角。8番目が1なら、まっすぐ立ち上がる腕。
  for(const [e,[dx,dz,h0,out,up,R0,R1,arm]] of l.limbs.entries()){
   const N=l.hero?(mobile?8:18):8,M=l.hero?(mobile?6:16):5,o=P.length/3,t0=Math.min(1,h0/l.h),s0=l.r*prof(t0)*(arm?.12:.45),d=Math.hypot(dx,dz)||1,X=dx/d,Z=dz/d,K=k+31*(e+1)
   const path=t=>[s0+(l.r*prof(t0)*(arm?.35:.5)+out)*Math.pow(t,arm?.86:.62)+(arm?.05*Math.sin(t*9+K):0),h0-R0*(arm?1.6:.3)+(up+R0*(arm?1.6:.3))*Math.pow(t,arm?1.06:1.25)]
   for(let j=0;j<=M;j++){
    const t=j/M,[u,v]=path(t),[u1,v1]=path(Math.min(1,t+.08)),[u2,v2]=path(Math.max(0,t-.08)),L=Math.hypot(u1-u2,v1-v2)||1,tu=(u1-u2)/L,tv=(v1-v2)/L
    for(let i=0;i<=N;i++){
     const b=i%N/N*6.2831853,R=(R0+(R1-R0)*t)*(1+(arm?.7:g)*(.30*(wave(b,t,4,3.4,K)-.5)+.18*(wave(b,t,9,6,K+1)-.5))),w=R*Math.cos(b),q=R*Math.sin(b),end=j===M?(.12+2.2*R1)*(wave(b,0,5,1,K+2)-.35):0
     const U0=u-q*tv+end*tu,V0=v+q*tu+end*tv
     P.push(l.x+X*U0-Z*w+lean[0]*t0*l.h*.25,y0+V0,l.z+Z*U0+X*w+lean[1]*t0*l.h*.25);U.push(own+4+e+i/N*6.2831853*R0,h0+t*(out+up));C.push(...col)
    }
   }
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){const q=o+j*(N+1)+i;J.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}
   {const q=o+M*(N+1),z=P.length/3;let x=0,y=0,w=0;for(let i=0;i<N;i++){x+=P[3*(q+i)]/N;y+=P[3*(q+i)+1]/N;w+=P[3*(q+i)+2]/N}
    for(let i=0;i<N;i++){P.push(P[3*(q+i)],P[3*(q+i)+1],P[3*(q+i)+2]);U.push(own+.1*Math.cos(i),-50+.1*Math.sin(i));C.push(...col.map(v=>v*.7))}P.push(x,y-.02,w);U.push(own,-50);C.push(...col.map(v=>v*.6));for(let i=0;i<N;i++)J.push(z+i,z+(i+1)%N,z+N)}
  }
 }
 const mat=light.material(5,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('void main(){',charBark+'void main(){').replace('base*=.89+tile*.237;',`
    vec3 ink=base;gloss=.025;
    vec2 seen=max(abs(dFdx(U)),abs(dFdy(U)));float step1=max(max(seen.x,seen.y),1e-5);
    if(U.y>-20.){
      float coarse=1.-smoothstep(.010,.034,step1),fineOn=1.-smoothstep(.0022,.0075,step1),e=max(.0022,step1*.8);
      vec4 skin=charSkin(U,fineOn);
      vec3 side=normalize(vec3(n.z,.0001,-n.x));
      float across=charSkin(U+vec2(e,0.),fineOn).x-skin.x,along=charSkin(U+vec2(0.,e*2.),fineOn).x-skin.x;
      // 溝の傾き（深さ約9mm）を光に反映する。
      n=normalize(n+(side*across/e+vec3(0.,-1.,0.)*along/(e*2.))*.0085*coarse*(1.-.4*smoothstep(6.,20.,dist)));
      float ridge=skin.x-.46;
      // 離れても残る、幅10cm前後の縦の筋と濃淡
      float vein=logNoise(vec2(U.x*13.+2.*logNoise(vec2(U.x*3.,U.y*.9)),U.y*.55+3.)),band=logNoise(vec2(U.x*5.3+4.,U.y*.38+9.)),veinX=logNoise(vec2((U.x+.02)*13.+2.*logNoise(vec2((U.x+.02)*3.,U.y*.9)),U.y*.55+3.));
      n=normalize(n+side*(veinX-vein)*.55);
      base=ink*max(.22,1.+coarse*(2.1*ridge+.12*(skin.w-.5)*skin.z))*(.68+.36*vein+.24*band);
      base*=1.-.80*skin.y*mix(.35,1.,coarse);
      // 雨と日で灰色に抜けた筋、焦げ茶と赤茶の地が出た所
      float silver=smoothstep(.52,.80,logNoise(vec2(U.x*3.1+1.,U.y*.8+7.))),rust=smoothstep(.60,.84,logNoise(vec2(U.x*4.3+6.,U.y*1.1+2.)));
      base=mix(base,ink*vec3(1.36,1.34,1.31)*max(.25,1.+2.4*ridge),silver*.24*(1.-skin.y));
      base=mix(base,vec3(.330,.240,.190)*max(.25,1.+2.*ridge),rust*.42*(1.-skin.y));
      base+=vec3(.20,.085,.03)*skin.z*step(.955,skin.w)*(1.-skin.y)*fineOn;
      base*=(.93+.12*smoothstep(0.,.5,U.y))*mix(1.,.66,skin.z);
    }else{
      // 木口: 年輪と、芯から外へ走る割れ
      vec2 q=vec2(U.x-10.*floor((U.x+5.)/10.),U.y+50.);float R=length(q),A=atan(q.y,q.x),near=1.-smoothstep(.003,.012,step1);
      float rings=.5+.5*sin((R+.012*logNoise(q*9.+U.x))*390.),ray=abs(logNoise(vec2(A*3.2+20.+floor(U.x*.1+.5)*3.,R*3.))-.5);
      float check=(1.-smoothstep(.01,.05,ray))*smoothstep(.02,.07,R);
      base=ink*(1.42+.30*(logNoise(q*14.)-.5)+.20*(rings-.5)*near)*vec3(1.03,1.,.97);
      base*=1.-.72*check;
    }`)
 bundle()
 const X=117,Z=150,group=new T.Group();group.name='文明の森の丸太'
 for(const [P,U,C,J,seam] of sheaves){
  for(let i=0;i<P.length;i+=3){P[i]-=X;P[i+2]-=Z}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(C.map(v=>Math.round(Math.min(1,v)*255)),3,true))
  g.setIndex(new T.Uint16BufferAttribute(J,1));g.computeVertexNormals()
  // 1周の合わせ目に筋が出ないよう、両端の面の向きをそろえる。
  const v=g.attributes.normal.array;for(let i=0;i<seam.length;i+=2){const a=3*seam[i],b=3*seam[i+1],x=v[a]+v[b],y=v[a+1]+v[b+1],z=v[a+2]+v[b+2],l=Math.hypot(x,y,z)||1;v[a]=v[b]=x/l;v[a+1]=v[b+1]=y/l;v[a+2]=v[b+2]=z/l}
  g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(v,q=>Math.round(q*127)),3,true))
  const mesh=new T.Mesh(g,mat);mesh.name='文明の森の丸太';mesh.position.set(X,0,Z);group.add(mesh)
 }
 scene.add(group)
 return group
}
function panels(){
 // 左半分: 案内板4種。右半分: 題字、台の文字、休憩所の札、展示台の札。
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024
 const c=pen2d(canvas,{alpha:false}),r=rand(33),jp='"Hiragino Mincho ProN","Yu Mincho",serif',sans='"Hiragino Sans","Noto Sans JP",sans-serif'
 c.fillStyle='#0d0e0f';c.fillRect(0,0,2048,1024)
 for(let k=0;k<4;k++){
  const x=k*256
  c.save();c.beginPath();c.rect(x,0,256,512);c.clip()
  c.fillStyle='#eceeed';c.fillRect(x,0,256,512)
  if(k%2){
   // 左から下へ回る青い波、右上の黄、隅の淡い緑（27-3）
   c.fillStyle='#cfe3a4';c.beginPath();c.moveTo(x,60);c.bezierCurveTo(x+26,80,x+22,110,x,140);c.fill();c.beginPath();c.moveTo(x+90,512);c.bezierCurveTo(x+150,490,x+210,500,x+256,478);c.lineTo(x+256,512);c.fill()
   c.fillStyle='#1f87d8';c.beginPath();c.moveTo(x,118);c.bezierCurveTo(x+34,150,x+34,190,x+18,230);c.bezierCurveTo(x+2,290,x+4,360,x+20,420);c.bezierCurveTo(x+34,470,x+60,496,x+96,512);c.lineTo(x,512);c.fill()
   c.fillStyle='#e9c447';c.beginPath();c.moveTo(x+256,70);c.bezierCurveTo(x+236,110,x+240,150,x+248,190);c.bezierCurveTo(x+254,240,x+240,300,x+256,350);c.fill();c.beginPath();c.moveTo(x+130,0);c.bezierCurveTo(x+160,16,x+200,14,x+224,0);c.fill()
  }else{c.fillStyle='#c8403c';c.beginPath();c.arc(x+246,508,42,0,7);c.fill();c.beginPath();c.arc(x+240,-14,34,0,7);c.fill()}
  // 見出し、本文、写真は文字の担当Lの描き方で入れる。読めない行を模様で埋めない。
  c.restore()
 }
 // 休憩所の札
 c.fillStyle='#f1f3f3';c.fillRect(0,512,256,512)
 c.fillStyle='#6db392';c.beginPath();c.roundRect(48,556,160,66,33);c.fill()
 c.fillStyle='#fff';c.font='bold 46px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('P33',128,590)
 c.fillStyle='#24282b';c.font='600 44px '+sans;['休','憩','所'].forEach((s,i)=>c.fillText(s,150,676+i*50))
 c.save();c.translate(98,660);c.rotate(Math.PI/2);c.font='24px Arial';c.textAlign='left';c.fillText('Rest area',0,0);c.restore()
 // 木の印
 const tree=(x,y,s)=>{c.strokeStyle='#eceeee';c.lineWidth=s*.07;c.beginPath();c.moveTo(x,y+s*.5);c.lineTo(x,y-s*.45);for(let i=0;i<4;i++)for(const d of [-1,1]){const b=y+s*(.30-i*.2);c.moveTo(x,b);c.lineTo(x+d*s*(.46-i*.05),b-s*.30)}c.stroke()}
 // 台の正面 1000×250
 c.fillStyle='#eceeee';c.textAlign='left';c.font='500 74px "Avenir Next",Avenir,"Helvetica Neue",Arial';c.fillText('FOREST OF CIVILIZATION',1096,72,690)
 c.font='600 50px '+sans;c.fillText('ひとつの森に宿る 6,500 年の歴史',1154,150,580);tree(1910,108,132)
 // 題字（切り抜き文字を黒地の上に描き、地は透明）
 c.fillStyle='#0d0e0f';c.fillRect(1024,256,1024,256)
 c.fillStyle='#fbfcfc';c.font='800 232px '+jp;c.textAlign='center';c.lineJoin='round';c.strokeStyle='#fbfcfc';c.lineWidth=7;c.strokeText('文明の森',1536,388,990);c.fillText('文明の森',1536,388,990)
 // 上の横札、展示台
 c.font='600 60px Arial';c.fillText('EXPO 2025',1280,580,400)
 // 展示台の上の帯
 c.fillStyle='#f1f2f3';c.fillRect(1024,640,1024,100);c.fillStyle='#4a4e52';c.font='600 66px '+jp;c.fillText('文明の森',1240,692);c.fillStyle='#8b9095';c.font='500 34px Arial';c.fillText('FOREST OF CIVILIZATION',1590,694,400)
 // 腰の面。左に「EXPO 2025」の文字、中央に埋もれ木の棚か黒い画面、右に木の印。公式の印は写し取れないため描かない。
 for(const [x,shelf] of [[1024,true],[1536,false]]){
  c.fillStyle='#141618';c.fillRect(x,748,512,240);c.fillStyle='#eceeee';c.font='bold 21px Arial';c.fillText('EXPO',x+66,842);c.fillText('2025',x+66,866)
  const u=shelf?138:128,w=shelf?226:240
  c.fillStyle=shelf?'#d8dcdf':'#060708';c.fillRect(x+u,764,w,shelf?150:140);c.strokeStyle='#6b6f73';c.lineWidth=2;c.strokeRect(x+u,764,w,shelf?150:140)
  if(shelf){
   c.fillStyle='#b9bec2';c.fillRect(x+u,836,w,5);c.fillStyle='#f0f2f3';c.fillRect(x+u,764,w,7);c.fillStyle='#2b241f'
   c.beginPath();c.moveTo(x+u+24,812);c.bezierCurveTo(x+u+70,786,x+u+110,826,x+u+150,800);c.lineTo(x+u+206,790);c.lineTo(x+u+198,822);c.bezierCurveTo(x+u+150,834,x+u+80,822,x+u+30,832);c.fill()
   c.beginPath();c.moveTo(x+u+20,900);c.lineTo(x+u+46,862);c.lineTo(x+u+104,852);c.lineTo(x+u+92,888);c.lineTo(x+u+58,908);c.fill()
   c.beginPath();c.moveTo(x+u+128,880);c.lineTo(x+u+164,862);c.lineTo(x+u+206,872);c.lineTo(x+u+196,896);c.lineTo(x+u+150,906);c.fill()
  }
  tree(x+448,834,62);c.fillStyle='#eceeee';c.font='bold 20px Arial';c.fillText('FOREST',x+448,892);c.font='bold 9px Arial';c.fillText('OF CIVILIZATION',x+448,906)
 }
 return canvas
}
export function civilForest(scene,light,ground,mobile){
 const X=113,Z=143,kit=workbench(scene,light,'文明の森と休憩所のテント',X,Z,30,ground),r=rand(912)
 const white=0xf0f0ee,al=0xd3d5d5,wood=0x8a5a3a,lattice=0xa9784d,gold=0xa98d62,red=0xb2204c,black=0x141516,grey=0x73777c
 const V=(u,h,v)=>{const [x,z]=T2(u,v);return [x,h,z]}
 const quad=(a,b,c,d,k,m)=>kit.surface([a,b,c,d],[0,1,2,0,2,3],k,m)
 // 丸太の鉄板の台（1.2m角、向きはまちまち）
 for(const l of civilLogs){const a=l.turn;kit.box(l.x,ground(l.x,l.z)+.012,l.z,1.2,.02,1.2,a,l.kind<.40?0x55555c:l.kind<.62?0x47424a:l.kind<.82?0x5c4438:0x65656b,'普通')}
 for(const [x,z] of pits.slice(3)){
  kit.box(x,.035,z,.96,.05,.96,.7,0x57402c,'石')
  for(const s of [-1,1]){const c=Math.cos(.7),n=Math.sin(.7);kit.box(x-s*.5*n,.06,z+s*.5*c,1.08,.10,.07,.7,0xc9b48f);kit.box(x+s*.5*c,.06,z+s*.5*n,.07,.10,1.08,.7,0xc9b48f)}
 }
 // 人工芝と舗装の間の、黒く細い見切り
 for(let i=0;i<8;i++)kit.strip(lawn[i],lawn[i+1],.002,.022,.035,0x1c1d1e)
 // テントの柱、梁、筋かい、膜
 const eave=3.5,ridge=5.7,bays=[-half,-2.55,2.55,half]
 for(const u of bays){
  for(const v of [-half,half]){const [x,z]=T2(u,v);kit.box(x,eave/2,z,.22,eave,.22,turn,white);for(const e of [-1,1])kit.box(x+e*.114*tc,eave/2,z+e*.114*ts,.012,eave-.1,.07,turn,0xc4c7c8);kit.box(x,.03,z,.42,.05,.42,turn,0x9a9c9c)}
  for(const s of [-1,1])kit.pipe(V(u,eave,s*half),V(u,ridge-.10,0),.095,0x8d8f90,'普通',4)
  kit.pipe(V(u,eave-.02,-half),V(u,eave-.02,half),.022,al,'普通',4)
 }
 for(const v of [-half,-half/2,0,half/2,half])kit.pipe(V(-half,eave+(ridge-eave)*(1-Math.abs(v)/half)-.07,v),V(half,eave+(ridge-eave)*(1-Math.abs(v)/half)-.07,v),.04,al,'普通',5)
 for(const s of [-1,1])for(const e of [-1,1]){
  kit.pipe(V(e*2.7,eave-.15,s*half),V(e*7.5,1.0,s*half),.026,al,'普通',5);kit.pipe(V(e*7.5,eave-.15,s*half),V(e*2.7,1.0,s*half),.026,al,'普通',5)
 }
 for(let b=0;b<3;b++){
  const n=6,lift=(u,v)=>eave+(ridge-eave)*(1-v)-.09*Math.sin(Math.PI*v)*Math.sin(Math.PI*u)
  for(const s of [-1,1])for(const under of [0,1]){
   const Q=[],F=[],u0=bays[b]-(b?0:.12),u1=bays[b+1]+(b<2?0:.12)
   for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){Q.push(V(u0+(u1-u0)*i/n,lift(i/n,j/n)-under*.015,s*(half+.12)*j/n));if(i<n&&j<n){const k=i*(n+1)+j,f=[k,k+1,k+n+2,k,k+n+2,k+n+1];if((s>0)===!under)f.reverse();F.push(...f)}}
   kit.surface(Q,F,under?0xd9d9d6:white)
  }
 }
 for(const s of [-1,1]){
  const v=s*(half+.13);kit.strip(T2(-half-.12,v),T2(half+.12,v),eave-.36,eave+.02,.02,white)
  // 妻の三角
  const u=s*(half+.12);for(const d of [0,1]){const f=[V(u,eave,-half),V(u,eave,half),V(u,ridge,0)];kit.surface(f,(s>0)===!d?[0,2,1]:[0,1,2],white)}
  kit.strip(T2(u,-half),T2(u,half),eave-.30,eave+.02,.02,white)
 }
 // 軒先に張った電球の列（27-2・27-3）
 for(const v of [-half-.05,half+.05]){
  let l=null
  for(let i=0;i<=32;i++){const t=i/32,u=-half+2*half*t,h=eave-.42-.05*Math.sin(Math.PI*((t*6)%1)),q=V(u,h,v);if(l)kit.pipe(l,q,.007,0xd8dadb,'普通',4);if(i%2)kit.pipe([q[0],h-.055,q[2]],[q[0],h,q[2]],.022,0xf4f3ea,'普通',6);l=q}
  for(let i=0;i<=6;i++){const u=-half+2*half*i/6;kit.pipe(V(u,eave-.42,v),V(u,eave-.2,v*.985),.009,0xb9bcbd,'普通',4)}
 }
 // 木の格子の腰壁。空きは北東の中央の間と、北西の中央。
 const fence=(a,b)=>{
  const [p,q]=[T2(...a),T2(...b)],l=Math.hypot(q[0]-p[0],q[1]-p[1]),g=Math.atan2(q[1]-p[1],q[0]-p[0]),m=(t,h)=>[p[0]+(q[0]-p[0])*t/l,h,p[1]+(q[1]-p[1])*t/l]
  kit.strip(p,q,.88,.98,.13,wood);kit.strip(p,q,.05,.12,.06,lattice)
  const step=.17
  for(const s of [-1,1])for(let t=-.78;t<l;t+=step){
   let a0=t,a1=t+.78,h0=.11,h1=.89;if(a0<0){h0+=-a0;a0=0}if(a1>l){h1-=a1-l;a1=l}if(a1-a0<.05)continue
   const [e,f]=s>0?[h0,h1]:[1-h0,1-h1]
   kit.pipe(m(a0,e),m(a1,f),.019,s>0?lattice:0x9c6d45,'普通',4)
  }
  for(let t=0;t<=l+.01;t+=l/3){const [x,,z]=m(Math.min(t,l),0);kit.box(x,.5,z,.09,.98,.09,g,wood)}
 }
 fence([-half+.2,-half],[-2.7,-half]);fence([2.7,-half],[half-.2,-half]);fence([half,-half+.2],[half,half-.2]);fence([-half,-half+.2],[-half,-2.8]);fence([-half,2.8],[-half,half-.2])
 // 入口の脇の、白い札と排水の立ち上がり管
 {const [x,z]=T2(2.95,-half-.09);kit.box(x,.83,z,.40,.22,.02,turn,0xf1f3f3);kit.pipe([...T2(3.02,-half-.16)].flatMap((q,i)=>i?[q]:[q,.0]),[...T2(3.02,-half-.16)].flatMap((q,i)=>i?[q]:[q,.42]),.055,0xeceeee,'普通',10)}
 // 腰掛け付きの木の卓
 const table=(x,z,a,l=1.8)=>{
  const c=Math.cos(a),s=Math.sin(a),q=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
  for(const v of [-.27,-.09,.09,.27]){const [X1,Z1]=q(0,v);kit.box(X1,.71,Z1,l,.04,.165,a,wood)}
  for(const v of [-.72,-.58,.58,.72]){const [X1,Z1]=q(0,v);kit.box(X1,.43,Z1,l,.04,.13,a,0x7c4e33)}
  for(const u of [-l*.36,l*.36]){
   const A=q(u,-.76),B=q(u,.76);kit.strip(A,B,.35,.41,.045,0x6d432c)
   for(const e of [-1,1]){const [i,j]=q(u,e*.22),[k,m]=q(u,e*.56);kit.pipe([i,.69,j],[k,.0,m],.035,0x6d432c,'普通',4)}
  }
 }
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){if(!i&&(j===1||j===2))continue;const [x,z]=T2(-5.6+i*2.8,-4.8+j*3.2);table(x,z,turn)}
 for(const [x,z,a] of [[99.7,125.4,-.93],[100.8,126.8,-.80],[97.6,132.8,-.80]])table(x,z,a,2.2)
 // 入口の白い支柱と鎖
 const chain=(P,h,sag,color,post,base,foot,rr=.012)=>{for(const [i,[x,z]] of P.entries()){
  kit.pipe([x,0,z],[x,h,z],post,color,'普通',7);kit.pipe([x,.0,z],[x,.045,z],foot,base,'普通',12)
  if(i){const [u,w]=P[i-1];let l=[u,h-.06,w];for(let k=1;k<=7;k++){const t=k/7,m=[u+(x-u)*t,h-.06-4*sag*t*(1-t),w+(z-w)*t];kit.pipe(l,m,rr,color===white?white:red,'普通',4);l=m}}
 }}
 chain([-2.2,0,2.2].map(u=>T2(u,-half-.35)),.86,.20,white,.028,black,.15)
 for(const line of ropes){chain(line,.92,.21,gold,.024,gold,.165,.019);for(const [x,z] of line){for(const [h,q] of [[.900,.019],[.915,.031],[.932,.036],[.949,.031],[.964,.018]])kit.pipe([x,h,z],[x,h+.017,z],q,gold,'普通',10);kit.pipe([x,.03,z],[x,.075,z],.075,gold,'普通',12)}}
 // 案内台（白い斜めの板）
 for(const [x,z] of [[121.95,140.25],[127.9,141.05],[127.85,146.4],[127.94,147.9],[127.56,153.94],[127.68,155.4],[127.77,163.76]]){
  kit.pipe([x,0,z],[x,.98,z],.02,al,'普通',6);kit.box(x,.02,z,.3,.03,.3,.7,black)
  const a=x>125?0:-.7,c=Math.cos(a),s=Math.sin(a),q=(d,w,h)=>[x+d*c-w*s,h,z+d*s+w*c]
  const f=[q(-.13,-.21,1.10),q(-.13,.21,1.10),q(.13,.21,.97),q(.13,-.21,.97)];quad(f[0],f[1],f[2],f[3],0xf1f3f4);quad(f[3],f[2],f[1],f[0],0x8b8f92)
 }
 // 案内板: 灰色の重しの台と、灰色の枠
 const print=[],pu=[],pi=[]
 const face=(x,z,a,w,y0,y1,d,[s0,t0,s1,t1])=>{const c=Math.cos(a),s=Math.sin(a),o=print.length/3;for(const [e,h] of [[-1,y0],[1,y0],[1,y1],[-1,y1]]){print.push(x+e*w/2*c-d*s-X,h,z+e*w/2*s+d*c-Z);pu.push((e<0?s1:s0)/2048,1-(h===y0?t1:t0)/1024)}pi.push(o,o+2,o+1,o,o+3,o+2)}
 const both=(x,z,a,w,y0,y1,d,b)=>{face(x,z,a,w,y0,y1,d,b);face(x,z,a+Math.PI,w,y0,y1,d,b)}
 for(const [i,[x,z]] of boards.entries()){
  const a=.62+Math.PI/2+(r()-.5)*.12,c=Math.cos(a),s=Math.sin(a) // 板は通りの流れに正対する（27-2・27-3）
  kit.box(x,.135,z,1.10,.27,1.42,a,grey,'普通')
  // 枠の脚は重しの両脇へボルトで留まり、床まで下りる
  for(const e of [-1,1]){kit.box(x+e*.575*c,1.03,z+e*.575*s,.045,2.0,.075,a,0x9b9fa1);kit.box(x+e*.552*c,1.27,z+e*.552*s,.012,1.5,.05,a,0x6f7375);for(const h of [.09,.19])kit.pipe([x+e*.60*c,h,z+e*.60*s],[x+e*.61*c,h,z+e*.61*s],.014,0xd9dbdb,'普通',6)}
  kit.box(x,2.01,z,1.19,.045,.075,a,0x9b9fa1);kit.box(x,.49,z,1.13,.035,.05,a,0x9b9fa1);kit.box(x,1.25,z,1.09,1.50,.03,a,0xe6e8e8)
  both(x,z,a,1.085,.51,1.985,-.018,[i%4*256,0,i%4*256+256,512])
 }
 // 休憩所の札、題字、展示台
 {const [x,z]=T2(half-.6,-half-.75);kit.box(x,.95,z,.56,1.9,.16,turn,0xeef0f0);both(x,z,turn,.55,.02,1.9,-.083,[0,512,256,1024])}
 {
  // 幅3.05m、高さ0.64mの黒い台。上の前寄りに白い切り抜き文字、左に写真の札3枚、後ろの左半分に「EXPO 2025」の黒い枠。
  const [x,z]=title,a=along-.03,c=Math.cos(a),s=Math.sin(a),q=(u,d)=>[x+u*c-d*s,z+u*s+d*c]
  kit.box(x,.325,z,3.05,.63,.56,a,black);kit.box(x,.012,z,3.11,.024,.62,a,0x242628);both(x,z,a,3.03,.02,.635,-.283,[1024,6,2048,220])
  // 枠は台の後ろ。写真の左は、文字を読む向きの左（+u）。
  for(const u of [1.46,.62]){const [i,j]=q(u,.36);kit.box(i,1.15,j,.05,2.30,.05,a,black)}
  {const [i,j]=q(1.04,.36);kit.box(i,2.22,j,.84,.16,.05,a,black);face(i,j,a,.62,2.17,2.27,-.028,[1024,540,1536,620])}
  for(const [k,u] of [1.27,1.01,.75].entries()){const [i,j]=q(u,-.10),[m,n]=q(u,-.17);kit.box(i,.69,j,.03,.10,.03,a,black);kit.box(m,.715,n,.20,.12,.012,a,0xe9ebec);kit.box(...[q(u,-.178)].flatMap(([e,f])=>[e,.722,f]),.15,.07,.006,a,[0x6d5a45,0x59646a,0x7a6b58][k])}
 }
 {
  // 展示台。黒い腰の上に白い布の幕。布は上の帯から垂れ、裾がゆるく波打つ。
  const [x,z]=booth,a=along,w=1.1;kit.box(x,.52,z,2.2,1.04,2.2,a,black);kit.box(x,1.07,z,2.26,.03,2.26,a,0x2a2c2e)
  kit.box(x,2.37,z,2.27,.24,2.27,a,0xf1f2f3);kit.box(x,2.50,z,2.20,.03,2.20,a,0xe4e6e8)
  for(let k=0;k<4;k++){
   const b=a+k*Math.PI/2,c=Math.cos(b),s=Math.sin(b),Q=[],F=[],n=26,m=6
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=(i/n*2-1)*(w+.035),t=j/m,edge=Math.pow(Math.abs(i/n*2-1),6),fold=.030*Math.sin(i*.86+k*2.1)*(.35+t)+.022*Math.sin(i*2.13+k+t*1.7)*t,d=-(w+.035+Math.max((1-edge)*(.012+fold),t>.8?.008:-1))
    Q.push([x+u*c-d*s,2.27-t*(1.25+.035*Math.sin(i*.55+k)*(j===m?1:t)),z+u*s+d*c])
    if(i<n&&j<m){const q=j*(n+1)+i;F.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}
   }
   kit.surface(Q,F,0xeef0f3);kit.surface(Q,F.slice().reverse(),0xd9dbde)
   face(x,z,b,2.24,2.26,2.48,-1.142,[1024,640,2048,740]);face(x,z,b,2.18,.02,1.03,-1.104,k===0?[1536,748,2048,988]:[1024,748,1536,988])
   for(const u of [-1.09,1.09])kit.box(x+u*c+1.1*s,.52,z+u*s-1.1*c,.03,1.02,.03,b,0x54432b)
  }
 }
 // 切り抜き文字は、黒い地を捨てて白い字だけを残す。
 const plain=print.length/3
 {const a=along-.03,c=Math.cos(a),s=Math.sin(a),x=title[0]-.44*c,z=title[1]-.44*s
  for(let k=0;k<4;k++){face(x,z,a,1.98,.63,1.155,-.20+k*.012,[1034,262,2038,506])}
  face(x,z,a+Math.PI,1.98,.63,1.155,.163,[2038,262,1034,506])}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(print,3));g.setAttribute('uv',new T.Float32BufferAttribute(pu,2));g.setIndex(pi);g.computeVertexNormals()
 g.userData.plain=plain
 const tex=new T.CanvasTexture(null);tex.anisotropy=8
 const mat=light.material(0,tex,[1,1,1])
 mat.fragmentShader=mat.fragmentShader.replace('if(mapped)base=texture2D(tex,U).rgb;','if(mapped)base=texture2D(tex,U).rgb;\n  if(U.x>.5&&U.y<.752&&U.y>.501&&base.r<.42)discard;')
 firstPrint(mat,tex,panels)
 const sign=new T.Mesh(g,mat);sign.name='文明の森の案内板と題字'
 const done=kit.end();done.group.add(sign)
 const logs=timber(scene,light,ground,mobile)
 return {update(p){const d=Math.hypot(p.x-X,p.z-Z,p.y);done.group.visible=d<(mobile?90:170);logs.visible=d<(mobile?170:330)}}
}
