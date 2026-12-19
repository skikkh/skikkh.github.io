// PLATEAU 1-3の長辺。外壁・開口は06OC95890Cの面の切り替わりと既存LOD3に合わせる。
import * as T from './lib/three.module.min.js'
const small=[[-3.32,-2.36,1.38,1.35],[-2.328,-1.336,1.38,1.35],[-1.314,-.332,1.38,1.35],[-.269,.692,1.38,1.35],[6.25,7.263,1.38,.986],[12.1,13.095,1.38,1.333]]
const paired=[[1.16,2.212,1.39,1.55],[2.497,3.55,1.41,2.90],[3.7,4.74,1.404,4.09],[4.886,5.93,1.39,5.29]]
const reach=[...small,...paired,[-6.49,-5.19,.81]]
export function kansaiAnnexBlocked(x,z){
 // 東通路の腰掛け、カラーコーン、扉際。通路側の目地と誘導を通す。
 if(x>310.5&&x<314.4&&z< -203.8&&z> -210.5){
  const X=x-308.64,Z=z+194.499
  const u=.28670537*X-.9580188*Z,d=.9580188*X+.28670537*Z
  if(d>-.2&&((u>10.06&&u<12.416&&d<1.083)||(u>12.31&&u<13.145&&d<.70)||(d<.348&&u>12.69&&u<16.166)))return true
 }
 const a=x-299.93868819,d=z+249.33805233
 if(Math.abs(a)>15||Math.abs(d)>6)return false
 const u=.95814198*a+.28629345*d,v=-.28629345*a+.95814198*d
 if(v<-.061||v>1.712)return false
 for(const [l,r,p]of reach)if(l-.21<u&&u<r+.21&&v<p+.24)return true
 return false
}
// 水平50mm間隔の断面をつなぐ。覆いの内側の文字や発光は確認できない。
function hood(pieces,profile){
 const s=new T.Shape()
 s.moveTo(.009,0)
 for(let i=0;i<profile.length;i++)s.lineTo(-profile[i],i*.05)
 s.lineTo(.009,(profile.length-1)*.05);s.closePath()
 const mesh=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
 return pieces(10,mesh)
}
export function kansaiAnnex({b,box,holes,metal,pieces,ports}){
 const plate=pieces(9),wall=0x958879,edge=0x87847c
 const body=(a,r,l,h,z,d,c=wall)=>box(a,r,l,h,z,d,c,plate)
 const bar=(a,r,l,h,z,d,c=edge)=>box(a,r,l,h,z,d,c,metal)
 const cuts=[]
 function window(l,r,base,t,mid){
  cuts.push([l,r,base,t])
  const f=.065,x=(l+r)/2
  for(const a of [l,r-f])bar(a,a+f,base,t,-.353,.018)
  bar(x-.034,x+.034,base+f,t-f,-.34,-.208)
  for(const [y,w,p]of [[base,f,.018],[mid-.047,.094,-.202],[t-f,f,.014]])bar(l+f,r-f,y,y+w,-.355,p)
  for(const [a,e,i]of [[l+f,x-.034,0],[x+.034,r-f,1]]){
   const lower=i?-.295:-.274
   box(a,e,base+f,mid-.047,lower-.029,lower,0x59616a)
   if(t>mid+.15)box(a,e,mid+.047,t-f,-.344,-.314,0x4b565f)
  }
 }
 for(const start of [-12.196,-4.996,2.204,9.404]){
  for(let i=0;i<(start>9?2:3);i++){
   const x=start+1.8*i
   // 最後の1区間は上に覆いがあり、上段ガラスを足さない。
   const short=x>11
   window(x,x+1.704,5.212,short?6.302:6.961,6.038)
  }
 }
 for(const x of [-13.996,-12.196])window(x,x+1.704,1.044,3.006,2.011)
 // 3つの庇の下。壁へ投影されていた開口を扉と縦長の暗部に分離。
 for(const [l,r]of [[-10.31,-8.767],[-8.523,-6.96],[-4.925,-3.36],[7.707,9.234]]){
  const x=(l+r)/2,w=.067,top=2.095
  cuts.push([l,r,b,top])
  for(const a of [l,r-w])bar(a,a+w,b,top,-.231,.01,0x837a6d)
  bar(l+w,r-w,top-w,top,-.231,.01,0x837a6d)
  bar(l+w,r-w,b,.085,-.231,.01,0x827e72)
  const L=l+w,R=r-w,d=-.196,xa=x-.099,xb=x+.099
  body(L,R,.085,1.232,d-.03,d,0x6b665e)
  body(L,R,1.86,top-w,d-.03,d,0x6b665e)
  body(L,xa,1.232,1.86,d-.03,d,0x6b665e)
  body(xb,R,1.232,1.86,d-.03,d,0x6b665e)
  box(xa,xb,1.232,1.86,d-.031,d-.014,0x37393a)
 }
 // 上段11区画、下段2区画と扉の範囲を外板から除く。
 const a=-14.274,r=18.634,t=7.674
 const keys=[...new Set([a,r,...cuts.flatMap(v=>v.slice(0,2))])].sort((a,b)=>a-b)
 cuts.sort((a,b)=>a[2]-b[2])
 for(let i=1;i<keys.length;i++){
  const x=keys[i-1],X=keys[i]
  let y=b
  for(const [l,h,m,n]of cuts)if(l<X&&h>x){body(x,X,y,m,-.143,0);y=n}
  body(x,X,y,t,-.143,0)
 }
 holes.push([a-.004,r+.004,b-.002,t+.004])
 for(const [l,h,top]of [[-10.68,-6.665,2.395],[-5.19,-3.03,2.485],[7.47,9.536,2.437]]){
  body(l,h,2.102,top,0,.617,0x999389)
  bar(l,h,2.119,top,.617,.655,0xaca89e)
 }
 // 細かな表記を複製せず、扉間の張り出しの実測外形だけに限定。
 body(-6.49,-5.19,b,.51,.253,.777,0x999383)
 body(-6.49,-5.19,.51,2.536,.253,.807,0xc1bbb2)
 bar(-6.49,-5.19,2.536,2.69,.25,.903,0xb2ada5)
 const tall=hood(pieces,[.384,.392,.395,.391,.394,.386,.355,.331,.304,.276,.24,.192,.08])
 for(const x of [-13.12,-5.93,8.30,12.078])tall(x-.258,6.25,0,1,1,.516,0xb8b5ac,Math.PI/2)
 const short=hood(pieces,[.398,.372,.368,.359,.347,.317,.292,.259,.218,.178,.126])
 for(const [x,y]of [[-5.94,2.739],[-.54,2.62],[6.66,2.498]])short(x-.25,y,0,1,1,.5,0xb5b1a7,Math.PI/2)
 for(const x of [11.80,14.20])body(x-.15,x+.15,2.881,3.244,-.009,.219,0xb1afa7)
 const fans=[]
 for(const [i,[l,r,d,h]] of small.entries()){
  const back=i<4?.97:.982
  body(l,r,.159,h-.05,back,d,0x818585)
  bar(l,r,h-.05,h,back,d+.01,0x969793)
  for(const x of [l+.048,r-.12])bar(x,x+.071,b,.159,back,d-.032,0x696c69)
  if(i>0&&i<4)fans.push([[-1,-1.93,-.93,.09][i],d,.61,[.765]])
 }
 for(const [l,r,d,x]of paired){
  const rear=.959
  for(const a of [l-.028,r-.03]){
   for(const z of [rear,d-.035])bar(a,a+.055,b,1.55,z,z+.054,0x686e6f)
  }
  bar(l-.03,r+.025,.345,.409,rear-.017,d+.024)
  bar(l-.03,r+.025,1.311,1.367,rear-.017,d+.024)
  bar(l-.03,r+.025,1.526,1.572,rear-.017,d+.024)
  body(l,r,.409,1.311,rear+.054,d-.039,0x828584)
  body(l,r,1.572,2.45,rear,d,0x909390)
  bar(l,r,2.45,2.489,rear,d+.012,0x9d9e97)
  fans.push([x,d-.039,.61,[.935]],[x,d,.61,[2.095]])
 }
 ports(fans)
}
