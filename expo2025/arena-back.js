import {follow} from './ext-l-ink.js'
// EXPOアリーナ「Matsuri」FOH棟。競技面の軸上にあり、舞台から見て正面奥の黒い2階建て。
// 白い四角2組は、南西面の掲示2枚と投光器2台。協会の施設紹介No.27の空撮と360°実写10方向で照合。
// 内部は関係者区域。窓越しに見える天井灯と間仕切りの範囲だけを置き、家具や機材は作らない。
import {base,floor,half,local,roofTop,wing} from './arena-back-plan.js'
import {collector} from './arena-back-kit.js'
import {concrete,glass,lamp,net,sheet,steel,turf} from './arena-back-finish.js'
import {arenaFence} from './ext-arena-fence.js'
import {arenaLouvers} from './ext-arena-louvers.js'
import {printSheet,sheetAreas} from './arena-back-print.js'
import {earth,screen,yardFence} from './arena-back-berm.js'
import {arenaWest} from './arena-west.js'
import {arenaEast} from './ext-arena-east.js'
export {arenaBackBlocked,arenaBackLevel} from './arena-back-plan.js'

const black=0x34373d,trim=0x24262a,deck=0x1d1f23,under=0x1a1c20,cap=0x82878f,pipe=0xb4b8bc,cast=0x959a9d,wingCast=0xd6d7d8,pale=0xc3c5c9
const E=11.24                     // 屋根・外壁の両端
const sill=3.54,head=5.19         // 横長の窓
import {arenaNorth} from './ext-arena-north.js'
// 331-3・331-4・330-3・334-1の4方向で合わせた窓と方立。
const bays=[[-10.54,-7.415,[]],[-6.95,-3.83,[]],[-3.21,3.4,[-2.49,-1.6,1.71,2.62]],[4.085,10.67,[4.75,5.71,9.01,9.95]]]

