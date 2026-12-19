// Kaze-25〜28。歩道から白膜の角を回り、庇の奥の戸まで。
// s は折面の端に沿う距離、t は通路側を正、戸は t=-4.5 m。
import * as T from './lib/three.module.min.js'
import {along,buildPart,side,length} from './wind-forms.js'
const r=Math.hypot(1,.18)
const at=(s,t)=>[-19.445-(s-.18*t)/r,157.70+(.18*s+t)/r]
// 元の立面4三角形のうち戸を塞ぐ範囲のみ切り分け、外周の写真座標と照明区分を維持。
function recess(base,part){
 const {attributes:{position:p,uv,venue},index}=base.geometry
 const I=index.array,faces=[984,985,1000,1001],P=[],U=[],V=[]
 function read(i){
   const j=I[i],x=p.getX(j),z=p.getZ(j),[a,b]=along(x,z)
   return [(-a-19.445+.18*(b-157.7))/r,p.getY(j),x,z,uv.getX(j),uv.getY(j),venue.getX(j)]
 }
 function emit(v){
   for(let j=2;j<v.length;j++)for(const q of [v[0],v[j-1],v[j]]){
     P.push(q[2],q[1],q[3]);U.push(q[4],q[5]);V.push(q[6])
   }
 }
 const ref=[[2.294,.91],[6.413,12.62],[36.001,.95],[35.099,10.08],[36.001,-.02],[2.294,-.02]]
 const order=[0,1,2,3,2,1,0,2,4,0,4,5]
 for(const [j,n] of faces.entries()){
   let v=[0,1,2].map(k=>read(n*3+k))
   for(let i=0;i<3;i++){
     const [s,y]=ref[order[j*3+i]]
     if(Math.abs(v[i][0]-s)>.025||Math.abs(v[i][1]-y)>.025)return
   }
   for(const [k,x,sign]of [[0,26.36,1],[0,34.67,-1],[1,3.56,-1]]){
     const inside=[],outside=[]
     for(let i=0;i<v.length;i++){
       const a=v[i],b=v[(i+1)%v.length],l=(a[k]-x)*sign,h=(b[k]-x)*sign
       ;(l>0?inside:outside).push(a)
       if((l>0)!==(h>0)){
         const c=a.map((f,t)=>f+(b[t]-f)*l/(l-h))
         c[6]=a[6];inside.push(c);outside.push(c)
       }
     }
     emit(outside);v=inside
   }
   // 切断辺そのものから見込み面を戻す。既存の傾斜を越えて外側へ黒壁が出ない。
   const mouth=q=>[...along(q[2],q[3]),q[1]]
   const back=q=>[...at(25.58+(q[0]-26.36)*(34.82-25.58)/(34.67-26.36),-4.572),q[1]]
   for(let i=0;i<v.length;i++){
     const a=v[i],b=v[(i+1)%v.length]
     if((Math.abs(a[1]-3.56)<1e-5&&Math.abs(b[1]-3.56)<1e-5)||
        (Math.abs(a[0]-b[0])<1e-5&&(Math.abs(a[0]-26.36)<1e-5||Math.abs(a[0]-34.67)<1e-5))){
       part.polygon([mouth(a),mouth(b),back(b),back(a)],0x343a44)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.computeBoundingSphere()
 const outer=new T.Mesh(g,base.material)
 outer.name='029 西端の戸の左右と上の既存面';outer.userData.group=25
 for(const n of faces)I[n*3+1]=I[n*3+2]=I[n*3]
 index.needsUpdate=true
 return outer
}
function doorway(p){
 const inner=0x343a44,frame=0xb3bcc4,trim=0x848e9b,grey=0xcbd2da
 const strip=(l,b,y,h,t,w,k=frame)=>p.bar(at(l,t),at(b,t),y,h,w,k)
 const post=(s,width,y,h,t,w,col=frame)=>strip(s-width*.5,s+width*.5,y,h,t,w,col)
 // 既存のひさし・支柱はそのまま。膜の奥へ側面を折り返す。
 p.wall(at(25.57,-4.56),at(34.84,-4.56),-.036,3.97,inner)
 const cuts=[25.61,26.584,27.667,28.749,29.672,29.777,29.961,30.957,31.937,32.051,32.836,34.8]
 for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i]
   if(b-a<.21)continue
   const edge=i===1||i===cuts.length-1
   for(const [y,h,c]of [[.021,1.089,edge?0x505e67:0x758491],[1.089,2.147,edge?0x4a5761:0x627381]]){
     p.wall(at(a,-4.504),at(b,-4.504),y,h,c,24)
   }
   for(const [y,h] of [[.007,.078],[1.063,1.132],[2.093,2.151]])strip(a,b,y,h,-4.468,.06,edge?trim:frame)
 }
 for(const s of cuts.slice(1,-1))post(s,.069,.004,2.143,-4.456,.078)
 strip(25.58,34.8,2.146,2.179,-4.47,.114,trim)
 // 二組の両開き戸。左右の召合せと取っ手。
 for(const x of [28.749,30.957]){
   post(x,.012,.04,2.106,-4.413,.012,inner)
   for(const side of [-1,1]){
     const s=x+side*.058
     post(s,.019,.673,1.118,-4.363,.024,trim)
     for(const y of [.717,1.058])post(s,.034,y,y+.02,-4.404,.084,inner)
   }
 }
 // 手前の小掲示。台座と白板の範囲まで。UIの文字・絵は含めない。
 strip(29.12,29.684,.353,1.452,-2.685,.046,0xbbbcc0)
 for(const s of [29.156,29.65]){
   post(s,.026,.027,.432,-2.68,.028,trim)
   p.bar(at(s,-2.847),at(s,-2.478),-.004,.035,.056,inner)
 }
 const stations=[[26.62,-1.23],[28.71,-1.52],[30.25,-1.37],[31.75,-1.34],[32.98,-1.87]]
 for(let i=0;i<stations.length;i++){
   const v=at(...stations[i])
   p.round(v,-.011,.058,.145,.138,0x1e2026,12)
   p.round(v,.058,.111,.138,.069,0x282930,12)
   p.round(v,.111,.859,.027,.027,grey,8)
   p.round(v,.859,.883,.041,.042,grey,8)
   p.round(v,.883,.914,.042,.021,grey,8)
   if(!i)continue
   const u=at(...stations[i-1]),f=side(u,v),len=length(u,v)
   const h=t=>.833-.243*len*t*(1-t)
   for(let j=0;j<6;j++){
     const a=j/6,b=(j+1)/6
     p.bar(f(a*len),f(b*len),h(a),h(a)+.016,.014,grey,0,h(b)-h(a))
   }
 }
}
// 実写270-4、271-0、273-2の白管。外周の白い縁、砕石、路面の形状は地面側で保持。
function tube(p){
 function row(a,b,marks){
   const lines=side(a,b),L=length(a,b)
   const ring=(x,y,R,c)=>{
     const node=(s,i)=>[...lines(s,R*Math.cos(i*Math.PI/5)),.192+R*Math.sin(i*Math.PI/5)]
     for(let i=0;i<10;i++)p.polygon([node(x,i),node(y,i),node(y,i+1),node(x,i+1)],c)
   }
   ring(0,L,.063,0xdbdee5)
   for(const s of marks)ring(s-.028,s+.028,.0665,0x4a4c55)
   for(let t=.49;t<L;t+=1.031)p.round(lines(t),-.005,.139,.014,.014,0xa5adb6,6)
   for(const x of [0,L]){
     const cap=Array.from({length:10},(_,i)=>[...lines(x,.063*Math.cos(i*Math.PI/5)),.192+.063*Math.sin(i*Math.PI/5)])
     p.polygon(cap,0x696b74)
   }
 }
 const c=at(.026,-.127),j=at(26.044,-.127)
 row([-19.229,135.34],c,[7.65,9.66,11.66,14.81,17.08,19.49,21.86])
 row(c,j,[21.65,23.94])
 row(j,at(26.044,-1.80),[])
}
export function cityEntrance(base,mat){
 const p=buildPart(),exterior=recess(base,p)
 if(!exterior)return []
 doorway(p);tube(p)
 const doors=p.mesh(mat,'029 西端の戸、腰桟、黒い台座と白い管')
 doors.userData.group=25
 return [exterior,doors]
}
