// P83 中庭。TOTO実例2580の平面図、竣工写真と会期中の測点。
// 外との扉は閉め、中庭から3室が見える竣工写真の状態を固定表示。
import {ceramicFixtures} from './wall-ware.js'
import * as T from './lib/three.module.min.js'
import {zincWall,zinc,ridge} from './ext-w-galva.js'

function section(xy,p,q){
  const [x,z]=xy(p),[X,Z]=xy(q),len=Math.hypot(X-x,Z-z)
  const c=(X-x)/len,s=(Z-z)/len
  const at=(a,r=0)=>[x+c*a-s*r,z+s*a+c*r]
  const pt=(a,y,r)=>{const [x,z]=at(a,r);return [x,y,z]}
  return {at,pt,len,angle:Math.atan2(s,c)}
}
// 便器の前出675mm、アプリコットP先端686mm。陶器・座・背部を分離。
function compact(kit,pottery,xy,a,b){
  const {at,len,pt}=section(xy,a,b),center=len*.5
  const ring=(y,w,d0,d1,f=1)=>Array.from({length:24},(_,i)=>{
    const t=i*Math.PI/12,x=Math.cos(t),z=Math.sin(t)
    const soft=n=>Math.sign(n)*Math.pow(Math.abs(n),f)
    return pt(center+w*soft(x),y,.043+(d0+d1+(d1-d0)*soft(z))*.5)
  })
  const form=(rows,col)=>pottery(rows.map(row=>ring(...row)),col)
  form([[0,.13,.04,.609,.67],[.026,.136,.032,.62,.64],[.245,.148,.028,.644,.76],
    [.326,.18,.021,.675,.74],[.377,.18,.021,.675,.74],[.382,.176,.024,.67,.8],
    [.383,.134,.241,.616],[.307,.107,.259,.583],[.235,.069,.291,.448],[.231,.001,.345,.346]],0xeae9e6)
  const seat=[.394,.177,.207,.68,.86]
  form([seat,[.416,.18,.203,.686,.87],[.424,.165,.212,.678,.88],[.424,.114,.265,.605],
    [.41,.111,.268,.602],[.394,.121,.25,.62],seat],0xf7f6f4)
  form([[.378,.158,.007,.21,.38],[.485,.171,.009,.225,.41],[.502,.161,.012,.204,.41],
    [.502,.022,.088,.091]],0xefeeec)
  form([[.424,.141,0,.104,.42],[.607,.152,0,.108,.32],[.63,.157,0,.117,.32],
    [.639,.155,.003,.111,.3],[.639,.001,.045,.046]],0xf2f0eb)
  kit.collide(at(center,.06),at(center,.54),.369)
}
export function courtDetail(kit,xy,wall,garden,sheet){
  const {strip,pipe}=kit,metal='鋼板',sand=0xe2cbbb
  const {pottery}=ceramicFixtures(kit,xy,(x,y,z)=>[x,y,z])
  const span=(a,b,doors=[])=>wall(b,a,doors.map(([f,d])=>[1-f,d]).reverse(),metal,2.884)
  span([310,93],[289,74])
  span([289,74],[233,134],[[.29,.737],[.613,.747],[.873,.691]])
  span([233,134],[205,143])
  span([205,143],[278,231],[[.188,.78],[.48,.761],[.821,.763]])
  span([278,231],[310,207])
  span([310,207],[319,318],[[.463,.764],[.825,.755]])
  span([435,358],[574,342])
  // 3つの開口と、面の奥に退く縁。図上の角を結ぶ。
  const fronts=[[319,318],[358,331.45],[397.6,345.1],[435,358]]
  const backs=[[305,349],[344,362.71],[383.6,376.63],[433,394]]
  for(let j=0;j<3;j++){
    const a=fronts[j],b=fronts[j+1],{at,len}=section(xy,a,b)
    const start=len-[.779,.772,.759][j]-.076
    // 外壁と同じ、めっき鋼板の壁。開口の両脇に二本組の折り目が立つ。
    const core=0x767b80,HEAD=2.5,w=zincWall(sheet,xy(b),xy(a)),l=len-start,face=.058
    strip(at(0),at(start),null,2.884,.11,core,'普通',true)
    strip(at(start),at(len-.076),HEAD,2.884,.11,core)
    strip(at(len-.076),at(len),null,2.884,.11,core,'普通',true)
    for(const [p,q,y]of [[l,len,.02],[.076,l,HEAD],[0,.076,.02]])w.plate(zinc,p,q,y,2.884,face)
    w.quad(ridge,8,[l,0,-face],[l,0,face],[l,HEAD,face],[l,HEAD,-face]);w.quad(ridge,8,[.076,0,face],[.076,0,-face],[.076,HEAD,-face],[.076,HEAD,face])
    w.seam(l+.075,.02,2.884,face);if(len-l>.3)w.seam(len-.075,.02,2.884,face)
    const frame=section(xy,backs[j],a)
    kit.slab([a,b,backs[j+1],backs[j]].map(xy),.001,.008,0xa49f98)
    // 内装面。手前は金属の小口を残す。
    strip(frame.at(.052,.043),frame.at(frame.len-.053,.043),.01,2.874,.018,sand)
    const back=section(xy,backs[j],backs[j+1])
    strip(back.at(.03,-.061),back.at(back.len-.038,-.061),.006,2.875,.018,sand)
    const end=section(xy,b,backs[j+1])
    strip(end.at(.048,.043),end.at(end.len-.041,.043),.01,2.876,.018,sand)
    compact(kit,pottery,xy,backs[j],a)
  }
  const styled=section(xy,[435,358],[574,342])
  // 鏡は分離した3面。上部に球、下端に独立の棚。
  for(const x of [455.3,470.5,485.7]){
    const m=(x-435)/139*styled.len
    const segment=(w,l,h,z,d,c)=>strip(styled.at(m-w/2,z),styled.at(m+w/2,z),l,h,d,c)
    // 折り目の間の縦長の鏡。上に明かりの球が2つ、下に浅い棚。
    const w=zincWall(sheet,xy([574,342]),xy([435,358])),c=w.L-m
    w.box([.60,.61,.62],c-.205,c+.205,.965,1.965,.058,.074);w.plate([.30,.31,.31],c-.196,c+.196,.975,1.955,.0755,5)
    segment(.41,.945,.957,-.135,.15,0x9a9c9d);segment(.41,1.965,2.03,-.085,.05,0xb4b6b7)
    for(const d of [-.105,.105]){
      const [x,y,z]=styled.pt(m+d,1.985,-.15)
      kit.mesh(new T.SphereGeometry(.056,14,10).translate(x,y,z),'普通',0xf9f6eb)
    }
  }
  // 植え込みの縁は、床と同じ色味のない灰色のコンクリート（TOTO 2580、映像46秒と55秒）。
  const beige=0x9d9b98
  const cuts={3:[.155,.827],6:[.046,.237],7:[.074,.444],9:[.17,.605],10:[.063,.477]}
  for(let i=1;i<11;i++){
    const a=garden[i-1],b=garden[i]
    const at=t=>a.map((v,j)=>v+t*(b[j]-v))
    const [s,t]=cuts[i]??[0,0]
    if(s>0){
      strip(a,at(s),null,.781,.159,beige,'普通',true)
      strip(at(s),at(t),null,.641,.159,beige,'普通',true)
    }
    strip(at(t),b,null,.781,.159,beige,'普通',true)
  }
  // 折れ壁の縁に設置したステンレスの手洗いと弓形水栓。
  for(const [p,q,n]of [
    [[341,134.4],[358.5,133.1],1],[[375.5,189],[377,171],1],
    [[373,266.8],[404,267.8],2],[[508.8,293.2],[524.3,284.6],1],[[545.1,275.6],[560.6,281.2],1]
  ]){
    const {at,pt,len}=section(xy,p,q)
    const orient=p[0]<362||p[0]===375.5?1:-1
    const bar=(a,b,z,d,y,h,c)=>strip(at(a,z),at(b,z),y,h,d,c)
    // 浅いステンレスの皿。縁は植え込みの縁とほぼ同じ高さ。
    const tray=0xa9adb0
    bar(0,len,0,.39,.70,.742,0x8d9194)
    bar(0,len,.198,.012,.70,.796,tray)
    bar(0,len,-.198,.012,.70,.796,tray)
    for(const x of [0,len])bar(x-.006,x+.006,0,.404,.70,.796,tray)
    kit.collide(at(0),at(len),.397)
    for(let j=0;j<n;j++){
      const x=len*(j+.5)/n
      const tube=(v,w)=>pipe(v,w,.0115,0xb4b8ba,'普通',10)
      let last=pt(x,.801,-.185*orient)
      for(let k=0;k<=12;k++){
        const a=k*Math.PI/12
        const next=pt(x,.919+.102*Math.sin(a),(-.081-.103*Math.cos(a))*orient)
        tube(last,next);last=next
      }
      tube(last,pt(x,.884,.022*orient))
      pipe(pt(x,.742,.018),pt(x,.745,.018),.027,0x494643,'普通',16)
    }
  }
}
