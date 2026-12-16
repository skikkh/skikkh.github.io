// 「アオと夜の虹のパレード」前半。客席から見た左・右・落水・門上の順。
// 入力は幕の座標で測った閉曲線。人物、固有のキャラクター、実写の画像・音声は含めない。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'

// 各幕の測光格子の半刻み。撮影カメラの画素座標は持たない。
const sizes=[[1104,552],[1104,552],[396,490],[1248,512]]
const washIndex=[2,1,0,3]
export function readDrawing(buffer){
  const view=new DataView(buffer),tracks=sizes.map(()=>[])
  let p=0
  const byte=()=>view.getUint8(p++)
  const short=()=>{p+=2;return view.getUint16(p-2,true)}
  const word=()=>{p+=4;return view.getUint32(p-4,true)}
  if(word()!==0x324b4e49)throw Error('水幕の曲線形式')
  const parts=short()
  for(let n=0;n<parts;n++){
    const j=byte(),mask=byte(),count=short()
    if(j>=sizes.length||mask>1||count<3)throw Error('水幕の曲線区間')
    const [w,h]=sizes[j],frames=[]
    for(let k=0;k<count;k++){
      const t=word()/1000,paths=short(),offset=p
      if(t<205.4||t>372.42||(k&&t<=frames[k-1].t)||((k===0||k===count-1)&&paths))throw Error('水幕の曲線時刻')
      for(let d=0;d<paths;d++){
        p+=3
        const loops=short()
        if(!loops)throw Error('水幕の空の輪郭')
        for(let a=0;a<loops;a++){
          const len=short()
          if(len<3)throw Error('水幕の頂点数')
          let x=0,y=0
          for(let v=0;v<len;v++){
            x+=view.getInt16(p,true)
            y+=view.getInt16(p+2,true)
            p+=4
            if(x<0||x>=w||y<0||y>=h)throw Error('水幕の曲線座標')
          }
        }
      }
      frames.push({t,paths,offset})
    }
    const start=frames[0].t,end=frames[count-1].t
    if(tracks[j].length&&tracks[j].at(-1).end>start)throw Error('水幕の曲線の重複')
    tracks[j].push({start,end,mask,frames})
  }
  if(p!==view.byteLength||tracks.some(a=>!a.length))throw Error('水幕の曲線の長さ')
  return {tracks,view}
}

export function drawingPair(track,t){
  const part=track.find(x=>t>=x.start&&t<=x.end)
  if(!part)return null
  const {frames,mask}=part
  let i=0,r=frames.length-1
  while(r-i>1){
    const m=(r+i)>>1
    if(t<frames[m].t)r=m
    else i=m
  }
  const a=frames[i],b=frames[r],f=(t-a.t)/(b.t-a.t)
  const gain=(a.paths?1-f:0)+(b.paths?f:0)
  return gain>0?{a,b,i,f,attenuate:mask*gain}:null
}

// 各面の直前・直後の2標本だけ展開。孔と外周は同じパスの中で塗り分ける。
function raster(j,mobile){
  const canvas=document.createElement('canvas'),[w,h]=sizes[j]
  const scale=mobile ? .5 : j===2 ? 1 : .75
  canvas.width=Math.round(w*scale)
  canvas.height=Math.round(h*scale)
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)throw Error('水幕の曲線描画')
  ctx.scale(canvas.width/w,canvas.height/h)
  const map=new T.CanvasTexture(canvas)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  let last
  return (view,row)=>{
    if(last===row)return map
    ctx.clearRect(0,0,w,h)
    let p=row.offset
    const short=()=>{p+=2;return view.getUint16(p-2,true)}
    for(let k=0;k<row.paths;k++){
      const r=view.getUint8(p++),g=view.getUint8(p++),b=view.getUint8(p++)
      ctx.fillStyle='rgb('+r+','+g+','+b+')'
      ctx.beginPath()
      const count=short()
      for(let i=0;i<count;i++){
        const len=short()
        let x=short()+.5,y=short()+.5
        ctx.moveTo(x,y)
        for(let n=1;n<len;n++){
          x+=view.getInt16(p,true)
          y+=view.getInt16(p+2,true)
          p+=4
          ctx.lineTo(x,y)
        }
        ctx.closePath()
      }
      ctx.fill('evenodd')
    }
    last=row
    map.needsUpdate=true
    return map
  }
}
// 鳥の翼の付け根を追跡。前後の標本間で鳥が二重にならないよう、飛行の横移動を先に合わせる。
// 数値は中央の有効幅を356に正規化した横位置。飛ぶ鳥.py の観測列に対応。
const wingTrack=new Map([[347529,351],[347721,314],[347915,298],[348113,260],[348308,233],
  [348509,206],[348704,180],[348889,154],[349090,126],[349280,99],[349481,66],
  [349694,39],[349876,19],[350059,-9],[350255,-38]])
