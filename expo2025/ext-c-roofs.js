// 区域Cの折板屋根。元は真上から撮った写真を貼った面で、近くではぼやけた縞に見えた。
// 色は元の写真面の中央値のまま（折り目の明暗の平均.93で割った値）。元の写真と空中写真は同じ物なので、2点の資料とは数えない。
// 棟の向き、棟の包みの位置、山の間隔、明るい帯は、元の写真を真上へ直した図と大阪市の2025年の空中写真から読んだ。
// 明るさの帯は、リングの上の360度実写RU-out25・RU-out26（曇り）でも棟と平行に見える。山の高さは写真で読めず、明暗だけで表す（推定）。
// この面の形には頂点の向きが無い（toolNormalは使えない）。画素の面の向きnで上向きを判定する。
import {register,coat,coatable} from './ext-c-one.js'
import {techDeck} from './ext-c-tech-roof.js'
import {feastCut} from './ext-c-feast-roof.js'
// 群:[[棟方向の始点x,z, 終点x,z, 奥行き(m、符号つき), 高さの下限,上限, 山の間隔, 棟の包みの位置(m), 色, 暗い帯[始,終]…]]
export const roofs={
 36:[[-204.10,-179.09,-167.51,-176.17,26.60,7.2,7.8,.50,[12.9],[0.880,0.935,0.985],[[0,1.9],[9.9,16.0],[24.6,26.6]]]],
 35:[[-164.56,-176.72,-92.18,-170.89,43.95,7.2,7.9,.50,[21.7],[0.930,0.965,1.010],[[0,1.3],[19.2,24.9],[29.6,31.8],[39.4,43.95]]]],
 30:[[-238.71,-357.86,-204.28,-335.34,21.81,8.3,9.0,.50,[9.9],[0.944,0.983,0.991],[[5.0,9.35],[10.1,13.15],[16.85,18.65]]],
  // 上の帯は、来場者の写真 2025-08-31 の前と奥の端と、空中写真の断面で合う位置。
  [-223.05,-382.12,-238.14,-359.03,-19.08,5.6,6.2,.50,[9.4],[0.961,0.999,1.003],[[0,1.2],[17.8,19.08]]],
  [-185.56,-294.29,-202.32,-286.70,11.3,9.6,10.2,.60,[10.9],[0.898,0.924,0.937],[]]],
 34:[[-285.96,-273.65,-281.15,-279.62,6.35,3.5,3.95,.60,[],[0.722,0.776,0.805],[]]],
 29:[[-152.81,-373.80,-129.41,-384.71,15.50,6.1,6.6,.50,[8.67],[0.882,0.937,0.953],[[7.6,9.9]]]]
}
const f=v=>(+v).toFixed(4)
export function roofCode(rows){
 return rows.map(([x,z,p,q,deep,lo,hi,pitch,caps,color,bands])=>{
  const l=Math.hypot(p-x,q-z),ex=(p-x)/l,ez=(q-z)/l,s=Math.sign(deep),d=Math.abs(deep)
  return `
      if(mapped&&P.y>${f(lo)}&&P.y<${f(hi)}&&abs(n.y)>.85){
       vec2 foldAt=vec2(dot(P.xz-vec2(${f(x)},${f(z)}),vec2(${f(ex)},${f(ez)})),dot(P.xz-vec2(${f(x)},${f(z)}),vec2(${f(-ez*s)},${f(ex*s)})));
       if(foldAt.x>-.15&&foldAt.x<${f(l+.15)}&&foldAt.y>-.15&&foldAt.y<${f(d+.15)}){
        float foldPx=max(fwidth(foldAt.x),.0004),foldU=fract(foldAt.x/${f(pitch)}),foldNear=1.-smoothstep(.12,.38,foldPx/${f(pitch)});
        // 山の頂、二つの斜面、谷。遠くでは平均の明るさへ戻す。
        float foldFace=foldU<.30?1.04:foldU<.46?.91:foldU<.84?.82:.97;
        base=vec3(${color.map(f)})*mix(.93,foldFace,foldNear)*(.96+.07*texture2D(grain,vec2(foldAt.x*.31,foldAt.y*.043)).r);
        ${bands.map(([a,b])=>`base*=1.-.135*step(${f(a)},foldAt.y)*step(foldAt.y,${f(b)});`).join('')}
        // 板の継ぎ目と、棟の包み
        ${caps.map(c=>`{float foldCap=abs(foldAt.y-${f(c)});base=mix(base,vec3(${color.map(v=>f(v*1.10))}),1.-smoothstep(.30,.30+max(fwidth(foldAt.y),.01),foldCap));base*=1.-.30*(1.-smoothstep(.0,.03+fwidth(foldAt.y),abs(foldCap-.31)));}`).join('')}
        float foldEdge=min(min(foldAt.x,${f(l)}-foldAt.x),min(foldAt.y,${f(d)}-foldAt.y));base=mix(vec3(.700,.735,.755),base,smoothstep(.10,.13,foldEdge));
       }
      }
      // 軒先に見える山形の切り口と、棟の段の立ち上がり。上の面と同じ板なので同じ色にする。壁の塗りが済んだ所には掛けない。
      else if(mapped&&P.y>${f(lo-.1)}&&P.y<${f(hi+.05)}&&dot(abs(base-zoneRaw),vec3(1.))<1e-5){
       vec2 lipAt=vec2(dot(P.xz-vec2(${f(x)},${f(z)}),vec2(${f(ex)},${f(ez)})),dot(P.xz-vec2(${f(x)},${f(z)}),vec2(${f(-ez*s)},${f(ex*s)})));
       if(lipAt.x>-.25&&lipAt.x<${f(l+.25)}&&lipAt.y>-.25&&lipAt.y<${f(d+.25)})base=vec3(${color.map(v=>f(v*.93))})*(.96+.07*sampleGrit.r);
      }`}).join('')
}
// サウジアラビア館の西の2棟（31-2、31-5）。壁の塗りの色は区域DのD01（実写486-1、487-2）と同じ値。西の棟の屋上は ext-c-saudi-west.js、東の棟の屋上は区域DのD14が重なる。
const saudiWest=`
      if(mapped&&P.x>-107.&&P.x<-87.8&&P.z>-280.&&P.z<-263.9){
       float westTone=dot(base,vec3(.3,.5,.2)),westGrain=.95+.10*texture2D(grain,vec2(P.x+P.z,P.y+P.x*.6)*.31).g;
       if(n.y>.7&&P.y>5.4){
        // 屋上: 塗り壁の縁、くぼみの防水、機械の置き場。境は写真の濃淡でなく、棟の縁からの距離と段の高さで決める。
        float westRim=P.y>8.?min(min(dot(P.xz-vec2(-95.20,-265.40),vec2(-0.9037,-0.4281)),dot(P.xz-vec2(-94.30,-267.30),vec2(-0.9276,0.3736))),dot(P.xz-vec2(-97.20,-274.50),vec2(0.6000,0.8000))):min(min(min(dot(P.xz-vec2(-95.30,-274.50),vec2(0.9255,-0.3786)),dot(P.xz-vec2(-92.60,-267.90),vec2(0.3032,-0.9529))),dot(P.xz-vec2(-88.20,-266.50),vec2(-0.9263,0.3768))),dot(P.xz-vec2(-90.60,-272.40),vec2(-0.4803,0.8771))),westIn=P.y>8.?.80:.55;
        bool westPit=P.y>10.15&&P.y<10.42;
        base=westPit?vec3(.350,.378,.398):mix(vec3(.775,.735,.715),vec3(.445,.460,.466),P.y>10.42?0.:smoothstep(westIn-.02,westIn+.02,westRim));
        base*=westGrain;
       }
       else if(abs(n.y)<=.7&&(westTone>.30||P.y<1.)||n.y>.7&&P.y>.12){base=vec3(.775,.735,.715)*westGrain;
        {// 不揃いな多角形の石の目地。割り付けは区域DのD14、線の太さと濃さはD17（ext-d-saudi-stone.js）と同じ。来場者の写真2枚（7月と8月、撮影者が違う）でも同じ大きさ。
         float westYaw=mod(degrees(atan(n.x,-n.z))+360.,180.);if(westYaw<13.5)westYaw+=180.;
         westYaw=radians(westYaw<23.5?19.:westYaw<32.5?29.:westYaw<41.5?35.:westYaw<49.?44.5:westYaw<64.5?58.:westYaw<78.?69.5:westYaw<101.?89.:westYaw<113.5?109.5:westYaw<130.?117.:westYaw<139.?135.:westYaw<162.?153.:westYaw<170.?165.:181.);
         vec2 westQ=vec2(dot(P,vec3(cos(westYaw),0.,sin(westYaw))),P.y)/.66+vec2(17.3,41.7);float westWide=max(min(length(fwidth(westQ)),2.4*length(fwidth(P))),1e-4),westKeep=1.-smoothstep(.22,.75,westWide);
         if(abs(n.y)<=.7&&westKeep>.01){
          vec2 westI=floor(westQ),westF=fract(westQ),westR=vec2(0.),westB=vec2(0.);float westM=9.,westE=1.;
          for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),k=westI+g,h=fract(sin(vec2(dot(k,vec2(41.31,289.17)),dot(k+37.2,vec2(41.31,289.17))))*43758.5453),r=g+.08+.84*h-westF;float d=dot(r,r);if(d<westM){westM=d;westR=r;westB=g;}}
          for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=westB+vec2(float(x),float(y)),k=westI+g,h=fract(sin(vec2(dot(k,vec2(41.31,289.17)),dot(k+37.2,vec2(41.31,289.17))))*43758.5453),r=g+.08+.84*h-westF,d=r-westR;if(dot(d,d)>1e-4)westE=min(westE,dot(.5*(r+westR),normalize(d)));}
          float westTile=fract(sin(dot(westI+westB+5.1,vec2(41.31,289.17)))*43758.5453);
          base*=(.9725+.055*mix(.5,westTile,westKeep))*(1.-.55*(1.-smoothstep(.0085,.0085+westWide*.8,westE))*.024/(.024+westWide)*westKeep);
         }}
       }
      }
      // オーストラリア館の正面の細いすきま、舞台の枠の小口、斜路の手すり。元の画像は黒・淡黄・白のどれかを決めるためだけに読む。
      if(mapped&&P.y>.06&&P.y<16.1){
       vec2 frontAt=P.xz-vec2(-102.9617,-254.7137);float frontU=dot(frontAt,vec2(-.99433921,-.10625134)),frontO=dot(frontAt,vec2(.10625134,-.99433921));
       if(frontU>-.4&&frontU<34.2&&frontO>-14.&&frontO<5.){
        float frontTone=dot(base,vec3(.3,.5,.2)),frontWarm=base.r-base.b;
        base=(frontTone<.30?vec3(.030,.033,.038):frontWarm>.10?vec3(.800,.745,.570):vec3(.735,.755,.780))*(.96+.07*texture2D(grain,vec2(P.x+P.z,P.y)*.43).g);
       }
      }`
