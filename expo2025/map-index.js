// 乃村アークス施工写真の下段9列。協会の参加者・出展施設一覧と照合した原文。
// 番号は施設ごと。コモンズ、北欧館、バルト館などは各国を五十音順に掲載。
import {draw as flag} from './approach-flags.js'
export const venues=[["C08","ポップアップステージ 北",66,-283],["P10","ポップアップステージ 東内",271,-63],["W08","ポップアップステージ 西",-356,-169],["E04","ポップアップステージ 東外",388,-95],["E14","ラウンジ＆ダイニング",283,251],["E15","ポップアップステージ 南",242,257]]
const columns=[
 [
  ["C07","アゼルバイジャン","Azerbaijan","az"],
  ["C05","アルメニア","Armenia","am"],
  ["C17","インド","India","in"],
  ["C16","インドネシア","Indonesia","id"],
  ["C18","ウズベキスタン","Uzbekistan","uz"],
  ["C22","エジプト","Egypt","eg"],
  ["C23","エチオピア","Ethiopia","et"],
  ["C15","オーストラリア","Australia","au"],
  ["C23","カーボベルデ","Cabo Verde","cv"],
  ["C23","ガイアナ","Guyana","gy"],
  ["C05","カザフスタン","Kazakhstan","kz"],
  ["C23","ガンビア","Gambia","gm"],
  ["C23","コートジボワール","Côte d’Ivoire","ci"],
  ["C14","サウジアラビア","Saudi Arabia","sa"],
  ["C23","ザンビア","Zambia","zm"],
  ["C23","シエラレオネ","Sierra Leone","sl"],
  ["C23","ジブチ","Djibouti","dj"],
  ["C23","ジャマイカ","Jamaica","jm"],
  ["C23","ジンバブエ","Zimbabwe","zw"],
  ["C13","スペイン","Spain","es"],
  ["C21","セネガル","Senegal","sn"],
  ["C19","セルビア","Serbia","rs"],
  ["C23","セントビンセント及びグレナディーン諸島","Saint Vincent and the Grenadines","vc"],
  ["C23","ソマリア","Somalia","so"],
  ["C12","タイ","Thailand","th"],
  ["C04","大韓民国","Republic of Korea","kr"],
  ["C23","タンザニア","Tanzania","tz"],
  ["C23","チャド","Chad","td"],
  ["C23","中央アフリカ","Central African Republic","cf"]
 ],
 [
  ["C23","ツバル","Tuvalu","tv"],
  ["C03","ドイツ","Germany","de"],
  ["C23","ドミニカ共和国","Dominican Republic","do"],
  ["C11","トルコ","Türkiye","tr"],
  ["C23","ナウル","Nauru","nr"],
  ["C01","ネパール","Nepal","np"],
  ["C23","ハイチ","Haiti","ht"],
  ["C23","パラグアイ","Paraguay","py"],
  ["C20","バングラデシュ","Bangladesh","bd"],
  ["C23","東ティモール","Timor-Leste","tl"],
  ["C23","フィジー","Fiji","fj"],
  ["C05","ブルネイ","Brunei Darussalam","bn"],
  ["C23","ベナン","Benin","bj"],
  ["C23","ミクロネシア","Micronesia","fm"],
  ["C23","モーリタニア","Mauritania","mr"],
  ["C10","モナコ","Monaco","mc"],
  ["C02","ルクセンブルク","Luxembourg","lu"],
  ["C23","レソト","Lesotho","ls"],
  ["C23","コモンズ-B館","Commons-B Pavilion",""],
  ["C05","コモンズ-F館","Commons-F Pavilion",""],
  ["C06","EXPO2025 デジタルウォレットパーク","EXPO2025 Digital Wallet Park",""],
  ["C08","ポップアップステージ 北","Pop-Up Stage North",""],
  ["C09","夜の地球","Earth at Night",""]
 ],
 [
  ["S05","アルジェリア","Algeria","dz"],
  ["S23","アンゴラ","Angola","ao"],
  ["S14","アンティグア・バーブーダ","Antigua and Barbuda","ag"],
  ["S01","イスラエル","Israel","il"],
  ["S09","イタリア","Italy","it"],
  ["S01","ウクライナ","Ukraine","ua"],
  ["S01","ウルグアイ","Uruguay","uy"],
  ["S22","英国","United Kingdom","gb"],
  ["S07","欧州連合","European Union","eu"],
  ["S15","オマーン","Oman","om"],
  ["S13","オランダ","Netherlands","nl"],
  ["S01","ガボン","Gabon","ga"],
  ["S14","カメルーン","Cameroon","cm"],
  ["S04","カンボジア","Cambodia","kh"],
  ["S14","ギニア","Guinea","gn"],
  ["S14","キューバ","Cuba","cu"],
  ["S01","グアテマラ","Guatemala","gt"],
  ["S01","クロアチア","Croatia","hr"],
  ["S14","コンゴ民主共和国","Democratic Republic of the Congo","cd"],
  ["S14","サントメ・プリンシペ","Sao Tome and Principe","st"],
  ["S01","サンマリノ","San Marino","sm"],
  ["S11","シンガポール","Singapore","sg"],
  ["S14","スーダン","Sudan","sd"],
  ["S01","スロバキア","Slovakia","sk"],
  ["S01","スロベニア","Slovenia","si"],
  ["S14","赤道ギニア","Equatorial Guinea","gq"],
  ["S14","タジキスタン","Tajikistan","tj"],
  ["S03","チュニジア","Tunisia","tn"],
  ["S02","チリ","Chile","cl"]
 ],
 [
  ["S14","トーゴ","Togo","tg"],
  ["S14","ナイジェリア","Nigeria","ng"],
  ["S14","パキスタン","Pakistan","pk"],
  ["S09","バチカン","The Holy See","va"],
  ["S01","パナマ","Panama","pa"],
  ["S14","パレスチナ","Palestine","ps"],
  ["S16","ハンガリー","Hungary","hu"],
  ["S14","ブータン","Bhutan","bt"],
  ["S12","ブルガリア","Bulgaria","bg"],
  ["S14","ブルキナファソ","Burkina Faso","bf"],
  ["S14","ベリーズ","Belize","bz"],
  ["S08","ベルギー","Belgium","be"],
  ["S20","ポーランド","Poland","pl"],
  ["S14","ホンジュラス","Honduras","hn"],
  ["S14","マーシャル","Marshall Islands","mh"],
  ["S14","マダガスカル","Madagascar","mg"],
  ["S14","マリ","Mali","ml"],
  ["S14","南スーダン","South Sudan","ss"],
  ["S14","モルドバ","Moldova","md"],
  ["S14","モンゴル","Mongolia","mn"],
  ["S01","モンテネグロ","Montenegro","me"],
  ["S14","ラオス","Lao PDR","la"],
  ["S06","ラトビア","Latvia","lv"],
  ["S06","リトアニア","Lithuania","lt"],
  ["S14","リベリア","Liberia","lr"],
  ["S21","ルーマニア","Romania","ro"],
  ["S01","コモンズ-C館","Commons-C Pavilion",""],
  ["S14","コモンズ-D館","Commons-D Pavilion",""],
  ["S17","コモンズ-E館","Commons-E Pavilion",""]
 ],
 [
  ["P36","アイスランド","Iceland","is"],
  ["P01","アイルランド","Ireland","ie"],
  ["P11","アメリカ合衆国","United States of America","us"],
  ["P18","アラブ首長国連邦","United Arab Emirates","ae"],
  ["P03","イエメン","Yemen","ye"],
  ["P03","ウガンダ","Uganda","ug"],
  ["P03","エスワティニ","Eswatini","sz"],
  ["P23","オーストリア","Austria","at"],
  ["P03","ガーナ","Ghana","gh"],
  ["P17","カタール","Qatar","qa"],
  ["P19","カナダ","Canada","ca"],
  ["P03","北マケドニア","North Macedonia","mk"],
  ["P03","ギニアビサウ","Guinea-Bissau","gw"],
  ["P03","キルギス","Kyrgyz Republic","kg"],
  ["P27","クウェート","Kuwait","kw"],
  ["P03","グレナダ","Grenada","gd"],
  ["P03","ケニア","Kenya","ke"],
  ["P03","コソボ","Kosovo","xk"],
  ["P03","コモロ","Comoros","km"],
  ["P21","コロンビア","Colombia","co"],
  ["P03","サモア","Samoa","ws"],
  ["P22","スイス","Switzerland","ch"],
  ["P36","スウェーデン","Sweden","se"],
  ["P03","スリナム","Suriname","sr"],
  ["P03","スリランカ","Sri Lanka","lk"],
  ["P03","セーシェル","Seychelles","sc"],
  ["P03","セントクリストファー・ネービス","Saint Christopher and Nevis","kn"],
  ["P03","セントルシア","Saint Lucia","lc"],
  ["P03","ソロモン","Solomon Islands","sb"]
 ],
 [
  ["P38","チェコ","Czechia","cz"],
  ["P28","中華人民共和国","China","cn"],
  ["P36","デンマーク","Denmark","dk"],
  ["P03","トリニダード・トバゴ","Trinidad and Tobago","tt"],
  ["P35","トルクメニスタン","Turkmenistan","tm"],
  ["P03","トンガ","Tonga","to"],
  ["P36","ノルウェー","Norway","no"],
  ["P34","バーレーン","Bahrain","bh"],
  ["P03","バヌアツ","Vanuatu","vu"],
  ["P03","パプアニューギニア","Papua New Guinea","pg"],
  ["P03","パラオ","Palau","pw"],
  ["P03","バルバドス","Barbados","bb"],
  ["P09","フィリピン","Philippines","ph"],
  ["P36","フィンランド","Finland","fi"],
  ["P26","ブラジル","Brazil","br"],
  ["P12","フランス","France","fr"],
  ["P03","ブルンジ","Burundi","bi"],
  ["P15","ベトナム","Viet Nam","vn"],
  ["P05","ペルー","Peru","pe"],
  ["P03","ボリビア","Bolivia","bo"],
  ["P20","ポルトガル","Portugal","pt"],
  ["P03","マラウイ","Malawi","mw"],
  ["P37","マルタ","Malta","mt"],
  ["P02","マレーシア","Malaysia","my"],
  ["P03","モーリシャス","Mauritius","mu"],
  ["P08","モザンビーク","Mozambique","mz"],
  ["P04","ヨルダン","Jordan","jo"],
  ["P03","ルワンダ","Rwanda","rw"]
 ],
 [
  ["P29","アセアン（東南アジア諸国連合）","Association of Southeast Asian Nations","asean"],
  ["P29","イーター機構","ITER Organization","iter"],
  ["P29","国際科学技術センター","International Science and Technology Center","istc"],
  ["P31","国際赤十字・赤新月運動","International Red Cross and Red Crescent Movement","red"],
  ["P30","国際連合","The United Nations","un"],
  ["P29","太陽に関する国際的な同盟","International Solar Alliance","isa"],
  ["P29","万博博物館","World Expo Museum","wem"],
  ["P29","国際機関館","International Organization Pavilion",""],
  ["P03","コモンズ-A館","Commons-A Pavilion",""],
  ["P07","空飛ぶクルマステーション","Advanced Air Mobility Station",""],
  ["P32","パビリオン・イベント当日登録／免税センター","Pavilion & Event Registration / Tax Refund Center",""],
  ["P13","フェスティバル・ステーション","Festival Station",""],
  ["P10","ポップアップステージ 東内","Pop-Up Stage East Inside",""],
  ["P16","ミャクミャクハウス","MYAKU-MYAKU HOUSE",""],
  ["P14","ロボット＆モビリティステーション","Robot & Mobility Station",""]
 ],
 [
  ["L01","ギャラリーWEST","Gallery WEST",""],
  ["L02","フューチャーライフエクスペリエンス","Future Life Experience",""],
  ["L03","TEAM EXPO パビリオン","TEAM EXPO Pavilion",""],
  ["L04","モビリティエクスペリエンス","Mobility Experience",""],
  ["L05","未来の都市","Future City",""],
  ["L06","EXPO アリーナ「Matsuri」","EXPO Arena “Matsuri”",""],
  ["L07","ジュニアSDGsキャンプ","Junior SDGs Camp",""],
  ["L08","万博サウナ「太陽のつぼみ」","EXPO SAUNA “TAIYO’s TSUBOMI”",""]
 ],
 [
  ["W01","テーマウィークスタジオ","Theme Weeks Studio",""],
  ["W02","TECH WORLD","TECH WORLD",""],
  ["W03","ガスパビリオンおばけワンダーランド","GAS PAVILION Obake Wonderland",""],
  ["W04","飯田グループ×大阪公立大学共同出展館","Joint Pavilion Iida Group × Osaka Metropolitan Univ.",""],
  ["W05","ORA外食パビリオン『宴～UTAGE～』","ORA Gaishoku Pavilion “UTAGE”",""],
  ["W06","BLUE OCEAN DOME （ブルーオーシャン・ドーム）","BLUE OCEAN DOME",""],
  ["W07","GUNDAM NEXT FUTURE PAVILION","GUNDAM NEXT FUTURE PAVILION",""],
  ["W08","ポップアップステージ 西","Pop-Up Stage West",""],
  ["W09","PASONA NATUREVERSE","PASONA NATUREVERSE",""],
  ["W10","よしもとwaraii myraii館","YOSHIMOTO Pavilion waraii myraii",""],
  ["W11","EXPOメッセ「WASSE」","EXPO Exhibition Center “WASSE”",""]
 ],
 [
  ["X01","Better Co-Being／宮田 裕章","Better Co-Being",""],
  ["X02","いのちの未来／石黒 浩","Future of Life",""],
  ["X03","いのちの遊び場 クラゲ館／中島 さち子","Playground of Life: Jellyfish Pavilion",""],
  ["X04","null²／落合 陽一","null²",""],
  ["X05","いのち動的平衡館／福岡 伸一","DYNAMIC EQUILIBRIUM OF LIFE",""],
  ["X06","いのちめぐる冒険／河森 正治","LIVE EARTH JOURNEY",""],
  ["X07","EARTH MART／小山 薫堂","EARTH MART",""],
  ["X08","Dialogue Theater –いのちのあかし–／河瀬 直美","Dialogue Theater",""]
 ],
 [
  ["E01","関西パビリオン","KANSAI Pavilion",""],
  ["E02","大阪ヘルスケアパビリオン Nest for Reborn","Osaka Healthcare Pavilion Nest for Reborn",""],
  ["E03","NTT Pavilion","NTT Pavilion",""],
  ["E04","ポップアップステージ 東外","Pop-Up Stage East Outside",""],
  ["E05","三菱未来館","Mitsubishi Pavilion",""],
  ["E06","パナソニックグループパビリオン「ノモの国」","Panasonic Group Pavilion “The Land of NOMO”",""],
  ["E07","住友館","Sumitomo Pavilion",""],
  ["E08","電力館 可能性のタマゴたち","Electric Power Pavilion - Eggs of Possibilities",""],
  ["E09","ウーマンズパビリオン","Women’s Pavilion in collaboration with Cartier",""],
  ["E10","日本館","Japan Pavilion",""],
  ["E11","EXPOホール「シャインハット」","EXPO Hall “Shining Hat”",""],
  ["E12","EXPO ナショナルデーホール「レイガーデン」","EXPO National Day Hall “Ray Garden”",""],
  ["E13","ギャラリー EAST","Gallery EAST",""],
  ["E14","ラウンジ＆ダイニング","Lounge & Dining",""],
  ["E15","ポップアップステージ 南","Pop-Up Stage South",""]
 ]
]
// 文字と図を常に同じ座標で描く。本文は和英2段、国際機関・コモンズ参加国には補助欄。
// 小さな組織マークは製作記録で判別できた色と外形のみ。原寸照合は調査票を参照。
const marks={
 iter:['#eca852','M0 0H14V8H13A6 6 0 0 0 1 8H0Z'],
 istc:['#637391','M1 3h2v2H1zM4 3h1v3H4zM6 4h2v2H6zM9 4h2v2H9zM12 4h1v2h-1z'],
 red:['#b4423f','M4 3h1v1h1v1H5v1H4V5H3V4H4ZM10 3a1.6 1.6 0 1 0 0 3a1.9 1.9 0 1 1 0-3'],
 isa:['#d5a270','M2 4L12 3L9 5L2 6Z'],
 wem:['#807ba7','M4 4L7 2L10 2L8 5L5 7Z']
}
function icon(c,id,x,y){
  const data=marks[id]
  if(!data){flag(c,id,x,y,13,8.5);return}
  c.save()
  c.translate(x,y)
  c.fillStyle='#fff'
  c.fillRect(0,0,13,8.5)
  c.fillStyle=data[0]
  c.fill(new Path2D(data[1]))
  c.restore()
}
export const zones={
  L:['フューチャーライフゾーン','Future Life Zone'],
  C:['コネクティングゾーン','Connecting Zone'],
  S:['セービングゾーン','Saving Zone'],
  P:['エンパワーリングゾーン','Empowering Zone'],
  W:['西ゲートゾーン','West Gate Zone'],
  X:['シグネチャーゾーン','Signature Zone'],
  E:['東ゲートゾーン','East Gate Zone'],
  F:['静けさの森ゾーン','Forest of Tranquility Zone']
}
const common={C05:'F',C23:'B',P03:'A',S01:'C',S14:'D'}
const ink='#1c1b26'
export function zoneIndex(c,tones,text,pill,mark,line){
  c.save()
  c.fillStyle='#fafafa'
  c.fillRect(5,619,886,400)
  const top=628,step=96.4,height=12.22
  for(const [id,i,n,offset] of [['L',0,1,0],['W',0,1,11],['C',1,2,0],['S',3,2,0],['P',5,3,0],['X',8,1,0],['E',8,1,11]]){
    const x=18+i*step,y=top+offset*height,col=tones[id],w=step*n-10
    c.fillStyle=col;c.fillRect(x,y,w,1.82)
    mark(c,x+10,y+13,9.5,col)
    text(c,id,x+10,y+13.5,12,'center','#fff')
    text(c,zones[id][0],x+23,y+10,7,'left',ink,w-23)
    text(c,zones[id][1],x+23,y+18,5,'left',ink,w-23)
  }
  for(let i=1;i<9;i++)line(c,13+i*step,654,13+i*step,1008,.38,'#e2e2e2')
  for(const [i,rows] of columns.entries()){
    const x=18+[1,2,3,4,5,6,7,0,0,8,8][i]*step
    const y0=top+31+((i===8||i===10)?11*height:0)
    for(const [j,[code,ja,en,id]] of rows.entries()){
      const y=y0+j*height
      if(id)icon(c,id,x,y-4.3)
      const x0=id?x+15:x
      // 国名が長い行は補助欄を1段にして国名を先に置く。
      const hint=id?common[code]:null
      const long=hint&&ja.length>7
      const room=x+68-x0
      text(c,ja,x0,y-2.15,5.65,'left',ink,room-(hint&&!long?16:0))
      text(c,en,x0,y+3.37,3.95,'left',ink,room-(hint?16:0))
      if(hint){
        if(!long)text(c,'コモンズ-'+hint,x+67,y-1.94,3.58,'right',ink,15)
        text(c,'Commons-'+hint,x+67,y+3.37,3.13,'right',ink,15)
      }
      pill(c,x+78,y,16.1,8.5,tones[code[0]])
      text(c,code,x+78,y+.17,5.37,'center','#fff',14)
    }
  }
  c.restore()
}
