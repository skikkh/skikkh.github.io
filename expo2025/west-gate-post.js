import {pen2d} from './ext-l-ink.js'
import {rangePrint} from './east-plaza-posts.js'
// 協会 West-48、会期測量06OC95774A。柱軸下端、台座中心、台座長手の方位。
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {contacts} from './contacts.js'

const x=-677.246,z=-328.730,ax=-676.0211,az=-327.8809,a=.582
const c=Math.cos(a),s=Math.sin(a)
const heads=[
  [-0.21528,-0.17643,7.58514,0.05934,0.31937,-1.9023,1.01556],
  [-0.16068,0.22988,7.92102,0.05995,0.33363,2.25121,1.0719],
  [0.23261,0.15106,8.2865,0.0593,0.31807,0.41905,1.04602],
  [0.15606,-0.21895,8.64379,0.05828,0.32078,-0.8188,0.98323],
  [-0.23424,-0.13641,8.99507,0.05951,0.31482,-2.73371,0.97522],
  [-0.1403,0.24058,9.31764,0.05899,0.33526,1.57575,0.99352]
]
export function westGateBlocked(X,Z){
  if(signStops(X,Z))return true
  if(X<x-.56||X>ax+1||Z<z-.56||Z>az+1)return false
  const u=(X-x)*c+(Z-z)*s,v=(Z-z)*c-(X-x)*s
  if(u*u+v*v<.338**2)return true
  // 柱に沿う地上1.17〜1.72mの箱も歩行高さに入る。
  if(Math.max(0,Math.abs(u-.006)-.147)**2+Math.max(0,Math.abs(v+.236)-.094)**2<.19**2)return true
  const p=X-ax,q=Z-az
  return Math.max(0,Math.abs(p*c+q*s)-.489)**2+Math.max(0,Math.abs(q*c-p*s)-.443)**2<.19**2
}

