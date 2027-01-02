// 三区画を結ぶ通路、待機する通路、鉄骨と屋根裏。床上3.65mまでの灰色の内張りと、その上のベージュの外壁面を分ける。
import {commonsDoor} from './ext-d-commons-f.js'
import {M} from './hall-c05-kit.js'
import {R,inkSize} from './hall-c05-print.js'
import {lining,facade,line,end,doors,walls,queue} from './hall-c05-route.js'
export const ink=([x,y,w,h])=>[x/inkSize[0],y/inkSize[1],w/inkSize[0],h/inkSize[1]]
const grey=0x55565c,dark=0x2b2c30,steel=0x4a4a4b,beige=0xb5a68f,black=0x17181a,white=0xe9e8e2
const top=6.35,wallTop=4.6
const right=Math.PI/2
// 通路と待機列に立つ黒い帯仕切り
export function belt(k,points,y=.93){
 for(const [u,v] of points){k.cyl(u,v,.165,.012,.032,black,M.steel,20);k.cyl(u,v,.026,.032,.98,black,M.steel,10);k.cyl(u,v,.036,.89,.99,0x222326,M.steel,12)}
 for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[c,d]=points[i]
   k.quad([a,y-.024,b],[c,y-.024,d],[c,y+.024,d],[a,y+.024,b],0x1c1d20,M.felt)
 }
}
// 自立した灰色の間仕切り。目地は材で刻み、端と天端には厚みを付ける。
export function screen(k,u0,u1,v0,v1,h,col=grey,mat=M.panel){
 k.box(u0,u1,.012,h,v0,v1,col,mat,'-y')
}
export function shell(k){
 // 床。通路と待機側は淡いコンクリート、展示室は区画ごとに別の仕上げ。
 const flat=(pts,col,mat,y=.012)=>k.quad(...pts.map(([u,v])=>[u,y,v]),col,mat,null,[0,1,0])
 flat([[.8,.2],[lining(.2),.2],[lining(3.25),3.25],[.8,3.25]],0xaea598,M.concrete)
 flat([[.8,3.25],[line,3.25],[line,end],[.8,end]],0xaea598,M.concrete)
 for(const [a,b] of doors)flat([[a,-.02],[b,-.02],[b,.2],[a,.2]],0x6f6e6c,M.steel,.011)
 // 壁の内側。背面は低い内張りの奥に柱と筋交い、外壁面が見える。
 k.quad([.18,0,.2],[.18,0,end],[.18,top,end],[.18,top,.2],beige,M.paint)
 k.box(.72,.8,.012,3.65,.2,end,0x6d6a63,M.panel,'-y-x')
 k.box(.18,.8,3.62,3.65,.2,end,0x3b3b3e,M.steel)
 for(const v of [.42,6.2,12.6,19.7,24.6]){k.box(.42,.7,.012,top,v-.012,v+.012,steel,M.steel);for(const u of [.42,.7])k.box(u-.01,u+.01,.012,top,v-.13,v+.13,steel,M.steel)}
 for(const [a,b] of [[.42,6.2],[6.2,12.6],[12.6,19.7],[19.7,24.6]])for(const s of [0,1])k.bar([.36,s?3.7:6.15,a+.15],[.36,s?6.15:3.7,b-.15],.09,.09,steel,M.steel)
 k.box(.3,.5,4.72,4.9,.2,end,steel,M.steel)
 // リング側の短辺。二つの戸口の両脇と上を閉じ、枠と見込みを回す。
 const jambs=[[.1,doors[0][0]],[doors[0][1],doors[1][0]],[doors[1][1],facade(.2)-.04]]
 for(const [a,b] of jambs)k.box(a,b,.0,top,.08,.2,beige,M.paint,'-y+y')
 for(const [a,b] of doors){
   k.box(a,b,3.274,top,.08,.2,beige,M.paint,'+y')
   for(const s of [a,b])k.box(s-.05,s+.05,.012,3.32,.02,.235,dark,M.steel)
   k.box(a-.05,b+.05,3.225,3.32,.02,.235,dark,M.steel)
   // 避難口の表示。白い走者の略形と矢印だけの小さな灯。
   const c=(a+b)/2
   k.box(c-.2,c+.2,3.42,3.62,.2,.245,0x2f3032,M.steel)
   k.quad([c-.19,3.43,.247],[c+.19,3.43,.247],[c+.19,3.61,.247],[c-.19,3.61,.247],0x2fc46e,M.light)
   k.box(c-.15,c-.06,3.455,3.585,.248,.25,0xe9fff0,M.light)
   k.bar([c+.01,3.56,.25],[c+.055,3.5,.25],.022,.004,0xf4fff6,M.light);k.bar([c+.055,3.5,.25],[c+.12,3.455,.25],.02,.004,0xf4fff6,M.light);k.cyl(c+.045,.249,.013,3.565,3.59,0xf4fff6,M.light,8)
   for(const [p,q,r,s] of [[.03,3.53,.1,3.545],[.045,3.5,0,3.46]])k.bar([c+p,q,.25],[c+r,s,.25],.014,.004,0xf4fff6,M.light)
 }
 // 内張り（正面側の長辺）。待機通路に閉じた暗い扉と、床から立つ袖。
 const side=(a,b,y0,y1,col,mat,d=0)=>k.quad([lining(a)-d,y0,a],[lining(b)-d,y0,b],[lining(b)-d,y1,b],[lining(a)-d,y1,a],col,mat)
 side(.2,end,wallTop,top,beige,M.paint,-.14)
 side(.2,3.25,.012,wallTop,0x9c917f,M.paint)
 k.quad([lining(.2),wallTop,.2],[lining(3.25),wallTop,3.25],[lining(3.25)+.14,wallTop,3.25],[lining(.2)+.14,wallTop,.2],0x3b3b3e,M.steel)
 side(1.15,2.05,.03,2.45,0x2f3034,M.paint,.03)
 for(const v of [1.1,2.1])k.box(lining(v)-.055,lining(v)+.01,.012,2.5,v-.035,v+.035,dark,M.steel)
 k.box(lining(1.6)-.055,lining(1.6)+.02,2.45,2.52,1.07,2.13,dark,M.steel)
 k.tube([[lining(1.95)-.03,1.03,1.95],[lining(1.95)-.09,1.03,1.95],[lining(1.95)-.09,1.03,1.83]],.011,0x8d8f92,M.steel,8)
 // 区画の境。通路の端には鉄骨柱を包む明るい灰色の袖が立つ。
 for(const [i,[a,b]] of walls.entries()){
   const u=lining(b)
   k.box(line+.2,u+.16,.012,wallTop,a,b,i?grey:0x5d5f66,M.panel,'-y')
   k.box(line-.02,line+.2,.012,4.72,a-.06,b+.06,0x77716a,M.panel,'-y')
   k.box(line+.2,u+.16,wallTop,wallTop+.025,a-.02,b+.02,dark,M.steel)
   k.box(line+.2,u+.16,4.62,4.88,(a+b)/2-.07,(a+b)/2+.07,steel,M.steel)
   for(const y of [4.62,4.88])k.box(line+.2,u+.16,y-.01,y+.01,(a+b)/2-.13,(a+b)/2+.13,steel,M.steel)
 }
 k.box(.1,facade(end)-.1,.012,top,end,end+.15,0x6b655d,M.paint,'-y')
 // 通路に沿う大梁と斜めの方杖
 for(const y of [4.86,5.16])k.box(3.62,3.9,y-.012,y+.012,.2,end,steel,M.steel)
 k.box(3.75,3.77,4.86,5.16,.2,end,steel,M.steel)
 for(const v of [6.2,12.6,19.7])k.bar([.55,3.72,v],[3.7,5.02,v+.02],.075,.075,steel,M.steel)
 // 山形鋼板の屋根裏と小梁
 k.quad([.1,top,.1],[facade(.1)-.04,top,.1],[facade(end)-.04,top,end],[.1,top,end],0x8f8577,M.deck,null,[0,-1,0])
 for(let v=1.35;v<end;v+=2.35){k.box(.2,facade(v)-.1,6.05,6.33,v-.008,v+.008,0x3c3c3d,M.steel);k.box(.2,facade(v)-.1,6.04,6.06,v-.07,v+.07,0x3c3c3d,M.steel)}
 for(const u of [1.55,5.8,9.4,13])k.box(u-.05,u+.05,5.92,6.03,.2,Math.min(end,(15.45-u)/.1396),0x343435,M.steel)
 // 黒い風管、冷媒管、吊り材。写真に見える主な二系統と枝だけを置く。
 const pipe=(p,r,n=10)=>k.tube(p,r,black,M.steel,n)
 pipe([[2.35,5.62,.6],[2.35,5.62,6.9],[2.32,5.55,7.25],[2.15,5.5,7.6],[2.12,5.5,16.4],[2.3,5.6,16.9],[2.35,5.62,24.5]],.165,12)
 pipe([[3.15,5.86,1.1],[3.15,5.86,24.2]],.055);pipe([[3.32,5.86,1.1],[3.32,5.86,24.2]],.04)
 for(const v of [2.9,8.9,13.9,19.1])pipe([[2.2,5.6,v],[2.7,5.58,v],[3.2,5.45,v+.06],[4.4,5.45,v+.1],[6.1,5.42,v+.1]],.09)
 for(const v of [4.4,11.2,18.2,22.4])pipe([[1.05,5.35,v],[1.05,5.35,v+1.9],[1.25,5.35,v+2],[3.3,5.35,v+2]],.03,8)
 for(const [u,v] of [[2.85,1.5],[5.3,14.4],[9.6,12.2],[6.1,20.4],[9.7,22.3]]){
   // 吊り形の空調機。箱と吹出しの円筒二つ
   k.box(u-.45,u+.45,5.3,5.62,v-.32,v+.32,0x6d6b67,M.steel)
   for(const s of [-.24,.24])k.lathe(u+s,v+.02,[[.13,5.3],[.13,5.18],[.09,5.18]],black,M.steel,{seg:14})
   for(const s of [-1,1])for(const t of [-1,1])k.bar([u+s*.4,5.62,v+t*.28],[u+s*.4,6.33,v+t*.28],.008,.008,0x777777,M.steel)
 }
 // 線状灯。通路は細い連続の列、待機側は二本。
 const strip=(u,v,along,l=1.2,y=5.05)=>{
   const [a,b]=along?[.03,l/2]:[l/2,.03]
   k.box(u-a,u+a,y,y+.05,v-b,v+b,0xded9cd,M.steel,'-y')
   k.quad([u-a,y,v-b],[u+a,y,v-b],[u+a,y,v+b],[u-a,y,v+b],0xfff0d2,M.light,null,[0,-1,0])
   for(const s of [-.8,.8])k.bar([u+(along?0:s*a),y+.05,v+(along?s*b:0)],[u+(along?0:s*a),6.3,v+(along?s*b:0)],.005,.005,0x808080,M.steel)
 }
 for(const v of [4.6,8.1,11.6,15.1,18.6,22.1])strip(1.75,v,true)
 for(const u of [5.4,8.9,12.7])strip(u,1.55,false)
 // 配線ダクトと円筒形の投光器。向きは照らす壁や床へ傾ける。
 const spot=(u,v,du,dv,y=4.98)=>{
   k.cyl(u,v,.014,y+.1,5.24,black,M.steel,6)
   k.tube([[u,y+.12,v],[u+du*.18,y-.04,v+dv*.18]],[.047,.047],black,M.steel,12)
   k.tube([[u+du*.18,y-.041,v+dv*.18],[u+du*.182,y-.043,v+dv*.182]],.036,0xffe4b6,M.light,12)
 }
 for(const [u,a,b] of [[1.35,3.4,24.4],[4.35,10.3,24.5]])k.box(u-.018,u+.018,5.22,5.25,a,b,black,M.steel)
 k.box(4.4,14.8,5.22,5.25,.95,.985,black,M.steel)
 for(let v=4.1;v<24.4;v+=2.05)spot(1.35,v,.9,.2)
 for(const u of [5,7.3,9.6,11.9,14.2])spot(u,.97,.1,.9)
 // 三カ国の幕。入口から順に手前がカザフスタン。裏には青白の図柄がある。
 for(const [r,v] of [[R.bannerK,5],[R.bannerA,12.9],[R.bannerB,20]]){
   const u=2.42,w=.9,h=2.94,y=4.42
   k.sign(u,y,v,w,h,right,ink(r),M.canvas);k.sign(u,y,v+.006,w,h,-right,ink(R.bannerR),M.canvas)
   for(const s of [-1,1]){k.tube([[u-w/2-.03,y+s*h/2,v+.003],[u+w/2+.03,y+s*h/2,v+.003]],.014,0xc9cacb,M.steel,8);k.bar([u+s*.38,y+h/2,v+.003],[u+s*.38,6.3,v+.003],.005,.005,0x8a8a8a,M.steel)}
 }
 // 袖に留めた白い小掲示。上半分の青だけが読めるため、文字は置かない。
 k.box(line-.028,line-.021,1.7,2.0,3.2,3.5,0xf1f1ee,M.paint);k.box(line-.031,line-.028,1.83,1.93,3.25,3.45,0x35a7d4,M.paint)
 // 正面側の壁に掛かる円い器具。用途は判別できず、輪郭だけを残す。
 const w=lining(2.75)
 k.tube(Array.from({length:29},(_,i)=>{const a=i*Math.PI/14;return [w-.05,1.88+.2*Math.sin(a),2.72+.2*Math.cos(a)]}),.022,0x3b3c3e,M.steel,8,false)
 // 右の戸口の内側に立つ順路の看板
 const b=[12.78,2.56],t=1.16,f=[Math.cos(t),Math.sin(t)],q=[Math.sin(t),-Math.cos(t)]
 k.sign(b[0]-f[0]*.02,.78,b[1]-f[1]*.02,.6,.9,t,ink(R.board))
 for(const s of [-1,1]){k.bar([b[0]+q[0]*.32*s,.02,b[1]+q[1]*.32*s],[b[0]+q[0]*.32*s,1.26,b[1]+q[1]*.32*s],.035,.03,0xc7c5bd,M.steel);k.bar([b[0]+q[0]*.32*s,1.22,b[1]+q[1]*.32*s],[b[0]+q[0]*.32*s+f[0]*.42,.02,b[1]+q[1]*.32*s+f[1]*.42],.025,.025,0xa7a6a1,M.steel)}
 for(const y of [.31,1.25])k.bar([b[0]-q[0]*.33,y,b[1]-q[1]*.33],[b[0]+q[0]*.33,y,b[1]+q[1]*.33],.04,.03,0xc7c5bd,M.steel)
 k.quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[b[0]+q[0]*.3*i,.78+.45*j,b[1]+q[1]*.3*i]),0xd4d3cc,M.paint)
 belt(k,queue)
 // 左の戸口の扉。会期中は外へ開き、右の葉の内側に「入口」の紙が貼られていた。
 for(const [h,s] of [[doors[0][0]-.045,-1],[doors[0][1]+.045,1]]){
   const a=.06*s,q=[h+a,-1.13],c=[(h+q[0])/2,(-.0+q[1])/2],g=Math.atan2(q[1],q[0]-h)
   k.turned(c[0],1.632,c[1],1.13,3.21,.045,g,commonsDoor,M.steel)
   for(const y of [.24,1.65,2.95])k.box(h-.03,h+.03,y-.07,y+.07,-.055,-.005,0x9a9a96,M.steel)
   const n=[-Math.sin(g),Math.cos(g)],d=n[0]*s>0?-1:1
   k.tube([[q[0]+d*n[0]*.03,1.02,-1.0],[q[0]+d*n[0]*.085,1.02,-1.0],[q[0]+d*n[0]*.085,1.32,-1.0],[q[0]+d*n[0]*.03,1.32,-1.0]],.012,0xa8a9a8,M.steel,8)
   if(s>0)k.sign(c[0]+d*n[0]*.027,1.96,c[1]+d*n[1]*.027,.42,.3,Math.atan2(-d*n[1],-d*n[0]),ink([R.entry[0],R.entry[1],300,214]))
 }
}
export {grey,dark,steel,beige,black,white,right,top,wallTop}
