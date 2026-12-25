// P37 マルタ館の館内座標。u は正面に向かって右、v は正面側、y は世界の高さ（m）。
// 門の開口2.0m・奥行2.1mは既存モデルの実寸。什器と間仕切りは会期映像4コマの同時校正で求めた。
// 根拠と誤差は第167回 マルタ館/調査/返却 の照合表に記録。
const C=.958,S=.2867,K=C*C+S*S,X=38.89,Z=171.96
export const local=(x,z)=>[C*(x-X)+S*(z-Z),-S*(x-X)+C*(z-Z)]
export const world=(u,v)=>[X+(C*u-S*v)/K,Z+(S*u+C*v)/K]
// 館内から世界への行列。u・v は僅かに非単位なので、既存の面と同じ式の逆を使う。
export const matrix=[C/K,0,-S/K,X,0,1,0,0,S/K,0,C/K,Z,0,0,0,1]
export const F=.07,DECK=.06
export const plan={
 door:[-2.515,-.763],doorTop:3.138,front:-.95,
 left:-4.09,pass:-3.91,right:5.87,art:5.6,artEnd:-5.6,
 wall:[-1.35,3.45,-5.3,-5.15],
 panel:[-2.33,-1.15,-3.1,-2.92],
 c:[.98,-11.385],led:2.62,shell:3.0,
 rear:[.845,4.755,4.75],
 exit:[-3.188,-.987],
 deck:[6.06,11.0,-15.6,-.3]
}
// 床に立つ物。矩形は [u1,u2,v1,v2]、円は [u,v,r]。余裕は身体の半幅ではなく接触防止の最小値。
export const boxes=[
 [-2.36,-1.06,-3.1,-2.42],       // 自立パネルとスタンプ台
 [-.18,1.87,-5.15,-4.31],        // 甲冑のケース
 [2.3,3.22,-5.15,-4.72],         // 書籍台
 [-3.91,-3.45,-7.68,-6.12],      // 工芸の陳列棚
 [2.1,2.64,-5.88,-5.3],          // キップスの台
 [.42,1.28,-6.0,-5.3],           // マジュマの石の台
 [-.76,-.22,-5.88,-5.3],         // 座像の台
]
export const cushions=[[-.62,-9.62,.36],[.98,-9.4,.35],[2.54,-9.6,.36],[-1.02,-10.95,.4],[.3,-11.06,.42],[1.68,-11.02,.41],[2.98,-10.92,.4]]
export const discs=[[2.7,-8.52,.3],[5.24,-5.3,.2],...cushions]
export const tables=[]
for(const v of [-4.75,-7.0,-9.25,-11.5,-13.6])for(const u of [7.0,8.02,10.0,10.72])tables.push([u,v])
const M=.17
const inside=(b,u,v,m=M)=>u>b[0]-m&&u<b[1]+m&&v>b[2]-m&&v<b[3]+m
// 映像室の後ろを回る壁。左右の通路と同じ幅から連続する半楕円。
export function rearWall(u,v,m=0){
 const [c,a,b]=plan.rear,w=v-plan.c[1]
 return w>=0?true:((u-c)/(a-m))**2+(w/(b-m))**2<1
}
export function walk(u,v){
 const p=plan
 // 門の内側。左右の扉は外へ90度開く。
 const way=u>p.door[0]+.2&&u<p.door[1]-.2
 if(v>=-.98||way&&v>=p.front-M){
  if(v>1.25)return
  if(u<-2.9||u>-.38)return v<-.2?false:undefined
  return way?F:false
 }
 if(u>p.right-M){
  // 右側面の戸。外は同じ高さのデッキへ続く。
  return v>p.exit[0]+.19&&v<p.exit[1]-.19?F:false
 }
 const l=v>-5.3?p.left:p.pass
 if(u<l+M||u>(v>p.artEnd?p.right:p.art)-M||v>p.front-M)return false
 if(v<p.c[1]&&!rearWall(u,v,M))return false
 if(inside(p.wall,u,v))return false
 for(const b of boxes)if(inside(b,u,v,.13))return false
 for(const [x,z,r]of discs)if((u-x)**2+(v-z)**2<(r+.11)**2)return false
 const x=u-p.c[0],z=v-p.c[1],r=Math.hypot(x,z)
 if(z>-M&&r>p.led-.13&&r<p.shell+M)return false
 return F
}
export function terrace(u,v){
 const d=plan.deck
 if(u<6.02||u>d[1]+.1||v<d[2]||v>1.1)return
 if(u<6.2)return v>plan.exit[0]+.19&&v<plan.exit[1]-.19?DECK:false
 // 開いた戸板は壁から1mほど張り出す。
 for(const h of [plan.exit[0],plan.exit[1]])if(u<7.2&&Math.abs(v-h)<.13)return false
 if(v>d[3])return u<7.1&&v>.25?undefined:0
 if(v<-14.0&&u>7.1)return false
 for(const [x,z]of tables)if(Math.abs(u-x)<.42&&Math.abs(v-z)<.86)return false
 for(const v0 of [-6.1,-9.6,-13.0])for(const u0 of [6.42,11.25])if(Math.hypot(u-u0,v-v0)<.24)return false
 if(Math.hypot(u-9.75,v+.72)<.42)return false
 return DECK
}
export function level(x,z,eye){
 if(x<24||x>58||z<147||z>181)return
 const e=eye-1.67
 // 上空・屋上の視点には関与しない。段差の可否は共通の歩行処理が判断する。
 if(!(e>-.6&&e<1.1))return
 const [u,v]=local(x,z)
 if(v>1.25||v<-21.02)return
 if(u>=6.02)return terrace(u,v)
 if(u<=-9.42)return
 if(v>-.98)return walk(u,v)
 return walk(u,v)
}
// 壁と床の色。網目の影の面も同じ色を使う。
export const tone={wall:0xeadcbd,floor:0xc3a184,ceiling:0xefe9da,trim:0x7d5c45}
