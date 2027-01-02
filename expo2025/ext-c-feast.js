// 宴～UTAGE～（ORA外食パビリオン、W05）の壁画の印刷、白い板壁、船の右側の平たい切り抜き。
// 壁画と立体は ext-c-utage-art.js。
import {brushed,meshBatch} from './join.js'
import {pen2d,outline} from './ext-l-ink.js'
import {UTAGE,utageFlat,sailAt} from './ext-c-utage-art.js'
const tau=Math.PI*2
// 横長の板。横目地は高さ3.69mと4.955m、縦目地は0.45m、6.43m、12.41m（報道写真を壁の面へ直して測定）。
export function utageWall(S){
 return meshBatch(S,brushed(S,[1,1,1],`
    vec2 panelAt=vec2(localP.x-.45,localP.y-3.69),panelPx=max(fwidth(panelAt),vec2(.0004));
    vec2 panelGap=(.5-abs(fract(panelAt/vec2(5.98,1.265))-.5))*vec2(5.98,1.265);
    vec2 panelLine=clamp((vec2(.0055)+.5*panelPx-panelGap)/panelPx,0.,1.)*step(abs(n.y),.5);
    base*=vec3(1.39,1.34,1.32)*(.965+.05*sampleGrit.r)*(1.-.52*max(panelLine.x,panelLine.y));
    gloss=.05;
  `,'',5,true))
}
export const wallWhite=0xe9e4d8
// 帆と幕の筆文字「宴」。帆の写真の輪郭を545×301の枠に写した形。
export const utageStrokes=['M78 67C40 77 12 100 2 130L18 145L32 143L42 173L60 157L52 135L66 113Z',
 'M85 0L110 5C125 15 160 23 190 27L220 21C260 23 300 35 330 50L360 85C390 95 430 103 460 107L450 117C410 121 370 115 340 107C290 90 250 70 210 50C170 40 135 50 85 67Z','M320 31L440 50L410 51Z',
 'M442 60L470 40L480 53L518 53L510 85L495 77L460 70Z','M102 107C110 80 135 70 165 73L210 77C222 85 220 120 208 145L182 190L145 185L135 163L152 150C125 160 110 145 102 127Z',
 'M12 237L50 230C100 215 160 200 210 190C240 180 265 163 295 157C340 155 400 170 460 167C490 165 520 166 545 173C520 184 490 193 460 195C400 193 350 180 300 190C260 197 240 210 220 220L150 237C110 240 60 250 20 257Z',
 'M135 185L182 190L182 220L215 215L212 275L200 301L182 285L135 273L148 235Z','M238 223L282 270L265 257Z','M220 230L255 265L242 257Z']
