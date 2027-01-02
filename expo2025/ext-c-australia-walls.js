// オーストラリア館（C15、31群）の東西の長い壁。元はぼやけた写真を75mに引き伸ばした面で、隣の館や日よけまで写り込んでいた。
// 同じ写真から、板の割り付け、ガラリ、水玉と渦の壁画、照明の柱の位置を読み、板と形で作り直す。u は壁を外から見て左端からの距離(m)。
// 壁画の下端は手前の物に隠れて読めず、Y 0.8m より下は白い板のままにした（未確認）。扉の開口は元の壁と同じ所を空ける。
import {part,registerPart} from './ext-c-one.js'
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
// 絵の色は、撮った人の違う来場者の写真4枚（2025年5月17日、6月18日、8月31日、9月30日）で、隣の白い壁との比を取った。
const tint=['#db6e74','#a3b9cf','#e2d09f','#e181b6','#e0a685','#6a6467']
const dots=[[0.13,13.38,0.75,1.09,1],[0.08,10.03,0.41,0.66,2],[3.57,9.28,0.41,0.51,0],[2.66,8.15,0.3,0.23,0],[3.24,8.39,0.16,0.16,2],[3.82,8.47,0.13,0.12,1],[4.37,8.39,0.09,0.09,0],[5.14,8.5,0.27,0.27,1],[1.97,7.49,0.42,0.39,1],[4.93,7.57,0.66,0.47,2],[1.47,6.55,0.3,0.39,2],[3.6,5.81,1.35,1.09,0],[1.13,4.88,0.5,0.66,0],[2.01,3.9,0.44,0.43,1],[3.09,3.71,0.34,0.31,2],[3.93,4.02,0.25,0.23,0],[4.61,4.49,0.22,0.23,1],[5.17,5.15,0.17,0.2,2],[7.11,7.33,1.1,1.25,1],[0.31,1.25,0.6,0.66,0],[2.77,1.09,0.25,0.27,1],[3.81,1.21,0.3,0.27,0],[4.83,1.56,0.49,0.43,2],[9.4,7.8,0.44,0.39,1],[10.72,7.96,0.52,0.47,2],[10.04,6.24,0.96,0.94,2],[11.78,7.57,0.28,0.35,0],[12.5,6.71,0.28,0.31,1],[13.79,6.94,0.6,0.59,0],[15.32,5.97,0.83,0.59,0],[16.53,7.06,0.85,0.51,2],[17.78,3.75,0.45,0.43,2],[18.88,3.78,0.31,0.27,1],[19.74,4.02,0.25,0.2,0],[20.29,4.49,0.2,0.16,2],[20.73,5.07,0.17,0.14,5],[20.96,5.7,0.13,0.12,0],[21.98,4.14,1.22,1.05,1],[22.36,2.34,0.45,0.31,0],[31.33,3.2,0.36,0.39,1],[33.24,3.24,1.22,0.86,0],[33.84,4.92,0.52,0.35,0],[34.91,4.1,0.34,0.35,1],[35.44,5.19,0.28,0.31,2],[36.63,5.15,0.19,0.17,5],[37.36,4.95,0.19,0.16,5],[37.91,4.49,0.13,0.12,2],[38.38,3.98,0.13,0.12,1],[39.56,4.45,0.91,0.74,2],[30.63,2.03,0.44,0.39,2],[28.43,1.21,0.23,0.22,5],[29.5,1.48,0.34,0.27,0]]
const rings=[[0.44,11.55,0.39,0.39],[2.04,10.26,0.75,0.74],[0.97,8.47,0.56,0.55],[3.35,7.53,0.41,0.35],[0.58,6.28,0.38,0.39],[7.43,4.25,0.94,0.98],[5.86,2.18,0.49,0.47],[11.94,6.01,0.41,0.39],[18.75,6.05,0.78,0.78],[24.91,1.95,0.78,0.78],[29.56,2.89,0.6,0.55],[39.84,2.89,0.6,0.55],[42.35,3.24,0.91,0.98],[27.42,2.3,0.28,0.27]]
const arcs=[[2.04,10.26,1.19,1.09,0.3,82,300],[3.13,6.05,3.1,3.36,0.62,172,357],[7.68,4.1,1.28,1.41,0.3,-135,92],[18.64,5.85,1.32,1.33,0.3,115,345],[24.99,1.76,1.63,1.64,0.34,-12,205],[42.35,3.0,1.32,1.33,0.3,5,182]]
const west={a:[-136.3,-258.0],b:[-106.1,-189.1],top:[[0,15.8],[25,12.85],[34.5,11.7],[50.1,10.9],[75.23,9.65]],
 holes:[[12.6,14.78,0,2.4],[35.95,37.05,0,2.35],[46.6,48.7,0,2.6]],
 vents:[[18.65,24.65,7.35,8.5],[12.85,14.2,4.3,5.46],[26.96,28.35,3.15,4.5],[54.9,61.75,7.4,8.6],[71.2,73.3,3.1,4]],
 posts:[1.96,10.3,18.4,26.2,34.4,42.5,52.9,63.2],rods:[8.3,16.4,24.2,32.5,44.6,54.7,65],art:true}
