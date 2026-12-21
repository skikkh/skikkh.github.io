// 乃村アークスの全体図と8月の森東の周辺図。実物は配置もNaviLensの配色も異なる。
// QRは印刷の外形と濃淡のみ。読み取り用のリンクや復号データを含まない。
const matrix=[
 [107398,102886,130710,48522,111610,20526,61468,61502,53286,120870,129062,116262,14840,4598,102428,113048,65552],
 [86791,53490,57303,40133,56315,6301,28686,30733,28691,92183,59447,119318,11452,6603,53277,63948,116752]
]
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
function appMark(c,a,b,m){
  c.save();c.translate(a,b);c.scale(m,m)
  c.fillStyle=blue
  c.fill(new Path2D('M-9 1Q-13 12 -7 10L-6 18Q-8 21 -3 21L-1 15H1L3 21Q10 22 7 18L6 8Q11 13 10 4L8 -4L5 -7H-8Z'))
  dot(c,0,-5,9,blue)
  c.fillStyle=white;c.fill(new Path2D('M-3 -5Q0 -3 3 -5Q2 1 -1 -1Z'))
  for(const [u,v,r,e]of [[-4,-11,3.5,1],[0,-13,3,1],[5,-11,3.6],[8,-8,3.4],[9,-4,3.6,1],[6,-1,3.3],[3,1,3.3],[0,2,3.7,1],[-5,1,3.8],[-9,-2,3.3,1],[-8,-6,3.7],[-7,-9,3]]){
    dot(c,u,v,r,red)
    if(e){dot(c,u,v,1.8,white);dot(c,u+.5,v-.4,.9,blue)}
  }
  c.restore()
}
function coarse(c,x,y,size,index){
  c.save();c.translate(x,y);c.scale(size/17,size/17)
  rect(c,0,0,17,17,white)
  for(const [i,row] of matrix[index].entries())for(let j=0;j<17;j++){
    if((row>>(16-j))&1)rect(c,j,i,1.03,1.03,ink)
  }
  for(const [u,v] of [[0,0],[13,0],[0,13]]){
    rect(c,u,v,4,4,ink);rect(c,u+.55,v+.55,2.9,2.9,white);rect(c,u+1.21,v+1.21,1.58,1.58,ink)
  }
  appMark(c,8.5,8.26,.114)
  c.restore()
}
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
  coarse(c,1015,448,22.5,1);appMark(c,1053,457,.95)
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
  coarse(c,796,470,29,0);appMark(c,845,475,1.26)
  navilens(c,797,511,60,false)
  text(c,681,564,'カーボンリサイクル',7.3,83,ink,'center')
  text(c,681,572,'ファクトリー（見学要予約）',7.3,105,ink,'center')
  text(c,681,579,'Carbon Recycle Factory',5.3,104,ink,'center')
  text(c,681,585,'(tours by appointment only)',4.2,104,ink,'center')
  c.restore()
}
