// 進歩の広場。06OC95981B/Cの柱16本と卓上面。単位m。東西の妻を結ぶのがu、北の正面がv=0。
import {workbench} from './facility-kit.js'
import {contacts} from './contacts.js'
export const southHall=['S19',-122.60597,70.08709,.28852442,20,[],[]]
export function southTables(){
 const rows=[]
 // 西の3区画は6列、北の1卓と奥の4卓の間を通す。南の第3区画は東西方向。
 for(const x of [-8.68,-6.52,-4.54,-2.56,-.65,1.33]){
   for(const z of [-6.19,-3.04,-1.18,.68,2.54])rows.push([x+10,z+10,true])
 }
 for(const [x,z] of [[-4.78,4.91],[-4.93,6.9]]){
   for(let i=-2;i<=2;i++)rows.push([10+x+1.86*i,10+z,false])
 }
 // 東の2区画は2・3・3・2卓。一番外の2卓は列の中心に戻る。
 for(const [x,z,n] of [[6.54,-7.62,2],[6.51,-5.69,3],[6.51,-3.79,3],[6.49,-1.69,2],
                        [6.49,1.64,2],[6.51,3.75,3],[6.51,5.79,3],[6.52,7.82,2]]){
   for(let i=0;i<n;i++)rows.push([10+x+(i-(n-1)/2)*1.86,10+z,false])
 }
 return rows
}

// 公式の配置図14頁。下の小さな説明は判読できる帯まで。区画は1〜6、棟の英字は付かない。
export function southSheet(){
 const c=document.createElement('canvas')
 c.width=512;c.height=1024
 const a=c.getContext('2d',{alpha:false})
 a.fillStyle='#f8f8f5';a.fillRect(0,0,512,1024)
 a.textAlign='center';a.textBaseline='middle'
 a.fillStyle='#e86428';a.beginPath();a.roundRect(9,23,254,132,66);a.fill()
 a.fillStyle='#ffffff';a.font='bold 95px Arial';a.fillText('S19',136,95)
 a.fillStyle='#282526';a.font='bold 64px "Hiragino Sans",sans-serif'
 for(const [i,t]of [...'団体休憩所'].entries())a.fillText(t,173,211+i*69)
 a.save();a.translate(83,191);a.rotate(Math.PI/2);a.font='bold 33px Arial';a.textAlign='left'
 a.fillText('Group Rest area',0,0,322);a.restore()
 a.fillStyle='#dededb';a.fillRect(5,634,261,167)
 a.fillStyle='#292728';a.font='bold 36px sans-serif';a.fillText('事前予約',137,863)
 a.fillStyle='#86827e';a.fillRect(36,911,202,5)
 for(let i=0;i<6;i++){
  a.fillStyle='#b63428';a.font='bold 118px Arial';a.fillText(String(i+1),392,83+i*169)
 }
 return c
}
// 高さ1.50〜1.80mで連続する札の面。列の手前に台座を置く。北を向く6枚と通路に向く6枚。
export const southLabels=[
 [1,14.39,2.36],[1,14.39,8.43],[2,14.39,11.69],[2,14.39,17.78],
 [3,10.12,14.9],[3,10.12,16.89],[4,11.49,2.62],[4,9.43,2.62],
 [5,7.42,2.62],[5,5.44,2.62],[6,3.49,2.62],[6,1.34,2.62]
]
export function southFittings({beam,rod,stop,print}){
 // 2本の筋交いの間を入口にする。東の柱脇に案内面。正面から見た右が西。
 beam(15.42,.025,-.36,.68,.05,.49,0x818482)
 beam(15.42,1.018,-.36,.566,1.96,.164,0xf2f1ec)
 print(15.42,1.025,-.446,.559,1.931,Math.PI,0,0,1080,1536)
 stop(15.137,-.36,15.703,-.36,.19)
 for(const [number,x,z] of southLabels){
  const across=number<=3,i=number-1
  beam(x,.024,z,.34,.048,.32,0x606362)
  rod(x,.036,z,x,1.166,z,.02,0xb2b5b4)
  beam(x,1.464,z,.597,.602,.024,0xf4f3ee,'普通',across?Math.PI/2:0)
  for(const d of [-1,1]){
   const angle=(d<0?Math.PI:0)+(across?Math.PI/2:0)
   print(x-(across?.014*d:0),1.464,z+(across?0:.014*d),.382,.286,angle,1100,253.5*i,2046,253.5*i+251)
  }
  stop(x-.17,z,x+.17,z,.32)
 }
}
// 黒い連結脚。遠景では同じ脚元・座面・天板を使用。手前で板割と脚元の折返しを追加。
export function southSeat(k,at,a,x,z,cross,detail){
 const axis=a+(cross?Math.PI/2:0)
 function bar(u,y,v,w,h,d,color){
  k.box(...at(x+(cross?-v:u),y,z+(cross?u:v)),w,h,d,axis,color)
 }
 const edge=0x343536
 for(const s of [-1,1]){
  const j=.69*s
  bar(j,.357,0,.049,.714,.052,edge)
  if(detail)bar(j,.028,0,.051,.05,1.091,edge)
  for(const l of [-1,1])bar(j,.229,l*.535,.047,.385,.048,edge)
  if(detail){
   bar(j,.677,0,.05,.055,.639,edge)
   for(const l of [-1,1])bar(j,.387,l*.535,.05,.042,.276,edge)
  }
 }
 for(let i=0;i<(detail?7:1);i++)bar(0,.727,detail?(i-3)*.097:0,1.848,.041,detail?.093:.675,i%2?0xc8996a:0xd1a273)
 for(const s of [-1,1])for(let i=0;i<(detail?3:1);i++)
  bar(0,.431,s*.535+(detail?(i-1)*.092:0),1.848,.035,detail?.088:.272,i%2?0xc19265:0xcda175)
}

