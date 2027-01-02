// TECH WORLD（テックワールド、29-1）の屋上。元は、機械も配管も一枚の写真として床に貼られていた。
// 位置は、元の写真を真上へ直した図（1mに34画素）を棟の軸に合わせて読み、大阪市の2025年の空中写真と重ねて確かめた。
// 送風機2台、白い角ダクト2本、冷却機2台、通路は元の形を使う。写真で読めない高さ（配管0.25〜0.55m、小型機0.7〜1.4m）は推定。
import {workbench} from './facility-kit.js'
const A=23.63*Math.PI/180,c=Math.cos(A),s=Math.sin(A),O=[-107,-372]
const at=(u,v)=>[O[0]+u*c+v*s,O[1]-u*s+v*c]
// 近くの形の床は、軸の4.9mから南へ1mにつき3cmずつ高い（離れて見る形は平ら）。部品は近くの形に合わせる。
const lift=v=>Math.max(0,.0304*(v-4.9))
const north=11.94,south=17.42,white=0xdfe3e4,silver=0xaeb5b8
// [配管の点の列, 半径, 床からの高さ]
export const pipes=[
 [[[2.85,8],[2.85,5.1],[6.45,5.1],[6.45,4.5]],.075,.36],[[[3.12,8],[3.12,5.35],[6.2,5.35],[6.2,4.5]],.06,.36],[[[3.35,8],[3.35,5.62],[5.95,5.62]],.05,.30],[[[4,6.62],[7.05,6.62],[7.05,4.6]],.075,.36],[[[4.2,6.36],[6.8,6.36],[6.8,4.6]],.05,.36],
 [[[3,9.1],[3,10.32],[6.4,10.32],[6.4,9.6]],.06,.32],[[[3.3,9.1],[3.3,10.05],[6.15,10.05],[6.15,9.6]],.05,.32],[[[6.62,9.6],[6.62,10.72],[-.8,10.72],[-.8,12.62],[-3,12.62],[-3,15.22],[.95,15.22],[.95,18.3],[3,18.3],[3,15]],.08,.42],
 [[[-1.1,10.1],[-1.1,12.32],[-3.5,12.32],[-3.5,15.62],[.7,15.62],[.7,18.5],[3.3,18.5],[3.3,15]],.08,.42],[[[-2.6,16],[.42,16],[.42,18.7]],.06,.42],[[[-4.9,10.98],[-1.75,10.98],[-1.75,8.3]],.06,.32],
 [[[7.1,9.9],[7.1,11.45],[2.1,11.45],[2.1,13]],.075,.32],[[[6.88,9.9],[6.88,11.2],[1.85,11.2],[1.85,12.42],[.5,12.42],[.5,13.1]],.06,.32],[[[2.55,13],[4.2,13]],.06,.55],[[[2.55,12.76],[4.2,12.76]],.06,.55],
 [[[-4.6,13.15],[-2.1,13.15]],.095,.55],[[[-4.6,14.35],[-2.1,14.35]],.095,.55],[[[-.35,13.1],[1.8,13.1]],.095,.55],[[[-.35,14.3],[1.8,14.3]],.095,.55],[[[-4.5,16.72],[-1.35,16.72]],.095,.55],[[[-4.5,19.2],[-1.1,19.2]],.095,.55],
 ...[-3.95,-3.15,-2.4].map(u=>[[[u,13.15],[u,14.35]],.05,.55]),...[0,.7,1.4].map(u=>[[[u,13.1],[u,14.3]],.05,.55]),...[-4,-3.6,-3.2,-2.3,-1.9].map(u=>[[[u,16.72],[u,19.2]],.055,.55]),[[[-.85,17],[-.85,19.2]],.09,.55],
 ...[15.3,15.9,16.5,17.1,17.6].map(v=>[[[3.05,v],[4.2,v]],.05,.5]),[[[-3,19.62],[-.4,19.62]],.05,.3],
 ...[[8.72,12.05],[9.02,12.05],[9.36,4.6],[9.68,12.4]].map(([u,v])=>[[[u,v],[u,18.9]],.075,.72]),[[[8.72,12.05],[9.36,12.05]],.075,.72]]
