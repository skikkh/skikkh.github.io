// 会場時計と試聴で同じ場所・区切りを使う。実際の機器の配線や境界の測量値ではない。
// EXPO WORLDs https://expoworlds.jp/ja/sound/ と公開曲目（変換/収録名.mjs）。
const normal=[9,11,13,15,17,19,21],detail=[9,10,11,13,15,17,19,21]
export function trackAt(index,hour){
  if(index>=6)return {slot:0,label:''}
  const from=index===4||index===5?detail:normal
  const slot=Math.max(0,from.findLastIndex(t=>hour>=t))
  return {slot,label:from[slot]+'時〜'+(from[slot+1]??22)+'時'}
}
export const sceneAt=(zone,show)=>zone===6&&!show?8:zone
// 9時より前の録音は公開リストにない。早朝の散策では独立したオリジナルの編成。
export function periodAt(zone,hour){
  if(hour<9)return 0
  if(hour<11)return hour>=10&&(zone===4||zone===5)?2:1
  return Math.min(8,3+Math.floor((hour-11)/2))
}
export function listener(world,nav){
  const pose=nav?.focus
  // 上空でズーム・旋回しても、地図中央に置いた地点が聴取点。
  return pose?.mode==='air'?pose.base:world?.camera.position
}
export const musicHour=clock=>clock?.magic?20:(clock?.hour??12)
