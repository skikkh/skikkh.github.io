import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {vert,varying,air,shade} from './light.js'

// パネルの裏にあるたすき掛けと戸枠を見せる。鏡面には現在時刻の空を使う。
function glass(light){
  const pane=new T.ShaderMaterial({
    vertexShader:vert,vertexColors:true,uniforms:light.uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
    fragmentShader:varying+air+shade+`
    uniform float captureFloor;
    uniform sampler2D stone;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 normal=normalize(cross(dFdx(P),dFdy(P)));
      vec3 incident=normalize(P-cameraPosition);
      vec3 r=reflect(incident,normal);
      float edge=pow(1.-sat(abs(dot(incident,normal))),4.);
      vec3 skyColor=atmosphere(normalize(vec3(r.x,max(.004,r.y),r.z)));
      vec3 dark=vec3(.105,.136,.155)*(1.-night*.61);
      vec3 c=mix(dark,skyColor,smoothstep(-.025,.095,r.y)*.62);
      float distanceToEye=distance(cameraPosition,P);
      if(r.y<-.031&&distanceToEye<43.){
        vec3 p=P-r*(P.y/r.y);
        vec2 road=mat2(.96,-.28,.28,.96)*p.xz;
        vec3 pavement=textureLod(stone,road*.204,3.).rgb;
        float lit=lightAt(p,vec3(0.,1.,0.));
        c=mix(c,pavement*mix(.38,.83,lit)*(1.-.78*night),smoothstep(.031,.185,-r.y));
      }
      // B・C・D の夜の動画の明るい開口部。小窓は照明を足さない。
      float large=step(.173,col.r);
      float on=max(night,after);
      c+=large*vec3(.57,.558,.524)*on;
      gl_FragColor=vec4(haze(c,P),.48+edge*.35+large*on*.058);
    }`
  })
  pane.forceSinglePass=true
  return pane
}

function removeFront(s,meshes,[label,count,ranges,joins]){
  const m=meshes.find(o=>o.userData.group===+s.group&&o.userData.label===label)
  const g=m?.geometry
  if(!g||g.index.count!==count*3)throw Error('コモンズ立面の面番号を再計測してください '+s.key)
  const idx=g.index.array
  for(const [start,n] of ranges){
    if(start+n>count)throw Error('コモンズ立面の範囲外 '+s.key)
    // 後段の工作物が参照する元の並びを変えない
    for(let i=start*3;i<(start+n)*3;i+=3)idx[i+1]=idx[i+2]=idx[i]
  }
  g.index.needsUpdate=true
  if(!joins?.length)return
  // 低精細側だけに残る屋根・袖壁の共有端を本来の壁芯へ寄せる
  const pos=g.attributes.position,[nx,nz]=s.n
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)-s.x,z=pos.getZ(i)-s.z,h=pos.getY(i)
    const u=x*nz-z*nx,v=x*nx+z*nz
    if(u< -4||u>s.w+4||v< -16||v>3.1)continue
    for(const [a,b,c,X,Y,Z]of joins){
      if(Math.abs(u-a)>.012||Math.abs(h-b)>.012||Math.abs(v-c)>.012)continue
      pos.setXYZ(i,...s.world(X,Y,Z))
      break
    }
  }
  pos.needsUpdate=true
  g.computeBoundingSphere()
}

// E 正面と F の短辺は上桟から持ち出す。E の庇下は独立の下向き器具。
function upperLights(s,shortSide){
  const u=-.138223,v=.990401
  const point=(x,z)=>shortSide?[2.16431+u*x-v*z,-15.50612+v*x+u*z]:[x,z]
  function fixture(x,y,z,w,h,d,c,tilt=0,lit=false){
    const [a,b]=point(x,z)
    const put=lit?s.lens:s.metal
    put(a,y,b,w,h,d,c,shortSide?-1.709463:0,tilt)
  }
  const xs=shortSide?[1.584,2.984,4.384,6.87,10.22,12.44]:[3.69,6.19,8.7,11.2,13.71]
  const h=shortSide?6.854:7.709,z=shortSide?2.654:2.818
  for(const x of xs){
    const sign=shortSide&&x>5
    fixture(x,h-.052,z,.142,.123,.14,0x484c52)
    if(!sign){
      fixture(x,h+.119,z+.129,.032,.031,.436,0x666c76,-.688)
      fixture(x,h+.267,z+.56,.032,.031,.559,0x666c76)
    }
    const head=sign?h-.229:h+.25,reach=sign?z-.211:z+.879
    if(sign)fixture(x,h-.127,z-.105,.029,.029,.327,0x656b74,-.48)
    fixture(x,head,reach,.187,.078,.167,0x34383d,-.379)
    fixture(x,head-.036,reach-.036,.139,.016,.124,0xe9e8db,-.379,!shortSide)
    if(!shortSide)s.beam(x,head-.076,reach-.063,.34,[1.515,1.436,1.302],4.66,.698,[0,-.91,-.4])
  }
  if(shortSide)return
  for(const x of [1.86,4.48,7.1,9.98,12.73,15.32]){
    fixture(x,3.831,2.664,.087,.162,.092,0x383c41)
    fixture(x,3.754,2.664,.196,.088,.197,0x565963)
    fixture(x,3.705,2.664,.175,.012,.174,0xf1eee5,0,true)
    s.beam(x,3.68,2.664,.457,[1.58,1.503,1.414],5.054,.52,[0,-.848,-.39])
  }
}

