// 51357381・大成ロテック俯瞰・場内案内の歩行帯。局所 t,q。車室・出庫ゲートは含めない。
export function eastLotWalk229(t,q){
 if(q<276.31||q>387.96||t< -120.18||t> -28.38)return false
 // 東端の出庫機器と車列の間。黒い柵の手前で止め、端の斜線帯は含めない。
 if(t>=-52.44&&t<=-36.31&&q<=278.53||t>=-38.81&&t<=-36.31&&q<=357.37)return true
 if(q<279.22)return false
 // 北へ続く連絡上屋から、横一列の車室の奥を通る黄線。柵の切れ目は駐輪側だけに抜ける。
 if(t<=-114.88&&q<=364.99)return true
 if(q>363.5&&t<=-104.62&&Math.abs(q-365.14-(t+120.06)*12.55/14.73)<1.41)return true
 if(t>=-105.99&&q>=376.42&&q<=378.16)return true
 if(t>=-62.02&&t<=-61.03&&q>=378.1&&q<=387.82)return true
 if(q<288.7||q>362.04)return false
 // 島の間を横断できるのは南端の白線二本の内側だけ。三島を貫く車路は開けない。
 if(q>=289.39&&q<=291.43&&t>=-93.51&&t<=-56.03)return true
 const x=t< -84?-93.51:t< -65?-74.84:-56.03,d=t-x
 if(q>=291.78)return Math.abs(d)<=1.51
 // 縁石の内側。西の島は車寄せからの白い横断帯と接続。
 return (x===-93.51&&t>=-95.4&&t<=-91&&q<289.64)||
  (d/(x===-93.51?6.55:6.69))**2+((q-291.78)/2.82)**2<=1
}
// 格子を越える通路の高さは既存の data.js の apronPastGrid と approachHeight を共用。
export function eastApron(x,z){
 if(x<=790||x>881.5||z< -426||z> -253)return false
 const a=x-556.63,b=z+147.41,t=-.77591*a-.63085*b,q=.63085*a-.77591*b
 if(eastLotWalk229(t,q))return true
 if(x>826.1||z< -337)return false
 return (t>=-114.3&&t< -52.2&&q>=266.35&&q<=279.3)||
  (t>=-93.9&&t< -52.2&&q>279.3&&q<282.85)||
  (t>=-95.4&&t<=-91&&q>279.3&&q<289.6)||
  (t>=-120.18&&t< -114.3&&q>=239&&q<=279.3)||
  (t>=-118.8&&t< -101&&Math.abs(t+q-121.87)<3.3&&q>=223&&q<=240)
}
// 513573_dem_6697.gml の乗降場と取付道路を独立に近似。
// 敷地外は既存標高へすり付ける。x,q は東広場の局所座標。
export const columns=[-140,-136.88,-133.56,-126.42,-122.1,-117.15,-108,-97,-85,-73,-64.28,-61.18,-56,-49,-43.86,-41,-33.9,-30.1,-28,-15.7,-12.6]
export const rows=[199,204.64,207.87,211.1,213.8,215.09,220.1,225.6,229.47,232.16,239.4,248,264,271.44,282.94,292.84,298.1,312.8,359.6,380.8,391.6,394.5]
const heights=rows.map(q=>columns.map(x=>{
 // 513573 DEM。旧北端 q=298.1 の強制的な落ち込みを駐輪場の外へ送る。
 // 既設車寄せ・団体通路を保ち、北側と出庫口の路面をつなぐ。
 if(x>=-28&&q<=239.4)return 0
 // 出口手前は前の -33.9〜-28 の端部勾配を保つ。
 if(x===-30.1&&q<=239.4){
  const edge=-33.9,s=Math.min(1,Math.max(0,(q-213.8)/18.36))
  const a=Math.max(0,.00897584*edge+.00675038*q-.229983),b=.00850138*edge+.00673936*q+.577153
  return q<=199?0:(a+(b-a)*s)*2.1/5.9
 }
 if(q>292.84){
  if(x<=-136.88||x>=-12.6||q>=394.5)return 0
  const old=x>=-122.1 ? .00850138*x+.00673936*292.84+.577153:Math.max(0,.00897584*x+.00675038*292.84-.229983)
  const west=x< -122.1
  const h=west?Math.max(0,.224-(q-312.8)*.0025+(x+126.42)*.018):
   (q<=312.8?1.69:q<=359.6?1.62:q<=380.8?1.69:1.60)+.0038*(x+122.1)
  return q<312.8?old+(h-old)*(q-292.84)/(312.8-292.84):h
 }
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
 if(x<660||x>920||z< -480||z> -209)return 0
 const a=x-556.63,b=z+147.41
 if(x<703)return x<683&&z>=-285&&z<=-264?stationRise(-cos*a-sin*b,sin*a-cos*b):0
 return apronHeight(-cos*a-sin*b,sin*a-cos*b)
}