// ブルーオーシャン・ドーム（34-1）の北の設備小屋。屋根の青みの灰色と淡い軒は、元の写真と空中写真で一致。
// 壁の写真は、奥の車路や空の映り込みまで貼られていた。壁の色は資料1点、継ぎ目の位置は推定。機器の形は担当Q。
const domeShed=`
      if(mapped&&P.x>-287.9&&P.x<-274.7&&P.z>-280.3&&P.z<-268.7&&P.y>.03&&P.y<3.95){
       vec2 shedW=P.xz-vec2(-285.96,-273.65);float shedU=dot(shedW,vec2(.6274,-.7787)),shedV=dot(shedW,vec2(.7787,.6274));
       // ドームの曲面と、隣の黒い棟の壁には当てない。
       bool shedOn=shedU>-4.3&&shedU<8.8&&shedV>-1.15&&shedV<(shedU<3.68?4.75:shedU<8.05?7.95:4.2)&&!(shedU>7.7&&n.y<.7&&n.y>-.7&&P.y<2.6);
       bool shedRoof=n.y>.7&&P.y>3.5&&shedU>0.&&shedU<7.67&&shedV>0.&&shedV<6.35,shedUnit=P.y<2.5&&shedU<.1;
       if(!shedRoof&&shedOn){
        float shedGrain=.95+.09*texture2D(grain,vec2(shedU+shedV,P.y)*.33).g,shedAt=abs(dot(n.xz,vec2(.6274,-.7787)))>.6?shedV:shedU,shedPx=max(fwidth(shedAt)+fwidth(P.y),.0005);
        float shedGap=(.5-abs(fract(shedAt/.91)-.5))*.91,shedSlat=(.5-abs(fract(P.y/.06)-.5))*.06;
        if(n.y>.7)base=(P.y>3.3?vec3(0.667,0.718,0.741):vec3(.470,.490,.500))*shedGrain;
        else if(n.y<-.7)base=vec3(.400,.415,.425)*shedGrain;
        else if(P.y>3.36)base=vec3(0.667,0.718,0.741)*shedGrain;
        else if(shedUnit)base=vec3(.560,.575,.575)*shedGrain*(1.-.42*(1.-smoothstep(.008,.014,shedSlat))*(1.-smoothstep(.01,.04,shedPx)));
        else base=(P.y>2.95?vec3(.120,.128,.135):vec3(0.541,0.576,0.576))*shedGrain*(1.-.36*clamp((.004+.5*shedPx-shedGap)/shedPx,0.,1.));
       }
      }`
