// 館の前の案内の板: アメリカ館、フランス館、E4ゲート。
// 文面: 協会の360度実写173番（方位2〜8度、アメリカ館）、172番（方位295度、フランス館）、149番（E4ゲート）を最大の細かさで読んだ分。
// 読めない行（日ごとの出演者、定員と入館の細字、インスタグラムの名前、フランス館の白い5行）は空ける。二次元の印は中身を作らず、枠だけ。
const k='#3c4250'
const usa=({box,text,line,round,c})=>{
 const mid=(s,y,w,h,q=k,b=600)=>text(s,450-w/2,y,w,h,q,b),pale='#f4f8fd'
 box(0,0,900,1900,'#f1f2f6');text('PAVILION NOTICES',78,108,322,36,k,600);text('パビリオンからのお知らせ',470,112,355,33,k,600);line(k,3,'M95 146H810')
 text('USA',452,232,74,34,k,800);mid('WELCOME TO USA PAVILION',325,340,27);mid('米国パビリオンへようこそ',370,350,31)
 c.lineWidth=13;c.strokeStyle='#9ccfe3';for(const x of [88,752])for(let i=0;i<6;i++){const y=482+i*31;c.beginPath();c.moveTo(x-46,y+17);c.lineTo(x,y);c.lineTo(x+46,y+17);c.stroke()}
 mid('無料ライブパフォーマンススケジュール',596,496,34);mid('Free Live Performance Schedule',633,420,28)
 mid('館内体験時間：約30分',1010,286,31);mid('Tour Time: Approx. 30 mins',1048,366,27)
 c.lineWidth=2;c.strokeStyle='#b9bfca';for(const x of [44,334,622]){c.beginPath();c.roundRect(x,1112,x===622?234:272,384,14);c.stroke()}
 text('ツアースケジュール',96,1200,176,24,k,600);text('Tour Schedule',114,1228,138,21,k,600);text('定員',446,1200,46,24,k,600);text('Capacity',428,1228,82,21,k,600)
 round(44,1530,812,330,8,'#1673c8');line('#8fc0ea',3,'M480 1560V1830');line('#8fc0ea',2,'M66 1640H452')
 text('Restaurant Open 11:00AM-9:00PM',66,1570,372,27,pale,600);text('Retail Store Open 9:30AM-9:00PM',66,1604,380,27,pale,600)
 text('レストラン営業時間 11:00〜21:00',66,1660,350,28,pale,600);text('ショップ営業時間 9:30〜21:00',66,1694,330,28,pale,600)
 text('Menu',66,1752,62,24,pale,600);text('メニューは右のQRより',66,1782,206,24,pale,600);text('ご確認ください。',66,1812,150,24,pale,600)
 text('Follow us on Instagram',566,1562,262,26,pale,600);text('パフォーマンスのスケジュールは',502,1622,330,26,pale,600);text('インスタグラムでご確認ください。',502,1654,340,26,pale,600)
 box(300,1738,100,100,pale);box(512,1716,100,100,pale)
}
const france=({box})=>{box(0,0,800,1900,'#17191f');box(150,75,560,420,'#c9cdd3');box(345,560,190,205,'#e4e6ea')}
export const noticeBoards={
 // ブルーオーシャン・ドームの緑の壁の白い看板。協会の360度実写549番（方位283.3度）で読めた館名だけ。上の小さい1行、英語1行、説明文、右上の印は読めないので空ける。
 34:[{name:'ZERI JAPANの看板の字',at:[-296.69,2.55,-204.375],dir:[1,0],w:3.46,h:1.99,size:[3460,1990],draw:({text})=>text('ZERI JAPAN',190,793,2300,228,'#24538f',500)}],
 // 立ち位置は棟の角2点から解いた値（誤差1.5m前後）。実物はA型の立て看板。
 47:[{name:'アメリカ館の前の立て看板',at:[215.1,1.95,-51.9],dir:[-.42,-.84],w:.94,h:1.85,size:[900,1900],panel:true,body:[.05,'#e3e5ea'],draw:usa},
  {name:'フランス館の前の黒い札',at:[236.45,1.9,-10.7],dir:[-.95,-.31],w:.82,h:1.9,size:[800,1900],panel:true,body:[.08,'#1b1d22'],draw:france}],
 46:[{name:'E4ゲートの扉の札の字',at:[482.965,1.05,65.202],dir:[.1,2.1],w:.42,h:.43,size:[420,430],draw:({text})=>{
  text('E4',52,162,172,112,'#eef0f3',700);text('ゲート',246,158,136,46,'#eef0f3',600);text('Gate',246,226,112,42,'#eef0f3',500)}}]
}
