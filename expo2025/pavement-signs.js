// EXPO WORLDs Co-MYAKU Sign。会期点群に合わせた塗膜の三角形。写真・画像の読込なし。
import * as T from './lib/three.module.min.js'
import {panels} from './pavement-outlines.js'

// 各色は露光の異なる実写と既存の東西ゲートの表示を基準にしたsRGB近似。
const tones=[0xc7202e,0x007eea,0xf6f9fc,0x00c5b6,0xb8e94b,0xe8a9ec,0xff8a31,0xfacf41,0x1465c4,0xff6333,0x9de6ff,0xfff7c4,0xced4d6,0xffec74,0x21d5fc]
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
  // コモンズA前。点群の低明度域と制作元の写真で一致した一枚だけを重ねる。
  // 主溝の角度は極座標400分割での輝度谷。2段の反射差は描画用で鋳造高は未確認。
  {
    const x=154.162,z=-92.015
    const meshPoints=[],meshColors=[],faces=[]
    const section=(a,b,start,end,n,color,lift=0)=>{
      const base=meshPoints.length/3,c=new T.Color(color).convertLinearToSRGB()
      for(let j=0;j<=n;j++){
        const u=start+(end-start)*j/n
        for(const radius of [a,b]){
          const U=x+Math.cos(u)*radius,V=z+Math.sin(u)*radius
          meshPoints.push(U,nav.ground(U,V)+lift,V)
          meshColors.push(c.r,c.g,c.b)
        }
        const p=base+2*j
        if(j<n){
          if(a)faces.push(p,p+2,p+1)
          faces.push(p+1,p+2,p+3)
        }
      }
    }
    const turn=Math.PI*2
    section(0,.332,0,turn,96,0x303b59)
    section(.332,.445,0,turn,96,0xc8bfb3)
    section(0,.011,0,turn,16,0xc9d1db,.00062)
    const angles=[5,20,37,55,72,89,109,124,141,157,174,190,206,223,239,255,271,288,301,320,338,355,371,388,405]
    const arc=v=>.25602+v*turn/400
    for(const mm of [34,60,87,116,145,175,206,235,265,295]){
      const r=mm*.001
      if(mm<80){section(r-.007,r+.007,0,turn,36,0xa6afc9,.00062);continue}
      const stride=mm<110?2:1
      for(let i=0;i<24;i+=stride){
        const a=arc(angles[i])+.006/r,b=arc(angles[i+stride])-.006/r
        if(mm<206){
          section(r-.008,r+.008,a,b,3,0xa8adc0,.00062)
        }else{
          section(r-.009,r+.009,a,(a+b)*.5-.003/r,2,0xc3c5d5,.00062)
          section(r-.009,r+.009,(a+b)*.5+.003/r,b,2,0xc3c5d5,.00062)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(meshPoints,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(meshColors,3))
    geo.setIndex(faces)
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,paint)
    mesh.name='コモンズA前の丸蓋'
    mesh.visible=false
    group.add(mesh)
    sites.push({mesh,x,z,d2:36*36})
  }
  return p=>{
    group.visible=p.y<58
    if(group.visible)for(const {mesh,x,z,d2} of sites)mesh.visible=(x-p.x)**2+(z-p.z)**2<d2
  }
}
