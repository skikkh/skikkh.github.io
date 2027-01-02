// 写真の版に写り込んだ字を消し、同じ所へ輪郭の字を置く。字だけを扱い、下の写真の絵は変えない。
// boxes=[x0,y0,x1,y1,明暗,半径] 版の画素（3072角）。明暗は、地より明るい字なら1、暗い字なら-1、赤い字だけなら2、縦の筋がある壁なら3。半径は字の線の外へ届く長さ。
// plates=[左上の会場座標,横の向き,縦の向き,幅,高さ,描く関数]。位置は、その範囲を使う三角形の頂点から求めた。
import * as T from './lib/three.module.min.js'
import {record,plate,outline,follow} from './ext-l-ink.js'
import {photoSigns} from './ext-l-photo-table.js'
import {institution,solar,shape} from './institution-flags.js'
function wipe(mat,boxes,size=3072){
 if(mat.uniforms.wipeBox)return
 const COUNT=[6,12,24,48,96].find(n=>n>=boxes.length)
 if(!COUNT){console.error('写真の字: 消す箱が多すぎます',boxes.length);return}
 const hook='if(mapped)base=texture2D(tex,U).rgb;'
 if(!mat.fragmentShader?.includes(hook)){console.error('写真の字: 画像を読む式がありません');return}
 const a=[],b=[]
 for(let i=0;i<COUNT;i++){const q=boxes[i]||[9,9,9,9,1,0];a.push(new T.Vector4(...q.slice(0,4).map(v=>boxes[i]?v/size:v)));b.push(new T.Vector2(q[4],q[5]/size))}
 mat.uniforms.wipeBox={value:a};mat.uniforms.wipeWay={value:b}
 if(!mat.fragmentShader.includes('void main(){'))throw Error('写真の字の開始位置')
 mat.fragmentShader=mat.fragmentShader.replace(/\btexture2D\(tex,\s*U\)/g,'printBase').replace('void main(){',`uniform vec4 wipeBox[${COUNT}];uniform vec2 wipeWay[${COUNT}];
// 周りの24点のうち、字の色から遠い側だけを強く取って地の色を求める。
vec3 wipedInk(vec3 seen,vec2 u,vec2 way){
 vec4 s=vec4(0.);
 for(int i=0;i<24;i++){
  float a=2.39996*float(i),r=way.y*sqrt((float(i)+2.)/25.);
  vec3 c=textureLod(tex,u+r*vec2(cos(a),sin(a)),0.).rgb;
  float w=exp(way.x>1.5?-24.*(c.r-.5*(c.g+c.b)):-way.x*13.*dot(c,vec3(.3,.55,.15)));s+=vec4(c*w,w);
 }
 vec3 ground=s.rgb/max(s.a,1e-9);
 // 赤い字だけを消す時は、赤みのない画素（地の線の模様）を残す。
 return way.x>1.5?mix(seen,ground,smoothstep(.03,.09,seen.r-.5*(seen.g+seen.b))):ground;
}
// 縦の筋がある壁。箱の上と下の、字の無い所の色を縦につなぎ、筋を残す。
vec3 ribbedWall(vec2 u,vec4 b,float r){
 vec3 up=vec3(0.),dn=vec3(0.);
 for(int i=0;i<5;i++){float k=r*float(i)/4.;up+=textureLod(tex,vec2(u.x,b.y-k),0.).rgb;dn+=textureLod(tex,vec2(u.x,b.w+k),0.).rgb;}
 return mix(up,dn,smoothstep(0.,1.,(u.y-b.y)/(b.w-b.y)))/5.;
}
// 絵と文字が載る画像の元のUVだけを一度清書して、後の色補正すべてに渡す。
vec4 wipePhoto(vec4 original,vec2 u){
 if(!mapped)return original;
 vec4 box=vec4(0.);vec2 way=vec2(0.);bool selected=false;
 for(int i=0;i<${COUNT};i++){
  vec4 b=wipeBox[i];
  if(u.x>b.x&&u.y>b.y&&u.x<b.z&&u.y<b.w){box=b;way=wipeWay[i];selected=true;break;}
 }
 if(!selected)return original;
 if(way.x>2.5)return vec4(ribbedWall(u,box,way.y),1.);
 return vec4(wipedInk(original.rgb,u,way),1.);
}
void main(){
 vec4 printBase=wipePhoto(texture2D(tex,U),U);
`)
 mat.needsUpdate=true
}
// 欧文は大文字の高さ、和文は字面の高さで大きさを決め、横は実物の幅に合わせる。gap は字送りに足す量（字の大きさに対する比）。
function line(c,text,x0,x1,top,base,color,{ja=false,weight=700,gap=0,style='',family='Arial,"Hiragino Sans",sans-serif'}={}){
 const h=base-top,size=h/(ja?.9:.733),font=`${style} ${weight} ${size}px ${family}`
 c.save();c.font=font;c.fillStyle=color;c.textAlign='left';c.textBaseline='alphabetic'
 const w=[...text].map(l=>c.measureText(l).width),total=w.reduce((a,b)=>a+b,0)+gap*size*(w.length-1)
 c.translate(x0,ja?base-.06*size:base);c.scale((x1-x0)/total,1)
 let x=0;[...text].forEach((l,i)=>{if(l!==' ')c.fillText(l,x,0);x+=w[i]+gap*size})
 c.restore()
}
// 縦書き。上から下へ1字ずつ、枠の高さに合わせて並べる。長音符は90度回す。
function column(c,text,x0,x1,top,base,color,{weight=700,lean=0,family='"Hiragino Sans",sans-serif'}={}){
 const l=[...text],step=(base-top)/l.length,size=Math.min((x1-x0)/.9,step*1.12)
 c.save();c.font=`${weight} ${size}px ${family}`;c.fillStyle=color;c.textAlign='center';c.textBaseline='alphabetic'
 l.forEach((t,i)=>{c.save();c.translate((x0+x1)/2+(i+.5-l.length/2)*step*lean,top+(i+.5)*step);if(t==='ー')c.rotate(Math.PI/2);c.fillText(t,0,size*.38);c.restore()})
 c.restore()
}
// 表の1行。turn は字全体を時計回りに回す角度（90は上から下、-90は下から上へ読む）。
// o.path があれば文ではなく塗りつぶす形（単位mm）。
function row(c,k,[text,x0,top,x1,base,color,o]){
 if(o.path!==undefined){outline(c,text,color,{map:(x,y)=>[x*k/1e3,y*k/1e3]});return}
 [x0,top,x1,base]=[x0,top,x1,base].map(v=>v*k)
 if(o.serif)o={...o,family:'"Hiragino Mincho ProN",serif'}
 if(o.v)return column(c,text,x0,x1,top,base,color,o)
 if(!o.turn)return line(c,text,x0,x1,top,base,color,o)
 const w=x1-x0,h=base-top;c.save();c.translate((x0+x1)/2,(top+base)/2);c.rotate(o.turn*Math.PI/180);line(c,text,-h/2,h/2,-w/2,w/2,color,o);c.restore()
}
const signs={
 6:[{label:'3-6-0',name:'夜の地球の館名',
  boxes:[[802,1802,844,2203,1,10],[776,1927,793,2083,1,8],[621,791,649,893,1,10],[658,751,685,931,1,10],[695.5,779,712.5,905,1,8]],
  plates:[
   [[47.3437,7.056,-232.6018],[-8.974,0,-2.181],[0,-3.577,0],1808,700,c=>{const k='#b7c8dd'
    line(c,'夜の地球',147,672,235,362,k,{ja:true});line(c,'Earth at Night',722,1715,245,355,k);line(c,'Traditional Kogei',645,1235,437,480,k,{gap:.13,weight:400})}],
   [[43.5729,7.324,-210.1822],[1.351,0,-5.561],[0,-3.882,0],1120,760,c=>{const k='#f3f6fb'
    line(c,'夜の地球',345,722,213,305,k,{ja:true});line(c,'Earth at Night',190,883,363,435,k);line(c,'Traditional Kogei',293,773,513,552,k,{gap:.1})}]]}],
 // いのち動的平衡館の題字の台。1行目は元から立体で、2行目だけが無かった。協会のVR 222番で読んだ。
 88:[{label:'3-88-0',name:'いのち動的平衡館の台の2行目',boxes:[],plates:[
   [[-60.328,1.36,115.4],[.056,0,-2],[0,-.16,0],2000,160,c=>{
    line(c,'Produced by FUKUOKA Shin-Ichi',43,1874,27,110,'#5b595b')}]],
  // 1行目の立体の字は、表の面が台と同じ色で読めない。表の面だけを抜き出して字の色を付ける。
  faces:{name:'いのち動的平衡館の台の1行目',color:[.105,.1,.105],pick:(x,y,z)=>y>1.36&&y<1.57&&z>112&&z<115.4&&Math.abs(x+.0286*(z-111.49)+60.211)<.006}}]
}
// 国際機関館の左右の旗の板5枚（協会のVR 23番）。幅1.55m、高さ1.128m。写真の板の6mm手前に、同じ大きさで置く。
// ITERの下の細い1行は読めないので空けてある。
const flagW=1100,flagH=800
const flags=[
 [.05,c=>{c.fillStyle='#0a6cb6';c.fillRect(0,0,flagW,flagH);c.translate(550,400)
  c.fillStyle='#f3efe6';c.beginPath();c.arc(0,0,232,0,7);c.fill();c.fillStyle='#cf3238';c.beginPath();c.arc(0,0,214,0,7);c.fill()
  c.strokeStyle='#f2c53c';c.lineWidth=17;for(let i=0;i<10;i++){const t=(i-4.5)/4.5;c.beginPath();c.moveTo(t*118,-138);c.quadraticCurveTo(t*42,0,t*118,138);c.stroke()}}],
 [1.979,c=>{c.fillStyle='#fff';c.fillRect(0,0,flagW,flagH);c.translate(0,33);institution(c,'istc',flagW,733)}],
 [3.936,c=>{c.fillStyle='#fff';c.fillRect(0,0,flagW,flagH);c.translate(0,33);institution(c,'isa',flagW,733)}],
 [18.028,c=>{c.fillStyle='#fff';c.fillRect(0,0,flagW,flagH);c.translate(137,267);c.scale(6.9,6.9);shape(c,solar,'#f0aa2c')}],
 [19.925,c=>{c.fillStyle='#fff';c.fillRect(0,0,flagW,flagH);c.translate(550,392);c.strokeStyle='#454d6c';c.lineWidth=30;c.beginPath();c.arc(0,0,196,-.5,5.33);c.stroke()
  c.beginPath();c.moveTo(-150,-62);c.quadraticCurveTo(-60,-88,-62,20);c.quadraticCurveTo(-50,112,16,108);c.quadraticCurveTo(76,96,66,-112);c.moveTo(-62,2);c.quadraticCurveTo(60,-12,196,-10);c.stroke()}]
]
// scene を渡すと、離れて見る形の側に、半分の細かさの画像で置く。
export function institutionBoards(meshes,light,scene){
 const far=scene?2:1
 const o=[51.7,112.45],rx=-.95948,rz=-.28188,d=scene?.915:.867
 flags.forEach(([u,draw],i)=>{
  const cv=document.createElement('canvas');cv.width=flagW/far;cv.height=flagH/far;const pen=record(cv);pen.scale(1/far,1/far);draw(pen)
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.NoColorSpace;tex.anisotropy=8
  const at=(a,y)=>[o[0]+rx*a-rz*d,y,o[1]+rz*a+rx*d],g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([...at(u,5.803),...at(u+1.55,5.803),...at(u+1.55,4.675),...at(u,4.675)],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);g.computeVertexNormals()
  const m=new T.Mesh(g,light.material(10,tex,[1,1,1]));m.name='国際機関館の旗の板'+(scene?'（離れて見る形）':'')+(i+1);m.userData.group=60;follow(m.material,tex)
  m.material.addEventListener('dispose',()=>tex.dispose());meshes.push(m);scene?.add(m)
 })
}
export function photoInk(key,meshes,light){
 if(+key===60&&!meshes.some(m=>m.name==='国際機関館の旗の板1'))institutionBoards(meshes,light)
 for(const s of photoSigns[key]||[]){
  // 写真の面が作り直されて無くなっていても、字の板だけは置く。
  const seen=meshes.find(o=>o.userData.label===s.label),m=seen||meshes[0],mark='photoRows'+s.label
  if(!m||m.userData[mark])continue
  m.userData[mark]=true
  if(seen&&s.boxes.length)for(const mat of [].concat(m.material))if(mat.uniforms?.tex)wipe(mat,s.boxes)
  for(const [name,at,[x,z],w,h,[u,v,drop=-1],rows]of s.boards){
   const k=Math.min(500,3600/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k)
   const g=record(c);for(const r of rows)row(g,k,r)
   plate(m,c,light,{at,right:[x*w,0,z*w],down:[u*h,drop*h,v*h],name})
  }
 }
 for(const s of signs[key]||[]){
  const m=meshes.find(o=>o.userData.label===s.label)
  if(!m||m.userData.photoInk)continue
  m.userData.photoInk=true
  if(s.boxes.length)for(const mat of [].concat(m.material))if(mat.uniforms?.tex)wipe(mat,s.boxes)
  if(s.faces){
   const {index,attributes:{position:p}}=m.geometry,I=index.array,P=[],y0=m.position.y
   for(let i=0;i<I.length;i+=3){
    const q=[I[i],I[i+1],I[i+2]];if(q[0]===q[1]||!q.every(j=>s.faces.pick(p.getX(j),p.getY(j)+y0,p.getZ(j))))continue
    for(const j of q)P.push(p.getX(j),p.getY(j)+y0,p.getZ(j));I[i+1]=I[i+2]=I[i]
   }
   index.needsUpdate=true
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals()
   const o=new T.Mesh(g,light.material(5,null,s.faces.color));o.name=s.faces.name;o.userData.group=m.userData.group;meshes.push(o)
  }
  s.plates.forEach(([at,right,down,w,h,draw],i)=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;draw(record(c),outline)
   plate(m,c,light,{at,right,down,name:s.name+(i+1)})
  })
 }
}
