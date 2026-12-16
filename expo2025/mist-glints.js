// 公式の演目時計に対する両側の水幕、天端の噴霧、中央の落水の照射。
// 各ピークの位置、長短軸、方向、相対光量と、円の断面だけを展開する。
// 対岸の射出口・光束・可動噴水・水中灯は変更しない。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {frame} from './arch-layout.js'
import {sideScreens} from './basin-layout.js'

const ranges=[[0,7380],[0,7380],[8400,27840],[20600,43000]]
const layout=[
  [2,320,224,sideScreens[1][0]-24,.06],
  [1,320,224,sideScreens[0][0]+44,.06],
  [3,320,224,10.05,0],
  [0,208,256,6.56,.1]
]
const spread=[[.82,.8],[1.72,.81],[3.1,.83],[5,.89],[7.3,.93],[9.6,1.26],[4.65,1.63],[2.7,2.4],
  [1.35,1.3],[2.28,1.25],[3.58,1.48],[6.64,2.62],[1.8,1.7],[3.28,2.12],[3.8,3.65],[5.85,4.31]]
const radii=[.2,.54,.75,.86,.925,.965,.99,1.01,1.04,1.09,1.16,1.265,1.41,1.57,1.65]
export function glintData(buffer){
  const d=new DataView(buffer)
  let k=4
  if(d.byteLength<12||d.getUint32(0)!==0x4d474c34)throw Error('きらめきの測光形式')
  const u16=()=>{k+=2;return d.getUint16(k-2,true)}
  const tracks=layout.map(([,w,h],j)=>{
    const n=u16(),rows=[],[lo,hi]=ranges[j]
    if(n<2||n>1024)throw Error('きらめきの測光数')
    let last=-1
    for(let i=0;i<n;i++){
      const ms=u16(),size=u16(),disk=d.getUint8(k++),axis=u16()
      if(ms<lo||ms>hi||ms<=last||size>1024||disk>1||disk&&(j!==3||ms<32660))throw Error('きらめきの時刻')
      if(axis!==65535&&(j!==3||ms<30217||ms>32333||axis>359))throw Error('白い筋の方位')
      last=ms
      let circle=null
      if(disk){
        const a=d.getInt16(k,true)/1000,b=d.getInt16(k+2,true)/1000
        const rx=d.getInt16(k+4,true)/1000,ry=d.getInt16(k+6,true)/1000
        if(Math.abs(a)>2||b<5||b>10||Math.min(rx,ry)<3||Math.max(rx,ry)>5)throw Error('明るい円の半径')
        const rgb=new Uint8Array(15*36)
        rgb.set(new Uint8Array(buffer,k+8,504));k+=512
        circle={a,b,rx,ry,rgb}
      }
      const pos=k
      for(let l=0;l<size;l++,k+=8){
        if(d.getUint16(k,true)>=2*w||d.getUint16(k+2,true)>=2*h)throw Error('きらめきの受光域')
      }
      rows.push({ms,pos,size,circle,axis})
    }
    return rows
  })
  if(k!==buffer.byteLength)throw Error('きらめきの測定長')
  return {d,tracks}
}