// 庇・上下の照明器具には既存の sills を使用。館名や旗の有無は建物読込枠に依存させない。
export async function commonsFront(scene,light,low,mobile){
  const raw=await unpack('commons-front')
  const length=new DataView(raw).getUint32(0,true)
  const entries=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,length)))
  const steel=light.material(10,null,[1,1,1],true),windows=glass(light)
  return function attach(s,block){
    const site=entries.find(e=>e.key===s.key&&e.group===s.group)
    if(!site)return
    removeFront(s,low,site.low)
    if(site.base)removeFront(s,low,site.base)
    s.cutCommons=meshes=>removeFront(s,meshes,site.hi)
    const front=new T.Group()
    front.position.copy(s.g.position)
    front.quaternion.copy(s.g.quaternion)
    front.name='コモンズ-'+site.id+'　正面'
    scene.add(front)
    let fine
    for(const [type,offset,n,count]of site.parts){
      const start=length+4+offset*4
      const src=new Int32Array(raw,start,4*n)
      const xyz=new Float32Array(n*3),rgb=new Uint8Array(n*3)
      for(let i=0;i<n;i++){
        for(let j=0;j<3;j++){
          xyz[i*3+j]=src[i*4+j]*.0005
          rgb[i*3+j]=src[i*4+3]>>((2-j)*8)
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.BufferAttribute(xyz,3))
      g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
      g.setIndex(new T.BufferAttribute(new Uint16Array(raw,start+n*16,count).slice(),1))
      g.computeBoundingSphere()
      const node=new T.Mesh(g,type===2?windows:steel)
      node.name=['鉄骨・立体文字・国旗','戸金物・案内文字','ガラス'][type]
      if(type===1)fine=node
      front.add(node)
    }
    block(0,0,s.w,0)
    for(const x of site.poles)block(x,.262,x,.262,.215)
    if(site.id==='A')for(const x of [.22,11.04,64.2,75.08])block(x,.262,x,.262,.221)
    // 同じ位置に光源を重ねず、既設の上向き投光器の配光だけを調整
    if('ABCD'.includes(site.id)){
      const existing=s.beam
      s.beam=(u,y,v,length,rgb,reach,soft,dir,day)=>{
        const gain=dir[1]>0?(site.id==='C'?2.48:2.72):1
        existing(u,y,v,length,rgb.map(c=>c*gain),reach,soft,dir,day)
      }
    }
    if(site.id==='F'||site.id==='E')upperLights(s,site.id==='F')
    if(site.id==='F'){
      block(2.164,-15.506,0,0)
      for(const u of [.64,5.09,9.624,15.58]){
        const x=2.16431-.138223*u-.990401*2.575,z=-15.50612+.990401*u-.138223*2.575
        block(x,z,x,z,.27)
      }
      for(const x of [-2.85,...s.joints])block(x,1.7,x,1.7,.265)
    }
    if(site.id==='E')for(const x of [.571,5.971,11.385,16.786])block(x,2.68,x,2.68,.269)
    s.commonsNear=pos=>{
      const dx=pos.x-s.x,dz=pos.z-s.z
      const u=dx*s.n[1]-dz*s.n[0],v=dx*s.n[0]+dz*s.n[1]
      const x=Math.max(0,-u,u-s.w),z=Math.max(0,(site.id==='F'?-16:0)-v,v-3)
      const d2=x*x+z*z+Math.max(0,pos.y-8)**2
      fine.visible=d2<(mobile?34:56)**2
      return d2<(mobile?43:76)**2
    }
  }
}
