// 台帳024。Hikari-12 の東妻の両開き2組。正面の帯とガラスは commons-front.js が担当。
import * as T from './lib/three.module.min.js'
export function commonsTrim(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-19-0')
 const name='P03 東妻の両開き戸'
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,venue:v}}=base.geometry,I=index.array
 if(I.length!==14783*3)return
 const x=174.7850647,z=-97.96395874,c=.0889081067,s=.9960398153
 const P=[],C=[],J=[]
 const frame=[.333,.342,.365],leaf=[.447,.455,.489],shadow=[.153,.168,.185]
 const metal=[.635,.648,.661],plate=[.154,.166,.186]
 function quad(t,...pts){
  const i=P.length/3
  for(const [u,y,d] of pts){
   P.push(x+c*u+s*d,y+base.position.y,z-s*u+c*d)
   C.push(...t)
  }
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 // 外側の面、左右の見込み、上下。接合面を閉じて重ねない。
 function bar(l,r,b,h,d,e,t,side=t,cover=15){
  const a=[l,b,e],q=[r,b,e],w=[r,h,e],f=[l,h,e]
  quad(t,a,q,w,f)
  if(cover&1)quad(side,[l,b,d],a,f,[l,h,d])
  if(cover&2)quad(side,q,[r,b,d],[r,h,d],w)
  if(cover&4)quad(side,[l,b,d],[r,b,d],q,a)
  if(cover&8)quad(side,f,w,[r,h,d],[l,h,d])
 }
 for(const [j,L,R]of [[159,.711,2.336],[161,2.512,4.156]]){
  for(let k=j*3;k<(j+2)*3;k++){
   const i=I[k],X=p.getX(i)-x,Z=p.getZ(i)-z,u=c*X-s*Z,y=p.getY(i)
   if(Math.min(Math.abs(u-L),Math.abs(u-R))>.002||Math.abs(s*X+c*Z)>.002||
     Math.min(Math.abs(y+.024),Math.abs(y-3.011))>.002||I[j*3]===I[j*3+1])return
  }
  const b=-.024,t=3.011,l=L+.04,r=R-.04,h=t-.035,m=(L+R)/2
  // 周囲と召合せの奥まった見付け。ヒンジは写真で読める最上部のみ。
  bar(L,l,b,t,-.011,.022,frame,shadow,11)
  bar(r,R,b,t,-.011,.022,frame,shadow,11)
  bar(l,r,h,t,-.011,.022,frame,shadow,12)
  bar(l,r,b,.012,-.011,.02,frame,shadow,12)
  function face(a,e,y=.012,Y=h,d=-.011,col=leaf){
   quad(col,[a,y,d],[e,y,d],[e,Y,d],[a,Y,d])
  }
  face(l,m-.005)
  bar(m-.005,m+.005,.012,h,-.025,-.018,shadow,shadow,0)
  for(const u of [m-.005,m+.005])quad(shadow,[u,.012,-.018],[u,.012,-.011],[u,h,-.011],[u,h,-.018])
  const a=m+.141,e=a+.31
  face(m+.005,a);face(e,r)
  face(a,e,.012,.558);face(a,e,.868,h)
  // 東妻の黒い方形。側扉写真で両組とも下側にかけて明るい。縁と奥の面を分ける。
  const b0=.558,t0=.868,lip=.019
  bar(a,a+lip,b0,t0,-.011,-.005,plate,shadow,13)
  bar(e-lip,e,b0,t0,-.011,-.005,plate,shadow,14)
  bar(a+lip,e-lip,b0,b0+lip,-.011,-.005,plate,shadow,4)
  bar(a+lip,e-lip,t0-lip,t0,-.011,-.005,plate,shadow,8)
  const front=[[a+lip,b0+lip],[e-lip,b0+lip],[e-lip,t0-lip],[a+lip,t0-lip]]
  const rear=front.map(([x,y])=>[x+(x<a+.155?.011:-.011),y+(y<.713?.011:-.011)])
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   quad(j===0?[.266,.277,.302]:shadow,[...front[j],-.005],[...front[k],-.005],[...rear[k],-.018],[...rear[j],-.018])
  }
  const start=P.length/3
  quad(plate,...rear.map(v=>[...v,-.018]))
  for(let k=0;k<2;k++)C.splice((start+k)*3,3,.234,.243,.269)
  for(const u of [m-.094,m+.094]){
   for(const y of [.816,1.247])bar(u-.015,u+.015,y,y+.032,-.011,.049,metal,frame)
   bar(u-.016,u+.016,.802,1.293,.049,.081,metal,frame)
   // 把手の裏の取付材のない部分を上下端まで閉じる。
   for(const [low,high] of [[.802,.816],[.848,1.247],[1.279,1.293]]){
    quad(frame,[u-.016,low,.049],[u-.016,high,.049],[u+.016,high,.049],[u+.016,low,.049])
   }
  }
  for(const u of [L+.021,R-.021])bar(u-.012,u+.012,2.68,2.89,.022,.041,metal,frame)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(v.getX(I[159*3])),1))
 g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,19))
 m.name=name;m.userData.group=19
 for(let j=159*3;j<163*3;j+=3)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;meshes.push(m)
}
