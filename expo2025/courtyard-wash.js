// P83 中庭。TOTO実例2580の平面図、竣工写真と会期中の測点。
// 外との扉は閉め、中庭から3室が見える竣工写真の状態を固定表示。
import {ceramicFixtures} from './wall-ware.js'
import * as T from './lib/three.module.min.js'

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
export function courtDetail(kit,xy,wall,garden){
  const {strip,pipe}=kit,metal='鋼板',silver=0xc1c6c7,sand=0xe2cbbb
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
    strip(at(0),at(start),null,2.884,.11,silver,metal,true)
    strip(at(start),at(len),2.39,2.884,.11,silver,metal)
    strip(at(len-.076),at(len),null,2.39,.11,silver,metal,true)
    for(const x of [0,start,len-.079])strip(at(x,-.076),at(x+.03,-.076),null,2.4,.053,0xc5c7c7,metal)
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
    const segment=(w,l,h,z,d,c)=>strip(styled.at(m-w/2,z),styled.at(m+w/2,z),l,h,d,c,metal)
    segment(.448,.93,1.99,-.133,.061,0xacb1b2)
    segment(.42,.969,1.962,-.166,.012,0x737c86)
    segment(.458,.93,.96,-.193,.196,0xa8abac)
    for(const d of [-.157,0,.157]){
      const [x,y,z]=styled.pt(m+d,1.88,-.213)
      kit.mesh(new T.SphereGeometry(.049,10,8).translate(x,y,z),'普通',0xf9f6eb)
    }
  }
  // 航空写真の外周と室の折点の間にだけ屋根を延長。
  const border=[[310,93],[333,56],[414,60],[420,87],[397,87],[339,116],[350,144],
    [318,169],[330,234],[346,252],[387,256],[439,329],[521,266],
    [572,283],[610,347],[577,376],[574,342],[435,358],[319,318],[310,207],
    [278,231],[205,143],[233,134],[289,74]]
  const roof=border.map(xy)
  kit.slab(roof,2.885,2.96,0xa6a9a9,metal)
  // 折板の山を多角形の交点で止める。谷間の開口をまたがない。
  const l=Math.min(...roof.map(([x])=>x)),r=Math.max(...roof.map(([x])=>x))
  for(let x=l+.041;x<r;x+=.171){
    const ends=[]
    for(let i=0;i<roof.length;i++){
      const [u,v]=roof[i],[a,b]=roof[(i+1)%roof.length]
      if((x>=u&&x<a)||(x>=a&&x<u))ends.push(v+(b-v)*(x-u)/(a-u))
    }
    ends.sort((a,b)=>a-b)
    for(let j=1;j<ends.length;j+=2){
      const low=ends[j-1]+.035,high=ends[j]-.035
      if(high-low<.07)continue
      strip([x,low],[x,high],2.824,2.887,.073,0xb4b6b6,metal)
      strip([x,low],[x,high],2.96,3.012,.073,0xbabcbc,metal)
    }
  }
  const beige=0xbcb3a8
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
    const bar=(a,b,z,d,y,h,c)=>strip(at(a,z),at(b,z),y,h,d,c,metal)
    bar(0,len,0,.365,.64,.665,0x6b6d6d)
    bar(0,len,.187,.024,.645,.806,silver)
    bar(0,len,-.187,.024,.645,.806,silver)
    for(const x of [0,len])bar(x-.012,x+.012,0,.392,.645,.807,silver)
    kit.collide(at(0),at(len),.397)
    for(let j=0;j<n;j++){
      const x=len*(j+.5)/n
      const tube=(v,w)=>pipe(v,w,.0115,silver,metal,10)
      let last=pt(x,.801,-.185*orient)
      for(let k=0;k<=12;k++){
        const a=k*Math.PI/12
        const next=pt(x,.919+.102*Math.sin(a),(-.081-.103*Math.cos(a))*orient)
        tube(last,next);last=next
      }
      tube(last,pt(x,.884,.022*orient))
      pipe(pt(x,.665,.018),pt(x,.668,.018),.027,0x494643,metal,16)
    }
  }
}