const strokeHoles=['M132 113C145 100 175 95 190 101C192 120 182 130 165 135C145 135 135 125 132 113Z','M160 245L185 237L182 265L162 263Z']
function brush(c,x,y,w,ink){
 c.save();c.translate(x,y);c.scale(w/545,w/545)
 // 筆文字も輪郭のまま塗る。画像に描く時だけ下の式を使う。
 if(utageStrokes.map((d,i)=>outline(c,d,ink,{holes:i===4?strokeHoles[0]:i===6?strokeHoles[1]:''})).every(Boolean)){c.restore();return}
 const p=new Path2D();for(const d of utageStrokes)p.addPath(new Path2D(d))
 c.save();const hole=new Path2D('M-50 -50H620V380H-50Z');for(const d of strokeHoles)hole.addPath(new Path2D(d));c.clip(hole,'evenodd');c.fillStyle=ink;c.fill(p);c.restore();c.restore()
}
// 帆の曲面へ写す形。穴つきで返す。
export function utageShapes(T){
 const read=d=>{const n=d.match(/[MLCZ]|-?[\d.]+/g),s=new T.Path();let i=0,k='M';const v=()=>+n[i++];while(i<n.length){if(/[A-Z]/.test(n[i]))k=n[i++];if(k==='M')s.moveTo(v(),v()),k='L';else if(k==='L')s.lineTo(v(),v());else if(k==='C')s.bezierCurveTo(v(),v(),v(),v(),v(),v());else if(k==='Z'&&i>=n.length)break}return s.getPoints(9)}
 return utageStrokes.map((d,i)=>{const s=new T.Shape(read(d));if(i===4)s.holes.push(new T.Path(read(strokeHoles[0])));if(i===6)s.holes.push(new T.Path(read(strokeHoles[1])));return s})
}
// 正面の左右に立つ赤い幕。
export function utageBanner(){
 const c=document.createElement('canvas');c.width=512;c.height=896;const g=pen2d(c);g.fillStyle='#c81a22';g.fillRect(0,0,512,896)
 for(let i=0;i<13;i++){const x=i*41+9,q=g.createLinearGradient(x-20,0,x+20,0);q.addColorStop(0,'rgba(90,0,8,0)');q.addColorStop(.5,i%2?'rgba(90,0,8,.20)':'rgba(255,90,80,.13)');q.addColorStop(1,'rgba(90,0,8,0)');g.fillStyle=q;g.fillRect(x-20,0,40,896)}
 brush(g,34,232,420,'#fbf6f2');g.fillStyle='#f6e6e2';g.font='38px "Times New Roman",serif';g.letterSpacing='5px';g.textAlign='right';g.fillText('UTAGE',455,206)
 const wave=(d,k)=>{g.fillStyle=k;g.fill(new Path2D(d))}
 wave('M0 712C90 742 190 730 280 722C370 712 430 690 512 716V776C430 796 330 768 240 776C150 784 70 778 0 762Z','#f7e2b4');wave('M0 724C100 752 200 742 290 734C370 726 440 706 512 736V756C440 780 340 752 240 762C150 770 70 764 0 748Z','#e79a2c')
 g.strokeStyle='#eda335';g.lineWidth=20;g.lineCap='round';g.stroke(new Path2D('M452 752C496 706 480 628 424 622C402 620 392 636 398 648'));g.strokeStyle='#fbe3a8';g.lineWidth=6;g.stroke(new Path2D('M456 748C490 704 474 636 426 630'))
 for(const [x,y,r] of [[372,690,7],[498,626,6],[392,596,5],[120,694,6],[196,702,4],[52,690,5],[330,700,4]]){g.fillStyle='#f3b44c';g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 return c
}
// 両側面の角に回り込む絵。赤に白い筆文字、下は波。写真がぼやけているので、細かい飛沫は描かない。
export function utageSidePrint(){
 const c=document.createElement('canvas');c.width=512;c.height=896;const g=pen2d(c),q=g.createLinearGradient(0,0,0,520);q.addColorStop(0,'#d5451f');q.addColorStop(1,'#96231f');g.fillStyle=q;g.fillRect(0,0,512,896)
 g.strokeStyle='rgba(247,190,112,.34)';g.lineWidth=1.8;const R=64
 for(let j=-1;j<7;j++)for(let i=-1;i<6;i++){const x=(i+(j&1)*.5)*R*1.732,y=j*R*1.5;g.beginPath();for(let k=0;k<6;k++){const f=tau*(k+.5)/6,a=[x+R*Math.cos(f),y+R*Math.sin(f)],b=[x+R*Math.cos(f+tau/6),y+R*Math.sin(f+tau/6)],m=[(x+a[0]+b[0])/3,(y+a[1]+b[1])/3];g.moveTo(x,y);g.lineTo(...a);g.lineTo(...b);g.moveTo(x,y);g.lineTo(...m);g.lineTo(...a);g.moveTo(...m);g.lineTo(...b)}g.stroke()}
 brush(g,30,86,440,'#f6efe9')
 const f=(d,...k)=>{const v=g.createLinearGradient(0,500,0,896);k.forEach((t,i)=>v.addColorStop(i/Math.max(1,k.length-1),t));g.fillStyle=v;g.fill(new Path2D(d))}
 f('M0 520C120 560 250 500 380 512C430 516 480 504 512 498V896H0Z','#9fdbe6','#cfeeea');f('M0 546C130 590 260 530 390 542C440 546 480 534 512 528V760H0Z','#2f97d6','#1a6fbc','#4fb4d8');f('M0 640C150 690 300 620 512 650V730C340 700 160 760 0 722Z','#1a66b2','#1a66b2')
 f('M0 716C160 756 330 700 512 730V896H0Z','#58c0d6','#a4dcd8','#e4e2cd')
 g.lineCap='round';for(const [w,k] of [[38,'#d9eff4'],[15,'#ffffff']]){g.strokeStyle=k;g.lineWidth=w;g.stroke(new Path2D('M88 664C210 720 330 690 338 622C342 574 280 560 262 598C254 620 270 636 288 626'))}
 return c
}
// 離れて見る軽い形の正面。元はぼやけた写真だった。近景と同じ割り付けの板、窓、壁画を、部材を減らして置く。
export function utageFar(T,meshes,light,firstPrint){
 const host=meshes[0];if(!host||host.userData.utageFar)return
 host.userData.utageFar=true
 const g=new T.Group(),sets=new Map(),along=[.8310775,-.5561566],unit=new T.BoxGeometry(),up=unit.attributes.position.array,un=unit.attributes.normal.array,ui=unit.index.array
 g.name='宴の正面（遠景）';g.position.set(-200.99362-host.position.x,-host.position.y,-283.66358-host.position.z);g.rotation.y=Math.atan2(-along[1],along[0])
 const box=(k,a,b,y,t,z,d)=>{
  if(!sets.has(k))sets.set(k,{p:[],n:[],i:[]});const s=sets.get(k),o=s.p.length/3
  for(let i=0;i<up.length;i+=3){s.p.push((a+b)/2+up[i]*(b-a),(y+t)/2+up[i+1]*(t-y),z+up[i+2]*d);s.n.push(un[i],un[i+1],un[i+2])}
  for(const i of ui)s.i.push(i+o)
 }
 box('壁',0,18.956,3.89,10.65,.10,.12);box('壁',0,18.956,2.85,3.13,.10,.14);box('壁',0,18.956,0,.45,.10,.16)
 for(const [a,b]of [[0,3.38],[4.677,6.137],[6.248,6.406],[12.501,12.738],[16.652,18.956]])box('壁',a,b,.45,2.85,.10,.14)
 for(const [a,b,n]of [[3.38,4.677,1],[6.406,12.501,6],[12.738,16.652,4]]){box('ガラス',a,b,.45,2.85,.04,.05);for(let i=1;i<n;i++){const x=a+(b-a)*i/n;box('枠',x-.04,x+.04,.45,2.85,.09,.06)}}
 box('ガラス',4.56,16.35,3.13,3.94,.04,.05)
 for(const [a,b]of [[0,4.56],[6.2,6.72],[8.4,8.64],[10.32,10.54],[12.2,12.73],[14.4,14.65],[16.35,18.956]])box('壁',a,b,3.1,3.94,.10,.14)
 box('枠',3.27,16.98,2.9,2.99,.75,1.13)
 const tone={壁:[.914,.894,.847],ガラス:[.075,.090,.105],枠:[.42,.42,.41]}
 for(const [k,s]of sets){const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(s.p,3));m.setAttribute('normal',new T.Float32BufferAttribute(s.n,3));m.setIndex(s.i);const o=new T.Mesh(m,light.material(5,null,tone[k]));o.name='宴の正面の'+k;g.add(o)}
 const tex=new T.CanvasTexture(null);tex.anisotropy=8;const mat=light.material(10,tex,[1,1,1])
 firstPrint(mat,tex,()=>utageFlat(c=>{c.save();c.translate(8.32,10.80);c.scale(1,-1);brush(c,0,0,2.34,'#c81e20');c.restore()}))
 const art=new T.Mesh(new T.PlaneGeometry(UTAGE.w,UTAGE.top-UTAGE.low),mat);art.name='宴の壁画（遠景）';art.position.set(UTAGE.w/2,(UTAGE.top+UTAGE.low)/2,.175);g.add(art)
 const top=new T.Shape(Array.from({length:13},(_,i)=>{const p=sailAt(i/12,1);return new T.Vector2(p[0],p[1])}).reverse()),sail=new T.Mesh(new T.ShapeGeometry(top),light.material(5,null,[.93,.93,.94]));sail.name='宴の帆の上の端（遠景）';sail.position.z=.2;g.add(sail)
 unit.dispose();host.add(g)
}
