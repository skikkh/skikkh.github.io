// 会場の南東、倉庫と熱源設備の並び（区画64のX560以東）。ぼやけた写真を貼った屋根と壁を、実物の素材へ置き換える。
// 屋根と並びは大阪市の2025年の空中写真 51357371、壁は協会の360度実写 807-1・807-2・808-2（リングの上、夕方）で確かめた。
// 奥の2棟（64-6、64-16）の壁は、昼に撮った元の壁の写真で手前の黒い棟と同じ色（中央の値がどちらも 54,72,87）なので黒。夕方の807・808だけで緑と見たのは誤りだった。
// 北東の白い並び（64-18）と熱源設備の壁は、元の壁の写真の平均の色。
import {repaint,seam} from './ext-j-hall.js'
import {utilityParts} from './utility-parts.js'

const black=[.2,.2,.206],slate=[.414,.431,.438],pale=[.70,.71,.715],white=[.74,.745,.745],metal=[.50,.535,.55],curtain=[.515,.54,.545],soffit=[.23,.232,.24],post=[.42,.425,.43]
const mid=(q,k)=>(q[0][k]+q[1][k]+q[2][k])/3
const span=(q,k)=>Math.max(q[0][k],q[1][k],q[2][k])-Math.min(q[0][k],q[1][k],q[2][k])
// 棟の範囲。空中写真の角と、3Dの棟の外形は1m以内で合う。
const boxes={
 main:[598,706,396,503],green1:[697,778,505,581],green2:[685,733,556,602],tubes:[704,742,465,504],
 tent:[571,603,473,502.5],
}
const inside=(b,x,z)=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]
// 白い蛇腹のテントと、その南西の白い上屋。倉庫の外形の四角と重なるので、向きに沿った線で先に分ける。
// 熱源設備の南西の棟の「箱」（高さ5m未満、四隅は fake）は、空中写真では屋根の無い駐車枠。枠の線が屋根の絵に写っていた誤りなので外す。
const fake=[[604.9,509.1],[607.9,505.4],[626.5,520.2],[623.3,524.1]]
const near=(poly,x,z,pad)=>poly.every(([a,b],i)=>{const [c,d]=poly[(i+1)%poly.length],l=Math.hypot(c-a,d-b);return ((c-a)*(z-b)-(d-b)*(x-a))/l>-pad})
const folds=[[603.9,492],[611.9,482.2],[620.9,489.6],[613.1,499.4]],panelTent=[[594.8,502],[603.4,491.6],[612.7,499.4],[603.4,511]]
// 緑の筒を包む六角の仮の外殻。中の筒と骨組みは surveyed-utilities.js にあるので、写真を貼った殻だけを外す。
const hull=q=>q.every(p=>Math.abs(Math.hypot(p[0]-638.542,p[2]-538.211)-1.907)<.02)
// 64-6と64-16は範囲が重なるので、2棟の間の道路（向きは約50度）で分ける。
const place=(x,z)=>{
 if(near(folds,x,z,.4))return 'folds'
 if(near(panelTent,x,z,.4))return 'tent'
 if(z>470&&z-470>(x-628.5)*.8+2&&x<672)return x<603.5&&z<502.5?'tent':'plant'
 for(const k of ['tubes','main','tent'])if(inside(boxes[k],x,z))return k==='main'&&x>703&&z>466?'tubes':k
 if(inside(boxes.green1,x,z)||inside(boxes.green2,x,z))return 'green'
 return 'plant'
}
// 折り目のある金属の壁（.2m）、膜のテントの骨の筋（5m）、設備の箱の板の継ぎ目（.9m）。間隔はどれも写真で読めず推定。
const lines=(pitch,width,depth)=>`
    if(abs(n.y)<.5){
      float along=U.x,px=max(fwidth(along),.0005);
      float at=abs(fract(along/${pitch})-.5)*2.,seen=1.-smoothstep(.25,.8,px/${pitch});
      base*=1.-seen*${depth}*(1.-smoothstep(${width},${width}+.18,at));
      base*=.96+.08*texture2D(grain,vec2(along,P.y)*.023).g;
      // 地面ぎわの汚れ
      base*=.86+.14*smoothstep(0.,.55,P.y);
    }`
