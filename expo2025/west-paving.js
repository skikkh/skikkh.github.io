// 西ゲート広場 West-51の968-1・3と06OC95870A。
// 中心X,Z、低反射部半径、塗色、明るい外側の帯の半径。単位m。
// 個体の鋳出し文字・滑り止めの模様と型番は未特定。
import * as T from './lib/three.module.min.js'

const covers=[
  [-639.41972,-253.61824,.33834,0x485e74,0],
  [-639.43109,-252.49553,.33880,0x45596d,0],
  [-629.71438,-261.32605,.33896,0x6c6c71,.453]
]
export function westPaving(scene,light,nav){
  const xyz=[],uv=[],rgb=[],faces=[]
  for(const [x,z,r,hex,edge] of covers){
    const h=nav.ground(x,z),tone=new T.Color(hex).convertLinearToSRGB()
    const n=64
    // 歩行面は現行地形を保つ。舗装とのちらつきを防止する描画上の段差は2.4mm以内。
    const section=[[0,.0024,1],[r*.826,.0024,1],[r*.941,.0024,1.042],[r,.0019,1.047],[r,0,.57]]
    if(edge)section.push([r+.0005,.0017,-1],[edge,.0017,-1],[edge,0,-.76])
    for(const [k,[w,y,f]] of section.entries()){
      const col=f<0?new T.Color(0xa9b0b5).convertLinearToSRGB():tone
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n,u=Math.cos(a),v=Math.sin(a)
        const p=xyz.length/3,next=j===n-1?p+1-n:p+1
        xyz.push(x+w*u,h+y,z+w*v)
        uv.push(u*w+(edge?1:0),v*w)
        rgb.push(col.r*Math.abs(f),col.g*Math.abs(f),col.b*Math.abs(f))
        if(k&&k!==5){
          faces.push(p-n,next,p)
          if(k>1)faces.push(p-n,next-n,next)
        }
      }
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setIndex(faces)
  shape.computeVertexNormals()
  const mat=light.material(5,null,[1,1,1],true)
  mat.fragmentShader=mat.fragmentShader.replace('base=weathered(base,n,P,dist,sampleGrit);','base=base;')
  // 968-1の白縁内側で、色の極大8列を左右の扇形別に測定。刻印と凹凸の実寸は不明。
  mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`
    float rho=length(U-vec2(1.,0.));
    float phase=(rho-.0874)/.029795;
    float filterWidth=fwidth(phase);
    float rings=(1.-smoothstep(.27,.95,filterWidth))*smoothstep(-.52,-.16,phase)*(1.-smoothstep(7.19,7.56,phase));
    vec3 base=tint*col*(1.+.151*rings*cos(6.2831853*phase));`)
  // 共通の金属反射による黄・紫かぶりを低減。写真の彩度は、白縁の内側約11%、歩道脇約18%。
  mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P)',`
    float metalY=dot(result,vec3(.2126,.7152,.0722));
    float absorb=U.x<.5?.51:.81;
    result=mix(result,vec3(metalY),absorb);
    gl_FragColor=vec4(clamp(haze(result,P)`)
  const mesh=new T.Mesh(shape,mat)
  mesh.name='西ゲート広場・歩道脇2枚と舗装の縁付き丸蓋'
  scene.add(mesh)
  return eye=>{mesh.visible=(eye.x+634.5)**2+(eye.z+257)**2<63**2&&eye.y<35}
}
