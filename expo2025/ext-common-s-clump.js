// 共通の手本「細い幹が根元から何本も立つ木」と「細い若木」。幹と枝の節だけを作り、葉と樹皮は会場の木と同じ仕組み（measured-canopy.js の plant）が付ける。
// 根拠: 公式VR 647・649（トイレ5の前の植木箱と棟の奥）。本数と交わり方は写真の見え方からの近似。樹種は未確認。
import {random} from './measured-canopy.js'
function frame(seed,low){
  const parent=[],xyz=[],girth=[],light=[]
  return {put(p,x,y,z,w,l=0){parent.push(p);xyz.push(x,y,z);girth.push(w);light.push(l);return parent.length-1},
    done:()=>({n:parent.length,parent:Int16Array.from(parent),xyz:Float32Array.from(xyz),r:Float32Array.from(girth),light:Float32Array.from(light),id:seed,low})}
}
// 株立ち。stems 本が半径 foot の中から出て、交わりながら半径 spread まで開く。bare（0〜1）より下には枝も葉も付かない。
export function clump(seed,top,{stems=13,foot=.27,spread=.80,bare=.56}={}){
  const r=random(seed),{put,done}=frame(seed,top*bare)
  for(let i=0;i<stems;i++){
    // 根元と梢の向きを別に決め、幹どうしを交わらせる。
    const a=i*2.39996+r()*.5,q=foot*Math.sqrt((i+.5)/stems),b=a+(r()-.5)*2.6,o=spread*(.30+.70*r()),h=top*(.80+.20*r()),w=.013+.007*r()
    const x0=q*Math.cos(a),z0=q*Math.sin(a),x1=o*Math.cos(b),z1=o*Math.sin(b)
    const at=t=>[x0+(x1-x0)*t**1.12+.025*Math.sin(t*6+i),h*t,z0+(z1-z0)*t**1.12+.025*Math.cos(t*5+i*2)]
    let last=put(-1,x0,-.05,z0,w*1.15),spin=r()*6.283
    for(let k=1;k<=8;k++){
      const t=k/8,[x,y,z]=at(t);last=put(last,x,y,z,Math.max(.005,w*(1-.72*t)),k===8?.6:0)
      if(t<bare)continue
      for(let j=0;j<2;j++){
        spin+=2.39996;const l=(.30+.26*r())*(1.15-.35*t)*top/3.4,u=Math.cos(spin),v=Math.sin(spin),e=l*(.15+.4*r())
        const m=put(last,x+u*l*.5,y+e*.6,z+v*l*.5,.0055);put(m,x+u*l,y+e,z+v*l,.0035,.42)
        const g=spin+(j?1:-1)*(.6+.4*r());put(m,x+u*l*.5+Math.cos(g)*l*.4,y+e*.7,z+v*l*.5+Math.sin(g)*l*.4,.0035,.34)
      }
    }
  }
  return done()
}
// 細い若木。1本の幹がまっすぐ立ち、短い枝が斜め上へ出る。梢の先は枝がない。
export function whip(seed,top,{bare=.38,spread=.72}={}){
  const r=random(seed),{put,done}=frame(seed,top*bare)
  let last=put(-1,0,-.05,0,.030),spin=r()*6.283
  const n=15
  for(let k=1;k<=n;k++){
    const t=k/n,y=top*t,x=.05*Math.sin(t*4+seed),z=.05*Math.cos(t*3+seed);last=put(last,x,y,z,Math.max(.006,.028*(1-.82*t)),k===n?.6:0)
    if(t<bare||t>.95)continue
    const s=t<.72?Math.min(1,(t-bare)/.12+.55):Math.max(.12,1-(t-.72)/.20)
    for(let j=0;j<3;j++){
      spin+=2.39996;const l=spread*s*(.65+.5*r()),u=Math.cos(spin),v=Math.sin(spin),e=l*(.75+.45*r())
      const m=put(last,x+u*l*.5,y+e*.42,z+v*l*.5,.007);put(m,x+u*l,y+e,z+v*l,.004,.42)
    }
  }
  return done()
}
