// 077　既存の階段はそのまま。壁面に映り込んだ別位置の階段、街灯、容器を外す。
import * as T from './lib/three.module.min.js'
export function nordicExit(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-59-0'),name='P36 裏面の壁と建具'
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,venue}}=base.geometry,I=index.array
 const x=81.002495,z=161.588211,s=.285263844,c=-.958449028
 const doors=[[1.563,2.622,.267,2.655],[15.368,16.28,.267,2.359],[12.772,14.78,3.804,6.382],[20.512,21.542,.243,2.711]]
 const remove=[],P=[],C=[],J=[],doorCount=[0,0,0,0]
 let area=0,contact=0,count=0
 function point(u,y,d,col){
  P.push(x+c*u+s*d,y,z+c*d-s*u);C.push(...col)
 }
 for(let j=0;j<I.length;j+=3){
  const t=[]
  for(let k=0;k<3;k++){
   const v=I[j+k],X=p.getX(v)-x,Z=p.getZ(v)-z,u=X*c-Z*s,d=X*s+Z*c
   if(Math.abs(d)>.002||u<-.003||u>23.15)break
   t.push([u,p.getY(v),d])
  }
  if(t.length!==3)continue
  const [a,b,e]=t,half=((b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0]))*.5
  // 壁と同一面で奥を向く階段側板の取付面。厚みの面と踏板は残す。
  if(half<-.009&&t.every(([u,y])=>u>3.67&&u<19.54&&y>.2&&y<8.702)
    &&(t.every(([u])=>u>8)||t.every(([,y])=>y>5))){
   contact-=half;count++;remove.push(j);continue
  }
  if(half<=.01)continue
  area+=half;remove.push(j)
  const i=doors.findIndex(([l,r,y,h])=>t.every(([u,v])=>u>=l-.002&&u<=r+.002&&v>=y-.002&&v<=h+.002))
  if(i>=0){doorCount[i]++;continue}
  const n=P.length/3;J.push(n,n+1,n+2)
  for(const [u,y,d] of t){
   // 上部の淡い面と下部の暗い壁。材料の色域は外階段と影を除外した測点から。
   const f=Math.min(1,Math.max(0,(y-1.2)/7.6))
   point(u,y,d,[.088+.038*f,.081+.029*f,.078+.027*f])
  }
 }
 if(remove.length!==79||count!==25||Math.abs(contact-5.6563)>.008||Math.abs(area-202.896)>.03||doorCount.some(n=>n!==2))return
 function panel(l,r,a,b,depth,col,sides=[0,1,2,3],inside=-1){
  const corners=[[l,a],[r,a],[r,b],[l,b]]
  function quad(vs){
   const k=P.length/3
   for(const v of vs)point(...v,col)
   J.push(k,k+1,k+2,k,k+2,k+3)
  }
  quad(corners.map(v=>[...v,depth]))
  for(const j of sides){
   const v=corners[j],w=corners[(j+1)%4]
   const back=j===inside?.017:-.001
   quad([[...v,depth],[...v,back],[...w,back],[...w,depth]])
  }
 }
 const edge=[.066,.069,.076],leaf=[.115,.12,.134]
 for(const [l,r,y,h]of doors){
  const w=.044
  panel(l,l+w,y,h,.04,edge,[0,1,2,3],1);panel(r-w,r,y,h,.04,edge,[0,1,2,3],3)
  panel(l+w,r-w,h-w,h,.04,edge,[0,2],0)
  panel(l+w,r-w,y,h-w,.017,leaf,[0])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(I[remove[0]])),1))
 g.setIndex(J);g.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true,true,59)
 // 原面のうち階段と街灯を除く場所の明暗差。高さと幅の標本を繰り返さず補間。
 const tone=[-4,-8,-22,-4,-10,-15,-6,-13,6,-7,-18,5,-9,-23,3,-12,-23,9,-14,-23,10,23,-4,1,23,23,-2,-8,23,0,-23,23,1,-23,20,1,1,22,6,13,23,8,18,1,2,22,-11,0,22,-8,-9,11,-7,-15,1,-9,-8,-4,-6,0,-23,-7,1,-23,-9,8,7,-3,11,23,6,9,23,10,8,-16,18,6,-23,23,6,-21,23,10,16,-3,16,16,-23,20,-3,-23,-3,-10,-14,-23,-11,-8,-16,-5,-5,-13,7,-6,-23,16,-6,-23,20,-9,-23,14,-13,-9,-4,-5,-5,-20,10,1,-23,9,11,-23,7,23,-13,3,21,16,-2,12,23,-6,3,23,-6,-1,1,2,-4,-4,8,-5,9,7,-5,23,1,-5,13,-2,-4,-22,1,-4,-23,5,-8,-23,5,-10,-23,-8,-3,-21,-18,5,5,-13,8,18,-6,12,19,-5,2,15,1,-10,7,7,-6,6,7,-6,10,8,-9,5,10,-13,6,10,-5,-4,2,8,-8,2,13,-6,1,10,6,-4,3,2,-3,2,3,1,0,3,-3,3,-2,-3,2,-14,-5,-1,-23,1,-5,-23,1,-6,-18,-1,-1,7,-1,5,7,1,11,3,-2,14,12,-2,-4,17,-6,-8,18,-4,-8,23,0,-7,-2,-4,-5,-23,2,-3,-23,4,-9,-1,2,0,18,-1,14,14,3,14,18,8,7,19,7,3,1,2,5,8,-1,3,11,-7,-3,-2,-12,-2,-7,-16,-1,-9,-9,-4,-23,12,-4,-23,17,-5,-2,21,-7,-1,11,-7,9,-1,1,23,-15,5,10,-22,9,-14,-13,8,-23,-3,8,-23,18,11,23,15,12,23,-5,-2,4,-8,-15,-1,-2,-23,-6,-5,-16,-12,2,-1,-23,4,-1,-23,6,-1,-14,8,3,-8,7,5,14,-2,-3,14,7,-6,8,4,2,-5,-4,2,-13,0,1,11,5,0,22,0,1,21,-7,2,1,-8,3,-6,-10,1]
 const bytes=new Uint8Array(512).fill(255)
 for(let i=0;i<384;i++)bytes[i+Math.floor(i/3)]=128+tone[i]
 const profile=new T.DataTexture(bytes,128,1)
 profile.magFilter=T.LinearFilter
 profile.minFilter=T.LinearMipmapLinearFilter
 profile.generateMipmaps=true;profile.needsUpdate=true
 mat.uniforms.tex={value:profile}
 mat.addEventListener('dispose',()=>profile.dispose())
 mat.fragmentShader=mat.fragmentShader.replace('float b=base.b-base.r;',`
   vec2 pt=P.xz-vec2(81.002495,161.588211);
   float u=dot(pt,vec2(-.95844903,-.28526384));
   vec2 plank=texture2D(tex,vec2(P.y/8.829,.5)).rg;
   float upper=texture2D(tex,vec2((u-6.321)/10.353,.5)).b;
   if(P.y>8.829&&P.y<11.84&&u>6.321&&u<16.674){
    base=vec3(.185,.167,.153)*(upper*(255./128.));
   }else if(dot(pt,vec2(.28526384,-.95844903))<.002){
    // 立面1。板の明暗は既存の高さ標本から取り、境界に近いところだけ微細な凹凸を反映。
    float f36=smoothstep(4.,17.,u);
    float grain36=mix(plank.r,plank.g,f36);
    float step36=.5/128.;
    vec2 left36=texture2D(tex,vec2(P.y/8.829-step36,.5)).rg;
    vec2 right36=texture2D(tex,vec2(P.y/8.829+step36,.5)).rg;
    float edge36=mix(right36.r-left36.r,right36.g-left36.g,f36);
    base*=grain36*(255./128.)*clamp(1.+edge36*1.26,.84,1.12);
    gloss=clamp(.025-.08*abs(edge36),.01,.025);
   }
   float b=base.b-base.r;`)
 const m=new T.Mesh(g,mat);m.name=name;m.userData.group=59
 for(const j of remove)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;meshes.push(m)
}
