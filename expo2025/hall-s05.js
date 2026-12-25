// S05 アルジェリア館。入館側の地図壁から展示室、映像室、写真のトンネル、ギャラリー、メッセージ壁を回って退館する一続きの館内。
// 根拠：設計者 HAA の竣工写真 1〜8、来場映像 x7a0haA55lg（2025年5月）、2025年6〜10月の来場写真。写真は貼らず形・版面・光を描き直す。
import * as T from './lib/three.module.min.js'
import {toLocal,floor,FLOOR,CEILING,bays,screenC,sponsorWall,partition,stools,theatre,gallery} from './hall-s05-plan.js'
import {batch,material,sheets,v3} from './hall-s05-build.js'
import {drawings,raised,sizes,pen,cards} from './hall-s05-print.js'
import {showDrawings,showSizes,strip,wallCell,roofCell,labelCells} from './hall-s05-show.js'

const F=FLOOR,H=CEILING-.02,VOID=3.42,M=partition.message,W1=partition.lobby
const black=[.045,.046,.052],soot=[.105,.105,.115],white=[.9,.885,.86],steel=[.5,.52,.54]

// 38 号棟の開口。床の段と低い立ち上がりだけを、両開口の幅で取り除く。隣館に続く面は切り分けて残す。
function openBays(base){
 const g=base.geometry,p=g.attributes.position,uv=g.attributes.uv,venue=g.attributes.venue,I=g.index
 const pos=[],coord=[],ven=[],extra=[];let removed=0
 const spans=[[-1e3,bays.exit[0]],[bays.exit[1],bays.entry[0]],[bays.entry[1],1e3]]
 const cut=(poly,edge,side)=>{const out=[];poly.forEach((q,i)=>{const r=poly[(i+1)%poly.length],a=side*(q[0]-edge)>=0,b=side*(r[0]-edge)>=0;if(a)out.push(q);if(a!==b){const t=(edge-q[0])/(r[0]-q[0]);out.push(q.map((v,j)=>v+t*(r[j]-v)))}});return out}
 for(let t=0;t<I.count;t+=3){
  const v=[0,1,2].map(j=>{const i=I.getX(t+j),[a,c]=toLocal(p.getX(i),p.getZ(i));return [a,p.getY(i),c,p.getX(i),p.getZ(i),uv.getX(i),uv.getY(i)]})
  const lo=j=>Math.min(v[0][j],v[1][j],v[2][j]),hi=j=>Math.max(v[0][j],v[1][j],v[2][j])
  if(hi(0)<bays.exit[0]-.03||lo(0)>bays.entry[1]+.03||hi(2)>.03||lo(2)< -2.06||hi(0)-lo(0)<.01)continue
  const inBays=lo(0)>bays.exit[0]-.03&&hi(0)<bays.entry[1]+.03
  const step=inBays&&hi(1)<.15&&lo(1)>.1,back=inBays&&hi(2)< -1.97&&hi(0)-lo(0)>2
  const kerb=hi(1)<.16&&lo(2)>-.03
  if(!step&&!back&&!kerb)continue
  const first=I.getX(t);I.setX(t+1,first);I.setX(t+2,first);removed++
  if(!kerb)continue
  for(const [l,r]of spans){const q=cut(cut(v,l,1),r,-1);if(q.length<3)continue;const s=p.count+pos.length/3;for(const w of q){pos.push(w[3],w[1],w[4]);coord.push(w[5],w[6]);if(venue)ven.push(venue.getX(first))}for(let i=2;i<q.length;i++)extra.push(s,s+i-1,s+i)}
 }
 if(extra.length){
  const join=(a,b,Type,n)=>{const r=new Type(a.array.length+b.length);r.set(a.array);r.set(b,a.array.length);return new T.BufferAttribute(r,n,a.normalized)}
  g.setAttribute('position',join(p,pos,Float32Array,3));g.setAttribute('uv',join(uv,coord,Float32Array,2))
  if(venue)g.setAttribute('venue',join(venue,ven,venue.array.constructor,venue.itemSize))
  g.setIndex(join(I,extra,p.count+pos.length/3>65535?Uint32Array:Uint16Array,1))
 }else I.needsUpdate=true
 return removed
}

// 外観用の浅い背板・床・内開きの戸。館内ができた間だけ、二つの開口の奥にある部材を隠す。
function clearThreshold(root){
 const group=root.children.find(o=>o.name==='庇と入口　S02');if(!group)return null
 const saved=[]
 for(const m of group.children){
  if(!m.isInstancedMesh||!m.instanceMatrix?.array)continue
  const M=m.instanceMatrix.array;let hit=false
  for(let i=0;i<m.count;i++){
   const j=i*16,a=M[j+12],c=M[j+14]
   if(a<bays.exit[0]-.05||a>bays.entry[1]+.05||c>-2.08||c<-5)continue
   saved.push([M,j,M.slice(j,j+12),m.instanceMatrix]);M.fill(0,j,j+11);hit=true
  }
  if(hit)m.instanceMatrix.needsUpdate=true
 }
 return {count:saved.length,restore(){for(const [M,j,v,attr]of saved){M.set(v,j);attr.needsUpdate=true}}}
}

