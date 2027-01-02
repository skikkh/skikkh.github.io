// 静けさの森の北側の、砂色の道の幅と縁。今までは幅3m以上で、縁が青白くぼけて草へ溶けていた。
// 線と幅は、会場の測量点群の床の図から読んだ（担当Qの「森の道の実物図」）。見え方は協会の360度実写357番で確かめた。
import * as T from './lib/three.module.min.js'
import {eastFloor} from './ext-d-east-rocks.js'
import {tuft} from './ext-d-thai-yard.js'
import {field} from './ext-d-grass-field.js'
import {gravelMaterial} from './ext-d-small-blocks.js'
import {dark} from './ext-d-plant-walls.js'
// half: 幅の半分。line: 道の中心の線 [x,z]
export const trails=[{"name":"north","half":1.1,"line":[[-14.18,-140.66],[-13.21,-140.95],[-12.23,-141.16],[-11.24,-141.38],[-10.25,-141.54],[-9.26,-141.71],[-8.26,-141.81],[-7.26,-141.91],[-6.27,-141.98],[-5.27,-142.05],[-4.27,-142.11],[-3.28,-142.12],[-2.28,-142.19],[-1.28,-142.19],[-0.27,-142.2],[0.73,-142.17],[1.73,-142.12],[2.73,-142.07],[3.73,-142.01],[4.72,-141.9],[5.72,-141.78],[6.71,-141.64],[7.69,-141.45],[8.68,-141.27],[9.64,-141.04],[10.61,-140.8],[11.57,-140.52],[12.53,-140.23],[13.49,-139.94],[14.44,-139.65],[15.39,-139.34],[16.34,-139.06],[17.28,-138.72],[18.23,-138.4],[19.16,-138.01],[20.08,-137.62],[21.0,-137.21],[21.9,-136.76],[22.8,-136.33],[23.74,-135.87],[26.25,-134.4]]},{"name":"ring","half":1.1,"line":[[-4.05,-132.5],[-3.06,-132.65],[-2.05,-132.9],[-1.05,-133.14],[-0.05,-133.41],[0.95,-133.63],[1.97,-133.82],[2.99,-133.98],[4.01,-134.09],[5.03,-134.11],[6.06,-134.12],[7.09,-134.17],[8.11,-134.23],[9.13,-134.32],[10.15,-134.45],[11.18,-134.53],[12.2,-134.6],[13.23,-134.63],[14.25,-134.65],[15.28,-134.67],[16.31,-134.68],[17.33,-134.62],[18.35,-134.51],[19.38,-134.38],[20.4,-134.3],[21.42,-134.17],[22.44,-134.07],[23.46,-133.96],[24.48,-133.83],[25.49,-133.68],[26.5,-133.51],[27.52,-133.34],[28.53,-133.18],[29.56,-133.11]]},{"name":"east","half":1.1,"line":[[29.51,-132.87],[30.56,-132.71],[31.56,-132.49],[32.56,-132.24],[33.57,-131.98],[34.58,-131.66],[35.57,-131.34],[36.57,-131.05],[37.57,-130.73],[38.57,-130.39],[39.55,-130.06],[40.53,-129.71],[41.5,-129.34],[42.48,-128.98],[43.44,-128.57],[44.41,-128.17],[45.39,-127.77],[46.31,-127.34],[47.26,-126.9],[48.23,-126.48],[49.23,-126.19]]},{"name":"diag","half":0.975,"line":[[29.8,-133.4],[32.12,-130.68],[32.72,-129.9],[33.39,-129.11],[34.09,-128.36],[34.8,-127.63],[35.52,-126.9],[36.24,-126.17],[36.94,-125.44],[37.63,-124.69],[38.3,-123.93],[38.95,-123.14],[39.58,-122.34],[40.18,-121.52],[40.73,-120.66],[41.26,-119.8],[41.75,-118.9],[42.15,-117.93]]},{"name":"inner","half":0.95,"line":[[-2.45,-99.75],[-2.49,-100.77],[-2.47,-101.78],[-2.44,-102.79],[-2.31,-103.8],[-2.16,-104.8],[-1.96,-105.8],[-1.68,-106.78],[-1.4,-107.75],[-1.11,-108.71],[-0.66,-109.63],[-0.25,-110.55],[0.19,-111.45],[0.66,-112.32],[1.2,-113.17],[1.78,-113.98],[2.42,-114.78],[3.08,-115.55],[3.76,-116.28],[4.48,-116.99],[5.24,-117.66],[6.02,-118.29],[6.84,-118.89],[7.69,-119.43],[8.56,-119.92],[9.45,-120.4],[10.35,-120.83],[11.26,-121.22],[12.19,-121.57],[13.13,-121.92],[14.08,-122.17],[15.06,-122.39],[16.05,-122.53],[17.05,-122.63],[18.07,-122.7],[19.09,-122.78],[20.11,-122.77],[21.12,-122.7],[22.12,-122.57],[23.11,-122.36],[24.09,-122.14],[25.05,-121.86],[25.99,-121.53],[26.92,-121.17],[27.84,-120.79],[28.74,-120.36],[29.63,-119.91],[30.51,-119.41],[31.36,-118.87],[32.18,-118.28],[32.94,-117.64],[33.71,-116.95],[34.46,-116.26],[35.16,-115.55],[35.84,-114.81],[36.49,-114.0],[37.09,-113.21],[37.63,-112.34],[38.11,-111.44],[38.54,-110.54],[38.96,-109.62],[39.39,-108.69],[39.71,-107.73],[39.98,-106.76],[40.17,-105.77],[40.33,-104.77],[40.45,-103.77],[40.55,-102.77],[40.6,-101.76],[40.58,-100.74],[40.55,-99.72]]}]
// 枕木を並べた砂利の小道。北の道から内側の道へ、さらに南東へ。half は砂利の幅の半分
export const timbers=[
 {half:1.02,line:[[26.0,-132.75],[25.85,-131.2],[25.35,-130.1],[24.5,-129.35],[23.2,-129.05],[21.6,-129.0],[20.3,-128.6],[19.25,-127.7],[18.55,-126.5],[18.35,-125],[18.35,-123.55]]},
 {half:1.0,line:[[18.85,-121.9],[19.25,-120.3],[19.5,-119],[20.0,-117.5],[20.95,-116],[22.2,-114.7],[23.7,-113.1],[25.2,-111.9],[27.3,-111.0],[28.9,-109.9],[30.1,-108.4],[30.75,-106.3],[30.5,-104.3],[29.3,-102.7],[27.7,-101.2]]}]