const east={a:[-73.0,-186.4],b:[-103.0,-254.7],top:[[0,10.56],[16,9.72],[37.3,10.75],[56.4,11.7],[74.6,13.8]],
 holes:[[43.5,44.45,0,2.3],[51.75,52.5,0,2.9],[55.5,56,2.9,4.1],[62.9,64.3,3,4.6]],
 vents:[[18.3,21.9,5.3,6.6],[30.1,36.2,6.1,7.2],[39,44.9,5,6.3],[48.8,54.9,6,7.1],[58.7,64.7,6.2,7.6]],posts:[],rods:[]}
// 高さ1.95mの板。横の目地と、ごく淡い雨筋。
registerPart('積み板',`
      vec2 sheetAt=vec2(dot(P.xz,normalize(vec2(-toolNormal.z,toolNormal.x)+vec2(.00001,0.))),P.y);float sheetPx=max(fwidth(sheetAt.y),.0004),sheetGap=(.5-abs(fract(sheetAt.y/1.95)-.5))*1.95;
      float sheetLine=clamp((.006+.5*sheetPx-sheetGap)/sheetPx,0.,1.);
      base*=(.95+.07*sampleGrit.r)*(1.-.42*sheetLine);base*=1.-.06*smoothstep(.42,.7,texture2D(grain,vec2(sheetAt.x*.19,P.y*.021)).g);gloss=.05;`)
