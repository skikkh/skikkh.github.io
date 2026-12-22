import {rangePrint} from './east-plaza-posts.js'
import {draw as drawFlag} from './approach-flags.js'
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
      // 70-0の閉じたドア3組の小窓と、右のS01。旧支持板の奥行きは維持する。
      if(site.id==='C'&&type===0){
        for(const i of [6676,6677,6678,6679,6710,6711,6712,6713]){
          const a=xyz[3*i],b=xyz[3*i+1]
          if(Math.abs(Math.abs(a-44.63)-.2615)>.001||Math.abs(Math.abs(b-1.5915)-1.1885)>.001)throw Error('S01の支持板を再計測してください')
          xyz[3*i]=44.55+Math.sign(a-44.63)*.3025
          xyz[3*i+1]=1.63+Math.sign(b-1.5915)*1.275
        }
      }
      // 右端のS17。支持板の8点だけを動かし、厚さと取付面を残す。
      if(site.id==='E'&&type===0){
        for(let i=2148;i<=2155;i++){
          const a=xyz[3*i],b=xyz[3*i+1]
          if(Math.abs(Math.abs(a-15.887)-.251)>.001||Math.abs(Math.abs(b-1.8505)-1.4475)>.001)throw Error('S17の支持板を再計測してください')
          xyz[3*i]=16.05+Math.sign(a-15.887)*.30
          xyz[3*i+1]=1.612+Math.sign(b-1.8505)*1.202
        }
      }
      // 4月29日と8月15日の小窓からS14の四隅を推定。支持板8点のみを動かす。
      if(leftNotices){
        for(const i of [9690,9691,9692,9693,9766,9767,9768,9769]){
          const a=xyz[3*i],b=xyz[3*i+1]
          if(Math.abs(Math.abs(a-40.83)-.2615)>.001||Math.abs(Math.abs(b-1.787)-1.384)>.001)throw Error('S14の下地を再計測してください')
          xyz[3*i]=40.687+Math.sign(a-40.83)*.3035
          xyz[3*i+1]=1.709+Math.sign(b-1.787)*1.214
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
      // 末尾の345三角形が旧S14印刷。戸金物3336三角形の順番は維持。
      if(site.id==='D'&&type===1){
        if(n!==2583||count!==11043||index.subarray(0,10008).some(i=>i>=2224)||index.subarray(10008).some(i=>i<2224))throw Error('S14の旧印刷範囲を再計測してください')
        g.setIndex(new T.BufferAttribute(index.subarray(0,10008),1))
      }else if(site.id==='C'&&type===1){
        // 開き戸の更新が参照する頂点番号を変えず、旧文字370三角形だけを外す。
        const old=i=>i>=2672&&i<=3057
        if(n!==3082||count!==13242||index.subarray(0,12132).some(old)||!index.subarray(12132).every(old))throw Error('S01の旧印刷を再計測してください')
        g.setIndex(new T.BufferAttribute(index.subarray(0,12132),1))
      }else if(site.id==='E'&&type===1){
        // S17の旧字332三角形のみ。蝶番と扉の金具は元の参照順。
        if(n!==1022||count!==4020||index.subarray(0,3024).some(i=>i>=672)||index.subarray(3024).some(i=>i<672))throw Error('S17の旧印刷を再計測してください')
        g.setIndex(new T.BufferAttribute(index.subarray(0,3024),1))
      }else if(site.id==='F'&&type===1){
        // 009の短辺。戸金物288三角形を残し、水色のC05と旧館名の372三角形だけを外す。
        if(n!==580||count!==1980||index.subarray(0,864).some(i=>i>=192)||index.subarray(864).some(i=>i<192))throw Error('C05の旧印刷範囲を再計測してください')
        g.setIndex(new T.BufferAttribute(index.subarray(0,864),1))
      }else g.setIndex(new T.BufferAttribute(index,1))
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
    const directory='CDEF'.includes(site.id)?commonsDirectory(s,front,mobile,site.id):null
    if(site.id==='D')commonsDNotices(s,front)
    const expoDoors=site.id==='E'?eastNotices(s,front,mobile):null
    if(site.id==='E')for(const x of [.571,5.971,11.385,16.786])block(x,2.68,x,2.68,.269)
    const range2=(mobile?43:76)**2
    const fine2=site.id==='D'||site.id==='E'?range2:(mobile?34:56)**2
    s.commonsNear=pos=>{
      const dx=pos.x-s.x,dz=pos.z-s.z
      const u=dx*s.n[1]-dz*s.n[0],v=dx*s.n[0]+dz*s.n[1]
      const x=Math.max(0,-u,u-s.w),z=Math.max(0,(site.id==='F'?-16:0)-v,v-3)
      const d2=x*x+z*z+Math.max(0,pos.y-8)**2
      fine.visible=d2<fine2
      if(directory)directory(u,pos.y,v,fine.visible)
      if(expoDoors)expoDoors(u,pos.y,v,fine.visible)
      return d2<range2
    }
  }
}