function isolated(t){
  return t>=344.795&&t<=346.547||t>=348.113&&t<=350.847||t>=352.795&&t<=354.159||t>=355.131&&t<=357.864
}
function receiver(j,track,view,mobile){
  const phase=new T.Vector3()
  const flow=new T.Vector2()
  const u={drawFlow:{value:flow},drawFirst:{value:null},drawLast:{value:null},drawPhase:{value:phase}}
  let slots
  function update(t){
    const pair=drawingPair(track,t)
    if(!pair){phase.set(0,0,0);return}
    slots??=[raster(j,mobile),raster(j,mobile)]
    const {a,b,i,f,attenuate}=pair
    u.drawFirst.value=slots[i&1](view,a)
    u.drawLast.value=slots[(i+1)&1](view,b)
    let amount=attenuate
    if(j<2&&t>=345.4&&t<=361.5){
      // 青い広角の光で上下の輪郭が飽和するのを避ける。既設の噴流には触れない。
      amount=.89*((a.paths?1-f:0)+(b.paths?f:0))
    }
    if(j===2){
      const x=wingTrack.get(Math.round(a.t*1000)),y=wingTrack.get(Math.round(b.t*1000))
      // 象の鼻の先は344.795秒から345.001秒にかけて、幕幅188中で左に67移る。
      flow.set(x!=null&&y!=null?(y-x)/356:0,a.t===344.795?-67/188:0)
      const weight=s=>!s.paths?0:isolated(s.t) ? .82:s.t>357.99 ? .53:.25
      amount=weight(a)*(1-f)+weight(b)*f
    }
    phase.set(1,f,amount)
  }
  return {u,update}
}

const code=`
uniform sampler2D drawFirst,drawLast;
uniform vec3 drawPhase;
uniform vec2 drawFlow;
vec3 onWater(vec2 p,vec3 field,float gain){
  if(drawPhase.x==0.)return field;
  vec2 uv=vec2(.5,0.)+vec2(-p.x,p.y)/extent;
  if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return field;
  float f=drawPhase.y;
  vec2 d=vec2(drawFlow.y+drawFlow.x*smoothstep(.64,.69,uv.y),0.);
  vec2 x=uv-d*f,y=uv+d*(1.-f);
  vec3 a=texture2D(drawFirst,x).rgb*step(abs(x.x-.5),.5);
  vec3 b=texture2D(drawLast,y).rgb*step(abs(y.x-.5),.5);
  vec3 ink=mix(a,b,f);
  vec3 fog=mix(textureLod(drawFirst,x,2.5).rgb,textureLod(drawLast,y,2.5).rgb,f);
  float mask=smoothstep(.0,.014,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  // 同じ線が従来の色の分布と二重に点灯しないよう、局所の強い側を使う。
  // 人物と群れが交わる場面では色の分布を維持する。前後の散乱差は既存の水幕と共通。
  vec3 flux=(pow(ink,vec3(1.64))+.158*fog)*gain*mix(1.,.24,rearScatter());
  vec3 base=field*(1.-.925*drawPhase.z);
  if(curtain>.5||(time>=345.4&&time<=361.5&&extent.x==46.)){
    float peak=max(max(base.r,base.g),base.b);
    base/=1.+drawPhase.z*max(0.,peak-.12)*mix(2.9,1.4,curtain);
  }
  return max(base,flux*mask);
}
`
export async function waterDrawing(basin,surface,mobile,raw){
  const {tracks,view}=readDrawing(raw??await unpack('water-drawing'))
  const layers=tracks.map((track,j)=>receiver(j,track,view,mobile)),edits=[]
  // wingProjection の組み込み後に一度だけ呼ぶ。既存の面と滴に受光させる。
  for(const obj of basin.children){
    const m=obj.material,u=m?.uniforms
    if(!u?.tones)continue
    const j=washIndex.findIndex(k=>u.tones===surface.wash[k])
    if(j<0)continue
    const points=!!obj.isPoints,key=points?'vertexShader':'fragmentShader',src=m[key]
    const head='void main(){'
    const target=points?/energy=received\(p\.xy\)/g:/vec3 irradiance=received\(([^;]+)\);/g
    if(src.split(head).length!==2||src.match(target)?.length!==1||u.drawPhase||j<2&&!u.wingWeights)
      throw Error('水幕の受光順序を確認')
    const patched=src.replace(head,code+head).replace(target,points?
      'energy=onWater(p.xy,received(p.xy),.19)':
      'vec3 irradiance=onWater(mix(p,through,.062),received($1),.97);')
    edits.push({obj,j,m,key,points,patched})
  }
  for(let j=0;j<4;j++)for(const points of [true,false]){
    if(edits.filter(e=>e.j===j&&e.points===points).length!==1)throw Error('水幕の面と滴の数')
  }
  for(const {j,m,key,patched}of edits){
    m[key]=patched
    Object.assign(m.uniforms,layers[j].u)
    m.needsUpdate=true
  }
  let enabled=true
  return {objects:edits.map(e=>e.obj),get enabled(){return enabled},set enabled(v){enabled=!!v},
    update(t){for(const layer of layers)layer.update(enabled?t:NaN)}}
}
