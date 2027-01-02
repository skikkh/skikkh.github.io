// 中国館の庭。西の柱列と曲がる壁の間の、竹の植え床、黒い縁、敷き詰めた飛び石。近景だけに置く。
// 根拠: 設計者の公開写真（architecturephoto.net/232831）の14〜17番。竹は柱の内側に帯状に並び、縁は黒い板、道は暗い割り石。
// 竹の本数、1本ごとの位置、石の割りは写真から数え切れないため、密度と大きさを合わせた近似。
import * as T from './lib/three.module.min.js'
import {west} from './ext-g-china-far.js'
// 植え床の区間。西の柱の番号で始まりと終わり。斜路と階段の前は空ける。
const beds=[[29,37],[38,46],[47,54],[55,61]]
const leafTones=[[104,130,66],[140,150,88],[125,132,76],[148,152,92],[84,112,56]].map(q=>q.map(v=>v/255))
let seed=48271
const rnd=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
function culm(){
 const P=[],C=[],J=[],at=(x,y,z,c,m=1)=>{P.push(x,y,z);C.push(c[0]*m,c[1]*m,c[2]*m);return P.length/3-1}
 const h=3.5+1.6*rnd(),lean=rnd()*6.283,bow=.25+.45*rnd(),dark=[.215,.205,.150],n=9
 let last
 for(let j=0;j<=n;j++){
  const t=j/n,b=bow*t*t,x=b*Math.cos(lean),z=b*Math.sin(lean),y=t*h,r=.017*(1.05-.85*t),s=P.length/3
  for(let k=0;k<5;k++)at(x+r*Math.cos(k*1.2566),y,z+r*Math.sin(k*1.2566),dark,.8+.5*t)
  if(j)for(let k=0;k<5;k++){const l=(k+1)%5;J.push(last+k,s+k,s+l,last+k,s+l,last+l)}
  last=s
  if(t<.22)continue
  for(let e=0;e<2;e++){
   const a=rnd()*6.283,L=(.28+.42*rnd())*(1.1-.5*t),up=.10+.22*rnd(),ex=x+L*Math.cos(a),ez=z+L*Math.sin(a),i=at(x,y,z,dark,1.2)
   at(ex,y+up,ez,dark,1.3);at(x,y+.008,z,dark,1.2);J.push(i,i+1,i+2)
   for(let k=0;k<7;k++){
    const v=.25+.125*k,w=a+(k%2?1:-1)*(.35+.7*rnd()),l=.12+.09*rnd(),wd=.009+.007*rnd(),c=leafTones[Math.floor(rnd()*5)],m=.72+.4*rnd()
    const X=x+L*v*Math.cos(a),Y=y+up*v,Z=z+L*v*Math.sin(a),dx=Math.cos(w),dz=Math.sin(w),fall=-.02-.07*rnd()
    const q=at(X,Y,Z,c,m*.8);at(X+dx*l*.45-dz*wd,Y+fall*.2,Z+dz*l*.45+dx*wd,c,m);at(X+dx*l*.45+dz*wd,Y+fall*.2,Z+dz*l*.45-dx*wd,c,m);at(X+dx*l,Y+fall,Z+dz*l,c,m*1.1)
    J.push(q,q+1,q+2,q+2,q+1,q+3)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals()
 return g
}
// 夜、照らされた竹の壁からの照り返し。近景の竹と床が真っ黒に沈まないようにする。
function glow(t){
 const end='if(any(isnan(result))'
 if(t.fragmentShader.split(end).length!==2)throw Error('中国館の庭の材質の式が合いません')
 // 夜の庭の照明の色は、資料が同じ人の写真2枚だけなので足さない
 return t
}
export function chinaGarden(meshes,light){
 seed=48271
 const P=[],C=[],J=[],spots=[[],[],[],[]]
 const quad=(a,b,c,d,col)=>{const i=P.length/3;for(const q of [a,b,c,d]){P.push(...q);C.push(...col)}J.push(i,i+1,i+2,i,i+2,i+3)}
 // 柱列の法線（庭の側）へ d だけ寄せた点
 const inward=(i,d)=>{const a=west[Math.max(0,i-1)],b=west[Math.min(west.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [west[i][0]+(b[1]-a[1])/l*d,west[i][1]-(b[0]-a[0])/l*d]}
 const soil=[.150,.128,.098],edge=[.085,.085,.088],top=.27
 for(const [s,e] of beds){
  for(let i=s;i<e;i++){
   const a=inward(i,.32),b=inward(i+1,.32),c=inward(i+1,1.42),d=inward(i,1.42),v=(p,y)=>[p[0],y,p[1]]
   quad(v(d,top-.05),v(c,top-.05),v(b,top-.05),v(a,top-.05),soil)
   for(const [p,q] of [[a,b],[c,d],...(i===s?[[d,a]]:[]),...(i===e-1?[[b,c]]:[])]){
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l*.02,-(q[0]-p[0])/l*.02],o=r=>[r[0]+n[0],r[1]+n[1]],k=r=>[r[0]-n[0],r[1]-n[1]]
    quad(v(o(p),.0),v(o(q),.0),v(o(q),top),v(o(p),top),edge);quad(v(k(q),.0),v(k(p),.0),v(k(p),top),v(k(q),top),edge);quad(v(o(p),top),v(o(q),top),v(k(q),top),v(k(p),top),edge)
   }
   for(let j=0;j<4;j++){
    const f=rnd(),g=.12+.86*rnd(),x=a[0]+(b[0]-a[0])*f+(d[0]-a[0])*g,z=a[1]+(b[1]-a[1])*f+(d[1]-a[1])*g
    spots[Math.floor(rnd()*4)].push([x,z,rnd()*6.283,.85+.3*rnd()])
   }
  }
 }
 // 飛び石。植え床の内側に沿って、暗い割り石をすき間を空けて敷く。
 for(let i=30;i<61;i++)for(let j=0;j<4;j++){
  const w=1.78+(j%2)*.46+.08*rnd(),p=inward(i,w),q=inward(i+1,w),f=(Math.floor(j/2)+.5+.12*(rnd()-.5))/2,x=p[0]+(q[0]-p[0])*f,z=p[1]+(q[1]-p[1])*f
  const n=6,t=rnd()*6.283,m=.8+.35*rnd(),s=P.length/3,col=[.225*m,.228*m,.235*m]
  P.push(x,.034,z);C.push(...col)
  for(let k=0;k<n;k++){const a=t+k/n*6.283,r=.23+.07*rnd();P.push(x+r*Math.cos(a),.034,z+r*Math.sin(a));C.push(...col)}
  for(let k=0;k<n;k++)J.push(s,s+1+(k+1)%n,s+1+k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals()
 const ground=new T.Mesh(g,glow(light.material(5,null,[1,1,1],true)));ground.name='中国館の庭の植え床と飛び石';ground.userData.group=48;meshes.push(ground)
 const mat=glow(light.material(5,null,[1,1,1],true));mat.side=T.DoubleSide
 const x=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 for(const list of spots){
  const m=new T.InstancedMesh(culm(),mat,list.length)
  list.forEach(([a,b,r,k],i)=>m.setMatrixAt(i,x.compose(new T.Vector3(a,top-.06,b),q.setFromAxisAngle(up,r),new T.Vector3(k,k,k))))
  m.name='中国館の庭の竹';m.userData.group=48;m.computeBoundingSphere();meshes.push(m)
 }
}
