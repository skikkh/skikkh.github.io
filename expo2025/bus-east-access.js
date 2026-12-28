// 既存の東端 x=790 で分断される乗降場内の通路だけを対象にする。
// 格子を越える乗降場の角は data.js で処理する。柵・柱の判定は残す。
export function eastApron(x,z){
 if(x<=790||x>826.1||z< -337||z> -253)return false
 const a=x-556.63,b=z+147.41,t=-.77591*a-.63085*b,q=.63085*a-.77591*b
 return (t>=-114.3&&t< -52.2&&q>=266.35&&q<=279.3)||
  (t>=-93.9&&t< -52.2&&q>279.3&&q<282.85)||
  (t>=-95.4&&t<=-91&&q>279.3&&q<289.6)||
  (t>=-120.18&&t< -114.3&&q>=239&&q<=279.3)||
  (t>=-118.8&&t< -101&&Math.abs(t+q-121.87)<3.3&&q>=223&&q<=240)
}
// 513573_dem_6697.gml の乗降場と取付道路を独立に近似。
// 敷地外は既存標高へすり付ける。x,q は東広場の局所座標。
export const columns=[-140,-136.88,-133.56,-126.42,-122.1,-117.15,-108,-97,-85,-73,-64.28,-61.18,-56,-49,-43.86,-41,-33.9,-28]
export const rows=[199,204.64,207.87,211.1,213.8,215.09,220.1,225.6,229.47,232.16,239.4,248,264,271.44,282.94,292.84,298.1]
const heights=rows.map(q=>columns.map(x=>{
 const road=Math.max(0,.00897584*x+.00675038*q+6.870017-7.1)
 const apron=.00850138*x+.00673936*q+7.677153-7.1
 const ramp=q<=213.8?0:Math.min(1,(q-213.8)/18.36)
 const terrace=q>=215.09&&x<=-64.28?1:0
 const share=x>=-122.1?Math.max(ramp,terrace):0
 const core=road+(apron-road)*share
 return x<=columns[0]||x>=columns.at(-1)||q<=rows[0]||q>=rows.at(-1)?0:core
}))
export function apronHeight(x,q){
 if(x<=columns[0]||x>=columns.at(-1)||q<=rows[0]||q>=rows.at(-1))return 0
 const i=columns.findLastIndex(n=>n<=x),j=rows.findLastIndex(n=>n<=q)
 const u=(x-columns[i])/(columns[i+1]-columns[i]),v=(q-rows[j])/(rows[j+1]-rows[j])
 const a=heights[j][i],b=heights[j][i+1],c=heights[j+1][i],d=heights[j+1][i+1]
 return u+v<=1?a+(b-a)*u+(c-a)*v:d+(b-d)*(1-v)+(c-d)*(1-u)
}
const angle=Math.atan2(.63085,.77591),cos=Math.cos(angle),sin=Math.sin(angle)
// 二連カルバートの駅側。gate-approach.js の舗装上端 .5+.012+.023/2 から
// 駅裏の舗装 .009 へ。両側の三角形は歩道・広場の高さまで下げる。
export function stationRise(t,q){
 if(t< -18.4001||t>=1||q<=167.25||q>=174.7)return 0
 return .5145*Math.min(1,(1-t)/19.4,(q-167.25)/.28,(174.7-q)/.28)
}
export function approachHeight(x,z){
 if(x<660||x>855||z< -365||z> -209)return 0
 const a=x-556.63,b=z+147.41
 if(x<703)return x<683&&z>=-285&&z<=-264?stationRise(-cos*a-sin*b,sin*a-cos*b):0
 return apronHeight(-cos*a-sin*b,sin*a-cos*b)
}