// 小型機と箱 [u0,v0,u1,v1,高さ,色]
export const boxes=[[-4.6,6.52,-1.35,7.5,1.3,white],[-5.55,6.3,-4.6,7.1,.95,white],[-4.2,8.4,-2.05,9.2,1.1,white],[-5.55,8.85,-4.2,9.6,.9,white],[-1.3,5.3,.4,6.45,1.4,0xd3d8da],[-3.4,5.4,-1.5,6.2,.8,0x8e989c],[-.2,7.65,.65,8.55,.9,white],[.05,9,.4,9.7,.7,silver],[-1.95,9.35,-1.05,10,.8,0xd3d8da],
 [2.08,13,2.56,14.65,1.25,white],[11.62,18.15,12.65,19.5,1.25,white],[12.8,18.5,13.42,19.2,.9,0xd3d8da],[13.6,18.5,14.3,19.2,.9,0xd3d8da],[10.8,17.2,11.62,18,.75,silver],[11,19.65,11.4,20,.5,white],[4,20.95,5.85,21.35,.6,white]]
// 角ダクト [点の列, 幅, 下端, 上端, 色]
export const ducts=[[[[-5.2,3],[.6,2.8],[1.7,3.32],[3.8,3.32]],1.15,.3,.95,0x687479],[[[-4.6,4.62],[.9,4.62],[1.95,5.6],[1.95,7.7],[2.65,8.4],[3.95,8.4]],1.0,.3,.85,0x687479],[[[0,5.05],[1.27,5.05],[1.27,7.1]],.26,.9,1.2,white],[[[13.25,15.6],[13.3,16.9],[14.3,17.35]],.42,.35,.8,white]]
export const fans=[12.8,15,16.25,17.35].flatMap(v=>[4.74,5.56,6.38,7.2].map(u=>[u,v]))
export const cells=[...[-11.62,-8.72].flatMap(v=>Array.from({length:10},(_,i)=>[-3.5+i*.87,v,.85,2.3])),...[-12,-8.95].flatMap(v=>Array.from({length:4},(_,i)=>[11.2+i*.86,v,.84,2.2]))]
export function techTop(scene,light,ground){
 const kit=workbench(scene,light,'TECH WORLDの屋上の機械',...at(5,4),34,ground)
 const bar=(p,q,y1,y2,w,col,k)=>{const h=lift((p[1]+q[1])/2);kit.strip(at(...p),at(...q),y1===south?y1:y1+h,y2+h,w,col,k)},P=(u,v,y)=>{const [x,z]=at(u,v);return [x,y+lift(v),z]}
 for(const [line,r,h] of pipes){
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],l=Math.hypot(a[0]-b[0],a[1]-b[1]);kit.pipe(P(...a,south+h),P(...b,south+h),r,white,'普通',10)
   // 置き基礎と、保温材の継ぎ目の帯
   for(let d=.35;d<l-.1;d+=1.6){const u=a[0]+(b[0]-a[0])*d/l,v=a[1]+(b[1]-a[1])*d/l;bar([u-.11,v],[u+.11,v],south,south+h-r,.12,0x6f777a);const f=.05/l;kit.pipe(P(u,v,south+h),P(u+(b[0]-a[0])*f,v+(b[1]-a[1])*f,south+h),r*1.09,silver,'普通',10)}
   if(i<line.length-1)kit.pipe(P(b[0],b[1]-r*1.05,south+h),P(b[0],b[1]+r*1.05,south+h),r*1.1,white,'普通',10)
  }
 }
 for(const [u0,v0,u1,v1,h,col] of boxes){const m=(v0+v1)/2,w=v1-v0;bar([u0+.05,m],[u1-.05,m],south,south+.12,w-.1,0x5d6568);bar([u0,m],[u1,m],south+.12,south+h,w,col);bar([u0-.02,m],[u1+.02,m],south+h,south+h+.03,w+.04,0xc4cacc)
  const n=Math.max(1,Math.round((u1-u0)/.8));for(let i=1;i<n;i++){const u=u0+(u1-u0)*i/n;bar([u-.008,m],[u+.008,m],south+.14,south+h+.035,w+.03,0x7f888b)}
  for(let y=.3;y<h-.25;y+=.09)if(h>1)bar([u0+.12,v1+.008],[Math.min(u1-.1,u0+.72),v1+.008],south+y,south+y+.035,.02,0x4b5356)}
 for(const [line,w,lo,hi,col] of ducts)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],l=Math.hypot(a[0]-b[0],a[1]-b[1]),e=[(b[0]-a[0])/l,(b[1]-a[1])/l],x=i<line.length-1?w/2:0,y=i>1?w/2:0
  bar([a[0]-e[0]*y*.55,a[1]-e[1]*y*.55],[b[0]+e[0]*x*.55,b[1]+e[1]*x*.55],south+lo,south+hi,w,col)
  for(let d=.4;d<l-.1;d+=1.15){const p=[a[0]+e[0]*d,a[1]+e[1]*d];bar(p,[p[0]+e[0]*.045,p[1]+e[1]*.045],south+lo-.03,south+hi+.03,w+.07,0x9aa3a6);bar([p[0]+e[0]*.06,p[1]+e[1]*.06],[p[0]+e[0]*.12,p[1]+e[1]*.12],south,south+lo-.03,w*.8,0x5d6568)}}
 for(const [u,v] of fans){const y=19.83;kit.pipe(P(u,v,y),P(u,v,y+.1),.355,0x8b9192,'普通',20);kit.pipe(P(u,v,y+.1),P(u,v,y+.104),.315,0x1f2527,'普通',20);kit.pipe(P(u,v,y+.1),P(u,v,y+.125),.09,0x6c7375,'普通',12)
  for(const g of [0,60,120]){const t=g*Math.PI/180;bar([u-.33*Math.cos(t),v-.33*Math.sin(t)],[u+.33*Math.cos(t),v+.33*Math.sin(t)],y+.112,y+.122,.014,0xb0b6b7)}}
 // 太陽光パネル。約5度の傾き、銀の枠、中央の継ぎ目
 for(const [u,v,w,d] of cells){const y=v=>north+.42-(v)*.087,quad=(a,b,e,f,t,col)=>kit.surface([P(a,e,y(e-v)+t),P(b,e,y(e-v)+t),P(b,f,y(f-v)+t),P(a,f,y(f-v)+t)],[0,2,1,0,3,2],col)
  quad(u,u+w,v,v+d,0,0xb4bbbe);for(const [a,b] of [[.025,d/2-.012],[d/2+.012,d-.025]]){quad(u+.025,u+w-.025,v+a,v+b,.006,0x172230);for(let i=1;i<5;i++){const q=u+.025+(w-.05)*i/5;quad(q-.003,q+.003,v+a,v+b,.009,0x4a5968)}}
  for(const e of [.35,d-.35])bar([u,v+e],[u+w,v+e],north,y(e)-.01,.05,0x838b8e)}
 // 白い配線の通り道
 for(const [a,b] of [[[-4,-9.5],[-4,-4.05]],[[-4.12,-4.05],[10.82,-4.05]],[[10.7,-4.05],[10.7,-10]],[[-2.7,-4.05],[-2.7,-.35]]]){const l=Math.hypot(a[0]-b[0],a[1]-b[1]);bar(a,b,north+.12,north+.24,.24,white);for(let d=.5;d<l;d+=1.8){const p=[a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l];bar([p[0]-.17,p[1]],[p[0]+.17,p[1]],north,north+.12,.17,0x555d60)}}
 // 点検口
 bar([12.18,1.8],[13.3,1.8],south,south+.42,1.08,white);bar([12.42,1.8],[13.06,1.8],south+.42,south+.45,.62,0x30383c)
 return kit.end()
}
// 写真を貼った床と機械の面。境は棟の軸からの位置と高さで決める。
export const techDeck=`
      float techOn=0.;
      if(mapped&&P.x>-119.&&P.x<-78.&&P.z>-392.&&P.z<-342.){
       vec3 techOld=base;vec2 techW=P.xz-vec2(-107.,-372.),techAt=vec2(dot(techW,vec2(${c.toFixed(5)},${(-s).toFixed(5)})),dot(techW,vec2(${s.toFixed(5)},${c.toFixed(5)})));float techU=techAt.x,techV=techAt.y,techY=abs(n.y);
       vec2 techQ=P.xz-vec2(-98.782,-362.297);techQ=vec2(dot(techQ,vec2(.958868,-.283851)),dot(techQ,vec2(.283851,.958868)));bool techIn=techQ.y<min(9.334-.1106*techQ.x,10.169-.3452*techQ.x)+.06;
       float techH=P.y;float techGrain=.94+.12*texture2D(grain,vec2(techU,techV)*.23+P.y*.17).g,techPx=max(fwidth(techU)+fwidth(techV)+fwidth(P.y),.0006);
       if(techH>11.7&&techV<.0&&techU>-6.3&&techU<16.9&&(techY>.9||techH<12.7)){
        bool techSlab=techH>12.2&&techU>5.5&&techU<10.7&&techV>-12.6;
        base=(techH>12.2&&!techSlab?vec3(.439,.486,.510):techSlab?vec3(.580,.639,.675):vec3(.592,.647,.667))*techGrain;
       }else if(techIn&&techH>17.3&&techU>-6.4&&techU<15.3&&techV>-.4&&techV<21.6&&(techY>.95||techY<.3)){
        bool techFan=techH>17.5&&techU>4.&&techU<7.95&&techV>12.1&&techV<18.1,techAir=techH>17.5&&techU>3.6&&techU<14.4&&techV>1.7&&techV<16.5&&!techFan;
        if(techFan){float techFin=(.5-abs(fract((techU+techV)/.05)-.5))*.05;base=vec3(.502,.549,.569)*techGrain*(techY<.3?1.-.35*(1.-smoothstep(.006,.012,techFin))*(1.-smoothstep(.01,.04,techPx)):1.);}
        else if(techH>17.5&&techH<18.06&&techY>.95){float techBar=(.5-abs(fract(techV/.035)-.5))*.035;base=vec3(.647,.682,.706)*techGrain*(1.-.55*(1.-smoothstep(.006,.011,techBar))*(1.-smoothstep(.008,.03,techPx)));}
        else if(techAir){float techJoint=min((.5-abs(fract(techU/1.12)-.5))*1.12,(.5-abs(fract(techV/1.12)-.5))*1.12);base=vec3(.800,.820,.830)*techGrain*(1.-.38*clamp((.005+.5*techPx-techJoint)/techPx,0.,1.));}
        else base=(techH>17.5?vec3(.357,.412,.451):vec3(.525,.569,.592))*techGrain;
       }else if(techH>14.5&&techH<14.8&&techY>.95&&techU<0.&&techV>10.)base=vec3(.570,.578,.555)*techGrain;
       if(techOld!=base)techOn=1.;
      }`
