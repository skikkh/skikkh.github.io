// 西の舞台（ポップアップステージ 西）の北にある白い小屋。元の3Dには無かった。
// 位置と寸法: 協会の360度実写551・553・554・556の壁の角の視線の交点と、大阪市の2025年の空中写真の白い屋根が一致（長さ7.3m、幅2.55m、高さ2.65m）。
// 板の継ぎ目、換気口、細い灯りは553を壁の正面に直して読んだ。壁の濃い模様は作者の有無が分からないので描かず、無地にしてある。北の面は写る資料が無い。
import {workbench} from './facility-kit.js'
import {part} from './ext-c-one.js'
export const HUT={a:[-312.14,-180.88],b:[-305.66,-177.51],width:2.55,height:2.65}
const WALL=0xd3dbe2,SEAM=0x9ba6af,ROOF=0xe9eef1,EDGE=0xc3cbd1,DARK=0x3c454b,FOOT=0x5d666c
export function westHut(scene,light,ground,{a,b,width,height}=HUT){
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],back=[u[1],-u[0]]
 // t は南の壁に沿う向き、d は南の壁から奥（北）への向き。
 const at=(t,d)=>[a[0]+u[0]*t+back[0]*d,a[1]+u[1]*t+back[1]*d],mid=at(L/2,width/2)
 const y0=Math.max(ground(...mid),0),B=y0+.10,H=y0+height,ang=Math.atan2(u[1],u[0])
 const kit=workbench(scene,light,'西の舞台の北の白い小屋',...mid,9,ground)
 const box=(t,d,y,w,h,q,c)=>{const [x,z]=at(t,d);kit.box(x,y,z,w,h,q,ang,c)}
 // 本体。足元は少し引っ込んだ暗い台で浮いて見える。
 box(L/2,width/2,(y0+B)/2,L-.12,B-y0,width-.12,FOOT)
 box(L/2,width/2,(B+H-.05)/2,L,H-.05-B,width,WALL)
 // 屋根の縁と、わずかに立ち上がる見切り。
 box(L/2,width/2,H-.03,L+.05,.06,width+.05,EDGE)
 box(L/2,width/2,H+.004,L-.06,.012,width-.06,ROOF)
 // 板の継ぎ目（約2.43mごと）と角の押さえ。
 for(const t of [L/3,2*L/3])for(const d of [-.002,width+.002])box(t,d,(B+H-.06)/2,.012,H-.06-B,.006,SEAM)
 for(const d of [0,width])for(const t of [0,L])box(t,d,(B+H-.06)/2,.05,H-.06-B,.05,EDGE)
 // 西寄りの低い換気口。
 const vt=1.17,vy=y0+1.27,vw=.66,vh=.27
 box(vt,-.004,vy,vw,vh,.008,DARK)
 for(const s of [-1,1]){box(vt+s*(vw/2+.012),-.014,vy,.024,vh+.05,.03,EDGE);box(vt,-.014,vy+s*(vh/2+.012),vw+.048,.024,.03,EDGE)}
 for(let i=0;i<6;i++)box(vt,-.012,vy-vh/2+.024+i*.045,vw,.014,.016,0x7d878d)
 // 東寄りの上の、白く細い灯り。
 box(5.95,-.03,y0+2.16,.84,.035,.05,0xf4f6f6);for(const t of [5.62,6.28])box(t,-.012,y0+2.16,.04,.05,.024,EDGE)
 for(const [p,q]of [[[0,0],[L,0]],[[L,0],[L,width]],[[L,width],[0,width]],[[0,width],[0,0]]])kit.collide(at(...p),at(...q),.1)
 const item=kit.end()
 // 会期だけの小屋で、写真の壁に汚れは無い。共通の外壁の汚れの模様は付けない。
 for(const m of item.group.children)part(m.material,'塗り板')
 return item
}
