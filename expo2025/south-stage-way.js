// E15の足元の通行だけを分ける。形状や画像を読み込まずに、起動直後の歩行判定から使う。
import {main,back,bridge,sideSteps,frontSteps,boxes,inside,toStage,toBuilding,chain,southChain,sign,lawnNorth,lawnSouth,edgeAt} from './south-stage-plan.js'
function nearChain(p,q,r){return near(chain,p,q,r)||near(southChain,p,q,r)}
function near(chain,p,q,r){
 for(let i=1;i<chain.length;i++){
  const [a,b]=chain[i-1],[A,B]=chain[i],l=(A-a)**2+(B-b)**2,t=Math.max(0,Math.min(1,((p-a)*(A-a)+(q-b)*(B-b))/l))
  if(Math.hypot(p-a-(A-a)*t,q-b-(B-b)*t)<r)return true
 }
}
// 足元の通行。false:通れない undefined:従来の判定に任せる 数値:その高さの床。
// 舞台・橋掛り・階段は演者と関係者だけの区域（利用ガイド p.10）。割石と柵の内側も客は入らない。
const steps=[[frontSteps.p-.75,frontSteps.p+.75,-4.3,frontSteps.q],[sideSteps.p-1.6,sideSteps.p,sideSteps.q-.75,sideSteps.q+.75]]
const pillars=[[42.42,12.34],[47.2,12.79],[42.81,22.18],[36.3,21.98],[37.39,7.22]]
export function southStageAccess(x,z,eye=1.6){
 const [p,q]=toStage(x,z)
 if(p< -20||p>15||q< -9||q>12)return
 const r=.32
 if(inside([[main[0],main[2]],[main[1],main[2]],[main[1],main[3]],[main[0],main[3]]],p,q,r))return false
 if(inside([[back[0],back[2]],[back[1],back[2]],[back[1],back[3]],[back[0],back[3]]],p,q,r)||inside(bridge,p,q,r))return false
 for(const [a,A,b,B] of steps)if(p>a&&p<A&&q>b&&q<B)return false
 for(const [a,b,w,d,,t] of boxes){const C=Math.cos(t),S=Math.sin(t),u=(p-a)*C+(q-b)*S,v=(q-b)*C-(p-a)*S;if(Math.abs(u)<w*.5+r&&Math.abs(v)<d*.5+r)return false}
 // 西と南の割石・敷石。
 if(q>-3&&q<Math.max(7,p>-4.62?edgeAt(lawnSouth,p):0)&&p>-4.62&&p<4.2)return false
 // 芝生際の鎖と名称柱。
 if(nearChain(p,q,.27)||Math.hypot(p-sign[0],q-sign[1])<.52)return false
 // 芝生。広場側は鎖で仕切られ、通路は西の端を回る。
 if(p> -19.2&&p< -4.6&&q>edgeAt(lawnNorth,p)&&q<edgeAt(lawnSouth,p))return false
 const [u,w]=toBuilding(p,q)
 for(const [a,b] of pillars)if(Math.hypot(u-a,w-b)<.2+r)return false
 // ギャラリーEASTの西のガラス面。演者の出入口で、客は通さない。
 if(w>1.6&&w<12.2&&Math.abs(u-32.392+(w-1.94)*.0455)<r)return false
 // 旧い舞台の箱が塞いでいた北と北西の広場。
 if(p>-7.2&&p<5.2&&q>-6.6&&q<=-2.8&&!(p>4.4&&q>-3.2))return 0
}
