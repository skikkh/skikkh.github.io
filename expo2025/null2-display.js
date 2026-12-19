// 図像そのものは使用しない。円板1、3、6、5の順。2と4は鞍型の鏡。
import {centre} from './null2-records.js'
const ids=[0,2,5,4]
const clamp=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
function sample(track,t){
  let a=0,b=track.length-1
  if(t<=track[0][0])return track[0][1]
  if(t>=track[b][0])return track[b][1]
  while(b>a+1){
    const i=(a+b)>>1
    if(track[i][0]<=t)a=i
    else b=i
  }
  return mix(track[a][1],track[b][1],(t-track[a][0])/(track[b][0]-track[a][0]))
}
// 昼の実写の円板中央付近の平均値。露出差を含むため輝度の絶対値には換算しない。
const daylight=rows=>rows.map(([stamp,r,g,b])=>{
  const peak=Math.max(1,r,g,b)
  return [stamp/100,[...[r,g,b].map(v=>1.36*(v/peak)**2.05),clamp((peak-10)/212)]]
})
const main=daylight([
 [177,147,105,73],[397,132,87,51],[503,102,65,49],[610,131,92,89],
 [721,126,98,95],[811,148,118,123],[997,108,100,122],[1050,108,102,127],
 [1104,86,83,105],[1161,74,73,95],[1213,64,65,86],[1443,69,68,80],[1529,60,59,71],
 [1660,57,52,60],[1801,82,62,80],[1911,78,52,70],[2100,77,48,65],
 [2290,82,42,63],[2510,99,48,72],[2620,98,41,68],[4087,73,43,62],
 [4193,85,38,61],[4361,69,38,52]
])
const lower=daylight([
 [177,60,40,56],[397,72,36,53],[503,85,51,66],[721,132,95,103],
 [811,146,108,117],[997,108,100,122],[1050,108,102,127],[1104,86,83,105],
 [1161,74,73,95],[1213,64,65,86],[1443,64,68,84],[1529,66,69,86],[1660,57,52,60]
])
const west=daylight(centre)
const grey=daylight([[0,64,65,86]])[0][1]
const positions=[0,1,2]
function colour(h,s,alpha){
  const saturation=clamp(s/8)
  return [...positions.map(i=>{
    const f=clamp(Math.abs(((h/10+6-i*2)%6)-3)-1)
    return 1.47*(1-saturation*(1-f))**1.68
  }),alpha]
}
function nightSeries({frames,led}){
  return led.map(row=>row.map(([h,s,l],i)=>{
    const a=row[Math.max(0,i-1)],b=row[Math.min(row.length-1,i+1)]
    if(l===0){
      // 連続する暗い標本のみ黒まで下げる。単発の欠けは前後の低い側を採用し、
      // 暗転中の無効な色相0を混ぜない。
      const neighbour=a[2]||b[2]?a[2]>=b[2]?a:b:row[Math.max(0,i-2)]
      h=neighbour[0];s=neighbour[1]
      if(a[2]>0&&b[2]>0)l=Math.min(a[2],b[2])
    }
    return [frames[i]*.04,colour(h,s,clamp(l/12)**1.45)]
  }))
}
export function scoreLights(observed){
  const night=nightSeries(observed)
  const last=sample(main,44)
  return function apply(vectors,{scene,second}){
    vectors[1].set(0,0,0,0)
    vectors[3].set(0,0,0,0)
    let values,word=0
    if(scene===2){
      // 撮影端の空白だけをつなぐ。最後の1.5秒を先頭の色に置換しない。
      const start=night[0][0][0],end=night[0].at(-1)[0]
      values=night.map(track=>second>=start&&second<=end?sample(track,second):
        mix(track.at(-1)[1],track[0][1],(second+(second<start?102:0)-end)/(102-end+start)))
    }else if(scene===0){
      // P85D。冒頭は中央が橙、左下が赤紫。視野の移動後は右下の推移が読める。
      // 画角外に固有の色は作らず、同じ映像内で見えている小径側または中央で補う。
      const large=sample(main,second)
      const small=second<16.6?sample(lower,second):large
      values=[large,small,small,small]
      word=clamp((second-11.04)/1.09)*clamp((16.60-second)/.7)
    }else if(scene===5){
      // 画角外の円板は直前の最終標本を保持。
      const value=sample(west,40.94)
      values=[value,value,value,value]
    }else if(scene===4){
      // UacG。1.74–5.09秒の複数面の文字と5.51秒以後の中央。
      word=clamp((5.51-second)/.42)
      const value=mix(sample(west,second),grey,word)
      values=[value,value,value,value]
    }else{
      // QhSwの左下は急角度で暗く、制御会社の映像は円板が視野外。
      // 全館の消灯時刻に読み替えず、最後に観測した共通色を保持する。
      values=[last,last,last,last]
    }
    for(let i=0;i<4;i++)vectors[ids[i]].set(...values[i])
    return word
  }
}
