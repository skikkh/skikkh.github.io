// EXPO WORLDs Co-MYAKU Sign。会期点群に合わせた塗膜の三角形。写真・画像の読込なし。
import * as T from './lib/three.module.min.js'
import {deckMarks} from './deck-outlines.js'
import {panels} from './pavement-outlines.js'

// 各色は露光の異なる実写と既存の東西ゲートの表示を基準にしたsRGB近似。
const tones=[0xc7202e,0x007eea,0xf6f9fc,0x00c5b6,0xb8e94b,0xe8a9ec,0xff8a31,0xfacf41,0x1465c4,0xff6333,0x9de6ff,0xfff7c4,0xced4d6,0xffec74,0x21d5fc,0xff5629,0xffac46,0xff952e]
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
  const sites=panels.concat(deckMarks).map(([name,x,z,r,vertices,indices,body],index)=>{
    // 森北の給水器前。公式370-0/2と点群で東寄りの2つが明るい。補間は描画時の視線によらず固定。
    const water=name==='みずのみば往路'
    const palette=water?inks.slice():inks
    const east=water?[]:null
    if(water){
      for(const [n,main,end] of [[14,0x1473ff,0x5989ff],[2,0x7b96ff,0x86a0ff],[1,0x005ed3,0x4579c9]]){
        palette[n]=new T.Color(main).convertLinearToSRGB()
        east[n]=new T.Color(end).convertLinearToSRGB()
      }
    }
    const roof=index>=panels.length
    const floor=roof?(name==='ゆうひ'?nav.sky.high:nav.sky.slab):nav.ground
    // 面ごとの色、点数と三角形数。座標はミリ単位で、添字も直前からの差を読む。
    const raw=atob(body)
    const xyz=new Float32Array(vertices*3),rgb=new Float32Array(vertices*3)
    const ind=new Uint16Array(indices)
    let off=0,v=0,i=0
    function read(){
      let k=0,b,shift=0
      do{
        if(off>=raw.length||shift>21)throw Error(name+'の路面データ')
        b=raw.charCodeAt(off++)
        k|=(b&127)<<shift
        shift+=7
      }while(b&128)
      return k
    }
    function delta(){const k=read();return (k>>>1)^-(k&1)}
    while(off<raw.length){
      const tone=read(),color=palette[tone],n=read(),m=read(),base=v/3
      if(!color||!n||!m||v+n*3>xyz.length||i+m*3>indices)throw Error(name+'の面数')
      const tint=east?.[tone]
      let sx=0,sz=0,vertex=0
      for(let j=0;j<n;j++){
        sx+=delta();sz+=delta()
        const u=x+sx*.001,w=z+sz*.001,y=floor(u,w)
        if(!Number.isFinite(y))return null
        xyz[v]=u;xyz[v+1]=y;xyz[v+2]=w
        if(tint){
          const t=T.MathUtils.clamp(tone===1?(u-9.91)/3.02:(u-11.56)/1.31,0,1)
          rgb[v]=color.r+(tint.r-color.r)*t
          rgb[v+1]=color.g+(tint.g-color.g)*t
          rgb[v+2]=color.b+(tint.b-color.b)*t
        }else color.toArray(rgb,v)
        v+=3
      }
      for(let j=0;j<3*m;j++){
        vertex+=delta()
        if(vertex<0||vertex>=n)throw Error(name+'の三角形')
        ind[i++]=vertex+base
      }
    }
    if(v!==xyz.length||i!==indices)throw Error(name+'の頂点数')
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.BufferAttribute(rgb,3))
    geo.setIndex(new T.BufferAttribute(ind,1))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,paint)
    mesh.name=name
    mesh.visible=false
    group.add(mesh)
    return {mesh,x,z,d2:(r+70)**2}
  }).filter(Boolean)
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
