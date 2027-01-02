// カナダ館（56-0）の裏の棟の屋根。設備の列、縁の白い見切り、排水の目地、白い骨の屋根を足す。
// 根拠: 大阪市の2025年の空中写真（1画素0.25m）。位置と長さは写真から読み、屋根の高さは元の3Dの面（9.59m）に合わせた。
// 設備の高さ1.35m、1台の幅0.95m、上のファンの形、骨の太さは写真で読めず推定。
import * as T from './lib/three.module.min.js'
const X=221,Z=102,a=.765,b=.643,H=9.59
// 列の芯: [奥行きの始まり, 終わり, 横の位置]。棟の向きに沿った座標。
const rows=[[-5.1,-1.6,3.85],[-8,-2.2,6.15],[-9,-2,8.6],[-5.1,-1.8,11.05],[-17.4,-12.2,21]]
export function canadaRoof(scene,light){
 const P=[],C=[],U=[],J=[]
 const world=(u,y,v)=>[X+a*u-b*v,y,Z+b*u+a*v]
 function put(q,c,s=0,t=0){P.push(...world(...q));C.push(...c);U.push(s,t);return P.length/3-1}
 function quad(p,c,s=0){const i=p.map((q,k)=>put(q,c,s,k));for(const t of [0,1,2,0,2,3])J.push(i[t])}
 // 上の面は、uv で中心からの位置を渡してファンの丸を描く。
 function box(u0,u1,y0,y1,v0,v1,side,top,fan){
  const A=[u0,v0],B=[u1,v0],D=[u1,v1],E=[u0,v1]
  for(const [p,q]of [[A,E],[E,D],[D,B],[B,A]])quad([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],side)
  const i=[[A,-1,-1],[E,-1,1],[D,1,1],[B,1,-1]].map(([p,s,t])=>put([p[0],y1,p[1]],top,fan?s+20:0,t))
  J.push(i[0],i[1],i[2],i[0],i[2],i[3])
 }
 for(const [s,e,v]of rows){
  const n=Math.round((e-s)/1),w=(e-s)/n
  box(s-.1,e+.1,H,H+.14,v-.42,v-.30,[.42,.43,.43],[.42,.43,.43]);box(s-.1,e+.1,H,H+.14,v+.30,v+.42,[.42,.43,.43],[.42,.43,.43])
  for(let i=0;i<n;i++)box(s+i*w+.03,s+(i+1)*w-.03,H+.14,H+1.35,v-.38,v+.38,[.66,.66,.64],[.60,.60,.58],true)
 }
 // 縁の見切り。隅は空中写真の4点。
 const edge=[[-31.3,2.2],[-.7,2.2],[-.7,13],null,[-10.9,22.9],[-31.6,22.7],[-31.3,2.2]],rim=[.84,.845,.835]
 const strip=(p,q,w,y0,h,c)=>{
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=(q[0]-p[0])/l*w/2,k=(q[1]-p[1])/l*w/2,o=[[-k,m],[k,-m]]
  const f=(p,j,y)=>[p[0]+o[j][0],y,p[1]+o[j][1]],[y,z]=[].concat(y0).length>1?y0:[y0,y0]
  quad([f(p,0,y+h),f(q,0,z+h),f(q,1,z+h),f(p,1,y+h)],c);quad([f(p,0,y),f(q,0,z),f(q,0,z+h),f(p,0,y+h)],c);quad([f(q,1,z),f(p,1,y),f(p,1,y+h),f(q,1,z+h)],c)
 }
 for(let i=1;i<edge.length;i++)if(edge[i]&&edge[i-1])strip(edge[i-1],edge[i],.26,H,.16,rim)
 // 排水の目地。
 for(const [p,q]of [[[-18.1,2.4],[-18.1,12.6]],[[-18.1,12.6],[-11.8,13.3]]])strip(p,q,.12,H,.02,[.40,.405,.40])
 // 白い骨の屋根。北の高い辺10.33mから南へ下がる元の斜めの面に、縁と5本の骨を載せる。
 const line=(u,v)=>10.33-(v-13)*(10.33-8.28)/15,white=[.87,.875,.865]
 for(const u of [-10.75,-7.5,-4.2,-.95])strip([u,13.1],[u,u<-10?26.4:u<-7?26.9:u<-4?27.4:27.8],u<-10||u>-1?.24:.13,[line(u,13.1),line(u,27)],.10,white)
 for(const v of [13.15,17.9,22.7])strip([-10.8,v],[-.9,v],v<14?.24:.13,line(0,v),.10,white)
 strip([-10.8,26.5],[-.9,27.85],.24,[line(0,26.5),line(0,27.85)],.10,white)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('gloss=.168;',`
    if(U.x>10.){
      vec2 f=vec2(U.x-20.,U.y);float r=length(f),e=max(fwidth(r),.01);
      base*=mix(1.,.30+.16*step(.5,fract(r*7.)),(1.-smoothstep(.84-e,.84+e,r))*(1.-smoothstep(.25,.9,e)*.4));
    }
    gloss=.05;`)
 const mesh=new T.Mesh(g,m);mesh.name='カナダ館の裏の屋根の設備と縁';scene.add(mesh)
}
