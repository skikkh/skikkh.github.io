// C10 モナコ館のグリーンラボ。中央の木の幹、光る樹脂棒、開いた本の台、硝子に刷られた街と庭。
// 部材の数と角度は出展者の計画図、断面と色は来場者の映像に合わせた。
import {lab,F1,on,up,polar,wrap,mat,MATTE,GLOW,WOOD,STEEL,FLOOR,CLOTH,TUBE,SATIN,builder} from './hall-c10-kit.js'
import {uv,film} from './hall-c10-art.js'

const c=lab,p=(r,a)=>on(c,r,a),TOP=3.7
const white=mat(0xf0efe9),wood=mat(0xb0703f,WOOD),steel=mat(0xaeb2b4,STEEL),black=mat(0x15171a,SATIN),cyan=mat(0x4fd0dc,TUBE),paper=mat(0xffffff),milk=mat(0xc3d6de)
export const pillars=[-78.8,-56.3,11.2,33.7,101.2,123.7,191.2,213.7]
// 柱の間の狭い四区画が光る棒と本の台、広い三区画が端末の台、残る一区画が入口。
export const racks=[-67.55,22.45,112.45,202.45],desks=[-22.55,67.45,157.45]
export const gate=[-146.5,-79.3]
const sign=[c[0]+3.5*Math.cos(-76*Math.PI/180),c[1]+3.5*Math.sin(-76*Math.PI/180)]