// 測光の単位は 1/16 m。拡散だけを1/4密度で解いたため、最後の4群の長さを戻す。
const kernels=[]
function kernel(i,offset){
  const key=i*4+offset
  if(kernels[key])return kernels[key]
  const n=i>>4,scale=n<12?1:4
  const a=spread[n][0]*scale,b=spread[n][1]*scale
  const phi=(i&15)*Math.PI/16,c=Math.cos(phi),s=Math.sin(phi)
  const limit=Math.ceil(a*3.2),v=[]
  for(let y=-limit;y<=limit;y++)for(let x=-limit;x<=limit;x++){
    const p=x-.5*(offset&1),q=y-.5*(offset>>1)
    const r=((c*p+s*q)/a)**2+((c*q-s*p)/b)**2
    if(r<=10)v.push(x,y,Math.exp(-.5*r)-.006737947)
  }
  return kernels[key]=new Float32Array(v)
}
function halo(grid,w,h,{a,b,rx,ry,rgb}){
  for(let y=0;y<h;y++){
    const dy=((y+.5)/16-b)/ry
    for(let x=0;x<w;x++){
      const dx=((x+.5)/16-6.5-a)/rx
      const r=Math.sqrt(dx*dx+dy*dy)
      if(r>=1.65)continue
      let j=0
      while(r>radii[j+1])j++
      const f=Math.max(0,(r-radii[j])/(radii[j+1]-radii[j]))
      // 過度に明るい均一な輪にしない。半径14帯・周方向12区間の色を補間する。
      const sector=(Math.atan2(dy,dx)*6/Math.PI+12)%12
      const m=Math.floor(sector),v=sector-m
      const x0=36*j+3*m,x1=36*j+3*((m+1)%12)
      for(let c=0;c<3;c++){
        const lo=rgb[x0+c]*(1-v)+rgb[x1+c]*v
        const hi=rgb[x0+36+c]*(1-v)+rgb[x1+36+c]*v
        grid[4*(x+y*w)+c]=lo+f*(hi-lo)
      }
    }
  }
}
// 正面と公式の両方に角度の峰がある区間に限り、速い枝の入射方向を補間する。
// 基準中心は公式近景の回転軸 (u,h)=(-.11,7.55) m。別の枝と散乱光は回さない。
function incident(map,d,{pos,size,circle,axis},turn){
  const radians=Math.PI/180
  const ca=Math.cos(turn*radians),sa=Math.sin(turn*radians)
  const ux0=(6.5-.11)*32-1,uy0=7.55*32-1
  const {width:w,height:h,data}=map.image
  data.fill(0)
  if(circle)halo(data,w,h,circle)
  for(let i=0,k=pos;i<size;i++,k+=8){
    let ux=d.getUint16(k,true),uy=d.getUint16(k+2,true),shape=d.getUint8(k+4)
    if(turn&&shape<192){
      const x=ux-ux0,y=uy-uy0,r=x*x+y*y
      const a=Math.abs((Math.atan2(y,x)/radians-axis+540)%360-180)
      if(a<24&&r>16*16&&r<133*133){
        ux=Math.round(ux0+ca*x-sa*y)
        uy=Math.round(uy0+sa*x+ca*y)
        shape=(shape&240)|((shape+Math.round(turn*16/180))&15)
      }
    }
    const line=kernel(shape,(ux&1)+2*(uy&1))
    const r=d.getUint8(k+5),g=d.getUint8(k+6),b=d.getUint8(k+7)
    for(let j=0;j<line.length;j+=3){
      const x=(ux>>1)+line[j],y=(uy>>1)+line[j+1]
      if(x<0||y<0||x>=w||y>=h)continue
      const loc=4*(y*w+x),a=line[j+2]
      data[loc]=Math.min(255,data[loc]+Math.round(r*a))
      data[loc+1]=Math.min(255,data[loc+1]+Math.round(g*a))
      data[loc+2]=Math.min(255,data[loc+2]+Math.round(b*a))
    }
  }
  map.needsUpdate=true
}
function receiver(rows,j,d){
  const [,w,h,x,y]=layout[j]
  const state=new T.Vector3(),slots=[],stamps=[-1,-1]
  const u={glintState:{value:state},glintA:{value:null},glintB:{value:null},
    glintGrid:{value:new T.Vector4(x,y,16/w,16/h)}}
  const turns=[0,0]
  function sample(i,turn){
    const s=i&1
    if(!slots[s]){
      const map=slots[s]=new T.DataTexture(new Uint8Array(w*h*4),w,h,T.RGBAFormat)
      map.minFilter=map.magFilter=T.LinearFilter
    }
    if(stamps[s]!==i||turns[s]!==turn){
      incident(slots[s],d,rows[i],turn)
      turns[s]=turn
      stamps[s]=i
    }
    return slots[s]
  }
  function update(ms){
    if(!(ms>=rows[0].ms&&ms<=rows[rows.length-1].ms)){
      state.set(0,0,0);return
    }
    let lo=0,hi=rows.length-1
    while(lo+1<hi){
      const m=(lo+hi)>>1
      if(rows[m].ms<=ms)lo=m
      else hi=m
    }
    const step=rows[hi].ms-rows[lo].ms
    const f=(ms-rows[lo].ms)/step
    // 白い円が青に移る部分を除外。白い輪が現れるまで既存の照射だけを使う。
    if(step>500){state.set(0,0,0);return}
    const a=rows[lo].axis,b=rows[hi].axis
    const delta=a===65535||b===65535?0:(b-a+360)%360
    const shift=delta<=112?delta:0
    u.glintA.value=sample(lo,shift*f)
    u.glintB.value=sample(hi,shift*(f-1))
    // 長い欠測を発光で埋めない。最初と最後の一標本のみ既存の光量へつなぐ。
    const limit=ms>=31000?130:80
    const gap=step>limit?Math.max(0,1-Math.min(f,1-f)*step/33):1
    const begin=lo===0||rows[lo].ms-rows[lo-1].ms>500
    const end=hi===rows.length-1||rows[hi+1].ms-rows[hi].ms>500
    const circle=(rows[lo].circle?1-f:0)+(rows[hi].circle?f:0)
    const gain=Math.min(gap,begin?f:1,end?1-f:1)*(ms>=39500?circle:1)
    state.set(gain,f,circle)
  }
  return {u,update}
}
const optical=`
uniform vec3 glintState;
uniform vec4 glintGrid;
uniform sampler2D glintA,glintB;
vec3 receiveGlint(vec2 p,vec3 previous,float drop){
  float weight=glintState.x;
  if(weight<=0.)return previous;
  #ifdef GATE_PROJECTION
    p+=gateShift.xy;
  #endif
  vec2 uv=(p+glintGrid.xy)*glintGrid.zw;
  if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return previous;
  vec3 value=mix(texture2D(glintA,uv).rgb,texture2D(glintB,uv).rgb,glintState.y);
  vec2 edge=min(uv,1.-uv);
  float interior=smoothstep(0.,.042,min(edge.x,edge.y));
  vec3 keep=previous;
  float gain=1.;
  if(curtain>.5){
    // 門の照射と重ねずに置き換える。光路と裏側の減衰は既存の落水と同じ。
    // 視差のある対岸の射出口を落水上の独立した光点として二重に出さない。
    keep*=.034;
    float cluster=1.-smoothstep(999.46,999.81,time);
    value=mix(value,value*(1.21-.42*value),cluster);
    gain=mix(mix(1.18,1.25,smoothstep(999.53,999.77,time)),mix(1.245,1.055,step(1009.,time)),glintState.z);
    #ifdef GATE_PROJECTION
      gain*=gateShift.z;
    #endif
    interior=smoothstep(.55,1.82,p.y)*smoothstep(0.,.41,${frame.soffit.toFixed(3)}-p.y);
  }else if(extent.y>31.){
    gain=1.42;
    keep*=.073;
  }else{
    // 球と巻き線の退場まではその色を保ち、以後は古い広い測光を薄い散乱だけにする。
    float replace=smoothstep(972.23,972.6,time)*(1.-smoothstep(976.79,977.35,time));
    keep*=1.-.81*replace;
    gain=1.68;
  }
  gain*=mix(1.,.25,rearScatter());
  gain*=mix(1.,.23,drop);
  return mix(previous,max(keep,gain*value),weight*interior);
}
`
// wingProjection と waterDrawing の後、既存の受光処理の末尾だけに差し込む。
// 水面の反射・遮蔽は同じ舞台の描画を使う。別の発光面や点群は置かない。
export async function mistGlints(basin,surface,raw){
  const {d,tracks}=glintData(raw??await unpack('mist-glints'))
  const layers=tracks.map((rows,j)=>receiver(rows,j,d))
  const changes=[]
  for(const obj of basin.children){
    const m=obj.material,u=m?.uniforms
    if(!u?.tones)continue
    const j=layout.findIndex(([slot])=>surface.wash[slot]===u.tones)
    if(j<0)continue
    const points=!!obj.isPoints,key=points?'vertexShader':'fragmentShader',src=m[key]
    const hook=points?'energy=onWater(p.xy,received(p.xy),.19)':'vec3 light=irradiance*'
    const head='void main(){'
    if(!u.drawPhase||u.glintState||src.split(head).length!==2||src.split(hook).length!==2)
      throw Error('水幕のきらめきの接続順序')
    const apply=points?'energy=receiveGlint(p.xy,onWater(p.xy,received(p.xy),.19),1.)':
      'irradiance=receiveGlint(p,irradiance,0.);\n  '+hook
    let code=src.replace(head,optical+head).replace(hook,apply)
    if(!points&&j===3){
      // 門の内法と裏面の測光がある版では、照り返しの直前で落水の透過率を決める。
      const output=u.rimLevel?'if(rimLevel!=0.){':'gl_FragColor=vec4(light*'
      if(src.split(output).length!==2)throw Error('落水の透過率の位置')
      code=code.replace(output,`
        if(glintState.x>0.){
          // 円の白い部分の透け方と、散った粒の隙間を分ける。水の筋と元の霧は保つ。
          float scatter=glintState.x*smoothstep(.023,.36,max(irradiance.r,irradiance.g));
          opacity=mix(opacity,max(opacity,mix(.68,.978,glintState.z)),scatter);
          light=mix(light,irradiance*(.62+.043*(column-.5)),.63*scatter*glintState.z);
        }
        `+output)
    }
    changes.push({m,key,code,j,points})
  }
  for(let j=0;j<4;j++)for(const points of [true,false]){
    if(changes.filter(c=>c.j===j&&c.points===points).length!==1)throw Error('きらめきの面と水滴の数')
  }
  for(const {m,key,code,j} of changes){
    Object.assign(m.uniforms,layers[j].u);m[key]=code;m.needsUpdate=true
  }
  return {update(t){for(const l of layers)l.update((t-970)*1000)}}
}