// 休憩所2のまわりの低い平らな屋根（30-4、30-7、30-1、32-0、32-1、34-2）。元は真上から撮ったぼやけた写真。
// 防水の床と立ち上がりの縁に描き直す。色は変えず、元の写真面の中央値のまま。トイレ2棟の明るい屋根は担当W。
const restFlat=`
      if(mapped&&n.y>.85&&P.y>2.4&&P.y<6.95&&P.x>-262.&&P.x<-205.5&&P.z>-321.&&P.z<-278.5&&(P.y<3.25||P.y>6.3)&&!(P.x<-217.5&&P.x>-226.&&P.z<-316.8)){
       bool restRim=abs(P.y-2.64)<.012||abs(P.y-2.81)<.012||abs(P.y-2.99)<.008||P.y>6.8;
       vec3 restTone=restRim?vec3(.520,.558,.578):P.y>2.6&&P.y<2.625?vec3(.522,.569,.588):vec3(.576,.638,.661);
       base=restTone*(.955+.09*texture2D(grain,P.xz*.37).r)*(.985+.03*texture2D(grain,P.xz*.041).g);
      }
      // 飯田グループ館の三角の別棟（30-0）の屋上。白い防水と、立ち上がりの上端と内側。色は元の写真面の中央値のまま。
      if(mapped&&P.x>-171.2&&P.x<-151.&&P.z>-383.2&&P.z<-364.2&&P.y>10.5&&dot(abs(base-zoneRaw),vec3(1.))<1e-5){
       base=(n.y>.85&&P.y<10.7?vec3(.871,.890,.886):n.y>.85?vec3(.925,.930,.930):vec3(.800,.820,.820))*(.965+.07*texture2D(grain,P.xz*.37+P.y*.21).r)*(.985+.03*texture2D(grain,P.xz*.041).g);
      }
      // 屋根の上に残っていた細い面。棟の押さえ、立ち上がりの上端と内側。色は元の写真面の中央値のまま。
      if(mapped&&dot(abs(base-zoneRaw),vec3(1.))<1e-5){
       vec3 edgeTone=vec3(-1.);
       if(P.x>-251.&&P.x<-204.&&P.z>-382.5&&P.z<-316.8&&(P.y>8.56||P.y>5.86&&P.y<6.1))edgeTone=vec3(.952,.981,.986);
       else if(P.x>-211.6&&P.x<-177.&&P.z>-324.2&&P.z<-283.&&P.y>9.02&&P.y<10.4&&(P.x<-191.||P.z>-306.))edgeTone=n.y>.85?vec3(.945,.951,.937):vec3(.869,.875,.862);
       else if(P.x>-262.&&P.x<-205.5&&P.z>-321.&&P.z<-278.5&&n.y<.85&&(P.y>2.62&&P.y<3.2||P.y>6.42&&P.y<6.9))edgeTone=vec3(.520,.558,.578)*.94;
       if(edgeTone.x>0.)base=edgeTone*(.965+.07*texture2D(grain,P.xz*.37+P.y*.21).r);
      }`