export function buildLab(parent,material,glass){
 const b=builder(),g=builder()
 b.sector(mat(0xd3cab9,FLOOR),c,0,3.01,0,360,F1)
 b.sector(mat(0x80553d,CLOTH),c,1.75,2.98,-137,-91,F1+.008,6)
 b.sector(white,c,0,3.01,0,360,TOP)

 // 幹の台、膝高の木板の束、光る筒、天井へ開く木の扇。
 b.lathe([white,white],c,[[.52,F1],[.52,.1],[.4,.1]])
 for(let i=0;i<16;i++){
  const a=-78.8+22.5*i,n=[-Math.sin(a*Math.PI/180),Math.cos(a*Math.PI/180)]
  const curve=l=>l.map(([r,y,w])=>[up(p(r-w/2,a),y),up(p(r+w/2,a),y)])
  b.plank(wood,curve([[.4,.1,.15],[.33,.4,.15],[.285,.7,.13],[.27,.97,.12]]),n,.058)
  const t=p(.27,a);b.post(cyan,t,.97,1.92,.03,.03,8);b.post(steel,t,.95,.985,.034,.034,8);b.post(steel,t,1.9,1.935,.034,.034,8)
  const on2=pillars.some(v=>Math.abs(wrap(v-a+180)-180)<1)
  b.plank(wood,curve([[.27,1.92,.12],[.275,2.3,.13],[.31,2.66,.15],[.42,3.0,.18],[.66,3.3,.21],[1.02,3.5,.21],[1.5,3.61,.17],...(on2?[[1.95,3.58,.17],[2.32,3.36,.19],[2.56,3.02,.2],[2.68,2.55,.18],[2.71,2.0,.15],[2.7,1.4,.14],[2.65,.85,.17],[2.56,.4,.24],[2.46,F1,.34]]:[[1.95,3.66,.09]])]),n,on2?.075:.058)
  // 板の間を縫う赤みの細い灯り。
  const m=a+11.25,v=p(.25,m);b.rod(mat(0xff6a4e,GLOW,.1),up(v,1.95),up(p(.285,m),2.72),.006,.006,5)
 }
 // 白い丸柱と硝子の縦枠。
 for(const a of pillars)b.post(white,p(2.88,a),F1,TOP,.075,.075,18)

 // 光る棒の列。黒い金具から細い線で天井に吊る。
 for(const a of racks){
  for(let i=0;i<7;i++){
   const d=a-7.2+i*2.4,r=i%2?2.79:2.67,lo=.95+.11*((i*2)%3),hi=2.66+.14*((i*2)%4),v=p(r,d),u=d*Math.PI/180,t=[-Math.sin(u),Math.cos(u)],o=[Math.cos(u),Math.sin(u)]
   const at=(s,q)=>[v[0]+t[0]*s+o[0]*q,v[1]+t[1]*s+o[1]*q]
   g.post(mat(0xffffff),v,lo,hi,.036,.036,12)
   // 筒の中の乳白の帯と、片側に寄った水色の線光源。語が読めた二本だけに文字を置く。
   const word=a===22.45&&i===4?'words0':a===22.45&&i===5?'words1':null,mid=(lo+hi)/2
   if(word){b.wall(milk,at(-.024,-.004),at(.02,-.004),lo+.03,hi-.03);b.wall(paper,at(-.024,-.006),at(.02,-.006),mid-.22,mid+.22,uv(word))}
   else b.wall(milk,at(-.024,-.004),at(.02,-.004),lo+.03,hi-.03)
   b.post(cyan,at(.027,-.004),lo+.02,hi-.02,.0065,.0065,6)
   for(const y of [lo-.035,hi])b.post(black,v,y,y+.05,.038,.038,12);b.post(steel,v,hi+.05,TOP,.003,.003,4)
  }
  b.sector(black,c,2.6,2.86,a-9,a+9,TOP-.035);b.arc(black,c,2.6,a-9,a+9,TOP-.035,TOP)
  book(b,a)
 }
 // 白い腰壁と黒い曲面の端末。
 for(const a of desks){
  const d=25
  b.arc(white,c,2.42,a-d,a+d,F1,.84);b.sector(white,c,2.42,2.96,a-d,a+d,.84);b.arc(white,c,2.36,a-d,a+d,.84,.875);b.sector(white,c,2.36,2.96,a-d,a+d,.875);b.sector(white,c,2.36,2.42,a-d,a+d,.84)
  for(const s of [-d,d]){b.wall(white,p(2.36,a+s),p(2.96,a+s),F1,.875)}
  terminal(b,a)
 }
 // 天井の黒い軌条、投光器、白い機器箱。
 b.lathe([black,black,black],c,[[1.68,TOP],[1.68,TOP-.03],[1.72,TOP-.03],[1.72,TOP]],0,360,48)
 for(const a of [-130,-100,-45,0,45,90,135,180]){const v=p(1.7,a),h=p(1.93,a);b.post(black,v,TOP-.12,TOP-.03,.014,.014,8);b.rod(black,up(v,TOP-.14),up(h,TOP-.25),.038,.045,12);b.disc(mat(0xfff0d8,GLOW,.05),up(on(c,1.934,a),TOP-.252),.036,a,-26,null,14)}
 for(const a of [-22,158]){const v=p(1.15,a);b.box(white,...v,TOP-.13,.44,.13,.44,a)}

 // 入口右の「再入場不可」の札と赤い綱。屋外側に立つ。
 b.post(black,sign,.0,.03,.15,.15,18);b.post(black,sign,.03,.98,.016,.016,8)
 {const t=-68,k=[-Math.sin(t*Math.PI/180),Math.cos(t*Math.PI/180)],m=(u,d)=>[sign[0]+k[0]*u+Math.cos(t*Math.PI/180)*d,sign[1]+k[1]*u+Math.sin(t*Math.PI/180)*d];b.wall(paper,m(.18,.01),m(-.18,.01),.98,1.22,uv('noentry'));b.wall(black,m(.19,0),m(-.19,0),.97,1.23)}

 // 硝子。帯の上下は菱形の網点、中間は二枚に分けた絵。
 const from=gate[1],to=gate[0]+360,mid=(from+to)/2,dot=mat(0xffffff,2),n=30
 for(const [y,h] of [[-.03,.9],[2.84,3.73]])g.arc(dot,c,3.03,from,to,y,h,null,n*2)
 g.arc(paper,c,3.03,from,mid,.9,2.84,film(0),n);g.arc(paper,c,3.03,mid,to,.9,2.84,film(1),n)
 const mesh=b.finish('グリーンラボの内装',material,parent),pane=g.finish('グリーンラボの硝子',glass,parent);if(pane)pane.renderOrder=3
 return {mesh,pane}
}

