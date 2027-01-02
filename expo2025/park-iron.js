import {record,follow} from './ext-l-ink.js'
// いのちパークの丁字路。06OC95982D、Inochi-35、大阪市水道局の参考図392〜393頁。
// 中心、外径、版面の方向は点群、凹凸の位置と色分けは会場の同図柄の実写。
// 鋳出し高と文字形は描画近似。器種の個体番号と製造会社は未特定。
import * as T from './lib/three.module.min.js'

export function parkIron(group,light){
  const rad=.2593,page=document.createElement('canvas')
  page.width=page.height=640
  const c=record(page)
  const rim='#423e43',red='#9d384f',iron='#777077',amber='#e19440'
  c.translate(320,320)
  c.scale(320/273,320/256)
  c.translate(-313,-282)
  c.fillStyle=rim
  c.fillRect(0,0,630,590)
  c.lineJoin='round'
  const paint=(path,base,w=2,edge=rim)=>{
    c.fillStyle=base
    c.fill(path)
    if(w){
      c.lineWidth=w
      c.strokeStyle=edge
      c.stroke(path)
    }
  }
  const line=(d,base,w=2)=>paint(new Path2D(d),base,w)
  const dot=(x,y,r,color,h=r,w=1)=>{
    const q=new Path2D()
    q.ellipse(x,y,r,h,0,0,Math.PI*2)
    paint(q,color,w)
  }
  const label=(word,x,y,a,size,color=red,w=4)=>{
    c.save()
    c.translate(x,y)
    c.rotate(a)
    c.font='bold '+size+'px sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.lineWidth=w
    c.strokeStyle=rim
    c.strokeText(word,0,0)
    c.fillStyle=color
    c.fillText(word,0,0)
    c.restore()
  }
  dot(313,282,267,iron,249)
  dot(313,282,260,rim,243)
  dot(313,282,257,iron,240)
  dot(315,285,246,amber,230)
  // 泥や錆の位置は撮影ごとに異なるため描き足さない。
  line('M311 49L337 49L336 86L312 85Z',iron)
  line('M276 517L279 489Q283 463 302 467Q326 467 323 492L322 523Z',rim)
  line('M288 536L292 499Q302 484 313 497L315 537Z','#665451')
  for(const [x,y] of [[110,149],[527,173]]){
    dot(x,y,18,iron,17)
    dot(x,y,11,'#211d21')
  }
  for(const [i,[x,y,a]]of [[154,137,-.81],[189,114,-.61],[222,99,-.42],[250,83,-.27],[288,78,-.16],[370,87,.29],[405,100,.39],[442,115,.57],[474,136,.78]].entries())
    label('OSAKACITY'[i],x,y,a,35,iron,1.9)
  line('M307 99L340 100L309 130L325 113L337 130Z',iron)
  for(const [i,[x,y,a]] of [[126,360,1.01],[161,427,.81],[225,463,.43],[377,473,-.34],[433,447,-.62],[481,405,-.91],[513,361,-1.19]].entries())
    label('消火栓駐車禁止'[i],x,y,a,54,red,5)
  label('水道',307,446,.054,21,iron,3)
  for(const [x,y]of [[320,162],[310,398]]){
    c.save()
    c.translate(x,y)
    c.rotate(.05)
    const q=new Path2D()
    q.roundRect(-51,-22,102,44,9)
    paint(q,iron,3)
    const a=new Path2D()
    a.roundRect(-44,-15,88,30,5)
    paint(a,'#272127')
    for(const u of [-32,4]){
      dot(u,1,7,'#100f11')
      c.fillStyle='#c08b57'
      c.fillRect(u+9,-11,17,23)
      c.fillStyle=rim
      c.fillRect(u+13,0,10,3)
    }
    c.restore()
  }
  for(const [x,y] of [[235,340],[312,346],[357,347],[404,347]]){
    dot(x,y,23,iron,22)
    dot(x+10,y,7,rim,13)
  }
  line('M181 341L187 302L204 245L261 241L270 251L314 247L385 294L440 303L448 351L435 358L421 349L421 325L410 321L394 334L372 331L361 317L347 330L342 352L335 329L324 324L307 347Z',red,4)
  line('M201 281L216 251L301 249L293 281ZM305 287L311 252L330 263L328 291ZM335 294L339 270L346 278L345 296Z',iron,3)
  line('M191 319L305 320L304 340L184 335ZM198 297H217V310H196ZM270 298H292V311H270Z',iron)
  line('M222 293H290V296H222ZM225 301H265V304H225ZM224 309H264V312H224Z',rim,1)
  line('M214 244L218 184L232 182L223 166L264 176L402 255L426 309L410 329L380 297L332 254L290 237Z',red,3)
  line('M229 188L256 180L259 202L230 210ZM267 189L294 218L267 211ZM282 193L320 215L306 220ZM240 215L258 211L287 226L268 231Z',iron,3)
  line('M436 171L481 200L402 312L355 283Z',red,4)
  for(const [i,[x,y]]of [[440,202],[421,229],[405,253],[387,279]].entries())
    label('火の用心'[i],x,y,.57,26,iron,2.5)

  const bumps=[
    [224,119],[255,120],[288,123],[356,126],[389,126],[419,131],
    [150,167],[183,169],[204,144],[237,146],[264,147],[337,203],[379,156],[405,156],[460,161],
    [102,192],[130,194],[165,196],[199,198],[388,182],[491,190],[536,219],[508,217],[371,207],
    [111,220],[141,222],[176,223],[479,243],[514,245],[543,247],
    [90,248],[125,250],[160,251],[187,252],[473,272],[507,274],[543,275],
    [105,275],[141,278],[175,281],[456,300],[491,301],[526,302],
    [84,304],[120,305],[155,307],[169,340],[460,360],[476,329],[548,328],
    [206,402],[236,404],[254,376],[369,416],[401,384],[438,385]
  ]
  for(const [x,y]of bumps)dot(x,y,6.25,iron,6,1.8)
  const pos=[],uv=[],idx=[]
  function disc(x,z,profile,n){
    let prev=0
    for(const [r,h]of profile){
      const base=pos.length/3
      for(let k=0;k<(r?n:1);k++){
        const a=Math.PI*2*k/n,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
        pos.push(u,h,v)
        uv.push(.5+u/(2*rad),.5-v/(2*rad))
        if(r){
          const next=(k+1)%n
          if(base===prev+1)idx.push(prev,base+next,base+k)
          else idx.push(prev+k,prev+next,base+next,prev+k,base+next,base+k)
        }
      }
      prev=base
    }
  }
  disc(0,0,[[0,.0018],[.243,.0018],[.247,.003],[.257,.003],[rad,0]],80)
  for(const [x,y]of bumps)disc((x-313)*rad/273,(y-282)*rad/256,[[0,.0041],[.0045,.0041],[.006,.0018]],10)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const tex=new T.CanvasTexture(page)
  tex.anisotropy=8
  const mat=follow(light.material(5,tex,[1,1,1]),tex)
  mat.fragmentShader=mat.fragmentShader.replace('base=weathered(base,n,P,dist,sampleGrit);','base=base;')
    .replace('vec3 base=tint*col;','vec3 raw=texture2D(tex,U).rgb;vec3 base=mix(raw,vec3(dot(raw,vec3(.2126,.7152,.0722))),.268)*vec3(.958,.949,1.016);')
  const cover=new T.Mesh(geo,mat)
  cover.name='丁字路脇の円形鉄蓋'
  cover.position.set(-19.134,0,171.062)
  cover.rotation.y=.789
  group.add(cover)
  return cover
}
