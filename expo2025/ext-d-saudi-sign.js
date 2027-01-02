// サウジアラビア館の前庭の案内板。電子の画面（緑の地に館名とロゴ）、鏡のように光る赤銅色の枠と側面、つや消しの茶色の背、短い脚2本。
// 元は、ぼやけた写真を貼った箱が植え床に埋もれていた。水平の位置、向き、大きさは元の箱のままで実写と合い、高さだけを植え床の上へ直した。
// 根拠: 画面と枠は、撮影者の違う写真2枚（来場者の note の写真、元の3Dに貼ってあった写真）。背と高さは協会の360度実写 RL-in31。
// 左下のQRコードは読み取れないので描かない。
import * as T from './lib/three.module.min.js'
import {record,plate,outline} from './ext-l-ink.js'
const W=1.05,H=1.5,D=.2,RIM=.017,GAP=.008
// ロゴ。来場者の写真を正面に直し、画の1本ずつの折れ点を拾った。1000で画面の幅
const LOGO='M531.0 611.3L540.2 630.4L557.0 629.2L568.9 618.0L568.1 614.5L552.4 609.8L548.7 586.0L578.1 580.8L580.5 594.6L564.7 597.4L564.9 598.9L579.9 603.5L584.4 622.7L563.0 642.8L531.8 645.0L518.4 617.4ZM588.9 593.8L616.5 612.8L593.8 635.5L584.9 626.5L596.8 614.6L581.7 604.2ZM634.6 630.2L621.0 632.9L616.8 640.6L621.2 650.5L623.3 668.2L610.0 669.8L608.2 654.1L601.9 640.0L612.3 621.1L632.0 617.1ZM645.3 651.5L635.0 660.4L645.5 673.0L646.8 673.0L653.4 624.2L665.3 625.8L657.2 685.0L639.8 685.0L618.3 659.0L637.4 642.5ZM545.0 677.3L543.4 646.7L570.1 643.7L585.0 656.8L585.0 673.4L565.4 695.8L555.9 687.5L572.3 668.6L572.3 662.5L565.9 656.9L556.6 658.0L557.7 676.7ZM546.4 664.7L633.1 661.3L633.6 674.0L546.9 677.3ZM654.0 660.0L669.2 660.0L675.9 636.6L688.1 640.1L678.8 672.7L654.0 672.7ZM674.7 660.3L695.9 671.2L695.3 672.2L693.9 669.8L689.8 668.3L694.2 657.1L702.1 660.2L709.4 672.5L700.1 686.8L669.3 671.0ZM581.2 629.5L589.8 637.5L582.2 645.8L573.5 637.8ZM592.0 643.0L600.0 651.0L592.0 659.0L584.0 651.0ZM565.3 703.8L655.3 702.8L655.4 717.2L565.4 718.2ZM603.2 687.1L602.2 742.5L587.8 742.2L588.8 686.9ZM627.8 682.6L630.2 721.7L628.2 751.8L597.5 765.2L591.8 752.1L614.5 742.2L615.8 721.6L613.5 683.4ZM677.8 688.1L679.2 729.4L664.8 729.9L663.5 688.6ZM636.5 754.1L637.4 724.5L687.5 724.5L699.4 735.8L695.1 761.4L657.4 777.0L651.9 763.7L682.3 751.2L684.0 740.9L681.8 738.8L651.3 738.8L650.8 754.5ZM695.2 694.5L730.5 698.5L729.5 707.5L694.2 703.5ZM693.0 709.3L731.0 717.9L729.0 726.7L691.0 718.1ZM754.8 696.9L756.2 711.5L754.9 741.5L703.7 757.8L699.0 742.9L739.7 729.9L740.5 711.9L739.2 698.4ZM742.4 680.7L757.0 682.4L756.3 689.0L741.6 687.3ZM734.9 688.7L756.6 692.0L755.4 699.3L733.8 696.0Z'
const END='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
function material(light,code,sided=false){
 const m=light.material(9,null,[1,1,1],true);if(!m.fragmentShader.includes(END))throw Error('案内板の式を確認')
 m.fragmentShader=m.fragmentShader.replace(END,code+'\n  '+END);if(sided)m.side=T.DoubleSide;return m
}
// boards: {c:[x,z] 中心, n:[x,z] 画面の向き, y:下の縁の高さ, foot:脚の下の高さ, old:埋もれた古い箱の面の数}
export function saudiSigns(scene,light,meshes,boards){
 const root=new T.Group();root.name='サウジアラビア館・案内板';root.userData.folded=[]
 const shell=()=>{const p=[],c=[],u=[],ix=[];return {quad(q,k,t){const i=p.length/3;q.forEach((v,j)=>{p.push(...v);c.push(...k);u.push(...(t?.[j]||[0,0]))});ix.push(i,i+1,i+2,i,i+2,i+3)},mesh(name,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;root.add(o);return o}}}
 const back=shell(),shine=shell(),screen=shell(),brown=[.150,.118,.098],bronze=[.30,.20,.14],plates=[]
 for(const b of boards){
  // 写真を貼った古い箱を畳む
  const old=meshes.find(m=>m.userData.group===103&&m.userData.label==='signs'),p=old?.geometry?.attributes.position,I=old?.geometry?.index?.array,list=[]
  if(I){const inside=i=>Math.hypot(p.getX(i)-b.c[0],p.getZ(i)-b.c[1])<.56&&p.getY(i)>-.05&&p.getY(i)<1.70;for(let t=0;t<I.length;t+=3)if(inside(I[t])&&inside(I[t+1])&&inside(I[t+2]))list.push(t)}
  if(list.length!==b.old)console.error('サウジアラビア館の案内板: 元の面の数が違います',list.length)
  for(const t of list)I[t+1]=I[t+2]=I[t]
  if(list.length)old.geometry.index.needsUpdate=true
  root.userData.folded.push(...list)
  const l=Math.hypot(...b.n),n=[b.n[0]/l,b.n[1]/l],r=[n[1],-n[0]],P=(s,y,o)=>[b.c[0]+r[0]*s+n[0]*o,y,b.c[1]+r[1]*s+n[1]*o]
  const box=(k,s0,s1,y0,y1,o0,o1,c,skip='')=>{const q=(f,...v)=>{if(!skip.includes(f))k.quad(v.map(a=>P(...a)),c)}
   q('f',[s0,y0,o1],[s1,y0,o1],[s1,y1,o1],[s0,y1,o1]);q('b',[s1,y0,o0],[s0,y0,o0],[s0,y1,o0],[s1,y1,o0]);q('l',[s0,y0,o0],[s0,y0,o1],[s0,y1,o1],[s0,y1,o0]);q('r',[s1,y0,o1],[s1,y0,o0],[s1,y1,o0],[s1,y1,o1]);q('t',[s0,y1,o1],[s1,y1,o1],[s1,y1,o0],[s0,y1,o0]);q('u',[s0,y0,o0],[s1,y0,o0],[s1,y0,o1],[s0,y0,o1])}
  const w=W/2,y0=b.y,y1=y0+H,f=D/2
  box(shine,-w,w,y0,y1,-f,f-.012,bronze,'fb')            // 側面、上、下
  box(back,-w,w,y0,y1,-f,f-.012,brown,'flrtu')            // 背
  for(const s of[-1,1])box(shine,s<0?-w:w-RIM,s<0?-w+RIM:w,y0,y1,f-.012,f,bronze,'b');for(const [a,e]of[[y0,y0+RIM],[y1-RIM,y1]])box(shine,-w+RIM,w-RIM,a,e,f-.012,f,bronze,'blr') // 枠
  back.quad([[-w+RIM,y0+RIM],[w-RIM,y0+RIM],[w-RIM,y1-RIM],[-w+RIM,y1-RIM]].map(([s,y])=>P(s,y,f-.010)),[.012,.012,.013]) // 枠と画面の間の黒い溝
  const e=RIM+GAP,sw=W-2*e,sh=H-2*e
  screen.quad([[-1,0],[1,0],[1,1],[-1,1]].map(([s,t])=>P(s*sw/2,y0+e+t*sh,f-.005)),[1,1,1],[[0,sh],[sw,sh],[sw,0],[0,0]])
  for(const s of[-.32,.32])box(back,s-.05,s+.05,b.foot-.03,y0,-.05,.05,[.03,.03,.032],'t')
  plates.push({at:P(-sw/2,y1-e,f-.002),right:[r[0]*sw,0,r[1]*sw],down:[0,-sh,0],sw,sh})
 }
 back.mesh('サウジアラビア館・案内板の背と脚',light.material(9,null,[1,1,1],true))
 shine.mesh('サウジアラビア館・案内板の枠',material(light,`{ // saudiBronze 磨いた赤銅色。周りの白い壁、空、床がぼんやり映る
   vec3 rB=reflect(-view,n);vec3 eB=mix(vec3(.40,.375,.345),vec3(.66,.63,.585),smoothstep(-.25,.05,rB.y));eB=mix(eB,atmosphere(vec3(rB.x,max(rB.y,.03),rB.z))*.84,smoothstep(.22,.60,rB.y));
   eB*=mix(1.,.10,max(night,after));result=mix(result,eB*vec3(.80,.60,.43),.80);
  }`))
 const face=screen.mesh('サウジアラビア館・案内板の画面',material(light,`{ // saudiLed 緑一色の電子の画面。25cm角の画面を横4つ縦6つ並べた細い継ぎ目
   vec2 cS=vec2(U.x/.25,U.y/.2417),lS=abs(fract(cS+.5)-.5)*vec2(.25,.2417),aS=max(fwidth(U),vec2(1e-5));
   float sS=max(1.-smoothstep(.0008,.0008+aS.x,lS.x),1.-smoothstep(.0008,.0008+aS.y,lS.y))*(1.-smoothstep(.001,.006,max(aS.x,aS.y)));
   vec3 rS=reflect(-view,n);float fS=.035+.5*pow(1.-sat(abs(dot(view,n))),5.);
   result=vec3(.030,.155,.128)*(1.-.35*sS)+fS*atmosphere(vec3(rS.x,max(rS.y,.02),rS.z))*.7*mix(1.,.04,max(night,after));
  }`));face.castShadow=false
 scene.add(root)
 plates.forEach(({at,right,down,sw,sh},i)=>{
  const c=document.createElement('canvas');c.width=1000;c.height=Math.round(1000*sh/sw);const g=record(c),ink='#fff';g.fillStyle=ink;g.textBaseline='alphabetic';g.textAlign='left'
  outline(g,LOGO,ink)
  // 館名の3行。右端はそろう（画面の幅を1000として 635）
  g.font='700 35.4px sans-serif';g.fillText('サウジアラビア王国',315,815.4,320)
  g.font='700 28.6px sans-serif';g.fillText('KINGDOM OF SAUDI ARABIA',261.5,846.8,373.5);g.fillText('EXPO 2025 OSAKA',387.5,875.3,247.5)
  plate(root,c,light,{at,right,down,tail:'result=vec3(.60,.655,.665); // saudiLedInk',name:'サウジアラビア館・案内板の字'+(i||'')})
 })
 root.updateMatrixWorld(true);return root
}