export function installHall({meshes,light,renderer,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-38-0')
 if(!base)throw Error('S05 の建物が見つかりません')
 openBays(base)
 const S=sheets(renderer,mobile),parts=[]
 const paper=(name,ppm,avg,clear)=>S.sheet(name,(sizes[name]||showSizes[name]),ppm,(g,w,h)=>(drawings[name]||showDrawings[name])(pen(g,w,h)),avg,clear)
 function add(name,b,mat,zone,order=0){
  const m=new T.Mesh(b.geometry(),mat);m.name='S05 '+name;m.userData={group:38,s05:zone};m.renderOrder=order;meshes.push(m);parts.push(m);return m
 }

 // ── 光 ──
 // 受付と退館側。壁上部のダウンライトと、扉から入る外光。
 const lampList=(list,rgb)=>list.map(([p,q,k=1,i=.93,o=.7])=>`lit+=${v3(rgb.map(v=>v*k))}*lamp(L,N,${v3(p)},${v3(q)},${i},${o});`).join('\n')
 const lobbyLamps=[[[44.75,2.86,-3.2],[44.7,1.55,-4.2]],[[45.65,2.86,-3.2],[45.65,1.55,-4.2]],[[46.55,2.86,-3.15],[46.6,1.6,-4.2]],[[44.85,2.86,-3.05],[W1,1.7,-3.05],.9],[[47.2,2.86,-3.05],[48.08,1.7,-3.05],.95]]
 const exitLamps=[...[-7.75,-6.35,-4.95,-3.55].map(c=>[[42.8,2.86,c],[M,1.75,c-.05],1.05]),[[42.35,2.86,-4.95],[41.44,1.7,-4.95],.75],[[42.35,2.86,-6.6],[41.44,1.7,-6.6],.75],[[41.55,2.86,-8.75],[41.95,1.6,-9.95],.9],[[41.05,2.86,-8.55],[41.05,1.7,-7.6],.7],[[42.7,2.86,-8.05],[43.05,1.6,-9.1],.85]]
 const frontLight=`
  vec3 lit=vec3(.44,.43,.425);
  float dayIn=(1.-on)*.95+.05;
  if(L.x>43.74){
   ${lampList(lobbyLamps,[1.18,1.1,.97])}
   lit+=vec3(.86,.93,1.)*dayIn*.62*glowFrom(L,N,vec3(44.85,1.5,-1.7),.42);
  }else{
   ${lampList(exitLamps,[1.14,1.1,1.03])}
   lit+=vec3(.8,.95,1.)*dayIn*.75*glowFrom(L,N,vec3(42.15,1.5,-1.7),.3);
   lit*=1.-.42*(1.-smoothstep(-9.6,-7.4,L.z))*step(L.x,41.);
  }
  lit=1.1*(1.-exp(-1.62*lit));`
 const grime='tint*=.985+.03*grain(floor(P.xz*61.)+floor(P.y*61.));'
 const frontFloor=`
  if(N.y>.9&&col.r<.1&&L.y<.1){
   vec3 r=reflect(-E,N);float k=.05+.62*pow(1.-max(0.,E.y),4.);
   float skyIn=mix(1.,.1,on);
   vec3 shine=vec3(.86,1.,1.03)*skyIn*1.5*(pane(L,r,vec3(42.15,1.5,-2.),vec2(1.05,1.45),0.)+pane(L,r,vec3(44.85,1.5,-2.),vec2(1.05,1.45),0.));
   shine+=vec3(.95,.45,.22)*.6*pane(L,r,vec3(43.7,1.8,-4.5),vec2(1.1,.9),1.)*step(L.x,43.74);
   shine+=vec3(.55,.66,.62)*.5*pane(L,r,vec3(43.7,1.5,-5.6),vec2(3.,1.2),1.)*step(L.x,43.74);
   shine+=vec3(.8,.78,.74)*.6*pane(L,r,vec3(42.4,1.5,-9.15),vec2(1.35,1.4),0.)*step(L.x,43.74);
   shine+=vec3(.86,.8,.7)*.6*pane(L,r,vec3(45.5,1.5,-4.2),vec2(1.45,1.4),0.)*step(43.74,L.x);
   tint=tint*lit+shine*k*(.92+.16*grain(floor(L.xz*90.)));
   vec2 seam=abs(fract((L.xz-vec2(.35,.1))/1.82)-.5);tint*=.9+.1*smoothstep(.496,.4995,.5-min(seam.x,seam.y)+.4985);
  }else tint*=lit;`
 const matteFront=()=>material(light,frontLight+frontFloor+grime)
 const printFront=map=>material(light,frontLight+'tint=texture2D(sheet,U).rgb*lit*.98;'+grime,{map})

 // ── 受付・退館側 ──
 const room=batch(),lattice=batch(),lampsOn=batch(),metal=batch()
 const grid=(b,a0,a1,c0,c1,k=[.11,.115,.125])=>{
  // 0.15m 角の黒い格子。各桟は高さ 42mm、上の空洞は黒い。
  const y1=CEILING+.03,y0=CEILING-.012,t=.009
  const n=Math.round((a1-a0)/.15),m=Math.round((c1-c0)/.15)
  for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;b.face(k,[[a-t,y0,c0],[a+t,y0,c0],[a+t,y0,c1],[a-t,y0,c1]]);for(const s of [-t,t])b.face(k,[[a+s,y0,c0],[a+s,y0,c1],[a+s,y1,c1],[a+s,y1,c0]])}
  for(let j=0;j<=m;j++){const c=c0+(c1-c0)*j/m;b.face(k,[[a0,y0,c-t],[a1,y0,c-t],[a1,y0,c+t],[a0,y0,c+t]]);for(const s of [-t,t])b.face(k,[[a0,y0,c+s],[a1,y0,c+s],[a1,y1,c+s],[a0,y1,c+s]])}
  b.slab([.012,.012,.014],a0-.1,a1+.1,c0-.1,c1+.1,VOID)
 }
 const upper=(b,p,q)=>b.wall([.02,.02,.023],p,q,H,VOID)
 const both=(b,k,p,q,y0=F,y1=H)=>{b.wall(k,p,q,y0,y1);upper(b,p,q)}
 const down=(a,c,bright=[2.6,2.45,2.15])=>{lampsOn.turn(bright,[a,CEILING-.02,c],[a,CEILING-.012,c],[[0,.046],[1,.046]],14);metal.turn([.8,.8,.8],[a,CEILING-.018,c],[a,CEILING+.05,c],[[0,.06],[1,.06]],14,false)}
 const spot=(b,a,c,p,rail=CEILING-.03)=>{ // レールに下がる黒い筒形の器具
  const d=[p[0]-a,p[1]-(rail-.14),p[2]-c],l=Math.hypot(...d),q=[a+d[0]/l*.17,rail-.14+d[1]/l*.17,c+d[2]/l*.17]
  b.pipe([.05,.05,.055],[a,rail,c],[a,rail-.13,c],.011,6);b.turn([.06,.06,.066],[a-d[0]/l*.04,rail-.14-d[1]/l*.04,c-d[2]/l*.04],q,[[0,.036],[1,.038]],12)
  lampsOn.turn([2.7,2.5,2.1],q,q.map((v,i)=>v+d[i]/l*.003),[[0,.03],[1,.03]],12)
 }
 // 床。扉の外は会場の舗装に揃えた灰色、内側は黒い塩ビ。
 for(const [l,r]of [bays.exit,bays.entry]){
  room.slab([.43,.435,.44],l,r,-2.12,.02,.008)
  for(const a of [l,r])room.wall([.17,.18,.2],[a,-2.02],[a,.02],-.02,.14)
  // 敷居の内側の点状ブロック
  room.slab([.77,.75,.67],l+.12,r-.12,-2.42,-2.12,F+.004)
  for(let i=0;i<Math.floor((r-l-.24)/.06);i++)for(let j=0;j<5;j++){const a=l+.15+i*.06,c=-2.39+j*.06;room.box([.85,.83,.75],a,F+.007,c,.024,.008,.024,.78)}
  room.wall([.075,.11,.105],[l,-2.13],[r,-2.13],H-.02,3.24)
  room.slab([.12,.13,.14],l,r,-2.13,-2.02,3.2)
  // 外へ開いた二枚の戸。竣工写真の位置で、開口を塞がない。
  for(const [a,s]of [[l+.06,1],[r-.06,-1]]){
   metal.box([.6,.62,.64],a,1.56,-1.42,.05,3.06,1.12);metal.box([.34,.36,.38],a+s*.027,.13,-1.42,.004,.2,1.1)
   metal.pipe([.72,.73,.74],[a+s*.07,.75,-1.0],[a+s*.07,1.65,-1.0],.014);for(const y of [.85,1.55])metal.pipe([.72,.73,.74],[a,y,-1.0],[a+s*.07,y,-1.0],.01,6)
   for(const y of [.35,1.55,2.75])metal.box([.4,.41,.43],a-s*.028,y,-1.96,.02,.13,.05)
  }
 }
 room.slab(black,W1,48.08,-4.36,-2.12,F);room.slab(black,40.19,M,-4.2,-2.12,F);room.slab(black,41.44,M,-10.6,-4.2,F);room.slab(black,39.4,41.44,-10.6,-7.6,F)
 // 受付
 const [s0,s1]=sponsorWall
 const wallprint=(name,ppm,p,q,avg)=>{const b=batch(),[,h]=sizes[name];b.wall([1,1,1],p,q,F,F+Math.min(h,H-F));add('壁面 '+name,b,printFront(paper(name,ppm,avg)),'front');upper(room,p,q)}
 wallprint('welcome',400,[W1,-2.12],[W1,-4.2],[214,176,110]);wallprint('map',520,[W1,-4.2],[W1+2.95,-4.2],[205,190,176]);wallprint('arrow',380,[48.08,-4.2],[48.08,-2.12],[226,222,216])
 both(room,white,[48.08,-2.12],[46.12,-2.12]);both(room,white,[43.59,-2.12],[W1,-2.12]);both(room,[.62,.72,.72],[M,-2.12],[43.33,-2.12])
 room.wall([.12,.125,.135],[43.41,-2.02],[43.59,-2.02],0,3.24)
 room.wall(white,[W1+2.95,-4.2],[48.08,-4.2],2.15,H);upper(room,[W1+2.95,-4.2],[48.08,-4.2]);room.slab([.1,.1,.11],W1+2.95,48.08,-4.36,-4.2,2.15);room.wall([.1,.1,.11],[W1+2.95,-4.2],[W1+2.95,-4.36],F,2.15)
 // 暗幕の襞。通り道を空けて左右へ寄せる。
 const curtain=(b,p,q,y0,y1,n,depth=.045)=>{const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),o=[-d[1]/l*depth,d[0]/l*depth],at=i=>{const s=i%2?1:-1;return [p[0]+d[0]*i/n+o[0]*s,p[1]+d[1]*i/n+o[1]*s]};for(let i=0;i<n;i++)b.wall(i%2?[.095,.095,.105]:[.05,.05,.056],at(i),at(i+1),y0,y1)}
 curtain(room,[47.82,-4.29],[48.06,-4.29],F+.02,2.14,12);curtain(room,[46.75,-4.31],[46.92,-4.31],F+.02,2.14,8)
 grid(lattice,W1,48.08,-4.2,-2.12);grid(lattice,41.44,M,-10.5,-2.12);grid(lattice,40.19,41.44,-4.2,-2.12);grid(lattice,39.4,41.44,-10.5,-7.6)
 for(const [p]of [...lobbyLamps,...exitLamps])down(p[0],p[2])
 // 退館側
 wallprint('sponsor',480,s0,s1,[222,219,220]);wallprint('wishes',360,[M,-8.6],[M,-2.12],[178,150,130]);wallprint('shukran',430,[41.44,-4.2],[41.44,-7.6],[160,168,150]);wallprint('corner',400,[41.44,-7.6],[39.94,-7.6],[176,104,62])
 both(room,[.84,.82,.82],s1,[M,-8.6]);both(room,soot,[39.4,-9.75],s0);both(room,black,[39.94,-7.6],[36.55,-7.6])
 // 投票画面の白い箱
 const box=(b,k,p,q,c,h)=>b.box(k,...p,...q,c,h)
 {const c=-4.2-2.9,y=1.4,a=41.44;for(const [w,h,dc,dy]of [[.06,.98,-.28,0],[.06,.98,.28,0]])room.box([.93,.92,.9],a+.055,y+dy,c+dc,.11,h,w);for(const dy of [-.46,.46])room.box([.93,.92,.9],a+.055,y+dy,c,.11,.06,.5);room.box([.02,.02,.022],a+.03,y,c,.05,.88,.52)
  const b=batch();b.wall([1,1,1],[a+.057,c+.25],[a+.057,c-.25],y-.43,y+.43);add('投票画面',b,material(light,'tint=texture2D(sheet,U).rgb*1.04;',{map:paper('vote',820,[214,120,116])}),'front')}
 // メッセージ壁の折れた白い棚。左は中段、中央が低く、出口側が高い。
 const shelf=[[0,.9],[1.72,.9],[2.02,.72],[3.62,.72],[3.95,.98],[6.4,.98]],W0=-8.55
 for(let i=1;i<shelf.length;i++){const [u,y]=shelf[i-1],[v,z]=shelf[i],a=43.25,t=.2,k=[.86,.87,.86],p=W0+u,q=W0+v
  if(i!==3)room.face(k,[[a,y,p],[M,y,p],[M,z,q],[a,z,q]]);room.face(k.map(v=>v*.97),[[a,y-t,p],[a,z-t,q],[a,z,q],[a,y,p]]);room.face(k.map(v=>v*.6),[[a,y-t,p],[M,y-t,p],[M,z-t,q],[a,z-t,q]])
  if(i%2===1)for(let s=1;s<(v-u)/.8;s++)room.box([.6,.61,.6],a-.001,y-t/2,p+s*.8,.003,t*.98,.004)}
 room.face([.86,.87,.86],[[43.25,.7,W0],[M,.7,W0],[M,.9,W0],[43.25,.9,W0]]);room.face([.86,.87,.86],[[43.25,.78,W0+6.4],[M,.78,W0+6.4],[M,.98,W0+6.4],[43.25,.98,W0+6.4]])
 const tones=[[.87,.68,.16],[.87,.5,.16],[.52,.74,.68],[.16,.45,.38]]
 {// 低い段の札入れ。四色の札と筆記具の窪み。
  const k=[.86,.87,.86],y=.72,c0=W0+2.02,c1=W0+3.62,u=[.16,.5,.84,1.18]
  const top=(a0,a1,p,q)=>room.slab(k,a0,a1,p,q,y);top(43.25,43.3,c0,c1);top(43.48,43.52,c0,c1);top(43.6,M,c0,c1);let last=c0
  for(const s of [...u,null]){const p=s===null?c1:c0+s;top(43.3,43.48,last,p);top(43.52,43.6,last,p);if(s===null)break;last=p+.25
   for(const [a0,a1,d]of [[43.3,43.48,.055],[43.52,43.6,.03]]){room.slab([.3,.31,.31],a0,a1,p,last,y-d);room.wall([.55,.56,.55],[a0,p],[a0,last],y-d,y);room.wall([.5,.51,.5],[a1,p],[a1,last],y-d,y);room.wall([.5,.51,.5],[a0,p],[a1,p],y-d,y);room.wall([.55,.56,.55],[a0,last],[a1,last],y-d,y)}
   const color=tones[u.indexOf(s)];for(let j=0;j<4;j++){const m=p+.125+.006*(j%2),r=.105,v=[[0,1],[.62,.46],[.62,-.46],[0,-1],[-.62,-.46],[-.62,.46]].map(([a,b])=>[43.39+a*r*.82,y-.046+j*.008,m+b*r]);room.face(color.map(t=>t*(.86+.05*j)),v)}
   for(let j=0;j<2;j++)metal.pipe([.09,.09,.11],[43.545+j*.022,y-.018,p+.05],[43.55+j*.022,y-.006,p+.19],.006,6)}}
 for(const [i,[u,y,t]]of cards.entries()){ // 鉤に掛かった六角の札の束
  const c=-8.6+u,r=.107,n=2+i%3,v=(a,d,q)=>[[0,1],[.6,.46],[.6,-.46],[0,-1],[-.6,-.46],[-.6,.46]].map(([b,h])=>[a,y+h*r,c+b*r+d+q*h*r])
  for(let j=0;j<n;j++){const a=M-.02-.012*j,q=.05*Math.sin(i*2.1+j),d=.006*Math.cos(i+j*2),k=tones[j===n-1?t:(t+j*3+i)%4],f=v(a,d,q),b=v(a+.004,d,q);room.face(k,f);for(let e=0;e<6;e++)room.face(k.map(t=>t*.8),[f[e],f[(e+1)%6],b[(e+1)%6],b[e]])}
  metal.tube([.86,.86,.85],[[M,y+.072,c],[M-.03-.012*n,y+.072,c],[M-.055-.012*n,y+.105,c+.012]],.0035,5)}
 {// スタンプの台と案内
  const c=W0+5.45,y=.98;for(const d of [0,.13]){room.turn([.72,.07,.06],[43.42,y+.012,c+d],[43.42,y+.12,c+d],[[0,.034],[.35,.03],[.5,.016],[.75,.024],[1,.012]],12)};room.box([.05,.05,.055],43.44,y+.006,c+.06,.2,.012,.32);room.box([.13,.42,.75],43.46,y+.012,c+.48,.26,.02,.36)
  room.box([.93,.92,.9],43.66,y+.16,c-.02,.008,.3,.2);room.box([.72,.12,.14],43.655,y+.27,c-.02,.004,.06,.16);room.box([.15,.42,.36],43.675,y+.11,c+.42,.006,.2,.13)}
 room.box([.9,.9,.88],43.66,.36,W0+4.55,.012,.12,.075);room.box([.93,.93,.92],43.55,F+.05,W0+5.1,.1,.09,.3)
 // 偏光フィルムの面。見る向きで青緑から青、黄へ移り、開いた扉が映る。
 {const b=batch();b.wall([1,1,1],[40.19,-4.2],[41.44,-4.2],F,H);b.wall([.3,.3,.3],[40.19,-2.12],[40.19,-4.2],F,H);upper(room,[40.19,-4.2],[41.44,-4.2]);upper(room,[40.19,-2.12],[40.19,-4.2]);both(room,[.2,.24,.25],[40.9,-2.12],[40.19,-2.12])
  add('偏光フィルムの面',b,material(light,`
   vec3 r=reflect(-E,N);float facing=max(0.,dot(N,E));
   float slant=1.-facing+.19*(L.x-40.8)+.05*sin(L.y*2.1);
   vec3 film=mix(vec3(.13,.66,.68),vec3(.1,.32,.83),smoothstep(.02,.34,slant));
   film=mix(film,vec3(.83,.75,.12),(1.-smoothstep(.0,.12,slant))*.34*on+smoothstep(.42,.78,slant));
   float open=pane(L,r,vec3(42.15,1.52,-2.),vec2(1.02,1.42),0.)+pane(L,r,vec3(44.85,1.5,-2.),vec2(1.,1.42),0.);
   vec3 beyond=mix(vec3(1.02,.79,.76),vec3(.1,.15,.36),on);
   float low=(1.-smoothstep(0.,1.2,L.y));
   vec3 image=film*(mix(.92,.6,on)+.16*low);
   if(r.y>0.){vec3 q=L+r*((2.9-L.y)/max(r.y,.001));vec2 g=abs(fract(q.xz/.15)-.5);image+=film*.1*smoothstep(.42,.5,max(g.x,g.y))*step(q.z,-2.1);}
   image=mix(image,mix(film,beyond,.7),min(1.,open));
   vec2 joint=abs(vec2(1.,fract((L.y-.3)/.94)-.5));image*=.72+.28*smoothstep(.0,.004,abs(joint.y-.0));
   if(col.r>.9){vec4 ink=texture2D(sheet,U);image=mix(image,ink.rgb,ink.a);}
   tint=image*mix(1.,.72,on);`,{map:paper('film',460,[70,180,190],true)}),'front')}
 // 盛り上げ文字。薄い層を重ねて厚みと側面の影を作る。
 const relief=(name,region,ppm,p,q)=>{
  const [x0,x1,y0,y1]=region,[w]=sizes[name],b=batch(),map=S.sheet(name+' 盛り上げ文字',[x1-x0,y1-y0],ppm,(g,W,h)=>{const o=pen(g,W,h);g.translate(-x0,0);raised[name]({...o,text:(s,x,y,...r)=>o.text(s,x,y-y0,...r)})},[255,255,255],true)
  const at=(x,k)=>{const t=x/w,d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d);return [p[0]+d[0]*t-d[1]/l*k,p[1]+d[1]*t+d[0]/l*k]}
  for(let i=0;i<6;i++){const k=.004+i*.005;b.wall(i===5?[1,1,1]:[.6+.03*i,.59+.03*i,.58+.03*i],at(x0,k),at(x1,k),F+y0,F+y1)}
  const m=material(light,frontLight+'if(texture2D(sheet,U).a<.5)discard;tint*=lit*1.06;',{map});add('盛り上げ文字 '+name,b,m,'front');m.userData={name}
 }
 relief('welcome',[.1,2,1.22,1.98],420,[W1,-2.12],[W1,-4.2]);relief('map',[.7,1.85,1.2,1.75],520,[W1,-4.2],[W1+2.95,-4.2])
 add('受付と退館側の壁・床・棚',room,matteFront(),'front')

 // ── 展示室 ──
 const dark=batch(),lines=batch(),items=batch()
 const RW=43.87,at=(s,y,o)=>[44.12+o,y,screenC-s] // RW はケースの背後にある部屋の壁
 const N={A:[-.42,2.46,.24],B:[.4,2.46,.24],C:[-.6,F,.42],D:[.62,F,.42],E:[-1.45,1.78,.68],Fv:[-.8,1.92,.42],G:[-1.46,.15,.7],Hv:[-.72,.45,.46],I:[-1.32,2.12,.7],J:[-1.76,2.5,.74],K:[1.12,1.82,.56],Lv:[.97,1.31,.5],M:[2.32,1.31,.84],Nv:[2.32,.12,.86],P:[.95,.45,.5],Q:[1.1,2.46,.52],R:[2.45,2.62,.86],
  t0:[-2.72,2.56,.62],s1:[-2.86,2.16,.66],s2:[-3.78,2.24,.42],s3:[-3.78,.3,.42],s4:[-2.86,.3,.66],t1:[-4.22,2.6,.12],b1:[-4.22,F,.12],b2:[-3.3,F,.52],b3:[-1.95,F,.74],b4:[-1.02,F,.6],c1:[1.4,F,.62],c2:[2.1,F,.86],u:[3.02,2.5,.5],v:[3.36,F,.3],w:[3.48,2.5,.06],m1:[-2.3,1.5,.86]}
 const V=k=>at(...N[k]),facets=['A C Hv Fv','A Fv E I','A I J','J I E t0','t0 E m1','m1 E G','t0 m1 s1','m1 s4 s1','m1 G b3','m1 b3 s4','t0 s1 s2 t1','t1 s2 s3','t1 s3 b1','b1 s3 b2','b2 s3 s4','b2 s4 b3','G b4 b3','G Hv b4','Hv C b4','B K Lv P D','B Q K','Q R K','K R M Lv','P Nv c2 c1','P c1 D','R u M','u v Nv M','Nv v c2','u w v']
 facets.forEach((f,i)=>dark.face(soot.map(v=>v*(.8+.1*(i%4))),f.split(' ').map(V)))
 const edges='A C,B D,A I,A Fv,A E,I J,I E,E G,G Hv,Fv Hv,E Fv,J t0,I t0,E t0,E m1,m1 G,m1 b3,t0 s1,s1 s2,s2 s3,s3 s4,s4 s1,t0 t1,t1 s2,s3 b2,s4 b3,G b4,G b3,Hv C,B K,B Q,Q K,Q R,K R,K Lv,K M,Lv M,Lv P,M Nv,P Nv,P D,P c1,Nv c2,R M,R u,u v,u M,Nv v'
 for(const e of edges.split(',')){const [p,q]=e.split(' ').map(V);lines.pipe([1,1,1],[p[0]+.006,...p.slice(1)],[q[0]+.006,...q.slice(1)],.0068,5)}
 add('展示壁の光の線',lines,material(light,`
  float s=(${(screenC).toFixed(2)}-L.z);float top=smoothstep(.7,2.3,L.y);
  vec3 left=mix(vec3(.62,1.,.66),vec3(.3,.78,.98),top),right=mix(vec3(.42,.95,.9),vec3(1.,.55,.62),top);
  tint=mix(left,right,smoothstep(-.5,.9,s));tint=mix(tint,vec3(1.),.16)*1.12;`),'inner')
 // 画面。上すぼまりの面は行ごとに分け、文字の線が斜めに折れないようにする。
 {const b=batch(),q=(t,s)=>{const y=.24+2.18*t,l=-.55+.17*t,r=.57-.2*t;return at(s?r:l,y,.42-.18*(y-F)/2.44+.014)};for(let i=0;i<16;i++)b.face([1,1,1],[q(i/16,0),q(i/16,1),q((i+1)/16,1),q((i+1)/16,0)],[[0,i/16],[1,i/16],[1,(i+1)/16],[0,(i+1)/16]])
  add('展示室の画面',b,material(light,'tint=pow(texture2D(sheet,U).rgb,vec3(1.08))*1.24;',{map:paper('screen',480,[220,196,130])}),'inner')
  dark.face(black,[V('A'),V('B'),V('D'),V('C')])}
 // 三つの展示ケース。開口から奥へ箱を引き、内側を濃灰にする。
 const niche=(names,depth,shrink=.97)=>{const p=names.map(V),m=[0,1,2].map(i=>p.reduce((a,b)=>a+b[i],0)/4),b=p.map(([a,y,c])=>[a-depth,m[1]+(y-m[1])*shrink,m[2]+(c-m[2])*shrink]);for(let i=0;i<4;i++)items.face([.15,.165,.19],[p[i],p[(i+1)%4],b[(i+1)%4],b[i]]);items.face([.17,.19,.22],b);return b}
 niche(['s2','s1','s4','s3'],.62);niche(['E','Fv','Hv','G'],.6);niche(['Lv','M','Nv','P'],.66)
 const label=batch(),labelMap=paper('labels',1500,[90,90,92]),[LW,LH]=showSizes.labels
 const card=(cell,p,q,y0,y1,lean=0)=>{const [x,y,w,h]=labelCells[cell];label.face([1,1,1],[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0]-lean,y1,q[1]],[p[0]-lean,y1,p[1]]],[[x/LW,y/LH],[(x+w)/LW,y/LH],[(x+w)/LW,(y+h)/LH],[x/LW,(y+h)/LH]])}
 const glass=batch()
 {// 石器。四段の透明な棚に 3・4・4・4 点。
  const S0=-3.32,o=j=>.34-.095*j,Y=[.44,.74,1.02,1.25],w=[.88,.8,.66,.48],P=(s,y,d)=>at(S0+s,y,d)
  const beige=[.68,.6,.42],pale=[.7,.67,.6],brown=[.55,.36,.22],grey=[.42,.36,.31],tan=[.62,.43,.24]
  const rows=[
   [[-.26,[.33,.17,.17],beige,.24,0],[-.03,[.14,.225,.1],pale,.24,.55],[.15,[.125,.17,.095],brown,.14,.3],[.32,[.14,.15,.12],[.72,.66,.46],.3,.1]],
   [[-.3,[.09,.085,.06],grey,.2,-.4],[-.11,[.2,.18,.11],tan,.05,0,18,12],[.09,[.04,.15,.026],[.46,.29,.26],.12,.35],[.24,[.075,.155,.05],[.24,.21,.18],.08,.2]],
   [[-.23,[.075,.115,.035],pale,.3,.5],[-.08,[.062,.09,.028],pale,.26,.55],[.07,[.085,.09,.032],pale,.24,.1],[.22,[.07,.065,.04],grey,.24,.1]],
   [[-.14,[.036,.07,.014],grey,.2,.6],[0,[.04,.075,.014],pale,.2,.6],[.14,[.042,.085,.015],[.66,.36,.16],.2,.6]]]
  rows.forEach((row,j)=>{const y=Y[j],d=o(j),h=w[j]/2
   row.forEach(([s,size,k,r,tip,n,m],i)=>items.rock(k,P(s,y+.004,d-.01),[size[2],size[1],size[0]],j*7+i+1,r,tip,n,m))
   // 棚板と前の説明札
   for(const [p,q]of [[[-h,d-.09],[h,d-.09]],[[-h,d+.075],[h,d+.075]]])glass.face([.55,.62,.68],[P(p[0],y,p[1]),P(q[0],y,q[1]),P(q[0],y+.1,q[1]),P(p[0],y+.1,p[1])])
   glass.face([.55,.62,.68],[P(-h,y,d-.09),P(h,y,d-.09),P(h,y,d+.09),P(-h,y,d+.09)]);items.box([.8,.84,.88],...P(0,y-.003,d+.088),.004,.007,w[j]);items.box([.8,.84,.88],...P(0,y+.1,d-.09),.004,.004,w[j]);for(const s of [-h,h])items.box([.72,.76,.8],...P(s,y+.05,d-.09),.004,.1,.005)
   const a=P(-h+.02,0,d+.092),b=P(h-.02,0,d+.092);card('tier'+(4-j),[a[0],a[2]],[b[0],b[2]],y-.07,y-.008)})
  const a=P(-.13,0,-.045),b=P(.13,0,-.045);card('stone',[a[0],a[2]],[b[0],b[2]],1.62,1.775);items.box([.4,.4,.38],a[0]-.008,1.698,(a[2]+b[2])/2,.012,.16,.27)}
 {// イムザド。革張りの丸い胴、赤い棹と弓、黒い支え、銘板。
  const c=at(-1.08,.99,.32),r=.25,red=[.75,.09,.08],n=[.97,.05,-.2],q=c.map((v,i)=>v-n[i]*.13)
  items.turn([.34,.17,.09],c,q,[[0,r],[.25,r*.98],[.6,r*.8],[.9,r*.45],[1,.02]],26)
  const b=batch(),u=[.2,0,.98],v=[-.0515,.9987,0],P=(x,y,d=.006)=>[0,1,2].map(i=>c[i]+u[i]*-x+v[i]*y+n[i]*d),pts=[P(0,0)],uv=[[.5,.5]];for(let i=0;i<=32;i++){const t=i*Math.PI/16;pts.push(P(r*Math.cos(t),r*Math.sin(t)));uv.push([.5+.49*Math.cos(t),.5+.49*Math.sin(t)])}b.face([1,1,1],pts,uv)
  add('イムザドの胴の文様',b,material(light,`vec3 lit=vec3(.3)+vec3(1.05,.98,.86)*lamp(L,N,${v3(at(-1.0,1.84,.62))},${v3(at(-1.08,.95,.3))},.8,.0);tint=texture2D(sheet,U).rgb*lit;`,{map:paper('drum',760,[150,96,56])}),'inner')
  items.pipe(red,P(0,-.31,.02),P(0,.68,.02),.0145,10);items.ball(red,P(0,.69,.02),.016,6);for(let i=0;i<9;i++)items.pipe([.6,.05,.05],P(0,.24+i*.05,.02),P(0,.255+i*.05,.02),.0158,8);for(const y of [.27,.36,.55,-.27])items.pipe([.8,.72,.52],P(0,y,.02),P(0,y+.014,.02),.0175,10);items.pipe([.42,.3,.2],P(-.075,.5,.02),P(.08,.52,.02),.006,6)
  const bow=new T.CatmullRomCurve3([[.012,.35],[.07,.29],[.135,.19],[.15,.07],[.1,-.03],[0,-.07],[-.11,-.075],[-.205,-.06]].map(([x,y])=>new T.Vector3(...P(x,y,.05)))).getPoints(20).map(v=>v.toArray());items.tube(red,bow,.0125,8);items.ball([.85,.8,.7],bow.at(-1),.015,6);items.tube([.85,.8,.68],[bow.at(-1),P(.03,.02,.05),P(.012,.34,.05)],.002,5);items.pipe([.8,.75,.62],P(0,.5,.04),P(0,-.25,.04),.0016,4);items.pipe([.75,.62,.4],P(-.035,-.02,.03),P(.035,-.02,.03),.011,8)
  for(const s of [-1,1])items.pipe([.04,.04,.045],P(s*.05,-.16,-.04),P(s*.15,-.38,.05),.008,6);items.pipe([.04,.04,.045],P(0,.3,-.03),P(0,-.38,-.14),.009,6);items.pipe([.04,.04,.045],P(-.05,.29,-.02),P(.05,.29,-.02),.007,6)
  const f=at(-1.09,.4,.32);items.box([.23,.25,.29],f[0],.41,f[2],.42,.36,.6);const a=at(-1.0,0,.52),d=at(-.8,0,.5);card('imzad',[a[0],a[2]],[d[0],d[2]],.598,.605,.13)}
 {// 装飾品。角を落とした黒灰の台の上に、銀の台座、赤珊瑚、七宝の粒を組む。
  const P=(s,y,d)=>at(1.64+s,y,d+.26),k=[.33,.34,.37],silver=[.4,.385,.325],coral=[.72,.17,.09],blue=[.09,.13,.42],green=[.36,.55,.13],yellow=[.7,.6,.13]
  const deck=.5;items.face(k,[P(-.66,deck,.24),P(.66,deck,.28),P(.62,deck,-.3),P(-.62,deck,-.3)]);items.face([.2,.21,.25],[P(-.66,deck,.24),P(.66,deck,.28),P(.66,.14,.28),P(-.66,.44,.24)])
  // 照明は手前上から入り、台の影は奥へ落ちる
  const shade=(a,c,w)=>items.face([.13,.135,.15],[[a+w*.3,deck+.002,c-w],[a+w*.2,deck+.002,c+w*.9],[a-w*1.5,deck+.002,c+w*1.2],[a-w*1.8,deck+.002,c-w*.7]])
  const plinth=(s,d,w,h,y=deck)=>{const t=P(s,y+h,d);items.box(k,t[0],t[1]-h*.28,t[2],w,h*.56,w,.35);const n=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const u=a*w/2,v=b*w/2;return [t[0]+u*Math.cos(.35)-v*Math.sin(.35),t[1]-h*.56,t[2]+u*Math.sin(.35)+v*Math.cos(.35)]});for(let i=0;i<4;i++)items.face(k.map(v=>v*(.7+.12*i)),[n[i],n[(i+1)%4],[t[0],y,t[2]]]);shade(t[0],t[2],w*.5);return t}
  const upright=(s,d,w,h,lean=.1)=>{const q=[[-.36,0],[.36,0],[.5,.66],[0,1],[-.5,.66]],f=q.map(([a,b])=>P(s+a*w,deck+b*h,d-lean*b)),b=q.map(([a,t])=>P(s+a*w*.9,deck+t*h,d-lean*t-.05-.08*(1-t)));items.face(k.map(v=>v*1.12),f);for(let i=0;i<5;i++)items.face(k.map(v=>v*(.65+.1*i)),[f[i],f[(i+1)%5],b[(i+1)%5],b[i]]);return (a,t)=>P(s+a*w,deck+t*h,d-lean*t+.012)}
  const gem=(p,r,i)=>{items.ball(silver,p,r,5);items.ball([coral,green,blue,yellow,green][i%5],[p[0]+r*.62,p[1]+r*.3,p[2]],r*.52,5)}
  const cuff=(p,r,h,gap=0,tilt=0)=>{for(let i=0;i<20;i++){const t=gap+i*(Math.PI*2-2*gap)/20,u=gap+(i+1)*(Math.PI*2-2*gap)/20,Q=(q,y)=>[p[0]+r*Math.sin(q),p[1]+y+tilt*Math.cos(q),p[2]+r*Math.cos(q)];items.face(silver,[Q(t,0),Q(u,0),Q(u,h),Q(t,h)]);for(const y of [0,h])items.pipe([.5,.48,.41],Q(t,y),Q(u,y),.0035,5);for(const y of [.3,.72])if((i+(y>.5))%2)gem(Q(t,h*y),.0085,i+(y>.5?2:0))}}
  cuff((t=>[t[0],t[1]+.003,t[2]])(plinth(-.43,.07,.235,.22)),.086,.085)
  const neck=upright(-.12,-.1,.3,.58,.16),chain=[];for(let i=0;i<=16;i++){const t=i/16*2-1;chain.push(neck(t*.52,.62-.56*(1-t*t)))}items.tube(silver,chain,.0085,5);for(let i=2;i<15;i++){const p=chain[i],big=Math.abs(i-8)<4;gem(p,big?.021:.014,i);if(i%2===0){const q=[p[0]+.004,p[1]-.035,p[2]];items.pipe(silver,p,q,.0018,4);items.ball(i%4?green:coral,q,.009,4)}}gem(neck(0,-.04),.028,1);gem([neck(0,-.04)[0],neck(0,-.04)[1]-.045,neck(0,-.04)[2]],.011,0)
  const brooch=plinth(-.1,.18,.12,.13);gem([brooch[0]+.015,brooch[1]+.012,brooch[2]],.024,2)
  const ear=plinth(.15,.09,.175,.19);for(const s of [-1,1]){gem([ear[0]+.02,ear[1]+.012,ear[2]+s*.045],.016,s+3);items.ball(coral,[ear[0]+.06,ear[1]+.007,ear[2]+s*.035],.009,5)}gem([ear[0]-.03,ear[1]+.014,ear[2]],.014,1)
  const high=plinth(.33,-.13,.25,.38);cuff([high[0],high[1]+.003,high[2]],.07,.048,.5,.004);for(let i=0;i<3;i++)for(let j=0;j<4;j++)gem([high[0]+.118,high[1]-.03-j*.024,high[2]+(i-1)*.022],.0075,i+j)
  const side=upright(.5,.07,.21,.33,.1);for(let i=0;i<=8;i++){const t=i/4-1,p=side(t*.62,.42-.26*(1-t*t));gem(p,i%2?.014:.021,i)}for(let i=0;i<=8;i++){const t=i/4-1,u=(i+1)/4-1;if(i<8)items.pipe(silver,side(t*.62,.42-.26*(1-t*t)),side(u*.62,.42-.26*(1-u*u)),.006,5)}
  const a=P(.22,0,-.185),b=P(.48,0,-.105);card('jewel',[a[0],a[2]],[b[0],b[2]],1.0,1.155);items.box([.4,.4,.38],a[0]-.008,1.078,(a[2]+b[2])/2,.012,.16,.27)}
 const caseLight=[[at(-3.32,2.14,.6),at(-3.32,1.0,.1),1.5],[at(-1.02,1.84,.52),at(-1.1,.9,.2),1.1],[at(1.62,1.3,.7),at(1.66,.6,.2),1.3]].map(([p,q,k])=>`lit+=vec3(2.05,2.06,2.0)*${k.toFixed(2)}*lamp(L,N,${v3(p)},${v3(q)},.82,.02);`).join('')
 add('三つのケースの展示品',items,material(light,`vec3 lit=vec3(.17,.18,.2);${caseLight}lit=1.25*(1.-exp(-.95*lit));if(col.r-col.b>.05&&col.r<.8)tint*=.8+.2*speck(P*420.)+.16*speck(P*150.);tint*=lit;tint+=vec3(.35,.34,.3)*pow(max(0.,dot(N,normalize(E+vec3(0.,.9,.1)))),38.)*step(.5,col.r)*lit*.5;`),'inner')
 add('ケースの銘板',label,material(light,`vec3 lit=vec3(.12);${caseLight}lit=1.2*(1.-exp(-1.1*lit));tint=texture2D(sheet,U).rgb*max(lit,vec3(.55));`,{map:labelMap}),'inner')
 // 部屋の壁・床・天井
 const T0=theatre
 dark.wall(black,[46.73,-4.36],[RW,-4.36],F,H);upper(dark,[46.73,-4.36],[RW,-4.36]);dark.wall(black,[RW,-4.36],[RW,-12.2],F,H);upper(dark,[RW,-4.36],[RW,-12.2])
 {const b=batch();b.wall([1,1,1],[48.08,-12.2],[48.08,-4.22],F,H);upper(dark,[48.08,-12.2],[48.08,-4.22]);
  add('展示室の右壁',b,material(light,`vec3 lit=vec3(.42)+vec3(1.5,1.45,1.4)*lamp(L,N,vec3(46.9,2.86,-9.2),vec3(48.08,1.6,-9.4),.9,.6);tint=texture2D(sheet,U).rgb*lit;tint+=vec3(.05,.04,.02)*pane(L,reflect(-E,N),vec3(44.45,1.3,${screenC.toFixed(2)}),vec2(.6,1.2),1.);`,{map:paper('dark',210,[14,14,16])}),'inner')}
 dark.wall(soot,[RW,-12.2],[46.55,-12.2],F,H);dark.wall(soot,[47.75,-12.2],[48.08,-12.2],F,H);dark.wall(soot,[46.55,-12.2],[47.75,-12.2],2.12,H);upper(dark,[RW,-12.2],[48.08,-12.2])
 for(const a of [46.55,47.75])dark.wall(black,[a,-12.2],[a,-12.35],F,2.12);dark.slab(black,46.55,47.75,-12.35,-12.2,2.12);dark.slab(black,46.55,47.75,-12.35,-12.2,F)
 curtain(dark,[46.57,-12.28],[46.72,-12.28],F+.02,2.11,6);curtain(dark,[47.6,-12.28],[47.73,-12.28],F+.02,2.11,6)
 dark.slab(black,RW,48.08,-12.2,-4.36,F)
 const innerGrid=batch();grid(innerGrid,RW,48.08,-12.2,-4.36)
 const signMap=paper('signs',700,[60,80,70]),signs=batch(),[GW,GH]=showSizes.signs,sign=(b,x0,x1,p,q,y0,y1)=>b.wall([1,1,1],p,q,y0,y1,[x0/GW,.01/GH,x1/GW,.26/GH])
 sign(signs,.3,.54,[48.068,-11.42],[48.068,-11.18],1.38,1.63)
 for(const c of [-5.6,-7.5,-9.4,-11.2])down(47.35,c,[1.8,1.7,1.5])
 metal.box([.045,.045,.05],46.55,CEILING-.03,-8.3,.035,.03,7);for(const [c,t]of [[-5.3,-5.6],[-7.4,-7.4],[-9.9,-10]])spot(metal,46.55,c,at(screenC-t,1.4,.5))
 add('展示室の壁・床・多面の展示壁',dark,material(light,`
  vec3 lit=vec3(.27,.28,.31)+vec3(.62,.58,.5)*(lamp(L,N,vec3(47.35,2.88,-5.6),vec3(47.35,0.,-5.6),.95,.72)+lamp(L,N,vec3(47.35,2.88,-7.5),vec3(47.35,0.,-7.5),.95,.72)+lamp(L,N,vec3(47.35,2.88,-9.4),vec3(47.35,0.,-9.4),.95,.72)+lamp(L,N,vec3(47.35,2.88,-11.2),vec3(47.35,0.,-11.2),.95,.72));
  lit+=vec3(.95,.8,.56)*.55*glowFrom(L,N,vec3(44.75,1.35,${screenC.toFixed(2)}),.7);
  lit+=vec3(1.5,1.1,.78)*.8*lamp(L,N,vec3(46.55,2.75,-6.1),vec3(44.9,1.35,-6.6),.95,.82);
  tint*=lit;
  if(N.y>.9){vec3 r=reflect(-E,N);float k=.06+.6*pow(1.-max(0.,E.y),4.);
   vec3 image=mix(vec3(.3,.85,.45),vec3(1.05,.72,.3),smoothstep(.3,1.9,L.y+r.y*1.5));
   tint+=image*k*1.5*pane(L,r,vec3(44.5,1.3,${screenC.toFixed(2)}),vec2(.5,1.15),1.);
   tint+=vec3(.5,.5,.52)*k*.35*(pane(L,r,vec3(44.5,1.3,-5.3),vec2(.45,.9),1.)+pane(L,r,vec3(44.5,.8,-10.25),vec2(.65,.4),1.));}
 `),'inner')

 // ── 映像室 ──
 const show=batch(),showMap=paper('show',200,[214,198,180]),total=showSizes.show[0],top=3.17,mirror=top
 {const c=T0.chamfer,l=T0.left,r=T0.right,pts=[[l,T0.back],[l,T0.front+c[1]],[l+c[0],T0.front],[r-c[0],T0.front],[r,T0.front+c[1]],[r,T0.back]];let u=0
  for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],len=strip[i-1]
   const piece=(a,b,y0,y1)=>{const m=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],s=[(u+a*len)/total,y0/top,(u+b*len)/total,y1/top]
    show.wall([1,1,1],m(a),m(b),y0,y1,s);show.wall([.84,.84,.84],m(a),m(b),2*mirror-y0,2*mirror-y1,s)} // 天井の鏡面に映る像
   if(i===1){const t0=(T0.back-T0.exit[1])/len,t1=(T0.back-T0.exit[0])/len;piece(0,t0,F,top);piece(t1,1,F,top);piece(t0,t1,2.15,top)}else piece(0,1,F,top)
   u+=len}}
 add('映像室の投影面と天井の鏡像',show,material(light,`
  vec3 image=texture2D(sheet,U).rgb;float fold=.9+.1*abs(N.z);
  image=pow(image,vec3(1.22));
  tint=image*col.r*fold*(.9+.06*(1.-smoothstep(-18.,-13.,L.z)));`,{map:showMap}),'inner')
 const cine=batch(),k0=[.035,.034,.038]
 cine.slab(black,T0.left,T0.right,T0.front,T0.back,F);cine.wall([.1,.095,.1],[T0.right,T0.back],[47.75,T0.back],F,top);cine.wall([.1,.095,.1],[46.55,T0.back],[T0.left,T0.back],F,top);cine.wall([.1,.095,.1],[47.75,T0.back],[46.55,T0.back],2.12,top)
 for(const c of T0.exit)cine.wall(k0,[T0.left,c],[42.28,c],F,2.15);cine.slab(k0,42.28,T0.left,T0.exit[0],T0.exit[1],2.15);cine.slab(black,42.3,T0.left,T0.exit[0],T0.exit[1],F)
 // 黒い梁。周囲を回る枠と奥行き方向の四本、中ほどの横材。
 const beam=(a,c,w,d,y=3.13,h=.08)=>cine.box(k0,a,y,c,w,h,d)
 const mid=(T0.front+T0.back)/2,depth=T0.back-T0.front;beam(45.24,T0.back-.08,5.68,.16);beam(45.24,T0.front+.08,4.6,.16,3.1,.13);beam(T0.left+.07,mid,.14,depth);beam(T0.right-.07,mid,.14,depth)
 for(const a of [43.55,44.72,45.76,46.93])beam(a,mid,.13,depth);beam(45.24,-16.8,5.6,.08)
 for(const s of [-1,1]){const x=45.24+s*2.55;cine.wall(k0,[x-s*.35,T0.front+.16],[x+s*.15,T0.front+.62],3.04,top)}
 // 四台の投影機と前列の補助、側方の丸い音響器具
 for(const a of [44.76,45.72])for(const c of [-15.05,-16.2]){cine.box([.05,.05,.056],a,2.83,c,.4,.16,.5);cine.box([.07,.07,.078],a,2.925,c,.28,.03,.34);cine.pipe([.05,.05,.055],[a,3.1,c],[a,2.9,c],.03,8);cine.pipe([.08,.08,.088],[a+.09,2.83,c-.25],[a+.09,2.83,c-.35],.058,14);for(let i=0;i<5;i++)cine.box([.1,.1,.11],a-.1+i*.03,2.83,c+.252,.012,.1,.004)}
 for(const [a,s]of [[T0.left+.24,1],[T0.right-.24,-1]])for(const c of [-14.9,-17.1]){cine.turn([.06,.06,.066],[a,2.78,c],[a+s*.16,2.7,c],[[0,.1],[.7,.125],[1,.12]],18);cine.pipe(k0,[a,2.95,c],[a,2.8,c],.016,6)}
 for(const [a,c]of stools){cine.turn([.052,.05,.055],[a,F,c],[a,.47,c],[[0,.195],[.9,.205],[.97,.198],[1,.18]],26)}
 // 正面の二段の低い台。両端は側壁の折れに沿う。
 const stage=(d,y0,y1,k)=>{const p=[[T0.left+.02,T0.front+.5+d*.8],[T0.left+.9,T0.front+d],[T0.right-.9,T0.front+d],[T0.right-.02,T0.front+.5+d*.8]];const back=[[T0.left+.02,T0.front+.5],[43.02,T0.front+.01],[47.46,T0.front+.01],[T0.right-.02,T0.front+.5]];for(let i=1;i<4;i++){cine.wall(k,p[i-1],p[i],y0,y1);cine.face(k.map(v=>v*1.05),[[p[i-1][0],y1,p[i-1][1]],[p[i][0],y1,p[i][1]],[back[i][0],y1,back[i][1]],[back[i-1][0],y1,back[i-1][1]]])}return p}
 stage(.78,F,.19,[.9,.66,.62]);const edge=stage(.46,.19,.37,[.95,.76,.68]);for(const [i,s]of [[1,-1],[2,1]]){const [a,c]=edge[i];cine.box([.8,.64,.36],a-s*.42,.28,c+.006,.62,.075,.008)}
 // 天井は鏡。室内の部材を上下に返して像にする。
 cine.reflect(mirror)
 add('映像室の床・梁・投影機・腰掛け',cine,material(light,`
  float image=step(3.171,L.y);if(image>.5){L.y=6.34-L.y;N.y=-N.y;E.y=-E.y;}
  vec3 lit=vec3(.24,.2,.19)+vec3(.92,.74,.68)*.95*glowFrom(L,N,vec3(45.24,1.5,-18.9),.1);
  tint*=lit*(col.r>.3?.92+.1*sin(L.x*2.):1.);
  if(N.y>.9&&L.y<.1){vec3 r=reflect(-E,N);float k=.045+.62*pow(1.-max(0.,E.y),4.);
   tint+=k*(vec3(.85,.68,.6)*pane(L,r,vec3(45.24,1.7,-19.4),vec2(2.7,1.4),0.)+vec3(.78,.66,.55)*.8*(pane(L,r,vec3(42.4,1.6,-15.6),vec2(3.,1.5),1.)+pane(L,r,vec3(48.08,1.6,-15.6),vec2(3.,1.5),1.)));}
 `),'inner')

 // ── 写真のトンネル ──
 const pass=batch(),photo=batch(),trim=batch(),[PW,PH]=showSizes.tunnel
 const frames=[{a:42.27,l:.99,r:-1.0,h:2.2,x:-.36,y:2.84},{a:41.22,l:.95,r:-.96,h:2.14,x:-.12,y:2.74},{a:40.22,l:.92,r:-.93,h:2.1,x:.16,y:2.68}],C0=-14
 frames.forEach((f,i)=>{
  const a1=i<2?frames[i+1].a+.02:39.24,s=.97,q={l:f.l*s,r:f.r*s,h:f.h-.03,x:f.x*.9,y:f.y-.05}
  const uv=(n,roof)=>[(n+.004)*wallCell[0]/PW,roof?wallCell[1]/PH+.002:.002,(n+.996)*wallCell[0]/PW,roof?.998:wallCell[1]/PH-.002]
  const quad=(p,t)=>photo.face([1,1,1],p,[[t[0],t[1]],[t[2],t[1]],[t[2],t[3]],[t[0],t[3]]])
  quad([[f.a,F,C0+f.l],[a1,F,C0+q.l],[a1,q.h,C0+q.l],[f.a,f.h,C0+f.l]],uv(i*2));quad([[a1,F,C0+q.r],[f.a,F,C0+f.r],[f.a,f.h,C0+f.r],[a1,q.h,C0+q.r]],uv(i*2+1))
  quad([[f.a,f.h,C0+f.l],[a1,q.h,C0+q.l],[a1,q.y,C0+q.x],[f.a,f.y,C0+f.x]],uv(i*2,true));quad([[a1,q.h,C0+q.r],[f.a,f.h,C0+f.r],[f.a,f.y,C0+f.x],[a1,q.y,C0+q.x]],uv(i*2+1,true))
  // 各枠の手前の角に沿う電球色の線と、枠の外側の黒い小口
  const e=[[f.a+.008,F,C0+f.l],[f.a+.008,f.h,C0+f.l],[f.a+.008,f.y,C0+f.x],[f.a+.008,f.h,C0+f.r],[f.a+.008,F,C0+f.r]];for(let j=1;j<5;j++)trim.pipe([2.5,2.15,1.35],e[j-1],e[j],.014,6)
  const o=[[1.13,F],[1.13,3.05],[f.x,3.05],[-1.13,3.05],[-1.13,F]];for(let j=1;j<5;j++)pass.face([.03,.03,.034],[[f.a,e[j-1][1],e[j-1][2]],[f.a,e[j][1],e[j][2]],[f.a,o[j][1],C0+o[j][0]],[f.a,o[j-1][1],C0+o[j-1][0]]])
 })
 add('トンネルの絵',photo,material(light,`
  vec3 lit=vec3(.24,.23,.22);
  ${[[41.75,-.05],[40.7,.05],[39.75,0]].map(([a,c],i)=>`lit+=vec3(.95,.86,.7)*(lamp(L,N,vec3(${a.toFixed(2)},2.5,-14.),vec3(${(a-.05).toFixed(2)},1.35,-13.),.93,.55)+lamp(L,N,vec3(${(a+.1).toFixed(2)},2.5,-14.),vec3(${a.toFixed(2)},1.35,-15.),.93,.55));`).join('')}
  ${frames.map(f=>`lit+=vec3(.5,.42,.25)*exp(-9.*abs(L.x-${f.a.toFixed(2)}))*step(L.x,${(f.a+.02).toFixed(2)});`).join('')}
  tint=pow(texture2D(sheet,U).rgb,vec3(1.3))*1.06*min(lit,vec3(1.25));`,{map:paper('tunnel',mobile?300:340,[130,100,80])}),'inner')
 add('トンネルの光の枠',trim,material(light,'tint=col*.62;'),'inner')
 pass.slab(black,36.55,42.3,-15.05,-13,F)
 metal.box([.04,.04,.045],40.7,2.62,-13.98,3.1,.03,.035);for(const [a,s]of [[41.8,1],[41.65,-1],[40.75,1],[40.6,-1],[39.8,1],[39.65,-1]])spot(metal,a,-13.98,[a-.05,1.35,-14+s],2.61)
 both(pass,black,[42.38,-12.99],[39.4,-12.99],F,H);both(pass,black,[42.38,-15.02],[36.55,-15.02],F,H);pass.slab([.012,.012,.014],36.4,42.45,-15.1,-12.95,3.06)
 {const b=batch();b.wall([1,1,1],[36.55,-13.02],[36.55,-14.97],F,H);upper(pass,[36.55,-12.98],[36.55,-15.03]);pass.wall(black,[36.545,-12.98],[36.545,-15.03],F,H);add('折れ壁の案内',b,material(light,'vec3 lit=vec3(.5)+vec3(1.6,1.55,1.5)*lamp(L,N,vec3(37.6,2.8,-14.1),vec3(36.55,1.75,-14.1),.95,.72);tint=texture2D(sheet,U).rgb*lit+vec3(.07)*lamp(L,N,vec3(37.6,2.8,-14.1),vec3(36.55,1.75,-14.1),.95,.72);',{map:paper('bringers',420,[14,14,15])}),'inner')}
 sign(signs,.3,.54,[36.562,-13.62],[36.562,-13.86],1.24,1.49);down(37.55,-14.1,[1.8,1.7,1.5])

 // ── イノベーションギャラリー ──
 const G=gallery,hall=batch();hall.slab(black,G.wall,G.inner,-13,-7.6,F)
 grid(innerGrid,G.wall,G.inner,-12.98,-7.6);both(hall,black,[G.wall,-7.6],[G.wall,-13])
 {const wall=(name,ppm,p,q,lamps)=>{const b=batch();b.wall([1,1,1],p,q,F,H);upper(hall,p,q);add('ギャラリーの壁 '+name,b,material(light,`vec3 lit=vec3(.78);${lamps}tint=texture2D(sheet,U).rgb*lit;tint+=vec3(.06)*(lit-.78);`,{map:paper(name,ppm,[16,18,18])}),'inner')}
  wall('innovation',430,[G.wall,-12.99],[37.95,-12.99],'lit+=vec3(1.0,.97,.93)*lamp(L,N,vec3(37.25,2.86,-11.95),vec3(37.25,1.8,-13.),.95,.72);')
  wall('continent',380,[G.inner,-13],[G.inner,-9.75],'lit+=vec3(.95,.93,.89)*(lamp(L,N,vec3(38.4,2.86,-11.6),vec3(39.4,1.95,-11.4),.95,.7)+.8*lamp(L,N,vec3(38.4,2.86,-10.3),vec3(39.4,1.7,-10.3),.95,.7));')}
 hall.wall(black,[37.95,-12.99],[39.4,-12.99],2.2,H);upper(hall,[37.95,-12.99],[39.4,-12.99]);hall.wall(black,[39.28,-12.99],[39.4,-12.99],F,2.2);for(const a of [37.95,39.28])hall.wall(black,[a,-12.99],[a,-13.04],F,2.2)
 const panelLight=`
  vec3 lit=vec3(.36,.36,.355);
  ${[-12.2,-11.3,-10.4,-9.5,-8.7].map(c=>`lit+=vec3(.86,.82,.74)*lamp(L,N,vec3(38.25,2.76,${c.toFixed(1)}),vec3(36.8,1.75,${(c-.05).toFixed(2)}),.93,.62);`).join('')}
  lit+=vec3(.86,.82,.74)*(lamp(L,N,vec3(38.3,2.76,-9.),vec3(38.3,1.7,-7.75),.93,.62)+lamp(L,N,vec3(37.45,2.76,-9.),vec3(37.45,1.7,-7.75),.93,.62));`
 // 前後に折れた解説板。濃い板は下寄り、淡い板は上寄りで前へ張り出す。
 const board=(name,left,right,out,lightTone)=>{
  const [w]=sizes[name],prof=lightTone?[[.16,.13,0],[1.97,.42,.815],[2.4,.1,1]]:[[.16,.14,0],[.66,.43,.28],[2.4,.08,1]],b=batch()
  const P=(p,y,o)=>[p[0]+out[0]*o,y,p[1]+out[1]*o]
  for(let i=1;i<3;i++){const [y,o,v]=prof[i-1],[z,q,u]=prof[i];b.face([1,1,1],[P(left,y,o),P(right,y,o),P(right,z,q),P(left,z,q)],[[0,v],[1,v],[1,u],[0,u]])
   for(const s of [left,right])hall.face([.8,.83,.8],[P(s,y,o),P(s,z,q),P(s,z,q-.075),P(s,y,o-.075)]);if(i===2)hall.face([.8,.83,.8],[P(left,z,q),P(right,z,q),P(right,z,q-.075),P(left,z,q-.075)])}
  add('解説板 '+name,b,material(light,panelLight+'tint=texture2D(sheet,U).rgb*lit*.95;',{map:paper(name,mobile?660:570,lightTone?[160,196,184]:[46,96,92])}),'inner')
  const on={ksarTitle:'screenKsar',defying:'screenForest'}[name]
  if(on){const [h0,h1]=[.93,1.85],m=(x,h)=>{const v=(h/2.24-.28)/.72,y=.66+1.74*v,o=.43-.35*v;return (d=0)=>P([left[0]+(right[0]-left[0])*x/w,left[1]+(right[1]-left[1])*x/w],y,o+d)},c=[[.15,h0-.01],[.69,h0-.01],[.69,h1+.01],[.15,h1+.01]].map(q=>m(...q)),f=batch()
   for(let i=0;i<4;i++)hall.face([.7,.68,.66],[c[i](0),c[(i+1)%4](0),c[(i+1)%4](.03),c[i](.03)]);hall.face([.02,.02,.024],c.map(q=>q(.004)));f.face([1,1,1],[[.165,h0+.005],[.675,h0+.005],[.675,h1-.005],[.165,h1-.005]].map(q=>m(...q)(.008)),[[0,0],[1,0],[1,1],[0,1]]);add('解説画面 '+on,f,material(light,'tint=texture2D(sheet,U).rgb*1.05;',{map:paper(on,620,[190,180,170])}),'inner')}
 }
 ;['ksarTitle','ksarText','village','train','track'].forEach((name,i)=>{const c=-8.34-.875*i;board(name,[G.wall,c],[G.wall,c-.84],[1,0],i%2===1)})
 board('defying',[38.72,G.end],[37.88,G.end],[0,-1],false);board('fight',[37.86,G.end],[37.02,G.end],[0,-1],true)
 // 台と下端の間接光
 hall.box([.82,.8,.77],G.wall+.3,.095,-10.52,.6,.13,4.55);hall.box([.82,.8,.77],37.87,.095,G.end-.28,1.86,.13,.56)
 const under=batch();under.box([1.9,1.2,.78],G.wall+.595,.034,-10.52,.012,.012,4.5);under.box([1.9,1.2,.78],37.87,.034,G.end-.555,1.8,.012,.012);add('台の下の光',under,material(light,'tint=col*.75;'),'inner')
 // 消火器と赤い標示、誘導灯
 hall.turn([.72,.05,.04],[36.78,F,-7.86],[36.78,.52,-7.86],[[0,.07],[.8,.07],[.92,.035],[1,.03]],16);hall.box([.05,.05,.055],36.78,.57,-7.86,.05,.07,.09);hall.box([.78,.07,.06],36.74,.98,-7.63,.17,.34,.012)
 sign(signs,.012,.278,[39.22,-7.68],[38.94,-7.68],2.28,2.53);hall.box([.7,.72,.7],39.08,2.405,-7.64,.3,.27,.06)
 metal.box([.045,.045,.05],38.25,CEILING-.03,-10.5,.035,.03,4.9);for(const c of [-12.2,-11.3,-10.4,-9.5,-8.7])spot(metal,38.25,c,[36.8,1.75,c-.05]);for(const a of [38.3,37.45])spot(metal,a,-9,[a,1.7,-7.75]);down(38.4,-11.6);down(38.4,-10.3);down(37.25,-11.95)
 add('ギャラリーの床・台・側板',hall,material(light,panelLight+`
  if(N.y>.9&&col.r<.1){vec3 r=reflect(-E,N);float k=.055+.6*pow(1.-max(0.,E.y),4.);tint=tint*lit*.7+k*(vec3(.35,.55,.5)*pane(L,r,vec3(36.9,1.4,-10.5),vec2(2.2,1.),1.)+vec3(.4,.55,.5)*pane(L,r,vec3(37.87,1.4,-7.7),vec2(.86,1.),0.));tint+=vec3(1.,.62,.4)*.42*exp(-7.5*max(0.,L.x-37.14))*smoothstep(-13.,-12.7,L.z)*(1.-smoothstep(-8.3,-8.,L.z))*step(37.12,L.x);}
  else tint*=lit;`),'inner')
 add('通路の黒い壁と床',pass,material(light,`vec3 lit=vec3(.24);lit+=vec3(1.1,.95,.7)*.5*glowFrom(L,N,vec3(41.2,1.5,-14.),.6);tint*=lit;if(N.y>.9&&L.y<.1){vec3 r=reflect(-E,N);float k=.06+.6*pow(1.-max(0.,E.y),4.);float side=.1*step(39.3,L.x);tint+=k*(vec3(.8,.55,.35)*(pane(L,r,vec3(41.7,1.2,-13.05),vec2(.5,1.),0.)+pane(L,r,vec3(40.7,1.2,-14.95),vec2(.5,1.),0.))+vec3(1.1,.95,.6)*(pane(L,r,vec3(40.22,1.3,-13.08),vec2(.02,1.2),0.)+pane(L,r,vec3(41.22,1.3,-14.96),vec2(.02,1.2),0.))+vec3(.5,.62,.8)*(pane(L,r,vec3(39.7,1.2,-13.1),vec2(.45,1.),0.)+pane(L,r,vec3(41.75,1.4,-15.),vec2(.5,1.),0.)));}`),'inner')
 add('誘導灯と丸い行灯',signs,material(light,'tint=texture2D(sheet,U).rgb*1.3;',{map:signMap}),'inner')
 add('黒い格子天井',lattice,material(light,`vec3 lit=vec3(.42);float dayIn=1.-.85*on;lit+=vec3(.75,1.,1.05)*dayIn*2.1*(glowFrom(L,N,vec3(42.15,2.,-1.8),.32)+glowFrom(L,N,vec3(44.85,2.,-1.8),.5));if(L.x<43.74)lit+=vec3(1.4,.42,.2)*.8*glowFrom(L,N,vec3(43.7,2.4,-4.4),.6);tint*=lit;`),'front')
 add('奥の黒い格子天井',innerGrid,material(light,`tint*=.55+vec3(.9,.8,.6)*.7*glowFrom(L,N,vec3(44.8,2.2,${screenC.toFixed(2)}),.5)*step(43.9,L.x)+vec3(.8,.85,.85)*.5*glowFrom(L,N,vec3(37.4,2.4,-10.4),.3)*step(L.x,40.);`),'inner')
 add('器具の発光面',lampsOn,material(light,'tint=col*.7;'),'all');add('扉・手掛け・器具',metal,material(light,frontLight+`if(L.z<-10.&&L.x<44.||L.z<-4.3&&L.x>43.74)lit=vec3(.5);if(L.z>-2.1)lit=mix(vec3(.62,.65,.68)+.32*max(0.,dot(normalize(toolNormal),sun)),vec3(.3,.29,.28),on);tint*=lit;`),'all')
 // ケース前面の薄いガラスと棚の透明板
 for(const n of [['s2','s1','s4','s3'],['E','Fv','Hv','G'],['Lv','M','Nv','P']])glass.face([.3,.34,.4],n.map(k=>{const p=V(k);return [p[0]-.012,p[1],p[2]]}))
 add('ケースのガラス',glass,material(light,`float rim=pow(1.-max(0.,dot(N,E)),4.);vec3 r=reflect(-E,N);tint=col*(.2+.8*rim)+vec3(.8,.6,.35)*.12*pane(L,r,vec3(48.,1.6,-9.4),vec2(.7,.25),1.);alpha=(col.r>.5?.17:.035)+.32*rim;`,{transparent:true}),'inner',3)

 // ── 表示範囲と後始末 ──
 let cleared,searched=0
 const warmed=new Set
 const update=camera=>{
  const p=camera.position,[a,c]=toLocal(p.x,p.z)
  if(!cleared&&searched<240){const root=base.parent;if(root){searched++;cleared=clearThreshold(root)}}
  const inHall=a>36.3&&a<48.3&&c<.2&&c>-20,near=Math.hypot(Math.max(0,36.4-a,a-48.2),Math.max(0,-20-c,c),Math.max(0,p.y-4))
  const front=near<46&&(inHall||c>-2),inner=near<17&&p.y<4.4&&(inHall||c>-2)
  // 初めて見える材質は 1 フレームに 3 種ずつ足し、まとめて準備する負荷を避ける。
  let budget=3
  for(const m of parts){
   const want=m.userData.s05==='inner'?inner:m.userData.s05==='front'?front:front||inner,key=m.material.fragmentShader
   if(want&&!warmed.has(key)){if(budget<1){m.visible=false;continue}budget--;warmed.add(key)}
   m.visible=want
  }
  // 版面は近づいてから一枚ずつ描き、初回の取得と一度の負荷を増やさない。
  if(front&&near<30)S.next()
 }
 function dispose(){cleared?.restore();cleared=null;S.dispose()}
 return {floor,update,dispose,sheets:S.list,parts}
}
