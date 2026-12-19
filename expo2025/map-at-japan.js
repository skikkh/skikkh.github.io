import {printedPanel} from './panel-print.js'
// RL-out09、点群06OC95991C、677-1から天板四隅を推定。677-2は同一撮影位置の別方向。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const x=327.77135,z=97.57306,a=1.85323,c=Math.cos(a),s=Math.sin(a)
const width=.82857,run=.50799,rise=.35235,high=1.11685
const slope=Math.atan2(rise,run)
export function japanMapBlocked(X,Z){
  const p=X-x,q=Z-z
  if(Math.abs(p)>1||Math.abs(q)>1)return false
  const u=Math.abs(c*p+s*q),v=Math.abs(-s*p+c*q)
  return Math.hypot(Math.max(0,u-width/2),Math.max(0,v-run/2))<.19
}
// 公式677-1/2と日本科学未来館2025年6月2日記事の接写。図板の四隅を基準に作図。
// 読み取れない点字と機械読取コードは描かない。
function plate(){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=1140
  const p=canvas.getContext('2d')
  p.scale(1.5,1.5)
  const ink='#172331',silver='#dce2e9',red='#b5222a'
  function text(t,x,y,size,w,align='center',color=ink){
    p.fillStyle=color;p.textAlign=align
    p.font='bold '+size+'px sans-serif';p.fillText(t,x,y,w)
  }
  function path(points,color=ink,width=2,fill=false){
    p.beginPath()
    for(const [x,y] of points)p.lineTo(x,y)
    if(fill){p.closePath();p.fillStyle=color;p.fill()}
    else{p.lineWidth=width;p.strokeStyle=color;p.stroke()}
  }
  const disk=(x,y,r,color=ink)=>{p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=color;p.fill()}
  function arc(radius,start,end,width,color=silver){
    p.beginPath();p.arc(705,354,radius,start*Math.PI/180,end*Math.PI/180)
    p.lineWidth=width;p.strokeStyle=color;p.stroke()
  }
  // 木目の透ける保護面。反射の強い公式VR側に明度を合わせる。
  const wood=p.createLinearGradient(0,0,230,760)
  wood.addColorStop(0,'#cfb79f');wood.addColorStop(.5,'#d9c6b1');wood.addColorStop(1,'#c3a387')
  p.fillStyle=wood;p.fillRect(0,0,1024,760)
  for(let i=0;i<185;i++){
    const x=i*5.6+3*Math.sin(i*19)
    p.strokeStyle='rgba(97,66,41,'+(.04+.07*Math.pow(Math.cos(i*8),4))+')'
    p.lineWidth=1+2*Math.pow(Math.sin(i*7),4)
    p.beginPath();p.moveTo(x,0)
    p.bezierCurveTo(x+18*Math.sin(i*.12),285,x-15*Math.sin(i*.15),515,x+4*Math.sin(i),760);p.stroke()
  }
  p.fillStyle='rgba(228,235,248,.36)';p.fillRect(0,0,1024,760)
  p.strokeStyle='#877c71';p.lineWidth=5;p.strokeRect(2,2,1020,756)
  text('Japan Pavilion Map',68,99,47,430,'left')
  text('日本館 パビリオンマップ',68,142,28,304,'left')
  // 左上の独立した角板は外枠だけ。原物のコードは転写しない。
  p.fillStyle='#f1ece0';p.fillRect(69,213,105,109)
  p.strokeStyle='#354657';p.lineWidth=8;p.strokeRect(85,230,72,73)
  function symbol(i,x,y){
    p.save();p.translate(x,y);p.fillStyle=ink;p.strokeStyle=ink;p.lineWidth=2
    if(i===0){
      p.fillStyle=red;p.fillRect(-10,-11,20,6)
      path([[-10,13],[0,0],[10,13]],red,1,true)
    }else if(i===1||i===2){
      for(const u of [-7,7]){
        disk(u,-10,2.7);p.fillRect(u-3,-6,6,10)
        if(u<0)path([[u,-7],[u-6,5],[u+6,5]],ink,1,true)
        for(const sign of [-1,1])path([[u+sign*2,2],[u+sign*2,12]])
      }
      if(i===2){
        disk(27,-10,2.6);path([[27,-6],[28,2],[36,2],[40,10],[44,9]])
        p.beginPath();p.arc(28,5,8,.2,4.25);p.stroke()
      }
    }else if(i===3){
      for(const u of [-6,6]){disk(u,-7,3);p.beginPath();p.arc(u,2,4,0,2*Math.PI);p.stroke();p.fillRect(u-4,6,8,3)}
    }else if(i===4||i===5){
      path([[-11,12],[-11,-11],[11,-11],[11,12]])
      disk(-3,-5,2.4)
      if(i===4)path([[-6,-2],[-4,5],[3,5],[8,11]])
      else{path([[-8,1],[-3,-2],[4,2],[8,-3]]);path([[0,1],[-4,5],[-8,11]]);path([[0,1],[3,7],[9,9]])}
    }else{
      for(const u of [-8,8]){
        disk(u,3,6)
        for(let j=-2;j<=2;j++)path([[u+j*2,2],[u+j*2+u*.25,-9+Math.abs(j)*2]])
      }
    }
    p.restore()
  }
  const entries=[['You are here','現在地'],['Toilets','男女共用トイレ'],['Accessible facility','バリアフリートイレ'],['Nursing room','授乳室'],['Calm down, cool down','カームダウン・クールダウン'],['Emergency Exit','非常口'],['Fureau Denwa','ふれあう伝話']]
  entries.forEach(([en,ja],i)=>{
    const y=406+i*46.5
    symbol(i,i===2?53:80,y+1)
    text(en,103,y,14,157,'left');text(ja,103,y+15,11,157,'left')
  })
  disk(705,354,229,silver)
  arc(71,-56,390,6,'#715f53')
  arc(198,0,360,6,'#715f53')
  for(const line of [[[641,171],[681,287]],[[559,469],[647,399]],[[761,394],[858,462]]])path(line,'#715f53',3)
  arc(254,241,281,28);arc(252,287,325,60,'#807962')
  for(let r=226;r<282;r+=5)arc(r,288,324,1.6,'#dbd6b7')
  arc(252,287,325,2,'#beb79f')
  text('Biogas Plant',866,126,16,114);text('バイオガスプラント',866,140,8,100)
  for(const a of [202,151,332]){
    p.save();p.translate(705,354);p.rotate(a*Math.PI/180)
    p.fillStyle=silver;p.fillRect(216,-36,37,72)
    for(let j=0;j<4;j++)path([[221,10+j*6],[252,10+j*6]],'#867667',2)
    p.restore()
  }
  for(const [i,x,y] of [[5,464,284],[5,476,451],[5,930,244],[2,671,197],[2,547,421],[2,798,459],[6,866,218]]){
    disk(x,y,18,silver);symbol(i,x,y)
  }
  path([[588,71],[724,42],[723,100],[601,113]],silver,1,true)
  symbol(4,612,82);symbol(3,643,73);symbol(2,677,68)
  for(const [x,y,en,ja] of [[578,325,'Factory','ファクトリーエリア'],[813,286,'Plant','プラントエリア'],[712,476,'Farm','ファームエリア']]){
    text(en,x,y,27,108);text('AREA',x,y+14,11,40);text(ja,x,y+25,9,76)
  }
  arc(71,255,273,10);arc(71,22,34,10)
  for(const a of [139,153,242,259,25,41])arc(198,a-3,a+3,12)
  arc(257,32,121,46);arc(300,48,95,33);arc(301,99,123,32)
  path([[705,576],[711,665]],silver,40)
  function arrow(points){
    p.setLineDash([3,3]);path(points,ink,2);p.setLineDash([])
    const [x,y]=points.at(-1),[u,v]=points.at(-2)
    p.save();p.translate(x,y);p.rotate(Math.atan2(y-v,x-u))
    path([[3,0],[-5,-4],[-5,4]],ink,1,true);p.restore()
  }
  for(const route of [[[606,168],[616,196]],[[665,153],[668,174]],[[516,456],[543,444]],[[582,487],[565,503]],[[865,431],[885,441]],[[858,494],[838,481]],[[558,599],[570,578],[587,588]],[[664,652],[664,644],[635,638]],[[735,648],[714,649],[712,592]],[[770,575],[777,598],[823,580]],[[892,527],[907,505]],[[897,594],[889,583],[866,601]]])arrow(route)
  for(const [t,x,y,a] of [['Enter',553,607,.56],['Enter',662,660,.25],['Enter',739,646,1.39],['Enter',886,586,.86],['Exit',770,571,-.3],['Exit',890,526,.63]]){
    p.save();p.translate(x,y);p.rotate(a);text(t,0,0,9,30);p.restore()
  }
  symbol(0,892,699);text('You are here',892,733,15,90);text('現在地',892,749,12,50)
  return canvas
}
export function japanMap(scene,light){
  const root=new T.Group()
  root.name='日本館前・木製傾斜案内台'
  root.position.set(x,0,z);root.rotation.y=-a
  const wood=light.material(5,null,[1,.69,.53])
  const edge=light.material(5,null,[.89,.59,.46])
  const topLength=Math.hypot(run,rise)
  function panel(w,h,d,u,y,v,mat,angle=0){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
    m.position.set(u,y,v);m.rotation.x=angle;root.add(m)
  }
  // 677-1の側板と中央の仕切り。側板上端は天板下面に合わせて傾斜。
  const lower=v=>high-v*rise/run-.012/Math.cos(slope)
  for(const u of [-.31,.31]){
    const g=new T.BoxGeometry(.032,1,.39)
    const pos=g.attributes.position
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)>0?lower(pos.getZ(i))+.001:0)
    g.computeVertexNormals()
    const m=new T.Mesh(g,wood);m.position.x=u;root.add(m)
  }
  panel(.588,lower(.016),.032,0,lower(.016)/2,0,wood)
  panel(width,.024,topLength,0,high,0,edge,slope)
  const paper=new T.Mesh(new T.PlaneGeometry(width-.025,topLength-.025),printedPanel(light,10,plate))
  paper.rotation.x=slope-Math.PI/2
  paper.position.set(0,high+.013*Math.cos(slope),.013*Math.sin(slope))
  root.add(paper)
  const shadow=contacts(root)
  for(const u of [-.31,.31])shadow(u,0,.032,.39,.47,0,.002,.11)
  shadow(0,0,.588,.032,.41,0,.002,.11)
  shadow.add()
  scene.add(root)
  return p=>{root.visible=(p.x-x)**2+(p.z-z)**2<90**2&&p.y<55}
}