for(const g in roofs)register('folds'+g,roofCode(roofs[g]))
register('saudiWest',saudiWest);register('restFlat',restFlat);register('techDeck',techDeck);register('domeShed',domeShed)
export function foldedRoofs(key,meshes){
 const rows=roofs[key]||[],west=+key===31,rest=['30','32','34'].includes(String(key));if(!rows.length&&!west&&!rest)return
 for(const root of meshes)root.traverse(m=>{
  const mat=m.material,label=m.userData.label||''
  if(!/^[23]-/.test(label)||m.userData.group!==+key||mat?.uniforms?.kind?.value!==0||!coatable(mat))return
  if(+key===30)feastCut(m)
  if(mat.userData.roofC)return
  mat.userData.roofC=true
  coat(mat,...(west?['saudiWest']:[...(rows.length?['folds'+key]:[]),...(rest?['restFlat']:[]),...(+key===29?['techDeck']:+key===34?['domeShed']:[])]))
 })
}

// オーストラリア館のカフェの屋根。空の映り込みごとぼやけた写真だった（1画素約18cm）。
// 色は元の画像の中央値のまま、写真の読み先を中央値と同じ色の1点に集めて無地にする。板の割り付けは来場者の写真で測り直してから足す。
const CAFE=[.80816,.672495]
export function cafeRoof(groups){
 let n=0
 for(const m of groups||[])m?.traverse?.(o=>{
  const g=o.geometry,p=g?.attributes?.position,uv=g?.attributes?.uv
  if(o.userData?.label!=='signs'||!p?.array||!uv?.array||o.userData.cafeRoof)return
  o.userData.cafeRoof=true
  let k=0
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)+104.72,y=p.getY(i),z=p.getZ(i)+263.94
   if(y<2.64||y>2.70||Math.abs(x)>7||Math.abs(z)>9)continue
   const u=uv.getX(i),v=uv.getY(i)
   if(u<.8060||u>.8330||v<.6695||v>.6762)continue
   uv.setXY(i,CAFE[0],CAFE[1]);k++
  }
  if(k)uv.needsUpdate=true
  n+=k
 })
 return n
}
