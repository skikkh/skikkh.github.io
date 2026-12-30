// 乃村アークスの全体図と8月の森東の周辺図。実物は配置もNaviLensの配色も異なる。
import {appIcon,visitor} from './visitors-imprint.js'
import {modules} from './sign-modules.js'
// 全体図・森東・森南は各原写真から別々に復号した同じ版。NaviLens の色セルには適用しない。
const onMap=[136485250943,69932515649,100092622685,100103955037,99937459293,70202388289,136723125631,359825152,124025087836,46159808573,130040142797,35793470992,59694652514,28803450292,82863650390,40002958224,128767127544,19417084323,130121794136,39796416182,136620542185,45134634027,130175252818,46220885422,67742975342,10871980859,124009969781,883432837,68580455781,39005736704,117391566975,38991040065,128748495709,5695379805,71680077661,73911522369,127477517439]
const red='#df1b28',blue='#0954a5',white='#fbfcfc',ink='#323338'
function dot(c,a,b,r,k){c.fillStyle=k;c.beginPath();c.arc(a,b,r,0,2*Math.PI);c.fill()}
function rect(c,a,b,w,h,k){c.fillStyle=k;c.fillRect(a,b,w,h)}
function text(c,x,y,t,s,len,k=ink,align='left'){
  c.font='bold '+s+'px "Clarimo UD PE","A P-OTF UD Shin Go Pr6N",Arial,"Hiragino Sans",sans-serif'
  c.fillStyle=k;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y,len)
}
function navilens(c,x,y,d,local){
  c.save();c.translate(x,y);c.scale(d/7,d/7)
  const squares=local?['c.ymm','c...y','cycyy','yym.y','.mm.y']:['c.yym','c..cm','mmcm.','yy.cy','.m.cy']
  rect(c,0,0,7,7,'#332f37')
  for(const [j,row]of squares.entries()){
    for(const [i,k]of [...row].entries())if(k!=='.')rect(c,i+1,j+1,1.006,1.006,{c:'#00b6df',m:'#ec2184',y:'#ffdf00'}[k])
  }
  text(c,3.5,7.79,'NaviLens.com - Empowering the visually impaired',.171,6.6,ink,'center')
  text(c,3.5,8.39,'多言語対応音声案内アプリNaviLensコード',.39,8.25,ink,'center')
  text(c,3.5,8.8,'Multilingual voice guidance app NaviLens code',.26,7.91,ink,'center')
  c.restore()
}
function printedApp(c,x,y,d){
  modules(c,onMap,x,y,d,'#171720',white)
  const w=d*11/37
  appIcon(c,x+(d-w)/2,y+(d-w)/2,w)
}
// 北はNaviLensの現地写真、西は9月の現地写真で、東・南の元版を写真と同じ大きさ・向きで照合。
// この2面は写真が小さく単独復号ではない。案内図右端と左端で位置が異なる。
export function localBadges(c,side){
  // 北と南では万博公式アプリがNaviLensの直上に縦に並ぶ。
  const north=side==='北',stack=north||side==='南'
  c.save()
  const x=north?946:29
  rect(c,x,333,125,146,white);navilens(c,x+16,349,93,true)
  if(stack)c.translate(x-946,-155)
  rect(c,946,437,126,45,white)
  text(c,954,456,'万博公式アプリ',8.1,56)
  text(c,954,464,'EXPO2025 App',5.2,56)
  printedApp(c,1015,448,22.5)
  visitor(c,1041.5,440.5,37.5)
  c.restore()
}
export function mapBadges(c){
  c.save()
  // 全体図右上。赤い記章は5か所の目と線幅の変化を施工写真の位置に合わせた。
  c.save();c.translate(709,61)
  for(const [a,b,r,e]of [[-14,-5,6,1],[-10,-11,5.3],[-4,-16,5],[2,-15,4.3],[9,-14,7,1],[15,-6,5.4],[13,1,4.9],[14,10,6.4,1],[8,14,5.3],[3,18,5.9,1],[-6,15,5],[-10,10,4.9],[-14,3,6.4,1]]){
    dot(c,a,b,r,red)
    if(e){dot(c,a,b,3.35,white);dot(c,a+(a>0?1:-1),b+(b>0?1:-1),1.6,blue)}
  }
  c.restore()
  text(c,737,53,'OSAKA, KANSAI, JAPAN',8.85,108)
  c.font='500 20.1px "Clarimo UD PE",Arial,sans-serif'
  c.fillStyle=red;c.fillText('EXPO',737,68,54);c.fillStyle=blue;c.fillText('2025',792,68,52)
  text(c,797,460,'万博公式アプリ',5.2,35);text(c,797,466,'EXPO2025 App',3.5,35)
  printedApp(c,796,470,29)
  visitor(c,832,450,50)
  navilens(c,797,511,60,false)
  text(c,681,564,'カーボンリサイクル',7.3,83,ink,'center')
  text(c,681,572,'ファクトリー（見学要予約）',7.3,105,ink,'center')
  text(c,681,579,'Carbon Recycle Factory',5.3,104,ink,'center')
  text(c,681,585,'(tours by appointment only)',4.2,104,ink,'center')
  c.restore()
}
