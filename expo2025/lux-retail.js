// C02 ルクセンブルク館。会期の順路板、協会VR 181・186秒、STDM竣工写真、swce1j6JWPc 1584〜1656秒。
// lux-frame.js と同じ u,v。以下の造作は [u,v,高さ]。ACT3出口とボウリングは館側。
import * as T from './lib/three.module.min.js'
import {air,shade as sunShade,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'

const at=(u,v,h)=>[192.891+.86015*u+.51004*v,h,-201.804+.51004*u-.86015*v]
const tau=2*Math.PI
const tables=[
 // u,v,長い辺を向ける軸（0なら左右に椅子）、連結数
 [2.51,1.54,0,1],[2.51,.38,0,1],[2.51,-.78,0,1],
 [4.91,1.319,0,1],[4.91,-.37,0,1],[4.91,-2.03,0,2],
 [6.649,1.319,0,1],[6.649,-.44,0,2],
 [2.63,-5.38,1,1],[3.91,-5.38,1,1],[5.19,-5.38,1,1],[6.47,-5.38,1,1]
]
const standing=[[-2.08,-3.73],[-2.08,-5.18],[-1.025,-3.73],[-.16,-3.73]]
// 既設の楕円照明。輪の天端を内外二枚の扇形で覆っていた。既設頂点を結び直し開口を残す。
// 103の転送元が解放される前に、長さと周囲座標を照合する。
export function luxAperture(ring){
 const g=ring.find(m=>m.userData.group===103&&m.userData.label==='signs')?.geometry
 if(g?.index.count!==56209*3)return
 const ids=g.index.array,p=g.attributes.position
 if(ids[52301*3]!==59356||ids[52341*3+2]!==59323||ids[52358*3+2]!==59416)return
 const outer=[...Array.from({length:31},(_,i)=>59357+i),59356]
 const inner=Array.from({length:29},(_,i)=>59388+i)
 inner.splice(12,0,59323)
 for(const i of [...inner,...outer])if(Math.abs(p.getY(i)-2.883)>.003||Math.hypot(p.getX(i)-196.068,p.getZ(i)+198.4)>4.63)return
 const tri=[]
 for(let i=0,j=0;i<32;i++){
  const a=outer[i],b=outer[(i+1)%32],c=inner[j]
  tri.push(a,b,c)
  if(i!==12&&i!==27){j=(j+1)%30;tri.push(c,b,inner[j])}
 }
 // 追加4面分は地中の支柱底面だけを使用する。面番号と他館の参照を維持。
 for(let i=52540*3;i<52544*3;i++)if(p.getY(ids[i])>0)return
 ids.set(tri.slice(0,174),52301*3)
 ids.set(tri.slice(174),52540*3)
 g.index.needsUpdate=true
}

// 店内と客席に限り40cmの通行格子を置き換える。展示出口、前庭、躯体の外は既存判定。
export function luxRetailWay(x,z){
 if(x<187||x>207||z< -214||z> -191)return
 const u=(x-192.891)*.86015+(z+201.804)*.51004,v=(x-192.891)*.51004-(z+201.804)*.86015
 if(u>7.84&&u<8.32&&v>7.25&&v<9.17)return false
 if(v>7.12&&v<12.08&&u> -1.18&&u<4.62){
  if(u>3.74&&v>7.995&&v<9.46)return true
  if(u<-.49||u>4.19||v>11.32||v<7.48&&(u<.29||u>1.58))return false
  if(v>9.25&&u>1.01||v>8.87&&u<1.16)return false
  return true
 }
 if(v>3.42&&v<=7.12&&u>-.12&&u<2.01)return u>.19&&u<1.69
 if(u< -2.82||u>7.61||v< -5.8||v>3.84)return
 if((u+1.26)**2+(v+4.49)**2<.27**2||u< -2.42||v>3.42||u<.18&&v>-.2)return false
 if(u>7.105&&v< -1.87)return false
 if(u>7.24)return
 if(u>3.13&&u<7.73&&v>1.583&&v<2.27)return false
 if(u<-.37&&v> -3.31&&v< -1.36||u< -1.94&&v> -1.43||u<.01&&v>-.31)return false
 if(u<.77&&v>-.095&&v<.65)return false
 if((u-3.317)**2+(v+2.277)**2<.72**2)return false
 if((u-2.27)**2+(v+4.82)**2<.25**2||(u-6.917)**2+(v+1.994)**2<.25**2)return false
 if(u>1.76&&u<2.52&&v>2.42||u>5.6&&v>3.06)return false
 for(const [a,b,across,n] of tables){
  if(Math.abs(u-a)<(across?.49:.90)&&Math.abs(v-b)<(across?.88:.355*n+.155))return false
 }
 for(const [a,b] of standing)if((u-a)**2+(v-b)**2<.46**2)return false
 return true
}

// 売場の戸先にある見切りから前庭の舗装に接続。通行可否は前庭の既存判定を残す。
export function luxRetailHeight(x,z){
 if(x<187||x>207||z< -214||z> -191)return
 const u=(x-192.891)*.86015+(z+201.804)*.51004,v=(x-192.891)*.51004-(z+201.804)*.86015
 if(u>=4.408&&u<=8.04&&v>=7.275&&v<=9.14)return .029
 if(luxRetailWay(x,z)===true)return .012
}

// 近づくまで開口も什器も生成しない。離れたら面番号を戻す。区画ごとの解放時は freeMeshes に従う。
export function luxRetail(meshes,light,mobile,renderer){
 const base=meshes.find(m=>m.userData.label==='3-11-0'),g=base?.geometry
 // C01と中庭連窓の既設処理は末尾に面を追加する。取り付け後は7146面。
 if(!g?.index||g.index.count<7097*3||meshes.luxShops)return
 const ids=g.index.array,p=g.attributes.position
 const cuts=[5883,5884,5967,5971,5988,5989,6014,6015,6034,6035,6058,6059]
 // ほかの館が末尾に面を増やしても、店舗の12面が同じ位置・添字なら取り付ける。
 const expected=[8533,8534,8535,8534,8536,8535,8667,8668,8669,8667,8672,8668,
  8631,8630,8568,8631,8568,8567,8718,8719,8720,8719,8721,8720,
  8738,8737,8742,8742,8743,8738,8545,8546,8766,8545,8766,8767]
 let cursor=0
 for(const f of cuts)for(let j=f*3;j<f*3+3;j++){
  if(ids[j]!==expected[cursor++])return
  const k=ids[j],x=p.getX(k),z=p.getZ(k)
  if(x<190.56||x>202.8||z< -209.9||z> -199||p.getY(k)>3.76)return
 }
 let parts,saved
 meshes.luxShops=pos=>{
  const dist=(pos.x-197)**2+(pos.z+202)**2+pos.y**2
  if(!parts&&dist<(mobile?34:46)**2){
   parts=build(light,mobile)
   saved=cuts.map(f=>ids.slice(3*f,3*f+3))
   for(const f of cuts)ids[3*f+1]=ids[3*f+2]=ids[3*f]
   g.index.needsUpdate=true
   meshes.push(...parts)
   base.parent.add(...parts)
  }else if(parts&&dist>(mobile?43:58)**2){
   cuts.forEach((f,i)=>ids.set(saved[i],3*f));g.index.needsUpdate=true
   renderer?.releaseDetails?.(parts)
   for(const m of parts){
    const i=meshes.indexOf(m)
    if(i!==-1)meshes.splice(i,1)
    m.removeFromParent();m.geometry.dispose();m.material.dispose()
   }
   parts=saved=null
  }
 }
}

// 小さい表示も原稿から組み直す。2025年7月掲載の写真に合わせ、開幕時とは異なる価格を混ぜない。
function lettering(mobile){
 const canvas=document.createElement('canvas')
 canvas.width=1536;canvas.height=1024
 const c=canvas.getContext('2d'),white='#fffaf1',black='#20212a',red='#cf213c',cyan='#25a4d4'
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function label(t,x,y,w,h,color=white,align='center',weight=600){
  c.fillStyle=color;c.font=weight+' '+h+'px Arial, "Hiragino Sans", sans-serif'
  c.textBaseline='middle';c.textAlign=align;c.fillText(t,x,y,w)
 }
 function ellipse(x,y,a,b,color,r=0){
  c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fillStyle=color;c.fill()
 }
 function heart(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  for(const s of [-1,1]){
   c.beginPath();c.moveTo(0,18);c.lineTo(30*s,-7);c.lineTo(30*s,-22);c.lineTo(13*s,-22);c.lineTo(0,-11);c.fillStyle=s<0?red:cyan;c.fill()
  }
  c.restore()
 }
 rect(0,0,1536,1024,black)
 // 看板の字は細い白の輪郭と斜線だけで、面は黒板のまま。D・K・N・R は縦棒のあとで切れる。
 // 字の左右端は開口の縁との比から取った（順路44、会期1599秒、順路42）。
 function chalk(t,x,w,foot,cap,em=.716){
  c.save();c.font='800 100px "Arial Narrow", Arial, "Hiragino Sans", sans-serif'
  c.textBaseline='alphabetic';c.textAlign='left'
  const sx=w/c.measureText(t).width,sy=cap/100/em
  c.translate(x,foot);c.scale(sx,sy)
  const chip=document.createElement('canvas');chip.width=chip.height=20
  const b=chip.getContext('2d');b.strokeStyle='#b9bdc1';b.lineWidth=1.15
  for(let i=-20;i<24;i+=5){b.beginPath();b.moveTo(i,20);b.lineTo(i+20,0);b.stroke()}
  const hatch=c.createPattern(chip,'repeat')
  hatch.setTransform?.(new DOMMatrix([1/sx,0,0,1/sy,0,0]))
  c.fillStyle=hatch;c.fillText(t,0,0)
  c.strokeStyle='#cfd2d4';c.lineWidth=1.3/Math.sqrt(sx*sy);c.strokeText(t,0,0)
  c.fillStyle='#181a21'
  for(let i=0;i<t.length;i++)if('DKNR'.includes(t[i]))c.fillRect(c.measureText(t.slice(0,i)).width+23,-76,4.5,80)
  c.restore()
 }
 rect(2,2,1530,131,'#181a21');rect(2,144,953,127,'#181a21')
 for(const [t,x,w,cap,em]of [['DOKIDOKI',111,383,69],['DESSERT',519,274,69],['デザート',805,107,50,.84],['DOKIDOKI',932,209,69],['FOOD',1166,87,69],['フード',1266,52,46,.84]])chalk(t,x,w,110,cap,em)
 heart(1449,71,1.34)
 for(const [t,x,w,cap,em]of [['DOKIDOKI',107,298,84],['DRINKS',430,253,84],['ドリンク',702,163,80,.84]])chalk(t,x,w,236,cap,em)
 c.globalAlpha=.42;heart(53,213,1.2);c.globalAlpha=1
 rect(966,145,566,122,'#f7f4ed')
 label('L U X E M B O U R G',1204,183,430,37,black)
 label('C O L L E C T I O N',1213,232,347,31,'#a42439')
 for(let a=0;a<4;a++)ellipse(1451+(a%2?21:-21),206+(a>1?22:-22),11,23,[red,cyan,cyan,red][a],a===0||a===3?-.72:.72)

 rect(2,283,525,737,'#fcfbf9')
 label('DOKI DOKI FOOD (フード)',260,312,470,19,black)
 // ブリオッシュ説明文の「じっくり調理」の繰り返しは実物表記（1614秒）。
 const items=[
  ['ルクセンブルクスタイルのソーセージ','&（任意）グロンペルキッシェルシェン','Lëtzebuerger Grillwurscht','1,800¥','with (optional) “Gromperekichelchen” Luxemburgish Potato Fritter','2,300¥'],
  ['じっくり調理じっくり調理したローストビーフの','ブリオッシュ','Brioche with slow-cooked roast beef','ゆで卵、キューピーわさびマヨネーズ、ピクルス、玉ねぎ、ニラ入り','“Feierstengszalot” style sauce','2,100¥'],
  ['グロンペルキッシェルシェン','（ルクセンブルクスタイルのポテトフリッター）','“Gromperekichelchen” Luxemburgish Potato Fritter','マスタード、リンゴコンポート、白醤油漬のサーモン','サワークリーム','2,300¥'],
  ['ルクセンバーガー','','Luxem-BURGER','ルクセンブルクのグリルソーセージにヒントを得た','Burger bun filled with a square-shaped meat patty','2,900¥']
 ]
 for(let j=0;j<4;j++){
  const y=340+j*168
  // 短冊の左欄は実写を貼らず、皿の傾きと盛付けを会期の掲示から描き分ける。
  rect(24,y,174,154,'#33343b')
  c.beginPath();c.moveTo(24,y);c.lineTo(169,y+154);c.lineTo(24,y+154);c.fillStyle='#575b60';c.fill()
  const dish=(x,v,w,h,color,r=0)=>ellipse(109+x,y+79+v,w,h,color,r)
  const turn=j===1?.48:0
  dish(5,10,77,j===1?44:60,'#22232a',turn)
  dish(0,4,77,j===1?43:60,'#ebecee',turn)
  dish(0,3,69,j===1?39:53,'#b9bec6',turn)
  dish(-2,3,65,j===1?36:48,'#d9dcdf',turn)
  function fritter(x,v){
   dish(x,v+4,27,22,'#563826')
   for(let k=0;k<83;k++){
    const r=2.4*k,d=Math.sqrt(k/83)*24
    dish(x+d*Math.cos(r),v+.75*d*Math.sin(r),4,2,['#562711','#cf974b','#965321','#e6b467','#824928'][k%5],r)
   }
  }
  if(j===0){
   fritter(6,26)
   dish(1,-25,54,21,'#b58755');dish(-1,-31,52,15,'#d6bb85')
   dish(-1,-34,49,10,'#67371f');dish(-2,-38,45,4,'#97633d')
   for(let n=0;n<66;n++)dish(-43+n*1.27,-34+Math.sin(n*.54)*6,1.62,1.8,'#ffcd68')
   for(let i=0;i<17;i++)dish(4+11*Math.cos(i),6+5*Math.sin(i*3),3,1.4,i%3?'#3c592c':'#718747',i)
  }else if(j===1){
   dish(0,1,66,34,'#996039',.51);dish(0,-7,68,30,'#dfb475',.51)
   dish(0,-9,61,22,'#573127',.51)
   for(let i=0;i<59;i++){
    const d=(i*17%94)-47
    dish(d,-8+d*.54+10*Math.sin(i*7),7,4,['#56241f','#702e25','#bd4431','#563121','#6e812f','#eed391'][i%6],i)
   }
  }else if(j===2){
   fritter(-18,-6);fritter(21,-8)
   dish(-17,21,17,15,white)
   for(let k=0;k<5;k++)dish(-4+k*6,29-k*3,15,5,k%2?'#bd411d':'#e07133',-.9)
  }else{
   for(const [k,a] of ['#cc9358','#50311c','#8e4631','#402519','#f6eadb','#bd4220','#cf7d35'].entries())dish(0,31-k*11,43,k===6?19:12,a)
   dish(-6,-41,32,8,'#e3a652')
   for(let i=0;i<27;i++)dish(31*Math.sin(i),-36+9*Math.cos(i*4),2,1.2,i%4?'#f9ce8a':'#8b4c27',i)
  }
  rect(209,y+20,[233,295,168,100][j],1,black)
  items[j].forEach((str,i)=>label(str,208,y+12+i*25,307,i===5?19:i===2?15:12,black,'left',i===3||i===4?400:700))
 }
 const left=548
 heart(786,323,.81)
 label('DRINKS   ドリンク',786,359,250,19)
 label('ALCOHOL | アルコール',left,392,350,17,white,'left')
 function list(x,y,w,entries,step=22){
  entries.forEach(([name,price],i)=>{
   label(name,x,y+i*step,w*(price?.70:1),price?12:15,white,'left',price?450:750)
   if(price)label(price,x+w,y+i*step,w*.28,13,white,'right')
  })
 }
 list(left,431,488,[
  ['DRAFT BEER | 生ビール'],['Lager Beer (alc. 4.8%) – Bofferding / Luxembourg','1 300 ¥'],['Non-Alcoholic Beer Dry 0.00% alc. (Asahi)','800 ¥'],
  ['SPARKLING WINE | スパークリングワイン'],['Domaine Alice Hartmann, Cuvée Hartmann Brut','1 600 ¥ / 10 900 ¥'],['Domaine Viticole Keyser-Kohll, Crémant Rosé Brut','1 600 ¥ / 10 900 ¥'],
  ['WHITE WINE BY THE GLASS / BOTTLE | ワイン（白）'],['Douce Symphonie 2018','1 900 ¥ / 12 900 ¥'],['Riesling Grevenmacher Fels 2023','1 300 ¥ / 8 900 ¥'],
  ['Pinot Blanc Ahn Vogelsang 2022','950 ¥ / 6 600 ¥'],['Auxerrois Vignum Bech-Kleinmacher Naumberg 2023','1 150 ¥ / 7 900 ¥'],
  ['RED WINE BY THE GLASS / BOTTLE | ワイン（赤）'],['Elysium 2022','1 500 ¥ / 9 900 ¥']
 ],21)
 for(const [i,t] of [[7,'Caves Gales'],[8,'Domaine Clos des Rochers'],[9,'Maison Viticole Schmit-Fohl'],[10,'Domaines Vinsmoselle'],[12,'Domaine Viticole Schumacher-Knepper']])label(t,left,441+i*21,301,8,white,'left',400)
 for(const i of [3,6,11]){
  rect(left,438+i*21,i===3?236:339,.83,white)
  label('100ml / 750ml',1033,431+i*21,119,11,white,'right')
 }
 list(left,741,242,[['SOFT DRINKS | ソフトドリンク'],['MINERAL WATER | ミネラルウォーター'],['日本のミネラルウォーター　炭酸なし','450 ¥'],['日本のミネラルウォーター　炭酸入り','400 ¥'],['SODAS | ソーダ'],['Coca Cola | コカコーラ','750 ¥'],['Coca Cola Zero | コカコーラゼロ','750 ¥'],['Fanta Grape | ファンタグレープ','750 ¥'],['Tonic Water | トニックウォーター','650 ¥'],['Ginger Ale | ジンジャーエール','650 ¥'],['Green Tea | 緑茶','650 ¥']])
 list(819,741,207,[['HOT DRINKS | ホットドリンク'],['Coffee | コーヒー','750 ¥'],['Espresso | エスプレッソ','650 ¥'],['Cappuccino | カプチーノ','800 ¥'],['Green Tea | 緑茶','650 ¥']])
 ellipse(958,946,44,11,white);ellipse(958,945,40,9,black)
 ellipse(987,927,12,9,white);ellipse(987,927,10,7,black)
 ellipse(955,928,30,21,white);ellipse(955,928,27,19,black)
 ellipse(955,915,31,8,white);ellipse(955,915,28,6,black)
 for(let j=0;j<32;j++)ellipse(963+.55*j+8*Math.sin(j*.31),903-j,1.3,1.2,white)

 rect(1053,284,266,352,white);heart(1186,331,.76)
 for(const [i,t] of ['SHOP','OPENING HOURS','10:30 – 19:00','ショップは毎日 10:30 から 19:00 まで','営業しています'].entries())label(t,1186,401+i*39,245,i<3?23:13,black)
 rect(1326,284,205,233,white)
 for(const [i,t] of ['used cups and glasses','here please','使用後のカップ・グラスは','こちらへ','▼'].entries())label(t,1428,317+i*38,192,i===4?33:17,black)
 rect(1326,526,205,112,'#30313a')
 label('ご来場ありがとうございました。',1331,549,174,11,white,'left',500)
 label('素晴らしい一日をお過ごしください。',1331,564,187,11,white,'left',500)
 label('THANK YOU FOR YOUR VISIT',1367,586,159,11,white,'left',500)
 label('AND HAVE A NICE DAY.',1367,602,152,11,white,'left',500)
 // 店内の手描き黒板。左に通常メニュー、右上が菜食、下がデザート。
 const chalkLine='#eae4a5'
 c.strokeStyle=white;c.lineWidth=1.35
 for(const [x,y,w,h]of [[1058,657,225,350],[1065,716,101,282],[1174,716,102,145],[1174,868,102,130]])c.strokeRect(x,y,w,h)
 label('FOOD',1170,676,140,25)
 label('フード',1170,700,129,15)
 ellipse(1090,682,9,19,'#b74d25',.55)
 label('MENU',1116,730,93,14,chalkLine)
 label('メニュー',1116,746,93,11)
 label('VEGETARIAN',1225,730,93,14,chalkLine)
 label('ベジタリアン',1225,746,93,11)
 for(const [x,y,rows] of [[1069,767,['Gromperekichelchen','Potato fritter','Salmon sashimi + sour cream','ポテトフリッター','サーモンのさしみ','サワークリーム','2,300¥','Brioche + roast beef','Feierstengszalot','ブリオッシュとローストビーフ','2,100¥']],[1069,924,['Luxembourg Burger','Meat patty','ハンバーガー','2,900¥']],[1178,765,['Gromperekichelchen','Potato fritter','Mustard','Apple Sauce','ポテトフリッター','マスタード','アップルソース','2,300¥']]]){
  rows.forEach((t,i)=>label(t,x,y+11.9*i,92,9.3,t.endsWith('¥')?chalkLine:white,'left',450))
 }
 label('DESSERT',1225,883,95,15,chalkLine)
 label('デザート',1225,899,91,12)
 ellipse(1209,931,23,18,white);ellipse(1209,931,19,15,'#be8839');ellipse(1209,932,13,10,red)
 ellipse(1210,975,22,15,'#f8b4c5');ellipse(1210,963,15,6,'#a72768')
 label('900¥',1252,930,36,10,chalkLine);label('1200¥',1252,977,36,10,chalkLine)
 rect(1295,656,232,140,'#000')
 // 棚の上の白い切文字。X は赤と青の四枚（順路46、会期1626秒）。
 label('LU',1298,683,53,36,'#f6f5f3','left',700);label('EMBOURG',1388,683,135,36,'#f6f5f3','left',700)
 for(let a=0;a<4;a++)ellipse(1369+(a%2?8.5:-8.5),682+(a>1?9.5:-9.5),4.6,10,[red,cyan,cyan,red][a],a===0||a===3?-.7:.7)
 // 刻印は上半分の SUSTAINABLE と二重の輪まで。下半分の字は写っていない。
 c.strokeStyle='#fff3df';c.lineWidth=1.5
 for(const r of [42,40,27]){c.beginPath();c.arc(1343,749,r,0,tau);c.stroke()}
 c.save();c.translate(1343,749)
 for(const [i,t]of [...'SUSTAINABLE'].entries()){
  c.save();c.rotate((i-5)*.232);label(t,0,-33.5,11,11,'#fff3df','center',700);c.restore()
 }
 c.restore()
 rect(1295,801,232,213,'#323640')
 label('¥ 1,100',1411,905,205,20)
 label('¥ 17,600',1411,949,205,20)
 label('¥ 14,500',1411,988,205,20)
 // 会期映像1605秒。上段の札と冷蔵棚の赤いシール。
 rect(1295,798,237,86,'#bb122c')
 label('1日50食',1391,823,114,21,black)
 label('限定デザート',1391,852,149,21,black)
 rect(1469,798,62,85,white)
 label('¥1,800',1501,819,58,17,black)
 label('¥300',1501,856,54,17,black)
 const tex=new T.CanvasTexture(canvas)
 tex.flipY=false;tex.anisotropy=mobile?2:4
 fixedPrint(tex)
 return tex
}

function build(light,mobile){
 const page=lettering(mobile)
 const batch=()=>({P:[],C:[],K:[],U:[],I:[]})
 const opaque=batch(),glass=batch()
 const black=0x1e2128,iron=0x292e39,steel=0x919497,silver=0xc0c1bb,red=0xcf2a42,blue=0x1887cb
 const wood=0xead9c1,white=0xf5eee0,amber=0xffdd9a
 let seed=1713
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function vertex(a,point,tone,kind,u=0,v=0){
  a.P.push(...at(...point));a.C.push(tone>>16,tone>>8&255,tone&255)
  a.K.push(kind);a.U.push(u,v)
 }
 function quad(l,r,s,t,color,kind=0,uv){
  const a=kind===8?glass:opaque,k=a.P.length/3
  const [u,v,w,h]=uv||[0,0,0,0]
  vertex(a,l,color,kind,u/1536,(v+h)/1024);vertex(a,r,color,kind,(u+w)/1536,(v+h)/1024)
  vertex(a,s,color,kind,(u+w)/1536,v/1024);vertex(a,t,color,kind,u/1536,v/1024)
  a.I.push(k,k+1,k+2,k,k+2,k+3)
 }
 // 色のほかに光沢・木目・舗装・光源・印字・影・葉・ガラスを1バイトの属性で分ける。
 function box(x,v,y,w,d,h,c,k=0,rot=0){
  const a=k===8?glass:opaque,n=a.P.length/3,ca=Math.cos(rot),sa=Math.sin(rot)
  for(const H of [-h/2,h/2])for(const V of [-d/2,d/2])for(const X of [-w/2,w/2])
   vertex(a,[x+X*ca-V*sa,v+X*sa+V*ca,y+H],c,k)
  for(const j of [0,1,5,0,5,4,3,2,6,3,6,7,0,4,6,0,6,2,1,3,7,1,7,5,4,5,7,4,7,6,2,3,1,2,1,0])a.I.push(n+j)
 }
 function pipe(l,r,a,c,k=1,b=a,n=6,cap=true){
  const x=r[0]-l[0],z=r[1]-l[1],h=r[2]-l[2],d=Math.hypot(x,z),length=Math.hypot(d,h)
  if(length<.00001)return
  const ux=d?-z/d:1,uz=d?x/d:0
  const batch=k===8?glass:opaque,start=batch.P.length/3
  for(let j=0;j<n;j++){
   const angle=tau*j/n,s=Math.sin(angle)/length,m=Math.cos(angle)
   const X=m*ux-h*uz*s,Z=m*uz+h*ux*s,Y=(x*uz-z*ux)*s
   vertex(batch,[l[0]+a*X,l[1]+a*Z,l[2]+a*Y],c,k)
   vertex(batch,[r[0]+b*X,r[1]+b*Z,r[2]+b*Y],c,k)
   const i=start+2*j,o=start+2*((j+1)%n)
   batch.I.push(i,o,i+1,i+1,o,o+1)
   if(cap&&j>0&&j<n-1)batch.I.push(start,o,i,start+1,i+1,o+1)
  }
 }
 const post=(x,v,lo,hi,r,c,k=1,R=r,n=8,cap=true)=>pipe([x,v,lo],[x,v,hi],r,c,k,R,n,cap)
 function print(x,v,y,w,h,area,rot=0,tilt=0,mode=5){
  const cs=Math.cos(rot),sn=Math.sin(rot)
  const p=(u,t)=>[x+u*cs-t*sn*tilt,v+u*sn+t*cs*tilt,y+t]
  quad(p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2),0xffffff,mode,area)
 }
 // 影は舗装より上、脚の底面より下。接触点と卓下の広がりを分ける。
 function shade(x,v,w,d,h=.014){
  quad([x-w/2,v-d/2,h],[x+w/2,v-d/2,h],[x+w/2,v+d/2,h],[x-w/2,v+d/2,h],0x171422,8,[0,0,1536,1024])
 }
 function slats(x,v,w,height,rot,base=0){
  const cs=Math.cos(rot),sn=Math.sin(rot)
  for(let j=0;j<Math.floor((height-base+.05)/.89);j++){
   const y=base+.445+j*.89
   for(let i=-.9-(j%2)*.895;i<w;i+=1.79){
    const a=Math.max(0,i),b=Math.min(w,i+1.79)
    if(b-a<.002)continue
    for(const [s,l,H,col,k,off]of [[(a+b)/2,b-a,.881,0x536074,9,.008],[i+.2,.021,.868,red,1,.022],[i+.55,.022,.868,blue,1,.022]]){
     if(s<0||s>w)continue
     box(x+s*cs+off*sn,v+s*sn-off*cs,y,l,.022,H,col,k,rot)
    }
   }
   box(x+cs*w/2+sn*.03,v+sn*w/2-cs*.03,y+.433,w,.054,.035,iron,1,rot)
   for(let t=.24;t<w;t+=.895)box(x+cs*t+sn*.05,v+sn*t-cs*.05,y+.415,.084,.03,.064,black,1,rot)
  }
 }
 // 中庭の灰白の短冊。奥の通路、店舗内、前庭まで目地の通りを共有。
 const floor=(a,b,l,r)=>box((a+b)/2,(l+r)/2,.002,b-a,r-l,.02,0xbab5af,3)
 // 株元に舗装を通さない。小木脇は互い違いの短冊が植え桝に食い込む。
 floor(-2.69,7.36,-6.075,-3.1);floor(-2.69,7.36,-1.5,0)
 floor(-2.69,-2.2,-3.1,-1.5);floor(-.6,7.36,-3.1,-1.5)
 for(let j=0;j<8;j++){
  const a=-3.1+j*.2
  floor(-2.2,-2.1,a,a+.1)
  floor(-.7,-.6,a+.1,a+.2)
 }
 floor(7.36,9.18,-1.92,0)
 floor(0,9.18,0,1.76);floor(0,9.18,2.08,3.646)
 floor(0,3.265,1.76,2.08);floor(7.655,9.18,1.76,2.08)
 floor(0,1.887,3.646,7.275);floor(-1.045,4.408,7.275,11.92)
 // 前庭側の短冊と目地をそろえる。v=9.14で館側の舗装、u=8.04で壁際の土に切り替わる。
 box(6.224,8.2075,.011,3.632,1.865,.036,0xbebdb8,11)
 box(4.454,10.5345,.011,.092,2.789,.036,0xbebdb8,11)
 box(8.1745,9.1095,.011,.269,.061,.036,0xbebdb8,11)
 // 既設照明の内縁30点。外周ではなく内側の発光帯と小さな取付金物。
 const loop=[[1.412,-2.842],[1.517,-2.153],[1.721,-1.49],[2.001,-.847],[2.352,-.237],[2.763,.343],[3.227,.871],[3.742,1.345],[4.315,1.759],[4.933,2.079],[5.585,2.269],[6.258,2.285],[6.866,2.037],[7.287,1.539],[7.495,.906],[7.523,.221],[7.418,-.468],[7.217,-1.138],[6.938,-1.78],[6.587,-2.391],[6.172,-2.964],[5.708,-3.491],[5.192,-3.965],[4.62,-4.379],[4.002,-4.699],[3.35,-4.89],[2.677,-4.905],[2.069,-4.658],[1.648,-4.16],[1.44,-3.526]]
 for(let j=0;j<loop.length;j++){
  const [x,v]=loop[j],[a,b]=loop[(j+1)%loop.length]
  pipe([x,v,2.728],[a,b,2.728],.017,amber,4,.017,6,false)
  if(j%4===1)box(x,v,2.743,.05,.05,.05,iron,1)
 }
 // 既存2本の間。181秒の全周画像から楕円と交わる向きを取り、レーン寄りは点群の柱位置で補正。
 for(const [u,v]of [[4.473,1.925],[6.917,-1.994]]){
  post(u,v,.005,2.751,.072,iron,1,.072,12)
  post(u,v,2.693,2.75,.079,steel,1,.079,12)
  shade(u,v,.297,.297)
 }
 // 雨受け。既存の白いロートと基礎は残して底の架台、ボルト、円筒の縁、栗石を追加。
 const cx=3.317,cv=-2.277
 shade(cx,cv,1.62,1.62)
 post(cx,cv,.02,.40,.537,0xc5bbb0,0,.537,32,false)
 post(cx,cv,.348,.403,.491,0x8a7e76,0,.491,32,false)
 post(cx,cv,.781,.839,.27,0xe2dad1,1,.27,24,false)
 for(let i=0;i<32;i++){
  const a=i*tau/32,C=Math.cos(a),S=Math.sin(a),rad=(r,h)=>[cx+r*C,cv+r*S,h]
  const next=r=>[cx+r*Math.cos(a+tau/32),cv+r*Math.sin(a+tau/32),.40]
  quad(rad(.537,.40),next(.537),next(.491),rad(.491,.40),0xd0c7bc)
  if(i%4===0){
   pipe(rad(.067,.51),rad(.221,.81),.009,steel)
   pipe(rad(.264,.81),rad(.277,.81),.011,steel)
  }
  const radius=.153+.24*random()
  post(cx+radius*C,cv+radius*S,.343,.388+.028*random(),.05+random()*.035,[0x857c70,0xb4aa97,0x978b7a][i%3],0,.042,5)
 }
 // 楕円柱の手前に並ぶ座面と湾曲した背。VRの机の高さで投影した位置を使用。
 function chair(x,v,angle){
  const cs=Math.cos(angle),sn=Math.sin(angle),q=(a,b,h)=>[x+cs*a-b*sn,v+sn*a+b*cs,h]
  for(const a of [-1,1])for(const b of [-1,1])
   pipe(q(.192*a,.19*b,.013),q(.144*a,.14*b,.438),.017,black,1,.034,4,false)
  box(x,v,.422,.37,.37,.035,iron,1,angle)
  box(x,v,.457,.345,.345,.016,0xb2a79e,0,angle)
  for(const a of [-1,1]){
   pipe(q(.169*a,.14,.426),q(.153*a,.21,.73),.013,black,1,.013,5,false)
   pipe(q(.153*a,.21,.73),q(.103*a,.21,.796),.013,black,1,.013,5,false)
   pipe(q(.103*a,.21,.796),q(0,.206,.811),.013,black,1,.013,5,false)
  }
  quad(q(-.051,.16,.459),q(.051,.16,.459),q(.069,.21,.80),q(-.069,.21,.80),black,1)
 }
 for(const [u,v,across,count]of tables){
  for(let i=0;i<count;i++){
   const b=v+(i-(count-1)/2)*.684
   shade(u,b,1.54,1.24)
   box(u,b,.027,.45,.45,.028,black,1)
   post(u,b,.04,.705,.041,iron,1)
   box(u,b,.71,.68,.68,.042,0x777a81,2)
   box(u,b,.733,.666,.666,.009,0xb1b4b9)
   for(const s of [-1,1])chair(u+(across?0:s*.489),b+(across?s*.448:0),across?(s>0?0:Math.PI):-s*Math.PI/2)
  }
 }
 for(const [x,v]of standing){
  shade(x,v,.78,.78)
  if(x< -2){
   const radii=[.279,.225,.169,.135,.127,.137,.161,.202,.267]
   for(let i=0;i<8;i++)post(x,v,.014+i*.131,.014+(i+1)*.131,radii[i],white,0,radii[i+1],12,false)
   post(x,v,1.062,1.076,.268,white,0,.268,12)
   continue
  }
  post(x,v,.019,1.05,.033,iron)
  post(x,v,1.05,1.081,.316,iron,1,.32,18)
  for(let j=0;j<4;j++)pipe([x,v,.064],[x+Math.cos(j*tau/4)*.27,v+Math.sin(j*tau/4)*.27,.024],.022,iron)
 }
 // 庭側に見える黒柵・日傘。既存樹木のない、飲料売場と柵の間の植え桝に限定する。
 for(let j=0;j<65;j++)box(-2.59,-.048-j*.093,.612,.038,.028,1.2,iron,1)
 for(const h of [.135,.99])box(-2.59,-3.03,h,.043,6.06,.037,black,1)
 {
  const v=-4.49
  post(-1.26,v,.012,2.64,.026,iron)
  post(-1.26,v,.014,.056,.243,iron,1,.225,10)
  for(let j=0;j<8;j++){
   const p=i=>[-1.26+1.32*Math.cos(i*tau/8),v+1.32*Math.sin(i*tau/8),2.25]
   quad([-1.26,v,2.66],p(j),p(j+1),[-1.26,v,2.66],0xeee9dc)
   pipe([-1.26,v,2.64],p(j),.011,steel)
  }
 }
 // 全周186秒。回収台は植え桝の先、提供窓の左端に寄せる。
 box(-2.382,-.657,.541,.461,1.028,1.055,iron,1)
 box(-2.381,-.658,1.075,.492,1.047,.039,black,1)
 for(const v of [-.901,-.41]){
  box(-2.15,v,.56,.018,.47,.996,black,1)
  post(-2.376,v,1.093,1.101,.136,0x0b0e12,0,.137,14)
  post(-2.376,v,1.092,1.101,.149,steel,1,.149,14,false)
 }
 // 草は基部を土面に固定し、枝葉は分岐を起点に付ける。
 function leaf(x,v,y,a,r,h,c){
  const C=Math.cos(a),S=Math.sin(a),dx=C*r*.52,dz=S*r*.52,b=r*.18
  quad([x,v,y],[x+dx+S*b,v+dz-C*b,y+.72*h],[x+C*r,v+S*r,y+h],[x+dx-S*b,v+dz+C*b,y+.58*h],c,7)
 }
 const greens=[0x597044,0x354c33,0x829151,0x4a6637,0x657936]
 function bed(x,v,w,d,n,base=0){
  box(x,v,base-.002,w,d,.019,0x594431)
  if(w>2)for(const sign of [-1,1])box(x,v+sign*d*.5,.007,w,.013,.01,0x685547)
  for(let j=0;j<n;j++){
   seed=(w>2?1901:2707)+j*7919
   const a=base?x-.075-.032*random():x+(random()-.5)*w,b=v+(random()-.5)*(base?d-.274:d)
   const high=.077+(w>2?.224:.141)*random(),col=greens[Math.floor(random()*5)]
   for(let i=0;i<(mobile?5:8);i++)
    leaf(a,b,base+.007,i*2.4,.039+.097*random(),high*(.5+random()*.55),col)
   if(j%4===0){
    const d=.03+random()*.067
    pipe([a,b,base+.006],[a+d,b,base+high+.13],.006,0x615532,7,.002,3,false)
    for(let i=0;i<7;i++)leaf(a+d*i/7,b,base+.006+(high+.124)*i/7,2.34*i,.056,.04,greens[i%5])
   }
  }
 }
 bed(5.46,1.92,4.39,.32,mobile?95:148)
 bed(-1.4,-2.3,1.6,1.6,mobile?155:224)
 const tx=-1.498,tv=-2.339
 for(let i=0;i<3;i++){
  const a=i*tau/3,C=Math.cos(a),S=Math.sin(a)
  post(tx+.39*C,tv+.39*S,.004,1.26,.029,0x8f6d4d,2)
  pipe([tx+.39*C,tv+.39*S,1.15],[tx,tv,1.14],.024,0x967550,2)
 }
 for(let i=0;i<4;i++){
  const dir=2.39*i,X=tx+.24*Math.cos(dir),V=tv+.24*Math.sin(dir)
  pipe([tx+.04*Math.cos(dir),tv+.04*Math.sin(dir),.004],[X,V,1.84],.025,0x705844,2,.012)
  for(let k=0;k<7;k++){
   // 携帯でも主枝の向きと高さは揃え、先端の小枝のみ間引く。
   seed=3121+(7*i+k)*7919
   const a=dir+2.39*k,r=.18+.463*random(),h=1.61+1.24*random()
   const l=X+Math.cos(a)*r,m=V+Math.sin(a)*r
   pipe([X,V,1.82],[l,m,h],.012,0x685436,2,.003,4,false)
   for(let j=0;j<(mobile?4:7);j++){
    const d=2.44*j+.21*k,dx=l+.195*Math.cos(d),dv=m+.195*Math.sin(d),dh=h+.189*random()
    pipe([l,m,h],[dx,dv,dh],.004,0x6c6738,7,.002,3,false)
    for(let n=0;n<6;n++)leaf(dx,dv,dh,n*2.4+d,.091+.063*random(),.13*random()-.04,greens[(j+n)%5])
   }
  }
 }
 seed=5627
 // フードの窓。左の冷蔵ケース、厨房の見通し、保温ケースと二段の受渡し台。
 // 奥を閉じる面と内装は窓を塞がず、非公開の厨房の見える範囲にとどめる。
 box(5.097,5.78,1.37,6.42,.07,2.77,0xe3d6b9)
 box(5.097,4.73,2.60,6.42,2.23,.095,white)
 for(const x of [1.93,8.253])box(x,4.72,1.35,.078,2.18,2.7,white)
 for(const [x,w]of [[2.178,.59],[4.147,.738],[8.019,.578]])box(x,3.713,1.36,w,.18,2.72,iron,1)
 box(5.097,3.737,.49,6.42,.211,.963,iron,1)
 box(5.097,3.714,2.493,6.42,.21,.696,black,1)
 box(5.097,3.334,2.76,6.43,.912,.049,iron,1)
 box(5.097,3.562,2.695,6.32,.036,.027,amber,4)
 slats(1.886,3.646,6.423,3.717,0,2.79)
 print(5.097,3.603,2.4,6.14,.45,[3,3,1528,130])
 box(5.097,3.743,.991,5.32,.464,.049,0xd6cdbd,1)
 // 低い衝立は開口の左側だけ。右は保温器と会計で開く（会期1599秒）。
 box(5.54,3.645,1.159,2.02,.068,.288,iron)
 box(6.72,3.471,.734,1.918,.358,.043,steel,1)
 for(const x of [5.886,7.47])box(x,3.534,.649,.035,.178,.145,iron,1)
 box(5.229,5.08,1.07,2.8,.68,.224,steel,1)
 box(5.229,5.31,1.71,2.86,.1,1.086,steel,1)
 box(5.229,4.89,2.211,2.96,.96,.478,steel,1)
 box(5.229,4.89,1.976,2.85,.83,.028,iron)
 for(let j=0;j<4;j++){
  post(4.36+.46*j,4.99,1.18,1.416,.13,steel,1,.156,12)
  post(4.36+.46*j,4.99,1.426,1.456,.174,silver,1,.173,12)
  post(4.36+.46*j,4.99,1.452,1.497,.039,black)
 }
 for(const x of [3.07,5.18,6.88])box(x,4.12,2.543,.87,.09,.023,amber,4)
 function casework(x,v,w,y,h,count,c){
  for(const s of [-1,1])for(const t of [-1,1])box(x+s*(w/2-.018),v+t*.214,y+h/2,.033,.034,h,c,1)
  for(let i=0;i<=count;i++)box(x,v,y+i*h/count,w,.46,.026,c,1)
  box(x,v-.22,y+h/2,w-.055,.009,h-.04,0xc1d8da,8)
 }
 // 奥の機械の窓と操作盤。手前の冷蔵棚は金網で、奥まで見通せる。
 box(2.955,4.799,1.43,1.242,.792,1.831,steel,1)
 for(const y of [1.106,1.753]){
  box(2.789,4.393,y,.729,.033,.439,black,1)
  box(2.789,4.371,y,.697,.015,.403,0x496174,1)
  box(3.322,4.381,y,.247,.038,.485,silver,1)
  for(let k=0;k<5;k++){
   box(3.318,4.354,y-.165+k*.081,.167,.021,.06,iron)
   for(let l=-1;l<=1;l++)box(3.318+l*.047,4.339,y-.165+k*.081,.028,.012,.024,k===4?blue:white)
  }
 }
 for(const x of [2.51,3.106,3.70])box(x,3.854,1.537,.037,.047,1.023,white,1)
 for(const v of [3.856,4.207])for(const y of [1.028,2.034])box(3.106,v,y,1.227,.062,.051,silver,1)
 box(3.106,3.861,1.527,1.166,.014,.971,0xb5d1de,8)
 for(let j=0;j<4;j++){
  const y=1.045+j*.251
  box(3.105,3.877,y,1.173,.019,.021,silver,1)
  for(let n=0;n<39;n++)box(2.542+n*.0296,4.044,y,.006,.341,.007,silver,1)
  if(j===3)continue
  for(let k=0;k<6;k++){
   const x=2.61+k*.193
   post(x,3.987,y+.002,y+.019,.064,white,1,.084,10)
   if(k<3){
    post(x,3.987,y+.018,y+.066,.07,0xece3d4,0,.058,10)
    post(x,3.987,y+.065,y+.085,.037,0x7c3044,0,.024,10)
   }else{
    post(x,3.987,y+.018,y+.056,.061,0xca914c,0,.068,10)
    post(x,3.987,y+.056,y+.061,.061,0xf2ddbe,0,.061,10)
   }
  }
 }
 // シール外形と値札。文字は原寸の別カットで読めた範囲。
 for(const x of [2.898,3.005])pipe([x,3.842,1.725],[x,3.831,1.725],.071,red,0,.071,14)
 quad([2.832,3.834,1.7],[2.951,3.834,1.575],[3.071,3.834,1.7],[2.951,3.834,1.78],red)
 print(2.951,3.826,1.69,.153,.075,[1301,800,164,80])
 for(let j=0;j<2;j++)print(2.789+j*.596,3.861,1.823,.104,.045,[1470,800+j*37,59,36])
 box(3.375,3.98,2.071,.219,.16,.043,white)
 casework(6.866,3.979,.679,1.025,.389,2,steel)
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)pipe([6.65+.102*i,3.875,1.104+j*.189],[6.65+.102*i,4.077,1.104+j*.189],.045,0xbd6932,0,.044,8)
 box(7.489,3.902,1.467,.42,.039,.891,black)
 print(7.489,3.878,1.468,.397,.848,[1054,650,231,364])
 // 7月の写真の奥壁のスイッチ類。左側の冷蔵棚天板に紙コップが重なる。
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){
  const u=6.891+j*.097,y=1.58+k*.105
  box(u,5.255,y,.085,.031,.09,white)
  box(u,5.234,y,.044,.018,.033,iron)
 }
 for(let j=0;j<2;j++){
  const x=3.326+j*.11,c=j===0?red:white
  post(x,3.98,2.091,2.26,.043,c,0,.052)
  post(x,3.98,2.251,2.26,.054,white,1,.054)
 }
 // 手前に出た二つの額と支柱。
 function easel(x,v,rot,area){
  const cs=Math.cos(rot),sn=Math.sin(rot)
  box(x,v,.026,.348,.292,.03,black,1,rot)
  post(x,v,.032,.907,.017,iron)
  const point=(a,h)=>[x+a*cs-h*.34*sn,v+a*sn+h*.34*cs,.956+h]
  quad(point(-.249,-.308),point(.249,-.308),point(.249,.308),point(-.249,.308),iron,1)
  print(x+.008*sn,v-.008*cs,.956,.449,.57,area,rot,.34)
  for(const s of [-1,1])pipe(point(.24*s,-.309),point(.24*s,.309),.016,black)
 }
 easel(2.17,2.831,-.17,[6,287,516,727])
 easel(.383,.28,.91,[536,289,510,722])
 // 飲料はACT3出口を向いた面6058・6059。直交する面5889・5890は案内壁。
 // 躯体の既存庇（6229〜6240）を残し、その下に線灯と文字を置く。
 box(-1.342,1.655,1.335,2.611,.069,2.675,0xada499)
 box(-1.342,.837,2.586,2.618,1.69,.07,0xefe8dd)
 for(const x of [-2.635,-.045])box(x,.838,1.336,.064,1.67,2.674,0xbeb3a8)
 for(const [x,d]of [[-2.461,.441],[-.158,.306]])box(x,.043,1.333,d,.133,2.674,iron,1)
 box(-1.344,.046,.511,2.673,.154,.997,iron,1)
 box(-1.302,.073,.993,2.06,.415,.047,steel,1)
 box(-1.342,.036,2.49,2.684,.142,.729,black,1)
 box(-1.342,-.127,2.652,2.61,.037,.026,amber,4)
 print(-1.342,-.041,2.374,2.59,.412,[2,146,951,122])
 slats(-2.685,0,2.685,3.737,0,2.809)
 // コーヒーマシン、グラインダー、室内機。奥壁に継ぎ目とスイッチがある。
 for(const x of [-2.08,-1.24,-.4])box(x,1.616,1.607,.008,.012,1.805,0x766e64)
 box(-1.336,1.612,1.797,2.58,.014,.007,0x77695e)
 box(-1.328,1.049,.879,2.465,.791,.252,steel,1)
 box(-1.577,.842,1.319,.614,.586,.616,black,1)
 box(-1.577,.836,1.597,.631,.601,.085,iron,1)
 box(-1.578,.513,1.079,.621,.21,.073,steel,1)
 for(const x of [-1.732,-1.428]){
  post(x,.83,1.639,1.80,.075,0x372823,1,.095,10)
  post(x,.83,1.80,1.819,.103,black)
  pipe([x,.551,1.475],[x,.408,1.475],.034,steel)
  post(x,.408,1.313,1.482,.019,silver)
 }
 for(const x of [-.908,-.762]){
  box(x,1.595,1.564,.091,.033,.147,white)
  for(let j=0;j<3;j++)box(x,1.575,1.526+.039*j,.042,.01,.012,steel)
 }
 box(-1.691,1.456,2.231,.979,.32,.316,white,1)
 for(let j=0;j<6;j++)box(-1.691,1.295,2.117+.014*j,.869,.022,.008,iron)
 box(-1.68,.104,1.223,.488,.03,.394,black,1)
 print(-1.68,.084,1.224,.437,.345,[1330,287,197,228])
 box(-1.09,.02,1.118,.208,.204,.203,white,1)
 box(-1.314,.034,1.054,.13,.167,.071,black,1)
 box(-1.316,.03,1.092,.108,.126,.007,0x47535c,1)
 box(-1.89,-.039,1.027,.626,.167,.019,0x4b3324,2)
 // 返却台のグラスは中空。口縁と脚、色の小さな印を分けて背面の札を透かす。
 for(let j=0;j<7;j++){
  const x=-2.115+(j%4)*.108+(j<4?0:.046),v=j<4?-.083:.011
  post(x,v,1.036,1.046,.029,steel,1,.032,9,false)
  post(x,v,1.046,1.212,.032,0xcee2e9,8,.039,10,false)
  post(x,v,1.21,1.214,.039,silver,1,.039,10,false)
  for(const side of [-1,1])box(x+side*.005,v-.035,1.133,.009,.003,.015,side>0?blue:red,0,side*.5)
 }
 // 左側に並ぶ2台のグラインダーの下、操作ボタンと抽出口。
 for(const x of [-1.732,-1.428]){
  for(let j=0;j<4;j++)box(x-.084+j*.055,.538,1.595,.032,.01,.014,j===0?red:j===2?white:steel,1)
  pipe([x+.011,.404,1.401],[x+.103,.382,1.404],.014,iron)
 }
 box(-.544,.094,1.44,.407,.04,.858,black,1)
 print(-.544,.07,1.44,.388,.819,[537,345,510,669])
 // 全周181秒の案内壁、通路両側、点状ブロック。
 slats(0,0,7.275,3.737,tau/4)
 slats(1.886,7.275,3.63,3.71,-tau/4)
 // 181秒で確認できる二つの案内面。左は列と図記号、右は中央の輪と左右四段。
 // 細かな文字は語句の推測を避け、判読可能な行の長さと濃淡まで。
 const mark=(u,y,w,h,c)=>{const v=(u-4.414)*1.094+.288;quad([.083,v-w/2,y-h/2],[.083,v+w/2,y-h/2],[.083,v+w/2,y+h/2],[.083,v-w/2,y+h/2],c)}
 for(const v of [1.037,2.575])box(.073,v,1.498,.016,1.384,.794,0x313542,9)
 for(const [j,width]of [.33,.29,.38,.35,.36,.24,.33,.37,.25,.28,.34,.37,.36,.31,.3,.35,.27,.36,.34,.27].entries()){
  const y=1.773-j*.031
  for(let n=0;n<9;n++)mark(4.58+width*(n+.5)/9,y,width*.093,n%3?.011:.009,j===0?white:0xb6bdc7)
 }
 for(const v of [5.213,5.495,6.023,6.931]){
  for(let i=0;i<4;i++){
   const y=1.746-i*.149
   mark(v,y,.033,.041,white)
   mark(v-.017,y-.048,.151,.013,silver)
   mark(v-.028,y-.073,.127,.007,steel)
  }
 }
 for(let i=0;i<24;i++){
  const p=j=>[.087,2.552+.202*Math.cos(j*tau/24),1.48+.205*Math.sin(j*tau/24)]
  pipe(p(i),p(i+1),i%6===0?.011:.004,silver,0,.004,3,false)
 }
 mark(6.319,1.81,.588,.021,white)
 mark(6.332,1.77,.456,.014,silver)
 mark(6.498,1.175,.736,.009,silver)
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const u=.93+(i-2)*.301,v=6.527+j*.3
  box(u,v,.017,.294,.294,.011,0xc0bbb2,12)
  for(let k=0;k<5;k++)for(let n=0;n<5;n++)post(u+(k-2)*.053,v+(n-2)*.053,.022,.027,.013,0xaaa49a,12,.011,5)
 }
 // LUXEMBOURG COLLECTION。奥と左の市松収納、開いた棚の背は黒。会期動画 1623〜1656秒。
 box(1.679,9.602,2.956,5.45,4.65,.092,black)
 box(1.679,7.315,3.31,5.45,.085,.784,iron)
 box(3.127,7.329,1.515,2.552,.099,3.09,iron)
 box(-.543,7.331,1.515,1.004,.093,3.09,iron)
 box(-1.002,9.599,1.475,.09,4.656,2.94,black)
 for(let j=0;j<25;j++)box(-.92+.217*j,9.6,2.85,.031,4.619,.123,iron,1)
 for(const u of [-.46,.52,1.52,2.51,3.55])for(const v of [8.113,10.607]){
  post(u,v,2.71,2.883,.057,iron)
  post(u,v,2.699,2.714,.045,white,4,.045,10)
 }
 // 自動扉の縦枠と小さい戸先の注意表示。
 box(1.748,7.191,1.211,.06,.029,.137,iron,1)
 box(1.748,7.182,1.211,.026,.008,.091,0x484f61,1)
 for(const s of [-1,1])pipe([1.748,7.183,1.437],[1.748+s*.051,7.183,1.349],.004,white,0)
 box(1.748,7.183,1.349,.104,.007,.006,white)
 box(1.748,7.183,1.387,.009,.007,.032,white)
 box(1.748,7.183,1.316,.087,.007,.023,white)
 for(const x of [.044,1.754])box(x,7.296,1.383,.091,.181,2.766,iron,1)
 box(.93,7.303,2.906,1.881,.185,.334,iron,1)
 for(const v of [7.866,9.584])box(4.362,v,1.415,.086,.077,2.808,iron,1)
 slats(4.409,9.626,2.303,4.631,tau/4,.135)
 slats(4.409,7.275,.551,4.631,tau/4,.135)
 slats(4.409,7.826,1.8,4.631,tau/4,2.805)
 for(const [v,d] of [[7.55,.55],[10.78,2.306]])box(4.374,v,.067,.068,d,.137,iron,1)
 for(const u of [.929,4.181]){
  const door=u===.929
  box(u,door?7.30:8.726,.017,door?1.766:.438,door?.106:1.794,.012,steel,1)
  for(let j=-1;j<=1;j++)box(u+(door?0:j*.038),door?7.30+j*.037:8.726,.026,door?1.756:.007,door?.007:1.77,.008,iron,1)
 }
 // 奥と左の壁面収納。高さ.738mの下台に.342mの箱が六段、閉じた板と開いた箱が一つおきに並ぶ。
 // 開閉の向きと各段の品は順路46の全景と会期1623〜1656秒を一つずつ合わせた。写っていない箱は空のまま。
 function shelf(left){
  const W=left?.792:.94,n=5,low=.738,rise=.342,kraft=0xc09b74,card=0xf3f1ec,navy=0x19448b,teal=0x4fb6b8
  const spot=(u,v)=>left?[-.981+v,7.60+u]:[-.47+u,11.823-v]
  const place=(u,v,h,w,d,b,col,type=0)=>{const [x,z]=spot(u,v);left?box(x,z,h,d,w,b,col,type):box(x,z,h,w,d,b,col,type)}
  const turn=(u,v,lo,hi,a,col,k=0,b=a,m=10,cap=true)=>post(...spot(u,v),lo,hi,a,col,k,b,m,cap)
  const stick=(a,b,r,col,k=0)=>pipe([...spot(a[0],a[1]),a[2]],[...spot(b[0],b[1]),b[2]],r,col,k,r,4,false)
  // 黒い値札と木の台。金額は読めた札だけ別に貼る。
  const price=(u,y)=>{place(u,.325,y+.03,.074,.008,.046,iron);place(u,.329,y+.006,.052,.026,.012,wood,2)}
  const mug=(u,v,y,side=1)=>{
   turn(u,v,y,y+.09,.037,white,1,.043,10)
   stick([u+side*.041,v,y+.022],[u+side*.066,v,y+.045],.006,white);stick([u+side*.066,v,y+.045],[u+side*.041,v,y+.072],.006,white)
   for(let k=-1;k<=1;k++)place(u+k*.02,v+.041,y+.045+k*.014,.011,.004,.03,[red,black,blue][k+1])
  }
  // 白抜きの柄が並ぶ紙箱。
  const pack=(u,v,y,w,h,col=kraft)=>{
   place(u,v,y+h/2,w,w,h,col)
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)place(u+(i-1)*w*.29,v+w/2+.002,y+h*(.2+.3*j),w*.11,.002,h*.1,col===kraft?0xe9dccb:[red,blue,black][(i+j)%3])
  }
  place(W*n/2,.014,1.396,W*n,.033,2.792,0x47484c)
  for(let j=0;j<=n;j++)place(j*W,.183,1.396,.022,.355,2.787,wood,2)
  for(let i=0;i<n;i++){
   const u=(i+.5)*W,desk=!left&&i===0
   // 下台。奥は二・四列、左は一・三・五列が木の戸で、残りは黒い空き。
   if((i%2===1)!==left)place(u,.186,.379,W-.012,.352,.70,wood,2)
   else place(u,.10,.012,W-.02,.18,.012,iron)
   for(let j=0;j<=6;j++){
    const y=low+j*rise,shut=j===6||(i+j)%2===(left?1:0)
    // 右端の下二段は一つの口で、間の棚板が無い。
    if(!(!left&&i===4&&j===1))place(u,.187,y,W,.372,.021,wood,2)
    if(j===6)continue
    if(shut&&!desk&&!(!left&&i===4&&j===0)||shut&&desk&&j>0){
     place(u,.343,y+rise/2,W-.012,.045,rise-.006,wood,2)
     continue
    }
    const t=y+.0105,key=(left?'L':'B')+i+j
    if(key==='B00'){
     // 前へ倒した板が机になる。奥の板も木で、机の下は黒い壁とコンセント。
     place(u,.045,y+rise/2,W-.024,.02,rise-.02,wood,2)
     place(u,.52,y,W-.024,.32,.02,wood,2)
     place(u-.045,.034,.44,.074,.012,.118,0x15171c,1)
     for(const q of [-.026,.026])place(u-.045,.041,.44+q,.026,.004,.022,black)
     // 白い持ち出し鞄と小物。
     const [x,z]=spot(u+.22,.46)
     post(x,z,t+.012,t+.09,.125,white,1,.118,12);post(x,z,t+.09,t+.165,.118,white,1,.062,12);post(x,z,t,t+.014,.118,black,0,.125,12)
     place(u+.17,.46,t+.158,.045,.14,.022,black);place(u+.29,.585,t+.02,.07,.05,.036,black)
     place(u-.11,.44,t+.027,.21,.07,.052,white,1);place(u-.07,.44,t+.03,.03,.076,.056,black)
     place(u+.0,.575,t+.02,.10,.075,.036,black);place(u+.0,.575,t+.04,.07,.05,.005,silver)
     place(u-.21,.60,t+.003,.19,.095,.004,card)
    }else if(key==='B01'){
     // 紹介文を立てた二枚の白い板と小札。文は読めないため行の長さだけ。
     for(const s of [-1,1]){
      const m=u+s*.27+(s<0?-.02:.03),h=s<0?.283:.262
      place(m,.17,t+h/2,.205,.008,h,card)
      for(let l=0;l<11;l++)place(m-(l<2||l===10?0:.004),.176,t+h-.03-l*.0125,l<2?.09:.155-(l*7%4)*.008,.002,.0035,l<2?black:0x9ea0a3)
      if(s<0)for(const e of [-1,1])place(m+e*.043,.176,t+.066,.078,.002,.066,e<0?0x4c4a5c:0x6b4d43)
      else place(m+.055,.176,t+.05,.036,.002,.036,0x55565c)
     }
     place(u-.012,.27,t+.05,.155,.006,.092,0xe4dcd9);place(u-.012,.274,t+.047,.105,.002,.045,0xa99ea2)
     place(u,.29,t+.006,.06,.03,.012,wood,2)
    }else if(key==='B03'){
     pack(u-.30,.21,t,.115,.105);mug(u-.31,.21,t+.106);mug(u-.075,.24,t,1)
     price(u+.05,t)
     for(let k=0;k<3;k++)pack(u+.19+k*.105,.20,t,.10,.09)
     for(let k=0;k<2;k++)pack(u+.245+k*.105,.20,t+.091,.10,.09)
    }else if(key==='B10'){
     for(let k=0;k<4;k++)place(u-.24+k*.075,.25+k%2*.05,t+.005+k*.002,.15,.10,.006,k%2?0xb65a52:0xd9d1c7)
     place(u+.15,.27,t+.004,.24,.13,.005,card)
     place(u+.23,.17,t+.095,.125,.012,.185,0xe8ded6);place(u+.23,.177,t+.095,.055,.002,.12,red)
     price(u+.385,t)
    }else if(key==='B12'){
     // 絵はがき。上の四枚は背の板、下の二枚は棚の上。
     for(let k=0;k<6;k++){
      const m=k<4?u-.325+k*.19:u-.115+(k-4)*.27,h=k<4?t+.225-(k===1?.03:0):t+.057,v=k<4?.036:.26
      place(m,v,h,k<4?.15:.155,.006,k<4?.108:.112,card)
      place(m,v+.005,h+(k<4?0:.012),k===1?.135:.115,.003,k===1?.092:.07,[0xd6cfcb,0x4f9fcb,0xd9d0ca,0xe0d8cf,kraft,0x3f87bc][k])
      for(let l=0;l<4;l++)place(m-.036+l*.024,v+.007,h+.012-(l%2)*.02,.014,.002,.024,[red,blue,black,red][(k+l)%4])
     }
     price(u-.35,t)
    }else if(key==='B14'){
     // 左の冊子二冊と白い切文字。
     for(let k=0;k<2;k++)place(u-.36+k*.032,.25+k*.03,t+.118,.10,.01,.235-k*.02,k?0x5d99c4:0xd8e3ea)
     place(u-.33,.287,t+.165,.085,.003,.035,red);place(u-.325,.287,t+.06,.09,.003,.10,0x33415a)
     place(u+.017,.345,t+.004,.61,.03,.008,card)
     print(...spot(u+.017,.35),t+.062,.60,.117,[1298,661,226,44])
    }else if(key==='B21'){
     for(let k=-1;k<=1;k++){
      place(u+k*.285,.16,t+.075,.235,.022,.15,black)
      const [x,z]=spot(u-.045+k*.285,.172)
      pipe([x,z,t+.08],[x,z-.004,t+.08],.05,[0x6f97b5,0x89a5ad,0x7196bd][k+1],0,.05,14)
      place(u+.065+k*.285,.173,t+.085,.06,.002,.012,silver)
     }
     for(const k of [-1,1])for(let m=0;m<3;m++){
      const h=t+.006+m*.004,p=(a,v,z)=>[...spot(u+.03+a,v),z]
      quad(p(0,.345,h),p(k*.165,.345,h+.03),p(k*.165,.21,h+.03),p(0,.21,h),m%2?0xd5d2cd:white)
     }
     price(u+.25,t)
    }else if(key==='B23'){
     // 旗と陶器、黒い布袋。中央のぬいぐるみは作らない。
     stick([u+.12,.22,t],[u+.225,.22,t+.265],.005,steel)
     for(let k=0;k<3;k++)place(u+.29+k*-.012,.222,t+.226-k*.045,.17,.006,.046,[red,white,blue][k])
     for(const [k,c] of [[-.19,red],[.16,white]])vessel(...spot(u+k,.25),t,c,Math.sign(k))
     for(const s of [-1,1]){
      place(u+s*.35,.15,t+.095,.16,.07,.19,0x15171c)
      for(let k=0;k<4;k++)place(u+s*.35+(k%2?.022:-.022),.188,t+.11+(k>1?.024:-.024),.026,.003,.032,k===0||k===3?blue:red)
     }
    }else if(key==='B30'){
     // 器と杯、四冊ずつ立てた本。
     for(let k=0;k<3;k++)turn(u-.33,.24,t+k*.018,t+.03+k*.018,.055,white,1,.105,12)
     price(u-.30,t);mug(u-.13,.25,t)
     for(let k=0;k<4;k++){
      place(u+.10+k*.088,.21,t+.135,.082,.19,.262,k%2?0xdcd8d2:card)
      place(u+.10+k*.088,.307,t+.105,.08,.004,.066,kraft)
      for(let m=0;m<3;m++)place(u+.10+k*.088,.307,t+.035+.013*m,.066,.004,.011,[blue,white,red][m])
     }
    }else if(key==='B32'){
     // 赤と白の鳥の器と、柄の入った紙箱。
     for(const [k,h]of [[-.28,0],[.10,0],[.29,0],[.195,.148]])pack(u+k,.16,t+h,.155,.145)
     for(const [k,v,h,c]of [[-.37,.18,.147,red],[-.16,.28,0,white],[.12,.30,0,red],[.30,.30,0,white]])vessel(...spot(u+k,v),t+h,c,1)
     price(u-.02,t)
    }else if(key==='B34'){
     pack(u-.05,.22,t,.12,.10);mug(u-.05,.22,t+.1);mug(u+.13,.24,t);price(u+.27,t)
    }else if(key==='B40'){
     // 右端の事務の口。親機と操作器、書類。
     place(u-.27,.075,t+.41,.20,.055,.33,0xdedbd1);place(u-.27,.108,t+.52,.17,.03,.045,white,1)
     place(u-.285,.106,t+.36,.09,.004,.11,0xb9b8b1);place(u-.225,.106,t+.36,.03,.004,.11,0x8f908d)
     place(u+.045,.045,t+.51,.115,.025,.12,white);place(u+.045,.06,t+.525,.08,.004,.05,0x8fa7a6)
     place(u+.045,.045,t+.38,.058,.02,.105,white);place(u+.045,.045,t+.23,.19,.02,.105,white)
     for(let k=0;k<4;k++)place(u-.025+k*.047,.058,t+.23,.034,.004,.07,silver)
     for(let k=0;k<3;k++)place(u+.02+k*.03,.27+k*.02,t+.004+k*.003,.30,.2,.004,k%2?0xe4e2dc:card)
     price(u+.36,t)
    }else if(key==='B43'){
     for(let k=0;k<3;k++)place(u-.33+k*.15,.2,t+.05,.135,.16,.10,[card,0xd9d7d2,0x70757c][k])
     price(u-.22,t)
     for(let k=0;k<2;k++)pack(u+.25+k*.14,.2,t,.13,k?.2:.14,card)
    }else if(key==='L13'){
     // 黒いつば付き帽子。つばの縁は木色、前に赤と青の印。
     for(let k=-1;k<=1;k++){
      const [x,z]=spot(u+k*.226,.19)
      for(let m=0;m<4;m++)post(x,z,t+.026*m,t+.026+.026*m,.099*Math.cos(m*.389),black,0,.099*Math.cos((m+1)*.389),10,false)
      for(let m=0;m<8;m++){
       const tip=j=>[x+.032+.112*Math.sin(j*Math.PI/8),z+.088*Math.cos(j*Math.PI/8),t+.007+.017*Math.sin(j*Math.PI/8)]
       quad([x+.027,z,t+.015],tip(m),tip(m+1),[x+.027,z,t+.015],iron)
       pipe(tip(m),tip(m+1),.002,wood,2,.002,3,false)
      }
      for(const a of [-1,1])for(const b of [-1,1])pipe([x+.101,z,t+.057],[x+.092,z+a*.019,t+.057+b*.016],.003,a===b?red:blue,0,.007,4)
     }
     price(u-.33,t)
    }else if(key==='L24'){
     for(let k=0;k<3;k++){
      const p=u-.25+k*.24
      place(p,.22,t+.05,.205,.135,.10,navy);place(p,.22,t+.103,.20,.012,.008,iron);place(p-.108,.22,t+.06,.02,.05,.025,navy)
     }
     price(u+.09,t)
    }else if(key==='L22'){
     place(u+.05,.2,t+.06,.27,.15,.12,navy);price(u-.22,t)
    }else if(key==='L20'){
     place(u,.2,t+.13,.24,.11,.25,0xcbb091);stick([u-.05,.2,t+.255],[u,.2,t+.30],.004,kraft);stick([u,.2,t+.30],[u+.05,.2,t+.255],.004,kraft)
    }else if(key==='L33'){
     // 料理の本を表紙で立てる。
     place(u-.06,.24,t+.15,.24,.02,.29,0x57493a);place(u-.10,.252,t+.18,.13,.003,.15,card)
         place(u+.17,.2,t+.14,.05,.18,.27,0xdedad3);price(u+.27,t)
    }else if(key==='L31'){
     place(u-.12,.24,t+.14,.21,.02,.27,blue);place(u-.12,.252,t+.21,.17,.003,.075,red)
     for(let k=0;k<5;k++)place(u+.08+k*.045,.26,t+.03+k%2*.012,.05,.16,.035,[red,teal,card,red,teal][k])
    }else if(key==='L44'){
     pack(u+.02,.21,t,.17,.17,card);price(u+.18,t)
    }else if(key==='L42'){
     for(let k=0;k<4;k++)pack(u-.20+k*.12,.23,t,.105,k===1?.07:.095,card)
     price(u+.27,t)
    }else if(key==='L40'){
     for(let k=0;k<2;k++)pack(u-.08+k*.17,.16,t,.13,.115,card)
     for(let k=0;k<6;k++)place(u-.25+k*.095,.31,t+.004,.085,.07,.005,[0x7fb1cf,card,0xd98d7d][k%3])
    }
   }
  }
 }
 shelf(false);shelf(true)
 // 二つの壁が出合う隅の縦の木口。
 box(-.54,11.64,1.396,.14,.36,2.787,wood,2)
 box(2.82,11.445,1.935,.94,.042,.336,white)
 print(2.82,11.42,1.935,.93,.276,[969,147,561,117])
 // 右端で会計台に向く扇風機。映像は1656秒の外形を参照し、回転は仮定しない。
 post(3.733,10.433,.014,.064,.184,white,1,.18,18)
 post(3.733,10.433,.058,1.249,.023,white)
 pipe([3.733,10.492,1.245],[3.733,10.276,1.245],.058,white,1,.059,14)
 for(let j=0;j<36;j++){
  const p=(a,r,v)=>[3.733+r*Math.cos(a*tau/36),v,1.245+r*Math.sin(a*tau/36)]
  pipe(p(j,.231,10.36),p(j+1,.231,10.36),.006,white,1,.006,4,false)
  pipe(p(j,.055,10.278),p(j,.231,10.36),.002,white,1,.002,3,false)
  if(j%12===0)quad(p(j,.018,10.371),p(j+2,.193,10.371),p(j+6,.199,10.371),p(j+3,.037,10.371),0xf1efdd,8)
 }
 // 売店ケースとキャッシュレス端末。ガラス越しに小物と値札が見える。
 box(2.278,9.88,.42,2.308,.72,.828,wood,2)
 box(2.278,9.88,.03,2.29,.70,.034,0x6d5b46)
 print(1.975,9.514,.392,.66,.66,[1299,705,88,88])
 box(2.278,9.88,.836,2.32,.731,.03,wood,2)
 box(1.972,9.88,1.137,1.721,.725,.014,0xb2d0c9,8)
 for(const v of [9.525,10.239]){
  box(1.972,v,1.137,1.734,.014,.013,0x528b80,1)
  box(1.972,v,.989,1.722,.009,.281,0xd3e5db,8)
 }
 for(const x of [1.115,2.829]){
  box(x,9.884,.989,.01,.729,.281,0xc0ddda,8)
  box(x,9.884,1.137,.017,.741,.013,0x478478,1)
  box(x,9.526,.986,.011,.012,.298,0x568675,1)
 }
 box(3.115,9.97,.963,.385,.256,.201,iron,1)
 box(3.115,9.83,1.04,.393,.038,.218,black,1)
 box(3.101,9.803,1.05,.343,.015,.155,0x4c5365,1)
 box(1.848,10.07,1.151,.254,.123,.013,white)
 box(1.848,10.082,1.308,.243,.011,.31,white)
 print(1.848,10.074,1.308,.241,.301,[1056,288,260,344])
 for(let j=0;j<2;j++)for(let k=0;k<4;k++){
  const x=1.262+k*.129,v=9.695+j*.251
  box(x,v,.873,.112,.181,.039,black)
  box(x,v,.896,.091,.139,.008,white)
  post(x-.012,v,.9,.909,.019,red);post(x+.013,v,.9,.909,.018,blue)
 }
 for(let i=0;i<4;i++)box(1.88,9.991,.867+.014*i,.176,.178,.014,[white,red,blue,red][i],0,-.19)
 box(1.936,9.709,.868,.255,.086,.033,black,0,-.27)
 pipe([1.825,9.741,.89],[2.033,9.681,.89],.009,wood)
 // 会期映像1641・1644秒。赤白の小物はケースと背面棚に共通。
 function vessel(x,v,y,col,side){
  post(x,v,y,y+.066,.031,col,1,.048,12)
  post(x,v,y+.066,y+.093,.048,col,1,.036,12)
  post(x,v,y+.093,y+.101,.036,col,1,.014,12)
  pipe([x,v,y+.069],[x+side*.086,v,y+.127],.032,col,1,.004,10)
 }
 vessel(2.204,9.851,.85,red,-1);vessel(2.409,9.851,.85,white,1)
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)box(2.541+i*.109,9.742+j*.212,.871,.093,.164,.037,j?steel:iron)
 for(let i=0;i<3;i++){
  const x=1.464+i*.415
  box(x,9.62,.884,.122,.017,.054,iron)
  print(x,9.61,.884,.117,.048,[1320,[885,931,972][i],179,31])
 }
 for(const x of [-.41,1.014]){
  post(x,8.997,.014,.039,.139,iron,1,.137,14)
  post(x,8.997,.035,.959,.023,iron)
  post(x,8.997,.921,.974,.037,black)
 }
 box(.303,8.997,.936,1.426,.012,.047,black)
 // 出口から正面の一枚幅の折り返し。既存luxFrameの面6054・6055に沿わせる。
 box(8.285,8.177,1.457,.022,1.787,.845,0x444d60,9)
 for(const [v,c] of [[8.91,blue],[7.44,red]])box(8.272,v,1.457,.003,.019,.84,c,1)
 print(8.269,8.177,1.444,1.215,.566,[1327,527,203,110],-tau/4,0,10)
 // 順路47の挨拶下の草。前庭側の植え込みは館の担当範囲。
 bed(8.1745,8.177,.269,1.804,mobile?32:46,.019)
 box(8.044,8.177,.025,.015,1.804,.015,0x65513f)
 function mesh(batch,clear){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(batch.P,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(batch.C,3,true))
  g.setAttribute('finish',new T.Uint8BufferAttribute(batch.K,1))
  g.setAttribute('uv',new T.Float32BufferAttribute(batch.U,2))
  g.setIndex(batch.I);g.computeBoundingSphere()
  const mat=new T.ShaderMaterial({
   side:T.DoubleSide,vertexColors:true,transparent:clear,depthWrite:!clear,
   uniforms:{...light.uniforms,luxPage:{value:page}},
   vertexShader:'attribute float finish; varying float layer;\n'+vert.replace('U=uv;','U=uv;layer=finish;'),
   fragmentShader:varying+air+sunShade+`
    varying float layer;
    uniform sampler2D luxPage;
    uniform float captureFloor;
    float hashLux(vec2 p){
     vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
     p3+=dot(p3,p3.yzx+33.33);
     return fract((p3.x+p3.y)*p3.z);
    }
    void main(){
     if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
     float edge=pow(clamp(1.-abs(dot(eye,n)),0.,1.),3.);
     vec2 delta=P.xz-vec2(192.891,-201.804);
     vec2 q=vec2(dot(delta,vec2(.86015,.51004)),dot(delta,vec2(.51004,-.86015)));
     float on=max(night,smoothstep(.13,.82,after));
     float inside=step(7.27,q.y)*step(q.x,4.45);
     float cook=step(3.59,q.y)*step(q.y,7.268)*step(1.895,q.x)*step(q.x,8.32);
     float bar=step(q.x,-.045)*step(.04,q.y)*step(q.y,2.3);
     float warm=max(max(cook,inside),bar);
     vec3 base=col;
     if(layer>4.5&&layer<5.5){
      base=texture2D(luxPage,U).rgb;
      // 切文字と刻印だけは地を抜く。
      if(U.x>.8431&&U.x<.9941&&U.y>.6406&&U.y<.7773&&max(base.r,base.b)<.45)discard;
      if(U.x>.8431&&U.x<.9941&&U.y>.6406&&U.y<.7773)base/=max(base.r,max(base.g,base.b));
     }
     if(layer>1.5&&layer<2.5){
      float y=P.y*551.+sin(q.x*14.+q.y*2.)*2.;
      float vein=.985+.009*sin(y)+.009*sin(y*.43)+.012*sin(y*.18);
      float a=q.x+q.y,b=a*173.+1.7*sin(P.y*2.3+a*9.);
      base*=mix(vein,.989+.006*sin(b)+.006*sin(b*.37)+.007*sin(a*7.1),inside);
     }
     if(layer>2.5&&layer<3.5){
      vec2 st=q*vec2(5.,10.);
      st.x+=.50*mod(floor(st.y),2.);
      vec2 edge2=abs(fract(st)-.5);
      float joint=smoothstep(.463,.493,max(edge2.x,edge2.y));
      float noise=hashLux(floor(st));
      base*=.825+.294*noise-.098*joint;
      base+=.037*(hashLux(floor(q*400.))-.5);
      float gap=min(3.645-q.y,abs(q.x));
      base*=.86+.14*smoothstep(.0,.55,abs(gap));
     }
     vec3 lit=base*base*(.59+.26*n.y+.11*max(dot(n,sun),0.));
     vec3 tint=mix(vec3(.28,.32,.79),vec3(.72,.24,.36),smoothstep(-2.,4.,q.y));
     vec3 amber=vec3(1.,.743,.454);
     // 近似楕円の下と二つの庇の下に、それぞれの光の届く帯を置く。
     vec2 off=q-vec2(4.467,-1.308);
     float ring=abs(length(vec2(dot(off,vec2(.65,.76))/4.42,dot(off,vec2(.76,-.65))/2.18))-1.);
     float wash=exp(-ring*2.);
     float hood=exp(-abs(q.y-3.58)*1.28)*smoothstep(1.,2.,q.x)
               +exp(-abs(q.y)*1.56)*(1.-smoothstep(-.34,1.1,q.x));
     float glow=.426+.41*wash+.53*hood;
     float aisle=step(q.x,1.94)*step(-.05,q.x)*smoothstep(3.33,3.87,q.y)*step(q.y,7.27);
     tint=mix(tint,vec3(.255,.329,.99),aisle);
     vec3 nightLight=.49*tint+vec3(.97,.847,.814)*glow;
     lit=mix(lit,base*base*nightLight*(.68+.23*n.y),on);
     vec3 room=mix(vec3(1.21,1.04,.93),vec3(1.173,1.118,1.119),inside);
     float ceiling=step(2.68,P.y);
     float bounce=.8+.14*n.y+.092*cos(6.*q.x)+.076*cos(4.1*q.y);
     lit=mix(lit,base*base*room*bounce*(.98-.19*ceiling),warm);
     if(layer>2.5&&layer<3.5){
      lit*=mix(vec3(1.,1.056,1.13),vec3(1.06,1.045,1.05),inside);
      float spill=smoothstep(4.12,7.28,q.y)*step(q.x,1.89)*(1.-inside);
      lit+=vec3(.27,.28,.29)*spill;
     }
     if(layer>1.5&&layer<2.5&&inside>.5)lit*=(.96+.09*smoothstep(.07,.36,abs(fract((P.y-.738)/.342)-.5)))*(1.-.17*smoothstep(1.3,2.7,P.y));
     if(layer>.5&&layer<1.5&&abs(n.y)>.85&&P.y>.61)lit+=vec3(.11)*on*wash;
     if(layer>6.5&&layer<7.5)lit+=base*vec3(.09,.106,.065)*(1.-.53*on);
     vec3 R=reflect(-eye,n);
     if((layer>.5&&layer<1.5)||(layer>8.5&&layer<9.5)){
      float spread=layer>8.5?.34:.15;
      lit+=mix(vec3(.185,.248,.319),tint*.3,on)*(.15+edge)*(.6+.42*R.y);
      float line=exp(-90.*abs(R.y-(2.735-P.y)*.29));
      lit+=amber*line*spread*(.15+.85*on);
      // 通路の光沢パネルで反射した視線と、店奥の市松棚・天井照明の交点を求める。
      if(layer>8.5&&q.y>3.64&&q.y<7.28&&q.x<1.99&&P.y<2.87){
       vec2 ray=vec2(dot(R.xz,vec2(.86015,.51004)),dot(R.xz,vec2(.51004,-.86015)));
       float slope=max(.0001,ray.y);
       float gate=q.x+(7.28-q.y)*ray.x/slope;
       float depth=(11.47-q.y)/slope;
       float along=q.x+depth*ray.x;
       float high=P.y+depth*R.y;
       if(ray.y>.0&&gate>.08&&gate<1.78&&along>-.47&&along<4.23&&high>.0&&high<2.85){
        vec2 grid=vec2((along+.47)/.94,(high-.738)/.342);
        float closed=1.-mod(floor(grid.x)+floor(grid.y),2.);
        float trim=max(step(fract(grid.y),.056),step(fract(grid.x),.019));
        float lower=1.-smoothstep(.21,.71,high);
        vec3 shelf=mix(vec3(.095,.086,.132),vec3(.94,.775,.61),max(trim,closed));
        vec3 reflection=mix(shelf,vec3(.831,.779,.695),lower);
        float spots=length(vec2(fract(along+.5)-.5,high-2.69));
        reflection+=vec3(2.3,2.16,2.)*exp(-21.*spots);
        lit=mix(lit,reflection,.249+.29*edge);
       }
      }
     }
     if(layer>8.5&&layer<9.5){
      lit+=vec3(.054,.084,.156)*mix(.67,.21,on);
      lit+=aisle*vec3(.106,.118,.272)*(.64+.66*edge)*on;
      if(q.x>8.23&&q.y>7.28)lit+=mix(vec3(.084,.123,.165),vec3(.017,.018,.022),on);
     }
     if(layer>11.5)lit=base*base*mix(vec3(.96,.945,.92),vec3(.61,.63,.86),on);
     if(layer>3.5&&layer<4.5)lit=base*mix(.97,3.72,on)*mix(vec3(1.,.96,.91),vec3(1.,.847,.568),on);
     if(layer>4.5&&layer<5.5){
      lit=mix(lit,base*base*vec3(.903,.978,1.056),.69);
      if(U.y<.269&&P.y>2.12){
       float tube=exp(-5.5*abs(P.y-2.66));
       lit+=vec3(.104,.078,.052)*tube+vec3(.44,.269,.115)*on*tube;
       lit+=base*.147;
      }else if(q.y<3.46&&q.x>.05&&q.x<2.57&&P.y<1.34){
       lit+=vec3(.015,.016,.018)+vec3(.051,.06,.08)*edge;
      }
     }
     if(layer>6.5&&layer<7.5){
      lit*=.91+.36*abs(dot(sun,n));
      lit+=vec3(.116,.101,.017)*max(0.,dot(-sun,n))*(1.-on);
      lit+=vec3(.06,.031,.014)*on*exp(-abs(q.y-1.93));
     }
     if(layer>9.5&&layer<10.5){
      float mask=texture2D(luxPage,U).r;
      if(mask<.39)discard;
      lit=vec3(1.,.98,.967)*(.65+.45*mask)*mix(1.,.61,on);
     }
     if(layer>10.5&&layer<11.5){
      vec2 p=vec2(q.x,-q.y),cell=p*vec2(8.,4.);
      cell.y+=.5*mod(floor(cell.x),2.);
      vec2 seam=abs(fract(cell)-.5);
      float lum=(.65+.34*max(0.,dot(n,sun))+.18*edge)*(.71+.42*hashLux(floor(cell))+.052*hashLux(floor(p*170.)));
      if(on<.98)base*=mix(vec3(.53,.6,.71),vec3(1.),lightAt(P,vec3(0.,1.,0.)));
      base*=lum*(1.-.26*smoothstep(.475,.499,max(seam.x,seam.y)));
      lit=mix(base,base*vec3(.24,.246,.35)+vec3(.085,.056,.021)*exp(-3.7*P.y)+vec3(.045,.071,.18)*exp(-.055*abs(q.y)),on);
     }
     if(layer<3.5&&q.y>3.58&&q.y<5.92&&q.x>2.465&&q.x<7.741){
      float counter=exp(-.7*abs(P.y-1.66))*smoothstep(3.58,3.86,q.y);
      float interior=smoothstep(.88,1.11,P.y)*(1.-smoothstep(2.11,2.4,P.y));
      lit+=vec3(.382,.224,.088)*counter*interior*(.33+.67*base.r);
     }
     float alpha=1.;
     if(layer>7.5&&layer<8.5){
      if(col.r<.3){
       float r=length((U-.5)*2.);
       alpha=.45*(1.-smoothstep(.06,1.,r));
       lit=vec3(.018,.009,.007);
      }else{
       alpha=.067+edge*.31;
       lit=mix(vec3(.56,.73,.77),vec3(.98,.87,.69),on);
       float shine=pow(max(0.,dot(R,normalize(vec3(.18,1.,.08)))),130.);
       lit+=shine*1.7;
      }
     }
     gl_FragColor=vec4(haze(lit,P),alpha);
    }`
  })
  if(clear)mat.forceSinglePass=true
  else mat.addEventListener('dispose',()=>{page.dispose();page.image.width=page.image.height=1})
  const m=new T.Mesh(g,mat)
  m.name=clear?'C02 店舗のガラスと接地影':'C02 店舗とテラス'
  m.userData.group=11
  return m
 }
 return [mesh(opaque,false),mesh(glass,true)]
}
