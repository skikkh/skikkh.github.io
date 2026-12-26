// 4店の卓と椅子。会期写真で見分けられる形（座面の殻、脚の色、背の桟）を店ごとに分ける。
import {builder,place,K} from './hall-n02-kit.js'
import {F,tables,seats} from './hall-n02-plan.js'
// 一体成形の座と背。前縁から背の上端までの断面を横へ反らせる。
function shell(b,col,wide){
  const row=[[.205,.425,.40],[.13,.452,.44],[-.06,.445,.45],[-.155,.468,.44],[-.20,.55,.43],[-.228,.67,wide?.47:.43],[-.25,.80,wide?.45:.35]],m=6
  const at=(i,j)=>{const [x,y,w]=row[i],t=j/m*2-1,e=t*t,back=i>3;return [x+(back?.055*e:0),y+(back?0:.028*e),t*w/2]}
  for(let i=1;i<row.length;i++)for(let j=0;j<m;j++)b.quad(at(i-1,j),at(i-1,j+1),at(i,j+1),at(i,j),col,K.plastic)
  // 縁の厚み。
  for(let i=1;i<row.length;i++)for(const j of [0,m])b.rod(at(i-1,j),at(i,j),.008,col,K.plastic,0,4)
}
const legs=(b,col,r,n)=>{for(const x of [-1,1])for(const z of [-1,1])b.rod([x*.13,.435,z*.14],[x*.205-.01,0,z*.20],r,col,K.metal,0,n)}
const chairs=[
  mobile=>{const b=builder(true);shell(b,0x9db4a0,false);legs(b,0xe9e9e4,.011,mobile?4:6);return b},
  mobile=>{const b=builder(true);shell(b,0xffffff,true);legs(b,0x25252a,.010,mobile?4:6);return b},
  // C-107 の椅子は写真で確認できない。形を主張しない木の座と細い脚に留める。
  mobile=>{const b=builder(true);b.box(-.01,0,.43,.46,.40,.40,0x8a6a4c,K.wood);b.box(-.20,0,.62,.80,.025,.38,0x8a6a4c,K.wood);legs(b,0x35333a,.011,4);for(const z of [-.15,.15])b.rod([-.19,.44,z],[-.20,.70,z],.010,0x35333a,K.metal,0,4);return b},
  // 松の椅子。背は縦の桟、上下に横木。
  mobile=>{const b=builder(true),pine=0xd9a868;b.box(0,0,.425,.455,.42,.41,pine,K.wood)
    for(const z of [-1,1]){b.box(.185,z*.18,0,.425,.036,.036,pine,K.wood,1);b.box(-.195,z*.18,0,.86,.036,.036,pine,K.wood,1);b.box(0,z*.18,.36,.42,.36,.022,pine,K.wood)}
    b.box(-.195,0,.80,.87,.024,.40,pine,K.wood);b.box(-.195,0,.52,.555,.022,.36,pine,K.wood)
    if(!mobile)b.box(.185,0,.36,.42,.022,.34,pine,K.wood)
    for(const z of [-.105,-.035,.035,.105])b.box(-.195,z,.55,.80,.016,.032,pine,K.wood,1,0,15);return b}
]
const tops=[
  (b,w,d,m)=>{b.box(0,0,.715,.748,w,d,0xcf9c5c,K.wood,d>w?1:0);const n=Math.max(w,d)>1?2:1,long=d>w
    for(let i=0;i<n;i++){const k=n===1?0:(i?1:-1)*(Math.max(w,d)/2-.27),u=long?0:k,v=long?k:0;b.cyl(u,v,.03,.715,.032,.032,0x26262b,K.metal,0,m?6:10,0);b.box(u,v,0,.03,.46,.055,0x26262b,K.metal);b.box(u,v,0,.03,.055,.46,0x26262b,K.metal);b.box(u,v,.695,.715,.30,.30,0x26262b,K.metal)}},
  (b,w,d)=>{b.box(0,0,.705,.745,w,d,0x6d442c,K.wood,d>w?1:0);for(const x of [-1,1])for(const z of [-1,1])b.box(x*(w/2-.05),z*(d/2-.05),0,.705,.055,.055,0x232226,K.metal);for(const x of [-1,1]){b.box(x*(w/2-.05),0,.655,.705,.03,d-.12,0x232226,K.metal);b.box(0,x*(d/2-.05),.655,.705,w-.12,.03,0x232226,K.metal)}},
  (b,w,d)=>{b.box(0,0,.712,.745,w,d,0x9b7654,K.wood,d>w?1:0);for(const x of [-1,1])for(const z of [-1,1])b.box(x*(w/2-.06),z*(d/2-.06),0,.712,.045,.045,0x35333a,K.metal)},
  (b,w,d)=>{b.box(0,0,.715,.75,w,d,0xe2b46e,K.wood,0);for(const x of [-1,1])for(const z of [-1,1])b.box(x*(w/2-.055),z*(d/2-.055),0,.715,.062,.062,0xd9a55f,K.wood,1);for(const x of [-1,1]){b.box(x*(w/2-.055),0,.635,.715,.024,d-.17,0xd9a55f,K.wood);b.box(0,x*(d/2-.055),.635,.715,w-.17,.024,0xd9a55f,K.wood)}}
]
// 写真の座面の色。れんが側は黄緑・朱・生成り・黒が混ざる。
const tint=[null,[0xb9bb35,0xe3d6bd,0xb8412c,0xe3d6bd,0x2d2c30,0xb9bb35,0xe3d6bd,0xb8412c],null,null]
export function furnish(material,mobile,fx){
  return tables.map((list,i)=>{
    const out=[],spots=list.flatMap(seats).map(([u,v,r],j)=>[u,v,r+((j*7)%5-2)*.035,F])
    const c=chairs[i](mobile).geometry()
    out.push(place(c,material(),spots,tint[i]))
    const sizes=new Map()
    for(const t of list){const k=t.w+','+t.d;if(!sizes.has(k))sizes.set(k,[]);sizes.get(k).push([t.u,t.v,0,F]);fx.under(t.u,t.v,t.w*1.35+(t.sides.match(/[EW]/)?.7:0),t.d*1.35+(t.sides.match(/[NS]/)?.7:0),.34)}
    for(const [k,at] of sizes){const [w,d]=k.split(',').map(Number),b=builder(true);tops[i](b,w,d,mobile);out.push(place(b.geometry(),material(),at))}
    return out
  })
}