export const ribs=lines('.2','.2','.17'),bays=lines('5.','.02','.10'),panels=lines('.9','.03','.16')

// 壁の窓、扉、開口、ダクト、機械。元の壁に貼ってあった写真を正面の図へ戻して（1m=16画素）位置と大きさを読み、立体に起こした。
// 各行は [外から見た左端のx, z, 右向きのx, z, '種類 左からの距離 下端の高さ 幅 高さ (出 または 枚数);…']。止めてあった車は入れない。
const walls=[
 [611.85,386.65,-0.7761,-0.6306,'duct 78.2 0 1.7 7.4 .9;duct 84.8 0 1.1 7.2 .7;duct 66.4 4.2 17.6 1.3 .9;duct 83 0 1 4.3 .8;duct 87.7 0 .7 4 .5;pipe 1.6 0 .35 8.3 .2;pipe 56.9 1.9 .3 6.1 .15;unit 54.8 .5 4 1.3 .7;unit 68.5 0 1.1 1.6 .8;unit 69.8 0 1 1.6 .8;unit 76.3 0 1.4 1.4 .8;base 0 0 90.4 .75 .04'],
 [599.17,430.11,0.7761,0.6306,'win 3.6 1.5 8.8 1.6 11;win 19.4 1.5 5.3 1.5 9;pipe 29.2 0 .12 4.6 .12;base 0 0 30 .5 .04'],
 [518.63,358.07,0.7761,0.6306,'open 55.1 0 7.2 5.4;open 64.3 0 6.9 5.4;open 73.4 0 7 5.4;open 81.8 0 5.6 5.4;pipe 54.2 0 .12 7.9 .12;pipe 72.3 0 .12 7.9 .12;pipe 38 0 .12 7.9 .12;base 0 0 55 .9 .04;base 62.4 0 1.8 .9 .04;base 71.3 0 2 .9 .04;base 80.5 0 1.2 .9 .04;base 87.5 0 2.9 .9 .04'],
 [526.98,317.62,-0.7761,-0.6306,'unit 26.9 0 1 1.5 .8;unit 28.2 0 1 1.5 .8;unit 34.3 0 1 1.5 .8;unit 35.6 0 1 1.5 .8;unit 36.7 0 .8 2.7 .6;unit 42 0 1 1.7 .8;unit 43.2 0 1 1.7 .8;unit 44.4 0 1 1.7 .8;unit 52.3 0 1 1.8 .8;unit 53.5 0 1 1.8 .8;unit 54.8 0 1 1.8 .8;base 0 0 81.4 .7 .04'],
 [776.69,549.50,-0.7761,-0.6306,'small 19.55 5 .55 .8;small 21.65 5 .55 .8;small 24.4 5 .55 .8;small 46.6 5 .55 .8;small 51 5 .55 .8;small 53.5 5 .55 .8;small 56 5 .55 .8;small 60 5 .55 .8;small 62.5 5 .55 .8;small 65 5 .55 .8;ladder .8 .8 .6 6;unit 6.8 0 3.4 1.5 1.2;lamp 8.8 2.6 .1 .7;lamp 17.7 2.6 .1 .7;lamp 23.8 2.6 .1 .7;lamp 47.5 2.6 .1 .7;lamp 53.4 2.6 .1 .7;lamp 58.7 2.6 .1 .7;lamp 64.8 2.6 .1 .7;base 0 0 68.6 .5 .04'],
 [705.07,457.31,-0.7761,-0.6306,'unit 19 0 5.3 1.3 .8;unit 24.7 0 .8 1.6 .6;pipe 18.2 0 .12 5 .12;pipe 27.2 0 .12 5 .12;pipe 36 0 .12 5 .12;pipe 45 0 .12 5 .12;pipe 54 0 .12 5 .12;pipe 62.6 0 .12 5 .12;vent 22.3 3.7 .5 .5;vent 29.1 3.7 .5 .5;vent 33.6 3.7 .5 .5;vent 40.3 3.7 .5 .5;vent 49.3 3.7 .5 .5;vent 56.2 3.7 .5 .5;vent 60.6 3.7 .5 .5;vent 67.1 3.7 .5 .5;vent 71 3.7 .5 .5;base 0 0 72.6 .6 .04'],
 [698.22,537.13,0.7761,0.6306,'open 12.5 0 6 4.1;open 32.4 0 6 4.1;shut 53.5 0 2.7 3.1;pipe 7.76 0 .1 5.4 .1;pipe 20.4 0 .12 5.4 .12;pipe 30.4 0 .12 5.4 .12;pipe 50.3 0 .12 5.4 .12;unit 52 0 1.3 1.1 .7;base 0 0 12.4 .5 .04;base 18.6 0 13.7 .5 .04;base 38.5 0 14.9 .5 .04;base 56.3 0 12.4 .5 .04'],
 [463.84,266.31,-0.6306,0.7761,'small 17.3 7.4 .5 .8;small 30.4 6.9 .3 .8;small 32.1 6.9 .3 .8;small 33.7 6.9 .3 .8;small 35.3 6.9 .3 .8;base 0 0 36.7 .5 .04'],
 [503.87,346.06,0.6306,-0.7761,'win 21.6 6.5 7.5 .8 9;win 10.5 2.9 3.4 .5 4;duct 20.4 4.2 .7 3.8 .5;duct 20.4 4.2 3.2 .6 .5;duct 22.9 0 .7 4.2 .5;door 6.1 0 1.2 2.1;ladder 7.9 1 .7 7;unit 9.40 0 .95 .95 .7;unit 10.55 0 .95 .95 .7;unit 11.70 0 .95 .95 .7;unit 12.85 0 .95 .95 .7;unit 14.00 0 .95 .95 .7;unit 14 0 .7 3.8 .5;small 14.7 6.6 .4 .9;small 17.3 6.6 .4 .9;small 18.9 6.6 .4 .9;small 32.1 6.8 .5 .9;base 0 0 36.6 .6 .04'],
 [541.71,329.66,-0.6306,0.7761,'win 23.7 6.2 9.1 1.3 10;win 20 2 13.8 1.6 12;stair 8.6 0 6.7 4.2;unit 0.30 0 1 2 .8;pipe 0.80 2 .1 1.6 .1;unit 1.48 0 1 2 .8;pipe 1.98 2 .1 1.6 .1;unit 2.66 0 1 2 .8;pipe 3.16 2 .1 1.6 .1;unit 3.84 0 1 2 .8;pipe 4.34 2 .1 1.6 .1;unit 5.02 0 1 2 .8;pipe 5.52 2 .1 1.6 .1;unit 6.20 0 1 2 .8;pipe 6.70 2 .1 1.6 .1;door 34.9 0 .6 1.8;base 0 0 8 .6 .04;base 19 0 15.8 .9 .04'],
 [440.73,294.76,0.7761,0.6306,'door 18.1 0 .9 2.5;base 0 0 81.4 .9 .04;pipe 22 0 .12 7.9 .12;pipe 59.7 0 .12 7.9 .12'],
 [588.76,415.06,0.6306,-0.7761,'door 6.7 0 1.7 3.1;small 1.4 2.7 .4 1.1;small 4.3 2.7 .4 1.1;small 6 2.7 .4 1.1;small 8.7 2.7 .4 1.1;ladder 2.3 2.4 .7 5.4;base 0 0 11.3 .6 .04;base 20.6 0 16 .6 .04'],
 [668.86,501.89,0.6306,-0.7761,'unit 32.2 0 5.2 1.7 .9;unit 31 0 .7 1.7 .5;pipe 32.3 1.7 .1 3.1 .1;pipe 33.5 1.7 .1 3.1 .1;pipe 35.1 1.7 .1 3.1 .1;pipe 35.7 1.7 .1 3.1 .1;pipe 36.8 1.7 .1 3.1 .1;base 11.5 0 43.9 .4 .04'],
 [723.42,506.16,-0.6306,0.7761,'open 17.6 0 6.3 3.4;shut 31.3 0 3.6 3.2;shut 35.5 0 3.5 3.2;lamp 17.4 2.5 .1 .7;lamp 23.9 2.5 .1 .7;lamp 31.2 2.5 .1 .7;lamp 35.1 2.5 .1 .7;base 0 0 17.4 .3 .04;base 24.1 0 7 .3 .04'],
 [751.51,580.47,0.6306,-0.7761,'door 16.5 0 1.7 2.2;lamp 5 3.6 .15 .3;lamp 9.1 3.6 .15 .3;lamp 17.5 3.6 .15 .3;lamp 22.6 3.6 .15 .3;lamp 18.3 2.3 .25 .3;lamp 21.9 2.3 .25 .3;base 0 0 39.9 .25 .04'],
 [686.49,578.39,0.7761,0.6306,'shut 12.4 0 2.8 2.8;ladder .7 1 .7 5.2;lamp 15.5 2.7 .2 .5;lamp 10.1 2 .3 .3;pipe 33.6 0 .1 3.6 .1;base 0 0 12.2 .3 .04;base 15.4 0 21 .3 .04'],
 [732.15,579.93,-0.7761,-0.6306,'small 20.5 4 .55 .6;small 24.5 4 .55 .6;vent 20.5 1.4 .6 1.9;unit 3.3 0 1 1.1 .7;unit 5.1 0 1.1 1.1 .7;pipe 9.2 0 .1 5.2 .1;pipe 27.3 0 .1 5.2 .1;base 0 0 36.4 .5 .04'],
 [625.65,397.50,-0.6306,0.7761,'win 5.9 1.5 14.1 1.6 16;win 24 1.5 8.6 1.6 10;door 37.2 0 1.4 2.4;duct 38.7 0 1.3 4 .7;pipe 40.3 0 .3 3.7 .2;unit 41.1 0 .7 2 .5;base 0 0 37 .5 .04'],
 [703.92,556.96,-0.6306,0.7761,'shut 3.6 0 2.7 2.8;lamp 3.2 2.9 .2 .4;base 0 0 3.5 .3 .04;base 6.4 0 21.2 .3 .04'],
 [714.72,601.36,0.6306,-0.7761,'unit 6.3 0 .9 1 .6;unit 7.3 0 .9 1 .6;unit 8.3 0 .9 1 .6;unit 9.3 0 .9 1 .6;unit 10.8 0 .9 1.4 .6;unit 24.2 2.1 .8 1.6 .6;pipe 24.5 0 .1 2.1 .1;lamp 11.8 2.8 .3 .3;base 0 0 27.6 .3 .04'],
]
const glass=[.50,.545,.56],frame=[.60,.61,.62],open=[.055,.055,.058],shut=[.36,.37,.38],slat=[.24,.244,.25],door=[.68,.68,.67],base=[.45,.455,.462],duct=[.58,.585,.592],unit=[.60,.60,.595],louver=[.33,.335,.345]
function fittings(put){
 for(const [x0,z0,ux,uz,list]of walls){
  const at=(x,y,o)=>[x0+ux*x-uz*o,y,z0+uz*x+ux*o]
  const face=(c,x,y,w,h,o)=>put(c,at(x,y,o),at(x+w,y,o),at(x+w,y+h,o),at(x,y+h,o))
  // e は壁からの離れ。外階段の柱のように、壁に付かない物に使う
  const box=(c,x,y,w,h,d,e=0)=>{
   const X=x+w,Y=y+h;face(c,x,y,w,h,d)
   put(c,at(x,y,e),at(x,y,d),at(x,Y,d),at(x,Y,e));put(c,at(X,y,d),at(X,y,e),at(X,Y,e),at(X,Y,d))
   put(c,at(x,Y,d),at(X,Y,d),at(X,Y,e),at(x,Y,e));if(y>.05)put(c,at(x,y,e),at(X,y,e),at(X,y,d),at(x,y,d))
   if(e)put(c,at(X,y,e),at(x,y,e),at(x,Y,e),at(X,Y,e))
  }
  const rim=(x,y,w,h,t,d)=>{box(frame,x-t,y+h,w+2*t,t,d);box(frame,x-t,y,t,h,d);box(frame,x+w,y,t,h,d)}
  for(const item of list.split(';')){
   const [k,...v]=item.split(' '),[x,y,w,h,d]=v.map(Number)
   if(k==='win'){const p=w/d;for(let i=0;i<d;i++){face(glass,x+i*p+.05,y,p-.1,h,.012);box(frame,x+i*p-.02,y,.05,h,.03)}box(frame,x-.02,y-.05,w+.07,.05,.04);box(frame,x-.02,y+h,w+.07,.05,.04);box(frame,x+w,y,.05,h,.03)}
   else if(k==='small'){face(glass,x,y,w,h,.012);rim(x,y,w,h,.04,.03);box(frame,x-.04,y-.04,w+.08,.04,.04)}
   else if(k==='open'){face(open,x,y,w,h,.012);rim(x,y,w,h,.12,.06);box(shut,x-.1,y+h,w+.2,.45,.35)}
   else if(k==='shut'){face(shut,x,y,w,h,.012);for(let a=.25;a<h;a+=.25)face(slat,x,y+a,w,.03,.016);rim(x,y,w,h,.08,.05);box(shut,x-.05,y+h,w+.1,.3,.25)}
   else if(k==='door'){face(door,x,y,w,h,.012);rim(x,y,w,h,.06,.04);if(w>1.1)face(slat,x+w/2-.012,y,.024,h,.016);box(slat,x+(w>1.1?w/2-.12:w-.14),y+1,.05,.14,.06)}
   else if(k==='vent'){box(frame,x,y,w,h,.06);for(let a=.06;a<h-.05;a+=.09)face(louver,x+.04,y+a,w-.08,.045,.064)}
   else if(k==='ladder'){box(duct,x,y,.05,h,.2);box(duct,x+w-.05,y,.05,h,.2);for(let a=.2;a<h;a+=.3)box(duct,x+.05,y+a,w-.1,.03,.18)}
   else if(k==='duct'){box(duct,x,y,w,h,d);if(h>w)for(let a=1.2;a<h;a+=1.2)box(louver,x-.02,y+a,w+.04,.05,d+.02);else for(let a=1.2;a<w;a+=1.2)box(louver,x+a,y-.02,.05,h+.04,d+.02)}
   else if(k==='unit'){box(unit,x,y,w,h,d);const c=Math.max(1,Math.round(w/1.1)),p=w/c;if(h>.8)for(let i=0;i<c;i++)for(let a=.12;a<h-.12;a+=.12)face(louver,x+i*p+.1,y+a,p-.2,.06,d+.004)}
   else if(k==='lamp')box(frame,x,y,w,h,.16)
   else if(k==='pipe')box(duct,x,y,w,h,d)
   else if(k==='base')box(base,x,y,w,h,d)
   else if(k==='stair'){
    // 外階段。斜めの桁2本と踏み板、上の踊り場。
    for(const o of [.05,1.1]){const s=(a,b)=>[at(x+a,y+b,o+.05),at(x+a+.9,y+b,o+.05)],[p,q]=s(0,0),[t,u]=s(w,h);put(duct,p,q,u,t);put(duct,at(x+.9,y,o),at(x,y,o),at(x+w,y+h,o),at(x+w+.9,y+h,o));put(duct,at(x,y,o+.05),at(x+w,y+h,o+.05),at(x+w,y+h,o),at(x,y,o))}
    for(let a=.2;a<h;a+=.2){const c=x+w*a/h;put(duct,at(c,a,1.1),at(c+.35,a,1.1),at(c+.35,a,.05),at(c,a,.05))}
    put(duct,at(x+w,h,1.15),at(x+w+3,h,1.15),at(x+w+3,h,0),at(x+w,h,0));put(duct,at(x+w,h-.1,1.15),at(x+w+3,h-.1,1.15),at(x+w+3,h,1.15),at(x+w,h,1.15))
    for(let a=0;a<=3;a++)box(duct,x+w+a,a%3?h:0,.07,a%3?1.1:h+1.1,1.15,1.08);for(const b of [.55,1.05])box(duct,x+w,h+b,3.07,.05,1.15,1.1)
    for(let a=0;a<=w;a+=w/6)box(duct,x+a,h*a/w,.05,1.05,1.15,1.1)
    {const q=(a,b,o)=>at(x+a,y+b,o);for(const b of [.55,1.05]){put(duct,q(0,b,1.15),q(w,h+b,1.15),q(w,h+b+.05,1.15),q(0,b+.05,1.15));put(duct,q(0,b+.05,1.15),q(w,h+b+.05,1.15),q(w,h+b+.05,1.1),q(0,b+.05,1.1))}}
   }
  }
 }
 // 窓枠は surveyed-utilities.js の実測の部材。写真を外すと枠の中が空になるので、同じ寸法の硝子を入れる。
 for(const row of utilityParts['64'])for(const part of row[1]){
  if(part[0]!==4)continue
  const [,,o,[ux,uz],panes]=part,at=(x,y)=>[o[0]+ux*x-uz*.012,o[1]+y,o[2]+uz*x+ux*.012]
  for(const [x,y,w,h]of panes)put(glass,at(x,y),at(x+w,y),at(x+w,y+h),at(x,y+h))
 }
}