export function westGatePost(scene,light,nav,batch){
  const group=new T.Group()
  group.name='西ゲートの外・六灯と独立箱'
  scene.add(group)
  const y0=nav.ground(x,z)
  const shade=contacts(group)
  shade(x,z,.295,.295,.47,-a,y0+.002,.159)
  const painted=rgb=>{
    const material=light.material(5,null,rgb)
    material.fragmentShader=material.fragmentShader.replace('if((kind==9||kind==10','if((kind==5||kind==9||kind==10').replace('vec3 nearLight=nearFixtures(', 'vec3 nearLight=(1.-smoothstep(4.6,7.1,P.y))*nearFixtures(')
    // 共通の苔・雨だれが水平曲面で縞になる。塗装面には地面付近の減光だけを適用。
    material.fragmentShader=material.fragmentShader.replace('base=weathered(base,n,P,dist,sampleGrit);','base*=1.-.072*exp(-2.8*P.y);')
    return material
  }
  const material=painted([1,1,1])
  const box=batch(group,material)
  const tube=batch(group,material,new T.CylinderGeometry(.5,.5,1,20))
  const lens=batch(group,incandescent(light,[1,.791,.551],1.56,.32),new T.CylinderGeometry(.5,.5,1,16))
  const point=(h,u=0,v=0)=>new T.Vector3(x-.00324*h+c*u-s*v,y0+h,z+.00127*h+s*u+c*v)
  const steel=0x30333d
  const profile=[[0,0],[.148,0],[.138,1.1],[.119,3.1],[.099,5.1],[.081,7.1],[.072,8.1],[.067,9.1],[.061,9.974],[0,9.974]]
  const body=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32)
  const pos=body.attributes.position
  for(let i=0;i<pos.count;i++){
    const h=pos.getY(i)
    pos.setXYZ(i,pos.getX(i)-.00324*h,h,pos.getZ(i)+.00127*h)
  }
  const shaft=new T.Mesh(body,painted([.226,.233,.27]))
  shaft.name='西ゲート外・六灯'
  shaft.position.set(x,y0,z)
  group.add(shaft)
  const aux=point(1.437,.006,-.236)
  box(aux.x,aux.y,aux.z,.294,.536,.188,0x343640,-a)
  // 灰色の独立箱は ext-common-q-low-speaker.js の plazaBoxes が描く。実写の箱は角が立ち、蓋が平らで、換気口と蝶番がある。
  // 旗の布と絵は ext-common-q-disc-lamp.js の guests が描く（公式の図と照合できた面だけ）。腕はここ。
  for(const y of [4.416,4.63]){
    const p=point(y)
    tube(p.x,p.y,p.z,.251,.054,.251,steel)
  }
  for(const dir of [-1,1]){
    tube.bar(point(4.63,0,dir*.10),point(4.63,dir*.033,dir*.272),.034,steel)
    tube.bar(point(4.63,dir*.031,dir*.233),point(4.63,dir*.04,dir*.302),.083,steel)
  }
  tube.bar(point(4.416,0,.1),point(4.416,.015,.89),.023,steel)
  for(const v of [.27,.72])tube.bar(point(4.416,0,v),point(4.31,0,v),.007,steel)
  for(const [dx,dz,h,r,length,angle,down] of heads){
    const dir=new T.Vector3(Math.cos(angle)*Math.cos(down),-Math.sin(down),Math.sin(angle)*Math.cos(down))
    const center=point(h).add(new T.Vector3(dx,0,dz))
    const at=t=>center.clone().addScaledVector(dir,t)
    const mount=at(-.038),end=at(length*.5)
    tube.bar(point(mount.y-y0),mount,.028,steel)
    tube.bar(at(-length*.5),end,2*r,0x555965)
    tube.bar(at(length*.5-.026),end,2.06*r,0x272a33)
    lens.bar(end,at(length*.5+.005),1.73*r,0xfffcf6)
    // 南側と同じ夜間の表示係数。実測した配光・照度は未入手。
    const power=h*h*.637/6
    light.rig.line(end.toArray(),at(length*.5+.025).toArray(),[power,power*.791,power*.551],h*2.103,.833,.978,dir.toArray())
  }
  const updateSign=restroomSign(group,light,nav,box,shade)
  shade.add()
  box.add().name='西ゲート外・台と側箱とトイレ標'
  tube.add().name='西ゲート外・灯具と金物'
  lens.add().name='西ゲート外・発光面'
  return eye=>{
    group.visible=(eye.x-x)**2+(eye.z-z)**2<151**2&&eye.y<67
    updateSign((eye.x-tx)**2+(eye.z-tz)**2+eye.y*eye.y,group.visible)
  }
}

