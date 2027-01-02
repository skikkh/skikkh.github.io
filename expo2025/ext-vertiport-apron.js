// 空飛ぶクルマの離着陸場（EXPO Vertiport）の北半分。ぼやけた空中写真を貼っただけの地面に、舗装と標示を線で描き直す。
// 位置と寸法は大阪市の2025年の空中写真（読取誤差0.3m前後）。既存の駐機円とずれる分は、既存の円に合わせて平行に移した。
// 舗装、白、橙、縁の色は、南半分の既存の駐機面（light.js）と同じ値。青は元の地面の写真の色。
// 橙は、協会（晴れ）、報道公開（曇り）、空中写真の3つがどれも元の値より黄色いので、両方の面をそろえて直した。
import * as T from './lib/three.module.min.js'
import {vertiportWords} from './ext-l-vertiport.js'
import {vertiportGear} from './ext-vertiport-gear.js'
const O=[-579.94689,-680.955632],SHIFT=[-.4,-3.3]
const at=(x,z)=>{const a=x-O[0],b=z-O[1];return [-.83082827*a-.55652887*b+SHIFT[0],-.55652887*a+.83082827*b+SHIFT[1]]}
const world=([u,d])=>[O[0]-.83082827*u-.55652887*d,O[1]-.55652887*u+.83082827*d]
const vec=p=>`vec2(${p.map(v=>v.toFixed(3)).join(',')})`
// 縁石の外側。西の角から時計回り。
const rim=[[-642.9,-716.7],[-610.7,-763.3],[-603.8,-767.5],[-594,-769.6],[-585.8,-766.8],[-535.8,-735.4],[-530,-729.2],[-523.8,-721.5],[-522.8,-713.5],[-541.2,-688.3],[-546.7,-683],[-571,-699.5]].map(p=>at(...p))
const WIDE=[0,2.4,1.7,1.4,1.3,1.3,1.3,1.3,1.3] // 最初の辺は帯の式で描く
// 誘導線は駐機円の位置に合わせる。
const line=(...p)=>p.map(([x,z])=>{const q=at(x,z);return [q[0]-2.7,q[1]-1.1]})
// 円との交わりは南半分の円の周の上。
const CIRCLES=[[43.1964,-16.0681,9.2403],[18.3283,-16.1336,9.259]]
const taxi=[[[41.41,-25.13],...line([-605,-722.9],[-602.2,-724.8],[-599.2,-726.25],[-593.3,-727.3],[-584,-728.1])],[[17.84,-25.38],...line([-585.4,-710],[-579,-718.7])]]
const segs=taxi.flatMap(t=>t.slice(1).map((b,i)=>[t[i],b]))
const look=()=>`vec3 base;{
  vec2 loc=P.xz-vec2(${O});float u=dot(loc,vec2(-.83082827,-.55652887)),d=dot(loc,vec2(-.55652887,.83082827));
  vec2 q=vec2(u,d);float px=clamp(.67*length(fwidth(P.xz)),.0011,.19),fine=1.-smoothstep(.005,.024,px);
  float dust=.897+.124*texture2D(grain,loc*.031).r+.056*texture2D(grain,loc*.113).b,grit=noise2(loc*174.3)+.414*noise2(loc*61.4); // 粒は南半分と同じ式。画像の繰り返しだと足元で編み目に見える。
  base=vec3(.268,.262,.262)*(dust+.64*grit*fine);
  vec3 chalk=vec3(.728,.745,.813)*dust,amber=vec3(.88,.53,.17)*dust;
  float way=1e3;vec2 a,b,c;
  ${segs.map(([a,b])=>`a=${vec(a)};b=${vec(b)}-a;c=q-a;way=min(way,length(c-b*clamp(dot(c,b)/dot(b,b),0.,1.)));`).join('\n  ')}
  base=mix(base,amber,(1.-smoothstep(.09-px,.09+px,way))*min(1.,.15/px));
  ${CIRCLES.map(([x,y,k])=>`way=abs(length(q-vec2(${x},${y}))-${k});base=mix(base,amber,(1.-smoothstep(.067-px,.067+px,way))*min(1.,.11/px));`).join('\n  ')}
  vec2 r=P.xz-vec2(-567.43,-731.08);float R=length(r);
  base=mix(base,vec3(.215,.585,.79)*dust,1.-smoothstep(4.5-px,4.5+px,R));
  // 白いVは上下を平らに切った太い字。竣工時の報道公開の写真を、輪と円の大きさで床へ戻して測った（残差1画素前後）。
  float tip=dot(r,vec2(.83082827,.55652887)),aside=abs(dot(r,vec2(.55652887,-.83082827)));
  float mark=max(max((aside-.9-.3812*(4.35-tip))*.934,(.373*(2.49-tip)-aside)*.937),max(tip-4.35,-2.55-tip));
  base=mix(base,chalk,1.-smoothstep(-px,px,mark));
  base=mix(base,chalk,1.-smoothstep(.15-px,.15+px,abs(R-6.25)));
  float dash=abs(fract((atan(r.y,r.x)+.09458)*23./6.2831853+.5)-.5); // 23本。空中写真の輪を角度で展開して数えた。
  base=mix(base,chalk,(1.-smoothstep(.2-px,.2+px,abs(R-11.45)))*(1.-smoothstep(.2-px*.3,.2+px*.3,dash)));
  base=mix(base,chalk,1.-smoothstep(.13-px,.13+px,abs(length(P.xz-vec2(-619.02,-737.99))-2.42))); // 吹き流しのまわりの白い輪
  float curb=1e3;
  // 海側の白いコンクリートの帯。空中写真では幅3.4m、道路の白線との間に黒い舗装が残る。3Dの道路は1.5m近いので、幅3.2mにして黒い帯を0.7m残す。
  vec2 sea=P.xz-vec2(-634.55,-718.91);float along=dot(sea,vec2(.55652887,-.83082827)),off=dot(sea,vec2(.83082827,.55652887));
  curb=max(abs(off+2.6)-1.6,along-54.);
  ${WIDE.map((w,i)=>!w?'':`a=${vec(rim[i])};b=${vec(rim[i+1])}-a;c=q-a;curb=min(curb,length(c-b*clamp(dot(c,b)/dot(b,b),0.,1.))-${w.toFixed(2)});`).join('\n  ')}
  base=mix(base,vec3(.832,.827,.814)*(dust+.096*grit*fine),1.-smoothstep(-px,px,curb));
  base*=tint;}`