// 近づくと外壁の専用の材質（W02の folds と back）に替わり、写真は使われない。屋上の床と機械にも同じ割り付けを当てる。
// 二つの材質の境は元の三角形の途中にあり、床が白い三角と灰色に割れて見えていた。
export function techNear(finishes){
 for(const mat of [finishes.folds,finishes.back]){
  const old='float lambert=sat(dot(n,sun));';if(!mat.fragmentShader.includes(old))throw Error('TECH WORLDの屋上の材質を確認')
  mat.fragmentShader=mat.fragmentShader.replace(old,()=>techDeck.replace('if(mapped&&','if(').replace('float techH=P.y;','float techH=P.y-max(0.,.0304*(techV-4.9));')+'\n'+old)
  // 屋上の床と機械には、外壁の金属の空の映り込みと艶を足さない
  if(mat===finishes.folds){const glow='result+=mirrorSky*(';if(!mat.fragmentShader.includes(glow))throw Error('TECH WORLDの外壁の艶を確認');mat.fragmentShader=mat.fragmentShader.replace(glow,'result+=(1.-techOn)*mirrorSky*(')}
  mat.fragmentShader=mat.fragmentShader.replace('if(techOld!=base)techOn=1.;','if(techOld!=base){techOn=1.;gloss=.05;}')
 }
 return finishes
}
