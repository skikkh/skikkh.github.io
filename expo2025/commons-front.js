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
      // Dの軒下ではガラス上端に空が映らない。夜は腰から上の室内光を残す。
      float gain=1.;
      if(col.b>.9 && large>.5){
        float covered=smoothstep(2.68,3.18,P.y+max(0.,r.y)*1.2);
        c=mix(c,dark,.77*covered);
        gain=mix(.44,.94,smoothstep(.03,1.36,P.y))*(1.-.69*covered);
      }
      c+=large*vec3(.57,.558,.524)*on*gain;
      // Bの連窓に限り上桟の下と床際を暗く。奥の斜材と夜の透過を残す。
      if(col.b>.35){
        float top=smoothstep(2.24,3.,P.y);
        float foot=1.-smoothstep(.04,.34,P.y);
        float shade=.27*top+.17*foot;
        c*=1.-shade;
      }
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
  const xs=shortSide?[1.584,2.984,4.384,6.87,10.22,12.44]:[4.40,7.55,10.34,12.95]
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
  // 夜間映像13分52秒。灰色の戸と国旗には軒からの照り返しが広く見える。
  // 角の他面や外の什器には回さない。開口を覆うガラスの反射は別系統。
  function bounce(mat){
    mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
      vec2 offsetA=P.xz-vec2(99.79714,-105.06486);
      float uA=dot(offsetA,vec2(.995993,.0894308));
      float vA=dot(offsetA,vec2(-.0894308,.995993));
      float onA=max(night,smoothstep(.32,1.,after))*smoothstep(22.,32.,uA)*(1.-smoothstep(75.09,75.412,uA));
      onA*=(1.-smoothstep(.839,1.13,abs(vA)))*smoothstep(-.04,.081,P.y)*(1.-smoothstep(6.51,6.63,P.y));
      float fallA=1.-.135*smoothstep(.22,3.215,abs(P.y-3.119));
      float stripeA=.978+.051*cos(1.745*(uA-49.801));
      result+=onA*stripeA*fallA*base*mix(mix(vec3(2.208,1.292,.421),vec3(2.592,1.551,.655),smoothstep(.372,2.524,P.y)),vec3(1.636,.956,.251),smoothstep(3.122,3.336,P.y));
      if(any(isnan(result))`)
    return mat
  }
  const eastWall=bounce(light.material(10,null,[1,1,1],true))
  // 共4、会期映像 k8ZdfuPFPtY 607.46秒。Dの旗と灰色の扉で見える軒下の反射光。
  // Dの独立メッシュだけに割り当て、ガラス自体や他の館には適用しない。
  const southWall=light.material(10,null,[1,1,1],true)
  southWall.fragmentShader=southWall.fragmentShader.replace('if(any(isnan(result))',`
    vec2 deltaD=P.xz-vec2(-231.47655,37.49115);
    float depthD=dot(deltaD,vec2(.0349979,.9993874));
    float duskD=max(night,smoothstep(.32,1.,after));
    float lowerD=1.-smoothstep(3.30,3.55,P.y);
    float returnD=mix(.42,.82,smoothstep(.02,3.1,P.y));
    float upperD=.47*(1.-smoothstep(4.,7.55,P.y));
    float backD=1.-smoothstep(-.35,-.31,depthD);
    vec3 indirectD=base*vec3(1.18,1.03,.84)*mix(upperD,returnD,lowerD);
    indirectD+=lowerD*backD*vec3(.39,.445,.5);
    result+=indirectD*duskD;
    if(any(isnan(result))`)
  return function attach(s,block,letters){
    const site=entries.find(e=>e.key===s.key&&e.group===s.group)
    if(!site)return
    removeFront(s,low,site.low)
    if(site.base)removeFront(s,low,site.base)
    s.cutCommons=meshes=>{
      removeFront(s,meshes,site.hi)
      if(site.id!=='B')return
      const wall=meshes.find(o=>o.userData.label==='3-35-0')?.material
      const end='if(any(isnan(result))'
      if(!wall?.defines?.FACADES||!wall.fragmentShader.includes(end)||wall.fragmentShader.includes('bSideWall'))return
      // 協会記録60、61。庇下の横長の小割と足元の黒い見切り。
      wall.fragmentShader=wall.fragmentShader.replace(end,`
        if(P.x> -168.15&&P.x< -166.68&&P.z> -149.74&&P.z< -133.28&&P.y<3.35){
          vec2 bSideWall=P.xz-vec2(-168.12694,-133.28406);
          float jointB=dot(bSideWall,vec2(.99664,.08192));
          if(abs(jointB)<.009&&abs(n.x)>.98){
            float runB=dot(bSideWall,vec2(.08192,-.99664));
            vec2 brickB=vec2(runB/.235,P.y/.073);
            vec2 pixelB=clamp(fwidth(brickB),vec2(.001),vec2(.5));
            brickB.x+=.5*mod(floor(brickB.y),2.);
            vec2 seamB=abs(fract(brickB+.5)-.5);
            vec2 linesB=(1.-smoothstep(vec2(0.),pixelB*.6+vec2(.012,.039),seamB))*min(vec2(1.),vec2(.02,.06)/pixelB);
            float variationB=texture2D(grain,(floor(brickB)+.5)*.021).r-.5;
            float fadeB=1.-smoothstep(.17,.5,pixelB.y);
            float coverB=1.-.42*smoothstep(2.54,3.29,P.y);
            float edgeB=.29+.71*smoothstep(.096,.113,P.y);
            float tintB=1.+fadeB*(.41*variationB-.165*max(linesB.x,linesB.y));
            result*=vec3(.843,.818,.861)*tintB*coverB*edgeB;
          }
        }
        if(any(isnan(result))`)
      wall.needsUpdate=true
    }
    const front=new T.Group()
    front.position.copy(s.g.position)
    front.quaternion.copy(s.g.quaternion)
    front.name='コモンズ-'+site.id+'　正面'
    scene.add(front)
    let fine
    for(const [type,offset,n,count]of site.parts){
      const start=length+4+offset*4
      const src=new Int32Array(raw,start,4*n)
      const sideB=site.id==='B'&&type===0&&n===14634
      const leftNotices=site.id==='D'&&type===0
      const sign=sideB?bNotice(letters):null
      const size=n+(sideB?64+sign.pts.length:leftNotices?24:0)
      const xyz=new Float32Array(size*3),rgb=new Uint8Array(size*3)
      for(let i=0;i<n;i++){
        for(let j=0;j<3;j++){
          xyz[i*3+j]=src[i*4+j]*.0005
          rgb[i*3+j]=src[i*4+3]>>((2-j)*8)
        }
      }
      // ガラスで未使用の青にDの識別値。既存の頂点と材質を使用。
      if(type===2&&site.id==='D')for(let j=2;j<rgb.length;j+=3)rgb[j]=255
      // Bの十区画だけ。浮いていた筋交い下端を下桟上面、上端を上桟下面まで延長。
      if(site.id==='B'&&type===0){
        const ends=[]
        for(let i=0;i<n;i++){
          // 既設の額の内板の出を14mmから3mmへ。読めない紙面は加えない。
          if(rgb[3*i]===88&&rgb[3*i+1]===95&&rgb[3*i+2]===104&&
             Math.abs(xyz[3*i]-2.02)<.37&&Math.abs(xyz[3*i+1]-1.391)<.215&&xyz[3*i+2]>.06){
            xyz[3*i+2]-=.011
          }
          if(rgb[3*i]!==180||rgb[3*i+1]!==187||rgb[3*i+2]!==193)continue
          const y=xyz[3*i+1],z=xyz[3*i+2]
          if(z<-.185||z>-.149||Math.min(Math.abs(y-.083),Math.abs(y-2.978))>.005)continue
          ends.push(i*3)
        }
        if(ends.length===160)for(const k of ends){
          const dy=xyz[k+1]<1?-.027:.013
          xyz[k]+=dy*(xyz[k+2]<-.167?1:-1)*1.651/2.895
          xyz[k+1]+=dy
        }
      }
      if(site.id==='B'&&type===2&&n===168){
        for(let i=0;i<n;i++)if(rgb[3*i]===48&&rgb[3*i+2]===67)rgb[3*i+2]=128
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.BufferAttribute(xyz,3))
      g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
      const index=new Uint16Array(count+(sideB?288+sign.tri.length:leftNotices?36:0))
      index.set(new Uint16Array(raw,start+n*16,count))
      if(sideB){
        // C20からC23を向いた妻面。庇の折点2か所と作品脇の小さな説明板のみ。
        let v=n,k=count
        const strip=(x,y,z,w,h,d,color)=>{
          const a=v
          for(const dz of [-1,1])for(const dy of [-1,1])for(const dx of [-1,1]){
            xyz.set([x+w*dx*.5,y+h*dy*.5,z+d*dz*.5],3*v)
            rgb.set(color,3*v++)
          }
          for(const j of [0,2,1,1,2,3,4,5,6,5,7,6,0,1,4,1,5,4,2,6,3,3,6,7,0,4,2,2,4,6,1,3,5,3,7,5])index[k++]=a+j
        }
        for(const z of [-4.06,-7.30])strip(-.035,1.546,z,.086,3.108,.092,[66,68,74])
        strip(-.009,1.18,-.315,.026,.19,.212,[191,194,192])
        const {x,z,pts,tri}=sign,dark=[36,39,46]
        strip(x,.055,z,.599,.11,.494,dark)
        strip(x,.143,z,.371,.066,.392,[54,56,62])
        strip(x,.865,z,.064,1.387,.373,dark)
        for(const r of [-1,1])strip(x,.87,z+r*.186,.066,1.38,.008,[63,66,72])
        const startSign=v
        for(const [a,b,c,col] of pts){
          xyz.set([a,b,c],3*v)
          rgb.set(col,3*v++)
        }
        for(const i of tri)index[k++]=startSign+i
      }
      if(leftNotices){
        // 857-2・3。小窓右の紙と4枚組を灰色戸と同じ照明で描く。
        let j=n,k=count
        for(const [u,y,w,h] of [[9.06,1.335,.41,.304],[10.85,1.337,.46,.306],
          [15.249,1.66,.446,.35],[15.708,1.66,.446,.35],
          [15.249,1.294,.446,.35],[15.708,1.294,.446,.35]]){
          index.set([j,j+1,j+2,j,j+2,j+3],k)
          k+=6
          for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
            xyz.set([u+a*w*.5,y+b*h*.5,-.017],j*3)
            rgb.set([202,199,193],j*3)
            j++
          }
        }
      }
      g.setIndex(new T.BufferAttribute(index,1))
      if(sideB){
        // 前面の中心を使い、追加頂点が外へ出るときだけ拡張。遠いセルビア館からの余分な描画を防ぐ。
        const position=g.attributes.position,v=new T.Vector3()
        g.setAttribute('position',new T.BufferAttribute(xyz.subarray(0,3*n),3))
        g.computeBoundingSphere()
        g.setAttribute('position',position)
        for(let i=n;i<size;i++)g.boundingSphere.expandByPoint(v.fromBufferAttribute(position,i))
      }else g.computeBoundingSphere()
      const node=new T.Mesh(g,type===2?windows:site.id==='A'?eastWall:site.id==='D'?southWall:steel)
      node.name=['鉄骨・立体文字・国旗','戸金物・案内文字','ガラス'][type]
      if(type===1)fine=node
      front.add(node)
    }
    if(site.id==='A'){
      bounce(s.machined);bounce(s.solid)
      commonsEast(s,front,block)
    }
    block(0,0,s.w,0)
    for(const x of site.poles)block(x,.262,x,.262,.215)
    if(site.id==='A')for(const x of [.22,11.04,64.2,75.08])block(x,.262,x,.262,.221)
    // 同じ位置に光源を重ねず、既設の上向き投光器の配光だけを調整
    if('ABCD'.includes(site.id)){
      const existing=s.beam
      s.beam=(u,y,v,length,rgb,reach,soft,dir,day)=>{
        const gain=dir[1]>0?(site.id==='C'?2.48:2.72):1
        // 旗を照らす上向きと、軒下で灰色の戸を照らす下向き。六月の夜の南東面。
        const east=site.id==='A'&&u>45.9
        const warmth=dir[1]>0?[1.658,1.202,.764]:[3.84,2.481,1.274]
        existing(u,y,v,length,rgb.map((c,i)=>c*gain*(east?warmth[i]:1)),reach,soft,dir,day)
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
    if(site.id==='D')commonsDNotices(s,front)
    if(site.id==='E')eastNotices(s,front)
    if(site.id==='E')for(const x of [.571,5.971,11.385,16.786])block(x,2.68,x,2.68,.269)
    const range2=(mobile?43:76)**2
    const fine2=site.id==='D'||site.id==='E'?range2:(mobile?34:56)**2
    s.commonsNear=pos=>{
      const dx=pos.x-s.x,dz=pos.z-s.z
      const u=dx*s.n[1]-dz*s.n[0],v=dx*s.n[0]+dz*s.n[1]
      const x=Math.max(0,-u,u-s.w),z=Math.max(0,(site.id==='F'?-16:0)-v,v-3)
      const d2=x*x+z*z+Math.max(0,pos.y-8)**2
      fine.visible=d2<fine2
      return d2<range2
    }
  }
}

// 024 コモンズ-Aの南東。06OC95893Aの戸と掲示面、187-2・3の列の形。
// P03の窓のない右7区画だけ、引手より奥で小窓の見付けを覆う。
function commonsEast(s,front,block){
  const {metal,box,pipe,disk}=s
  const ink=0x14171e,alloy=0x989ba1
  // 斜めからの夜景で灰色の戸の裾まで届く、上縁からの広い反射光。
  for(const u of [47.924,51.545,55.165,58.784,62.404,66.026,69.646,73.258]){
    s.beam(u,2.17,2.675,3.173,[4.526,3.338,1.82],5.513,1.486,[0,-.228,-.972])
    s.beam(u,2.568,.832,3.434,[19.772,9.895,2.236],5.448,1.123,[0,-.933,.263])
    s.beam(u,4.691,2.298,3.192,[2.14,1.553,.967],5.269,1.32,[0,.094,-.973])
  }
  const signs=[]
  for(const [i,x]of [47.9245,50.6395,52.4495,54.2545,56.0645,57.8745,59.685].entries()){
    const w=i===0?1.672:.781
    for(const j of [-1,1]){
      const mid=x+(w*.5+.01)*j
      metal(mid,1.498,.015,w,2.968,.022,0x4b515c)
      for(const y of [.884,1.184])metal(x+j*.093,y,.052,.021,.026,.066,0x525458)
      metal(x+j*.093,1.035,.088,.023,.345,.027,alloy)
    }
    const u=x+(i?.402:.953)
    metal(u,.734,.043,i?.346:.411,.306,.031,0x292c36)
    for(let j=-3;j<=3;j++)metal(u,.734+.037*j,.062,i?.312:.376,.026,.012,ink,.0,-.477)
    signs.push([u,1.593,i?.292:.375,.202])
    if(i===0)signs.push([u+.443,1.613,.387,.227],[u+.443,1.367,.382,.211])
  }
  // 館名と短い掲示は位置を別々に保持する。小さな紙面の本文は判別できない。
  const c=document.createElement('canvas');c.width=256;c.height=768
  const ctx=c.getContext('2d')
  ctx.fillStyle='#f2f4f6';ctx.fillRect(0,0,256,768)
  ctx.beginPath();ctx.ellipse(85,53,61,37,0,0,2*Math.PI);ctx.fillStyle='#1a7770';ctx.fill()
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 42px sans-serif'
  ctx.fillStyle='#fff';ctx.fillText('P03',85,56)
  ctx.fillStyle='#162a36';ctx.font='bold 47px sans-serif'
  for(const [i,glyph]of Array.from('コモンズ-A館').entries()){
    ctx.save();ctx.translate(85,131+i*53)
    if(i===2||i===4)ctx.rotate(Math.PI*.5)
    ctx.fillText(glyph,0,0);ctx.restore()
  }
  ctx.strokeStyle='#929dac';ctx.lineWidth=2
  ctx.beginPath();ctx.ellipse(211,76,34,22,0,0,Math.PI*2);ctx.stroke()
  ctx.strokeStyle='#667687';ctx.beginPath()
  for(const i of [0,1]){ctx.moveTo(185,74+5*i);ctx.lineTo(236,74+5*i)}
  ctx.stroke()
  const tex=new T.CanvasTexture(c);tex.flipY=false;tex.anisotropy=4
  const xyz=[],uv=[],idx=[]
  const card=(x,y,z,w,h,l,t,r,b)=>{
    let k=xyz.length/3
    for(const [i,j]of [[0,0],[0,1],[1,1],[1,0]]){
      xyz.push(x+w*(i-.5),y+h*(.5-j),z)
      uv.push((i?r:l)/256,(j?b:t)/768)
    }
    idx.push(k,k+1,k+2,k+2,k+3,k)
  }
  for(const [x,y,w,h] of signs)card(x,y,.031,w,h,174,50,250,103)
  metal(61.276,1.548,.015,.588,2.249,.034,0xd3d5d5)
  card(61.276,1.548,.036,.577,2.231,1,1,169,694)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const notice=new T.Mesh(g,s.light.material(10,tex,[.958,.966,.97]));notice.name='コモンズ-A　館名と掲示';front.add(notice)
  // 三つの折れと黒帯。実測時とVR撮影時の備品の位置にずれがある。
  const stops=[[49.558,.682],[49.808,1.89],[51.811,1.828],[53.416,1.825],[55.141,1.812],[57.008,1.541],[58.799,1.497],[60.693,1.58],[62.503,1.594],[64.308,1.57],[66.132,1.817],[67.944,1.858],[69.666,1.714],[71.361,1.699]]
  for(const [i,[x,z]] of stops.entries()){
    pipe(x,.018,z,.317,.036,.317,i?0x7c828b:ink)
    pipe(x,.482,z,.049,.923,.049,i?alloy:ink)
    pipe(x,.951,z,.076,.113,.076,ink)
    if(i){
      const [u,v]=stops[i-1],width=Math.hypot(x-u,z-v),a=-Math.atan2(z-v,x-u)
      box((u+x)/2,.94,(v+z)/2,width-.061,.053,.009,ink,a)
      block(x,z,u,v,.178)
    }
  }
  // 壁際の白い車輪付き機材。用途・運転は未特定。
  const x=72.25,z=1.675
  box(x,.331,z,.547,.466,.437,0xdcdad6)
  metal(x,.629,z,.038,.61,.034,0x68707c)
  disk(x,1.176,z,.563,.262,.563,0xbebdb9,-.58,Math.PI/2)
  pipe(x-.078,1.176,z+.116,.489,.022,.489,0x50535b,-.58,Math.PI/2)
  for(let j=-3;j<=3;j++)metal(x-.085,1.176+.059*j,z+.132,Math.sqrt(.24**2-(.059*j)**2)*2,.013,.015,0xb4b7bc,-.58)
  for(const a of [-1,1])for(const b of [-1,1])pipe(x+a*.211,.05,z+b*.181,.1,.061,.1,ink,0,0,Math.PI*.5)
  block(x-.087,z,x+.087,z,.329)
}

// 879-0・879-4、861-0・861-1。左から順に紙面の輪郭と色帯のみ。読めない文面は描かない。
function eastNotices(s,front){
 const xyz=[],col=[],ix=[]
 function panel(x,y,w,h,c,z=-.016){
  const j=xyz.length/3
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   xyz.push(x+a*w*.5,y+b*h*.5,z)
   col.push(...c)
  }
  ix.push(j,j+1,j+2,j,j+2,j+3)
 }
 const paper=[.808,.818,.822],band=[.54,.058,.072]
 panel(7.02,1.53,.46,.56,paper)
 panel(9.31,1.79,.68,.254,paper)
 panel(9.32,1.35,.23,.48,paper)
 panel(10.76,1.9,.79,1.03,paper)
 panel(11.04,1.82,.21,.126,band,-.011)
 panel(12.59,2.15,1.06,.712,paper)
 panel(12.59,1.986,1.06,.095,band,-.011)
 for(const [x,w,h] of [[12.14,.286,.289],[12.65,.519,.397],[13.49,.43,.536]])panel(x,1.47,w,h,paper)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(ix);g.computeVertexNormals()
 const item=new T.Mesh(g,s.light.material(10,null,[1,1,1],true))
 item.name='コモンズ-E　扉の掲示'
 front.add(item)
}

// 858-3 の入口右半分。ガラス前の横長の掲示と縦に並ぶ紙面。本文の補間はしない。
function commonsDNotices(s,front){
 const pos=[],col=[],ix=[]
 for(const [u,y,w,h]of [[24.39,1.46,.66,.553],[26.62,1.52,.347,.643],[26.66,1.061,.187,.293]]){
  const j=pos.length/3
  for(const [a,b]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   pos.push(u+a*w*.5,y+b*h*.5,-.076)
   col.push(.789,.798,.81)
  }
  ix.push(j,j+1,j+2,j,j+2,j+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(ix);g.computeVertexNormals()
 const noticeMat=s.light.material(10,null,[1,1,1],true)
 noticeMat.fragmentShader=noticeMat.fragmentShader.replace('if(any(isnan(result))',`
  result+=vec3(.58,.565,.534)*max(night,after);
  if(any(isnan(result))`)
 const paper=new T.Mesh(g,noticeMat)
 paper.name='コモンズ-D　ガラス面の掲示'
 front.add(paper)
}

function bNotice(letters){
 const pts=[],tri=[],ink=[234,235,232],x=-1.14,z=-15.61
 function layer(u,h,d,col){
   pts.push([x-d,h,z+u,col])
   return pts.length-1
 }
 function circle(radius,d,col){
   const j=layer(0,1.358,d,col)
   for(let i=0;i<32;i++){
     const a=i*Math.PI/16
     layer(Math.cos(a)*radius,1.358+Math.sin(a)*radius,d,col)
     tri.push(j,j+1+i,j+1+(i+1)%32)
   }
 }
 circle(.175,.035,ink)
 circle(.159,.036,[202,39,47])
 const j=layer(-.135,1.325,.037,ink)
 layer(.135,1.325,.037,ink);layer(.135,1.391,.037,ink);layer(-.135,1.391,.037,ink)
 tri.push(j,j+1,j+2,j,j+2,j+3)
 function glyph(key,u,h,w,b,turn=false){
   const [W,H,paths]=letters[key]
   for(const part of paths){
     const rings=part.map(row=>{
       const r=[]
       for(let i=0;i<row.length;i+=2){
         const a=(row[i]/W-.5)*w,y=(row[i+1]/H-.5)*b
         r.push(new T.Vector2(u+(turn?y:a),h+(turn?-a:y)))
       }
       return r
     })
     const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),start=pts.length
     for(const ring of rings)for(const p of ring)layer(p.x,p.y,.035,ink)
     for(const [a,b,c] of faces)tri.push(start+a,start+b,start+c)
   }
 }
 for(let i=0;i<4;i++)glyph('進入禁止'[i],.067,1.057-.173*i,.145,.145)
 glyph('No Entry',-.085,.805,.575,.106,true)
 return {pts,tri,x,z}
}
