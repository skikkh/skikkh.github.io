// いのちの遊び場 クラゲ館（53-1、館の番号78）。丘の芝、継ぎ目のある膜の屋根、淡い砂色の舗装の道、塗り壁。
// 根拠: 協会の360度実写 225（道の色と手すり）、来場者の写真（美術手帖 insight/30535 の6ページ、昼。春なので芝は枯れ色）と、設計者の完成予想図（夏の緑）。芝は夏の緑にそろえる。
import * as T from './lib/three.module.min.js'
import {applySkin} from './ext-g-skins.js'
import {turfTuft} from './ext-common-s-turf.js'
import {xyz,tri} from './jelly-surface.js'
const label='3-53-0',key='texture2D(tex,U).rgb'
// 元の画像は、どの面がどの素材かを分けるためだけに読む
const green=`${key}.g-${key}.r>.045&&${key}.g-${key}.b>.10`,white=`min(${key}.r,${key}.b)>.86`,grey=`abs(${key}.r-${key}.b)<.05&&${key}.r>.6`,deck=`${key}.r-${key}.b>.07&&${key}.r-${key}.b<.15&&${key}.r>.45&&n.y>.8`,tan=`${key}.r-${key}.b>.12&&${key}.r>.5`,ink=`max(${key}.r,${key}.b)<.16`
const areas=[[green,'turf',[[.28,.33,.19]],.02],[white+'&&n.y>-.05','seamAcross',[[.92,.935,.945],1.0],.12],[white,'paint',[[.95,.95,.95]]],[grey,'concrete',[[.735,.74,.73],1.8,.9]],
 [deck,'paint',[[.636,.60,.525]]],[tan,'paint',[[.605,.51,.424]]],[ink,'paint',[[.05,.06,.095]],.30]]