export const vertiportApron={build(scene,light){
  // 影は面の形で落ちるため、南半分に重なる所は式で消さず、面そのものを切る。
  const [[u0,d0],[u1,d1]]=rim,edge=d=>u0+(u1-u0)*(d-d0)/(d1-d0),shape=[[edge(-24.9),-24.9],[edge(-26.9),-26.9],...rim.slice(1,-1),[-.29,rim.at(-1)[1]],[-.29,-26.9],[-.29,-24.9]]
  const ring=shape.map(p=>new T.Vector2(...p)),p=[],ix=[]
  for(const q of shape){const [x,z]=world(q);p.push(x,q[1]>-25?.004:.045,z)} // 南半分との境は段を付けず、2mで下ろす
  for(const [a,b,c] of [...T.ShapeUtils.triangulateShape(ring.slice(1,-1),[]).map(t=>t.map(i=>i+1)),[0,1,ring.length-2],[0,ring.length-2,ring.length-1]]){
    const y=(p[b*3+2]-p[a*3+2])*(p[c*3]-p[a*3])-(p[b*3]-p[a*3])*(p[c*3+2]-p[a*3+2]);ix.push(...(y>0?[a,b,c]:[a,c,b]))
  }
  // 南半分の側に足す面: 海側の帯の続き（柵の下）と、吹き流しの輪の南側。
  const more=(x,z,box)=>{const n=p.length/3;for(const [s,q]of [[box[0],box[2]],[box[1],box[2]],[box[1],box[3]],[box[0],box[3]]])p.push(x+.55652887*s+.83082827*q,.006,z-.83082827*s+.55652887*q);ix.push(n,n+2,n+1,n,n+3,n+2)}
  more(-634.55,-718.91,[-4,23.75,-4.86,-.9]);more(-634.55,-718.91,[20.9,23.75,-.9,5.4])
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(p.map(()=>1),3));g.setIndex(ix);g.computeVertexNormals()
  const m=light.material(17,null,[1,1,1],true),before=m.fragmentShader
  m.fragmentShader=before.replace('vec3 base=tint*col;',look)
  if(m.fragmentShader===before)throw Error('離着陸場: 材質の式の目印がありません')
  m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
  const mesh=new T.Mesh(g,m);mesh.name='離着陸場の北半分の舗装と標示';scene.add(mesh)
  vertiportWords(scene,light)
  vertiportGear(scene,light)
  return mesh
}}
