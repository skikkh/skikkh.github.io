// 風の広場 G棟（近景26、担当161）の寸法、家具の配置、歩ける範囲。立体と通行は必ずこの表の同じ数値から作る。
// a は正面の間口方向（外から見て左→右）、q は敷居から店内へ正、y は世界の高さ。単位m。
// 建具は協会の参加者用図（G棟、2024年）の立面を会期中の外観写真2枚へ当てて確かめた（ずれ平均約2画素）。
const OX=-635.80113,OZ=-491.29301,AX=.83284521,AZ=.55350597
export const POSE=[OX,OZ,AX,AZ]
export const FLOOR=.03
export const toWorld=(a,q)=>[OX+AX*a+AZ*q,OZ+AZ*a-AX*q]
export const toLocal=(x,z)=>{x-=OX;z-=OZ;return [AX*x+AZ*z,AZ*x-AX*z]}
// 正面の縦枠、竪樋、がらり（換気口）。戸は a0〜a1 の2.1m、葉は隣の窓の内側へ引き込む。
export const LEFT=-17.76,RIGHT=20.78,HEAD=2.30,TOP=2.99
export const MULLIONS=[-17.284,-16.325,-15.232,-13.135,-12.073,-11.140,-10.192,-9.217,-8.236,-7.141,-5.027,-3.984,-2.999,-2.014,-.930,1.172,2.238,3.223,4.205,5.216,6.231,7.247,8.254,9.270,10.275,11.293,12.297,13.279,14.377,16.491,17.534,18.552,19.558,20.485]
export const PIPES=[-16.325,-12.07,-10.19,-8.236,-3.984,-2.014,2.238,4.205,7.247,9.27,12.297,13.279,17.534]
export const LOUVRES=[[-10.192,-9.217],[-9.217,-8.236],[10.275,11.293],[11.293,12.297],[12.297,13.279]]
// open が無い戸1は、使い道を示す資料がなく閉じたまま残す。
export const DOORS=[
 {id:'戸1',a0:-15.232,a1:-13.135},
 {id:'勝牛・入口',a0:-7.141,a1:-5.027,open:'katsu'},
 {id:'勝牛・右の戸',a0:-.930,a1:1.172,open:'katsu'},
 {id:'エスニック・正面',a0:14.377,a1:16.491,open:'ethnic'}]
export const END={mullions:[1.105,2.118,3.130,4.173,6.289,7.382,8.372,9.378,10.393,11.405,12.417,13.435,14.440,15.459,16.38],door:[4.173,6.289],louvre:13.435,last:16.38}
// 引き込んだ葉の縁が残る分。
export const LEAF=.15
// 店の境と奥。K は牛カツ京都勝牛、E はエスニックフュージョンレストラン。
export const PARTY=[4.05,4.25]
export const K={left:-10.07,right:4.05,back:23.4,top:3.0,wing:{left:-17.2,front:13.15},counter:{a0:-8.6,a1:-7.95,q0:1.15,q1:6.45},mural:[6.3,13.1]}
export const E={left:4.25,right:20.62,back:24.3,wall:2.85,
 kitchen:{right:10.65,front:12.0},                                   // 厨房の角。写真2枚の交会で決めた。
 front:{open:[5.55,9.95],panel:[6.1,9.3]},                           // 正面の注文台（ケバブ）
 side:{open:[[12.55,16.38],[16.62,20.0]],panel:[12.95,16.05],next:[16.62,19.72]}, // 右側面の注文台（ビリヤニとカレー、サムライカレー）
 counter:{top:1.15,thick:.11,out:.30}}
