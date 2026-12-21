// 会期画像で確認した前庭庇の線模様を共有Canvasに生成。柄・支持方法は近似。
import * as T from './lib/three.module.min.js'
export function emiratesFabric(root,light,rows){
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const c=cv.getContext('2d');if(!c)return
 c.fillStyle='#2c2926';c.fillRect(0,0,512,512)
 let seed=2825;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // 幅の異なる淡い繊維を帯ごとに傾け、途中を途切れさせる。実物の編み方ではない。
 for(let band=0;band<4;band++){
  const y0=band*128,dir=band%2?1:-1
  c.save();c.beginPath();c.rect(0,y0,512,128);c.clip()
  for(let i=-50;i<220;i++){
   const start=i*3.2+(rand()-.5)*1.8,dy=dir*(.42+(rand()-.5)*.06)
   c.strokeStyle=`rgba(216,205,183,${.36+.53*rand()})`;c.lineWidth=.45+rand()*1.35
   for(let k=0;k<7;k++){
    if(rand()<.13)continue
    const y=y0+k*20-5,end=Math.min(y0+128,y+13+rand()*10),jitter=(rand()-.5)*2
    c.beginPath();c.moveTo(start+dy*(y-y0)+jitter,y);c.lineTo(start+dy*(end-y0)+(rand()-.5)*2,end);c.stroke()
   }
  }
  // 太帯は一本の白線ではなく、間隔の揺らいだ繊維の束として表す。
  for(let n=0;n<4;n++){
   const base=42+n*132+(rand()-.5)*22
   for(let j=0;j<16;j++){
    const x=base+j*1.25+(rand()-.5)*2
    c.strokeStyle=`rgba(220,209,186,${.20+.38*rand()})`;c.lineWidth=.5+rand()
    c.beginPath();c.moveTo(x,y0);c.lineTo(x-dir*(42+rand()*12),y0+128);c.stroke()
   }
  }
  c.restore()
 }
 const tex=new T.CanvasTexture(cv);tex.anisotropy=2
 root.updateMatrix();const inv=root.matrix.clone().invert(),pos=[],uv=[]
 const p=(r,k,u,v)=>{
  const a=rows[r][k],b=rows[r][k+1],d=rows[r+1][k],e=rows[r+1][k+1]
  const x=(1-v)*((1-u)*a[0]+u*b[0])+v*((1-u)*d[0]+u*e[0])
  const z=(1-v)*((1-u)*a[1]+u*b[1])+v*((1-u)*d[1]+u*e[1])
  return new T.Vector3(x,2.86-.055*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),z).applyMatrix4(inv).toArray()
 }
 for(let r=0;r<2;r++)for(let k=0;k<5;k++)for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const u=i/8,v=j/8,U=(i+1)/8,V=(j+1)/8,A=p(r,k,u,v),B=p(r,k,U,v),C=p(r,k,U,V),D=p(r,k,u,V)
  pos.push(...A,...B,...C,...C,...D,...A)
  const map=(x,y)=>[(k+r)%2?1-x:x,(k%3===1)?1-y:y]
  uv.push(...map(u,v),...map(U,v),...map(U,V),...map(U,V),...map(u,V),...map(u,v))
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 const m=light.material(0,tex,[1,1,1]);m.addEventListener('dispose',()=>tex.dispose())
 m.fragmentShader=m.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
  result=mix(result,base*mix(vec3(1.03,.98,.91),vec3(.38,.32,.27),night),mix(.68,.35,night));
  if(any(isnan(result))`)
 const mesh=new T.Mesh(g,m);mesh.name='P18 前庭の布庇';root.add(mesh)
}
