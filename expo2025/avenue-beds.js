import {discLampTree} from './ext-common-q-disc-lamp.js'
import {sixLampTree} from './ext-common-q-six-lamp.js'
import {armLampTree} from './ext-common-q-arm-lamp.js'
import {mastTree} from './ext-common-q-mast.js'
import {speakerPoleTree} from './ext-common-q-speaker-pole.js'
import {cellTowerTree} from './ext-common-q-cell-tower.js'
import {lowSpeakerTree} from './ext-common-q-low-speaker.js'
import {gearTree} from './ext-common-q-shore-cabinet.js'
import {coolNonTree} from './ext-cool-spot.js'
import {pavilionBamboo} from './pavilion-bamboo.js'
import {atMonaco} from './monaco-palms.js'
import {bambooSeats} from './reed-positions.js'
import {notStock} from './collar.js'
import {venueNonTree} from './venue-stock.js'
// 地上植樹候補のうち、会場点群で支柱や面の輪郭を追える座標だけを除く。
// grove.json の元の座標を使う。近くの樹木には距離判定を広げない。
export function avenueNonTree(x,z){
  // 光の広場・アメリカ館向かい。5129.21・5130.97秒、地表から連続する幹がない。
  // 4707と4709は低い植込み・砕石上に、隣から張る樹冠の下まで仮幹が伸びていた。
  if((x===240.723&&z===-54.712)||(x===239.728&&z===-53.906))return true
  // 4711も幹の高さ0.9〜1.2mが切れ、映像ではその位置から歩道が見通せる。
  if(x===240.233&&z===-53.009)return true
  // 旧811はMori-07の東側の手すり。上段と下端で反射が分かれる。隣の幹は保持。
  if(x===81.6&&z===-104.3)return true
  // Mori-01/02の竹の腰掛け、Mori-05/06の板状案内。06OC95884D/95883E。
  if((x===-1.2&&z===-44.6)||(x===0&&z===-44)||(x===-6.2&&z===-43.8)||(x===-3.9&&z===-42.8))return true
  if((x===68.1&&z===-82.9)||(x===58.5&&z===-72.2))return true
  // 第2交通ターミナル連絡歩道の舗装上。51357380と団体受入図を照合。
  // 植栽.mjsの初期仮配置1604のみ。生成順と周囲の植込みは変えない。
  if(x===-251.63&&z===-423.38)return true
  // West-44。W07南の三段案内の縁。06OC95871Eの同位置に天板まで反射が連続する。
  if(x===-318.165&&z===-187.487)return true
  // 三菱未来館前。06OC95894E/96804Aと154-0/1、155-2、5月の通過映像。交差路の両側は低い緑地。
  if((x===540.97&&z===-36.23)||(x===512.93&&z===-32.94)||(x===515.61&&z===-33)||
     (x===537.86&&z===-32.9)||(x===536.05&&z===-32.18)||(x===524.77&&z===-32.64))return true
  // 154-4、155-1。三菱の柵の奥の緑。3点とも高木を支える反射なし。
  if((x===555.74&&z===-22.96)||(x===552.38&&z===-24.6)||(x===555.07&&z===-26.83))return true
  // 119-4。紺色の表示器の上端まで続く板状反射。植込みのG-4630と別。
  if(x===468.658&&z===-80.002)return true
  // 東ゲート108-3。連絡板の端と周辺図の背面に沿う反射。奥の5株は残す。
  if((x===504.628&&z===-134.019)||(x===505.541&&z===-131.925))return true
  if(discLampTree(x,z)||sixLampTree(x,z)||armLampTree(x,z)||mastTree(x,z)||speakerPoleTree(x,z)||cellTowerTree(x,z)||lowSpeakerTree(x,z)||gearTree(x,z))return true
  if(pavilionBamboo(x,z)||coolNonTree(x,z))return true
  // X01。会場点群に直径約27cmの円柱が続き、同じ場所に骨組みがある。
  if((x===17.1&&z===-34.6) ||
    (x===21.0&&z===-48.1) ||
    (x===21.0&&z===-42.5) ||
    (x===25.1&&z===-38.6) ||
    (x===25.1&&z===-34.7) ||
    (x===33.1&&z===-34.6) ||
    (x===33.1&&z===-30.7))return true
  if(notStock(x,z)||atMonaco(x,z)||venueNonTree(x,z))return true
  // 水辺の竹屋根。G-5385は座板と軒があり、幹の高さに反射なし。
  if(x===-152.942&&z===144.587)return true
  // 竹の交点・背板で、連続した幹がないものだけ。
  if((x===269.022&&z===-87.682) ||
    (x===-41.9&&z===-65.0) ||
    (x===-38.6&&z===-64.3) ||
    (x===-75.976&&z===-105.773) ||
    (x===86.4&&z===-90.6) ||
    (x===87.9&&z===-90.1) ||
    (x===461.758&&z===-145.358) ||
    (x===407.031&&z===-101.326) ||
    (x===78.3&&z===-94.8) ||
    (x===80.5&&z===-94.5) ||
    (x===81.5&&z===-94.2) ||
    (x===275.896&&z===-91.124) ||
    (x===113.378&&z===-79.63) ||
    (x===-551.505&&z===-211.961) ||
    (x===-677.333&&z===-282.489) ||
    (x===-642.192&&z===-259.504))return true
  // 06OC95892E、公式135。切り抜きの前列の面。背後の植栽はそのまま。
  if(x===442.547&&z===-130.74)return true
  if(x>0){
    // リング55番柱外側の斜格子、東ゲート連絡路の柱2本
    return x===325.854&&z===-130.926 ||
      x===439.243&&z===-82.322 || x===258.241&&z===-100.916
  }
  if(x===-493.07&&z===-205.718)return true
  // 西交通南。舗装上の縦長の面2枚に重なる3候補。上に張り出す隣の樹木は残す。
  if(z> -321&&z< -318)return x===-693.061&&z===-320.49 ||
    x===-693.955&&z===-319.585 || x===-694.149&&z===-318.583
  // 西交通東。上屋の端にある支柱と低い仕切り、案内面。
  return z< -496&&z> -502&&(
    x===-600.178&&z===-501.85 || x===-603.878&&z===-501.828 ||
    x===-601.566&&z===-499.942 || x===-599.157&&z===-498.457 ||
    x===-598.145&&z===-496.563)
}

