// ウォータープラザマーケットプレイス東（P82）1階の北西の黒い壁。トイレの大きな図記号と、埋め込みの戸の引手。黒い縦板の壁は区域の担当の物なので作らない。
// 協会の360度実写 42（向き約202度）と 43（約176度）から、壁の角、窓の右端、南の窓の左端の3点でカメラを解いて測った。
// x は壁の北東の角（P1）からの距離 m、y は床から、d は外が負。図記号の輪郭は、双子の西の店舗棟（S74、W08）と同じ形で約1.37倍。
import * as T from './lib/three.module.min.js'
import {along} from './water-east-visit-court.js'
import {K,OUT} from './water-east-visit-kit.js'
const man=[[402,1290],[410,1262],[430,1246],[537,1246],[557,1262],[565,1290],[565,1403],[538,1403],[538,1312],[534,1312],[534,1405],[537,1580],[497,1580],[485,1405],[473,1580],[434,1580],[433,1405],[433,1312],[429,1312],[429,1403],[402,1403]]
const woman=[[606,1268],[622,1250],[645,1243],[707,1243],[730,1250],[744,1268],[763,1380],[737,1386],[718,1318],[712,1342],[746,1442],[705,1442],[697,1580],[660,1580],[652,1442],[608,1442],[641,1342],[634,1318],[617,1386],[590,1380]]
const heads=[[483,1204],[676,1201]]
// 色は西の双子の棟（W08、871番と872番）の値をそのまま使う。
const cream=0xeef0f2,plate=0x2a282b,pull=0xb4b7bb,MID=11.87
export const eastSign={x:MID,y:2.015,size:1.55}
export function eastToiletWall(k){
  along(k,'C',S=>k.zoned(OUT,()=>{
    // 面は外（d の負の側）を向く。多角形は k.flat と同じ三角形分けを、立てた面へ写す。
    const face=(poly,d,tone)=>stand(k,poly.map(([x,y])=>[S(x),y]),d,tone)
    const box=(l,r,b,h,f,q,tone,skip)=>k.box(S(l),S(r),b,h,f,q,tone,K.matte,skip)
    // 図記号の板。角は丸い。
    const c=[],h=eastSign.size/2,r=.08
    for(const [sx,sy,t]of [[1,-1,-.5],[1,1,0],[-1,1,.5],[-1,-1,1]])for(let i=0;i<=5;i++){const a=(t+i/10)*Math.PI;c.push([MID+sx*(h-r)+r*Math.cos(a),eastSign.y+sy*(h-r)+r*Math.sin(a)])}
    face(c,-.020,plate)
    for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length];k.quad([S(a[0]),a[1],0],[S(b[0]),b[1],0],[S(b[0]),b[1],-.020],[S(a[0]),a[1],-.020],plate,K.matte)}
    const at=([x,y])=>[MID+(x-582.5)*.00294,1.42+(1580-y)*.00281]
    for(const f of [man,woman])face(f.map(at),-.024,cream)
    for(const [x,y]of heads){const [X,Y]=at([x,y]);face(Array.from({length:24},(_,i)=>[X+.0865*Math.cos(i*Math.PI/12),Y+.0865*Math.sin(i*Math.PI/12)]),-.024,cream)}
    // 埋め込みの戸の引手。枠だけが明るい。
    for(const q of [[10.445,10.46,1.05,1.20],[10.53,10.545,1.05,1.20],[10.46,10.53,1.05,1.065],[10.46,10.53,1.185,1.20]])box(...q,-.010,0,pull,'k')
  }))
}
function stand(k,poly,d,tone){
  for(const t of T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[])){
    const q=t.map(i=>poly[i]),s=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])
    k.tri(...(s>0?q:[q[0],q[2],q[1]]).map(([x,y])=>[x,y,d]),tone,K.matte)
  }
}