export function depot(meshes,light,scene){
 const far=scene?'・遠景':''
 // どの面も1つの素材にだけ属させる。先に作った面も数えに入るので、重なる条件を並べると後の色に塗りつぶされる。
 const kind=(q,up)=>{
  const x=mid(q,0),z=mid(q,2)
  if(x<=560||x>=800||z<=395||z>=605)return ''
  // 北西の黒い倉庫（64-8）の南東の端は warehouseWalls の受け持ち
  if(x*.7761+z*.6306<720)return ''
  const k=place(x,z),wall=Math.abs(up)<=.7
  if(k==='folds')return '蛇腹のテント'
  if(k==='tubes'&&wall)return '北東の並びの壁'
  if(k==='tent'||k==='tubes')return '白い膜'
  if(k==='plant')return up>.7?'熱源の設備の白い屋根':'熱源の設備'
  if(up>.7)return '金属の屋根'
  if(k==='green')return '奥の棟の黒い壁'
  if(!wall||mid(q,1)>5&&span(q,1)<.9)return '庇の裏と縁'
  return span(q,0)<.6&&span(q,2)<.6?'柱と窓と設備':'黒い壁'
 }
 const paint=(name,rgb,finish,extra)=>repaint(meshes,light,scene,{name:'倉庫街・'+name+far,group:64,rgb,finish,extra,pick:(q,up)=>kind(q,up)===name})
 // 棟の底。地面に重なって見えない面なので、写真も無地も外す。東の倉庫2棟（64-4、64-8）の分も含む。
 repaint(meshes,light,scene,{name:'倉庫街・底'+far,group:64,rgb:null,pick(q,up){
  const x=mid(q,0),z=mid(q,2)
  return up<-.7&&mid(q,1)<.2&&x>390&&x<800&&z>60&&z<640&&'drop'
 }})
 repaint(meshes,light,scene,{name:'倉庫街・誤った箱と仮の殻'+far,group:64,rgb:null,pick:q=>(hull(q)||q.every(p=>p[1]<5&&near(fake,p[0],p[2],.35)))&&'drop'})
 paint('金属の屋根',slate,seam)
 paint('庇の裏と縁',soffit)
 paint('黒い壁',black,ribs)
 paint('奥の棟の黒い壁',black,ribs)
 paint('北東の並びの壁',curtain,bays)
 paint('白い膜',white,bays)
 paint('蛇腹のテント',white)
 paint('熱源の設備の白い屋根',pale)
 paint('熱源の設備',metal,panels)
 // 取り付ける物は最後に作る。先に作ると、ほかの素材の条件に拾われる。
 paint('柱と窓と設備',post,null,fittings)
}
