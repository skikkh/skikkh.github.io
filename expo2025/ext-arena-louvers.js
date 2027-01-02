// 円形の広場の裏、芝の擁壁の前に並ぶ、設備を囲う黒い縦格子の囲い。FOH棟の西に3つ、東に4つ。
// 協会の360度実写5地点（300-2、308-1、312-2・4、313-4、314-1）から。立ち位置は柄入りの塀の支柱7〜10本へ合わせて解いた（残差0.12度以下）。
// 大阪市の2025年の空中写真でも、同じ所に白い室外機の列が写る。東の端の1つだけは、端が白い囲いに隠れるため空中写真の列の端に合わせた。
import {at,rings} from './arena-back-plan.js'
const rad=Math.PI/180
// 棟の軸からの角度（度）。負は西。
const yards=[[-16.9,-13.8],[-20.9,-17.6],[-25.4,-21.75],[11.3,14.55],[14.9,18.05],[18.75,20.8],[21.5,26.4]]
const back=rings.turf+.06,front=77.8,low=.05,top=1.6,high=1.75
const black=0x34373d,frame=0x24262a,deep=0x17191c,unit=0xd2d3d2
export function arenaLouvers(kit,near){
  // 囲いの正面はまっすぐ。両端の角を結ぶ線に沿って a（角度）を割り振り、r は正面からの出入り。
  let S,E,s0,e0
  const p=(r,a,y)=>{const t=(a-s0)/(e0-s0),dx=E[0]-S[0],dy=E[1]-S[1],w=Math.hypot(dx,dy);return [S[0]+dx*t+dy/w*(r-front),y,S[1]+dy*t-dx/w*(r-front)]}
  const both=(a,b,c,d,colour)=>{kit.quad('paint',a,b,c,d,colour);kit.quad('paint',b,a,d,c,colour)}
  // 角度 s から e まで。r の位置に、外側へ out だけ出た帯。
  const band=(s,e,r,y,Y,colour)=>both(p(r,s,y),p(r,e,y),p(r,e,Y),p(r,s,Y),colour)
  for(const [s,e]of yards){
    s0=s;e0=e;S=at(front,s*rad);E=at(front,e*rad)
    const m=1/(front*rad),wide=(e-s)/m,n=Math.max(4,Math.round(wide/.54))
    band(s,e,front-.03,low,top,deep)
    for(const a of [s,e])both(p(back,a,low),p(front,a,low),p(front,a,high),p(back,a,high),frame)
    // 上下と中ほどの枠、板ごとの縦枠。中央の1本は太い。
    for(const [y,Y]of [[low,low+.05],[.86,.90],[top-.045,top]])band(s,e,front+.006,y,Y,frame)
    for(let i=0;i<=n;i++){
      const a=s+(e-s)*i/n,w=(i===0||i===n||i===n>>1?.06:.03)*m
      band(Math.max(s,a-w),Math.min(e,a+w),front+.008,low,top,frame)
      if(i===n||!near)continue
      // 縦の桟。約6cmごと。
      const step=(e-s)/n
      for(let j=1;j<9;j++){const c=a+step*j/9;kit.quad('paint',p(front-.028,c-.016*m,low),p(front,c,low),p(front,c,top),p(front-.028,c-.016*m,top),black);kit.quad('paint',p(front,c,low),p(front-.028,c+.016*m,low),p(front-.028,c+.016*m,top),p(front,c,top),black)}
    }
    // 囲いの中の白い室外機。上の面が空中写真に、上の縁が308に写る。
    const k=Math.max(2,Math.floor((wide-.6)/1.15))
    for(let i=0;i<k;i++){
      const a=s+(.4+(wide-.8)*i/k)*m,b=a+.95*m,r=76.75,R=77.15,h=1.66
      both(p(r,a,h),p(r,b,h),p(R,b,h),p(R,a,h),unit)
      both(p(R,a,1.2),p(R,b,1.2),p(R,b,h),p(R,a,h),unit);both(p(r,a,1.2),p(R,a,1.2),p(R,a,h),p(r,a,h),unit);both(p(r,b,1.2),p(R,b,1.2),p(R,b,h),p(r,b,h),unit)
    }
  }
}
