// C-105〜C-108 の店先。既存の店先の面のうち、4店のガラス・戸・掲示だけを外し、
// 歩いて入れる戸口と透けるガラスへ替える。日除け・軒・敷居・隣の区画の面はそのまま残す。
import {K} from './hall-n02-kit.js'
import {F,CEIL,WEST,P1,P2,P3,EAST,LOW,TOP,CORNER,HALF,doors} from './hall-n02-plan.js'
export const SOURCE='リングサイド東・三列の店先'
const even=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
const edge=c=>[c-HALF,c+HALF]
// 方立の位置。会期写真の枚数（戸から C-105 右4枚・C-106 左4枚、C-106 右6枚）に合わせ、二区間だけ割り直す。
const first=1.49+(8.34-1.49)*3/7
export const spans=[
  {v:LOW,at:even(first,8.34,4),keep:true},{v:LOW,at:even(10.26,16.85,8)},{v:LOW,at:[...even(18.77,P2,6),25.31]},{v:LOW,at:even(27.23,CORNER,4),keep:true},
  {v:TOP,at:even(CORNER,34.99,4),keep:true},{v:TOP,at:even(36.91,45.94,10),keep:true},{v:TOP,at:even(47.86,54.335,7),keep:true}
]
const old=[...even(10.26,16.85,7).slice(1,-1),...even(18.77,25.31,7).slice(1,-1)]
export function openFront(meshes){
  const shop=meshes.find(m=>m.name===SOURCE)
  if(!shop)return
  const g=shop.geometry,{position:p,uv}=g.attributes,ix=g.index.array,change=[],counts={glass:0,sign:0,rail:0,door:0}
  for(let i=0;i<ix.length;i+=3){
    const q=[ix[i],ix[i+1],ix[i+2]]
    if(q[0]===q[1])continue
    const mean=k=>q.reduce((s,j)=>s+p.array[j*3+k],0)/3,ys=q.map(j=>p.getY(j)),us=q.map(j=>p.getX(j)),u=mean(0),v=mean(2),hi=Math.max(...ys),lo=Math.min(...ys)
    const line=u<CORNER?LOW:TOP
    if(u<WEST+.03||u>54.3||Math.abs(v-line)>.12&&v-line!==0||v<line-.01)continue
    const kind=Math.round(uv.getX(q[0])*5)
    let why
    if(kind===1)why='glass'
    // C-107 は店名や図柄を確認できる写真が無いので、既存の貼り紙の色と位置を残す。
    // 開いた戸口に当たる分だけは、宙に浮くので外す。
    else if(kind===3||kind===4){if(kind===4||u<24.45||u>P3||doors.some(([c,l])=>l===line&&Math.abs(u-c)<HALF))why='sign'}
    else if(kind===2){
      const wide=Math.max(...us)-Math.min(...us)
      const d=doors.find(([c,l])=>l===line&&Math.abs(u-c)<HALF+.004)
      if(d&&wide<1&&(hi<.262||hi<1.37&&lo>.8||Math.abs(u-d[0])<.03))why='door'
      else if(line===LOW&&wide<.06&&hi-lo>1&&old.some(m=>Math.abs(u-m)<.03))why='rail'
    }
    if(!why)continue
    counts[why]++
    change.push(i,ix[i+1],ix[i+2])
  }
  // 材質の区分や方立の割り方が変わっていたら、別の面を消さずにやめる。
  if(counts.glass<200||counts.door<50||counts.rail<50)return
  for(let i=0;i<change.length;i+=3){const j=change[i];ix[j+1]=ix[j+2]=ix[j]}
  g.index.needsUpdate=true
  return {shop,counts,close(){
    for(let i=0;i<change.length;i+=3){const j=change[i];ix[j+1]=change[i+1];ix[j+2]=change[i+2]}
    g.index.needsUpdate=true
  }}
}
const alu=0x9b9894,panel=0xaaa299,dark=0x34343a,steel=0xc9c9c6
export const SILL=.102,HEAD=2.85,MID=2.42
// out は既存の店先と同じ材質で照らす外の部材、room は店内側、glass はガラス。
export function fronts(out,room,glass,fx,mobile){
  const M=.4 // 既存の材質の「金物」の区分
  const bar=(u0,u1,v0,v1,l,h,c=alu,faces=63)=>out.slab(u0,u1,v0,v1,l,h,c,M,0,faces)
  for(const {v,at,keep} of spans){
    at.forEach((u,i)=>{
      if(!keep&&i&&i<at.length-1)bar(u-.025,u+.025,v-.05,v+.084,SILL,HEAD)
      else room.slab(u-.025,u+.025,v-.05,v,SILL,HEAD,alu,K.metal)
      if(!i)return
      const l=at[i-1]
      bar(l,u,v-.03,v+.062,2.372,MID)
      glass.quad([l,SILL,v],[u,SILL,v],[u,MID,v],[l,MID,v],0xffffff)
      room.slab(l,u,v-.09,v,F,SILL,0x8d8a86,K.metal,0,19)
    })
    // 戸の両側2枚ずつは高窓が無く、同じ色の幕板が続く。
    for(let i=1;i<at.length;i++){
      const l=at[i-1],u=at[i],m=(l+u)/2,near=doors.some(([c,line])=>line===v&&Math.abs(m-c)<HALF+1.9)
      if(near){out.quad([l,MID,v+.045],[u,MID,v+.045],[u,HEAD,v+.045],[l,HEAD,v+.045],panel,M);out.quad([l,2.70,v+.049],[u,2.70,v+.049],[u,2.708,v+.049],[l,2.708,v+.049],0x8f8881,M);room.slab(l,u,v-.044,v-.02,MID,HEAD,0x9f9890,K.panel,1.2,1)}
      else glass.quad([l,MID,v],[u,MID,v],[u,HEAD,v],[l,HEAD,v],0xffffff)
    }
  }
  for(const [c,v] of doors){
    const [l,r]=edge(c)
    out.quad([l,MID,v+.045],[r,MID,v+.045],[r,HEAD,v+.045],[l,HEAD,v+.045],panel,M)
    room.slab(l,r,v-.12,v-.02,MID-.05,HEAD,0x9f9890,K.metal)
    // 床から続く平らな敷居、外の細い格子と集水桝の蓋。
    room.slab(l,r,v-.10,v+.10,-.01,F-.002,0x8b8985,K.metal)
    room.slab(l-.9,r+.55,v+.14,v+.60,.004,.012,0x8f918f,K.metal)
    for(let i=0;i<(mobile?6:12);i++)room.slab(l-.88,r+.53,v+.165+i*(mobile?.07:.035),v+.176+i*(mobile?.07:.035),.012,.014,0x55585a,K.metal,0,16)
    room.slab(l-1.55,l-.75,v+1.02,v+1.60,.004,.012,0x9a9b98,K.metal)
    for(let i=0;i<(mobile?6:14);i++)room.slab(l-1.49,l-.81,v+1.07+i*(mobile?.08:.035),v+1.085+i*(mobile?.08:.035),.012,.014,0x4b4d50,K.metal,0,16)
    // 開いた引き戸は両脇の固定ガラスの内側に重なる。
    for(const s of [-1,1]){
      const a=c+s*(HALF+.02),b=c+s*(HALF+.88),u0=Math.min(a,b),u1=Math.max(a,b),w=v-.085
      room.slab(u0,u1,w-.02,w+.02,F+.01,.17,alu,K.metal);room.slab(u0,u1,w-.02,w+.02,2.30,2.37,alu,K.metal)
      for(const u of [u0+.028,u1-.028])room.slab(u-.028,u+.028,w-.02,w+.02,.17,2.30,alu,K.metal)
      glass.quad([u0+.056,.17,w],[u1-.056,.17,w],[u1-.056,2.30,w],[u0+.056,2.30,w],0xffffff)
      const h=a+s*.03
      for(const o of [.075,-.075]){
        const q=w+o
        if(o>0)continue
        room.rod([h,.82,q],[h,1.36,q],.014,steel,K.metal,0,8)
        for(const y of [.84,1.34])room.rod([h,y,q],[h,y,w],.010,steel,K.metal,0,5)
      }
      // 方立の外側の縦の引手。
      room.rod([c+s*(HALF-.03),.82,v+.13],[c+s*(HALF-.03),1.36,v+.13],.014,steel,K.metal,0,8)
      for(const y of [.84,1.34])room.rod([c+s*(HALF-.03),y,v+.13],[c+s*HALF,y,v+.04],.010,steel,K.metal,0,5)
    }
    fx.under(c,v+.05,2.1,.5,.20,.0)
  }
  // 境壁の小口に当たる方立。
  for(const [u,v] of [[P1,LOW],[P2,LOW],[P3,TOP]])room.slab(u-.05,u+.05,v-.16,v-.005,F,HEAD,dark,K.matte)
}
// ガラスの内側の細い筋かい。平面図の耐力の区間に置く。
export function braces(b){
  for(const [l,r,v] of [[11.76,13.40,LOW],[13.70,15.36,LOW],[22.50,24.16,LOW],[40.68,42.33,TOP],[51.32,53.12,TOP],[38.70,40.36,TOP]]){
    const w=v-.24
    b.rod([l,F,w],[r,3.6,w],.011,0x77777a,K.metal,0,5);b.rod([r,F,w],[l,3.6,w],.011,0x77777a,K.metal,0,5)
  }
}
export const top=CEIL