export function australiaWalls(scene,light,ground){
 const kit=workbench(scene,light,'オーストラリア館の東西の壁',-104,-222,60,ground),P=[],C=[],J=[]
 for(const w of [west,east]){
  const [ax,az]=w.a,L=Math.hypot(w.b[0]-ax,w.b[1]-az),dx=(w.b[0]-ax)/L,dz=(w.b[1]-az)/L
  const at=(u,o)=>[ax+dx*u-dz*o,az+dz*u+dx*o],line=(l,r,b,t,o,d,c,k)=>{if(r>l&&t>b)kit.strip(at(l,o),at(r,o),b,t,d,c,k)}
  const top=u=>{for(let i=1;i<w.top.length;i++){const [p,y]=w.top[i-1],[q,z]=w.top[i];if(u<=q)return y+(z-y)*(u-p)/(q-p)}return w.top.at(-1)[1]}
  const cuts=[...new Set([0,L,...w.holes.flatMap(h=>[h[0],h[1]]),...Array.from({length:Math.floor(L)},(_,i)=>i+1)])].filter(u=>u>=0&&u<=L).sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
   const l=cuts[i-1],r=cuts[i],m=(l+r)/2,h=Math.min(top(l),top(r));if(r-l<.01)continue
   let y=-.02;for(const o of w.holes.filter(o=>o[0]<m&&m<o[1]).sort((a,b)=>a[2]-b[2])){line(l,r,y,o[2],.03,.06,0xdbe2ec,w.art?'白い塗装':'白い板');y=o[3]}
   line(l,r,y,h,.03,.06,0xdbe2ec,w.art?'白い塗装':'白い板')
  }
  for(let i=1;i<w.top.length;i++){const [p,y]=w.top[i-1],[q,z]=w.top[i],n=Math.max(1,Math.round((q-p)/2));for(let k=0;k<n;k++){const f=v=>{const g=at(p+(q-p)*v,.05);return [g[0],y+(z-y)*v-.03,g[1]]};kit.pipe(f(k/n),f((k+1)/n),.075,0xc9cdcd,'普通',8)}}
  for(const [l,r,b,t]of w.holes)if(b<.1){line(l-.06,l,b,t,.05,.10,0xaab0b2);line(r,r+.06,b,t,.05,.10,0xaab0b2);line(l-.06,r+.06,t,t+.06,.05,.10,0xaab0b2)}
  for(const [l,r,b,t]of w.vents){
   line(l,r,b,t,.066,.012,0x4a5154);for(const y of [b-.04,t])line(l-.04,r+.04,y,y+.04,.10,.09,0xd3d6d5);const n=Math.max(1,Math.round((r-l)/1.5))
   for(let i=0;i<=n;i++){const u=l+(r-l)*i/n;line(u-.02,u+.02,b,t,.10,.08,0xc3c8c9)}
   for(let y=b+.05;y<t-.04;y+=.085)line(l,r,y,y+.04,.095,.05,0xa7aeb0)
  }
  // 壁に沿う白い細い管と、上端の二連の黒い投光器。前は灰色の太い柱が壁の前に立っていたが、来場者の写真3枚（曇り、晴れ、朝）では壁と同じ白。
  for(const u of w.posts){const h=top(u)-.15,p=at(u,.095);kit.pipe([p[0],0,p[1]],[p[0],h+.3,p[1]],.028,0xd9dfe6,'普通',10);line(u-.03,u+.03,h-.5,h+.34,.17,.09,0xc9ced3);line(u-.42,u+.42,h+.02,h+.06,.36,.05,0x2c2e31);for(const s of [-.45,.45]){line(u+s*.72-.15,u+s*.72+.15,h+.02,h+.24,.52,.24,0x222427);line(u+s*.72-.13,u+s*.72+.13,h+.04,h+.22,.645,.012,0x6d7276)}}
  for(const u of w.rods){const h=top(u)-.1,p=at(u,.085);kit.pipe([p[0],0,p[1]],[p[0],h,p[1]],.024,0xd9dfe6,'普通',10)}
  if(!w.art)continue
  const c=new T.Color(),ring=(u,y,a,b,a2,b2,s,e,k,o)=>{
   // a2,b2 が0なら塗りつぶし。輪郭は手描きなので、ごくわずかに揺らす。
   c.set(tint[k]);const n=Math.max(18,Math.round(Math.abs(e-s)/6)),z=P.length/3,wave=f=>1+.018*Math.sin(f*2+u*7)+.012*Math.sin(f*3+y*5)
   for(let i=0;i<=n;i++){const f=(s+(e-s)*i/n)*Math.PI/180,g=wave(f);for(const [r,t]of [[a,b],[a2,b2]]){const p=at(u+r*g*Math.cos(f),o);P.push(p[0],y+t*g*Math.sin(f),p[1]);C.push(c.r,c.g,c.b)}}
   for(let i=0;i<n;i++){const v=z+i*2;J.push(v,v+2,v+1,v+1,v+2,v+3)}
  }
  for(const [u,y,a,b,k]of dots)ring(u,y,a,b,0,0,0,360,k,.066)
  for(const [u,y,a,b]of rings){ring(u,y,a,b,a*.76,b*.76,0,360,4,.067);if(a>.5)ring(u,y,a*.57,b*.57,a*.36,b*.36,0,360,4,.067);ring(u,y,a*(a>.5?.17:.42),b*(a>.5?.17:.42),0,0,0,360,4,.067)}
  for(const [u,y,a,b,t,s,e]of arcs){ring(u,y,a+t/2,b+t/2,a-t/2,b-t/2,s,e,3,.068);for(const f of [s,e].map(v=>v*Math.PI/180)){const g=1+.018*Math.sin(f*2+u*7)+.012*Math.sin(f*3+y*5);ring(u+a*g*Math.cos(f),y+b*g*Math.sin(f),t/2,t/2,0,0,0,360,3,.0685)}}
 }
 // 西の壁と生け垣の間の土色の舗装。大阪市の空中写真（晴れ）と、読売テレビの動画（2025年10月6日10時ごろ、471〜478秒）の両方に写る。
 // 生け垣の線は今の3Dの植え込みに合わせた。南の端は空中写真から、北の端は未確認。
 kit.slab([[-135.9,-258.2],[-141,-258.2],[-137.9,-251.6],[-123.2,-220.9],[-117.6,-209.2],[-114.6,-209.2]],-.03,.014,0xa4998e,'石')
 const item=kit.end()
 for(const m of item.group.children)if(m.name==='白い板'){
  part(m.material,'積み板')
 }else if(m.name==='白い塗装')part(m.material,'塗り板')
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals()
 const art=light.material(5,null,[1,1,1],true);art.side=T.DoubleSide;const m=new T.Mesh(g,art);m.name='オーストラリア館の水玉と渦の壁画';scene.add(m)
 return item
}
