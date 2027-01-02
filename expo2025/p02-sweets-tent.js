// 天幕・床・照明・裏の柵。shell は離れた所から見える形、blocks は中身を読むまでの置き換え、frame は近くで見える骨組。
import {TENT,DECK,STEP,CAR,ROWS,SIDE,HIGH,DOME,GACHA,FENCE} from './p02-sweets-plan.js'
const {W,D,H,eave,ridge}=TENT,mid=W/2,L=-.36,R=W+.36,F=-.2,K=D+.2
export const roofAt=a=>eave+(ridge-eave)*(1-Math.abs(a-mid)/(mid+.36))
const white=0xf4f3ef,steel=0xeceae4

export function shell(k){
 const {quad,box,mobile}=k,cloth=0xfbfaf6
 // 黒い舗装。両脇は砕石と縁石
 quad([-.85,.016,-1.1],[13.2,.016,-1.1],[13.2,.016,FENCE+1],[-.85,.016,FENCE+1],0x3e3f42,3)
 quad([-2.74,.014,.2],[-.85,.014,.2],[-.85,.014,FENCE+1],[-2.74,.014,FENCE+1],0x9a9b9b,3)
 box(-2.98,-2.74,0,.12,.2,FENCE+1,0x4b4d51,0,'kb')
 quad([13.2,.02,.2],[13.36,.02,.2],[13.36,.02,FENCE+1],[13.2,.02,FENCE+1],0xc9c7c1)
 // 屋根の幕。棟から両側へ、鳩目の列ごとにわずかに膨らむ
 const n=mobile?6:12,step=(K-F)/n
 for(let i=0;i<n;i++){
  const a=F+step*i,b=F+step*(i+1),m=(a+b)/2,puff=.045
  for(const e of [L,R]){
   if(mobile)quad([e,eave,a],[mid,ridge,a],[mid,ridge,b],[e,eave,b],cloth,7)
   else{
    // 軒の上端は側幕と共有し、棟側の膨らみだけを残す。
    const peak=[mid,ridge+puff,m],edge=[e,eave,m]
    quad([e,eave,a],[mid,ridge,a],peak,edge,cloth,7)
    quad(edge,peak,[mid,ridge,b],[e,eave,b],cloth,7)
   }
  }
 }
 for(const d of [F,K]){quad([L,H,d],[mid,H,d],[mid,ridge,d],[L,eave,d],cloth,7);quad([mid,H,d],[R,H,d],[R,eave,d],[mid,ridge,d],cloth,7)}
 for(const a of [L,R])quad([a,H,F],[a,H,K],[a,eave,K],[a,eave,F],cloth,7)
 // 四隅の柱だけで立つ
 for(const a of [0,W])for(const d of [0,D]){box(a-.12,a+.12,.02,H+1,d-.12,d+.12,white);box(a-.21,a+.21,.016,.036,d-.21,d+.21,0xd9d8d2,0,'b')}
 // 前後と左右の大梁
 for(const d of [0,D])box(.12,W-.12,H+.03,H+.17,d-.07,d+.07,steel,0)
 for(const a of [0,W])box(a-.07,a+.07,H+.03,H+.17,.12,D-.12,steel,0)
 for(const a of [mid-2.74,mid+2.74])box(a-.06,a+.06,3.98,4.1,.05,D-.05,steel,0)
 // 裏の縦格子の柵と、その奥の低い小屋
 for(const [l,r] of [[-2.9,5.5],[7.45,13.3]]){
  quad([l,.07,FENCE],[r,.07,FENCE],[r,2,FENCE],[l,2,FENCE],0xa39483,18)
  for(const y of [.3,1.72])box(l,r,y,y+.05,FENCE+.01,FENCE+.05,0x8b7d6f)
  for(let a=l;a<=r+.01;a+=(r-l)/Math.ceil((r-l)/2.1))box(a-.035,a+.035,.02,2.02,FENCE+.01,FENCE+.08,0x8b7d6f)
 }
 for(const a of [5.52,6.48])box(a,a+.94,.05,2.02,FENCE-.02,FENCE+.03,0xaaa49c)
 for(const [l,r,f,b,h,t] of [[1.6,5.4,20.7,23.3,2.72,0xb7b3aa],[8.3,12.3,20.9,23.3,2.75,0xe4e3de]]){box(l,r,.02,h,f,b,t,17,'b');box(l-.07,r+.07,h,h+.09,f-.09,b+.07,0x8f8d88)}
}

