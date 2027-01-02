// 会場に日付選択はない。7月13日の特別飛行を15時に再訪する。
// 正時の固定視点では一度だけ実時間で動かす。早送り中は会場時計に合わせ、
// 利用者が止めたときは秒も停止。天候変更、再描画、手動公演からの復帰で巻き戻さない。
export function daylightEvents(waterLength,airLength){
  let slot=-1,seconds=0,previous
  const state={water:-1,air:-1}
  function step(hour,dt,flowing,held,magic){
    const h=Math.floor(hour)
    const at=Math.round((hour-h)*3600000)/1000
    if(h!==slot||(!flowing&&hour!==previous)){
      slot=h
      seconds=at
    }else if(flowing)seconds=Math.max(seconds,at)
    else if(!held&&!magic)seconds+=dt
    previous=hour
    state.water=!magic&&h>=11&&h<=16&&seconds<waterLength?seconds:-1
    state.air=!magic&&h===15&&seconds<airLength?seconds:-1
  }
  return {step,state,get slot(){return slot}}
}
