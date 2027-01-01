// S01 コモンズ-C の共用部。床、内壁、折板の天井、鉄骨、照明、幕、館内図、奥の設備、中央ステージ。
// 平面は会期中の館内図を外形54.68×34.34mに合わせて読んだ値。柱筋は正面の柱の位置を使う。
import {FLOOR,M,LAMP} from './hall-s01-kit.js'
const frames=[3.93,11.15,18.37,25.59,29.16,36.34,43.57,50.79]
export const DOOR={in:[18.66,21.70],out:[34.70,36.05]}

export function buildShell(s){
 const {box,face,panel,slab,tube,drum,block,level,mobile}=s
 const wall=0x3b3d41,steel=0x2b2e34,rod=0xb9bcbd
 s.frame()
 s.begin('床・内壁・天井','館')
 slab(.3,54.4,-.22,27.45,FLOOR,0xc3c1bc,M.floor,null,[1])
 // 正面の内側。中央の硝子戸の幅だけを開ける。
 face(.3,15.88,0,7.25,.33,wall);face(38.83,54.4,0,7.25,.33,wall);face(15.88,38.83,3.2,7.25,.33,wall)
 for(const u of[15.88,38.83])panel([u,.02],[u,.33],0,3.2,0x55575a)
 slab(15.88,38.83,.02,.33,3.2,0x55575a)
 panel([.3,34],[.3,.33],0,7.25,wall);panel([54.4,.33],[54.4,34],0,7.25,wall)
 // 島の後ろの写真に写る両開き戸と誘導灯。
 box(9.3,11.1,.02,2.32,.3,.37,0x55585c);box(10.19,10.21,.02,2.3,.3,.385,0x2a2c30);for(const u of[10.05,10.35])box(u-.012,u+.012,.92,1.12,.37,.42,0xa9abac,M.metal)
 box(11.35,11.85,2.55,2.75,.33,.4,0xe8f2ea,M.glow);box(11.40,11.56,2.58,2.72,.39,.408,0x1f8f55,M.glow)
 // 奥の仕切り。館内図の順に、右から関係者区画、AED、男性用、多機能・共用、女性用。内部は未確認のため手前で止める。
 const back=27.45,holes=[[4.7,6.3,1,.25,.5],[9.4,10.6,2,.5,.75],[12.4,13.6,2,.5,.75],[17.8,19.4,0,0,.25]]
 let from=.3
 for(const [a,b]of holes){face(from,a,0,7.25,back,wall);face(a,b,2.3,7.25,back,wall);from=b}
 face(from,54.4,0,7.25,back,wall)
 for(const [a,b,,t0,t1]of holes){
  panel([a,back],[a,back+1.1],0,2.3,0x9b9d9e);panel([b,back+1.1],[b,back],0,2.3,0x9b9d9e);face(a,b,0,2.3,back+1.1,0x8a8d8f);slab(a,b,back,back+1.1,2.3,0x77797b);slab(a,b,back,back+1.1,FLOOR,0x8f918f,M.floor,null,[0])
  face(b+.1,b+.46,1.75,2.31,back-.02,0xffffff,M.print,'設備',[0,t0,1,t1])
 }
 box(23.4,23.85,.95,1.6,back-.2,back,0xe9e9e4);face(23.42,23.83,1.62,1.95,back-.02,0xffffff,M.print,'設備',[0,.75,1,1])
 box(28,29.1,.02,2.25,back-.04,back+.02,0x4a4d51);box(45,46.1,.02,2.25,back-.04,back+.02,0x4a4d51)
 block(-.5,55.5,back-.06,35)
 // 折板。正面の屋根端に見える450mm周期を、内側の屋根下面にも通す。
 const n=Math.floor(54.1/.45)
 for(let i=0;i<n;i++){
  const u=.3+i*.45,p=[[0,7.12],[.14,7.12],[.2,7.27],[.39,7.27],[.45,7.12]]
  for(let j=0;j<4;j++){const [a,y]=p[j],[b,z]=p[j+1];s.quad([[u+a,y,.33],[u+b,z,.33],[u+b,z,back],[u+a,y,back]],j%2?0x9a9a98:0xb9b8b4)}
 }
 for(const u of frames){box(u-.1,u+.1,7.02,7.06,.33,back,steel);box(u-.012,u+.012,6.68,7.02,.33,back,steel);box(u-.1,u+.1,6.64,6.68,.33,back,steel)}
 for(let v=1.95;v<27;v+=1.93)box(.3,54.4,6.93,7.07,v-.045,v+.045,0x35383d)
 // 中央の柱と、柱筋に沿う暗い垂れ壁。柱は写真の見え方から推定した位置。
 for(const u of[25.59,29.16]){box(u-.1,u+.1,0,6.66,17.1,17.3,0x5a5d61);box(u-.17,u+.17,FLOOR,FLOOR+.02,17.03,17.37,0x484b4f);block(u-.1,u+.1,17.1,17.3)}
 box(25.51,25.67,5.45,6.66,.4,back,0x383a3f);box(36.26,36.42,5.45,6.66,.4,back,0x383a3f)
 s.end()

 s.begin('照明・配管・幕','館')
 // 屋根面の筋交い。
 for(let i=0;i<frames.length-1;i++)for(let v=1.95;v<24;v+=mobile?7.72:3.86){
  tube([[frames[i],6.86,v],[frames[i+1],6.86,v+3.86]],.008,rod,1,3);tube([[frames[i+1],6.86,v],[frames[i],6.86,v+3.86]],.008,rod,1,3)
 }
 for(let i=0;i<LAMP.rows;i++){
  const u=LAMP.u+i*LAMP.du
  box(u-.018,u+.018,4.61,4.645,1.4,25.7,0x17181a)
  for(let j=0;j<LAMP.runs;j++){
   const v=LAMP.v+j*LAMP.dv
   box(u-.03,u+.03,4.565,4.61,v-.61,v+.61,0x202124);box(u-.026,u+.026,4.53,4.567,v-.6,v+.6,0xfff3da,M.glow)
   for(const w of[-.95,.95])box(u-.005,u+.005,4.64,6.7,v+w-.005,v+w+.005,rod)
   for(const w of[1.28,1.72,2.12]){
    if(mobile&&w===1.72)continue
    const a=u+(w===1.72?.05:-.05)
    tube([[u,4.6,v+w],[a,4.5,v+w]],.012,0x1b1c1e,1,4);tube([[a,4.52,v+w],[a+(a-u)*.6,4.31,v+w]],.047,0x191a1c,1,8);drum(a+(a-u)*.6,v+w,.036,.036,4.306,4.308,0xfff0cf,M.glow,{n:8})
   }
  }
 }
 // 角形の送風管と丸い吹出口。左右の島の上を奥へ通る。
 for(const [u,dir]of[[15.6,1],[39.1,-1]]){
  box(u-.32,u+.32,5.25,5.68,2.1,26,0xb4b8ba,M.metal)
  for(let v=2.1;v<26;v+=1.2)box(u-.335,u+.335,5.235,5.695,v,v+.03,0x8d9194,M.metal)
  for(let v=3.4;v<26;v+=3.6)for(const d of[-1,1]){tube([[u+d*.3,5.46,v],[u+d*.72,5.46,v]],.17,0xc3c7c9,M.metal,12);tube([[u+d*.72,5.46,v],[u+d*.725,5.46,v]],[.17,.1],0x1c1d1f,1,12)}
  for(let v=2.6;v<26;v+=2.4)for(const d of[-.34,.34])box(u+d-.005,u+d+.005,5.68,6.7,v-.005,v+.005,rod)
 }
 // 両面の幕。読めた五本だけを、写真で並ぶ向きに吊る。パナマの場所は写真1枚からの推定。
 const hang=(key,u,v,y,w,h)=>{
  face(u-w/2,u+w/2,y,y+h,v-.006,0xffffff,M.print,key);panel([u+w/2,v+.006],[u-w/2,v+.006],y,y+h,0xffffff,M.print,key)
  for(const e of[y,y+h])tube([[u-w/2-.03,e,v],[u+w/2+.03,e,v]],.012,0xd8dadb,M.metal,6);for(const d of[-.36,.36])box(u+d*w-.003,u+d*w+.003,y+h,6.7,v-.003,v+.003,rod)
 }
 hang('幕モンテネグロ',19.55,10.9,2.75,.8,3.43);hang('幕パナマ',20.9,13.3,2.75,.8,3.43);hang('幕ウクライナ',35.7,19.7,2.75,.8,3.43);hang('幕サンマリノ',36.6,12.2,2.75,.8,3.43);hang('幕クロアチア',34.2,4.6,2.75,.8,3.43)
 s.end()

 s.begin('館内図・中央ステージ','館')
 // 館内図は上が正面。正面を向いて読む位置に立てる。
 box(26.25,27.55,.86,1.86,1.25,1.29,0xd9d9d5);panel([27.5,1.296],[26.3,1.296],.93,1.78,0xffffff,M.print,'館内図')
 for(const u of[26.45,27.35]){box(u-.02,u+.02,FLOOR,.9,1.25,1.29,0x9a9c9e,M.metal);box(u-.02,u+.02,FLOOR,.06,1.03,1.51,0x9a9c9e,M.metal)}
 block(26.2,27.6,1.05,1.5)
 // 中央ステージ。円形と位置は館内図、台の高さ0.15mは推定。
 drum(26.6,9.75,3.4,3.4,0,.15,0x8d8f91,1,{n:mobile?32:56,cap:0xb5b2ab,capKind:M.floor,p:1});drum(26.6,9.75,3.42,3.42,.115,.15,0x4c4e52,1,{n:mobile?32:56,cap:null})
 s.levels.push({circle:[26.6,9.75,3.4],height:()=>.15})
 s.end()
}