// S16の三つの逆張り膜。既存205番の各220面を実寸の柱芯と膜端で確認してから置き換える。
const canopies=[[23592,-150.437,30.983,.0057],[30304,-141.169,31.092,.0594],[37667,-137.081,31.336,.0594]]
function courtyard(scene,k){
 const source=scene.children.find(o=>o.userData.group===205&&o.geometry?.attributes.position?.count===51185)
 const g=source?.geometry
 if(!g?.index||![304467,296493].includes(g.index.count))return
 const id=g.index.array,p=g.attributes.position
 // eastStage の clearOld は3基より手前の2,658面を除く。元の並びと処理後の並びに限り、下の全頂点照合を行う。
 const frames=id.length===296493?canopies.map(([f,x,z,a])=>[f-2658,x,z,a]):canopies
 for(const [f,x,z,a] of frames){
  let foot=0,peak=0,corners=0
  for(let i=f*3;i<(f+220)*3;i++){
   const n=id[i],h=p.getY(n),u=p.getX(n)-x,v=p.getZ(n)-z
   const w=Math.max(Math.abs(u*Math.cos(a)+v*Math.sin(a)),Math.abs(v*Math.cos(a)-u*Math.sin(a)))
   if(w>2.024||h<-.012||h>3.28)return
   if(h<0&&w<.083)foot++
   if(h>3.26&&w<.083)peak++
   if(w>1.98)corners++
  }
  if(!foot||!peak||!corners)return
 }
 for(const [f,x,z,a] of frames){
  const c=Math.cos(a),s=Math.sin(a)
  const at=(u,h,v)=>[x+c*u-s*v,h,z+s*u+c*v]
  const tint=0xf2ede2,steel=0x333639
  k.box(x,.018,z,.33,.036,.33,a,steel)
  k.pipe(at(0,.03,0),at(0,3.269,0),.077,steel,'普通',12)
  for(const y of [.093,2.24,3.216])k.pipe(at(0,y-.035,0),at(0,y+.035,0),.099,0x4a4c4a)
  // 下端は支柱に絞り、稜線と辺中央で張りを変える。上側は金具まで開く。
  for(let side=0;side<4;side++){
   const dx=[1,0,-1,0][side],dz=[0,1,0,-1][side]
   const face=(l,h,r)=>at(dx*l-dz*r,h,dz*l+dx*r)
   const points=[],faces=[]
   for(let j=0;j<=5;j++)for(let i=0;i<=6;i++){
    const t=j/5,r=i/3-1,d=.075+1.925*t
    const y=2.235+(.507+.034*r*r)*Math.sqrt(t)-.044*(1-Math.abs(r))*Math.sin(Math.PI*t)
    points.push(face(d,y,r*d))
    if(i&&j){const m=points.length-1;faces.push(m-8,m-1,m-7,m-7,m-1,m)}
   }
   k.surface(points,faces,tint)
   k.pipe(face(0,3.23,0),face(1.996,2.81,1.996),.026,steel)
   k.pipe(face(0,3.23,0),face(1.994,2.77,0),.021,steel)
   k.pipe(face(2,2.784,2),face(2,2.784,-2),.017,0xe7e1d5)
   k.pipe(face(1.94,2.78,1.94),face(2,2.82,2),.039,steel)
  }
  for(let i=3*f;i<3*(f+220);i+=3)id[i+1]=id[i+2]=id[i]
 }
 g.index.needsUpdate=true
}
// 清掃・整列用の可動物で通路を囲まない。植樹縁は banks.js の実体と同じ輪郭。
const verges=[
 [-152.073,31.429,-152.125,31.402,-152.153,31.358,-152.155,31.3,-152.129,31.127,-152.095,31.007,-152.027,30.904,-151.931,30.824,-151.46,30.53,-150.4,29.95,-149.28,29.07,-148.948,28.841,-148.867,28.798,-148.779,28.775,-148.687,28.773,-148.633,28.777,-148.545,28.797,-148.469,28.842,-148.409,28.908,-148.27,29.11,-147.94,30.04,-147.615,31.114,-147.603,31.189,-147.614,31.263,-147.647,31.331,-147.673,31.369,-147.723,31.426,-147.787,31.464,-147.861,31.48,-148.2,31.51,-148.7,31.47,-151.839,31.47,-151.905,31.467,-151.972,31.457,-152.037,31.441],
 [-143.48,23.45,-143.15,24.05,-142.52,25.04,-141.85,26.03,-141.734,26.308,-141.691,26.443,-141.674,26.585,-141.682,26.726,-141.73,27.05,-142.03,27.87,-142.225,28.462,-142.285,28.606,-142.37,28.739,-142.474,28.855,-142.86,29.22,-143.67,29.65,-143.909,29.703,-143.988,29.712,-144.066,29.701,-144.139,29.671,-144.181,29.649,-144.247,29.604,-144.301,29.546,-144.342,29.477,-144.69,28.72,-145.54,26.9,-146.45,25.01,-147.2,23.45],
 [-135.1,18.65,-134.949,18.853,-134.869,18.936,-134.77,18.992,-134.658,19.018,-134.479,19.036,-134.348,19.075,-134.27,19.165,-134.249,19.3,-134.5,26.34,-134.76,29.56,-135.05,31.12,-135.234,31.596,-135.307,31.723,-135.418,31.808,-135.558,31.848,-136.26,31.93,-137.263,31.84,-137.387,31.805,-137.475,31.726,-137.522,31.606,-137.538,31.524,-137.556,31.383,-137.555,31.237,-137.535,31.096,-137.33,30.13,-137.04,28.82,-136.86,28.05,-136.47,26.43,-136.309,25.655,-136.285,25.5,-136.28,25.339,-136.292,25.182,-136.36,24.67,-136.574,24.114,-136.637,23.97,-136.715,23.828,-136.804,23.698,-137.29,23.05,-138.42,22.04,-139.398,21.197,-139.511,21.088,-139.614,20.964,-139.7,20.832,-139.933,20.428,-139.988,20.314,-140.023,20.192,-140.038,20.067,-140.042,19.993,-140.04,19.867,-140.024,19.738,-139.994,19.615,-139.905,19.315,-139.856,19.176,-139.792,19.039,-139.718,18.911,-139.55,18.65]
]
export function frontBlocked(x,z){
 if(x< -153||x> -134||z<18.5||z>32.24)return false
 for(const [,u,v]of canopies)if((x-u)**2+(z-v)**2<.32**2)return true
 for(const row of verges){
  let inside=false
  for(let i=0,j=row.length-2;i<row.length;j=i,i+=2){
   const u=row[j],v=row[j+1],d=row[i]-u,e=row[i+1]-v
   const k=Math.max(0,Math.min(1,((x-u)*d+(z-v)*e)/(d*d+e*e)))
   if((x-u-k*d)**2+(z-v-k*e)**2<.19**2)return true
   if((v>z)!==(row[i+1]>z)&&x<u+d*(z-v)/e)inside=!inside
  }
  if(inside)return true
 }
 return false
}

