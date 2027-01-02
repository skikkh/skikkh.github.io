import {record,follow} from './ext-l-ink.js'
import {finePattern,printCoverage} from './fine-pattern.js'
// 4踏切の両側のサービス車路。各列は測量の半径方向距離、左縁、右縁。
// 一般通路との境界、車止め、外周側の折れを、車線ごとの測量断面に合わせる。
import * as T from './lib/three.module.min.js'
import {hangLaneSign} from './ext-w-lane-sign.js'
// r、左右の軸 u、開いた面の傾き、固定の袖の端、比較する姿勢（1 は u−、2 は u＋を開く）。
// 時刻を持たせず、同じ観察点を選び直すたびに実写の静止状態だけを表示する。
export const laneGateViews=[
  [8,'GATE8',340.68,-1.90,3.91,[.14,.66],[-3.55,5.90],[3,2,0]],
  [22,'GATE22',340.16,-3.25,2.65,[-.316,-.50],null,[3,0]],
  [22,'GATE22IN',302.52,-3.35,2.65,[.203,.204],[-3.80,3.14],[3,0]],
  [74,'GATE74',340.60,-3.18,2.60,[-.50,.56],[-4.95,4.75],[1,3,1,0]],
  // 50番外側（関西パビリオンの前）。実写 RL-out22 では両側の扉が網に沿って開いたまま。手前の袖は店の前の通路へ約2.2m出る。
  // 閉じた姿の資料は無いので、開いた姿だけを出す。
  [50,'GATE50',340.7,-2.95,3.48,[.13,.13],[-5.15,null],[3]],
  // 8番は既設の網端支柱を共用。74番内側は左右で柱の半径が異なる。末尾の2値が各支点の r。
  [8,'GATE8IN',302.90,-2.26,3.51,[.13,.135],null,[3,0]],
  // 6月20日、リング外から見て奥の門扉。画面左（ポルトガル館側・u＋）から開き、右（カナダ館側・u−）から閉じる。
  [74,'GATE74IN',300.8995,-1.978,2.391,[.556,.070],null,[2,3,2,0],[301.347,300.452]]
]
const arms={
  8:{
    inner:[[255,-8.51,-2.86],[281.8,-5.10,.76],[302.92,-2.35,3.58]],
    outer:[[340.85,-2.72,4.29],[346.24,-1.18,7.44],[352.5,-.15,8.08],[360.6,1.35,8.85],[386.3,4.56,12.15],[411.86,7.94,15.35]],
    rails:[[282.6,302.9,-2.70,.13],[281.8,302.9,3.18,.135],[341.36,349.72,7.2,.13]],
    asphalt:360.6,line:363.85,letters:[366.5,369.69,372.82],div:0
  },
  22:{
    inner:[[256.16,-13.25,-6.14],[282.28,-7.95,-.98],[302.68,-3.8,3.15]],
    outer:[[341.08,-3.81,3.03],[348.5,-5.99,1.14],[367.83,-12.25,-4.94],[382.55,-16.39,-9.63],[386.7,-16.84,-10.18],[391.76,-16.57,-8.83],[393.94,-17.22,-8.16]],
    rails:[[282.29,302.69,-4.35,.203],[294.28,302.65,2.60,.204],[368.3,382.1,-4.31,-.316]],
    asphalt:350.42,line:393.27,letters:[391.19,388.37,385.53],div:1
  },
  50:{
    inner:[[258.77,7.49,13.71],[280.38,1.29,7.46],[302.4,-4.98,1.15]],
    outer:[[340.38,-3.1,3.49],[345.5,-2.46,4.21],[351.88,-1.64,5.10],[357.9,-0.88,5.94],[360.5,-0.54,6.52],[362.93,-0.17,6.99],[365.5,0.24,7.08],[368,-0.33,5.71],[371,-2.1,3.74],[376.6,-5.47,0.19],[384,-10.13,-4.4],[392,-15.16,-9.3],[400.9,-20.76,-15.21],[406.72,-24.47,-18.99],[409.5,-26.15,-20.7]],
    rails:[[280.43,302.23,-4.28,-.285],[282.03,302.68,1.83,-.285],[340.4,362.93,-2.61,.13],[340.39,351.89,4,.13],[366.76,400.9,14.85,-.625]],
    asphalt:376,walk:354.06,line:355.55,letters:[357.63,360.2,362.94],div:2
  },
  74:{
    inner:[[235.58,-17.69,-11.7],[284.75,-6.71,-.66],[302.8,-2.67,3.3]],
    outer:[[341,-3.67,3.54],[345.2,-3.82,4.11],[348.79,-5.07,3.75],[360.5,-9.13,-.30],[378.74,-15.38,-6.51],[389.65,-19.18,-10.32],[393.44,-19.31,-11.68]],
    rails:[[284.81,302.73,-3.29,.222],[281.12,302.8,2.69,.222],[340.6,343.20,-4.686,-.14],[340.6,343.30,4.223,-.155],
      [348.7,372.7,-3.40,-.344],[348.92,378.7,5.43,-.344]],
    asphalt:361.6,line:351.58,letters:[353.46,356.70,359.52],div:3
  }
}
// 文字の縦長比と3字の間隔を別々に設定。近距離用の輪郭と遠距離用ミップ。
function lettering(){
  const page=document.createElement('canvas')
  page.width=256;page.height=1536
  const g=record(page)
  g.fillStyle='#f8f7ef';g.textAlign='center';g.textBaseline='middle'
  g.font='700 248px "Hiragino Kaku Gothic ProN", sans-serif'
  g.scale(1,2)
  // 360度実写567（8番）、625（50番）、536（22番の手前）で、停止線の側の字は「止」。
  Array.from('止まれ').forEach((k,i)=>g.fillText(k,128,128+i*256,248))
  const m=new T.CanvasTexture(page)
  m.anisotropy=8
  return m
}
export function accessMaterials(light){
  const pavement=light.material(9,null,[1,1,1],true)
  pavement.fragmentShader=finePattern+pavement.fragmentShader.replace('gloss=.168;',`
    vec3 aggregate=texture2D(grain,P.xz*1.137).rgb;
    float coarse=texture2D(grain,P.xz*.217).r;
    float grit=texture2D(grain,P.xz*2.95).g;
    float wheels=abs(abs(U.x-(U.x>40.?60.:0.))-.77);
    base*=.784+.167*aggregate.g+.246*grit+.091*coarse;
    float diamond=U.x*.47-U.y*.351;
    float bandWidth=strandWidth(diamond);
    if(U.y>222.&&U.x>40.){
      // 3色の帯を境界の両側で積分。遠い側から見た時は既存3色の平均に収束。
      float f=fract(diamond),j=floor(mod(diamond,3.));
      float l=clamp(.5-f/bandWidth,0.,.5),r=clamp(.5-(1.-f)/bandWidth,0.,.5);
      float band=(1.-l-r)*j+l*mod(j+2.,3.)+r*mod(j+1.,3.);
      band=mix(band,1.,smoothstep(.88,2.,bandWidth));
      base*=mix(1.,.69+.094*band,step(U.y,303.));
      base*=1.-.09*strand(diamond-.5,.0025,bandWidth);
    }
    base*=1.-.047*(1.-smoothstep(.06,.36,wheels));
    float joint=U.x*.25;
    base*=1.-.111*strand(joint-.5,.0015,strandWidth(joint));
    gloss=.026+.018*coarse;
  `)
  pavement.fragmentShader=pavement.fragmentShader.replace('result+=brushedRail(n,view,P,base,vis*(1.-after))','result+=vec3(0.)')
  // 種別9は会場ゲートの大屋根の灯りを、場所を問わず受ける。大屋根の下だけに限り、ほかの夜の床が周りの敷石より茶色く光らないようにする。
  const canopyLight='}else fixtures=base*mix(incandescent,ivory,.47)*(.50+.35*rim+.33*row*focus);'
  if(!pavement.fragmentShader.includes(canopyLight))throw Error('舗装の夜の灯りの式が見つかりません')
  pavement.fragmentShader=pavement.fragmentShader.replace(canopyLight,canopyLight.replace(';','*max(gatePavement(P,true),gatePavement(P,false));'))
  const letters=lettering(),paint=follow(printCoverage(light.material(10,letters,[.91,.92,.89])),letters)
  // 網の孔越しに背景が透ける。片方だけが画素未満でも他方の線を消さない。
  // 関西パビリオンの前の白線。店先の舗装（light.js の northDining）と同じ照り返しを日陰に足す。
  paint.fragmentShader=paint.fragmentShader.replace('  vec3 result=base*(','  if(P.z< -207.&&P.x>240.&&P.x<300.)light+=vec3(.776,.765,.707)*(1.-dusk)*(1.-after)*(1.-rain*.74)*(1.-.79*direct)*(.69+.31*ambientLight);\n  vec3 result=base*(')
  const mesh=light.material(9,null,[.12,.15,.16])
  mesh.fragmentShader=finePattern+'float gridArea=1.;\n'+mesh.fragmentShader.replace('gloss=.168;',`
    float a=strand(U.x-.5,.023,.76*strandWidth(U.x));
    float b=strand(U.y-.5,.021,.76*strandWidth(U.y));
    gridArea=a+b-a*b;
    if(gridArea<.001)discard;
    gloss=.105;
  `).replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);','gl_FragColor=vec4(clamp(haze(result,P),0.,16.),gridArea);')
  mesh.transparent=true;mesh.depthWrite=false;mesh.forceSinglePass=true
  pavement.polygonOffset=paint.polygonOffset=true
  pavement.polygonOffsetFactor=-.58;pavement.polygonOffsetUnits=-1
  paint.polygonOffsetFactor=-1.1;paint.polygonOffsetUnits=-2
  return {pavement,paint,mesh}
}
const color=new T.Color()
function layers(){
  const v=[],uv=[],indices=[],cols=[]
  return {
    face(a,b,c,d,x0,z0,x1,z1,k){
      const from=v.length/3
      v.push(...a,...b,...c,...d)
      uv.push(x0,z0,x1,z0,x1,z1,x0,z1)
      indices.push(from,from+1,from+2,from,from+2,from+3)
      if(k!==undefined){
        color.setHex(k).convertLinearToSRGB()
        for(let i=0;i<4;i++)cols.push(color.r,color.g,color.b)
      }
      return from
    },
    draw(group,mat,name){
      if(v.length===0)return
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(v,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      if(cols.length)g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
      g.setIndex(indices);g.computeVertexNormals()
      const obj=new T.Mesh(g,mat)
      obj.name=name;group.add(obj)
      return obj
    }
  }
}
const solve=(path,r)=>{
  let j=1
  while(j+1<path.length&&r>path[j][0])j++
  const [x,a,b]=path[j-1],[y,e,f]=path[j],q=(r-x)/(y-x)
  return [a+(e-a)*q,b+(f-b)*q]
}
export function approaches(group,shared,id,c,s,part,ends=[]){
  const {inner,outer,rails,asphalt,line,letters,div}=arms[id]
  const deck=layers(),print=layers(),mesh=layers()
  const walls=[]
  const floor=(r,u)=>shared.ground(r*c-u*s,r*s+u*c)
  const vertex=(r,u,dy)=>[r,floor(r,u)+dy,u]
  for(const path of [inner,outer]){
    const near=path===inner
    const cuts=path.map(a=>a[0])
    if(!near)cuts.push(asphalt)
    cuts.sort((a,b)=>a-b)
    for(let j=1;j<cuts.length;j++){
      const x=cuts[j-1],y=cuts[j]
      const sections=Math.ceil((y-x)/1.28)
      for(let q=0;q<sections;q++){
        const r0=x+(y-x)*q/sections,r1=x+(y-x)*(q+1)/sections
        if(id===50&&!near&&r0<asphalt)continue
        const [l,h]=solve(path,r0),[ll,hh]=solve(path,r1)
        const tile=near&&(id===50||id===74)
        const k=near?tile?0x717b84:0x606973:r0<asphalt?id===50?0xaeb0bf:0x757e85:id===50?0x555e6b:id===74?0x5a5e62:0x474c53
        const n=tile?5:2
        for(let m=0;m<n;m++){
          const a=l+(h-l)*m/n,b=l+(h-l)*(m+1)/n
          const e=ll+(hh-ll)*m/n,f=ll+(hh-ll)*(m+1)/n
          deck.face(vertex(r0,a,.005),vertex(r0,b,.005),vertex(r1,f,.005),vertex(r1,e,.005),
            a-(l+h)*.5+(tile?60:0),r0,b-(l+h)*.5+(tile?60:0),r1,k)
        }
      }
    }
    if(near)continue
    // 白線、停止線の位置と文字の向きは同一テンプレートにしない。
    function stripe(r,d,l,h,z0=l,z1=h){
      const at=(x,t)=>{const [lo,hi]=solve(path,x);return vertex(x,lo+(hi-lo)*t,.011)}
      deck.face(at(r,l),at(r,h),at(r+d,z1),at(r+d,z0),0,0,.8,.5,0xe2dfd7)
    }
    const stop=line
    if(div===1)stripe(stop,.27,.025,.974)
    else stripe(stop,.27,.493,.956)
    if(div!==0){
      const lines=div===1?[[350.1,393.12]]:div===2?[[342,409.4]]:[[344.2,393.4]]
      for(const [lo,hi] of lines){
        for(const a of [.04,.949]){
          if(div===2&&a<.1)continue
          for(let r=lo;r<hi;r+=.65)stripe(r,Math.min(.65,hi-r),a,a+.016)
        }
      }
    }
    const dashes=[[],[354,356,358,360,362,364,366,368,370],[346,348,350,352,354,379,381,383,385,387],[350,359.6,369,378.45,387.95]][div]
    for(const r of dashes){
      const length=div===3?4.72:1.1
      for(let t=r;t<r+length;t+=.6)stripe(t,Math.min(.6,r+length-t),.49,.51)
    }
    const sign=div===1?-1:1
    for(let i=0;i<3;i++){
      const r=letters[i],y0=r-sign*1.15,y1=r+sign*1.15
      const coord=(x,dx)=>{
        const [a,b]=solve(path,x),u=a+(b-a)*(div===1?.402:.716)
        return vertex(x,u+sign*dx,.012)
      }
      print.face(coord(y0,.545),coord(y0,-.545),coord(y1,-.545),coord(y1,.545),.01,1-i/3-.004,.99,1-(i+1)/3+.004)
    }
  }
  // 踏切側の短い網を、同じ支柱・網面・接触判定にまとめる。
  const fronts=ends.map(([a,b,u,k])=>[a,b,u+(344-a)*k,k])
  for(const [start,end,t0,slope] of rails.concat(fronts)){
    // 8番の正側と74番の両側は開いた扉自体の測線。固定網を重ねない。
    if((id===74||id===8&&t0>0)&&ends.some(([r,,,k])=>r===start&&k===slope))continue
    const v=r=>t0+(r-(start>320?344:300))*slope
    const len=Math.hypot(1,slope),yaw=-Math.atan(slope)
    const n=Math.ceil((end-start)*len/1.98)
    walls.push([start,end,t0,slope,start>320?344:300])
    const span=(a,b,h,t,w,k)=>{
      const r=(a+b)*.5,u=v(r)
      part('base',r,floor(r,u)+h,u,len*(b-a),t,w,k,yaw)
    }
    for(let i=0;i<=n;i++){
      const r=start+(end-start)*i/n,u=v(r)
      const base=floor(r,u)
      part('base',r,.602+base,u,.065,1.202,.065,0x233139,yaw)
      part('base',r,1.21+base,u,.072,.022,.074,0x303841,yaw)
      part('base',r,.022+base,u,.139,.044,.128,0x454a4d,yaw)
      if(!i)continue
      const a=start+(end-start)*(i-1)/n,b=r
      span(a,b,.021,.042,.163,0xb6b4a9)
      // 50番外側の網は、太い横桟が無く、網の折り目の細い線だけ（RL-out22）。
      const thin=id===50&&start>320
      for(const y of [.108,.628,1.144])span(a,b,y,thin?.012:.031,thin?.016:.029,0x283037)
      mesh.face(vertex(a,v(a),.12),vertex(b,v(b),.12),
        vertex(b,v(b),1.13),vertex(a,v(a),1.13),0,0,Math.round((b-a)*len/.072),9)
    }
  }
  // 扉は金網と同じ材質にまとめる。戸先と中桟に基礎は置かない。
  const panels=[]
  for(const [site,key,axis,lo,hi,slopes,wings,states,radii] of laneGateViews){
    if(site!==id)continue
    const leaves=[]
    for(const j of [0,1]){
      const r=radii?.[j]??axis,u=j?hi:lo,base=floor(r,u),k=slopes[j]
      // 閉じた2枚は写真で確認した斜めの横断線の中点で接する。開閉で片幅は変えない。
      const mid=(lo+hi)*.5,half=Math.hypot(axis-r,mid-u)
      const dr=(r>320?1:-1)*half/Math.hypot(1,k)
      const segment=[r,u,axis,mid]
      // 74番内側は両姿勢とも従来の業務車路に収まる。歩行範囲を変えない。
      if(key==='GATE74IN')part('base',r,base+.60,u,.052,1.20,.052,0x22292c)
      else{
        panels.push(segment)
        if(key!=='GATE8IN')part('base',r,base+.61,u,.084,1.22,.084,0x233139)
      }
      if(wings&&wings[j]!==null){
        const v=wings[j],w=Math.abs(v-u)
        if(id===74&&!j||id===8&&j||id===50)part('base',r,base+.6,v,.065,1.20,.065,0x233139)
        for(const y of [.108,.628,1.144])part('base',r,base+y,(u+v)*.5,.029,.031,w,0x283037)
        mesh.face(vertex(r,u,.12),vertex(r,v,.12),vertex(r,v,1.13),vertex(r,u,1.13),0,0,Math.round(w/.072),9)
        panels.push([r,u,r,v])
      }
      // 2区画の矩形枠と上下の網。戸当たりでは左右の縦枠の面が接する。
      const frame=[],span=half-.080
      let first
      function place(open,batch,transform){
        const dx=open?dr/half:(axis-r)/half,dz=open?k*dx:(mid-u)/half,yaw=-Math.atan2(dz,dx)
        segment[2]=r+dx*half;segment[3]=u+dz*half
        let i=0
        function bar(f,y,w,h){
          const a=.053+span*f,x=r+dx*a,z=u+dz*a
          if(!batch)frame.push(part('base',x,base+y,z,w,h,.044,0x22292c,yaw))
          else{
            transform.position.set(x,base+y,z)
            transform.rotation.set(0,yaw,0)
            transform.scale.set(w,h,.044)
            transform.updateMatrix()
            batch.setMatrixAt(frame[i++],transform.matrix)
          }
        }
        for(const f of [0,.5,1])bar(f,.619,radii&&f===1 ? .054 : .050,1.116)
        for(const y of [.083,.619,1.155])bar(.5,y,span,.044)
        const point=(d,h)=>[r+dx*d,base+h,u+dz*d]
        const v=[point(.053,.105),point(half-.027,.105),point(half-.027,1.133),point(.053,1.133)]
        if(!batch)first=mesh.face(...v,0,0,Math.round(span/.072),9)
        else v.forEach((p,n)=>net.geometry.attributes.position.setXYZ(first+n,...p))
      }
      place(states[states.length-1]&(1<<j))
      leaves.push(place)
      // 実写690で開いた扉に掛かる「←」付きの男女の板。u- 側の扉の、店の側の面。
      if(key==='GATE50'&&!j){const l=Math.hypot(dr,k*dr),dx=dr/l,dz=k*dr/l;group.add(hangLaneSign(shared.light,(d,h,n)=>[r+dx*d+dz*n,base+h,u+dz*d-dx*n]))}
    }
    let next=0
    shared.gateViews.set(key,()=>{
      const step=next,state=states[step],batch=group.getObjectByName('base')
      next=(next+1)%states.length
      const transform=new T.Object3D()
      leaves.forEach((set,j)=>set(state&(1<<j),batch,transform))
      batch.instanceMatrix.needsUpdate=true
      batch.boundingSphere=null
      net.geometry.attributes.position.needsUpdate=true
      net.geometry.computeVertexNormals()
      net.geometry.boundingSphere=null
      // 6月20日の一度の通行を説明する。時刻や遮断機には接続しない。
      if(key==='GATE74IN')return [
        '6月20日の映像　遮断棒が下がり、ポルトガル館側から開く',
        '6月20日の映像　カナダ館側も開き、車が通る',
        '6月20日の映像　最後の車が抜け、カナダ館側から閉じる',
        '6月20日の映像　両扉が中央でそろい、手前の遮断棒が上がる'
      ][step]
    })
  }
  deck.draw(group,shared.access.pavement,'業務車両専用路')
  print.draw(group,shared.access.paint,'路面の止まれ表示')
  const net=mesh.draw(group,shared.access.mesh,'歩車道境界の網')
  // 車路歩行禁止。網の奥へ経路探索が抜けないよう、俯瞰でも連続する業務車路の面だけを使う。
  // 青灰色の取付部から舗装境界まで。北西は既存の直線の終点、南東内側は点群と正射画像で二車線を追える走査範囲まで。
  const outerLimit=id===22?outer[2][0]:arms[id].walk??asphalt
  return (r,u)=>{
    if(r>=303&&r<=340)return false
    const path=ends.length&&r>=outer[0][0]&&r<=outerLimit?outer:
      id===74&&r>=274&&r<=inner[inner.length-1][0]?inner:null
    if(path){
      let [lo,hi]=solve(path,r)
      if(path===outer)for(const [a,b,t,k] of ends){
        if(r>b)continue
        const edge=t+(r-a)*k
        if(t<0)lo=Math.max(lo,edge)
        else hi=Math.min(hi,edge)
      }
      if(u>=lo&&u<=hi)return true
    }
    if(panels.length&&(r<303||r>340))for(const [x,z,X,Z] of panels){
      if(r<Math.min(x,X)-.184||r>Math.max(x,X)+.184)continue
      const a=X-x,b=Z-z,t=Math.max(0,Math.min(1,((r-x)*a+(u-z)*b)/(a*a+b*b)))
      if((r-x-a*t)**2+(u-z-b*t)**2<.184**2)return true
    }
    for(const [a,b,f,k,r0] of walls){
      if(r>=a-.15&&r<=b+.15&&Math.abs(u-(f+k*(r-r0)))<.184)return true
    }
    return false
  }
}
