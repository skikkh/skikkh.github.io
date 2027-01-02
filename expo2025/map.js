import {diningDoor,diningMark} from './emirates-dining-way.js'
import {taxiView} from './taxi-dawn.js'
import {padPlace} from './vertiport-pad.js'
import {port as vtolPort} from './ride-vtol-flight.js'
import {megaStop} from './mega-canvas.js'
import {englishName,visitorText,originalLabel} from './visitor-english.js'
import {restroomStops} from './restroom-stops.js'
import {baseMap,paper,mapScale,stations,zones,zoneOf,trailPoint} from './map-art.js'
import {Vector3} from './lib/three.module.min.js'
import {elevatorStops} from './elevator-ride.js'
import {crossingStops,taxiStop} from './crossing.js'
import {liftStops} from './escalators.js'
import {spots,catalogue} from './tour.js'
import {icon} from './icons.js'
import {modelSignal} from './resources.js'
const $=q=>document.querySelector(q)
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[ぁ-ゖ]/g,k=>String.fromCharCode(k.charCodeAt(0)+96)).replace(/[・、"',() 　「」]/g,'').replace(/パビリオン/g,'館').replace(/[-−ー‐²]/g,c=>c==='ー'?c:c==='²'?'2':'')
const groupName=s=>visitorText(s.name).length>34?visitorText(s.name).slice(0,34)+'…':visitorText(s.name)
// 北側の店名は「館内へ」がある地上の棟に結び付ける。別の店の語を連結して検索しない。
const marketTerms=text=>text.split('|').map(normalize)
const marketFirst=new Set(marketTerms('東 C棟|マーケットプレイス東 C棟|西1階|西2階|北の飲食店|北側の飲食店|飲食店'))
function marketSearch(side,no,labels,shops){
  // 案内の全文や区画番号は完全一致。「入口」「厨房」などだけでは拾わない。
  const exact=new Set(marketTerms(`飲食店|リング北|リング北側|リング北側の飲食店|北の飲食店|北側の飲食店|${side}の飲食店|${no}|${labels}`))
  const entries=shops.map(([unit,text])=>{
    const floor=unit==='2階'?'2階':'1階'
    const prefixes=[side,no,'リング北','リング北側','北',floor,side+floor,no+floor]
    if(/^[CD]/.test(unit)){
      prefixes.push(unit,no+unit)
      exact.add(normalize(unit));exact.add(normalize(no+unit))
    }
    if(unit==='D101')prefixes.push('のれんめぐり','大阪のれんめぐり')
    return {prefixes:prefixes.map(normalize),words:marketTerms(text)}
  })
  return q=>exact.has(q)||entries.some(({words,prefixes})=>words.some(w=>w.includes(q))||
    prefixes.some(p=>q.startsWith(p)&&q.length>=p.length+2&&words.some(w=>w.includes(q.slice(p.length)))))
}
const northMarkets=new Map([
  ['B1-1',marketSearch('東','E46',
    '東 C棟|マーケットプレイス東 C棟|リングサイドマーケットプレイス東 C棟|韓国市場の激辛麺の棚|ソウル Live! のネオン|讃岐うどんの客席|SOFRA の客席|景福宮の戸口',[
    ['C101','韓国市場|Korea mart|コリアマート|韓国マート|韓国食品|激辛麺'],
    ['C102','インドカレーの店|インド料理'],
    ['C103','ソウル Live！|ソウルライブ|Seoul Live'],
    ['C104','讃岐うどん|さぬきうどん'],
    ['C105','大阪ハラルムガルEXPO2025店|ハラールムガル|Mughal'],
    ['C106','PAULANER IMBISS|パウラナー|パウラーナー|樽生ドイツビールと洋食の店'],
    ['C107','SOFRA produced by Mrs.Istanbul|ソフラ|Mrs Istanbul|ミセスイスタンブール'],
    ['C108','景福宮|キョンボックン|キョンボククン'],
    ['C109','サイゴン屋台|SAIGON屋台|ベトナム料理|フォー|バインミー|さいごんやたい|E46-18']
  ])],
  ['B3-0',marketSearch('西','W43',
    '西1階|西2階|西の外階段|西の遊び場|北の遊び場|北の土産|北のみやげ|のれんめぐりの東口|K-Restaurantの客席|魯園菜館の客席|つくもうどんの入口|つくもうどんの注文台|ピザ・ダ・マリオの注文台|ソレイユの入口|ソレイユの店内|遊んでい館？の入口|外廊下から戸口へ|教室のような客席|入口脇のレジ|黒板の食材の絵|厨房の配膳台',[
    ['D101','サスティナブルフードコート 大阪のれんめぐり～食と祭EXPO～|サステナブルフードコート|大阪暖簾めぐり|フードコートの客席|中央の山車|瓶と缶の灯籠|'+
      'たこ家道頓堀くくる|たこ焼き|たこやき|らぽっぽファーム|クンテープ|串かつだるま|串揚げだるま|道頓堀みつる|どうとんぼりみつる|'+
      '豚かつ牛かつ くれおーる|とんかつくれおーる|どうとんぼり神座|道頓堀神座|かむくら|ねぎ焼やまもと|ねぎ焼きやまもと|ねぎやきやまもと|'+
      '鉄板ステーキ豊島家|大阪王将|おおさかおうしょう|大起水産回転寿司|回転ずし|チャレンジブース|世界で1番おいしいパン屋さん|世界で一番おいしいパン屋さん|万博えびす|ばんぱくえびす'],
    ['D102','Kebab Lab|ケバブラボ'],
    ['D103','K-Restaurant＆Café|K-Restaurant & Cafe|K Restaurant Cafe|韓国料理|韓国レストラン'],
    ['D104','つくもうどんEXPRESS|つくもうどんエクスプレス'],
    ['D105','魯園菜館 大阪・関西万博店|中華料理|中国料理'],
    ['D106','おこしやす 京の小路|京都土産|京都みやげ|京都物産'],
    ['1階','韓流スターワールド|韓流グッズ|アニメイト大阪・関西万博店|animate|アニメグッズ'],
    ['2階','SOLEIL EXPO2025 STORE|ソレイユ|遊んでい館のカフェ|遊んでい館？のカフェ|遊び場のカフェ|芝の遊び場|ジェラート|ゲーム|あそんでいかん|'+
      '世界最古のビール醸造所|Weihenstephaner Oktoberfest|Weihenstephan Oktoberfest|ヴァイエンシュテファン|ドイツビール|オクトーバーフェスト|'+
      'ピザ・ダ・マリオ|Pizza da Mario|ピッツァダマリオ|ピザ店|河童ラーメン本舗|かっぱラーメン|河童らーめん|'+
      "PANAF’|PANAF'|アフリカンフードアンドグッズ|AFRICAN FOOD ＆ GOODS|AFRICAN FOOD AND GOODS|アフリカ料理|みやげ店|土産店|お土産|おみやげ|PANAF みやげ|アフリカ 土産|AFRICAN FOOD ＆ GOODS みやげ"]
  ])]
])
const marketMatch=(s,q)=>q.length>=2&&s.mode==='walk'&&northMarkets.get(s.code)?.(q)
const digit=n=>('0'+n).slice(-2)
const tau=Math.PI*2
export function atlas(w,nav,go,ui){
  const all=catalogue(w.db,w.guide).concat(liftStops,elevatorStops,crossingStops,taxiStop)
  for(const [code,name,p,t,base,alias] of [["BUS1","第1交通ターミナル",[-476.883,1.67,-507.1079],[-475.3253,1.63,-498.9463],55,"バス乗り場 高速バス 駅シャトルバス A B C D 西ゲート"],["BUS2","第2交通ターミナル",[-209.0403,1.67,-547.0201],[-206.8414,3,-582.7995],52,"団体バス 横断歩道 西ゲート 連絡通路"]]){
    all.push({index:-1,code,name,zone:'会場散策',alias,mode:'walk',p,t,street:[p,t],mark:[t[0],3,t[2]],fov:innerWidth<innerHeight?Math.min(86,base+18):base})
  }
  for(const [code,name,p,t,zone,alias] of [
    ['TAXI1','一般タクシー乗り場',[-385.283,1.65,-295.226],[-382.201,.87,-296.823],'西ゲート　夢洲第1交通ターミナル','流し ハイヤー UD 乗車列'],
    ['TAXI2','アプリタクシー乗り場',[-193.956,1.65,-633.329],[-192.116,.86,-636.092],'西ゲート　夢洲第2交通ターミナル','アプリ配車 乗車ゾーン 早朝降車'],
    ['TAXIFRONT','タクシー乗り場前の連続窓',[-356.791,1.67,-304.877],[-346.285,4.12,-263.742],'西ゲート　夢洲第1交通ターミナル','乗降場 前の建物 外壁'],
    ['TAXIWALK','タクシー乗り場前の西通路',[-376.209,1.67,-264.391],[-389.72,1.84,-272.066],'西ゲート　夢洲第1交通ターミナル','乗降場 前の建物 平屋']
  ])all.push({index:-1,code,name,zone,alias,mode:'walk',p,t,street:[p,t],mark:t,fov:innerWidth<innerHeight?73:55})
  all.push({index:-1,code:'WESTPLAY',name:'西ゲートの遊び場',zone:'西ゲートゾーン',alias:'西口 芝生 シャボンタワー シャボン玉 ライト ハント すべり台 ミスト ベンチ',
    mode:'walk',p:[-378.92,1.67,-210.76],t:[-373.347,1.97,-206.393],fov:innerWidth<innerHeight?76:53,mark:[-373.347,4.12,-206.393]})
  all.push({index:-1,code:'GROUPREST',name:'団体休憩所',zone:'会場散策',alias:'学校 団体 A棟 B棟 C棟 D棟 芝生 ベンチ',
    mode:'walk',p:[-97.37,1.67,46.38],t:[-100.63,1.46,36.92],fov:innerWidth<innerHeight?76:62,mark:[-100.63,3.5,32]})
  all.push(vtolPort,padPlace)
  // 通常の乗降場を選んだときは利用者の時刻を維持。開放の実演は選んだ人だけに。
  for(const [code,keyNumber,name,start,note]of [
    ['TAXIGATE','taxi-summer','早朝のタクシー　第1の開門と車列',6.5,'8月末の再現。午前6時30分、第1交通ターミナルの入口が開きます。'],
    ['TAXIQUEUE','taxi-bridge','第1へ続くタクシーの列　南高架橋',6.5,'8月末の再現。第1交通ターミナルの開門を待つ列が高架橋に続きます。'],
    ['TAXIBAYS','taxi-bays','タクシーの一斉降車　第1交通ターミナル',6.5+112/3600,'8月末の再現。混雑時は上屋側でも降車できるようにしました。'],
    ['DAWNGATE','taxi-road','早朝のタクシー　道路の開放',5,'2025年10月13日をもとに再現。午前5時、観光外周道路が開きます。'],
    ['DAWNSLOPE','taxi-slope','早朝のタクシー　南高架橋の車列',5,'午前5時前の南高架橋。道路が開くと先頭から順に進みます。'],
    ['DAWNTURN','taxi-turn','早朝のタクシー　第2への分岐',5+166/3600,'10月の再現。第2交通ターミナルへは第3走行車線から右折します。'],
    ['DAWNDROP','taxi-second','早朝のタクシー　第2の降車場',5+308/3600,'10月の再現。第2交通ターミナルは北側から入り、南に進みます。'],
    ['DAWNWEST','taxi-first','早朝のタクシー　第1乗降場へ',6.75,'午前6時45分、第1交通ターミナルで降車が始まります。']
  ]){
    const spot=taxiView(taxiStop,keyNumber)
    all.push({...spot,code,name,zone:spot.summerTaxi?'8月末　早朝の再現':'10月13日　早朝の再現',alias:'タクシー乗り場 車列 南高架橋 早朝 観光外周道路 ゲート 開放 西ゲート 坂',dawnStart:start-9/3600,notice:note})
  }
  const station=all.find(s=>s.code==='B0-7')
  let metro,cosmo
  if(station){
    station.alias=(station.alias||'')+' 中央線 コスモスクエア 400系 地下鉄 電車 夢洲駅 大阪メトロ'
    const p=[542.55578,1.67,-274.69485],t=[548.89967,.55,-282.425]
    metro={code:'METRO',index:-1,name:'中央線　夢洲駅から電車に乗る',zone:'夢洲駅　出入口 1',alias:station.alias,
      mode:'walk',p,t,mark:t,street:[p,t],fov:innerWidth<innerHeight?80:61}
    all.push(metro)
    // 乗車は地図から選んだときだけ。施設の順送り・保存位置からの復帰では自動発車しない。
    cosmo={...metro,code:'COSMO',name:'コスモスクエア行きに乗る',zone:'中央線　夢洲駅から約4分',
      alias:station.alias+' コスモスクエア駅 コスモスクウェア Cosmosquare'}
  }
  restroomStops(all)
  all.push(megaStop(innerWidth<800))
  all.push({index:-1,code:'DRAIN',name:'柱沿いの側溝と集水ます',zone:'大屋根リング下',alias:'集水桝 排水溝 グレーチング 格子 みぞ',
    mode:'walk',p:[230.889,1.67,201.589],t:[229.505,.14,204.585],fov:64,mark:[230.168,.03,203.836]})
  all.push({index:-1,code:'CULVERT',name:'二連カルバートの通路',zone:'東ゲート前',alias:'夢洲駅 連絡通路 地下道 誘導帯 点字ブロック',
    mode:'walk',p:[720.157,1.67,-240.24],t:[713.69,.85,-232.36],fov:69,mark:[717.44,1.18,-236.92]})
  all.push({index:-1,code:'GELATO',name:'イタリア館右手のカフェとジェラート',zone:'セービングゾーン',alias:'イタリア ジェラート カフェ ピンサ 軽食 ITALY BAR',
    mode:'walk',p:[-286.59205, 1.61, -51.3754],t:[-284.27061, 1.64, -48.3387],fov:57,mark:[-284.27061, 0.03, -48.3387]})
  all.push({index:-1,code:'RING44',name:'44番柱の白い分別箱',zone:'大屋根リング下',alias:'ごみ箱 ゴミ箱 分別 飲み残し リサイクル',
    mode:'walk',p:[165.90422, 1.65, -285.2198],t:[161.489, 0.795, -277.637],fov:49,mark:[161.489, 0.03, -277.637]})
  all.push({index:-1,code:'WESTFORK',name:'西の店舗前の分岐',zone:'西ゲートゾーン',alias:'案内 店舗 点字ブロック 触知 誘導帯 西ゲート',
    mode:'walk',p:[-450.39, 1.65, -196.73],t:[-445.521, 0.85, -197.869],fov:64,mark:[-445.521, 0.03, -197.869]})
  all.push({index:-1,code:'XDSIGN',name:'XD HALL前の案内と映像板',zone:'東ゲートゾーン',alias:'大阪ヘルスケア 東口 テント 案内板 表示器 モンスターハンター',
    mode:'walk',p:[331.57152, 1.6016, -151.50751],t:[328.55036, 1.578896, -154.12907],fov:58,mark:[328.55036, 0.03, -154.12907]})
  all.push({index:-1,code:'ITALYLINE',name:'イタリア館の三方向案内',zone:'セービングゾーン',alias:'ジェラート カフェ レストラン 右手 軽食 並び列',
    mode:'walk',p:[-292.51908294090003, 1.522, -55.060589928700004],t:[-287.743984188, 1.271, -52.4843034215],fov:62,mark:[-287.743984188, 0.03, -52.4843034215]})
  all.push({index:-1,code:'COMMONSCART',name:'エキスポーズと作品銘板',zone:'コモンズC',alias:'コモンズＣ COMMONS-C 西の壁画 牛木匡憲 Masanori Ushiki EXPOSE',
    mode:'walk',p:[-163.0669465, 1.65, -102.90492859999999],t:[-157.5938201, 1.835, -102.35358384],fov:54,mark:[-157.5938201, 0.03, -102.35358384]})
  all.push({index:-1,code:'WESTSTOP',name:'西ゲート上屋への分岐',zone:'西ゲートゾーン',alias:'西門 乗場 誘導帯 西交通 門の下',
    mode:'walk',p:[-670.2040727842206, 1.6746, -307.8607339371503],t:[-665.35061, 0.94, -306.65913],fov:62,mark:[-665.35061, 0.03, -306.65913]})
  all.push({index:-1,code:'EASTAED',name:'東ゲート AEDの表示と案内',zone:'東ゲートゾーン',alias:'救護 表示器 救命',
    mode:'walk',p:[465.4550305136735,1.7062463548964637,-78.94538458989726],t:[468.484881161698,1.8506011130160065,-82.92282158508213],fov:75.24643089162618,mark:[468.484881161698,0.03,-82.92282158508213]})
  // 実際に歩ける店頭と公開側の窓前から見渡せるようにする。
  for(const [code,name,zone,alias,p,t,wide,tall] of [
    ["SEVENWEST","セブン-イレブン 西ゲート店","西ゲートゾーン","コンビニ セブンイレブン 西口 Seven Eleven 711 J-101",[-642.053,1.67,-242.399],[-648.439,1.6,-232.834],52,74],
    ["KOBEHONEY","神戸養蜂場カフェ","西ゲートゾーン","はちみつ 蜂蜜 カフェ ソフトクリーム 飲食 西ゲートマーケットプレイス Kobe Yohojo Cafe J-104",[-587.55,1.67,-196.39167],[-590.21522,1.42,-192.3996],52,68],
    ["KOBEHONEYIN","神戸養蜂場カフェ 店内へ直行","西ゲートゾーン","はちみつ 蜂蜜 カフェ 店内 注文 客席 J-104",[-590.049,1.7,-192.649],[-595.325,1.75,-189.078],66,90],
    ["TSUKIGESHO","月化粧とうなぎパイ","エンパワーリングゾーン","月化粧 青木松風庵 つきろーくん 春華堂 うなぎパイ うなくん 和栗 モンブラン 菓子 土産 キッチンカー 飲食 マレーシア館横 地図70 Tsukigesho Unagi Pie Aoki Shofuan Shunkado",[184.475,1.67,-106.492],[185.627,1.9,-118.236],62,84],
    ["SEVENWATER","セブン-イレブン ウォータープラザ店","セービングゾーン","コンビニ セブンイレブン 水上 ウォータープラザ Seven Eleven 711 L-102",[-232.664,1.67,105.715],[-240.537,1.5,108.918],52,76],
    // 棟84の2階。SUIKUUSTAIR は外の入口から歩く案内、残り2件は2階の各店に入った所へ直接着く案内。
    ["SUIKUUSTAIR","水空・近畿大学水産研究所への階段入口","セービングゾーン","高原レストラン 水空 すいくう SUIKUU スイクウ サントリー ダイキン 近大 近大卒の魚と紀州の恵み 共用階段 2階 外から歩く L-201",[-240.318,1.67,95.658],[-246.061,1.5,97.995],58,78],
    ["SUIKUU","水空（SUIKUU）店内へ直行","セービングゾーン","高原レストラン 水空 すいくう スイクウ サントリー ダイキン 2階 レストラン L-201",[-245.1,5.77,104.999],[-243.798,5.55,107.006],66,86],
    ["KINDAI","近畿大学水産研究所 店内へ直行","セービングゾーン","近大 きんだい KINDAI 近大マグロ 近大卒の魚と紀州の恵み 2階 レストラン L-201",[-249.553,5.77,94.719],[-253.33,5.45,93.395],72,90],
    ["FAMILYMART","ファミリーマート 大阪・関西万博店","エンパワーリングゾーン","コンビニ ファミマ FamilyMart M-103",[176.98,1.67,216.822],[171.176,1.5,220.736],50,74],
    ["LAWSON","ローソン 大阪・関西万博店","東ゲートゾーン","コンビニ 東ゲート Lawson",[565.687,1.67,-73.688],[571.1,1.6,-69.25],50,76],
    ["STUDIOEAST","サテライトスタジオ 東","会場散策","放送室 放送局 NHK MBS 毎日放送 読売テレビ YTV",[115.61,1.67,238.148],[113.975,2.087,228.296],46,56],
    ["STUDIOWEST","サテライトスタジオ 西","会場散策","放送室 放送局 ABC 朝日放送 カンテレ 関西テレビ テレビ大阪",[-209.99,1.67,138.406],[-215.208,1.7,124.813],54,66],
    ["WESTCOURIER","手荷物預かり・宅配 西ゲート店","西ゲートゾーン","クロネコヤマト　西口　手荷物一時預かり　ATM",[-467.566,1.67,-177.959],[-469.779,1.67,-170.271],50,74],
    ["B26-45","牛カツ京都勝牛 大阪・関西万博店","風の広場","GYUKATSU KYOTO KATSUGYU 牛かつ 牛カツ定食 勝牛 かつぎゅう とんかつ Wind Plaza 飲食店 レストラン 食事 昼食 夕食 客席 地図45",[-642.732,1.67,-489.175],[-640.549,1.5,-495.169],62,86],
    ["B26-46","エスニックフュージョンレストラン","風の広場","ETHNIC FUSION RESTAURANT ケバブ KEBAB ビリヤニ BIRYANI カレー CURRY サムライカレー ナン ハラール HALAL Wind Plaza 飲食店 レストラン 食事 昼食 夕食 客席 地図46",[-624.243,1.67,-476.887],[-622.92,1.6,-483.213],62,86],
    ["B44-NORI","のり結び 大森屋のおむすび専門店","西ゲートゾーン","のりむすび おにぎり おむすび 海苔 大森屋 OMUSUBI 飲食店 食事 昼食 夕食 カレー ビール ソフトクリーム 西口 西ゲートマーケットプレイス K棟",[-578.703,1.67,-194.107],[-579.413,1.52,-189.36],64,88],
    ["EASTCARRIERS","携帯4社の車載基地局","東ゲート前","楽天モバイル Rakuten KDDI au ソフトバンク SoftBank NTTドコモ docomo 移動基地局 携帯電話 電波 5G アンテナ 基地局車 電源車 夢洲駅 東ゲート北側",[605.347,1.67,-311.95],[629.368,3.2,-300.281],58,76],
    ["EASTDESK","東ゲート広場案内所","東ゲートゾーン","案内所　インフォメーション",[482.18,1.67,-94.741],[489.426,1.949,-91.362],42,62],
    ["SEDESK","南東サービス施設","東ゲートゾーン","E52　南東棟　案内所",[285.615,1.67,183.025],[293.272,2.089,185.303],72,102],
    ["NORTHDESK","北サービス施設","リング北","E45　北棟　案内所",[244.411,1.67,-233.19],[248.696,2.089,-239.932],72,102],
    ["C11-1","トルコ館脇のフードトラック","会場施設","トルコ館 フードトラック キッチンカー 軽食 アイス ケバブ ドネルサンド ドネルドゥルム ラフマージュン トルコ紅茶 TURKIYE TÜRKİYE food truck kebab durum lahmacun ice cream",[14.683,1.67,-304.468],[13.983,1.75,-297.201],76,96],
    ["S16-1","ミシュカ キッチン&バー","セービングゾーン","MISKA Kitchen & Bar ミシュカ ハンガリー館 2階 レストラン ハンガリー料理 グヤーシュ ワイン 食事 昼食 夕食 昇降機 ハンガリー館3階 3階 コミュニティセンター ワークショップ 藍染め community center workshop",[-141.653,2.649,16.916],[-139.013,2.935,14.455],66,84],
    ["WESTFAMILY","迷子・ベビーセンターと応急手当所","西ゲートゾーン","W56　西ゲート東棟　迷子　ベビー　救護",[-517.254,1.67,-209.509],[-512.877,2.089,-216.192],67,98],
    ["B25-2","グランドフードコート","会場施設","GRAND FOOD COURT 風の広場マーケットプレイスD Wind Plaza Marketplace D 西側 飲食店 レストラン 食事 昼食 夕食 客席 イタリア料理 トルコ料理 ケバブ ビリヤニ カレー ラッシー ハラール HALAL",[-672.562,1.67,-538.586],[-667.996,1.42,-537.106],68,90],
    ["B0-FT","フードテッカーズ by ユーハイム","東ゲートゾーン","FOODTECHERS JUCHHEIM ユーハイム フードトラック キッチンカー food truck バウムクーヘン BAUMKUCHEN THEO テオ ホットドッグ HOT DOG きこりけーき 米粉クレープ クレープ 移動販売 大屋根リング ポップアップステージ東外 軽食 スイーツ",[369.6,1.67,-88.2],[357,1.5,-94],66,92],
    ["EASTCLINIC","東ゲート診療所前","東ゲートゾーン","E33　東棟　診療所　救護",[571.723,1.67,-83.531],[579.71,2.089,-83.364],43,63],
    ["EASTRENTAL","パーソナルモビリティ貸出所と郵便局","東ゲートゾーン","E41　東ゲート西棟　郵便局　貸出",[474.243,1.67,-175.674],[478.788,1.949,-182.252],65,96],
    ["B26-WEST","好きやねん大阪 フードコート WEST SIDE","会場施設","ウエストサイド 西 風の広場マーケットプレイスH 風の広場 フードコート 飲食店 食事 昼食 夕食 客席 北新地 肉料理 名門 めいもん 牛丼 万福うどん 新世界 ぎふや 日本一の串かつ 横綱 よこづな お好み焼き LARGO ラルゴ クレープ ソフトクリーム ホットドッグ CRAFTMAN UMAMI クラフトマン ウマミ ピザ",[-607.729,1.67,-487.451],[-601.067,1.55,-481.939],66,78],
    ["B27-TRUCKS","アリーナ北のキッチンカー","会場施設","風の広場 アリーナ北 移動販売車 フードトラック 飲食店 軽食 食事 客席 道頓堀くくる KUKURU たこ焼き らぽっぽファーム 芋 スイーツ かき氷 クンテープ道頓堀本店 タイ料理 ガパオ パッタイ 道頓堀みつる 牛串 リユース食器 返却",[-685.496,1.67,-481.59],[-694.011,1.4,-481.966],70,92],
    ["EASTTICKET","チケットエラー改札室","東ゲートゾーン","E41　東ゲート西棟　チケット　改札室",[509.397,1.67,-161.885],[502.84,1.949,-166.459],36,53],
    ["B46-0","オフィシャルストア 東ゲート店 MARUZEN JUNKUDO","東ゲートゾーン","マルゼンジュンクドー 丸善 ジュンク堂 公式ストア 公式グッズ ミャクミャク お土産 みやげ 土産 売店 本 東ゲートマーケットプレイス 東口",[572.467,1.67,-55.005],[578.449,2.6,-49.841],58,82],
    ["EASTREST","団体休憩所 東","東ゲートゾーン","E43　団体休憩所　東　ベンチ　一般開放",[453.426,1.67,-204.154],[459.578,1.949,-209.26],62,91]
  ]){
    all.push({index:-1,code,name,zone,alias,mode:'walk',p,t,street:[p,t],mark:[t[0],.03,t[2]],fov:innerWidth<innerHeight?tall:wide})
  }
  all.push({index:-1,code:'EASTINFO',name:'東ゲート広場案内所の方向表示',zone:'東ゲートゾーン',alias:'案内所 15m 白い看板',
    mode:'walk',p:[471.4468395260681,1.7294846598665992,-96.61070220436768],t:[472.23589960104033,1.7294846598665992,-92.68930140897774],fov:77.55,mark:[472.23589960104033,0.03,-92.68930140897774]})
  all.push({index:-1,code:'PARKEDGE',name:'null² 北の池と園路の角',zone:'シグネチャーゾーン',alias:'角 敷材 手すり 日時計',
    mode:'walk',p:[-23.651266736660304,1.619764786631945,108.96339995914884],t:[-24.907073311417488,1.61824825600959,112.76115585530603],fov:77.55718906008173,mark:[-24.907073311417488,0.03,112.76115585530603]})
  all.push({index:-1,code:'WESTSEAM',name:'飯田グループ×大阪公立大学共同出展館前の通り',zone:'西ゲートゾーン',alias:'飯田 北西 列',
    mode:'walk',p:[-149.85995450375597,1.4400000000000002,-304.5556420311699],t:[-145.0242518238186,1.4400000000000002,-308.1075400577532],fov:77.5524543466126,mark:[-145.0242518238186,0.03,-308.1075400577532]})
  all.push({index:-1,code:'WESTCROSS',name:'西広場に続く通り',zone:'大屋根リング',alias:'西広場 敷材 交差',
    mode:'walk',p:[-304.29732259309543,1.5578880534996473,-149.07372012223135],t:[-309.54903228399456,1.5578880534996473,-146.17207484368402],fov:77.5524543466126,mark:[-309.54903228399456,0.03,-146.17207484368402]})
  all.push({index:-1,code:'MARKETFRONT',name:'マーケットプレイス東 C棟の連窓',zone:'大屋根リング',alias:'店頭 窓 飲食店',
    mode:'walk',p:[217.92982491576282,1.55,-259.4384135214723],t:[220.68915614934366,1.55,-264.76627342422734],fov:77.5524543466126,mark:[220.68915614934366,0.03,-264.76627342422734]})
  all.push({index:-1,code:'MARKETN',name:'北の飲食店と角形の日傘',zone:'大屋根リング',alias:'北側 テーブル 客席 アフリカ マーケット',
    mode:'walk',p:[46.65734538764867, 1.482897103946576, -335.43572849966597],t:[47.58385130206402, 1.482897103946576, -340.3491373764595],fov:77.55,mark:[47.58385130206402, 0.03, -340.3491373764595]})
  all.push({index:-1,code:'NORTHSTAIR',name:'北の飲食店 外階段と回廊',zone:'大屋根リング',alias:'ピザ 麺 料理写真 階段',
    mode:'walk',p:[-37.25142251369941, 1.4670458905227857, -337.41916403029904],t:[-35.74138599245744, 1.4670458905227857, -343.22603837925095],fov:77.5524543466126,mark:[-35.74138599245744, 0.03, -343.22603837925095]})
  all.push({index:-1,code:'MARKETC',name:'リングサイドマーケットプレイス東 C棟',zone:'大屋根リング',alias:'マーケット 店舗 窓 売場',
    mode:'walk',p:[183.2620848399294, 1.55, -285.4237736334502],t:[187.03030689917296, 1.55, -290.092874458259],fov:77.5524543466126,mark:[187.03030689917296, 0.03, -290.092874458259]})
  all.push({index:-1,code:'NORTHBINS',name:'北の木格子と分別箱',zone:'大屋根リング',alias:'ごみ箱 ゴミ箱 回収 リサイクル',
    mode:'walk',p:[-23.86045804777395, 1.520999787427244, -338.17416314612916],t:[-27.866730750043835, 1.520999787427244, -333.70764559494376],fov:75.29532940772513,mark:[-27.866730750043835, 0.03, -333.70764559494376]})
  all.push({index:-1,code:'RING13ART',name:'13番柱 表裏一体',zone:'大屋根リング',alias:'西 柱絵 カワグチタクヤ 腰掛け',
    mode:'walk',p:[-274.22, 1.613, -133.72],t:[-279.188362007735, 1.564, -137.08383396737946],fov:77.52,mark:[-279.188362007735, 0.03, -137.08383396737946]})
  all.push({index:-1,code:'RINGFLAG',name:'案内所前の旗と柵',zone:'大屋根リング',alias:'旗 案内板 列 誘導',
    mode:'walk',p:[200.07676097545314, 1.64, -231.33466710102527],t:[202.3829304924229, 1.64, -225.7955713120901],fov:77.5524543466126,mark:[202.3829304924229, 0.03, -225.7955713120901]})
  all.push({index:-1,code:'WESTMENU',name:'西ゲート 店先のメニュー',zone:'西ゲートゾーン',alias:'案内板 広告 食事 西口',
    mode:'walk',p:[-613.013298016617, 1.7136341171093152, -216.53016468285674],t:[-615.9825312310477, 1.7136341171093152, -213.84993071577074],fov:77.55,mark:[-615.9825312310477, 0.03, -213.84993071577074]})
  all.push({index:-1,code:'JAPANWOOD',name:'日本館 南の木の外壁',zone:'東ゲートゾーン',alias:'日本 木口 板列 外周',
    mode:'walk',p:[347.69994, 1.689671, 134.219506],t:[350.991432, 1.664154, 131.946748],fov:77.487621,mark:[350.991432, 0.03, 131.946748]})
  all.push({index:-1,code:'WESTTABLE',name:'西ゲート 店舗前のテーブルと日傘',zone:'西ゲートゾーン',alias:'西口 腰掛け マーケット テラス',
    mode:'walk',p:[-613.013298016617, 1.7136341171093152, -216.53016468285674],t:[-612.159311544753, 1.7136341171093152, -220.43793989464584],fov:77.55,mark:[-612.159311544753, 0.03, -220.43793989464584]})
  all.push({index:-1,code:'WESTSHADE',name:'西ゲート 広場の長椅子',zone:'西ゲートゾーン',alias:'西口 パラソル ベンチ',
    mode:'walk',p:[-648.1452778552455, 1.65, -241.63421150857684],t:[-656.4632528132769, 1.4, -252.59145991306062],fov:66,mark:[-656.4632528132769, 0.03, -252.59145991306062]})
  all.push({index:-1,code:'JAPANHELP',name:'日本館 優先入口と関係者受付',zone:'東ゲートゾーン',alias:'優先 旗 日本館 受付',
    mode:'walk',p:[342.432336, 1.51338, 50.15066],t:[345.641376, 1.319976, 52.530714],fov:59.464381,mark:[345.641376, 0.03, 52.530714]})
  all.push({index:-1,code:'PARKSIGN',name:'いのちパーク 案内板',zone:'シグネチャーゾーン',alias:'いのち 案内 地図',
    mode:'walk',p:[-45.51389727463914, 1.5467969611002197, 73.03204523937092],t:[-46.0371903843853, 1.5467969611002197, 72.17989248235361],fov:77.556,mark:[-46.0371903843853, 0.03, 72.17989248235361]})
  all.push({index:-1,code:'RING77',name:'大屋根リング 77番柱の案内板',zone:'大屋根リング',alias:'案内図 エレベーター',
    mode:'walk',p:[228.22261328465603, 1.5605474432096678, 232.90309971157976],t:[224.24095764331375, 1.572129845422178, 232.5206285339387],fov:77.54691388313475,mark:[224.24095764331375, 0.03, 232.5206285339387]})
  all.push({index:-1,code:'RINGWESTPATH',name:'大屋根リング 西の内周路',zone:'大屋根リング',alias:'園路 誘導帯 側溝',
    mode:'walk',p:[-274.10070616234094, 1.64, -133.65206055232355],t:[-274.17253169538395, 1.64, -139.65163062798757],fov:77.54930435584002,mark:[-274.17253169538395, 0.03, -139.65163062798757]})
  all.push({index:-1,code:'JAPANFRONT',name:'日本館 正面の館名と旗',zone:'東ゲートゾーン',alias:'日本館 国旗 館名 JAPAN',
    mode:'walk',p:[342.0, 1.6, 32.5],t:[355, 3.5, 45],fov:61,mark:[355, 0.03, 45]})
  all.push({index:-1,code:'EASTDISPLAY',name:'東ゲート 紺色の映像案内板',zone:'東ゲートゾーン',alias:'東口 デジタルサイネージ 案内',
    mode:'walk',p:[464.525458, 1.53348, -79.698153],t:[468.16, 1.38, -79.75],fov:51,mark:[468.16, 0.03, -79.75]})
  all.push({index:-1,code:'EASTMAP',name:'東ゲート 会場図と周辺図',zone:'東ゲートゾーン',alias:'東口 案内板 地図',
    mode:'walk',p:[514.183464, 1.645112, -130.172384],t:[506.32, 1.33, -129.78],fov:69,mark:[506.32, 0.03, -129.78]})
  all.push({index:-1,code:'WESTMARKET',name:'西ゲート 店舗前の通り',zone:'西ゲートゾーン',alias:'西口 店頭 表示',
    mode:'walk',p:[-610.8477777069426, 1.64, -215.6690945219567],t:[-616.34, 1.43, -211.41],fov:65,mark:[-616.34, 0.03, -211.41]})
  all.push({index:-1,code:'WESTMAP',name:'西ゲート 案内板と立て看板',zone:'西ゲートゾーン',alias:'西口 会場案内 地図',
    mode:'walk',p:[-588.1448780094843, 1.753077027301493, -237.19681467320956],t:[-598.05, 1.61, -239.76],fov:41,mark:[-598.05, 0.03, -239.76]})
  all.push({index:-1,code:'LIGHTPLAZA',name:'光の広場 遊具脇の道',zone:'大屋根リング',alias:'遊び場 石敷き',
    mode:'walk',p:[299.1975930721251, 1.6960830533829898, -5.9137637611990215],t:[298.42, 0.52, -10.89],fov:39,mark:[298.42, 0.03, -10.89]})
  all.push({index:-1,code:'RINGINSIDE',name:'大屋根リング 内側の側溝',zone:'大屋根リング',alias:'光の広場 昇降路',
    mode:'walk',p:[298.6552528587478, 1.64, -62.00513157897989],t:[300, 1.07, -56.18],fov:71,mark:[300, 0.03, -56.18]})
  all.push({index:-1,code:'WESTPAV',name:'西ゲートの路面サイン',zone:'西ゲート',alias:'西門 床 文字 目地 WELCOME THANK YOU',
    mode:'walk',p:[-605.49,1.67,-261.96],t:[-600.505,.74,-269.453],fov:69,mark:[-603.06,.1,-265.61]})
  all.push({index:-1,code:'EASTPAV',name:'東ゲートの路面サイン',zone:'東ゲート',alias:'東門 床 文字 目地 WELCOME THANK YOU',
    mode:'walk',p:[536.443,1.67,-122.581],t:[545.906,1,-134.22],fov:67,mark:[539.461,.1,-126.293]})
  all.push({index:-1,code:'PARASOL',name:'日傘と植え込み',zone:'いのちパーク',alias:'緑の日傘 パラソル 丸ベンチ 足元',
    mode:'walk',p:[-55.61,1.67,144.33],t:[-54.238,1.23,140.82],fov:63,mark:[-54.32,1.3,141.88]})
  all.push({index:-1,code:'PARKSW',name:'いのちパーク南西の案内板',zone:'シグネチャーゾーン',alias:'動的平衡館前 会場図 周辺地図 日傘 植え込み',
    mode:'walk',p:[-48.09,1.67,136.845],t:[-55.43,1.01,140.52],fov:64,mark:[-58.939,1.29,144.993]})
  all.push({index:-1,code:'PARKSE',name:'いのちパーク南東の分別箱',zone:'シグネチャーゾーン',alias:'ゴミ箱 ごみ箱 分別 くず入れ 植え込み 日傘 ベンチ null²南',
    mode:'walk',p:[-20.5,1.67,175.95],t:[-17.93,.97,181.3],fov:66,mark:[-18.779,.69,181.126]})
  all.push({index:-1,code:'FORECOURT',name:'null²前の遊歩道',zone:'シグネチャーゾーン',alias:'ヌルヌル 前庭 手すり 西 いのちパーク 舗装 誘導帯',
    mode:'walk',p:[-37.03,1.67,157.56],t:[-29.97,.65,156.55],fov:66,mark:[-31.772,.03,161.141]})
  all.push({index:-1,code:'IRISHG',name:'アイルランド館前の植栽',zone:'エンパワーリングゾーン',alias:'金の輪 Ireland 樹木 植え込み',
    mode:'walk',p:[279.2,1.67,-118.967],t:[272.612,.95,-122.001],fov:65,mark:[272.612,.13,-122.001]})
  all.push({index:-1,code:'PARKX',name:'いのちパークの案内板',zone:'シグネチャーゾーン',alias:'X いのちパーク 地図 案内図 幟 照明柱',
    mode:'walk',p:[-17.58,1.67,36.63],t:[-13.94,1.42,30.96],fov:60,mark:[-13.13,1.3,31.173]})
  all.push({index:-1,code:'MAP66',name:'66番柱の案内板',zone:'大屋根リング下',alias:'地図 案内図 カタール館 グラウンドウォーク',
    mode:'walk',p:[309.45,1.67,84.45],t:[310.269,1.21,81.231],fov:58,mark:[310.269,1.32,81.231]})
  all.push({index:-1,code:'UAEDINE',name:'UAE館 レストラン入口',zone:'エンパワーリングゾーン',
    alias:'P18 UAEパビリオンレストラン UAE レストラン UAE カフェ UAE館 カフェ アラブ首長国連邦 レストラン エミラティ料理 持ち帰り テイクアウト ラクダミルク デーツ UAE Restaurant',
    mode:'walk',p:diningDoor[1],t:diningDoor[2],street:[diningDoor[1],diningDoor[2]],fov:diningDoor[3],mark:diningMark})
  all.push({index:-1,code:'HEIDICAFE',name:'ハイジカフェ 1階の入口',zone:'エンパワーリングゾーン',
    alias:'P22 スイス館 カフェ スイスパビリオン ハイジ・カフェ はいじ 4階 Heidi Cafe Heidi Café Switzerland Swiss',
    mode:'walk',p:[174.407,1.67,114.657],t:[177.298,1.45,115.466],street:[[174.407,1.67,114.657],[177.298,1.45,115.466]],fov:innerWidth<innerHeight?75:60,mark:[177.297,1.4,115.461]})
  all.push({index:-1,code:'UAEG',name:'UAE館前の植栽',zone:'エンパワーリングゾーン',alias:'アラブ首長国連邦 デーツ ナツメヤシ 館前 敷き材',
    mode:'walk',p:[275.2,1.67,125.2],t:[270.67,1.03,131.93],fov:59,mark:[270.65,0.3,131.5]})
  // 南の植樹列を一望し、「歩く」で傘と座面のそばに降りる。
  all.push({index:-1,code:'PARKSEAT',name:'いのちパークの円形ベンチ',zone:'シグネチャーゾーン',alias:'イス 椅子 腰掛け 植樹 休憩 日傘 パラソル',
    mode:'air',p:[-55.17,16.78,157.59],t:[-32.72,.76,83.48],fov:43.05,
    mark:[-49.96,.43,127.61],street:[[-47.8,1.67,131.21],[-49.85,1.07,127.61]]})
  all.push({index:-1,code:'BENCH54',name:'54番柱の木製ベンチ',zone:'大屋根リング下',alias:'長椅子 イス いす 腰掛け 休憩 グラウンドウォーク',
    mode:'walk',p:[299.5899,1.67,-132.9843],t:[304.7532,1.22,-137.1724],fov:65,mark:[304.7532,.44,-137.1724]})
  all.push({index:-1,code:'RAMP',name:'東側の上り坂',zone:'大屋根リング屋上',alias:'斜路 登路 スカイウォーク 坂道 手すり',
    mode:'roof',p:[317.7199,17.801,33.3937],t:[318.7823,17.171,27.8898],fov:68,mark:[317.7199,16.13,33.3937]})
  const countries=all.flatMap(s=>(s.members||[]).map(m=>{
    const shared=s.members.length>1
    const name=shared?m.name.replace(/館$/,'')+(s.code==='P29'?'':'館'):s.name
    // S14 の施設別名には国名も含まれる。各国には施設の和名と英名だけを引き継ぐ。
    const hallAlias=s.code==='S14'?'Commons D':s.alias
    return {...s,name,zone:shared?s.name+' 内':s.zone,alias:[hallAlias,s.name,m.kana,m.en,m.full].join(' '),member:true,order:m.kana}
  })).sort((a,b)=>a.order.localeCompare(b.order,'ja'))
  const places=cosmo?[cosmo,...all]:all
  const library=[...spots,...places,...countries.filter(s=>all.find(t=>t.code===s.code).members.length>1)]
  let searchIndex
  function search(q){
    // 入力語を蓄積せず、最初の検索で固定の施設名・別名だけを正規化する。
    searchIndex??=library.map(s=>({
      s,title:normalize(s.name),key:s.mode+'\n'+s.name,
      names:normalize([s.name,s.alias,s.zone,s.code,englishName(s.name),englishName(s.zone),s.code==="P22"?"Swiss Pavilion":"",...(!s.member&&s.members?.length===1?Object.values(s.members[0]):[])].join(' '))
    }))
    const ranks=Array.from({length:6},()=>new Map())
    for(const {s,title,key,names} of searchIndex){
      if(!names.includes(q)&&!marketMatch(s,q))continue
      // 同名の上空と地上は両方残し、完全一致だけ地上を優先。同順位は元の順。
      const rank=title===q?(s.mode==='walk'?0:1):marketFirst.has(q)&&marketMatch(s,q)?2:title.startsWith(q)?3:title.includes(q)?4:5
      // 同名・同モードの散策地点は同じ表示順で施設に置き換え、別コードの施設は残す。
      const group=ranks[rank],first=group.get(key)
      if(!first||(!first.code&&s.code))group.set(key,s)
      else if(s.code&&s.code!==first.code)group.set(key+'\n'+s.code,s)
    }
    return ranks.flatMap(group=>[...group.values()])
  }
  const groups={tour:cosmo?[spots[0],cosmo,...spots.slice(1)]:spots,all:places,countries}
  const radar=$('#mini'),map=$('#atlas'),dialog=$('#guide'),list=$('#places'),field=$('#find')
  const focus=$('#mapTitle'),pins=$('#pins')
  let mode='tour',group=spots,highlight=null,scale=1,cx=-90,cz=-180
  let frame=null,labels=true,paths=true,visible=null,selected=null
  const mapRatio=2
  const mini={},layer=$('#zoneLabels'),miniZoom=$('#mHere')
  // ミニ地図の表示寸法だけを再利用する。変更通知では描かず、次の判定で実寸を読む。
  let measureMini=true
  const invalidateMiniSize=()=>{measureMini=true}
  const miniObserver=new ResizeObserver(invalidateMiniSize)
  miniObserver.observe(radar)
  const options={signal:modelSignal}
  addEventListener('resize',invalidateMiniSize,options)
  window.visualViewport?.addEventListener('resize',invalidateMiniSize,options)
  addEventListener('pageshow',invalidateMiniSize,options)
  document.addEventListener('visibilitychange',invalidateMiniSize,options)
  document.addEventListener('resume',invalidateMiniSize,options)
  modelSignal.addEventListener('abort',()=>miniObserver.disconnect(),{once:true})
  let tourMarks
  const walk=paper(()=>{if(paths)render()},true)
  const venue=paper(()=>{mini.width=0;if(!paths||!walk.image?.naturalWidth)render()})
  venue.load()
  function loadMaps(){
    venue.load()
    if(paths)walk.load()
  }
  const overview=()=>scale===1&&cx===-90&&cz===-180
  const fit=(a=map.clientWidth,b=map.clientHeight)=>Math.min((a-30)/1640,(b-94)/1200)
  radar.addEventListener('contextrestored',()=>{mini.width=0;venue.load()})
  map.addEventListener('contextrestored',()=>{
    if(!dialog.open)return
    loadMaps()
    render()
  })

  const callouts=zones.map(zone=>{
    const [key,name,color]=zone,button=document.createElement('button')
    const letter=document.createElement('b')
    button.dataset.zone=letter.textContent=key
    button.append(letter,name+(['W','E'].includes(key)?'ゾーン':''))
    button.style.setProperty('--zone',color)
    button.setAttribute('aria-label',name+'ゾーンを拡大')
    button.onclick=()=>showZone(zone)
    layer.append(button)
    return {button,zone}
  })
  const gates=['B44-3','B0-9'].map((code,i)=>{
    const s=all.find(t=>t.code===code),button=document.createElement('button')
    button.className='gate';button.textContent=s.name
    button.style.setProperty('--zone',i?'#c7333e':'#1566b4')
    button.onclick=()=>pick(s)
    layer.append(button)
    return {button,s}
  })
  function overviewLabels(g,a,b,dx,dz,k,project){
    const compact=a<570||b<540
    const places=compact?
      [[.25,.06],[.16,.49],[.65,.125],[.775,.26],[.77,.79],[.16,.62],[.21,.77],[.51,.94]]:
      [[.30,.07],[.155,.52],[.51,.15],[.735,.255],[.84,.71],[.16,.66],[.255,.84],[.56,.94]]
    // ラベルの寸法をまとめて読み、位置変更のたびに再レイアウトさせない。
    for(const {button} of callouts)if(button.hidden!==paths)button.hidden=paths
    const widths=paths?[]:callouts.map(({button})=>button.offsetWidth/2)
    const sizes=gates.map(({button})=>[button.offsetWidth/2,button.offsetHeight/2])
    const pos=(button,x,y,w)=>{
      const left=clamp(x,w+7,a-w-7)
      button.style.left=left+'px';button.style.top=y+'px'
      return left
    }
    const top=compact?56:70
    callouts.forEach(({button,zone:[,,color,x,z]},i)=>{
      if(paths)return
      const [fx,fy]=places[i]
      const v=top+fy*(b-top-(compact?45:55))
      const u=pos(button,fx*a,v,widths[i])
      const X=dx+x*k,Y=dz+z*k
      g.beginPath();g.moveTo(X,Y);g.lineTo(u,v)
      g.lineWidth=3;g.strokeStyle='#ffffffcc';g.stroke()
      g.lineWidth=1.15;g.strokeStyle=color;g.stroke()
      g.beginPath();g.arc(X,Y,compact?3.2:4.5,0,tau)
      g.fillStyle=color;g.fill();g.lineWidth=1.5;g.strokeStyle='#fff';g.stroke()
    })
    for(const [i,{button,s}] of gates.entries()){
      const [x,y]=project(s)
      pos(button,x,y-sizes[i][1]-6,sizes[i][0])
    }
  }
  const sample={}
  function diagram(canvas,zoom,x,z,isMini,a,b){
    const ratio=isMini?Math.min(2,devicePixelRatio||1):mapRatio
    if(!a||!b)return
    const width=Math.round(a*ratio),height=Math.round(b*ratio)
    const r=isMini?Math.min(a*.36,49):33,yaw=nav.focus.yaw
    if(isMini){
      const valid=canvas.width===width&&canvas.height===height&&mini.width===a&&mini.height===b&&mini.ratio===ratio&&mini.zoom===zoom
      // 前回の判定値で初動と停止を見分ける。どちらも微小差を残さない。
      const changed=valid&&(x!==sample.x||z!==sample.z||yaw!==sample.yaw)
      const continuing=sample.moving&&changed
      sample.x=x;sample.z=z;sample.yaw=yaw;sample.moving=changed
      if(valid&&mini.x===x&&mini.z===z&&mini.yaw===yaw)return
      // 連続中だけ、最後に描いた地図と扇形の両方がバッファの1/32画素未満ならまとめる。
      if(continuing&&Math.max(Math.hypot(x-mini.x,z-mini.z)*zoom,Math.abs(yaw-mini.yaw)*r)*ratio<1/32)return
      Object.assign(mini,{width:a,height:b,ratio,zoom,x,z,yaw})
    }
    if(canvas.width!==width)canvas.width=width
    if(canvas.height!==height)canvas.height=height
    const g=canvas.getContext('2d')
    g.setTransform(ratio,0,0,ratio,0,0)
    const dx=a/2-x*zoom,dz=b/2-z*zoom
    const project=s=>[(s.mark[0]-x)*zoom+a/2,(s.mark[2]-z)*zoom+b/2]
    baseMap(g,!isMini&&paths&&walk.image?.naturalWidth?walk.image:venue.image,dx,dz,zoom,a,b,isMini,paths)
    const p=nav.focus.base
    const px=p.x*zoom+dx,pz=p.z*zoom+dz
    if(isMini){
      g.fillStyle='#14354455';g.fillRect(0,0,a,b)
      g.strokeStyle='#fff';g.lineWidth=1.5
      g.beginPath();g.arc(dx,dz,322*zoom,0,tau);g.stroke()
    }else{
      visible=[]
      layer.hidden=!overview()||!!highlight&&!paths
      if(!layer.hidden)overviewLabels(g,a,b,dx,dz,zoom,project)
      if(!layer.hidden&&paths){
        const landmarks=['L05','L06','W11','E10','F1','A1','B0-7']
        const list=landmarks.map(c=>all.find(s=>s.code===c))
        visible=stations(g,list,project,a,b,zoom,[px-12,pz-12,px+12,pz+12],highlight,false)
      }
      if(!overview()){
        const selection=field.value||mode!=='tour'?group:(tourMarks??=[...spots,...all.filter(s=>/^[EWCLSPX]\d|^B(0-9|44-3|0-7)$/.test(s.code)&&!spots.some(t=>t.name===s.name))])
        visible=stations(g,selection,project,a,b,zoom,[px-11,pz-11,px+11,pz+11],highlight,mode==='tour'&&!field.value)
      }
      mapScale(g,a,b,zoom)
    }
    const angle=yaw-Math.PI*.5
    const grad=g.createRadialGradient(px,pz,2,px,pz,r)
    grad.addColorStop(0,'#ff4b40dd');grad.addColorStop(1,'#ff4b4000')
    g.beginPath();g.moveTo(px,pz);g.arc(px,pz,r,angle-.61,angle+.61);g.fillStyle=grad;g.fill()
    g.beginPath();g.arc(px,pz,isMini?4.6:6.5,0,tau);g.fillStyle='#f13e32';g.strokeStyle='#fff';g.lineWidth=2;g.fill();g.stroke()
    if(!isMini&&highlight){
      const [x,z]=project(highlight)
      if(x<0||z<0||x>a||z>b)return
      g.beginPath();g.arc(x,z,7,0,tau);g.fillStyle='#163746';g.fill();g.stroke()
      g.font='600 13px sans-serif';g.textAlign='center'
      const name=groupName(highlight)
      const width=Math.min(a-20,g.measureText(name).width+24)
      const tx=clamp(x,width/2+6,a-width/2-6),tz=z<94?z+31:z-31
      g.beginPath();g.roundRect(tx-width/2,tz-15,width,30,15);g.fillStyle='#113743';g.fill()
      g.fillStyle='#fff';g.fillText(name,tx,tz+4,width-16)
      visible.unshift({s:highlight,x,y:z,box:[tx-width/2,tz-15,tx+width/2,tz+15]})
    }
  }
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  function render(){
    if(dialog.open&&frame===null)frame=requestAnimationFrame(paint)
  }
  function paint(){
    frame=null
    if(!dialog.open)return
    const a=map.clientWidth,b=map.clientHeight
    if(!a||!b)return
    map.parentElement.classList.toggle('overview',overview()&&!paths)
    const tip=$('#mapTip'),text=overview()?'ゾーンを選んで拡大':'施設名や通路を選んで移動'
    if(originalLabel(tip)!==text&&tip.textContent!==visitorText(text))tip.textContent=text
    $('#mFit').disabled=overview()&&!field.value&&mode==='tour'
    $('#mOut').disabled=scale===1
    $('#mIn').disabled=scale===20
    diagram(map,fit(a,b)*scale,cx,cz,false,a,b)
  }
  function center(s){
    // 次の描画まで、旧一覧のピンで新しい検索結果を上書きしない。
    visible=null
    highlight=s
    if(s&&!overview()&&(s.mark[0]!==cx||s.mark[2]!==cz)){
      const [x,,z]=s.mark,fs=fit()*scale
      if(Math.abs(x-cx)*fs>map.clientWidth*.39||Math.abs(z-cz)*fs>map.clientHeight*.32){cx=x;cz=z}
    }
    if(!focus.hidden)focus.hidden=true
    render()
  }
  function pick(s){
    if(!dialog.open)return
    closeMap()
    if(s===cosmo){
      // 上演用の地図でも、列車を選んだ時だけ観覧を終えてから乗る。
      if(document.body.dataset.act)$('#back').click()
      go(metro)
      if(nav.spot===metro)nav.boardTrain()
      return
    }
    go(s)
  }
  const rows=new Map(),tabs=document.querySelectorAll('[data-list]')
  let listedName,listedMode,listedCode
  function setPressed(button,on){
    const value=String(on)
    if(button.getAttribute('aria-pressed')!==value)button.setAttribute('aria-pressed',value)
  }
  function rowFor(s){
    let row=rows.get(s)
    if(!row){
      row=document.createElement('button')
      const order=document.createElement('b'),title=document.createElement('span')
      order.textContent=s.code&&/^[CSPXWEL]\d/.test(s.code)?s.code:s.index>=0?digit(s.index+1):''
      if(!order.textContent)order.append(icon('pin'))
      const zone=zoneOf(s)
      if(zone&&s.code){order.className='zoneCode';order.style.setProperty('--zone',zone[2])}
      const subtitle=document.createElement('small')
      title.textContent=s.name
      subtitle.textContent=s.zone+' ・ '+(s===cosmo?'早送り可':{walk:'地上',air:'上空',roof:'屋上',food:'拡大',seat:'観客席'}[s.mode])
      if(s.mode==='walk'&&northMarkets.has(s.code))subtitle.textContent+=' → 館内へ'
      title.append(subtitle)
      row.append(order,title,icon('right'))
      if(s.code)row.dataset.venue=s.code
      row.onclick=()=>{if(row.parentNode===list)pick(s)}
      row.onpointerenter=e=>{if(e.pointerType==='mouse')center(s)}
      row.onfocus=()=>center(s)
      rows.set(s,row)
    }
    const current=String(s.name===listedName&&s.mode===listedMode&&s.code===listedCode)
    if(row.getAttribute('aria-current')!==current)row.setAttribute('aria-current',current)
    return row
  }
  list.onpointerleave=()=>{if(!field.value||selected)center(null)}
  function updateList(){
    const q=normalize(field.value.trim()),previous=group,spot=nav.spot
    group=selected?all.filter(s=>zoneOf(s)===selected):q?search(q):groups[mode]
    // 固定の一覧と現在地が同じなら各行の再照合を省く。検索・ゾーンは毎回別の配列になる。
    const sameSpot=spot.name===listedName&&spot.mode===listedMode&&spot.code===listedCode
    if(!group.length){
      const p=document.createElement('p');p.textContent='該当する施設がありません。';list.replaceChildren(p)
    }else if(group!==previous||!sameSpot||list.children.length!==group.length){
      listedName=spot.name;listedMode=spot.mode;listedCode=spot.code
      const items=group.map(rowFor)
      if(list.children.length!==items.length||items.some((row,i)=>list.children[i]!==row))list.replaceChildren(...items)
    }
    list.scrollTop=0
    for(const b of tabs)setPressed(b,b.dataset.list===mode)
    if(q&&group.length&&!selected){
      const first=group[0]
      cx=first.mark[0];cz=first.mark[2]
      scale=Math.max(scale,2.5)
      center(first)
    }
    else center(null)
  }
  function nearest(e){
    const box=map.getBoundingClientRect()
    const u=e.clientX-box.left,v=e.clientY-box.top
    const fs=fit()*scale,x=(u-box.width/2)/fs+cx,z=(v-box.height/2)/fs+cz
    let d=e.pointerType==='touch'?15:10,t=null
    for(const {s,x:a,y:b,box} of visible??[]){
      if(box&&u>=box[0]&&v>=box[1]&&u<=box[2]&&v<=box[3])return [x,z,s]
      const r=Math.hypot(u-a,v-b)
      if(r<d){t=s;d=r}
    }
    return [x,z,t]
  }
  function reset(){
    cx=-90;cz=-180;scale=1;highlight=null
    if(!focus.hidden)focus.hidden=true
  }
  function showZone(zone){
    selected=zone;mode='all'
    field.value=zone[1]+'ゾーン'
    const [left,top,right,bottom]=zone[5]
    cx=(left+right)/2;cz=(top+bottom)/2
    scale=clamp(Math.min((map.clientWidth-40)/(right-left),(map.clientHeight-116)/(bottom-top))/fit(),1.1,20)
    updateList()
  }
  function locate(){
    cx=nav.focus.base.x;cz=nav.focus.base.z
    scale=clamp(Math.min(map.clientWidth,map.clientHeight)/320/fit(),1.2,20)
    center(null)
  }
  function moveTo(e){
    // ズーム直後のタップだけは、当たり判定を最新の施設配置と同期する。
    if(!dialog.open)return
    if(frame!==null){cancelAnimationFrame(frame);paint()}
    const [x,z,s]=nearest(e),fs=fit()*scale
    if(s){pick(s);return}
    if(overview()&&!paths){
      // 全域の空白を選ぶと周囲を拡大。重なり合った地点を直接選ばない。
      setZoom(2.8,x,z)
      return
    }
    const onPath=paths&&trailPoint(x,z,Math.min(7,5/fs))
    if(onPath){
      const position=nav.near(...onPath,.8)
      if(position){
        const [a,b]=position,angle=nav.focus.yaw
        pick({name:'会場散策',zone:'地上の散策路',index:-1,mode:'walk',mark:[a,0,b],p:[a,1.67,b],
          t:[a+20*Math.sin(angle),2.1,b-20*Math.cos(angle)],fov:62})
        return
      }
    }
    const roof=Math.abs(Math.hypot(x,z)-322.55)<15.65&&w.terrainMap.height(x,z)>11
    const p=nav.near(x,z,Math.min(5,4/fs))
    if(!roof&&!p){
      if(!paths&&!nav.near(x,z,42)){
        pick({name:'夢洲の眺め',index:-1,zone:'夢洲上空',mark:[x,1,z],p:[x+48,102,z+85],t:[x,0,z],fov:55,mode:'air'})
        return
      }
      focus.textContent='白い道や広場を選んでください'
      focus.hidden=false
      return
    }
    closeMap()
    const [u,v]=roof?[x,z]:p
    nav.land(u,v,{index:-1,name:'会場散策',zone:'夢洲',mark:[u,0,v]})
  }
  const pointers=new Map(),zoomTouches=new Set(),tapDistance=6
  let drag=null
  function clearInteraction(){
    if(frame!==null){cancelAnimationFrame(frame);frame=null}
    pointers.clear();zoomTouches.clear();drag=null;visible=null
  }
  function mapClosed(){
    if(dialog.open)return
    clearInteraction()
    // 移動先を読み込む前に全体地図だけを縮める。再表示時は diagram が実寸に戻す。
    if(map.width!==1||map.height!==1)map.width=map.height=1
  }
  function closeMap(){
    dialog.close()
    mapClosed()
  }
  function gesture(){
    const [p,q]=pointers.values(),box=map.getBoundingClientRect()
    return {x:(p.x+q.x-box.width)/2-box.left,z:(p.y+q.y-box.height)/2-box.top,d:Math.max(1,Math.hypot(p.x-q.x,p.y-q.y))}
  }
  // 指の増減後は今の地図と残った指を基準にする。タップ候補は最初の押下だけ。
  function startDrag(tap=false){
    if(pointers.size===1){
      const [p]=pointers.values()
      drag={x:p.x,y:p.y,cx,cz,tap}
    }else if(pointers.size===2)drag={cx,cz,scale,fs:fit()*scale,pinch:gesture(),tap:false}
    else drag=null
  }
  map.onpointerleave=()=>{if(!pointers.size&&highlight)center(null)}
  map.onpointerdown=e=>{
    if(e.button!==0||!dialog.open)return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    map.setPointerCapture(e.pointerId)
    startDrag(pointers.size===1&&!zoomTouches.size)
  }
  map.onpointermove=e=>{
    if(!pointers.has(e.pointerId)){
      if(e.pointerType!=='mouse'||!visible)return
      const s=nearest(e)[2]
      if(s!==highlight&&(!overview()||!field.value)){highlight=s;render()}
      map.style.cursor=s?'pointer':overview()&&!paths?'zoom-in':'crosshair'
      return
    }
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(!drag)return
    if(drag.pinch){
      const now=gesture(),start=drag.pinch
      const n=clamp(drag.scale*now.d/start.d,1,20)
      setZoom(n,drag.cx+start.x/drag.fs-now.x/(fit()*n),drag.cz+start.z/drag.fs-now.z/(fit()*n))
      return
    }
    const x=drag.x-e.clientX,z=drag.y-e.clientY
    if(drag.tap&&Math.hypot(x,z)<tapDistance)return
    drag.tap=false
    const fs=fit()*scale
    setZoom(scale,drag.cx+x/fs,drag.cz+z/fs)
  }
  function endPointer(e,up=false){
    if(!pointers.delete(e.pointerId))return
    const tap=up&&drag?.tap&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<tapDistance
    startDrag()
    if(tap)moveTo(e)
  }
  map.onpointerup=e=>endPointer(e,true)
  map.onpointercancel=map.onlostpointercapture=endPointer
  function setZoom(n,x=cx,z=cz){
    scale=clamp(n,1,20)
    if(scale===1)reset()
    else{cx=clamp(x,-953,791);cz=clamp(z,-816,412)}
    center(null)
  }
  // 押したまま別の操作で拡大・縮小しても、古い中心からの移動や解放時の選択を起こさない。
  function zoomControl(change){
    return e=>{
      change(e)
      if(pointers.size)startDrag()
    }
  }
  // 拡大ボタンの click より先に地図側の指が離れても、行先を選ばない。
  for(const button of [$('#mIn'),$('#mOut'),$('#mFit'),miniZoom]){
    button.onpointerdown=e=>{
      if(e.pointerType!=='touch'||!dialog.open)return
      zoomTouches.add(e.pointerId)
      if(drag)drag.tap=false
    }
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{zoomTouches.delete(e.pointerId)}
  }
  map.onwheel=zoomControl(e=>{
    e.preventDefault()
    const [x,z]=nearest(e),n=clamp(scale*Math.exp(-e.deltaY*.0018),1,20)
    setZoom(n,x+(cx-x)*scale/n,z+(cz-z)*scale/n)
  })
  $('#mIn').onclick=zoomControl(()=>setZoom(scale*1.55))
  $('#mOut').onclick=zoomControl(()=>setZoom(scale/1.55))
  $('#mFit').onclick=zoomControl(()=>{reset();selected=null;field.value='';mode='tour';updateList()})
  miniZoom.onclick=zoomControl(locate)
  function setPaths(on){
    paths=on
    loadMaps()
    setPressed($('#mTrails'),on)
    setPressed($('#mVenue'),!on)
    const key=$('#mapKey'),tip=$('#mapTip')
    if(key.hidden===on)key.hidden=!on
    if(tip.hidden!==on)tip.hidden=on
    center(null)
  }
  $('#mTrails').onclick=()=>setPaths(true)
  $('#mVenue').onclick=()=>setPaths(false)
  for(const b of tabs)b.onclick=()=>{
    selected=null;mode=b.dataset.list;field.value='';updateList()
  }
  field.oninput=()=>{
    selected=null
    const zone=zones.find(t=>field.value===t[1]+'ゾーン')
    if(zone)showZone(zone)
    else{if(!field.value)reset();updateList()}
  }
  field.onkeydown=e=>{
    if(!e.isComposing&&e.key==='Enter'&&group.length){
      e.preventDefault();e.stopPropagation()
      pick(group[0])
    }
  }
  function show(near=false){
    clearInteraction()
    nav.stop();last=-1;sample.moving=false;measureMini=true
    mode='tour';field.value='';selected=null
    dialog.showModal()
    reset();setPaths(near)
    if(near)locate()
    updateList()
  }
  $('#map').onclick=$('#showMap').onclick=()=>show()
  $('#others').onclick=()=>show()
  $('#radar').onclick=()=>show(true)
  // close は後から届く。すでに開き直した地図の描画・ドラッグを消さない。
  dialog.addEventListener('close',mapClosed)
  new ResizeObserver(()=>{
    if(dialog.open&&frame===null&&(map.width!==map.clientWidth*mapRatio||map.height!==map.clientHeight*mapRatio)){
      visible=null
      render()
    }
  }).observe(map)
  $('#labels').onclick=e=>{
    labels=!labels;e.currentTarget.querySelector('span').textContent=labels?'オン':'オフ';e.currentTarget.setAttribute('aria-pressed',String(labels));ui.message(labels?'地名を表示します':'地名を隠しました')
  }
  const anchors=[9,3,8,7,2,4,5,6,1,10].map(i=>{
    const s=spots[i],b=document.createElement('button')
    b.className='marker';b.textContent=s.name;b.hidden=true
    b.onclick=()=>go(s)
    pins.appendChild(b)
    return {s,b,p:new Vector3(...s.mark),x:NaN,y:NaN}
  })
  const projected=new Vector3(),used=new Float64Array(6)
  let last=-1
  function update(sec){
    if(document.body.dataset.act||dialog.open){sample.moving=false;measureMini=true;return}
    if(sec-last>.085){
      const p=nav.focus.base,r=nav.focus.mode==='air'&&nav.focus.range>250?960:320
      let a=mini.width,b=mini.height
      if(measureMini||!a){
        a=radar.clientWidth;b=a&&radar.clientHeight
        // 読み込み中など非表示の寸法は保存しない。
        measureMini=!a||!b
      }
      if(a&&b)diagram(radar,a/r,p.x,p.z,true,a,b)
      else sample.moving=false
      last=sec
    }
    const hide=!labels||nav.focus.mode!=='air'||nav.focus.range<89
    if(pins.hidden!==hide)pins.hidden=hide
    if(hide)return
    const width=innerWidth,height=innerHeight,limit=width<620?4:6
    let count=0
    for(const anchor of anchors){
      const {s,b,p}=anchor
      const v=projected.copy(p).project(w.camera),x=(v.x+1)*width*.5,y=(1-v.y)*height*.5-59
      let ok=count<limit&&v.z<1&&x>(width<620?53:76)&&x<width-(width<620?54:85)&&y>Math.min(126,height*.27)&&y<height-(width<940?198:151)&&s.index!==nav.spot.index
      for(let i=0;ok&&i<count;i+=2)if(Math.abs(x-used[i])<139&&Math.abs(y-used[i+1])<66)ok=false
      if(ok){
        used[count++]=x;used[count++]=y
        const left=Math.round(x),top=Math.round(y)
        if(anchor.x!==left||anchor.y!==top){
          anchor.x=left;anchor.y=top
          b.style.transform='translate3d('+left+'px,'+top+'px,0) translateX(-50%)'
        }
      }
      if(b.hidden===ok)b.hidden=!ok
    }
  }
  function step(point,d){
    const entries=point.member?countries:all
    const idx=entries.findIndex(s=>s.code===point.code&&s.name===point.name)
    if(idx>=0)go(entries[(idx+d+entries.length)%entries.length])
  }
  return {update,show,all,step,countries}
}
