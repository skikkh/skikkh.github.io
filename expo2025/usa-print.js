// 会期中のメニューのうち、tc41 のバーガーセット版。tc14 の別時期のプレートと混ぜない。
// 文字と図は同一のアトラス。実写の画像データや判別できない細字は使用しない。
import * as T from './lib/three.module.min.js'
export const printAreas=[[736,0,420,500],[0,0,720,1016],[1160,0,360,252],
  [740,520,400,400],[1160,272,360,190],[1160,480,360,222],[1160,714,360,273]]
export function usaPrint(){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=1024
  const c=canvas.getContext('2d'),pi=Math.PI
  const red='#a02337',blue='#132957',dark='#151b2b',white='#fffef7',gold='#ba822c'
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
  }
  function text(str,x,y,size,w,color=dark,weight=700){
    c.font=weight+' '+size+'px Arial,"Hiragino Sans",sans-serif'
    c.textAlign='center';c.fillStyle=color;c.fillText(str,x,y,w)
  }
  function shape(points,color){
    c.fillStyle=color;c.beginPath()
    for(const p of points)c.lineTo(...p)
    c.closePath();c.fill()
  }
  const polygon=(x,y,r)=>Array.from({length:6},(_,i)=>[x+r*Math.sin(i*pi/3),y+r*Math.cos(i*pi/3)])
  function logo(x,y,s,night=false){
    c.save();c.translate(x,y);c.scale(s,s)
    const ink=night?white:dark
    shape(polygon(-83,0,49),ink)
    shape(polygon(-83,0,44),night?blue:white)
    shape(polygon(-83,0,41),night?white:dark)
    shape(polygon(-83,0,39),night?blue:dark)
    for(let i=0;i<21;i++){
      const t=i*pi*2/21+pi
      c.save();c.translate(-83,0);c.rotate(t)
      shape([[-1.4,10],[0,36],[1.4,10]],i%7===0?red:white);c.restore()
    }
    text('USA',41,-6,60,127,ink,950)
    text('P A V I L I O N',41,18,18,124,night?white:red,900)
    text('EXPO 2025 OSAKA',41,36,13,124,ink)
    c.restore()
  }
  function panel(i,cb){
    const [x,y,w,h]=printAreas[i]
    c.save();c.translate(x,y);rect(0,0,w,h,white);cb(w,h);c.restore()
  }
  panel(1,()=>{
    const g=c.createLinearGradient(0,0,720,0);g.addColorStop(0,'#d74337');g.addColorStop(1,blue)
    for(const j of [0,1]){
      c.save()
      if(j){c.translate(720,1016);c.rotate(pi)}
      shape([[0,0],[275,0],[0,136]],red)
      shape([[720,0],[454,0],[720,136]],blue)
      c.restore()
    }
    logo(367,72,1.02)
    shape([[115,172],[156,146],[564,146],[605,172]],g)
    text('USAパビリオン　レストランメニュー',360,166,21,412,white)
    text('手軽に、王道アメリカン！',360,201,16,450)
    text('※税込価格／変更・追加はできません。',360,221,13,423)
    rect(360,254,1.4,492,'#c3c4c1')
    const column=(x,lines)=>{
      let y=258
      for(const line of lines){
        if(!line){y+=8;continue}
        const heading=line.startsWith('*')
        text(heading?line.slice(1):line,x,y,heading?18:15,300,heading?red:dark,heading?850:600)
        y+=heading?26:18
      }
    }
    column(183,['*スパークバーガーセット','とろけるアメリカンチーズに特製 BBQ ソース、','カリッと揚げたオニオンリング、レタス、','トマトをふんわりトーストバンズでサンド','','以下から1品、お好きな物をお選びください','アイダホフライ＆ビッグディッパーソース','マウイ・オニオンリング','','シングルスパークバーガーセット　￥2430','ダブルスパークバーガーセット　￥3030','','*デザート','ロッキーロード ブラウニー アラモード　￥1200','マシュマロ、クルミ、チョコチップ入りの','しっとりブラウニーにバニラソフトをトッピング','','キーライム カウントダウンバー　￥800','グラハムクラッカーとキーライムの爽やかな酸味が','広がるクリーミーなデザート','ラズベリーパウダーとバニラホイップクリーム付き','','ロケットフューエル アフォガート　￥1200','バニラソフトに、熱々エスプレッソをかけて完成','','フロート　￥900','コーラ または オレンジソーダに','バニラソフトクリームをのせた一杯','','季節限定サンデーもございます。','スタッフにお尋ねください。'])
    column(536,['*ソフトドリンク　各￥400','コカ・コーラ','コカ・コーラ ゼロ','カナダドライ ジンジャーエール','ファンタオレンジ','スプライト','フルーツジュースボックス','キリン おいしい天然水','神戸居留地スパークリングウォーター','','*ドラフトビール　各￥1500','バドワイザー','グースアイランド IPA','','*ワイン','ボーグル シャルドネ　￥950','シーグラス ロゼ　￥875','ライダー ピノ・ノワール　￥875','','*コーヒー　各￥800','ホットまたはアイス','（レギュラー／デカフェ選択可）','アメリカーノ','ラテ','マキアート','','*紅茶','ホットまたはアイスでご提供','ピーチマンゴーレモネード　￥1000','グリーンティー　￥800','ハワイアン マンゴーピーチ ブラックティー　￥800'])
    // 下部の未転記の小さな行と赤青の色面。
    for(let j=0;j<16;j++)rect(313+j*6,968,2+j%3,4,'#919096')
    const ink=c.createLinearGradient(0,805,0,937);ink.addColorStop(0,blue);ink.addColorStop(1,red)
    for(let i=0;i<5;i++)dot(360+50*Math.sin(i*2*pi/5),861+50*Math.cos(i*2*pi/5),22,ink)
    dot(360,861,55,ink)
    for(const x of [340,380]){dot(x,854,10,dark);dot(x+3,850,3,white)}
    shape([[352,871],[368,871],[365,879],[358,880]],dark)
  })
  panel(0,(w,h)=>{
    logo(w/2,40,.61)
    dot(210,194,103,'#e19247');rect(93,192,234,94,white)
    for(let i=0;i<12;i++)dot(150+i*11,141+17*Math.sin(8*i),3,white)
    for(const [j,col]of ['#aad159','#d54d3d','#e9c448','#763725','#d99149'].entries()){
      c.fillStyle=col;c.beginPath();c.roundRect(106,190+j*15,208,19,10);c.fill()
    }
    text('Take Out Hamburger',210,311,30,373)
    text('Orders',210,345,29,310)
    text('ハンバーガー',210,383,22,330)
    text('テイクアウト販売の方のオーダーのみ',210,412,20,384)
    shape([[165,445],[232,445],[232,432],[271,456],[232,481],[232,467],[165,467]],red)
  })
  panel(2,(w,h)=>{
    for(let i=0;i<9;i++)rect(110+i*16,39,10-i%3,16,dark)
    text('RESTAURANT',180,99,33,320)
    text('ダイニングレストラン',180,140,23,300)
    shape([[104,183],[210,183],[210,164],[270,199],[210,235],[210,213],[104,213]],red)
  })
  panel(3,()=>{
    dot(200,200,199,gold);dot(200,200,190,white);dot(200,200,180,'#eadcb3');dot(200,200,173,white)
    for(const m of [-1,1]){
      c.save();c.translate(200,200);c.scale(m,1)
      for(let i=0;i<11;i++){
        const x=138-i*3,y=-97+i*12
        shape([[11,-17+i*4],[x-14,y+9],[x,y-9],[x-4,y+10],[61,35+i*3],[9,30]],gold)
      }
      shape([[0,36],[65,87],[18,68],[22,120],[3,105]],gold)
      for(let i=0;i<7;i++)dot(41+11*i,98-5*i,5,gold)
      c.restore()
    }
    dot(200,102,41,gold);dot(200,102,35,white)
    for(let i=0;i<13;i++)dot(200+24*Math.sin(i*2.4),102+23*Math.cos(i*2.4),3,gold)
    shape([[185,177],[176,152],[162,153],[180,143],[207,145],[226,183]],gold)
    shape([[154,182],[246,182],[238,237],[200,270],[162,237]],gold)
    for(let i=-3;i<=3;i++)rect(197+i*10,201,5,53-6*Math.abs(i),white)
  })
  panel(4,(w,h)=>{rect(0,0,w,h,blue);logo(180,94,.65,true)})
  panel(5,(w,h)=>{logo(180,26,.4);text('スタンプ',180,89,41,286);shape([[48,131],[115,103],[115,120],[311,120],[311,141],[115,141],[115,157]],dark);text('Stamp',180,197,34,290)})
  panel(6,(w,h)=>{
    rect(0,0,w,h,'#16181c')
    for(let i=0;i<2;i++){
      shape([[24,11+i*68],[311,35+i*68],[24,66+i*68]],white)
      for(let j=0;j<8;j++)rect(32+j*13,32+i*68,5+j%5,8,blue)
    }
    for(let j=0;j<8;j++){
      rect(19,155+13*j,199-(j*83)%76,4,'#c1cad5')
      rect(228,155+13*j,94-(j*13)%33,4,'#b1beca')
    }
  })
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  return map
}