// 柱（0.4m角）。
export const COLUMNS=[[-2.99,.25],[-2.99,8.35],[-2.99,16.45],[-10.19,16.45]]
export const E_COLUMNS=[[12.31,.25],[20.41,8.35],[20.41,16.45],[12.31,16.45]]
// 椅子の向き 0:+a 1:-a 2:+q 3:-q
const side=(q,dir)=>dir>0?{chair:q-.62,face:2,bench:[q+.42,q+.97]}:{chair:q+.62,face:3,bench:[q-.97,q-.42]}
export const katsu={tables:[],chairs:[],benches:[],fences:[],posts:[]}
{
 const {tables:t,chairs:c,benches:b,fences:f,posts:p}=katsu
 // 卓は通路側に椅子2脚、奥に長椅子（勝客02・03・05・07、勝設03）。n は席のまとまりの名前。
 const bay=(n,q,dir,list,w,b0,b1)=>{const s=side(q,dir)
  for(const a of list){t.push([a,q,w,.75,n]);for(const e of [-1,1])c.push([a+e*w*.245,s.chair,s.face,n])}
  b.push([b0,b1,...s.bench,dir>0?'Q':'q',n])}
 const wall=(n,a,dir,list,w)=>{for(const q of list){t.push([a,q,.75,w,n]);for(const e of [-1,1])c.push([a+dir*.62,q+e*w*.245,dir>0?1:0,n])}}
 // 祭り絵の壁に沿う列と、傘の壁に沿う列。
 wall('祭り絵の列',-8.98,1,[7.6,9.1,10.6,12.1],1.15);b.push([-10.0,-9.45,6.9,12.8,'a','祭り絵の列'])
 const long=[3,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5]
 wall('傘の列',3.02,-1,long,1.15);for(let i=0;i<7;i++)b.push([3.48,4.03,2.33+3*i,5.17+3*i,'A','傘の列'])
 for(let i=0;i<8;i++)p.push([2.72,4.03,2.25+3*i])
 // 中央の二つの島と、その間の通路（a -4.25〜-3.35）。q12 の横桟、a.17 の縦桟、a-4.3 の仕切りは勝設03から逆算した。
 const east=[-3.24,.12],west=[-6.7,-4.35],wide=[-8.5,-4.35]
 // 手前の列は椅子の足がq5.0に並ぶ（勝客06）。
 for(const [q,d,x,w=1.24] of [[5.62,1,[-2.4,-.85]],[7.68,-1,[-2.0,-.55],1.1],[10.97,1,[-2.4,-.85]],[13.92,1,[-2.35,-1.09]],[15.98,-1,[-2.0,-.55],1.1],[18.82,1,[-2.4,-.85]],[20.88,-1,[-2.4,-.85]]])bay('中央右の島',q,d,x,w,...east)
 for(const [q,d] of [[6.02,1],[8.08,-1],[10.97,1],[13.03,-1]])bay('中央左の島',q,d,[-6.2,-4.86],.98,...west)
 // 牛の後ろの席。横桟3本と縦の仕切りは勝客08の撮影位置を逆算した値、縦の仕切りがq4.4〜5.1で切れないことは勝客06。
 t.push([-5.04,3.36,1.24,.66,'牛の後ろの席']);for(const e of [-1,1])c.push([-5.04+e*.30,3.88,3,'牛の後ろの席']);b.push([-5.8,-4.35,2.56,3.02,'q','牛の後ろの席'])
 for(const [q,d] of [[15.82,1],[17.88,-1],[20.67,1]])bay('中央左の島・奥',q,d,[-7.86,-6.42,-4.98],1.1,...wide)
 bay('窓際の島',1.92,-1,[-3.55,-2.2],1.2,-4.25,-1.5)
 bay('左奥の部屋',14.33,-1,[-16.2,-14.8,-13.4],1.24,-16.95,-12.7)
 for(const [q,d] of [[17.27,1],[19.33,-1]])bay('左奥の部屋',q,d,[-16.2,-14.8,-13.4,-12.0],1.24,-17.1,-11.36)
 bay('左奥の部屋',22.41,1,[-16.2,-14.8,-13.4,-12.0],1.24,-17.1,-11.3)
 // [a0,q0,a1,q1] の低い木の仕切り。
 for(const [q0,q1] of [[4.75,8.55],[10.1,12.0],[12.97,16.85],[17.95,21.75]])for(const a of [-3.3,.17])f.push([a,q0,a,q1])
 for(const q of [6.65,12.0,14.95,19.85])f.push([-3.3,q,.17,q])
 f.push([-4.3,.9,-4.3,8.95],[-4.3,10.1,-4.3,13.9],[-6.75,10.1,-6.75,13.9],[-5.9,2.5,-4.3,2.5],[-6.15,4.62,-4.3,4.62])
 for(const q of [7.05,12.0])f.push([-6.75,q,-4.3,q])
 for(const [q0,q1] of [[14.95,18.75],[19.8,21.7]])for(const a of [-8.55,-4.3])f.push([a,q0,a,q1])
 for(const q of [16.85,21.7])f.push([-8.55,q,-4.3,q])
 f.push([-1.45,.6,-1.45,3.5],[-11.3,16.4,-11.3,20.2],[-17.15,18.3,-11.3,18.3],[-12.65,13.4,-12.65,14.6])
}
// 入口の黒い牛（頭は注文台の側）。背の高さ1.13m、鼻先から布までの長さは勝客08から。
export const COW={a:-5.66,q:2.03,box:[-6.92,-4.56,1.72,2.34]}
export const PLANT=[-11.95,13.8,.26]
export const ethnic={tables:[],chairs:[]}
{
 const {tables:t,chairs:c}=ethnic
 // 正面側は卓の長手が奥行き方向、椅子は左右に2脚ずつ（風印別01、別08右奥）。
 const cols=[[5.62,'yk'],[7.66,'gg'],[9.7,'gg'],[11.78,'gg'],[13.86,'']]
 for(let [a,tone] of cols)for(const q of a>13?[4.0,5.6]:[1.35,3.05,4.75,6.45,8.15]){
  if(a>13)tone=q<5?'gg':'ww'
  t.push([a,q,.7,1.2,'正面側の卓']);for(const s of [-1,1])for(const e of [-1,1])c.push([a+s*.53,q+e*.3,s>0?1:0,'正面側の卓',tone[s>0?1:0]])}
 // 右の奥は卓の長手が間口方向（風印別08の撮影位置から逆算、列の間隔1.45m）。
 for(const [a,w,qs,n] of [[16.34,.94,[8.85,10.3,11.75,13.2,14.65,16.1],'右奥・左列'],[17.78,.94,[9.15,10.6,12.05,13.5,14.95],'右奥・中列'],[19.95,.66,[9.65,11.1,12.55,14.0,15.45],'右奥・窓列']])
  for(const q of qs){t.push([a,q,w,.58,n]);for(const s of [-1,1])for(const e of n==='右奥・窓列'?[0]:[-1,1])c.push([a+e*.245,q+s*.46,s>0?3:2,n,n==='右奥・左列'?(s<0&&q>15?'y':'g'):n==='右奥・中列'?'k':(s>0?'w':'y')])}
 // 卓の無い椅子（風印別01・別08の戸の右）。
 for(const [a,q,k] of [[17.1,2.55,'g'],[17.1,3.1,'g'],[17.95,2.55,'y'],[17.95,3.1,'y'],[18.6,2.55,'w'],[18.6,3.1,'y']])c.push([a,q,1,'戸の右の椅子',k])
}
export const STANDS={curry:[16.95,1.75,.34,.30],grey:[13.62,.95,.30,.26],umbrella:[18.15,.62,.52,.2],showcase:[20.22,3.2,.30,.62],board:[20.2,1.7,.38,.14]}
// 通れない所 [a0,a1,q0,q1,余白]。
const GAP=.2,SEAT=.15
const table=r=>[r[0]-r[2]/2,r[0]+r[2]/2,r[1]-r[3]/2,r[1]+r[3]/2,GAP-.04],chair=([a,q])=>[a-.235,a+.235,q-.235,q+.235,SEAT],stand=([a,q,w,d])=>[a-w,a+w,q-d,q+d,GAP-.04]
const column=([a,q])=>[a-.2,a+.2,q-.2,q+.2,GAP]
export const KEEP={
 katsu:[[-10.3,K.counter.a1+.02,-.2,6.62,GAP],[...COW.box,GAP],[PLANT[0]-.40,PLANT[0]+.50,PLANT[1]-.3,PLANT[1]+.36,GAP],[3.3,4.1,.3,1.15,GAP],
  [-3.1,-2.6,7.2,8.2,0],[-3.1,-2.6,15.5,16.3,0], // 柱と卓に囲まれた、どこからも入れない隙間
  ...COLUMNS.map(column),...katsu.tables.map(table),...katsu.chairs.map(r=>{const b=chair(r),f=r[2];b[f===0?0:f===1?1:f===2?2:3]+=f===0||f===2?-.05:.05;return b}),...katsu.benches.map(r=>[r[0],r[1],r[2],r[3],GAP]),
  ...katsu.posts.map(([a,b,q])=>[a,b,q-.05,q+.05,GAP]),...katsu.fences.map(([a,q,b,r])=>[Math.min(a,b)-.05,Math.max(a,b)+.05,Math.min(q,r)-.05,Math.max(q,r)+.05,GAP])],
 ethnic:[[4,E.kitchen.right+E.counter.out,E.kitchen.front-E.counter.out,25,GAP],
  [20.25,20.62,9.2,16.3,0], // 窓際の卓の裏
  ...E_COLUMNS.map(column),...ethnic.tables.map(table),...ethnic.chairs.map(chair),...Object.values(STANDS).map(stand)]
}
// 毎歩呼ばれるので、障害物は2m角の升目へ振り分けて近くの物だけを調べる。
const cell=2,bins={}
for(const id in KEEP){const m=bins[id]=new Map()
 for(const r of KEEP[id]){const g=r[4];for(let i=Math.floor((r[0]-g)/cell);i<=Math.floor((r[1]+g)/cell);i++)for(let j=Math.floor((r[2]-g)/cell);j<=Math.floor((r[3]+g)/cell);j++){const k=i*4096+j;if(!m.has(k))m.set(k,[]);m.get(k).push(r)}}
}
export function taken(id,a,q){
 for(const r of bins[id].get(Math.floor(a/cell)*4096+Math.floor(q/cell))||[])if(a>r[0]-r[4]&&a<r[1]+r[4]&&q>r[2]-r[4]&&q<r[3]+r[4])return true
 return false
}
export const shopAt=a=>a<(PARTY[0]+PARTY[1])/2?'katsu':'ethnic'
function room(id,a,q){
 if(id==='katsu')return q>.12&&q<K.back-GAP&&a<K.right-GAP&&(a>K.left+GAP||q>K.wing.front+GAP&&a>K.wing.left+GAP)&&!(q<K.wing.front+GAP&&a<K.left+GAP)
 return q>.12&&q<E.back-GAP&&a>E.left+GAP&&a<E.right-GAP
}
const ramp=t=>FLOOR*Math.max(0,Math.min(1,t))
// 数値は床の世界Y、false は壁・硝子・家具・厨房、undefined はこの棟が決めない範囲。
export function floor(x,z,eye=1.7){
 if(x<-654||x>-600||z<-526||z>-476||!(eye<4.2)||eye<0)return undefined
 const [a,q]=toLocal(x,z)
 if(a<LEFT-.3||a>RIGHT+1.35||q<-1.15||q>25.1)return undefined
 // 正面の戸口。葉の間だけを敷居の前後で通す。
 if(q<.36){
  for(const d of DOORS)if(d.open&&a>d.a0+LEAF+GAP&&a<d.a1-LEAF-GAP)return q<0?ramp((q+1.15)/.95):taken(d.open,a,q)?false:FLOOR
  return q<-.3||a>RIGHT+.3?undefined:false
 }
 // 右の側面の戸口。
 if(a>E.right-GAP){
  if(q>END.door[0]+LEAF+GAP&&q<END.door[1]-LEAF-GAP)return a>RIGHT?ramp((RIGHT+1.35-a)/1.15):FLOOR
  return a>RIGHT+.3?undefined:false
 }
 const id=shopAt(a)
 return room(id,a,q)&&!taken(id,a,q)?FLOOR:false
}
