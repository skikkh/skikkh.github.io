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
    c.scale(w/640,h/380);wayfinding(c)
  })
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  return map
}

// 万博を楽しみたい「アメリカ」掲載の触知案内。図と文字は別に描画。
// 未読部分の点字は意味を与えず、印字の範囲と段落だけ残す。
function wayfinding(c){
  const paper='#e8edf1',ground='#2e3238',red='#ef524b'
  function fill(x,y,w,h,color=paper){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function stroke(a,w=1,col=paper,closed=false){
    c.beginPath();for(const t of a)c.lineTo(...t)
    if(closed)c.closePath()
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  function label(text,x,y,size,max,col=paper,weight=600){
    c.font=weight+' '+size+'px Arial,"Hiragino Sans",sans-serif'
    c.textAlign='left';c.fillStyle=col;c.fillText(text,x,y,max)
  }
  function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function slope(x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle)
    fill(-6,-5.5,12,11,'#1176b2')
    stroke([[-5,4],[4,-3]],1)
    disc(-2,-3,1,paper);stroke([[-2,-1],[1,1],[3,1]],1)
    c.restore()
  }
  const paint=c.createLinearGradient(0,0,640,380)
  paint.addColorStop(0,'#474c55');paint.addColorStop(.52,ground);paint.addColorStop(1,'#232429')
  fill(0,0,640,380,paint)
  c.strokeStyle=paper;c.lineWidth=2.3;c.strokeRect(12,12,616,356)
  label('INFORMATION',25,49,25,182)
  label('アメリカ合衆国パビリオン案内図',25,67,13.8,188)
  fill(24,75,191,25)
  disc(36,87,9,ground);label('i',34,92,13,5)
  label('触知案内図',48,92,14,88,ground)
  label('USA Pavilion',146,86,8.5,65,ground);label('Information Map',143,95,8.4,68,ground)
  for(let i=0;i<6;i++)for(let j=0;j<29-i*1.6;j++)
    if((j*7+i*3)%10>2)fill(30+3*j,107+i*5,1.8,1.18,'#92969e')
  for(const y of [27,111])stroke([[250,y],[250,y+82],[611,y+40]],2.3,paper,true)
  label('1F',585,190,19,29);label('2F',29,181,22,32)
  for(const y of [191,277])stroke([[29,y],[29,y+83],[380,y+41]],2.3,paper,true)
  fill(373,42,11,24);fill(383,56,37,38)
  fill(382,130,37,28)
  label('レストラン',385,77,6,31,ground);label('RESTAURANT',384,84,5,34,ground)
  label('ショップ',434,65,6,25);label('RETAIL',434,72,5,27)
  label('コンサートステージ',383,144,5.5,35,ground);label('STAGE',392,151,5,23,ground)
  label('2Fより',420,54,5,20);label('2Fへ',406,178,5,18)
  label('1Fへ',279,224,5,18);label('1Fより',279,332,5,18)
  stroke([[384,48],[521,64],[521,72],[424,85]],12)
  stroke([[424,143],[518,158],[518,164],[423,174]],12)
  stroke([[255,224],[150,207],[150,246],[265,230],[265,270]],12)
  stroke([[265,267],[265,315],[150,329],[132,300],[52,290],[52,346]],12)
  fill(237,241,52,54);fill(37,285,42,67);fill(191,306,68,12)
  for(const a of [[[384,48],[517,64],[517,72],[424,85]],[[424,143],[513,158],[513,164],[425,174]],[[252,222],[150,207],[150,246],[265,230]],[[265,229],[265,315],[150,329],[132,300],[52,290],[52,346],[78,346],[104,305],[118,307],[118,340],[264,322]]])
    stroke(a,.97,ground)
  for(const [x,y,j]of [[429,85,1],[429,174,1],[245,222,-1],[232,234,1],[96,297,-1],[198,323,-1]])
    stroke([[x+4*j,y-3],[x,y],[x+4*j,y+3]],1,ground)
  for(const a of [[485,60,.18],[485,77,-.18],[472,150,.15],[472,168,-.16],[207,215,.13],[150,225,1.57],[211,238,-.12],[98,296,.13],[181,325,-.16],[181,333,-.16]])slope(...a)
  function sign(x,y,i){
    const wheel=i===0,fg=wheel?paper:ground
    fill(x-5,y-5,10,11,wheel?'#147ab5':paper)
    const line=(pts,w=.95)=>stroke(pts.map(([a,b])=>[x+a,y+b]),w,fg)
    if(i===4){
      line([[-2,4],[-2,-4]]);line([[-3.6,-4],[-3.6,-1],[-.5,-1],[-.5,-4]])
      line([[2.8,4],[2.8,-4],[1.8,-2],[1.8,0],[2.8,0]])
      return
    }
    disc(x-1.15,y-3,1.1,fg)
    if(!i){
      line([[-1.15,-1],[-.4,.6],[2.3,.6],[3,3.6]])
      line([[-2.1,-.2],[-3.4,1.7],[-2.8,3.4],[-.6,4.2],[1.2,3.2]])
    }else if(i===1){
      fill(x-3,y-1.4,4.7,5.5,fg);disc(x+.47,y+1.5,.7,paper)
    }else if(i===2){
      line([[-3,4],[-1.4,-1],[1.6,1.4]],1.4);line([[0,2],[3.3,2],[3.3,4]])
    }else{
      line([[-3.5,-2],[-2,2],[1.5,2],[2.7,4]],1.3);line([[2.1,-3],[1.7,1]])
    }
  }
  for(const [j,i] of [0,1,2,0,2,3].entries())sign(333+11*j+(j>=3?39:0),26,i)
  sign(401,66,4)
  disc(442,134,3.5,red);stroke([[432,139],[435,134],[438,139]],1,red,true)
  label('凡 例 / Legend',473,244,8.3,87)
  for(const x of [396,504]){c.strokeStyle=paper;c.lineWidth=1;c.strokeRect(x,251,101,102)}
  const legend=[['現在地','You are here'],['入口','Entrance'],['出口','Exit'],['レストラン','Restaurant'],['車いす用スロープ','Wheelchair slope'],['全館禁煙','No smoking in the whole area']]
  const other=[['車いす使用者用便房','Wheelchair accessible'],['オストメイト対応','Facilities for Ostomy or Ostomate'],['おむつ交換台','Diaper changing table'],['ベビーチェア','Baby chair']]
  fill(508,254,29,12,'#49515a')
  fill(508,270,45,11,'#49515a')
  stroke([[504,269],[604,269]],.8)
  stroke([[396,329],[497,329]],.8)
  for(const [x,ss]of [[396,legend],[504,other]])ss.forEach(([a,b],i)=>{
    const y=(x===396?261:290)+i*16.8
    const color=x===396&&i===0?red:paper
    label(a,x+20,y,6.3,78,color);label(b,x+20,y+6,5.1,78,color)
    if(x===396&&i===0)disc(x+10,y,4,red)
    else if(x===396&&i<3)stroke([[x+6,y+3],[x+10,y-3],[x+14,y+3]],1,i===1?red:paper,true)
    else if(x===396&&i===4)slope(x+10,y,0)
    else if(x===396&&i===5){
      c.beginPath();c.arc(x+10,y,7,0,Math.PI*2);c.strokeStyle=paper;c.stroke()
      stroke([[x+5,y+5],[x+15,y-5]],1.3)
      fill(x+6,y+2,8,1.3)
      stroke([[x+6,y+1],[x+6,y-1],[x+8,y-3]],.8)
    }else sign(x+10,y,x===504?i:4)
  })
}
export function tactilePrint(){
  const canvas=document.createElement('canvas')
  canvas.width=1280;canvas.height=760
  const ctx=canvas.getContext('2d')
  ctx.scale(2,2);wayfinding(ctx)
  const tex=new T.CanvasTexture(canvas)
  tex.anisotropy=4
  return tex
}