// Shinpo-09の西向きと南向き、Shinpo-26の北向き。撮影時の並びを使う。
// 点群撮影時は座板がほぼ東西向き。現在の写真側の配列とは重ねない。
export const islands=[[-113.505,45.602,.171],[-105.328,47.945,.184]]
// 862-4で見える座面両端を地面に平行な高さ0.428mへ戻し、台座との隙間を残す。
export const benchLocations=[[-2.4,.08],[-1.65,-.08],[-.87,-.31],[.668,-.49],[1.29,.28]]
export const lamps=[[-110.595,49.331,6.036],[-125.264,75.421,6.15]]
function lantern(k,[x,z,h],flag){
 const steel=0x646367
 const stem=(low,high,r,color=steel,n=8)=>k.pipe([x,low,z],[x,high,z],r,color,'普通',n)
 stem(0,.079,.167)
 stem(.06,1.03,.115)
 stem(1.03,h-.11,.083)
 stem(h-.19,h-.062,.122)
 stem(h-.084,h,.354,steel,16)
 stem(h-.092,h-.084,.309,0xe2e2da,16)
 k.collide([x-.116,z],[x+.116,z],.232)
 if(!flag)return
 // 柱の北側に下がる幕。862-4と879-0で分かる色面のみ。特定できない文字・意匠は足さない。
 stem(4.285,4.363,.111)
 k.pipe([x,4.33,z],[x+.043,4.33,z-.92],.022,steel)
 const P=(u,v)=>[x+.05*u+.032*Math.sin(u*5+v*3),4.26-1.55*v,z-.13-u*.731]
 const face=(a,b,c,d,col)=>k.surface([P(...a),P(...b),P(...c),P(...d)],[0,1,2,0,2,3],col)
 face([0,0],[1,0],[1,.26],[0,.43],0xb6cfe3)
 face([0,.43],[1,.26],[1,.51],[0,.67],0x80b2d1)
 face([0,.67],[1,.51],[1,1],[0,1],0xcdbad9)
}
export function progressSeats(scene,light,ground){
 const court=workbench(scene,light,'S16 正面・三つの白い膜と上側の骨',-144,31,13,ground)
 courtyard(scene,court)
 const front=court.end()
 const k=workbench(scene,light,'進歩の広場・片持ちの白い日除けと長椅子',-110,47,13,ground)
 lantern(k,lamps[0],true)
 const west=workbench(scene,light,'S19 ポーランド館側の街灯',-125.264,75.421,1,ground)
 lantern(west,lamps[1],false)
 const lamp=west.end()
 const shadeGroup=contacts(scene)
 const steel=0x292b30
 for(const [x,z,a]of islands){
  const c=Math.cos(a),s=Math.sin(a)
  const at=(u,h,v)=>[x+c*u-s*v,h,z+s*u+c*v]
  const bar=(u,y,v,w,h,d,col)=>k.box(...at(u,y,v),w,h,d,a,col)
  const line=(u,v,r,t,w)=>{const [x,,z]=at(u,0,v),[X,,Z]=at(r,0,t);k.collide([x,z],[X,Z],w)}
  const shadow=(u,v,w,d,o,r)=>{const [x,,z]=at(u,0,v);shadeGroup(x,z,w,d,o,-a,.002,r)}
  bar(0,1.383,0,.103,2.766,.102,steel)
  bar(0,.036,0,.905,.072,.905,steel)
  line(-.46,0,.46,0,.92)
  for(const sign of [-1,1])for(const t of [-1,1]){
   const u=.219*sign,v=.219*t
   bar(u,.127,v,.421,.184,.422,0x424044)
   bar(u,.224,v,.11,.024,.168,0x888788)
   bar(u,.237,v,.064,.01,.118,0x444245)
  }
  shadow(0,0,.922,.922,.37,.14)
  for(const d of [-1,1]){
   const rod=(p,q,r)=>k.pipe(at(...p),at(...q),r,steel,'普通',5)
   const q=1.431*d
   rod([0,2.743,0],[q*.62,2.372,0],.034)
   rod([0,2.366,0],[q,2.527,0],.042)
   rod([q,2.025,0],[q,2.531,0],.032)
   rod([0,2.497,d*.087],[0,2.227,d*.087],.018)
   const ring=[]
   for(let j=0;j<8;j++){
    const u=Math.round(Math.cos(j*Math.PI/4))*1.327,v=Math.round(Math.sin(j*Math.PI/4))*1.327
    ring.push([q+u,2.273+(j%2)*.028,v])
   }
   for(let j=0;j<8;j++){
    const p=ring[j],b=ring[(j+1)%8],mid=[q,2.532,0]
    k.surface([at(...mid),at(...b),at(...p)],[0,1,2],j%2?0xf3f1eb:0xeeeae4)
    rod([q,2.515,0],[p[0],p[1]-.012,p[2]],.019)
    rod([q,2.028,0],[q+(p[0]-q)*.572,2.37,p[2]*.572],.013)
    rod([p[0],p[1]-.042,p[2]],[p[0],p[1]+.018,p[2]],.025)
   }
  }
  for(const [u,v]of benchLocations){
   for(let i=0;i<4;i++)bar(u+(i-1.5)*.1,.382,v,.097,.092,1.84,[0xb9947a,0xc39b7d,0xba9177,0xc49f82][i])
   for(const d of [-.795,.795]){
    bar(u,.007,v+d,.37,.014,.044,steel)
    bar(u,.326,v+d,.37,.02,.044,steel)
    for(const j of [-.18,.18])bar(u+j,.165,v+d,.015,.321,.044,steel)
   }
   line(u,v-.92,u,v+.92,.397)
   shadow(u,v,.384,1.76,.18,.285)
  }
 }
 const group=k.end(),shadows=shadeGroup.add()
 return {
  block:(x,z)=>x>=-119&&x<=-100&&z>=42&&z<=52&&group.block(x,z),
  westBlock:lamp.block,
  update(p){
   front.update(p);group.update(p);lamp.update(p)
   shadows.visible=group.group.visible&&Math.hypot(p.x+110,p.z-47)<84
  }
 }
}