function walls(kit,near){
  const rib=(key,a,b,c,d,s,e)=>kit.quad(key,a,b,c,d,black,[[s,1],[e,1],[e,1],[s,1]])
  // 南西面。窓の上下と柱型を分け、窓は外壁から90mm奥へ付ける。
  const face=(l,r,b,t)=>rib('steel',[l,b,0],[r,b,0],[r,t,0],[l,t,0],l,r)
  face(-E,E,base-.02,sill);face(-E,E,head,roofTop-.16)
  let from=-E
  for(const [l,r]of bays){face(from,l,sill,head);from=r}
  face(from,E,sill,head)
  for(const [l,r,lines]of bays){
    const back=-.09
    // 開口の見込み、枠、方立。
    kit.quad('steel',[l,sill,0],[l,sill,back],[l,head,back],[l,head,0],trim)
    kit.quad('steel',[r,sill,back],[r,sill,0],[r,head,0],[r,head,back],trim)
    kit.quad('steel',[l,head,back],[r,head,back],[r,head,0],[l,head,0],trim)
    kit.box('steel',l-.04,r+.04,sill-.045,sill+.012,back,.045,trim)
    const w=.042
    for(const [a,b,c,d]of [[l,r,sill,sill+w],[l,r,head-w,head],[l,l+w,sill+w,head-w],[r-w,r,sill+w,head-w]])kit.box('steel',a,b,c,d,back-.03,back+.018,trim)
    for(const [i,u]of lines.entries()){
      // 内側の2本は引違いの召し合わせ。
      const k=i===1||i===2?.047:.03
      kit.box('steel',u-k,u+k,sill+w,head-w,back-.045,back+.012,trim)
    }
    kit.quad('glass',[l+w,sill+w,back-.008],[r-w,sill+w,back-.008],[r-w,head-w,back-.008],[l+w,head-w,back-.008],0xffffff,Array(4).fill([lines.length?0:1,0]))
  }
  // 妻面と、柱2列の廊下に面する壁。4.0〜6.7の部屋だけが2.55m張り出す。
  for(const s of [-1,1])rib('steel',[s*E,base-.02,0],[s*E,base-.02,-8.2],[s*E,roofTop-.16,-8.2],[s*E,roofTop-.16,0],0,8.2)
  const back=(l,r,v)=>rib('steel',[l,floor,v],[r,floor,v],[r,6.12,v],[l,6.12,v],l,r)
  back(-E,-4,-8.2);back(-4,6.7,-10.75);back(6.7,E,-8.2)
  for(const u of [-4,6.7])rib('steel',[u,floor,-8.2],[u,floor,-10.75],[u,6.12,-10.75],[u,6.12,-8.2],0,2.55)
  // 廊下の扉。312-0で明色に写る側面の扉と、奥の黒い両開き。
  kit.box('steel',-5.62,-3.98-.02,floor,5.07,-8.262,-8.2,trim)
  for(const [l,r]of [[-5.56,-4.84],[-4.8,-4.06]])kit.box('steel',l,r,floor+.02,5.01,-8.274,-8.258,0x2c2f34)
  kit.box('steel',-4.89,-4.86,3.82,4.0,-8.33,-8.27,pipe)
  kit.box('paint',-5.16,-5.06,4.67,4.79,-8.281,-8.274,pale)
  kit.box('steel',-4.047,-4,floor,4.82,-10.24,-9.16,trim)
  kit.box('paint',-4.058,-4.046,floor+.03,4.77,-10.19,-9.21,pale)
  if(!near)return
  // 側面の小窓・換気口。左右で形が違い、東の窓だけが引違い。
  kit.box('steel',E,E+.045,4.24,5.33,-7.68,-5.86,0x71767c)
  kit.box('glass',E+.044,E+.05,4.29,5.28,-7.63,-5.91,0xffffff)
  kit.box('steel',E+.044,E+.06,4.29,5.28,-6.795,-6.745,0x71767c)
  for(const v of [-3.67,-4.43,-5.15])hood(kit,1,v,5.52)
  kit.box('steel',-E-.05,-E,4.88,5.43,-7.58,-6.68,0x4a4f57)
  for(let i=0;i<6;i++)kit.box('steel',-E-.066,-E-.048,4.925+i*.083,4.96+i*.083,-7.53,-6.73,0x5b6069)
  for(const v of [-4.48,-5.24,-6.04])hood(kit,-1,v,5.57)
  for(const [s,v]of [[1,-5.97],[-1,-2.47]])kit.box('steel',s>0?E:-E-.05,s>0?E+.05:-E,5.5,5.6,v-.045,v+.045,pipe)
}
function hood(kit,s,v,y){
  // 直径約200mmの深形。下が開き、先端は丸い。
  const k=s>0?0xa9adb2:0x3a3d43
  kit.pipe('steel',[s*E,y,v],[s*(E+.13),y,v],.1,k,14)
  kit.disc('steel',[s*(E+.13),y,v],.1,'u',k,14)
  kit.box('steel',s>0?E+.02:-E-.14,s>0?E+.14:-E-.02,y-.13,y-.02,v-.092,v+.092,k)
}
function bottom(kit){
  // 芝に埋まる腰壁。根入れは築山の下0mまで通し、見える高さは芝の面が決める。
  kit.box('concrete',-half,half,0,base,-.24,.087,cast)
  for(const s of [-1,1]){
    kit.box('concrete',s>0?half-.33:-half,s>0?half:-half+.33,0,base,-8.36,-.24,cast)
    // 広場側へ伸びる袖壁。両脇の芝の土圧を受ける。
    kit.box('concrete',s>0?wing[0]:-wing[1],s>0?wing[1]:-wing[0],-.02,2.2,-13.28,-8.36,wingCast)
    kit.box('concrete',s>0?half-.33:-wing[0],s>0?wing[0]:-half+.33,-.02,2.2,-8.62,-8.36,cast)
  }
  // 1階の土間と奥の壁。奥の部屋割りと開口は写真で読めず、閉じた黒い面にとどめる。
  kit.box('concrete',-wing[0],wing[0],-.02,.024,-13.28,-8.2,0xc8c7c2)
  for(const [l,r,v]of [[-wing[0],-4,-8.42],[-4,6.7,-10.75],[6.7,wing[0],-8.42]])kit.quad('steel',[l,.02,v],[r,.02,v],[r,2.83,v],[l,2.83,v],deck,[[l,1],[r,1],[r,1],[l,1]])
  for(const u of [-4,6.7])kit.quad('steel',[u,.02,-8.42],[u,.02,-10.75],[u,2.83,-10.75],[u,2.83,-8.42],deck)
  // 312-0で1階の同じ位置に見える縦長の明色面。扉か柱かは未確認。
  kit.box('paint',-4.05,-4.004,.28,2.1,-10.12,-9.28,0x8f9194)
}
function storey(kit,near){
  const front=-13.33
  // 2階廊下の床、先端の腕木、柱上の大梁。腕木は0.546m間隔。
  kit.box('steel',-11.2,11.2,2.82,floor,front,-8.2,deck)
  kit.box('steel',-11.2,11.2,2.53,2.565,front,-13.06,trim)
  kit.box('steel',-11.2,11.2,2.565,2.82,-13.1,-13.06,under)
  if(near)for(let i=-20;i<=20;i++)kit.box('steel',i*.546-.02,i*.546+.02,2.565,2.82,front+.008,-13.1,trim)
  kit.box('steel',-11.02,11.02,2.24,2.27,-13.27,-13.03,trim)
  kit.box('steel',-11.02,11.02,2.27,2.5,-13.156,-13.144,trim)
  kit.box('steel',-11.02,11.02,2.5,2.53,-13.27,-13.03,trim)
  for(const u of [-10.9,-3.6,3.6,10.9]){
    const w=.11
    // 1階の柱は床先の真下、2階の柱は1.75m後ろの軒桁の下。
    kit.box('steel',u-w,u+w,.02,2.24,-13.26,-13.04,trim)
    if(near)kit.box('steel',u-.17,u+.17,.02,.04,-13.32,-12.98,trim)
    kit.box('steel',u-w,u+w,floor,5.78,-11.51,-11.29,trim)
    kit.box('steel',u-.07,u+.07,2.27,2.82,-13.03,-8.2,under)
    kit.box('steel',u-.07,u+.07,5.8,6.06,-11.4,-8.2,under)
  }
  kit.box('steel',-11.2,11.2,5.78,6.06,-11.47,-11.33,trim)
  // 0.11m間隔の縦格子。正面と両脇を同じ高さで回す。
  const top=4.13,low=2.97
  const rail=(l,r,z,q)=>{
    kit.box('steel',l,r,top-.024,top,z,q,trim);kit.box('steel',l,r,low,low+.016,z+.004,q-.004,trim)
  }
  rail(-11.2,11.2,front-.03,front+.044)
  for(const s of [-1,1])rail(s>0?11.126:-11.2,s>0?11.2:-11.126,front+.044,-8.24)
  if(near){
    // 312-0では正面の空が約8割、斜め55°ではほとんど透けない。厚さ7mm・見込み68mmの平板で両方が合う。
    for(let i=-101;i<=101;i++)kit.picket('steel',i*.11,front+.007,low+.016,top-.024,.007,trim,.068)
    for(const s of [-1,1])for(let i=1;i<46;i++)kit.picket('steel',s*11.163,front+.007+i*.11,low+.016,top-.024,.068,trim,.007)
    for(let i=-10;i<=10;i++)kit.box('steel',i*1.092-.018,i*1.092+.018,2.84,low,front-.012,front+.026,trim)
    for(const s of [-1,1])kit.box('steel',s*11.17-.03,s*11.17+.03,floor,top-.024,front-.026,front+.034,trim)
  }else for(let i=-50;i<=50;i++)kit.picket('steel',i*.22,front+.007,low+.016,top-.024,.014,trim,.068)
}
function roof(kit,near){
  const back=-12.05,front=.2,high=roofTop,flat=roofTop-.15
  // 勾配は残差の範囲内。山は0.5m間隔で、舞台側と広場側の両端に断面が見える。
  if(near){
    const shape=[[-.25,0],[-.09,0],[-.045,.15],[.045,.15],[.09,0],[.25,0]]
    for(let i=-21;i<=21;i++){
      const u=i*.5
      for(let j=1;j<shape.length;j++){
        const [a,h]=shape[j-1],[b,k]=shape[j]
        if(a===b)continue
        kit.quad('steel',[u+a,flat+h,front],[u+b,flat+k,front],[u+b,flat+k,back],[u+a,flat+h,back],h&&k?0x5c6169:0x2c2f35)
      }
      for(const v of [front,back])kit.quad('steel',[u-.09,flat,v],[u+.09,flat,v],[u+.045,high,v],[u-.045,high,v],trim)
    }
  }else kit.quad('steel',[-10.58,flat+.05,front],[10.58,flat+.05,front],[10.58,flat+.05,back],[-10.58,flat+.05,back],0x30333a)
  // けらばの幅広い笠木と、下の鼻隠し。
  for(const s of [-1,1]){
    const l=s>0?10.57:-E-.05,r=s>0?E+.05:-10.57
    kit.box('steel',l,r,high-.012,high+.02,back-.03,front+.03,cap)
    kit.box('steel',s>0?E+.012:-E-.05,s>0?E+.05:-E-.012,6.07,high-.012,back-.03,front+.03,0x3a3d43)
    kit.quad('steel',[s*10.57,flat,front],[s*10.57,flat,back],[s*10.57,high,back],[s*10.57,high,front],cap)
  }
  kit.box('steel',-E-.05,E+.05,6.19,6.255,front,front+.05,0x6f747b)
  kit.quad('steel',[-E,6.2,front],[E,6.2,front],[E,6.12,-8.2],[-E,6.12,-8.2],under)
  kit.quad('steel',[-E,6.1,-8.2],[E,6.1,-8.2],[E,6.1,back],[-E,6.1,back],under)
  // 広場側の軒樋。両端から柱へ曲がって下りる。
  kit.box('steel',-E-.05,E+.05,6.07,6.33,back-.11,back+.02,0x55585f)
  kit.box('steel',-E-.05,E+.05,6.325,6.345,back-.13,back-.05,0x5b6068)
  for(const s of [-1,1]){
    // 312-0・313-0で外径約0.12m。軒樋から緩く柱の前へ寄り、床の位置で前の柱へ移る。
    const u=s*10.96,n=near?12:6
    kit.run('steel',[[s*10.97,6.09,-12],[s*10.97,6.0,-11.97],[u,5.87,-11.57],[u,3.02,-11.57],[u,2.86,-11.62]],.058,pipe,n)
    kit.run('steel',[[s*10.96,2.52,-13.2],[s*11.04,2.4,-13.32],[s*11.04,.03,-13.32]],.058,pipe,n)
    for(const y of near?[3.7,4.95,5.62]:[])kit.box('steel',u-.068,u+.068,y-.014,y+.014,-11.637,-11.5,cap)
    for(const y of near?[.55,1.45,2.2]:[])kit.box('steel',s*11.04-.068,s*11.04+.068,y-.014,y+.014,-13.387,-13.25,cap)
  }
}
function canopy(kit,near){
  // 窓上の薄い庇。測量の出0.67m、上端5.74mと実写の前縁が一致する。
  kit.box('steel',-10.9,10.76,5.68,5.72,0,.66,deck)
  kit.box('steel',-10.9,10.76,5.52,5.745,.632,.67,0x2a2d32)
  for(const y of [5.515,5.742])kit.box('steel',-10.9,10.76,y-.008,y+.01,.63,.682,0x767b82)
  for(const u of [-10.9,10.722])kit.box('steel',u,u+.038,5.52,5.74,0,.632,0x2a2d32)
  if(near)for(let i=0;i<13;i++){const u=-10.62+i*1.7667;kit.box('steel',u-.02,u+.02,5.54,5.68,0,.63,trim)}
  // 両端の竪樋は庇の高さから下り、腰壁の天端で外へ折れて芝へ入る。
  for(const s of [-1,1]){
    const u=s*10.76,n=near?10:6
    kit.run('steel',[[u,5.52,.07],[u,2.31,.07],[u-s*.13,2.02,.142],[u-s*.13,.6,.142]],.04,pipe,n)
    for(const y of near?[2.72,3.7,4.7,5.38]:[])kit.box('steel',u-.056,u+.056,y-.017,y+.017,0,.12,pipe)
    if(near)kit.box('steel',u-s*.13-.056,u-s*.13+.056,1.33,1.364,.087,.19,pipe)
  }
  // 屋根先の白い小型機器2台。空撮でも立ち上がりが見えるが、用途は未確認。
  for(const u of [.09,1.82]){
    kit.box('steel',u-.02,u+.02,5.74,5.79,.6,.95,pipe)
    kit.box('steel',u-.018,u+.018,5.79,near?6.3:6.12,.915,.95,pipe)
    kit.box('paint',u-.14,u+.14,5.9,6.02,.82,1.04,0xe1e4e4)
  }
}
// LED投光器。南西面の両端と、妻面の舞台側の端に各1台。消灯時の発光面は白と淡黄色に写る。
// 331-4と334-1の差から、壁からの出は約0.55m、腕の付け根は灯体の約0.4m下。妻面の2台は舞台側へ振る。
function flood(kit,centre,foot,yaw,tone,near){
  const w=.32,h=.145,tilt=.09,c=Math.cos(tilt),s=Math.sin(tilt)
  // 正面方向nと横方向t。yawは南西向きを0とする。
  const n=[Math.sin(yaw),Math.cos(yaw)],t=[Math.cos(yaw),-Math.sin(yaw)]
  const p=(a,b,d)=>{
    const e=d*c+b*s
    return [centre[0]+t[0]*a+n[0]*e,centre[1]+b*c-d*s,centre[2]+t[1]*a+n[1]*e]
  }
  const face=(d,key,k,g=0)=>kit.quad(key,p(-w+g,-h+g,d),p(w-g,-h+g,d),p(w-g,h-g,d),p(-w+g,h-g,d),k)
  face(-.035,'steel',0x53585e);face(.035,'steel',0xc9ccce);face(.038,'paint',tone,.022)
  const e=[[-w,-h],[w,-h],[w,h],[-w,h]]
  for(let i=0;i<4;i++){const [a,b]=e[i],[f,g]=e[(i+1)%4];kit.quad('steel',p(a,b,-.035),p(f,g,-.035),p(f,g,.035),p(a,b,.035),0x9a9fa4)}
  if(near)for(let i=-4;i<=4;i++){
    const a=i*w*.21
    kit.quad('steel',p(a,-h+.02,-.075),p(a,h-.02,-.075),p(a,h-.02,-.035),p(a,-h+.02,-.035),0x6d7278)
  }
  kit.pipe('steel',foot,p(0,-.05,-.045),.024,0x8f949a,near?8:5)
  const [u,y,v]=foot,i=Math.abs(u)>E-.01
  if(i)kit.box('steel',u>0?E:-E-.035,u>0?E+.035:-E,y-.09,y+.09,v-.09,v+.09,0x8f949a)
  else kit.box('steel',u-.09,u+.09,y-.09,y+.09,0,.035,0x8f949a)
}
function lights(kit,near){
  for(let i=0;i<6;i++){
    const u=7.38-i*2.572
    kit.pipe('steel',[u,5.78,-11.35],[u,5.64,-11.35],.014,trim,6)
    kit.pipe('steel',[u,5.66,-11.35],[u,5.592,-11.35],.052,0x4d5157,10)
    kit.disc('lamp',[u,5.588,-11.35],.045,'y',0xfff7e4,12)
  }
  for(const u of [7.2,-7.12]){kit.pipe('steel',[u,6.1,-10.04],[u,5.71,-10.04],.06,0x4d5157,10);kit.disc('lamp',[u,5.706,-10.04],.052,'y',0xfff4d8,12)}
  // 両開き扉の上の壁付灯と、軒桁の円い器具。後者の用途は未確認。
  kit.box('steel',-4.72,-4.42,5.33,5.47,-8.29,-8.2,0x6a6e74)
  kit.quad('lamp',[-4.7,5.345,-8.293],[-4.44,5.345,-8.293],[-4.44,5.44,-8.293],[-4.7,5.44,-8.293],0xfff3da)
  kit.pipe('steel',[-2.46,5.6,-11.48],[-2.46,5.6,-11.56],.165,0x3f4349,18);kit.disc('steel',[-2.46,5.6,-11.561],.165,'v',0x50555c,18)
  for(const i of [-1,1]){
    flood(kit,[i*10.23,3.31,.56],[i*10.21,2.97,.02],0,0xf0f1e6,near)
    flood(kit,[i*(E+.55),5.09,-.32],[i*(E+.02),4.75,-.32],i*Math.PI/3,0xe8d9a2,near)
  }
}
function rooms(kit){
  // 西の2枚は遮光。東の2組だけ、連なる天井灯と奥の壁が透ける。
  for(const [a,b]of [[-10.62,-7.33],[-7.03,-3.75]])kit.quad('steel',[a,sill-.08,-.19],[b,sill-.08,-.19],[b,head+.08,-.19],[a,head+.08,-.19],0x24272c)
  const l=-3.55,r=E-.12,z=-7.9,front=-.13,room=(a,b,c,d,k)=>kit.quad('lamp',a,b,c,d,k,Array(4).fill([1,0]))
  room([l,floor,z],[r,floor,z],[r,5.32,z],[l,5.32,z],0x5e6266)
  for(const u of [l,r])room([u,floor,front],[u,floor,z],[u,5.32,z],[u,5.32,front],0x555a5f)
  room([l,floor,front],[r,floor,front],[r,floor,z],[l,floor,z],0x45494d)
  room([l,5.32,front],[r,5.32,front],[r,5.32,z],[l,5.32,z],0x4b5055)
  for(const [v,us]of [[-1.45,[-1.24,1.18,3.6,6.08,8.6]],[-2.8,[1.18,3.6,6.0,8.6]],[-4.12,[1.82,6.0]]])for(const u of us)
    kit.quad('lamp',[u-.6,5.3,v-.045],[u+.6,5.3,v-.045],[u+.6,5.3,v+.045],[u-.6,5.3,v+.045],0xf6f8f6)
}
function notices(kit){
  const [x,z,X,Z]=sheetAreas.notice
  // 左右同寸の掲示。幅1.35m、高さ0.64m。
  for(const u of [-7.96,7.96]){
    kit.box('paint',u-.675,u+.675,2.45,3.09,0,.022,0xd9dcd8)
    kit.quad('print',[u-.672,2.453,.0235],[u+.672,2.453,.0235],[u+.672,3.087,.0235],[u-.672,3.087,.0235],0xffffff,[[x,Z],[X,Z],[X,z],[x,z]])
  }
}
// 旧い27-8の箱だけを外す。面数を変えず、同じ形状を使う隣の取付に影響させない。
function clear(meshes){
  let count=0
  for(const m of meshes){
    if(m.userData.group!==27||!m.geometry?.index||!['','3-27-0','2-1-0'].includes(m.userData.label))continue
    const p=m.geometry.attributes.position,ix=m.geometry.index.array
    let n=0
    for(let i=0;i<ix.length;i+=3){
      if(ix[i]===ix[i+1]||ix[i]===ix[i+2]||ix[i+1]===ix[i+2])continue
      let ok=true
      for(let k=i;k<i+3&&ok;k++){
        const [u,v]=local(p.getX(ix[k]),p.getZ(ix[k]))
        ok=Math.abs(u)<11.6&&v> -13.7&&v<.9
      }
      if(ok){ix[i+1]=ix[i+2]=ix[i];n++}
    }
    if(n)m.geometry.index.needsUpdate=true
    count+=n
  }
  return count
}
export const oldFaces={near:0,far:0}
export function arenaBack(meshes,light,near=true){
  if(meshes.some(m=>m.name==='FOH棟　鋼板と骨組'))return
  const n=clear(meshes)
  oldFaces[near?'near':'far']=n
  if(!n)return
  const kit=collector()
  bottom(kit);walls(kit,near);storey(kit,near);roof(kit,near);canopy(kit,near);lights(kit,near);rooms(kit);notices(kit)
  earth(kit);screen(kit,near);yardFence(kit,near);arenaLouvers(kit,near)
  arenaEast(kit,near,meshes)
  arenaWest(kit,near)
  const print=printSheet(light),paper=follow(sheet(light,print.tex),print.tex)
  arenaFence(kit,near)
  const drop=()=>{paper.removeEventListener('dispose',drop);print.release()}
  paper.addEventListener('dispose',drop)
  arenaNorth(kit,near)
  for(const [key,material,name]of [
    ['steel',steel(light),'鋼板と骨組'],['concrete',concrete(light),'腰壁と土間'],['turf',turf(light),'人工芝の築山'],
    ['paint',sheet(light),'塀の枠と塗装品'],['print',paper,'塀と掲示の印刷'],['lamp',lamp(light),'灯具と室内'],['glass',glass(light),'横長の窓'],['net',net(light),'敷地柵の網']
  ]){
    const m=kit.finish(key,material,'FOH棟　'+name)
    if(m)meshes.push(m)
  }
}
