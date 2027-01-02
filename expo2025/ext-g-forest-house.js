import * as T from './lib/three.module.min.js'

// いのちのあかしの「森の集会所」（棟50）を離れて見る形。区域G。
// 元の離れた形は点を間引いた網で、柱がねじれ、窓が黒い板だった。実物は木の柱と硝子で奥まで見通せる。
// 柱、桁、床、昇降機の囲いの位置は、近い形（hall-x08-forest.js）と同じ値。色は撮影者3人の写真で確かめた。
// r は南向き、q は西向き
const c=.20116687880864817,s=.9795569850041327,r0=-35.31530732178766,q0=20.350477649096423
const roof=q=>8.70-Math.abs(q-6.04)*.2392
const wood=[[.34,.268,.205],[.40,.325,.255],[.285,.215,.16],[.36,.265,.19]],zinc=[.47,.49,.50],pale=[.45,.35,.245],deck=[.47,.345,.235],board=[.50,.375,.245],red=[.20,.055,.040],white=[.56,.56,.53],sash=[.42,.43,.39],grey=[.52,.51,.485]
export function forestHouseFar(lo,light,scene){
 const old=lo.filter(m=>m.userData.label==='2-sky-3'&&m.userData.group==50);if(!old.length)return 0
 // 屋根の板だけを残す。頂点が全部、屋根の外周か棟にある三角
 let cut=0
 for(const m of old){const p=m.geometry.attributes.position,ix=m.geometry.index.array
  for(let j=0;j<ix.length;j+=3){let inside=true,kept=true
   for(let k=0;k<3;k++){const i=ix[j+k],x=p.getX(i),z=p.getZ(i),r=x*c+z*s-r0,q=z*c-x*s-q0
    if(r<-1||r>24.3||q<-1||q>13.1)inside=false
    if(Math.min(Math.abs(r),Math.abs(r-23.23))>.07||Math.min(Math.abs(q),Math.abs(q-6.04),Math.abs(q-12.08))>.07||p.getY(i)<7.2)kept=false}
   if(inside&&!kept){ix[j+1]=ix[j+2]=ix[j];cut++}}
  m.geometry.index.needsUpdate=true}
 if(!cut)return 0
 const P=[],N=[],K=[],J=[]
 const quad=(a,n,k)=>{const o=P.length/3;for(const [r,y,q] of a){const u=r+r0,v=q+q0;P.push(u*c-v*s,y,u*s+v*c);N.push(n[0]*c-n[2]*s,n[1],n[0]*s+n[2]*c);K.push(...k)}
  // 表の向きを法線に合わせる
  const A=a[0],B=a[1],C=a[2],e=[0,1,2].map(i=>B[i]-A[i]),f=[0,1,2].map(i=>C[i]-A[i]),d=(e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2]
  d>0?J.push(o,o+1,o+2,o,o+2,o+3):J.push(o,o+2,o+1,o,o+3,o+2)}
 const box=(k,a,z,y,t,p,q)=>{
  quad([[a,y,p],[z,y,p],[z,t,p],[a,t,p]],[0,0,-1],k);quad([[a,y,q],[z,y,q],[z,t,q],[a,t,q]],[0,0,1],k)
  quad([[a,y,p],[a,y,q],[a,t,q],[a,t,p]],[-1,0,0],k);quad([[z,y,p],[z,y,q],[z,t,q],[z,t,p]],[1,0,0],k)
  if(t-y<2){quad([[a,t,p],[z,t,p],[z,t,q],[a,t,q]],[0,1,0],k);quad([[a,y,p],[z,y,p],[z,y,q],[a,y,q]],[0,-1,0],k)}}
 let n=0
 const post=(r,q,y=-.03,t=7.06)=>box(wood[n++*7%4],r-.068,r+.068,y,t,q-.068,q+.068)
 const metal=(a,z,p,q,y,t)=>box(zinc,a,z,y,t,p,q)
 // 東の列、北と南の妻、西の列
 for(const r of [.56,2.38,4.20,6.03,7.85,9.67,11.49,13.31,15.13,16.95,18.78,20.60,22.65])post(r,1.08)
 for(const a of [6.09,7.69,7.91,9.51,9.73,11.33,11.55,13.15,13.37,14.97])metal(a,a+.10,1.02,1.14,0,7.04)
 for(const [q,y,t] of [[1.99,3.82,7.18],[2.85,-.03,3.56],[3.72,-.03,7.18],[4.65,-.03,7.18],[5.57,.07,3.46],[6.49,3.92,7.08],[7.36,.07,7.08],[8.28,.07,7.08],[9.64,-.03,7.18],[11,-.03,7.18]])post(.56,q,y,t)
 for(const [q,y,t] of [[4.71,.07,7.08],[5.41,.07,3.46],[5.63,.07,3.46],[6.33,3.92,7.08],[6.55,3.92,7.08],[7.20,.07,7.08],[7.42,.07,7.08],[8.12,.07,7.08],[8.34,.07,7.08],[9.48,.07,7.08]])metal(.50,.62,q,q+.10,y,t)
 for(const [q,y] of [[2.01,3.82],[3.79,-.03],[5.625,.07],[7.46,.07],[9.29,.07],[11,-.03]])post(22.65,q,y,7.1)
 for(const q of [3.85,5.465,5.685,7.30,7.52,9.13,9.35,10.84])metal(22.59,22.71,q,q+.10,.07,7.06)
 const west=[4.2,6.02,7.84,9.66,11.48,13.31,15.13,16.95]
 for(const r of [1.49,3.27])post(r,11,3.04);for(const r of [18.77,20.60])post(r,11);for(const r of west)post(r,11)
 for(const r of west)post(r,3.64)
 // 桁と2階の床の縁
 for(const [y,t] of [[7.06,7.33],[3.19,3.31]]){box(wood[0],.5,22.71,y,t,1.02,1.14);box(wood[0],.5,22.71,y,t,10.94,11.06);box(wood[0],.5,.62,y,t,1.14,10.94);box(wood[0],22.59,22.71,y,t,1.14,10.94)}
 box(pale,.5,22.71,3.56,3.80,1.07,1.144);box(pale,.5,.62,3.56,3.82,1.14,10.94);box(pale,22.59,22.71,3.56,3.82,1.14,10.94);box(wood[2],4.14,17.01,3.654,3.774,10.94,11.06);box(pale,17.01,22.59,3.56,3.80,10.94,11.06)
 // 2階の床。東の通路、北の昇り口、南の広がり
 for(const [a,z,p,q] of [[.62,22.59,1.14,3.62],[.62,4.1,3.62,4.95],[17.02,22.59,3.62,10.94]]){quad([[a,3.835,p],[z,3.835,p],[z,3.835,q],[a,3.835,q]],[0,1,0],deck);quad([[a,3.545,p],[z,3.545,p],[z,3.545,q],[a,3.545,q]],[0,-1,0],board)}
 // 踊り場、上の床、階段の3つの斜め
 for(const [a,z,p,q,y] of [[.62,4.12,7.6,10.94,2.26],[.62,4.12,6.9,10.94,4.90]])box(pale,a,z,y-.22,y,p,q)
 for(const [a,z,p,y,q,t] of [[2.5,4.07,4.55,.02,7.98,2.26],[.69,2.25,7.56,2.26,4.98,3.83],[2.5,4.07,4.63,3.83,6.35,4.90]])for(const [d,m] of [[0,1],[-.24,-1]]){const h=Math.hypot(t-y,q-p);quad([[a,y+d,p],[z,y+d,p],[z,t+d,q],[a,t+d,q]],[0,m*Math.abs(q-p)/h,-m*(t-y)/h*Math.sign(q-p)],wood[2])}
 // 屋根の裏の野地板、登り梁、赤い鉄の小屋組
 for(const [p,q] of [[.02,6.04],[6.04,12.06]]){
  quad([[.02,roof(p)-.06,p],[23.2,roof(p)-.06,p],[23.2,roof(q)-.06,q],[.02,roof(q)-.06,q]],[0,-1,0],board)
  for(const r of [.56,2.38,...west,18.78,20.60,22.65]){const a=p<1?1.0:6.04,b=p<1?6.04:11.08
   for(const [e,m] of [[r-.05,-1],[r+.05,1]])quad([[e,roof(a)-.24,a],[e,roof(b)-.24,b],[e,roof(b)-.06,b],[e,roof(a)-.06,a]],[m,0,0],wood[2])
   quad([[r-.05,roof(a)-.24,a],[r+.05,roof(a)-.24,a],[r+.05,roof(b)-.24,b],[r-.05,roof(b)-.24,b]],[0,-1,0],wood[2])}}
 for(const r of [.56,22.65])for(const q of [3.84,6.04,8.24])box(wood[1],r-.066,r+.066,7.33,roof(q)-.2,q-.066,q+.066)
 for(const r of west){box(red,r-.035,r+.035,7.02,7.10,3.7,10.9);box(red,r-.035,r+.035,3.86,3.93,3.7,10.9);box(red,r-.035,r+.035,3.40,3.47,3.7,10.9)}
 // 古い建具。東は両階、西は桟のある5区画。下の段は白い板
 const bars=(a,z,y,t,q,m)=>{for(let j=0;j<=m;j++){const x=a+(z-a)*j/m;box(sash,x-.018,x+.018,y,t,q-.02,q+.02)}for(const h of [y,(y+t)/2,t])box(sash,a,z,h-.022,h+.022,q-.02,q+.02)}
 for(let i=0;i<7;i++){const a=west[i]+.07,z=west[i+1]-.07
  if(i&&i<6)box(white,a,z,.13,.90,3.62,3.64);bars(a,z,.95,1.90,3.63,6);bars(a,z,2.25,3.04,3.63,6)
  box(white,a,z,4.70,5.10,3.62,3.64);bars(a,z,5.14,5.62,3.63,6);bars(a,z,5.78,6.42,3.63,6)
  if(i!==1&&i!==6){bars(a,z,.735,1.81,10.98,6);bars(a,z,1.90,2.96,10.98,6);if(i!==2){bars(a,z,4.53,5.69,10.98,6);bars(a,z,5.78,6.90,10.98,6)}}}
 // 土間と昇降機の囲い、入口の横の壁
 quad([[.5,.012,1.02],[22.71,.012,1.02],[22.71,.012,11.06],[.5,.012,11.06]],[0,1,0],[.46,.455,.435])
 box(grey,17.0,20.09,0,7.22,3.82,6.48)
 const g=new T.BufferGeometry()
 for(const [k,a,z] of [['position',P,3],['normal',N,3],['color',K,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,z))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J)
 const m=new T.Mesh(g,light.material(17,null,[1,1,1],true));m.name='森の集会所の離れた形';m.castShadow=m.receiveShadow=true;m.userData.group=50;m.userData.cut=cut;lo.push(m);scene.add(m)
 return J.length/3
}
