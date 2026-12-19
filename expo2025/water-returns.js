// 水辺西棟の資源回収箱。壁の3-88-0、06OC95982Cの断面と会期映像 xDMGTCfOWek 3139〜3145秒。
// 印刷面は会場の同系統の箱から読める区分。各箱の細字と扉の鍵位置は近似。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {contacts} from './contacts.js'

const labels=[
  ['燃やすごみ','Combustible waste'],
  ['燃やさないごみ','Non-combustible waste'],
  ['紙ごみ','Paper'],
  ['プラスチック','Plastic'],
  ['かん','Cans'],['びん','Bottles'],
  ['ペットボトルキャップ','Plastic bottle caps'],['ペットボトル','Plastic bottles'],
  ['飲み残し','Leftover drinks'],['生ごみ・食品廃棄物','Organic / Food waste']
]
function printSheet(){
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const a=c.getContext('2d')
  a.fillStyle='white'
  a.fillRect(0,0,1024,1024)
  const text=(s,x,y,size,w)=>{
    a.font='700 '+size+'px "Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
    a.textAlign='center'
    a.fillText(s,x,y,w)
  }
  const line=p=>a.stroke(new Path2D(p)),solid=p=>a.fill(new Path2D(p))
  const ring=(x,y,r)=>{a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.stroke()}
  for(let j=0;j<labels.length;j++){
    a.save()
    a.translate(j%4*256,(j>>2)*256)
    if(j===9){a.fillStyle='#181c24';a.fillRect(0,0,256,256)}
    a.lineWidth=7;a.lineCap='round';a.lineJoin='round'
    a.fillStyle=a.strokeStyle=j===9?'#fff':'#0e1115'
    if(j<2){
      solid('M127 30 C148 49 136 77 157 81 L162 64 C207 124 151 151 135 146 Q158 124 130 95 Q104 126 121 146 C84 139 64 105 98 69 L102 85 Q127 65 127 30')
      if(j===1){a.lineWidth=8;ring(129,90,67);line('M82 43L176 137')}
    }else if(j===2){
      line('M78 85L106 34H171L148 83L78 85V142H151L179 114V39L171 34M149 86V142M96 107H131M96 124H118M119 50H149M111 66H140')
    }else if(j===3){
      line('M79 61H174L162 137H92ZM100 61V41H131V61M115 75L151 88L136 124L103 112ZM99 139H155M152 60L165 45')
    }else if(j===4){
      solid('M97 48H159L154 59L160 67V135L155 146H102L96 135V67L102 59Z')
      a.fillStyle='white';a.fillRect(102,55,53,4);a.fillRect(101,130,55,4)
    }else if(j===5||j===7){
      solid('M116 33H140V45H116ZM117 49H139V69L154 86V140Q155 146 148 146H108Q102 146 102 140V86L117 69Z')
      a.fillStyle='white'
      if(j===7)for(let k=0;k<4;k++)a.fillRect(104,95+k*12,48,3)
    }else if(j===6){
      a.beginPath();a.ellipse(128,71,48,17,0,0,Math.PI*2);a.stroke()
      line('M80 71V111C89 135 167 135 176 111V71')
      for(let k=0;k<7;k++)a.fillRect(89+k*12,91,4,22)
    }else if(j===8){
      line('M74 83L124 29L172 89L140 123ZM75 83L139 123M107 116H62')
      solid('M135 138Q109 130 83 138L66 140H145Z')
    }else{
      solid('M76 79Q80 56 118 62Q122 91 108 115Q106 129 90 137H165Q133 119 146 66Q167 62 178 79Q161 45 129 58Q102 48 76 79M128 54Q101 53 105 33Q123 32 128 54M128 54Q138 24 164 32Q157 52 128 54')
    }
    a.fillStyle=j===9?'#fff':'#0e1115'
    text(labels[j][0],128,190,25,224)
    text(labels[j][1],128,217,17,224)
    a.restore()
  }
  // 回収袋のある別筐体。赤と青の境、丸い表示と投入口。
  a.save();a.translate(512,512)
  a.fillStyle='#a1d1e6';a.fillRect(0,0,256,256)
  a.fillStyle='#cc3839';solid('M125 0H256V256H125Z')
  a.lineWidth=10;a.strokeStyle='#fff';ring(128,143,94)
  a.fillStyle='#f4f5f2';a.beginPath();a.arc(128,143,91,0,Math.PI*2);a.fill()
  a.strokeStyle='#133351';a.lineWidth=8;ring(128,143,91)
  a.fillStyle='#142844';a.save();a.translate(128,143);a.font='bold 17px sans-serif';a.textAlign='center';a.fillStyle='white'
  const legend='BOTTLE TO BOTTLE'
  for(let i=0;i<legend.length;i++){
    a.save();a.rotate((i-(legend.length-1)/2)*.086)
    a.fillText(legend[i],0,-103,9);a.restore()
  }
  a.restore();a.fillStyle='#142844'
  text('ペットボトル',128,116,26,151);text('Plastic',165,151,23,81);text('bottle',165,172,23,69);text('only',161,193,19,60)
  a.strokeStyle='#bc2a3a';a.lineWidth=4;line('M58 124H200')
  a.fillStyle='#d2e4e7';solid('M84 181H99L98 187L105 190V212H79V190L87 187Z')
  a.restore()
  const map=new T.CanvasTexture(c)
  map.anisotropy=innerWidth<800?4:8
  fixedPrint(map)
  return map
}

