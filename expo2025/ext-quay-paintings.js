// ウォータープラザ南東の人工芝に並ぶ、大きな絵の板。協会の360度実写 Chowa-41・42（46-0、47-1）で位置と並びを確認した。
// 6列2段の位置と、板ごとの色の傾向は、大阪市の2025年の空中写真（1画素約0.4m）から。
// 実物の絵柄は写さず、絵の具の筆跡らしい抽象の模様だけを描く。
import * as T from './lib/three.module.min.js'

const wide=256,high=128
// 1色目は地、2〜5色目は筆。日なたで強く暖色に寄るため、赤を抑えて青を足した値。
const boards=[
 ['#c3c6d2','#c06a58','#2f78d8','#dfe6f4','#a8553f'],['#b9cfe8','#3f8fe0','#5f8f78','#dfe6f4','#b5605e'],['#b4cff0','#2f74dc','#c0604e','#dfe6f4','#58aee6'],
 ['#c6c2cc','#b84a58','#cda24a','#dde3f0','#4d86c8'],['#bdbccb','#ae6a66','#7f9fc8','#dfe6f4','#8a7a66'],['#b4cbec','#3f86e0','#bf5648','#dfe6f4','#5ba8dc'],
 ['#b8aeb8','#ae5a5e','#86684f','#d6d6e4','#5f86b0'],['#bdb8c4','#a84c40','#4f8060','#dde3f0','#5a9ee0'],['#a9c6ee','#4a94e2','#c2b070','#dfe6f4','#6a70b8'],
 ['#8db6ee','#1f68d8','#4ba6dc','#dfe6f4','#c08a50'],['#b3b0b4','#c0563e','#2f86d2','#dcdcd6','#4f9a8a'],['#b8cdec','#4a9ce0','#3f7cd4','#dfe6f4','#b56a80'],
 // 催事の棟の南西の16枚。8列2段。1・2・3・9・10枚目の色の傾向は空中写真と測量から。ほかは上の12枚の色
 ['#d0b7b0','#509195','#b0948c','#eaf2e2','#96d3cf'], ['#b1b7c9','#eaf1f1','#738faa','#c2d3e2','#324d8c'],
 ['#d2d3d6','#f0f0f0','#abb5d9','#8f8fad','#606d79'], ['#b8aeb8','#ae5a5e','#86684f','#d6d6e4','#5f86b0'],
 ['#b8cdec','#4a9ce0','#3f7cd4','#dfe6f4','#b56a80'], ['#bdbccb','#ae6a66','#7f9fc8','#dfe6f4','#8a7a66'],
 ['#8db6ee','#1f68d8','#4ba6dc','#dfe6f4','#c08a50'], ['#b4cff0','#2f74dc','#c0604e','#dfe6f4','#58aee6'],
 ['#9baaac','#97bde5','#5e97a1','#c8e1f2','#3c6876'], ['#9abee3','#5aa7f1','#648aa9','#b6a5d1','#3a6473'],
 ['#b4cbec','#3f86e0','#bf5648','#dfe6f4','#5ba8dc'], ['#b3b0b4','#c0563e','#2f86d2','#dcdcd6','#4f9a8a'],
 ['#c6c2cc','#b84a58','#cda24a','#dde3f0','#4d86c8'], ['#a9c6ee','#4a94e2','#c2b070','#dfe6f4','#6a70b8'],
 ['#b9cfe8','#3f8fe0','#5f8f78','#dfe6f4','#b5605e'], ['#b8aeb8','#ae5a5e','#86684f','#d6d6e4','#5f86b0']
]
function sheet(){
 const canvas=document.createElement('canvas')
 canvas.width=wide*4;canvas.height=high*7
 const c=canvas.getContext('2d',{alpha:false})
 if(!c)return null
 let s=20251
 const r=()=>(s=(s*48271)%2147483647)/2147483647
 c.lineCap='round'
 boards.forEach((tones,n)=>{
  c.save();c.translate(n%4*wide,Math.floor(n/4)*high)
  c.beginPath();c.rect(0,0,wide,high);c.clip()
  c.fillStyle=tones[0];c.fillRect(0,0,wide,high)
  for(let i=0;i<120;i++){
   // 太い筆から細い筆へ。
   const x=r()*wide,y=r()*high,l=34+r()*96,a=(r()-.5)*.7+(i%6?0:1.2)
   c.strokeStyle=tones[1+Math.floor(r()*4)];c.globalAlpha=.6+.4*r();c.lineWidth=(i<30?17:i<75?7:2.6)*(.6+.8*r())
   c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo(x+l*.5*Math.cos(a)+(r()-.5)*40,y+l*.5*Math.sin(a)+(r()-.5)*34,x+l*Math.cos(a),y+l*Math.sin(a));c.stroke()
  }
  c.globalAlpha=1;c.strokeStyle='#cfd4de';c.lineWidth=5;c.strokeRect(0,0,wide,high)
  c.restore()
 })
 const t=new T.CanvasTexture(canvas)
 t.anisotropy=8
 return t
}
// at(u,l,h) と断面は south-quay.js と同じ。v は最前列から陸への距離。
export function quayPaintings(scene,light,at,wet,lawnHeight){
 const tex=sheet()
 if(!tex)return
 const pos=[],uv=[],index=[]
 const ground=v=>v>=7.09?.018:v>=4.64?.018+(wet*.46-.018)*(7.09-v)/2.45:wet*.46+wet*.54*(4.64-v)/2.24
 const first=162.3,pitch=3.92,length=3.62
 for(let n=0;n<12;n++){
  const col=n%6,row=Math.floor(n/6),u=first+col*pitch,[top,foot]=row?[4.98,3.22]:[6.86,5.12]
  const levels=row?[top,4.64,foot]:[top,foot],start=pos.length/3
  const cx=n%4,cy=Math.floor(n/4)
  for(const v of levels)for(const e of [0,1]){
   const x=u+e*length,[X,Z,Y]=at(x,12.375+.00384*x-v,ground(v)+.03)
   pos.push(X,Y,Z);uv.push((cx+e)/4,1-(cy+(top-v)/(top-foot))/7)
  }
  for(let j=0;j<levels.length-1;j++){const i=start+j*2;index.push(i,i+2,i+1,i+1,i+2,i+3)}
 }
 // 2つ目の組。空中写真の板の切れ目から、始まり192.75、間隔3.93、上の段と下の段の幅。
 for(let n=0;n<16;n++){
  const u=192.75+3.93*(n%8),[top,foot]=n<8?[10.3,11.85]:[12.05,13.5],cuts=n<8?[top,11.1,foot]:[top,12.1,13,foot],from=pos.length/3,cx=(n+12)%4,cy=Math.floor((n+12)/4)
  for(const l of cuts)for(const e of [0,1]){const [X,Z,Y]=at(u+e*3.6,l,lawnHeight(u,l)+.03);pos.push(X,Y,Z);uv.push((cx+e)/4,1-(cy+(l-top)/(foot-top))/7)}
  for(let j=0;j<cuts.length-1;j++){const i=from+j*2;index.push(i,i+2,i+1,i+1,i+2,i+3)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,tex))
 m.name='ウォータープラザ南東の絵の板'
 scene.add(m)
}