// 開いた本の形の展示台。見開きの頁に立ち上がる絵がある。文は映像から読めないため置かない。
function book(b,a){
 const u=a*Math.PI/180,out=[Math.cos(u),Math.sin(u)],t=[-out[1],out[0]],o=p(2.36,a)
 const at=(s,d,y)=>[o[0]+t[0]*s+out[0]*d,y,o[1]+t[1]*s+out[1]*d]
 b.box(white,o[0]+out[0]*.02,o[1]+out[1]*.02,F1,.46,.78,.26,a+90)
 b.box(white,o[0],o[1],.81,.6,.035,.42,a+90)
 const page=mat(0xf4f1e6),cover=mat(0x2b5f78)
 b.face(cover,[at(-.3,-.21,.852),at(.3,-.21,.852),at(.3,.21,.852),at(-.3,.21,.852)])
 for(const s of [-1,1])for(let i=0;i<4;i++){const f=x=>.87+.05*Math.sin(Math.PI*Math.min(1,.1+x/.29)),x=i*.07,y=x+.07;b.face(page,[at(s*x,-.19,f(x)),at(s*y,-.19,f(y)),at(s*y,.19,f(y)+.012),at(s*x,.19,f(x)+.012)])}
 // 頁から立つ葉と花。
 const green=[mat(0x4d9a62),mat(0x86b34a),mat(0x2f7f79),mat(0xd8628a)]
 for(let i=0;i<9;i++){const s=-.21+i*.053,d=.02+.09*Math.sin(i*2.3),h=.1+.07*Math.abs(Math.sin(i*1.7));b.face(green[i%4],[at(s-.03,d,.915),at(s+.03,d,.915),at(s+.016,d+.01,.915+h*.66),at(s,d+.015,.915+h),at(s-.02,d+.01,.915+h*.6)])}
}

// 黒い硝子の曲面端末。奥が高く、手前へ滑らかに下がる。
function terminal(b,a){
 const w=11.5,rows=[[2.37,.9],[2.45,.955],[2.56,1.02],[2.68,1.075],[2.78,1.09],[2.82,1.03],[2.82,.875]]
 for(let i=1;i<rows.length;i++)for(let j=0;j<6;j++){
  const s=a-w+j*w/3,d=s+w/3,[r,y]=rows[i-1],[q,h]=rows[i]
  b.face(mat(0x0a0c11,SATIN),[up(p(r,s),y),up(p(r,d),y),up(p(q,d),h),up(p(q,s),h)])
 }
 for(const s of [-w,w]){const v=rows.map(([r,y])=>up(p(r,a+s),y));v.push(up(p(2.37,a+s),.875));b.face(black,v)}
 b.arc(black,c,2.37,a-w,a+w,.875,.9)
 // 起動画面の淡い光。中の項目は映像では判別できない。
 const [r,y,q,h]=[2.47,.973,2.62,1.054]
 b.face(mat(0x2b6b86,GLOW),[up(p(r,a-7),y),up(p(r,a+7),y),up(p(q,a+7),h),up(p(q,a-7),h)])
 for(const s of [-4.4,0,4.4])b.face(mat(0x9fd8de,GLOW),[up(p(2.505,a+s-1.4),.9945),up(p(2.505,a+s+1.4),.9945),up(p(2.585,a+s+1.4),1.0375),up(p(2.585,a+s-1.4),1.0375)])
}

export function groundLab(x,z){
 const [r,a]=polar(c,x,z)
 if(r>3.95)return
 const e=wrap(a-gate[0]),wide=gate[1]-gate[0]
 // 入口は北側の硝子がない区間。外側は屋外の床と同じ高さで渡す。
 if(e<wide&&r>2.55){
  if(Math.hypot(x-sign[0],z-sign[1])<.33)return false
  const side=Math.min(e,wide-e)*Math.PI/180*r
  if(side<.24)return r<3.3?false:undefined
  return r<2.99?F1:0
 }
 if(r>3.3)return
 if(r<.72||r>2.3&&!(e<wide&&Math.min(e,wide-e)*Math.PI/180*r>.24))return false
 // 柱へ降りる木の脚は足元で内側へ張り出す。
 for(const t of pillars){const m=p(2.3,t);if(Math.hypot(x-m[0],z-m[1])<.24)return false}
 for(const t of racks)if(Math.abs(wrap(a-t+180)-180)<13&&r>1.94)return false
 for(const t of desks)if(Math.abs(wrap(a-t+180)-180)<30&&r>2.14)return false
 return F1
}