const nx=.9969988,nz=.077418,axis=-172.1,wall=-82.252108
const along=(x,z)=>x*nz-z*nx-axis
const depth=(x,z)=>x*nx+z*nz-wall
const at=(u,y,d)=>[nx*(wall+d)+nz*(axis+u),y,nz*(wall+d)-nx*(axis+u)]
const trim=[.07,.08,.095],black=[.018,.022,.029],inside=[.005,.006,.009],white=[1,1,1]
const powder=[.681,.692,.704],joint=[.27,.293,.313],coal=[.097,.107,.125]
function rounded(x,y,w,h,r=0,n=3){
  if(!r)return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]]
  const a=[]
  for(let j=0;j<4;j++){
    const u=x+((j===0||j===3)?1:-1)*(w/2-r)
    const v=y+(j<2?1:-1)*(h/2-r)
    for(let k=0;k<=n;k++){
      const theta=(j+k/n)*Math.PI*.5
      a.push([u+Math.cos(theta)*r,v+Math.sin(theta)*r])
    }
  }
  return a
}
const circle=(x,y,r,n=20)=>Array.from({length:n},(_,k)=>[x+r*Math.cos(k*Math.PI*2/n),y+r*Math.sin(k*Math.PI*2/n)])
const lift=(a,z)=>a.map(([x,y])=>[x,y,z])
function artwork(to,feet){
  const pos=[],rgb=[],uv=[]
  const point=(p,k,ab)=>{
    pos.push(...to(...p));rgb.push(...k)
    if(ab)uv.push(...ab);else uv.push(.875,.125)
  }
  function quad(k,a,b,c,d,tex){
    point(a,k,tex?.[0]);point(b,k,tex?.[1]);point(c,k,tex?.[2])
    point(a,k,tex?.[0]);point(c,k,tex?.[2]);point(d,k,tex?.[3])
  }
  function face(k,ring,holes=[],project){
    const path=points=>points.map(([x,y])=>new T.Vector2(x,y))
    const all=ring.concat(...holes)
    for(const ids of T.ShapeUtils.triangulateShape(path(ring),holes.map(path)))
      for(const id of ids)point(all[id],k,project?.(...all[id]))
  }
  function between(k,back,front){
    for(let i=0;i<back.length;i++){
      const j=(i+1)%back.length
      quad(k,back[i],back[j],front[j],front[i])
    }
  }
  function casework(x,y,z,w,h,d,k,r=0){
    const q=rounded(x,y,w,h,r)
    const a=lift(q,z-d/2),b=lift(q,z+d/2)
    between(k,a,b);face(k,b);face(k,a.reverse())
  }
  function label(i,x,y,z,w,h=w,k=white,holes=[]){
    const s=i%4*.25+.125,t=.875-(i>>2)*.25
    const image=(a,b)=>[s+.24*(a-x)/w,t+.24*(b-y)/h]
    face(k,lift(rounded(x,y,w,h),z),holes,image)
  }
  function recess(q,d,s=.143){
    const inner=q.map(([x,y,z])=>[x,y,z-s])
    between(d,q,inner)
    face(inside,inner)
  }
  function bin(x,width,z,category,split){
    // 胴の前面は中央が約4cm膨らみ、投入口の辺りから後へ傾く。
    const w=width-.018,half=w/2,back=z-.504,shoulder=.818,h=1.118
    const plane=z-.014
    const curve=(u,y)=>z-.044*((u-x)/half)**2
    const lower=(u,y)=>[u,y,curve(u,y)]
    const slope=(u,y,extra=0)=>[u,y,plane-.39*(y-shoulder)+extra]
    casework(x,.039,z-.268,w-.044,.078,.432,black)
    casework(x,.429,back+.205,w-.009,.798,.41,trim)
    // 表示を扉の曲面と同じ頂点で描く。傾いた視線でも扉と絵の間を空けない。
    const marks=(split?[x-.116,x+.116]:[x]).map((cx,j)=>({cx,id:category+j,hw:split?.079:.091}))
    const strip=[x-half,x-.213,x-.134,x,x+.134,x+.213,x+half,...marks.flatMap(k=>[k.cx-k.hw,k.cx+k.hw])].sort((a,b)=>a-b)
    const heights=[.049,.549,.737,shoulder]
    for(let j=1;j<strip.length;j++){
      const a=strip[j-1],b=strip[j]
      const m=marks.find(k=>Math.abs((a+b)/2-k.cx)<k.hw)
      for(let k=1;k<heights.length;k++){
        const y=heights[k-1],t=heights[k],decal=m&&k===2
        let coords
        if(decal){
          const u=x=>m.id%4*.25+.125+.12*(x-m.cx)/m.hw
          const mid=.875-(m.id>>2)*.25
          coords=[[u(a),mid-.12],[u(b),mid-.12],[u(b),mid+.12],[u(a),mid+.12]]
        }
        quad(powder,lower(a,y),lower(b,y),lower(b,t),lower(a,t),coords)
      }
      quad(joint,lower(a,.049),lower(b,.049),[b,.049,back],[a,.049,back])
      quad(joint,lower(a,shoulder),lower(b,shoulder),[b,shoulder,back],[a,shoulder,back])
    }
    for(const u of [x-half,x+half]){
      const s=u===x-half
      let side=[[u,.049,back],lower(u,.049),lower(u,shoulder),[u,shoulder,back]]
      quad(joint,...(s?side:side.reverse()))
      side=[[u,shoulder,back],slope(u,shoulder,-.035),slope(u,h,-.035),[u,h,back+.094]]
      quad(joint,...(s?side:side.reverse()))
    }
    quad(joint,[x-half,h,back+.094],[x+half,h,back+.094],slope(x+half,h,-.035),slope(x-half,h,-.035))
    quad(coal,[x-half,shoulder,back],[x+half,shoulder,back],[x+half,h,back+.094],[x-half,h,back+.094])
    const r=.035,mid=(h+shoulder)/2
    const incline=(points,extra=0)=>points.map(([a,b])=>slope(a,b,extra))
    const frame=incline(rounded(x,mid,w,h-shoulder,r))
    const surround=incline(rounded(x,mid,w-.056,h-shoulder-.04,.031))
    const lips=incline(rounded(x,mid,w-.082,h-shoulder-.067,.028),-.009)
    const apertures=split?[x-.118,x+.118].map(a=>incline(circle(a,mid,.071),-.009)): [incline(rounded(x,mid,.357,.176,.036),-.009)]
    const backFrame=frame.map(([a,b,c])=>[a,b,c-.047])
    between(joint,backFrame,frame)
    face(powder,frame,[surround])
    between(joint,lips,surround)
    face([.198,.215,.237],lips,apertures)
    for(const opening of apertures)recess(opening,[.093,.101,.12])
    casework(x-half+.034,.413,curve(x-half+.034,.413)+.004,.022,.027,.013,trim,.006)
  }

  function liquid(x,z){
    casework(x,.406,z-.244,.261,.792,.467,[.912,.915,.89])
    const hole=circle(x,0,.091,24).map(([u,v])=>[u,v+z-.228,.812])
    const deck=lift(rounded(x,z-.238,.263,.479),.812)
    const swap=q=>q.map(([a,b,c])=>[a,c,b])
    const rings=hole.map(([a,b,c])=>[x+(a-x)*.84,z-.228+(b-z+.228)*.84,.807])
    const v=swap(hole),u=swap(rings)
    // 横向きの開口は奥行きの座標で三角形を切る。
    const poly=T.ShapeUtils.triangulateShape(deck.map(p=>new T.Vector2(...p)),[hole.map(p=>new T.Vector2(...p))])
    const pts=swap(deck).concat(v)
    for(const ids of poly)for(let j=2;j>=0;j--)point(pts[ids[j]],powder)
    between(joint,v,u)
    const base=u.map(([a,b,c])=>[a,.804,c])
    between(trim,u,base)
    for(let j=0;j<base.length;j++){
      point([x,.803,z-.228],black);point(base[(j+1)%base.length],black);point(base[j],black)
    }
    label(8,x,.673,z-.0098,.159)
    casework(x,.415,z-.006,.018,.31,.01,coal)
    casework(x-.080,.512,z-.006,.023,.121,.01,trim)
  }
  function food(x,z){
    // 黒い蓋付き容器。角が下ほど狭まり、両側に車輪がある。
    const band=(w,d,y)=>rounded(x,z-.249,w,d,.043).map(([x,v])=>[x,y,v])
    between([.098,.111,.13],band(.35,.406,.032),band(.429,.495,.857))
    for(const a of [-.16,.16])casework(x+a,.083,z-.433,.042,.166,.166,black,.016)
    casework(x,.847,z-.24,.445,.042,.516,joint,.009)
    between([.47,.495,.55],band(.429,.50,.791),band(.448,.523,.861))
    casework(x,.884,z-.243,.451,.052,.527,coal,.015)
    casework(x,.923,z-.283,.345,.031,.31,coal,.012)
    label(9,x,.643,z-.010,.244,.161)
  }
  function collect(x,z){
    // 右端に独立した回収袋と片流れのない山形の頭部。
    const w=.443,f=z-.424
    const top=[[x-w/2,.602],[x+w/2,.602],[x+w/2,1.004],[x,1.153],[x-w/2,1.004]]
    const port=lift(circle(x-.072,.803,.058),z)
    const shell=lift(top,z)
    between(joint,lift(top,f),shell)
    face(joint,lift(top.slice().reverse(),f))
    face(white,shell,[port],(a,b)=>[.625+.236*(a-x)/w,.375+.232*(b-.872)/.57])
    recess(port,black,.163)
    const panel=lift(rounded(x,.305,w,.594),z)
    const mouth=lift(rounded(x,.345,.335,.412,.049),z)
    face([.68,.708,.739],panel,[mouth])
    between(joint,lift(rounded(x,.305,w,.594),f),panel)
    const rear=mouth.map(([a,b])=>[a,b,z-.247])
    between(trim,rear,mouth)
    face(black,rear)
    const sack=(r,y,t)=>circle(x,z-.151,1,12).map(([u,d],j)=>[x+(u-x)*r,y+.012*Math.cos(j*1.8+t),z-.143+(d-z+.151)*r*(.844+.117*Math.sin(j*2.7+t))])
    between([.48,.514,.544],sack(.084,.146,0),sack(.157,.235,1))
    between([.545,.567,.599],sack(.157,.235,1),sack(.12,.55,2))
  }
  function build(name,light,meshes){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    const map=printSheet()
    const mat=light.material(10,map,white,true)
    mat.addEventListener('dispose',()=>map.dispose())
    const obj=new T.Mesh(geo,mat)
    obj.name=name;meshes.push(obj)
    const contact=feet.add()
    contact.removeFromParent()
    contact.name=name+'の接地影'
    contact.material.addEventListener('dispose',()=>contact.dispose())
    meshes.push(contact)
  }
  return {bin,liquid,collect,food,casework,build}
}
const start=1.668,end=6.982
export function waterReturnsBlocked(x,z){
  if(x< -95.5||x> -93.7||z<157.8||z>163.92)return false
  const u=along(x,z),d=depth(x,z)
  if(u<start-.156||u>end+.16||d<-.1)return false
  return d<.77-.00625*(u-2.1)
}
export function waterReturns(meshes,light){
  const wall=meshes.find(m=>m.userData.group===88&&m.userData.label==='3-88-0')
  if(!wall)return
  // 端の2頂点はこの壁の4三角形だけが使っている。腰下の写真を上の同じ仕上げで覆い、上窓のUVは維持。
  const {position:p,uv}=wall.geometry.attributes
  for(const i of [20670,20674]){
    if(i>=p.count||Math.abs(along(p.getX(i),p.getZ(i))-(i===20670?-2.29258:7.15834))>.004||Math.abs(depth(p.getX(i),p.getZ(i)))>.006||Math.abs(p.getY(i)+.0256)>.002||Math.abs(uv.getY(i)-.484)>.0003)return
  }
  for(const i of [20670,20674])uv.setY(i,.4598)
  uv.needsUpdate=true
  const feet=contacts(new T.Group())
  const shape=artwork(at,feet)
  const row=[[2.12,2.72,0],[2.72,3.32,1],[3.32,3.92,2],[3.92,4.52,3],[4.52,5.075,4],[5.351,5.948,6],[5.948,6.529,6]]
  for(const [a,b,j] of row){
    const x=(a+b)*.5
    shape.bin(x,b-a,.591-.00625*(x-2.1),j,j>=4)
  }
  shape.food(1.889,.593)
  shape.liquid(5.213,.561)
  shape.collect(6.756,.568)
  const [x,,z]=at((start+end)*.5,0,.315)
  feet(x,z,end-start,.514,.52,Math.atan2(nx,nz),.003,.23)
  shape.build('水辺西棟・資源回収箱の列',light,meshes)
}