// 中身を読む前と、読めなかったときに残る置き換え。通れない範囲と同じ場所に同じ大きさで置く
export function blocks(k){
 const {box,quad,within,ball,post}=k,{yellow:y,bus,south,north,back}=CAR,gold=0xf3c21c
 box(y.a-2.08,y.a,.76,2.85,y.b0,y.b1,gold);box(y.a-2,y.a-.05,.35,2.02,1.02,y.b0-.05,gold)
 box(DECK.a0+.05,DECK.a1,.08,DECK.h,DECK.b0,DECK.b1,0x77797c,1)
 for(const [a,b] of [[DECK.foot,DECK.b0],[DECK.end,DECK.b1]])quad([DECK.a0+.05,.03,a],[DECK.a1,.03,a],[DECK.a1,DECK.h,b],[DECK.a0+.05,DECK.h,b],0x77797c,1)
 box(DECK.a1-.03,DECK.a1+.02,.7,1.48,DECK.foot,DECK.end,0x8b8d90,1,'tb')
 box(bus.a0,bus.a1,.24,2.58,bus.b0,2.4,0xd32c20);box(bus.a0,bus.a1,.3,2.38,2.4,5.15,0x23a48b);box(bus.a0,bus.a1,.3,2.75,5.15,bus.b1,0x7c3180)
 for(const s of Object.values(STEP))box(s[0],s[1],s[4]>.3?.05:s[4]-.03,s[4],s[2],s[3],0xb09a88)
 for(const c of [south,north]){const [f,b]=[Math.min(c.rear,c.nose),Math.max(c.rear,c.nose)],o=c.nose<c.rear?1:0;box(c.a,c.a+1.48,.55,2.45,f+(o?1:0),b-(o?0:1),0x3a1a1c);box(c.a,c.a+1.44,.3,1.75,o?f:b-1,o?f+1:b,0x3a1a1c)}
 box(back.rear,back.nose-1,.55,2.45,back.b,back.b+1.48,0x3a1a1c);box(back.nose-1,back.nose,.3,1.75,back.b,back.b+1.44,0x3a1a1c)
 for(const r of ROWS)box(r.a0,r.a1,.7,.74,r.b0,r.b1,0xf3f3f1)
 within(SIDE.a,SIDE.b,SIDE.turn,()=>box(-.625,.625,.7,.74,-.375,.375,0xf3f3f1))
 for(const [a,b] of HIGH)box(a-.37,a+.37,.97,1.02,b-.37,b+.37,0xd9b98f)
 ball(DOME.a,DOME.h,DOME.b,DOME.r,0xd9e2e4,16,DOME.r,16,DOME.r,-.27)
 post(GACHA.a,GACHA.b,.1,1.28,.66,0xf4d63a,8,.44,6);ball(GACHA.a,1.78,GACHA.b,.57,0xeaf0f0,16,.57,12)
 box(8.55,9.05,.05,1.82,1.35,2.5,0xd32c20)
 box(-.78,.52,.05,1.19,.6,1.05,0xa9abad,1)
 post(1.28,-.13,.02,.29,.45,gold);ball(1.28,1.2,-.13,.42,gold);post(2.08,-.1,.02,.22,.3,gold);ball(2.08,.74,-.1,.3,gold)
}