// 既存の有効判定に 2（舗装）を予約。高さ・密度を消すと同じ区画の乱数列がずれる。
// 描画前の格子集計で一度だけ行う。高さのある盛土は対象外。
export function avenuePaving(cells,key){
  // 06OC95892Eの連絡板と重し、06OC95982Cの水辺西棟の回収箱前。補足の土と下草だけを除く。
  for(const [u,v,rows]of [
    [63,-17,[364,364,402,406,443,446,481,481,485,487,521,522,524,528,562,568,604,607,644,646]],
    [-12,20,[289,289,329,329,332,332,369,372,409,412,449,451]]
  ]){
    const t=cells.get(key(u,v))
    if(!t?.interior)continue
    for(let j=0;j<rows.length;j+=2)for(let i=rows[j];i<=rows[j+1];i++)
      if(!t.data[4*i+2])t.interior[i]=2
  }
  // 英国館入口。公式889-2と890-2、06OC95981B・95982B。通路の植樹誤検出261格子。
  // 密度と草丈は残し、同じ区画の他の株の乱数列を保つ。比高3cmの2点も平らな坂の反射上。
  for(const [a,b,runs]of [[-22,14,[543,543,939,939,979,979,1019,1019,1399,1399,1439,1439,1504,1508,1544,1547,1583,1587]],[-22,15,[23,27,39,39,63,67,78,79,103,107,117,119,142,147,157,159,182,187,198,199,222,226,238,239,261,266,279,279,301,306,319,319,341,346,356,359,379,391,395,399,419,439,457,478,499,504,508,515,539,544,551,555,579,583,593,593,618,623,633,633,658,663,697,703,740,743,782,785,824,824,871,871]],[-21,14,[1042,1042,1082,1083,1121,1124,1161,1165,1200,1207,1240,1244,1247,1247,1280,1284,1320,1323,1360,1363,1400,1402,1440,1442,1481,1481]],[-21,15,[40,40,80,80,120,120,160,160]]]){
    const t=cells.get(key(a,b))
    if(!t?.interior)continue
    for(let j=0;j<runs.length;j+=2)for(let i=runs[j];i<=runs[j+1];i++){
      const h=t.data[4*i+2]
      if(h){
        if(a!==-22||b!==15||(i!==343&&i!==344)||h!==3)continue
        t.data[4*i+2]=0
      }
      if(t.data[4*i])t.interior[i]=2
    }
  }
  function clip(a,b,east){
    const t=cells.get(key(a,b))
    if(!t?.interior)return
    for(let i=0;i<t.interior.length;i++){
      if(!t.data[4*i]||t.data[4*i+2])continue
      const x=t.x+(i%40)/5,z=t.z+Math.floor(i/40)/5
      if(east){
        // 06OC95892C。斜格子の直下に独立した28格子。
        if(x>=326.8&&x<=328.4&&z>=-130.8&&z<=-130)t.interior[i]=2
      }else{
        // 06OC95764E。植込みの手前に沿う舗装とその上の柵。南側の植樹帯は残す。
        const u=x+707.259,v=z+321.881
        const along=.83137639*u+.55570973*v,across=.83137639*v-.55570973*u
        if(along>=-2&&along<=12&&across>=-2&&across<=.55)t.interior[i]=2
      }
    }
  }
  clip(-89,-41,false)
  clip(-89,-40,false)
  clip(-88,-40,false)
  clip(40,-17,true)
  clip(41,-17,true)
  // 竹と両側の脚の直下だけ。盛土がある場所は変更しない。
  for(const [x,z,degrees] of bambooSeats){
    const r=degrees*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
    for(let a=Math.floor((x-2.4)/8);a<=Math.floor((x+2.4)/8);a++)for(let b=Math.floor((z-2.4)/8);b<=Math.floor((z+2.4)/8);b++){
      const t=cells.get(key(a,b))
      if(!t?.interior)continue
      for(let i=0;i<t.interior.length;i++){
        if(!t.data[4*i]||t.data[4*i+2])continue
        const u=t.x+(i%40)/5-x,v=t.z+Math.floor(i/40)/5-z
        const across=v*c-u*s
        if(Math.abs(u*c+v*s)<1.98&&across>-.93&&across<.74)t.interior[i]=2
      }
    }
  }
  // 06OC95993A、公式45。赤と青の半球をつなぐ淡色舗装内の17格子。
  for(const [a,indices] of [[14,[516,556,596]],[15,[1047,1048,1087,1088,1127,1128,1287,1288,1334,1375,1376,1377,1416,1456]]]){
    const t=cells.get(key(a,25))
    if(t?.interior)for(const i of indices)if(t.data[4*i]&&!t.data[4*i+2])t.interior[i]=2
  }
  // 06OC95980C、公式862。団体休憩所前の遊具の青い裾に重なる平らな格子。
  for(let a=-14;a<=-12;a++)for(let b=4;b<=5;b++){
    const t=cells.get(key(a,b))
    if(!t?.interior)continue
    for(let i=0;i<t.interior.length;i++){
      if(!t.data[4*i]||t.data[4*i+2])continue
      const x=t.x+(i%40)/5+100.17,z=t.z+Math.floor(i/40)/5-36.897
      const u=.985703*x+.168489*z,v=.985703*z-.168489*x
      if((u/6.527)**2+(v/4.505)**2<1)t.interior[i]=2
    }
  }

  // 同じ植樹帯の株元で舗装が露出する箇所。断面の地表反射と高さ層が
  // 周囲の植樹床に続く20cm格子のみ。既存の表土を使い、草や比高は足さない。
  function bare(z,x0,x1){
    const b=Math.floor(z/40)
    for(let x=x0;x<=x1;x++){
      const a=Math.floor(x/40),t=cells.get(key(a,b))
      if(!t?.interior)continue
      const i=4*(x-a*40+(z-b*40)*40)
      if(!t.data[i]&&!t.data[i+1]&&!t.data[i+2])t.data[i]=4
    }
  }
  // 大地の広場。2本の間のくぼみ。
  bare(-624,-956,-955)
  bare(-623,-956,-955)
  bare(-622,-956,-955)
  bare(-621,-956,-955)
  bare(-620,-956,-954)
  bare(-619,-955,-954)
  bare(-618,-954,-952)
  bare(-617,-954,-953)
  bare(-616,-954,-953)
  bare(-615,-954,-953)
  bare(-614,-954,-953)
  // オーストラリア館前庭。エミューの背後で暗い表土が続く部分。
  bare(-1335,-641,-640)
  bare(-1334,-641,-640)
  bare(-1333,-643,-640)
  bare(-1332,-644,-641)
  bare(-1331,-643,-642)
  bare(-1330,-643,-642)
  // 調和の広場南の自販機脇。地表反射を確認した部分だけ。
  bare(843,761,761)
  bare(844,762,762)
  bare(845,762,762)
  bare(846,759,759)
  bare(846,761,762)
  bare(847,760,761)
  bare(-673,1638,1642)
  bare(-672,1638,1643)
  bare(-671,1639,1643)
  bare(-670,1639,1643)
  bare(-669,1639,1643)
  bare(-668,1640,1643)
  bare(-667,1641,1641)
  bare(-1605,-3486,-3486)
  bare(-1604,-3487,-3486)
  bare(-1603,-3489,-3486)
  bare(-1602,-3491,-3485)
  bare(-1601,-3492,-3484)
  bare(-1600,-3493,-3484)
  bare(-1599,-3493,-3484)
  bare(-1598,-3494,-3484)
  bare(-1597,-3493,-3485)
  bare(-1596,-3493,-3486)
  bare(-1595,-3492,-3486)
  bare(-1594,-3491,-3488)
}

// 植樹床だけ。表土を合成した後に舗装の割れ目が上書きされるのを防ぐ。
// 既存の舗装マスクに同じ混合率を渡す。雨や照明、門前の舗装判定は維持。
export function avenueSoil(shader){
  const joint='road*=1.-apron;'
  if(!shader.includes(joint))return shader
  return 'float avenueSoilMix=0.;\n'+shader
    .replace('vitrified*=1.-blend;',`vitrified*=1.-blend;
      avenueSoilMix=blend;`)
    .replace(joint,'apron=max(apron,avenueSoilMix);'+joint)
}