// 北西の一角だけを別の芝の式で塗り直す行が材質に残っている。丘の芝が途中で色を変えるので、その一角も同じ芝にする
function oneLawn(meshes,name){
 const old='venueGroup==53&&building==78.&&P.x< -8.45&&P.x> -21.32',done=new Set()
 for(const m of meshes)if(m.userData.label===name)for(const t of [m.material].flat())if(!done.has(t)&&t?.fragmentShader?.includes(old)){t.fragmentShader=t.fragmentShader.replace(old,'false');t.needsUpdate=true;done.add(t)}
}
// 斜路と踊り場の床（jelly-surface.js の面）。その上には芝の葉を立てない
function pavedAt(){
 const words=d=>{const r=atob(d);return Array.from({length:r.length/2},(_,i)=>r.charCodeAt(i*2)+r.charCodeAt(i*2+1)*256)}
 const v=words(xyz),t=words(tri),on=new Set(),P=k=>[(v[3*k]-30000)*.01,(v[3*k+2]+80000)*.01] // 10cm升
 for(let i=0;i<t.length;i+=4){const [a,b,c]=[P(t[i]),P(t[i+1]),P(t[i+2])],D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(D)<1e-5)continue
  for(let x=Math.floor(Math.min(a[0],b[0],c[0]));x<=Math.max(a[0],b[0],c[0]);x++)for(let z=Math.floor(Math.min(a[1],b[1],c[1]));z<=Math.max(a[1],b[1],c[1]);z++){
   const X=x+.5-a[0],Z=z+.5-a[1],p=(X*(c[1]-a[1])-Z*(c[0]-a[0]))/D,q=((b[0]-a[0])*Z-(b[1]-a[1])*X)/D;if(p>=-.05&&q>=-.05&&p+q<=1.05)on.add(x*4096+z)}}
 return (x,z)=>on.has(Math.floor(x*10)*4096+Math.floor(z*10))
}
export function jellyNear(meshes,light,mobile){
 const base=meshes.find(m=>m.userData.label===label);if(!base)return
 applySkin(meshes,label,{scale:.19,venues:[78],areas});oneLawn(meshes,label)
 // 芝の面（256×256升、連長を36進で記録）に短い葉の束を立てる
 const runs='6w,2,1dr,2,72,2,72,1,cf,4,70,4,70,3,71,4,70,3,fw,2,6p,4,9,2,6p,4,9,2,6p,4,70,4,70,4,70,4,7d,2,6n,3,c,2,6n,3,c,2,6n,3,71,3,71,3,71,3,2dq,1,73,1,73,1,73'+
  ',1,5ad,i,j,3,5z,j,j,3,5z,j,j,3,5z,j,j,3,5z,j,j,3,i,1,5g,j,j,3,5z,j,j,3,60,i,j,3,60,i,6l,j,6l,j,6l,j,6l,j,6l,j,6l,j,6l,j,6l,j,6m,i,6l,j,6m,i,6m,i,6k,k,'+
  '6k,k,6k,k,6k,k,6k,k,6k,k,6k,k,6k,k,6k,k,6k,k,6k,k,14,1,5f,k,14,1,5f,k,6k,k,6k,1,73,1,1tm,2,72,2,72,2,72,2,72,2,73,1,zi,1,73,1,73,1,73,1,e8,1,sf,1,zj,1'+
  ',zj,1,73,1,73,1,73,1,sg,4,70,1,2,1,70,1,2,2,73,1,e6,1,e4,1,1,1,1,1,6z,1,3,1,73,1,73,1,70,1,73,1,75,1,73,1,yp,2,74,1,2kf,1,z1,6,6y,6,d,1,6k,6,d,1,6k,6,'+
  '6y,6,d,1,6k,6,d,1,6k,6,d,1,6k,6,6y,6,6y,6,6y,6,6y,6,2so,1,73,1,73,1,2cl,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6'+
  'm,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,6m,i,a'
 const on=new Uint8Array(65536);let at=0,v=0;for(const r of runs.split(',')){const n=parseInt(r,36);if(v)on.fill(1,at,at+n);at+=n;v^=1}
 const g=base.geometry,p=g.attributes.position,u=g.attributes.uv,h=g.attributes.venue,I=g.index.array,list=[],per=mobile?6:15
 let s=7731;const rnd=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3()
 const paved=pavedAt();let rest=0
 for(let i=0;i<I.length;i+=3){
  const [a,b,c]=[I[i],I[i+1],I[i+2]];if(a===b||h&&Math.round(h.getX(a))!==78)continue
  const x=(u.getX(a)+u.getX(b)+u.getX(c))/3,y=(u.getY(a)+u.getY(b)+u.getY(c))/3
  if(!on[Math.min(255,Math.floor(y*256))*256+Math.min(255,Math.floor(x*256))])continue
  A.fromBufferAttribute(p,a);B.fromBufferAttribute(p,b);C.fromBufferAttribute(p,c)
  N.crossVectors(B.clone().sub(A),C.clone().sub(A));const area=N.length()/2;if(area<1e-5||N.y<.3*2*area)continue
  rest+=area*per
  while(rest>=1){rest--;let e=rnd(),f=rnd();if(e+f>1){e=1-e;f=1-f}
   const X=A.x+(B.x-A.x)*e+(C.x-A.x)*f,Z=A.z+(B.z-A.z)*e+(C.z-A.z)*f,k=.05+.07*rnd()*rnd(),t=rnd()*6.283
   if(!paved(X+base.position.x,Z+base.position.z))list.push([X,A.y+(B.y-A.y)*e+(C.y-A.y)*f,Z,k,t])}
 }
 if(!list.length)return
 const mat=light.material(5,null,[.95,.76,1.25],true);mat.side=T.DoubleSide
 const mesh=new T.InstancedMesh(turfTuft(9),mat,list.length),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 list.forEach(([x,y,z,k,a],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x+base.position.x,y+base.position.y-.005,z+base.position.z),q.setFromAxisAngle(up,a),new T.Vector3(.17,k,.17))))
 mesh.name='クラゲ館の丘の芝';mesh.userData.group=53;mesh.computeBoundingSphere();meshes.push(mesh)
}
// 遠景の丘。写真の芝、屋根、床、塗り壁を、近景と同じ素材へ
export function jellyFar(lo){
 const lawn=`${key}.g>${key}.r*.97&&${key}.g>${key}.b*1.25`,earth=`${key}.r-${key}.b>.12`
 applySkin(lo,'2-sky-0',{where:'P.x>-28.&&P.x<42.&&P.z>86.&&P.z<136.',plane:'P.xz',areas:[
  [lawn,'turf',[[.28,.33,.19]],.02],[`${key}.r>.85`,'paint',[[.935,.945,.945]],.10],
  [`abs(n.y)>.6&&${key}.r-${key}.b>.05&&${key}.r>.5&&${key}.r<.76`,'paint',[[.636,.60,.525]]],[earth,'paint',[[.605,.51,.424]]]]})
 oneLawn(lo,'2-sky-0')
}
