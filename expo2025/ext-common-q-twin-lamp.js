// 「平たい四角の灯2つ」で描かれていた柱のうち、協会の360度実写で灯具の形が見えた7本の形（共通部品Q）。
// 柱の位置と腕の向きは測量点群の値（model/fixtures.json）のまま。灯具の寸法と向きは 562・564・567・621・688・689・863番からの読み取り。
// [元のX,元のZ,柱の高さ,形]
const spots=[
  [-327.884,-95.12,4.7,'筒'],[-330.32,-86.44,4.7,'筒'],[-334.353,-68.973,4.7,'筒'],[-335.92,-61.051,4.7,'筒'],
  [271.481,-206.62,4.87,'角2'],[285.384,-185.656,4.7,'角1'],[-86.008,45.157,3.48,'三段']
]
// 描く時の行だけを差し替える。型の番号は 11〜14
const kinds=['筒','角2','角1','三段']
export const lampRow=q=>{const s=q[3]===7&&spots.find(s=>s[0]===q[0]&&s[1]===q[2]);return s?[q[0],s[2],q[2],11+kinds.indexOf(s[3]),q[4]]:q}
// 3Dに無かった1本。717番の立ち位置を、リングの柱4本と点群の値がある灯の柱4本で解き（8件、残差0.41度以内）、方位と足元までの距離で置いた
export const extraTwin=[[-332.43,4.7,-77.69,11,-1.34]]
export const SLIM={11:.09,12:.095,13:.095,14:.09}
export const SILVER=0x9aa1a5
// 根元は座板の無い丸い太い管（径.155）で、約1.87mから上が細い。途中の.55〜1.05mに点検の蓋、足元に濃い帯（716・717・863番）
export function twinPole(round,V,x,foot,z,h,d,k,screw){
  const up=(a,b,w,c=k)=>round.bar(V(x,foot+a,z),V(x,foot+b,z),w,c)
  up(0,1.85,.155);up(1.85,1.89,.142);up(1.89,h,d);up(0,.13,.158,0x1b1d1f)
  if(k!==SILVER){up(.55,1.05,.1575);const r=Math.hypot(x,z);for(const y of [.565,1.035])round.bar(V(x-x/r*.076,foot+y,z-z/r*.076),V(x-x/r*.081,foot+y,z-z/r*.081),.016,screw)}   // ねじはリングの側
}
export function twinLamp(type,x,top,z,a,{V,strut,torch,round,glass,shine,colors:{shade,dark,steel}}){
  const dx=Math.cos(a),dz=Math.sin(a),WHITE=0xd4d6d4,WARM=0xfff0d8
  // 点 o から向き e の筒
  const tube=(o,e,l,d,k,open=WARM)=>{const p=o.clone().addScaledVector(e,-l/2),q=o.clone().addScaledVector(e,l/2);round.bar(p,q,d,k);if(open)glass.bar(q,q.clone().addScaledVector(e,.003),d*.86,open);return q}
  // 四角い投光器。向き e、下を向くほど正の角
  const slabLamp=(o,yaw,down)=>{
    const e=V(Math.cos(yaw)*Math.cos(down),-Math.sin(down),Math.sin(yaw)*Math.cos(down)),at=k=>o.clone().addScaledVector(e,k)
    const put=(k,l,h,w,c)=>{const p=at(k);strut(p.x,p.y,p.z,l,h,w,c,-yaw,0,-down)}
    put(0,.055,.27,.24,dark);for(let i=-3;i<4;i++){const p=at(-.035),s=i*.032;strut(p.x-Math.sin(yaw)*s,p.y,p.z+Math.cos(yaw)*s,.035,.21,.006,shade,-yaw,0,-down)}
    put(.0285,.003,.19,.18,0x8b8a86);const f=at(.05);shine(f.x,f.y,f.z,7.5,Math.cos(yaw),Math.sin(yaw),.05,1.05)
    for(const s of [-1,1])torch.bar(V(o.x-Math.sin(yaw)*s*.128,o.y,o.z+Math.cos(yaw)*s*.128),V(o.x-Math.sin(yaw)*s*.128,top+.06,o.z+Math.cos(yaw)*s*.128),.016,shade)
  }
  if(type===11){
    torch.bar(V(x-dx*.165,top-.05,z-dz*.165),V(x+dx*.165,top-.05,z+dz*.165),.018,dark)
    for(const s of [-1,1]){
      const e=V(dx*s*.41,-.912,dz*s*.41).normalize(),q=tube(V(x+dx*s*.217,top-.1,z+dz*s*.217),e,.245,.068,dark)
      shine(q.x,q.y-.01,q.z,8.28,dx*s,dz*s,.03,.9)
    }
  }else if(type===12){
    strut(x,top+.02,z,.74,.09,.09,dark,-a);torch(x,top-.03,z,.1,.08,.1,dark)
    slabLamp(V(x-dx*.3,top+.24,z-dz*.3),Math.atan2(-.65,-.75),.6);slabLamp(V(x+dx*.3,top+.24,z+dz*.3),Math.atan2(.2,.98),.6)
    // 北を向く白いカメラと箱
    const c=Math.atan2(-.976,.218),n=k=>[x+Math.cos(c)*k,z+Math.sin(c)*k],y=top-2.1
    strut(n(.1)[0],y,n(.1)[1],.1,.16,.13,WHITE,-c);tube(V(n(.3)[0],y+.02,n(.3)[1]),V(Math.cos(c),-.12,Math.sin(c)).normalize(),.26,.095,WHITE,0x1a1c1e)
    round(n(.2)[0],y-.12,n(.2)[1],.1,.13,.1,WHITE);for(const h of [-.05,.05])torch(x,y+h,z,.104,.012,.104,steel)
  }else if(type===13){
    strut(x+dx*.17,top+.02,z+dz*.17,.44,.05,.08,dark,-a);torch(x,top-.03,z,.1,.08,.1,dark)
    slabLamp(V(x+dx*.32,top+.23,z+dz*.32),Math.atan2(.94,-.35),.5);slabLamp(V(x+dx*.06,top+.23,z+dz*.06),Math.atan2(.1,-.99),.5)
    // 西に張り出す丸いカメラ
    const y=top-1.1;strut(x-.095,y,z,.09,.3,.14,WHITE);torch.bar(V(x-.13,y+.03,z),V(x-.27,y+.03,z),.035,WHITE);torch.bar(V(x-.27,y+.045,z),V(x-.27,y-.08,z),.045,WHITE)
    round(x-.27,y-.12,z,.13,.09,.13,WHITE);round(x-.27,y-.2,z,.19,.09,.19,WHITE);round(x-.27,y-.265,z,.14,.05,.14,shade);round(x-.27,y-.3,z,.1,.03,.1,0x15171a)
    for(const h of [-.11,.11])torch(x,y+h,z,.104,.012,.104,steel)
  }else{
    // 上へ向く灰色の筒が3段、その手前に黒い箱と、下を向く灯
    const e=V(.8,.37,-.47).normalize();torch(x,top+.2,z,.04,.42,.04,SILVER)
    for(const [h,l,s]of [[.5,.27,.03],[.31,.25,.02],[.13,.24,.02]]){const o=V(x+e.x*s,top+h,z+e.z*s);tube(o,e,l,.165,steel,0x55524c);round.bar(o.clone().addScaledVector(e,.035),o.clone().addScaledVector(e,.043),.171,shade)}
    const c=Math.atan2(.777,.63);strut(x+.07,top+.23,z+.086,.1,.09,.16,dark,-c);strut(x+.1023,top+.275,z+.126,.004,.012,.165,steel,-c)
    const q=tube(V(x+.075,top+.1,z+.09),V(.25,-.93,.3).normalize(),.17,.13,steel);shine(q.x,q.y-.01,q.z,6,.63,.777,.03,.9)
    round(x,top-.09,z,.115,.24,.115,SILVER)
  }
}
