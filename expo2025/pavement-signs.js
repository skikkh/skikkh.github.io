// EXPO WORLDs Co-MYAKU Sign。会期点群に合わせた塗膜の三角形。写真・画像の読込なし。
import * as T from './lib/three.module.min.js'
import {panels} from './pavement-outlines.js'

// 各色は露光の異なる実写と既存の東西ゲートの表示を基準にしたsRGB近似。
const tones=[0xc7202e,0x007eea,0xf6f9fc,0x00c5b6,0xb8e94b,0xe8a9ec,0xff8a31,0xfacf41,0x1465c4,0xff6333,0x9de6ff,0xfff7c4,0xced4d6,0xffec74]
const inks=tones.map(k=>new T.Color(k).convertLinearToSRGB())
export function pavementSigns(scene,light,nav){
  const paint=light.material(1,null,[1,1,1],true)
  paint.fragmentShader=paint.fragmentShader.replace('vitrified=(1.-max(leafCover,green))',
    'base=col*(.921+.127*sampleGrit.r+.052*luma(base));\n    vitrified=(1.-max(leafCover,green))')
  paint.polygonOffset=true
  paint.polygonOffsetFactor=-1
  paint.polygonOffsetUnits=-2
  const group=new T.Group()
  group.name='会場の路面サイン'
  scene.add(group)
  const sites=panels.map(([name,x,z,r,body])=>{
    // 中心からのmm差。面単位の色番号、頂点の組、三角形の添字を順に読む。
    const raw=atob(body)
    const buf=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer)
    let off=0
    const read=()=>{const n=buf.getUint16(off,true);off+=2;return n}
    const xyz=[],rgb=[],ind=[]
    while(off<buf.byteLength){
      const color=inks[read()],n=read(),m=read(),base=xyz.length/3
      for(let i=0;i<n;i++){
        const u=x+(read()-32768)*.001,v=z+(read()-32768)*.001
        xyz.push(u,nav.ground(u,v),v)
        rgb.push(color.r,color.g,color.b)
      }
      for(let j=0;j<3*m;j++)ind.push(read()+base)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(ind)
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,paint)
    mesh.name=name
    mesh.visible=false
    group.add(mesh)
    return {mesh,x,z,d2:(r+70)**2}
  })
  return p=>{
    group.visible=p.y<58
    if(group.visible)for(const {mesh,x,z,d2} of sites)mesh.visible=(x-p.x)**2+(z-p.z)**2<d2
  }
}