export function frame(k){
 const {box,tube,quad,within,mobile,post,card,shadow}=k,bay=D/8,q=[mid-2.74,mid+2.74]
 const r=.021,n=mobile?4:6,rod=(p,s,t=r)=>tube(p,s,t,steel,0,n,false)
 // 左右の軒と中間2列のトラス
 for(const [a,b,h] of [[0,H+.17,eave-.1],[W,H+.17,eave-.1],[q[0],4.1,4.66],[q[1],4.1,4.66]]){
  box(a-.045,a+.045,h,h+.08,.1,D-.1,steel,0)
  for(let i=1;i<8;i++)box(a-.04,a+.04,b,h,bay*i-.04,bay*i+.04,steel,0,'tb')
  for(let i=0;i<8;i++){const f=bay*i+.08,m=bay*(i+.5),c=bay*(i+1)-.08;rod([a,b,m-.04],[a,h,f]);rod([a,b,m+.04],[a,h,c]);if(!mobile){rod([a,h,m],[a,b,f+.1],.014);rod([a,h,m],[a,b,c-.1],.014)}}
 }
 // 正面と背面の妻のトラス
 for(const d of [.0,D]){
  for(const s of [-1,1])tube([mid+s*(mid-.1),eave-.12,d],[mid,ridge-.1,d],.045,steel,0,n,false)
  const xs=[1.5,q[0],4.55,mid,7.27,q[1],10.32];let last=[.12,H+.17]
  xs.forEach((a,i)=>{box(a-.03,a+.03,H+.17,roofAt(a)-.12,d-.03,d+.03,steel,0,'tb');rod([i%2?a:last[0],H+.17,d],[i%2?last[0]:a,roofAt(i%2?last[0]:a)-.13,d]);last=[a,H+.17]});rod([W-.12,H+.17,d],[10.32,roofAt(10.32)-.13,d])
 }
 // 屋根の勾配に沿う突っ張りと、対角の細い控え
 for(let i=1;i<8;i++){
  const b=bay*i
  for(const s of [-1,1]){rod([mid+s*2.74,4.03,b],[mid+s*(mid-.05),3.56,b],.03);rod([mid+s*2.74,4.08,b],[mid,4.78,b],.03)}
 }
 for(const [i,j] of [[0,2],[2,0],[3,5],[5,3],[6,8],[8,6]])for(const s of [-1,1])rod([mid+s*2.74,4.05,bay*i+.06],[mid+s*(mid-.05),3.6,bay*j-.06],.008)
 // 幕を梁へ結ぶ黒い紐の列
 for(let i=0;i<12;i++){
  const b=.95+1.36*i
  for(const s of [-1,1]){
   const a=mid+s*.12,e=mid+s*(mid+.1)
   quad([a,roofAt(a)-.055,b-.009],[e,roofAt(e)-.055,b-.009],[e,roofAt(e)-.04,b+.009],[a,roofAt(a)-.04,b+.009],0x26272b)
   const count=mobile?11:23
   for(let j=0;j<count;j++){const x=a+(e-a)*(j+.5)/count,y=roofAt(x)-.05;quad([x-.013,y-.085,b],[x+.013,y-.085,b],[x+.013,y,b],[x-.013,y,b],0x1d1e22);if(!mobile)quad([x,y-.085,b-.03],[x,y-.085,b+.02],[x,y,b+.02],[x,y,b-.03],0x1d1e22)}
  }
 }
 // 投光器。昼も点いている
 for(const a of [4.61,7.05])for(const b of [1.6,4.6,7.6,11,14.2]){
  box(a-.2,a+.2,4.33,4.41,b-.15,b+.15,0xd5d6d4,1,'b');quad([a-.18,4.328,b-.13],[a+.18,4.328,b-.13],[a+.18,4.328,b+.13],[a-.18,4.328,b+.13],0xfffdf6,19)
  if(!mobile)for(const x of [-.17,.17])tube([a+x,4.41,b],[a+x*.5,roofAt(a)-.09,b],.007,0xb9bab8,1,4,false)
 }
 // 雨どい。正面の両柱の外側に灰色の管
 for(const [a,s] of [[-.32,-1],[W+.32,1]]){tube([a,.05,-.12],[a,4.2,-.12],.055,0x73777d,8,mobile?6:10);box(a-.13,a+.13,.02,.1,-.25,.01,0x3c3e42);for(const y of [.95,2.05,3.1])box(Math.min(a,a-s*.2),Math.max(a,a-s*.2),y,y+.05,-.16,-.1,0xd8d9d7)}
 // 左の機器箱と消火器
 box(-.92,-.42,.12,1.18,.42,.8,0x9a9c9d,8);box(-1.15,-.5,.1,1.55,1.5,2.1,0xb4b4b0,8);box(-1.3,-.62,.08,1.2,2.6,3.2,0xa6a7a5,8)
 box(-.4,-.16,.03,.58,.03,.27,0xd31f1e,8);card(-.28,.62,.05,.24,.17,'extinguisher')
 // 両脇の「進入禁止」
 for(const [a,b] of [[-1.55,.45],[12.72,.45]]){card(a,.1,b,.42,.84,'noEntry',2,.06);box(a-.21,a+.21,.03,.94,b+.065,b+.085,0x1c1d20);for(const s of [-.18,.18])tube([a+s,.03,b+.32],[a+s,.92,b+.08],.012,0x1c1d20,0,4)}
 // 竹側の通路を閉じるベルト
 const line=[[12.2,6.35],[13.25,6.35],[12.2,8.9]]
 for(const [a,b] of line){post(a,b,.02,.04,.17,0x1b1c1e,0,.16);post(a,b,.04,.95,.03,0x1b1c1e,0);post(a,b,.86,.97,.037,0xb81f22,8);shadow(a,b,.3,.3)}
 for(const [p,s] of [[0,1],[0,2]]){const a=line[p],b=line[s];quad([a[0],.88,a[1]],[b[0],.88,b[1]],[b[0],.93,b[1]],[a[0],.93,a[1]],0xb81f22)}
 for(const a of [0,W])for(const d of [0,D])shadow(a,d,.42,.42)
}