// West-48・49。標の正面は+V。矢印は表が左、裏が右でいずれも-Uを指す。
const tx=-686.08252,tz=-347.03133,ta=.14237
const tc=Math.cos(ta),ts=Math.sin(ta)
function signStops(X,Z){
  const p=X-tx,q=Z-tz
  if(Math.abs(p)>.71||Math.abs(q)>.54)return false
  return Math.max(0,Math.abs(p*tc+q*ts)-.4595)**2+Math.max(0,Math.abs(q*tc-p*ts)-.20475)**2<.19**2
}
function restroomSign(group,light,nav,box,shade){
  const y=nav.ground(tx,tz)
  shade(tx,tz,.813,.298,.47,-ta,y+.0018,.219)
  box(tx,y+.146,tz,.813,.292,.298,0x494952,-ta)
  box(tx,y+1.781,tz,.919,2.978,.4095,0x252631,-ta)
  // 会期測量06OC95774A。表裏を分けて反射強度と配色を確認。右側に和文、左は時計回り。
  const mobile=innerWidth<800||navigator.maxTouchPoints>1
  function westSign(ratio){
    const panel=document.createElement('canvas')
    panel.width=ratio===1?(mobile?1280:2048):384
    panel.height=panel.width*1.5
    const m=pen2d(panel,{alpha:false})
    m.scale(panel.width/1024,panel.height/1536)
    const white='#f4f5f7',ink='#303139'
    m.fillStyle=white;m.fillRect(0,0,1024,1536)
    const disk=(x,y,r)=>{m.beginPath();m.arc(x,y,r,0,Math.PI*2);m.fill()}
    function letters(text,x,y,w,h,weight){
      m.font=weight+' 72px "Clarimo UD PE","Hiragino Sans",Arial,sans-serif'
      m.textAlign='left';m.textBaseline='alphabetic'
      const q=m.measureText(text)
      m.save();m.translate(x,y)
      m.scale(w/(q.actualBoundingBoxRight+q.actualBoundingBoxLeft),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
      m.fillText(text,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);m.restore()
    }
    for(const i of [0,1]){
      m.save();m.translate(233+466*i,0)
      m.fillStyle=ink
      m.save();m.translate(0,126);m.scale(i?1:-1,1)
      m.beginPath();m.moveTo(-76,-11)
      for(const [u,v]of [[34,-11],[-8,-57],[22,-57],[78,0],[22,57],[-8,57],[34,11],[-76,11]])m.lineTo(u,v)
      m.closePath();m.fill();m.restore()
      m.save();m.translate(0,337)
      disk(0,0,96)
      m.fillStyle=white
      // 男女の頭と脚を左右で保つ。反対面は矢印だけ反転する。
      for(const [x,woman]of [[-34,true],[34,false]]){
        disk(x,-52,11)
        m.beginPath()
        if(woman){
          m.moveTo(x-10,-36);m.lineTo(x+10,-36);m.lineTo(x+24,20);m.lineTo(x-24,20);m.closePath()
          m.fill();m.fillRect(x-11,19,9,41);m.fillRect(x+2,19,9,41)
        }else{
          m.roundRect(x-14,-36,28,56,5);m.fill()
          m.fillRect(x-13,16,10.5,44);m.fillRect(x+2.5,16,10.5,44)
        }
        for(const q of [-1,1]){
          m.strokeStyle=white;m.lineWidth=7.5;m.lineCap='round'
          m.beginPath();m.moveTo(x+q*7,-32)
          m.quadraticCurveTo(x+q*(woman?18:22),-33,x+q*(woman?21:22),-19)
          m.lineTo(x+q*(woman?28:22),6);m.stroke()
        }
      }
      m.restore()
      for(const [s,x,y,w,h]of [['ト',19,466,47,77],['イ',7,557,71,77],['レ',12,650,65,72]])letters(s,x,y,w,h,605)
      m.save();m.translate(-35,467);m.rotate(Math.PI/2)
      letters('Toilets',0,0,186,43,585);m.restore()
      letters('20m',-60,824,120,44,600)
      m.restore()
    }
    return panel
  }
  const xyz=[],uv=[],index=[]
  for(let k=0;k<4;k++){
    const t=ta+k*Math.PI/2,c=Math.cos(t),s=Math.sin(t)
    const edge=(k%2?.20475:.4595)-.017,off=(k%2?.4595:.20475)+.0011
    const first=xyz.length/3
    for(const [i,j]of [[0,0],[1,0],[1,1],[0,1]]){
      const u=(i*2-1)*edge
      xyz.push(tx+c*u-s*off,y+(j?3.245:.316),tz+s*u+c*off)
      uv.push((k%2?954:233+233*k+(i*2-1)*230)/1024,(2+j*1532)/1536)
    }
    index.push(first,first+1,first+2,first,first+2,first+3)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(index)
  geom.computeVertexNormals()
  const tex=new T.Texture()
  tex.anisotropy=mobile?4:8
  const skin=light.material(10,tex,[1,1,1])
  const map=new T.Mesh(geom,skin)
  map.name='西ゲート外・トイレ標の四面'
  group.add(map)
  return rangePrint(tex,map,westSign,9,14)
}