// 6月の入口の接写と全景。下二段を含む国名は会場案内図P03と対照。
function commonsPaper(scale){
  const c=document.createElement('canvas')
  c.width=512*scale;c.height=1024*scale
  const g=c.getContext('2d')
  g.scale(scale,scale)
  const blue='#125fae',red='#d12639',paper='#fbfaf9',ink='#131522'
  g.fillStyle=paper;g.fillRect(0,0,512,1024)
  function text(t,x,y,h,w,weight=700,color=ink,align='center'){
    g.font=weight+' '+h+'px Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
    g.save();g.textAlign=align;g.textBaseline='middle';g.fillStyle=color
    g.translate(x,y);g.scale(w/Math.max(1,g.measureText(t).width),1)
    g.fillText(t,0,0);g.restore()
  }
  function path(path,color){
    g.fillStyle=color;g.fill(new Path2D(path))
  }
  path('M92 67H164A49 49 0 0 1 164 165H92A49 49 0 0 1 92 67Z','#008269')
  text('P03',128,119,57,119,700,paper)
  const places=[213,270,327,384,421,464,520]
  for(const [i,letter] of [...'コモンズ-A館'].entries()){
    g.save();g.translate(155,places[i])
    if(i===4)g.rotate(Math.PI/2)
    text(letter,0,0,57,i===4?18:i===5?46:54)
    g.restore()
  }
  g.save();g.translate(89,195);g.rotate(Math.PI/2)
  text('COMMONS-A PAVILION',0,0,39,405,500,ink,'left')
  g.restore()
  const rows=[
    ['bb','バルバドス','Barbados'],
    ['bo','ボリビア','Bolivia'],
    ['bi','ブルンジ','Burundi'],
    ['km','コモロ','Comoros'],
    ['sz','エスワティニ','Eswatini'],
    ['gh','ガーナ','Ghana'],
    ['gd','グレナダ','Grenada'],
    ['gw','ギニアビサウ','Guinea-Bissau'],
    ['ke','ケニア','Kenya'],
    ['xk','コソボ','Kosovo'],
    ['kg','キルギス','Kyrgyz Republic'],
    ['mw','マラウイ','Malawi'],
    ['mu','モーリシャス','Mauritius'],
    ['mk','北マケドニア','North Macedonia'],
    ['pw','パラオ','Palau'],
    ['pg','パプアニューギニア','Papua New Guinea'],
    ['rw','ルワンダ','Rwanda'],
    ['kn','セントクリストファー・ネービス','Saint Christopher and Nevis'],
    ['lc','セントルシア','Saint Lucia'],
    ['ws','サモア','Samoa'],
    ['sc','セーシェル','Seychelles'],
    ['sb','ソロモン','Solomon Islands'],
    ['lk','スリランカ','Sri Lanka'],
    ['sr','スリナム','Suriname'],
    ['to','トンガ','Tonga'],
    ['tt','トリニダード・トバゴ','Trinidad and Tobago'],
    ['ug','ウガンダ','Uganda'],
    ['vu','バヌアツ','Vanuatu'],
    ['ye','イエメン','Yemen']
  ]
  for(const [j,[id,ja,en]]of rows.entries()){
    const x=j<15?26:137,y=665+20*(j%15)
    drawFlag(g,id,x,y,15.5,10.33)
    text(ja,x+19,y+2.5,7.7,Math.min(ja.length*7.4,88),600,ink,'left')
    text(en,x+19,y+10.3,6.8,Math.min(en.length*3.62,88),500,ink,'left')
  }
  function page(i,draw){
    g.save();g.translate(268,8+182*i)
    path('M0 0H50L0 33Z M238 78Q222 142 195 168H238Z',red)
    path('M0 40Q21 28 30 27L0 105Z M96 0Q178 17 208 21L238 39V0Z M0 137Q59 163 103 168H0Z',blue)
    path('M0 106L19 115Q14 133 40 142L54 159L0 137Z M108 3L170 11Q137 28 108 3Z','#8fcce6')
    draw()
    g.restore()
  }
  page(0,()=>{
    text('コモンズ-A館',119,56,17.8,102)
    text('入口',119,87,18.8,39)
    text('Commons-A pavilion Entrance',119,122,10.9,179,600)
  })
  page(1,()=>{
    text('防犯カメラ作動中',119,60,19,170)
    text('Security cameras',119,95,17,145)
    text('in operation',119,117,17,102)
  })
  page(2,()=>{
    text('21:00閉館',119,63,22,126)
    text('The Pavilion closes',119,99,16,157)
    text('at 9:00 P.M.',119,119,16,91)
  })
  page(3,()=>{
    // 6月20日の右端と別の来場記の左半分を照合。見えない語尾は文字を作らず印刷の線を残す。
    g.save();g.translate(20,4)
    path('M24 146L26 104Q32 91 44 90L66 91Q76 94 78 117L72 153L27 149Z','#273557')
    path('M48 85L51 96L61 100L61 86Z M44 69Q38 71 38 78L41 80Q43 90 53 91L64 85L68 70L54 59Z','#d0997b')
    path('M37 74Q36 53 51 54Q67 55 70 75L66 84L61 79Q61 68 46 65L41 70Z','#1d192c')
    path('M38 121L57 125L60 115L68 113Q74 126 68 132L54 135L34 132Z','#925e59')
    path('M66 92L77 93L75 149H69Z','#7f1832')
    path('M33 110Q36 108 47 110L42 127L27 121Z','#263259')
    g.restore()
    text('Please',111,83,14.5,53,650,ink,'left')
    text('your',111,109,14,38,650,ink,'left')
    const strokes=[[42,33,6,48,36,6,54,40,4,60,40,4,66,40,4,72,41,3,78,39,6,83,37,6,90,40,7,96,43,8,102,42,9,107,42,9,113,42,9,119,41,8,125,43,7,131,43,5,137,42,4,142,41,9,148,42,9,154,44,5,160,41,5,166,42,5,172,42,7,177,40,6,183,41,6,189,42,7,195,41,10,201,41,10,207,41,9,212,40,10,218,39,10],[170,83,8,176,83,8,182,84,8,188,84,7,193,84,8,199,83,7,205,82,4,211,82,4],[155,110,6,161,110,7,167,110,6,173,110,6,178,109,6,184,108,5],[111,134,7,117,134,6,122,133,6,128,133,8,134,134,7,140,134,7,146,134,7,152,133,6,157,132,5,163,132,5]]
    for(const row of strokes){
      for(let i=0;i<row.length;i+=3){
        const k=row[i+2]
        g.fillStyle='rgba(41,43,62,'+(.18+k*.035)+')'
        g.fillRect(row[i]-3,row[i+1]-.57*k,5.95,1.14*k)
      }
    }
  })
  return c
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
    if(i===0){
      signs.push([48.498,1.821,.422,.298,0],[48.966,1.821,.419,.296,1],[48.966,1.48,.419,.296,2])
    }else signs.push([u+.059,1.45,.292,.206,3])
  }
  // Hikari-21。縦板は国名の下段まで、入口は上2枚＋下1枚。右の戸は別の注意。
  const tex=new T.Texture()
  tex.flipY=false
  const xyz=[],uv=[],idx=[]
  const card=(x,y,z,w,h,l,t,r,b)=>{
    const k=xyz.length/3
    for(const [i,j]of [[0,0],[0,1],[1,1],[1,0]]){
      xyz.push(x+w*(i-.5),y+h*(.5-j),z)
      uv.push((i?r:l)/512,(j?b:t)/1024)
    }
    idx.push(k,k+1,k+2,k+2,k+3,k)
  }
  for(const [x,y,w,h,j] of signs)card(x,y,.031,w,h,268,8+182*j,506,176+182*j)
  metal(61.276,1.652,.015,.633,2.413,.034,0xd3d5d5)
  card(61.276,1.652,.036,.622,2.395,1,1,255,1023)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const mat=s.light.material(10,tex,[.958,.966,.97])
  mat.side=T.FrontSide
  const notice=new T.Mesh(g,mat);notice.name='コモンズ-A　館名と掲示';front.add(notice)
  const compact=innerWidth<800||navigator.maxTouchPoints>1
  const cameraPoint=new T.Vector3()
  let last=0
  notice.onBeforeRender=(_renderer,_scene,camera,_geometry,active)=>{
    if(active!==mat)return
    cameraPoint.setFromMatrixPosition(camera.matrixWorld)
    notice.worldToLocal(cameraPoint)
    const {x,y,z}=cameraPoint
    const dist=Math.hypot(Math.max(48.25-x,x-61.59,0),Math.max(.42-y,y-2.86,0),z)
    const scale=dist<(last>1?4.5:3.25)?(compact?2:3):1
    if(scale===last)return
    if(last)tex.dispose()
    tex.image=commonsPaper(scale)
    tex.anisotropy=compact?4:8
    tex.needsUpdate=true
    last=scale
  }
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
// 10月4日、コモンズE。戸を閉めた協会の記録に9月23日と10月の同じ紙の接写を重ねる。
// 展示ごとの臨時休止や、9月だけのスタンプラリーの時間表は固定しない。
const eastPaper=[
 // 共有紙面内の左上・幅・高さ
 [6,6,242,170],[258,6,242,170],[510,6,242,170],[762,6,242,170],
 [6,187,328,232],[344,187,244,172],[600,187,248,175],[857,187,248,175],
 [6,430,285,405],[302,430,286,405],[600,384,318,225],[600,619,248,175],
 [857,619,248,175],[600,806,148,206],[760,806,256,181]
]
function expoDoorSheet(scale){
 const sheet=document.createElement('canvas')
 sheet.width=1152*scale;sheet.height=1024*scale
 const c=sheet.getContext('2d')
 c.scale(scale,scale)
 const blue='#006bb1',sea='#00528c',red='#e71933',ink='#282832',grey='#e0e7ea',white='#fff'
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const path=(shape,col)=>{c.fillStyle=col;c.fill(new Path2D(shape))}
 function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function print(t,x,y,w,h,col=ink,bold=650,face='"Hiragino Sans","Noto Sans JP",Arial,sans-serif',edge=0){
  c.font=bold+' 96px '+face
  c.textBaseline='alphabetic';c.textAlign='left'
  const q=c.measureText(t)
  c.save();c.translate(x,y)
  c.scale(w/(q.actualBoundingBoxRight+q.actualBoundingBoxLeft),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
  if(edge){
   c.strokeStyle=white;c.lineWidth=edge;c.lineJoin='round'
   c.strokeText(t,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent)
  }
  c.fillStyle=col;c.fillText(t,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);c.restore()
 }
 function page(i,pageW,fn){
  const [x,y,w,h]=eastPaper[i]
  c.save();c.translate(x,y)
  rect(-1,-1,w+2,h+2,'#f9faf9')
  c.beginPath();c.rect(0,0,w,h);c.clip()
  c.scale(w/pageW,h/(pageW===285?405:pageW===148?206:pageW/1.4142))
  fn();c.restore()
 }
 function wave(){
  path('M0 0H84Q75 34 43 18L0 7ZM0 169Q35 151 57 149Q76 148 93 171Z',grey)
  path('M3 4C21 28 40 79 3 94ZM221 3H237V74Q224 65 221 3',blue)
  path('M175 171Q188 122 238 113V171Z',red)
 }
 function wide(){
  path('M175 4Q240 66 328 24V0H170Z M0 133Q29 167 30 232H0Z','#cbd1d5')
  path('M0 50C50 -27 113 66 268 0H0Z',blue)
  path('M46 232C86 189 112 236 200 211Q279 184 320 232Z M328 102Q298 147 328 195Z',red)
 }
 function logo(x,y,r){
  for(let i=0;i<12;i++){
   const a=.52*i,j=x+Math.cos(a)*r,k=y+Math.sin(a)*r
   disk(j,k,r*(i%3?.31:.48),red)
   if(!(i%3))disk(j-r*.11,k-r*.11,r*.14,white)
  }
 }
 page(0,242,()=>{
  wave()
  print('コモンズEには',69,26,111,17)
  print('重ね押しスタンプ',27,54,164,20,blue,750);print('は',194,55,19,19)
  print('ございません',67,84,111,19)
  print('There are no layered stamps',45,113,152,12,sea)
  print('in Commons-E.',79,131,84,10,sea)
 })
 page(1,242,()=>{
  wave()
  print('コモンズEには',66,16,109,15)
  print('トイレは',65,43,117,25)
  print('ございません',37,83,170,24)
  print('There is no toilet in',56,125,131,12,sea)
  print('Commons-E',80,143,82,12,sea)
 })
 page(2,242,()=>{
  wave()
  print('漫画展に',21,41,70,18)
  print('スタンプ',94,41,80,18,blue);print('は',179,41,19,18)
  print('ございません。',51,69,145,20)
  print('There is no stamp in',66,100,107,11,sea)
  print('the Manga Exhibition.',65,114,112,11,sea)
 })
 page(3,242,()=>{
  wave()
  print('入口専用',47,34,149,32,ink,580)
  print('ENTRANCE',37,83,169,24,blue,610)
  print('ONLY',83,119,78,25,blue,610)
 })
 page(4,328,()=>{
  wide()
  logo(140,52,10)
  print('OSAKA, KANSAI, JAPAN',155,45,47,4)
  print('EXPO',155,52,22,7,red);print('2025',178,52,24,7,blue)
  print('バーチャル万博',71,75,186,25,blue,860)
  print('まるわかり展',56,108,215,42,blue,890)
  for(const a of [0,1]){
   c.save();c.translate(a?328:0,0);if(a)c.scale(-1,1)
   path('M53 116L41 112L42 119Z M55 110L44 104L48 99Z M60 106L55 97L61 94Z',blue)
   c.restore()
  }
  print('〜ワクワク発見！新しい万博のとびらを開こう！〜',62,161,204,9,blue,810)
  print('主催：2025年日本国際博覧会協会',118,198,92,5.4)
 })
 page(5,244,()=>{
  const brush='"YuMincho","Hiragino Mincho ProN",serif'
  path('M63 100C51 123 40 96 32 96C4 97 6 140 30 140Q53 145 63 119Q48 139 24 126Q26 120 45 126Q65 128 63 100Z','#d61831')
  for(const [s,x,y]of [['MANGA',40,32],['JAPAN',48,69]]){
   for(const [i,t]of Array.from(s).entries()){
    c.save();c.translate(x+21*i,y+i*.52);c.rotate(.025*(i-2))
    print(t,0,0,t==='J'?14:17,t==='J'?36:26,'#122133',860,brush);c.restore()
   }
  }
  print('万博漫画展',58,109,102,17,ink,780,brush)
  c.save();c.translate(151,40);c.rotate(-.19)
  print('和',-4,0,64,61,ink,970,brush)
  path('M-2 19Q21 3 30 3L32 8L8 14ZM2 28Q25 25 32 17Q31 24 7 31L-7 35Z M17 49Q13 74 -2 71L13 58Z',ink)
  c.restore()
  // 文字の下に印刷された城の天守、両脇の枝と瓦。
  for(let i=0;i<5;i++){
   const x=184-i*3,y=93+i*10
   rect(x,y,16+6*i,9,'#55616d')
   path('M'+(x-8)+' '+(y+3)+'l'+(14+3*i)+' -10l'+(17+3*i)+' 9l8 -2l-4 5h-'+(30+6*i)+'Z',ink)
   for(let j=0;j<i+2;j++)rect(x+3+j*6,y+5,1.5,4,white)
  }
  path('M170 130L155 95L171 114L167 82L178 108L191 82L186 122L227 96L207 124L230 118L193 138Z','#2b3540a3')
 })
 page(6,242,()=>{
  wave()
  print('万博漫画展の営業時間は',51,32,166,12)
  print('9:00〜18:00',21,51,122,17,red)
  print('となります。',145,55,84,13)
  print('The operating hours for',38,82,169,15,sea)
  print('Banpaku Manga Exhibition',29,101,185,16,sea)
  print('are',57,126,26,10,sea)
  print('9:00~18:00',90,117,104,20,red)
 })
 page(7,242,()=>{
  wave()
  print('10:00〜19:00',43,117,134,19,red)
  print('GREEN × EXPO 2027',31,15,181,17)
  print('スタンプ',81,40,82,17)
  // 写真上で潰れている2行と斜線は、行送り・色・切れ目を維持。
  path('M30 67H55V72H30Z M58 67H147V73H58Z M150 67H181V73H150Z M184 67H210V72H184Z',sea+'aa')
  path('M32 91H71V96H32Z M74 91H114V98H74Z M118 92H137V97H118Z M140 91H173V96H140Z M177 91H211V96H177Z M78 102H126V106H78Z M131 102H166V107H131Z',ink+'99')
 })
 page(8,285,()=>{
  rect(0,0,285,405,'#cce1ee')
  // 和のポスターの構図。天守の屋根、左の甲冑と手元、右の長い袖と髪、帯の順。
  for(let i=0;i<5;i++){
   const x=178-i*13,y=42+40*i
   rect(x,y,62+21*i,48,'#e9eae3')
   path('M'+(x-18)+' '+(y+7)+'l'+(44+11*i)+' -33l'+(42+12*i)+' 25l18 -4l-9 13l-'+(45+11*i)+' -20l-'+(43+11*i)+' 24Z','#7793a5')
   for(let j=0;j<6+2*i;j++)rect(x+3+10*j,y+11,4,17,'#91a3a8')
  }
  path('M157 211Q158 119 203 126Q246 118 248 172Q256 211 282 208Q263 221 237 200L279 275L244 294L161 229Z','#955e5b')
  path('M176 151Q191 139 210 145L211 170L201 182L190 181L177 166Z','#f8e1d2')
  path('M169 158Q171 130 208 134L223 162L208 151L205 157L193 148L190 155L178 151L175 157Z','#b57476')
  disk(185,162,2.5,'#473443');disk(203,160,2.6,'#473443')
  path('M192 186L206 177Q245 180 252 253L244 278L277 405H131L141 249L145 210Z','#cc576e')
  path('M178 179L194 200L210 176L205 208L183 241L224 297L269 389H154L143 204Z','#f4c3c7')
  path('M177 187L147 218L153 277L170 242L211 186L198 193L192 208Z','#faf1e1')
  path('M242 183Q262 177 281 164Q232 196 217 150L236 184L238 230L230 200L235 217Q217 206 216 179Z','#b07065')
  path('M84 27Q62 56 69 96L86 120L153 124Q126 93 131 49L193 64Q153 44 122 39L145 15L111 32L97 10Z','#567b81')
  path('M73 45L116 51L125 83L117 96L91 110L77 87Z','#ecddcf')
  path('M69 39L98 42L115 50L137 51L126 69L81 56L78 77L73 70L82 90L104 89L119 96L98 110L84 103L70 85Z','#ebedef')
  path('M70 42Q109 27 128 52L151 110L119 99L124 84L119 61L72 53L64 70Z','#4c696a')
  path('M61 112L96 102L112 92L148 107L177 170L163 232L150 239L153 266L183 385H24L52 299L29 277L39 200L24 205L45 132Z','#252831')
  path('M32 164L60 116L116 107L89 139L112 189L73 214L39 192ZM142 226L154 248L152 300L123 255Z','#474855')
  path('M55 208L127 230L131 213L76 190Z M54 233L87 221L107 235L67 247Z','#b19059')
  for(const [x,y,n,m]of [[132,117,5,6],[32,231,9,11],[56,178,4,4]]){
   for(let j=0;j<m;j++){
    rect(x+j*1.8,y+j*11,n*8,9,'#454351')
    for(let i=0;i<n;i++)rect(x+3+i*8+j*1.8,y+j*11+2,2.6,5.4,(i+j)%4?'#b39662':'#ddd398')
   }
  }
  path('M74 222L238 251L236 262L151 250L75 227Z','#35303b')
  path('M141 228L148 228L137 256L127 254Z M43 170L81 197L82 206L35 182Z','#c7a65f')
  logo(37,27,14);print('EXPO',21,51,30,6);print('2025',22,60,29,7)
  print('大阪・関西万博',99,22,91,12,sea)
  print('EXPO2025',117,40,58,9,sea)
  for(const [i,t]of ['漫','画','展'].entries())print(t,24+i*85,276,54,50,'#af0023',750,'"Hiragino Sans","Noto Sans JP",sans-serif',11)
  print('「侍の武士道」と「姫の優雅さと勇気」',29,344,223,9.8,'#b2082b',800,'"Hiragino Mincho ProN",serif',5)
  rect(0,385,285,20,'#2c65aa')
  print('展示期間',68,390,35,8,white)
  print('2025.4.13',136,390,37,8,white);print('（日）→ 10.13（月）',173,390,60,8,white)
 })
 page(9,285,()=>{
  rect(0,0,285,405,'#4a7049')
  // 緑の野と上部の紫の花、横切るオレンジの花を点と輪郭で再構成。
  for(const [x,y,w,h,col]of [[141,33,170,58,'#8573ae'],[145,94,41,64,'#92bbc8'],[228,159,36,67,'#ed9037'],[56,157,66,53,'#ff925f'],[60,90,64,13,'#db232c'],[109,239,46,52,'#c43347'],[55,327,93,31,'#ad6399'],[231,310,113,55,'#548858']]){
   for(let j=1;j<173;j++){
    const r=Math.sqrt(j/170)
    disk(x+w*r*Math.cos(2.4*j),y+h*r*Math.sin(2.4*j),j%4?6.8:1.6,j%4?col:j%5?'#ffe5e3':'#efc63c')
   }
  }
  const face='Arial,sans-serif'
  for(const [i,t]of ['GREEN','×','EXPO','2027'].entries()){
   const j=i===1
   print(t,j?125:12,[21,97,163,285][i],j?35:257,j?36:51,white,300,face)
  }
  rect(0,366,285,39,white)
  print('2027年国際園芸博覧会',7,375,117,9,ink,450)
  print('開催期間　2027年3月19日（金）－9月26日（日）',7,391,113,4.3,ink,480)
  print('EXPO',157,374,17,4);print('2027',157,380,17,4)
  print('Bureau',197,374,15,3.1);print('International',197,378,24,3.1);print('des Expositions',197,382,29,3.1)
  print('AIPH',240,377,15,5)
  disk(146,378,6,'#70b899');disk(187,379,6,'#49527a');disk(233,378,5,'#db675c')
  // 右下のコードは外形と三つの切り欠きだけ。リンクを作らない。
  for(const [x,y]of [[260,373],[272,373],[260,385]]){
   rect(x,y,7,7,ink);rect(x+1,y+1,5,5,white);rect(x+2,y+2,3,3,ink)
  }
  rect(269,382,9,10,'#90949a')
 })
 page(10,328,()=>{
  rect(0,0,328,232,'#fbf9eb');wide()
  print('万博漫画展＆バーチャル万博展の入口はこちら',21,33,279,13,ink,500)
  print('The entrance to the Virtual Expo Exhibition',26,49,234,9.5,sea)
  print('and the Expo Manga Exhibition is this way',26,60,231,10,sea)
  print('The operating hours',17,84,128,12,sea)
  print('営業時間',19,99,57,13,ink,500)
  print('The Expo Manga Exhibition',26,122,174,11.5,sea)
  print('万博漫画展：',26,139,70,12,ink,500)
  print('9:00〜18:00',100,137,97,15,red,540);print('まで',199,141,19,9)
  print('The Virtual Expo Exhibition',26,166,170,13,sea)
  print('バーチャル万博展：',26,182,93,11,ink,500)
  print('10:00〜20:00',123,181,106,14,red,540);print('まで',231,184,18,10)
 })
 page(11,242,()=>{
  wave()
  // 閉じた扉の下端の紙。題字と赤い行の濃淡の幅だけを退避。
  path('M50 30H193V37H50Z M23 50H77V59H23Z M82 50H182V58H82Z M188 51H219V59H188Z M39 72H93V79H39Z M99 72H206V81H99Z M69 97H178V102H69Z',sea+'ab')
  path('M53 120H116V135H53Z M121 124H132V128H121Z M138 119H187V135H138Z',red+'bf')
 })
 page(12,242,()=>{
  path('M2 33Q26 0 79 16V0H5Z','#7ea73a')
  path('M3 59Q19 52 21 28Q8 31 3 59Z',red)
  path('M174 165Q219 135 239 98V164Z',blue)
  print('GREEN×EXPO 2027',29,28,132,13,sea)
  path('M164 28H209V42H164Z M72 53H98V58H72Z M101 53H145V58H101Z M147 53H163V58H147Z M52 63H190V67H52Z M33 149H155V154H33Z',ink+'95')
  disk(81,99,15,'#8db341');disk(76,94,7,'#ee6278')
  path('M62 95Q80 117 101 97Q76 104 68 90Z',blue)
  print('EXPO',70,121,22,6);print('2027',70,130,22,6)
  disk(151,101,28,'#90bfe4');disk(151,101,23,'#253764');logo(149,96,9)
  path('M132 114L146 119L157 107L170 106L157 123L143 124Z','#5a98b1')
 })
 page(13,148,()=>{
  rect(0,0,148,206,'#4f5050')
  rect(28,24,78,157,'#9c9e9d')
  rect(30,26,75,153,'#898b8a')
  rect(55,160,22,4,'#b1b2b2')
  // 灰色の蓋の上の和英二段。内容未確認。
  for(const x of [10,23,36,49])rect(x,4,10,11,'#c6c8c6')
  rect(10,17,32,4,grey);rect(44,17,19,4,grey)
 })
 page(14,242,()=>{
  wave()
  path('M44 41H78V52H44Z M80 41H196V55H80Z M36 70H110V80H36Z M118 71H210V83H118Z M51 99H72V108H51Z M78 99H164V108H78Z M167 99H195V109H167Z M27 133H205V139H27Z',ink+'b1')
 })
 return sheet
}
function eastNotices(s,front,mobile){
 const xyz=[],uv=[],ix=[]
 function panel(x,y,w,i){
  const [u,v,a,b]=eastPaper[i],j=xyz.length/3,h=w*b/a
  for(const [p,q]of [[0,1],[1,1],[1,0],[0,0]]){
   xyz.push(x+(p-.5)*w,y+(.5-q)*h,-.014)
   uv.push((u+p*a)/1152,1-(v+q*b)/1024)
  }
  ix.push(j,j+1,j+2,j,j+2,j+3)
 }
 // 右の扉に和と入口。中央の戸先の隣にバーチャル展。丁番・戸境をまたがない。
 panel(4.69,1.59,.691,9)
 panel(5.36,2.13,.544,12);panel(5.36,1.722,.544,12);panel(5.36,1.317,.544,7)
 panel(7.05,1.952,.62,1);panel(7.72,1.952,.62,10);panel(7.371,1.202,.68,13)
 panel(9.99,2.365,1.084,0);panel(9.99,1.585,1.084,1)
 panel(12.456,2.266,1.267,4)
 panel(11.785,1.634,.34,14);panel(12.366,1.622,.442,10)
 panel(12.883,1.622,.469,10);panel(12.883,1.28,.469,11)
 panel(14.198,2.258,.908,5)
 panel(13.64,1.702,.519,3);panel(13.64,1.315,.519,6);panel(14.344,1.419,.697,8)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals()
 const tex=new T.Texture()
 tex.anisotropy=mobile?4:8
 const mat=s.light.material(10,tex,[.962,.966,.974])
 mat.side=T.FrontSide
 const item=new T.Mesh(g,mat)
 item.name='コモンズ-E　漫画展・まるわかり展と戸の案内'
 front.add(item)
 const near=rangePrint(tex,item,r=>expoDoorSheet(r===1?(mobile?2:3):.5),6.1,8.7)
 return (x,y,z,show)=>near(Math.max(0,4.34-x,x-14.7)**2+Math.max(0,.82-y,y-2.83)**2+(z+.014)**2,show)
}


// S14、8月15日の縦板と会期の接写。触知図は別の紙。館名下に英名順で13行と12行。
const southCountries=[
 ["ag","アンティグア・バーブーダ","Antigua and Barbuda",77,51],
 ["bz","ベリーズ","Belize",29,15],
 ["bt","ブータン","Bhutan",30,18],
 ["bf","ブルキナファソ","Burkina Faso",51,32],
 ["cm","カメルーン","Cameroon",37,24],
 ["cu","キューバ","Cuba",29,12],
 ["cd","コンゴ民主共和国","Democratic Republic of the Congo",63,78],
 ["gq","赤道ギニア","Equatorial Guinea",39,43],
 ["gn","ギニア","Guinea",23,17],
 ["hn","ホンジュラス","Honduras",44,23],
 ["la","ラオス","Lao People’s Democratic Republic",23,78],
 ["lr","リベリア","Liberia",28,16],
 ["mg","マダガスカル","Madagascar",49,29],
 ["ml","マリ","Mali",15,10],
 ["mh","マーシャル","Marshall Islands",37,38],
 ["mn","モンゴル","Mongolia",31,22],
 ["ng","ナイジェリア","Nigeria",43,17],
 ["pk","パキスタン","Pakistan",39,19],
 ["ps","パレスチナ","Palestine",37,22],
 ["md","モルドバ","Republic of Moldova",29,47],
 ["st","サントメ・プリンシペ","Sao Tome and Principe",71,53],
 ["ss","南スーダン","South Sudan",39,30],
 ["sd","スーダン","Sudan",29,15],
 ["tj","タジキスタン","Tajikistan",45,22],
 ["tg","トーゴ","Togo",21,12]
]

// 5月10日の正面と8月15日の接写。COMMONS-F は大文字、Pavilion は頭文字だけ。
function shortPanel(c,line){
 c.beginPath();c.roundRect(39,72,178,107,53.5)
 c.fillStyle='#14a7d8';c.fill()
 for(const [t,x,w] of [['C',72,34],['0',121,33],['5',161,33]]){
  line(t,x-.75,103,w+1,49,700,'#106389')
  line(t,x,100.5,w,49,700,'#fff')
 }
 for(const [t,x,y,w,h]of [
  ['コ',134,212,42,40],['モ',131,269,48,43],['ン',134,328,46,43],
  ['ズ',131,379,53,51],['-',153,446,7,20],['F',139,480,29,45],['館',126,540,55,53]
 ])line(t,x,y,w,h,700)
 c.save();c.translate(97,211);c.rotate(Math.PI/2)
 line('COMMONS-F Pavilion',0,0,311,24,500)
 c.restore()
 for(const [id,jp,en,y,jw,ew] of [
  ['am','アルメニア','Armenia',669,55,32],
  ['bn','ブルネイ・ダルサラーム','Brunei Darussalam',697,120,68],
  ['kz','カザフスタン','Kazakhstan',725,65,41]
 ]){
  drawFlag(c,id,55,y,23,15.6)
  line(jp,84,y,jw,10.4,650)
  line(en,84.4,y+12,ew,6.4,500)
 }
}

// 6月2日掲載の接写とDaichi18。掲載した国と並び順はこの柱の1列に合わせる。
function commonsCBoard(c,line){
 c.beginPath();c.roundRect(40,48,176,109,54.5)
 c.fillStyle='#e65c23';c.fill()
 for(const [t,x,w] of [['S',70,33],['0',118,32],['1',160,26]]){
  line(t,x-.9,81,w+.8,48,700,'#743724')
  line(t,x,78.5,w,48,700,'#fff')
 }
 for(const [t,x,y,w,h]of [
  ['コ',135,194,40,39],['モ',132,252,47,43],['ン',135,312,44,43],
  ['ズ',132,365,51,51],['-',154,438,7,19],['C',134,471,37,47],['館',128,534,52,53]
 ])line(t,x,y,w,h,700)
 c.save();c.translate(95,190);c.rotate(Math.PI/2)
 line('COMMONS-C Pavilion',0,0,321,21,500)
 c.restore()
 const list=[
  ["me","モンテネグロ","Montenegro",61,41],
  ["hr","クロアチア","Croatia",51,23],
  ["pa","パナマ","Panama",32,27],
  ["ga","ガボン","Gabon",31,21],
  ["si","スロベニア","Slovenia",51,27],
  ["sm","サンマリノ","San Marino",51,37],
  ["uy","ウルグアイ","Uruguay",51,27],
  ["il","イスラエル","Israel",51,18],
  ["gt","グアテマラ","Guatemala",51,36],
  ["sk","スロバキア","Slovakia",51,27],
  ["ua","ウクライナ","Ukraine",51,25]
 ]
 for(const [i,[id,jp,en,jw,ew]]of list.entries()){
  const y=660+28.68*i
  drawFlag(c,id,82.5,y+1.4,25.2,16.8)
  line(jp,112,y,jw,10.3,650)
  line(en,112.3,y+12,ew,6.65,500)
 }
}

// 10月5日8時06分の写真と、扉の閉まった正面。下部は2枚とも白い。
function commonsEBoard(c,line){
 c.beginPath();c.roundRect(42,75,172,102,51)
 c.fillStyle='#d7491c';c.fill()
 for(const [t,x,w] of [['S',72,27],['1',128,22],['7',158,27]]){
  line(t,x-.9,109,w+.9,38,700,'#783e2a')
  line(t,x,107,w,38,700,'#fff')
 }
 for(const [t,x,y,w,h] of [
  ['コ',133,210,44,42],['モ',130,267,50,46],['ン',133,327,48,45],
  ['ズ',131,381,49,50],['-',153,445,9,22],['E',137,479,32,47],['館',126,540,57,54]
 ])line(t,x,y,w,h,700)
 c.save();c.translate(95,209);c.rotate(Math.PI/2)
 line('COMMONS-E Pavilion',0,0,312,23,550)
 c.restore()
}

function commonsSheet(scale,code){
 const sheet=document.createElement('canvas')
 sheet.width=256*scale;sheet.height=1024*scale
 const c=sheet.getContext('2d')
 c.scale(scale,scale)
 c.fillStyle='#fafaf9';c.fillRect(0,0,256,1024)
 function line(t,x,y,w,h,weight=600,col='#242632'){
  c.font=weight+' 96px "Hiragino Sans","Noto Sans JP",Arial,sans-serif'
  c.textBaseline='alphabetic';c.textAlign='left'
  const q=c.measureText(t)
  c.save();c.translate(x,y)
  c.scale(w/(q.actualBoundingBoxRight+q.actualBoundingBoxLeft),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
  c.fillStyle=col;c.fillText(t,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);c.restore()
 }
 if(code==='C'){commonsCBoard(c,line);return sheet}
 if(code==='E'){commonsEBoard(c,line);return sheet}
 if(code==='F'){shortPanel(c,line);return sheet}
 c.beginPath();c.roundRect(42,48,172,98,49)
 c.fillStyle='#df501e';c.fill()
 // 記号下の細い影と、Sのあとの空き。
 for(const [t,x,w] of [['S',70,34],['1',119,24],['4',151,37]]){
  line(t,x-.8,73.4,w+.9,50,700,'#733929')
  line(t,x,71,w,50,700,'#fff')
 }
 for(const [t,x,y,w,h]of [
  ['コ',137,177,42,45],['モ',132,236,51,50],['ン',134,296,49,48],
  ['ズ',129,352,57,56],['-',154,416,8,16],['D',134,443,49,50],['館',128,501,59,59]
 ])line(t,x,y,w,h,700)
 c.save();c.translate(102,176);c.rotate(Math.PI/2)
 line('COMMONS-D PAVILION',0,0,437,29,500)
 c.restore()
 for(const [i,[id,jp,en,jw,ew]] of southCountries.entries()){
  const x=i<13?25.5:136,y=687+21.71*(i%13)
  drawFlag(c,id,x,y,16.55,11.45)
  line(jp,x+19.25,y+.1,jw,7.8,650)
  line(en,x+19.4,y+10.5,ew,5.45,500)
 }
 return sheet
}

function commonsDirectory(s,front,mobile,code){
 const short=code==='F'
 const texture=new T.Texture()
 texture.anisotropy=mobile?4:8
 const mat=s.light.material(10,texture,[.961,.965,.974])
 mat.side=T.FrontSide
 if(code==='D')mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   result+=base*vec3(1.18,1.03,.84)*mix(.42,.82,smoothstep(.02,3.1,P.y))*max(night,smoothstep(.32,1.,after));
   if(any(isnan(result))`)
 const [width,height]=code==='E'?[.60,2.404]:code==='C'?[.605,2.55]:short?[.604,2.586]:[.607,2.428]
 const board=new T.Mesh(new T.PlaneGeometry(width,height),mat)
 if(short){
  const a=-.138223,b=-.990401
  board.name='コモンズ-F　C05の館名と国旗'
  board.rotation.y=Math.atan2(b,a)
  board.position.set(2.16431+a*8.44+b*.0378,1.696,-15.50612-b*8.44+a*.0378)
 }else if(code==='E'){
  board.name='コモンズ-E　S17の館名'
  board.position.set(16.05,1.612,.0378)
 }else if(code==='C'){
  board.name='コモンズ-C　S01の館名と国旗'
  board.position.set(44.55,1.63,.0378)
 }else{
  board.name='コモンズ-D　S14の館名と国旗'
  board.position.set(40.687,1.709,.0378)
 }
 front.add(board)
 const near=rangePrint(texture,board,r=>commonsSheet(r===1?(mobile?3:4):1,code),5.4,7.25)
 const p=board.position,depth=short?p.z:0
 return (x,y,z,show)=>near((x-p.x)**2+(y-p.y)**2+(z-depth)**2,show)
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
