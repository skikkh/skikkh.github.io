// 電力館。銀色の膜だけに空の色を返す。既存の外形を残し、実測不明の割付は加えない。
import * as T from './lib/three.module.min.js'
export function powerSkin(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 if(!base||meshes.some(m=>m.name==='E08 銀色の膜'))return
 const {position:p,venue}=base.geometry.attributes,I=base.geometry.index.array
 const P=[],V=[],J=[],remove=[]
 for(let j=0;j<I.length;j+=3){
  let k=0,high=0
  for(;k<3;k++){
   const i=I[j+k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(x<=349||x>=391||z<=-57||z>=-6||y<.08||y>18.09)break
   high=Math.max(high,y)
  }
  if(k!==3||high<4.5)continue
  for(let q=j;q<j+3;q++){
   const i=I[q];J.push(V.length);P.push(p.getX(i),p.getY(i),p.getZ(i));V.push(venue.getX(i))
  }
  remove.push(j)
 }
 if(remove.length!==517)return
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('venue',new T.Uint8BufferAttribute(V,1));geo.setIndex(J)
 const mat=light.material(0,null,[.724,.726,.736],false,true,46)
 // 共有照明・影と会場の時刻を引き継ぎ、写真に焼き付いた別時刻の陰を取り除く。
 mat.fragmentShader=mat.fragmentShader.replace('float b=base.b-base.r;',`
    vec3 env=atmosphere(reflect(-view,n));
    float grazing=1.-sat(dot(n,view));
    base=mix(base,env,(.078+.075*grazing)*(1.-max(after,night)));
    gloss=.102;
    float b=0.;`)
 const item=new T.Mesh(geo,mat);item.name='E08 銀色の膜';item.userData.group=46
 for(const j of remove)I[j+1]=I[j+2]=I[j]
 base.geometry.index.needsUpdate=true;meshes.push(item)
}