// 道の端。ここから先は元の広場や道へなめらかに戻す。北の道の西、東の道の東、灰色の道との境、池の周りの道の南2か所
const ends=[trails[0].line[0],trails[2].line.at(-1),trails[3].line.at(-1),trails[4].line[0],trails[4].line.at(-1),timbers[1].line.at(-1)]
const X0=-18,X1=53,Z0=-145,Z1=-97
// 縁までの距離。正は道の内側
// 北の道と輪の道が分かれる所。土の先端は尖らず、まっすぐな線で直角に切れる（協会357番）
const fork=(x,z)=>Math.hypot(x-21.4,z+135.3)<2?(x-21.4)*.947-(z+135.3)*.32:-9
const circle=[trails[1]],others=trails.filter(t=>t!==trails[1])
export function inside(x,z,list=trails){let best=list===trails||list===others?fork(x,z):-9;for(const t of list){const L=t.line;let d=99;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],u=b[0]-a[0],v=b[1]-a[1],s=Math.min(1,Math.max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a[0]-u*s,z-a[1]-v*s))}best=Math.max(best,t.half-d)}return best}
export function weight(x,z){let w=1;for(const e of ends){const d=Math.hypot(x-e[0],z-e[1]);w=Math.min(w,Math.max(0,Math.min(1,(d-1.1)/1.4)))}return z>-100.2?0:w}
// 地面の頂点ごとに、縁までの距離と効かせる強さを持たせる。距離は頂点の間を直線でつなぐので、縁は格子より細かく決まる
export function trailInk(geo){
 const p=geo.attributes.position,n=p.count,a=new Uint8Array(n*4)
 for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i);if(x<X0||x>X1||z<Z0||z>Z1)continue;a[i*4]=Math.round(Math.min(255,Math.max(0,128+50*Math.max(inside(x,z,others),inside(x,z,timbers)-.04))));if(x<37)a[i*4+2]=Math.round(Math.min(255,Math.max(0,128+50*inside(x,z,circle))));a[i*4+1]=Math.round(255*weight(x,z));const e=eastFloor(x,z);if(e>-2){a[i*4+2]=Math.round(Math.min(255,Math.max(0,128+50*e)));a[i*4+3]=255}}
 geo.setAttribute('trailInk',new T.BufferAttribute(a,4,true))
}
export function trailFloor(mat){
 const edge='      vec3 lining=mix(terrazzo,loam,smoothstep(.03,.71,leafCover));',cut='      track*=.939+.061*smoothstep(.0,.012,stepCut);'
 if(!mat.fragmentShader.includes(edge)||!mat.fragmentShader.includes(cut))throw Error('森の道の挿入位置が不一致です')
 mat.vertexShader='attribute vec4 trailInk; varying vec4 trailData;\n'+mat.vertexShader.replace('void main(){','void main(){trailData=trailInk;')
 mat.fragmentShader='varying vec4 trailData;\n'+mat.fragmentShader
  // 実物には斜めの細い線が無い（実写357番、測量の図）。線の無い所の明るさはそのまま
  .replace(cut,'      track*=mix(.939+.061*smoothstep(.0,.012,stepCut),1.,step(.003,trailData.y));')
  .replace(edge,`
      if(trailData.y>.003&&westEnd>0.){
        float rim=(max(trailData.x,P.x<37.?trailData.z:0.)*255.-128.)*.02; // 2本の道の縁を別々に持ち、合わさる角を格子より細かく切る
        float rimAA=max(.0005,.5*fwidth(rim));
        float near=trailData.y*(1.-smoothstep(1.7,2.4,-rim));
        leafCover=mix(leafCover,clamp(.5-.5*rim/rimAA,0.,1.),near);
        footpath=mix(footpath,clamp(.5+.5*rim/rimAA,0.,1.),near);
      }
      if(trailData.w>.003){
        float rim=(trailData.z*255.-128.)*.02,rimAA=max(.0005,.5*fwidth(rim));
        leafCover*=1.-clamp(.5+.5*rim/rimAA,0.,1.)*step(.99,trailData.w);
      }
`+edge)
}
const seeded=n=>()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
// 道の縁まで茂る草。幅を狭めて現れた土の帯を覆う
export function forestVerge(scene,light,ground,park){
 const root=new T.Group();root.name='静けさの森の道の縁の草';scene.add(root)
 const r=seeded(7351),spot=[]
 for(const t of [...trails,...timbers])for(let i=1;i<t.line.length;i++){const a=t.line[i-1],b=t.line[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l]
  for(let j=0;j<l*18;j++){const s=r(),q=(r()<.5?-1:1)*(t.half+.06+.9*Math.pow(r(),1.3)),x=a[0]+(b[0]-a[0])*s+n[0]*q,z=a[1]+(b[1]-a[1])*s+n[1]*q,e=Math.max(inside(x,z),inside(x,z,timbers))
   if(e>-.05||weight(x,z)<.9||park.block(x,z)||eastFloor(x,z)>-.05||Math.hypot(x-21.3,z+135.7)<1.5)continue
   // 北の道と輪の道にはさまれた先端は、実写357番では草の無い土
   spot.push([x,z,ground(x,z)-.02,(e>-.3?.5:.75)+.4*r(),r()*6.283])}}
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const Q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3(),up=new T.Vector3(0,1,0)
 field(root,'森の道の縁の草',[0,1,2].map(l=>tuft(823,44,.015,.8,[[.42,.52,.19],[.50,.59,.24],[.55,.59,.28]],undefined,l)),leaf,spot,([x,z,y,k,a],m)=>m.compose(p.set(x,y,z),Q.setFromAxisAngle(up,a),s.set(.46*k,.50*k,.46*k)),150)
 root.userData.count=spot.length;root.updateMatrixWorld(true);return root
}
// 今ある草のうち、枕木の小道の上に生える株だけを除く
export function forestGarden(cells){
 for(const t of cells.values()){
  if(t.shadowOnly||t.x+8<17||t.x>32||t.z+8< -133||t.z> -100)continue
  let hit=false;for(let i=0;i<=8&&!hit;i++)for(let j=0;j<=8&&!hit;j++)hit=inside(t.x+i,t.z+j,timbers)>-.6
  if(!hit)continue
  const old=t.bankLimit,wall=t.wallLimit,cut=all=>{const out=[];for(let i=0;i<all.length;i+=9)if(inside(all[i],all[i+2],timbers)<-.12)for(let j=0;j<9;j++)out.push(all[i+j]);return new Float32Array(out)}
  t.wallLimit=all=>cut(wall?wall(all):all);t.bankLimit=all=>cut(old?old(all):all)
 }
}
// 灯りの無い石や木の夜の光り方。東西ゲート用の灯りを外し、隣の道と同じ足元灯の明るさ（地面の画像の4番目の値）を受ける
export function pathLight(mat,map){
 if(!map)throw Error('森の地面の画像が、まだ用意されていません')
 const at='}else fixtures=vec3(0.);';if(!mat.fragmentShader.includes(at))dark(mat)
 if(!mat.fragmentShader.includes(at))throw Error('種類9の夜の灯りの式を確認してください')
 mat.uniforms.lampMap={value:map}
 mat.fragmentShader='uniform sampler2D lampMap;\n'+mat.fragmentShader.replace(at,'}else fixtures=base*amber*clamp((texture2D(lampMap,vec2(((P.x+66.)*10.+.5)/1521.,((P.z+166.)*10.+.5)/1321.)).a*255.-2.)/246.,0.,1.)*2.78;')
 return mat
}
// 砂利の面と枕木。砂利は道のコンクリートの縁で切る
export function timberPath(scene,light,ground,map){
 const root=new T.Group();root.name='静けさの森の枕木と砂利の小道';scene.add(root)
 const r=seeded(2903),stone=[.45,.485,.51],count=[],G={p:[],c:[]},W={p:[],c:[]}
 // mid があれば、その点から外へ向く面にそろえる
 const quad=(k,a,b,c,d,col,mid)=>{if(mid){const e=b.map((w,i)=>w-a[i]),f=c.map((w,i)=>w-a[i]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];if(n.reduce((h,w,i)=>h+w*((a[i]+c[i])/2-mid[i]),0)<0)[b,d]=[d,b]}for(const q of[a,b,c,a,c,d]){k.p.push(...q);k.c.push(...col)}}
 // 道のコンクリートの縁で、1枚ずつまっすぐ切る
 const clip=q=>{const e=q.map(p=>inside(p[0],p[2])),o=[];for(let i=0;i<q.length;i++){const k=(i+1)%q.length,a=q[i],b=q[k];if(e[i]<=0)o.push(a);if(e[i]<=0!==e[k]<=0){const t=e[i]/(e[i]-e[k]);o.push(a.map((v,n)=>v+(b[n]-v)*t))}}
  for(let i=2;i<o.length;i++){G.p.push(...o[0],...o[i-1],...o[i]);G.c.push(...stone,...stone,...stone)}}
 for(const t of timbers){
  // 折れ線を滑らかにつなぎ、5cmごとの点にする
  const curve=new T.CatmullRomCurve3(t.line.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal'),length=curve.getLength(),n=Math.round(length/.1),P=curve.getSpacedPoints(n)
  const at=i=>{const a=P[Math.max(0,i-3)],b=P[Math.min(n,i+3)],l=Math.hypot(b.x-a.x,b.z-a.z);return {x:P[i].x,z:P[i].z,u:(b.x-a.x)/l,v:(b.z-a.z)/l}}
  const M=16,row=i=>{const q=at(i);return Array.from({length:M+1},(_,j)=>{const s=(j/M*2-1)*t.half,x=q.x-q.v*s,z=q.z+q.u*s;return [x,ground(x,z)+.022,z]})}
  for(let i=0,a=row(0);i<n;i++){const b=row(i+1);for(let j=0;j<M;j++)clip([a[j],a[j+1],b[j+1],b[j]])
   a=b}
  let s=t===timbers[1]?.75:1.15,m=0
  while(s<length-.45){const q=at(Math.round(s/length*n));
   if(inside(q.x,q.z)<-.28){
    const half=t.half-.05-.05*r(),w=.105+.008*r(),turn=(r()-.5)*.05,u=q.u*Math.cos(turn)-q.v*Math.sin(turn),v=q.v*Math.cos(turn)+q.u*Math.sin(turn),tone=.84+.32*r(),o=(r()-.5)*.05
    const pt=(e,f,y)=>{const x=q.x-v*(e*half+o)+u*f,z=q.z+u*(e*half+o)+v*f;return [x,y,z]}
    const g=e=>Math.max(...[-1,1].map(f=>{const c=pt(e,f*w,0);return ground(c[0],c[2])}))+.052+.012*r(),L=g(-1),R=g(1),col=c=>[.44*c,.39*c,.375*c]
    // 上の面は木目に沿って5筋に分け、筋ごとに濃さを変える
    const mid=[q.x,(L+R)/2-.07,q.z]
    for(let k=0;k<5;k++){const a=-w+.008+(2*w-.016)*k/5,b=-w+.008+(2*w-.016)*(k+1)/5;quad(W,pt(-.996,a,L),pt(-.996,b,L),pt(.996,b,R),pt(.996,a,R),col(tone*(.86+.28*r())),mid)}
    for(const f of[-1,1]){const A=pt(-1,f*w,L-.01),B=pt(1,f*w,R-.01),a=pt(-.996,f*(w-.008),L),b=pt(.996,f*(w-.008),R),C=pt(-1,f*w,L-.14),D=pt(1,f*w,R-.14);quad(W,a,b,B,A,col(tone*1.05),mid);quad(W,A,B,D,C,col(tone*.8),mid)}
    for(const [e,y]of[[-1,L],[1,R]])quad(W,pt(e,-w,y-.01),pt(e,w,y-.01),pt(e,w,y-.14),pt(e,-w,y-.14),col(tone*.72),mid)
    m++}
   s+=t===timbers[1]&&m<7?.30:.74+.1*r()}
  count.push(m)}
 const mesh=(k,name,mat,up)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(k.p,3));g.setAttribute('color',new T.Float32BufferAttribute(k.c,3));g.computeVertexNormals()
  if(up){const q=g.attributes.normal;for(let i=0;i<q.count;i++)if(q.getY(i)<0)q.setXYZ(i,-q.getX(i),-q.getY(i),-q.getZ(i))}
  mat.side=T.DoubleSide;const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;o.castShadow=!up;root.add(o)}
 const pebble=gravelMaterial(light);pathLight(pebble,map);mesh(G,'枕木の小道の砂利',pebble,true)
 const wood=light.material(9,null,[1,1,1],true);pathLight(wood,map);mesh(W,'枕木',wood,false)
 root.userData.count=count;root.updateMatrixWorld(true);return root
}
