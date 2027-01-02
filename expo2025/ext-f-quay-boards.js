// ウォータープラザ西の人工芝の斜面に並ぶ、大きな絵の板。南東の列（ext-quay-paintings.js）と同じ大きさと並び。
// 位置と枚数は大阪市の2025年の空中写真（海上連絡路の側が8列2段、観覧席の側が6列2段）、板の縁と芝の見え方は協会の360度実写894（西と南西）。
// 実物の絵柄は写さない。板ごとの平均の色だけを空中写真に合わせ、絵の具の形を抽象で描く。
import * as T from './lib/three.module.min.js'
const tones=['#7a8385','#958e8e','#8ca7ba','#a9a7a2','#bbc1bd','#9ba9a7','#c0bebe','#c2c6bc','#96aa9f','#73868d','#899ba0','#b5afad','#bdb9b4','#b6b6b4','#a9b9c4','#a8baba','#98aeb1','#b8c2c0','#b1bcb6','#b8c6bd','#b6c9d1','#b5bebd','#95a29c','#a5acad','#9eb3ad','#9db7c0','#bbc0c1','#a8b4af']
const paints=['#1f9fd8','#e2523c','#f0c23a','#2f9a58','#f4f5f6','#e283ab','#27408f','#7fd0ea','#f08a3c']
const W=256,H=112
function sheet(){
 const canvas=document.createElement('canvas');canvas.width=W*7;canvas.height=H*4
 const c=canvas.getContext('2d',{alpha:false});if(!c)return null
 let s=40127;const r=()=>(s=(s*48271)%2147483647)/2147483647
 tones.forEach((tone,n)=>{
  c.save();c.translate(n%7*W,Math.floor(n/7)*H);c.beginPath();c.rect(0,0,W,H);c.clip()
  c.fillStyle=tone;c.fillRect(0,0,W,H)
  // 大きな色の面、帯、点の順に重ねる。
  for(let i=0;i<9;i++){c.fillStyle=paints[Math.floor(r()*9)];c.globalAlpha=.75;c.beginPath();const x=r()*W,y=r()*H;for(let k=0;k<7;k++){const a=k/7*6.283,d=16+r()*30;c[k?'lineTo':'moveTo'](x+d*1.3*Math.cos(a),y+d*Math.sin(a))}c.closePath();c.fill()}
  c.lineCap='round';c.globalAlpha=.9
  for(let i=0;i<22;i++){c.strokeStyle=paints[Math.floor(r()*9)];c.lineWidth=2+r()*7;const x=r()*W,y=r()*H,a=r()*6.283,l=20+r()*50;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*Math.cos(a+.7),y+l*Math.sin(a+.7),x+l*1.6*Math.cos(a),y+l*1.6*Math.sin(a));c.stroke()}
  for(let i=0;i<46;i++){c.fillStyle=paints[Math.floor(r()*9)];c.beginPath();c.arc(r()*W,r()*H,1.5+r()*4.5,0,6.29);c.fill()}
  // 平均の色へ寄せる薄い膜と、板の白い余白。
  c.globalAlpha=.34;c.fillStyle=tone;c.fillRect(0,0,W,H);c.globalAlpha=1;c.strokeStyle='#e9ebee';c.lineWidth=4;c.strokeRect(0,0,W,H);c.restore()
 })
 const t=new T.CanvasTexture(canvas);t.anisotropy=8;return t
}
// at(u,l,h) は south-quay.js の座標、rows は同じファイルの西の断面（陸から水へ）。
export function westBoards(scene,light,at,rows){
 const tex=sheet();if(!tex)return
 // 斜面の高さ。断面ごとの (l,高さ) を、隣の断面との間で補間する。
 const c=1/Math.hypot(1,.292),s=.292*c,uv=([x,z,h])=>{const X=x+61,Z=z-184.188;return [c*X+s*Z,-s*X+c*Z,h]}
 const cuts=rows.map(t=>t.row.map(uv)),level=(cut,l)=>{for(let i=1;i<cut.length;i++)if(l<=cut[i][1])return cut[i-1][2]+(cut[i][2]-cut[i-1][2])*(l-cut[i-1][1])/(cut[i][1]-cut[i-1][1]||1);return cut.at(-1)[2]}
 const height=(u,l)=>{let i=1;while(i<cuts.length-1&&u>cuts[i][4][0])i++;const a=cuts[i-1],b=cuts[i],t=Math.max(0,Math.min(1,(u-a[4][0])/(b[4][0]-a[4][0])));return level(a,l)*(1-t)+level(b,l)*t}
 const P=[],U=[],J=[]
 let n=0
 const board=(u0,l0,l1)=>{
  const cx=n%7,cy=Math.floor(n/7);n++
  const o=P.length/3
  for(let j=0;j<=5;j++)for(let i=0;i<=4;i++){
   const u=u0+3.62*i/4,l=l0(u)+(l1(u)-l0(u))*j/5,[x,z]=at(u,l,0);P.push(x,height(u,l)+.035,z);U.push((cx+i/4)/7,1-(cy+j/5)/4)
   if(i&&j){const k=o+j*5+i;J.push(k-6,k-1,k-5,k-5,k-1,k)}
  }}
 for(const [a,b]of[[8.42,9.94],[10.08,11.6]])for(let i=0;i<8;i++)board(-214.1+3.92*i,()=>a,()=>b)
 for(const [a,b]of[[6.86,5.12],[4.98,3.22]])for(let i=0;i<6;i++)board(-175.75+3.92*i,u=>12.553+.00586*u-a,u=>12.553+.00586*u-b)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,tex));m.material.side=T.DoubleSide;m.name='ウォータープラザ西の絵の板';scene.add(m)
}
