// C13 スペイン館の寸法と床。設計者公開の1/2/3階平面・縦断面を測った局所座標。
// u=正面から見て右、v=外階段側が正、y=世界の高さ。通り番号n → v=2(n-1)-52。
export const A=-.9848864,B=-.1732015,X0=-42.77061,Z0=-237.97895
export const toLocal=(x,z)=>{const p=x-X0,q=z-Z0;return [A*p-B*q,B*p+A*q]}
export const toWorld=(u,y,v)=>[X0+A*u+B*v,y,Z0-B*u+A*v]
// 図面の階高6.58mを、既存の外階段の上端7.397mへ比例させる。
export const TOP=7.397,MID=TOP*.75,LOW=TOP*.5,HALF=TOP*.25,BASE=.014
export const line=(v,p)=>{
 if(v<=p[0][0])return p[0][1]
 for(let i=1;i<p.length;i++)if(v<=p[i][0]){const [a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*(v-a)/(b-a)}
 return p[p.length-1][1]
}
const steps=(levels,cuts)=>cuts.map((v,i)=>[v,levels[i]])
const third=(a,b)=>{const d=(b-a)/3;return [a,a+d,a+d,a+2*d,a+2*d,b]}
export const cutsA=[-44.06,-35.88,-34.37,-25.88,-24.37,-15.9]
export const cutsB=[-44.06,-35.72,-34.22,-25.7,-24.27,-15.9]
export const cutsD=[-44.35,-36.23,-34.73,-26.56,-25.06,-16.94]
// 1本目: 太陽の広場から奥へ下る。2本目: 奥から手前へ下る。3・4本目: 橙色の折返し。
export const rampA=steps(third(MID,TOP),cutsA)
export const rampB=steps([MID,...third(MID,LOW).slice(1)],cutsB)
export const rampC=steps(third(HALF,LOW),cutsA)
export const rampD=steps([HALF,...third(HALF,BASE).slice(1)],cutsD)
export const wallR=[[-46.8,7.65],[-13.2,10.2]],wallL=[[-46.8,-7.94],[-39.2,-7.87],[-25.6,-8.93],[-13.2,-9.89]]
export const faceR=[[-46.7,6.66],[-42.3,7.28],[-13.2,9.65]]
export const shelfR=[[-46.7,5.55],[-34.37,7.37],[-13.2,9.05]]
export const faceTV=[[-46.8,5.6],[-38,6.99],[-14.9,8.87],[-13.2,9.01]]
export const globe=[2.24,-25.1,1.02]
export const plinth=[[.86,-34.37],[1.66,-34.37],[3.67,-25.88],[3.67,-24.37],[.91,-20.7],[.86,-20.7]]
// 発光面の右端の案内台。中心と半径。位置は設計者写真11からの推定で誤差0.5m。
export const info=[9.4,-4.4,.9]
// 地上階: 既存外殻の隅と図面の斜め壁を合わせた、下段の通り抜けと売場。
export const passage=[[5.3,18.3],[8.5,16.2],[-1.9,.3],[-6.6,-.2]]
export const counter=[-3.5,-6.85,1.55]
export const islands=[[[5.15,-6.75],[1.75,-4.45]],[[1.45,-4.25],[-1.75,-2.1]]]
export function inside(u,v,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function fromLine(u,v,[a,b]){
 const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y)))
 return Math.hypot(u-a[0]-x*t,v-a[1]-y*t)
}
// 売場は壁面棚・自動扉口・右の植栽側開口・左の通路側と、通り抜けの両壁の内側。
const shopArea=[[-11.3,-9.15],[4.95,-9.05],[4.95,-9.9],[8.45,-9.9],[8.45,-9.25],[12.1,-9.25],[12.1,-8.45],[10.55,-8.2],[-1.95,-.05],[8.0,16.05],[9.0,17.2],[6.1,19.1],[5.55,17.75],[-6.2,-.4],[-6.95,.0],[-11.3,2.9]]
// 今回は外から見える範囲に留めるレストランと講堂。通り抜けの両壁の向こうへは入れない。
const closed=[[[10.95,-8.05],[11.6,-8.35],[13.2,16.1],[9.8,18.25],[8.5,16.2],[-1.9,.3]],[[-6.6,-.2],[5.3,18.3],[7.4,21.8],[-13.9,21.8],[-13.2,16],[-12.4,6],[-5.4,1.75]]]
const near=(a,b)=>Math.abs(a-b)<.62
// 各床。該当する階だけを足元の高さで選ぶ。障害物は false。
function upper(u,v){
 if(v>=14.9||v<-9.95)return
 const wide=v>13.4?[-4.9,3.58]:v>6.9?[-7.1,6.75]:[-10.7,10.35]
 if(u<wide[0]||u>wide[1])return false
 if(v<-7.55&&v>-8.75&&Math.abs(u+.1)<8.62)return false
 if(v<-9.62&&!(u>2.5&&u<4.18))return false
 if(v>-7.55&&v<-4.35&&u>-4.9&&u<3.9)return false
 if(v>-4.35&&v<1.35&&u>-4.45&&u<3.55)return false
 if(Math.hypot(u-info[0],v-info[1])<info[2]+.24)return false
 for(const s of [-6.3,5.35])if(Math.hypot(u-s,v+5.9)<.62)return false
 return TOP
}
function entry(u,v){return v<=-9.6&&v>=-13.45&&u>2.55&&u<4.13?TOP:undefined}
function first(u,v){
 if(v>-13.38||v<-46.55)return
 if(v>-44.06){
  if(u<1.42||u>line(v,shelfR)-.3)return false
  if(v>-16.45&&v<-15.62&&u<6.1)return false
  const p=globe,near=Math.min(...plinth.map((a,i)=>fromLine(u,v,[a,plinth[(i+1)%plinth.length]])))
  if(inside(u,v,plinth)||near<.27)return false
  return line(v,rampA)
 }
 return
}
function turn(u,v){
 if(v>-44.06||v<-46.5)return
 if(u>5.2||u<-7.1||(u>2.55&&v<-45.7))return false
 // 本棚形の柱列の端を回る。
 return u>-.35&&u<1.3&&v>-44.4?false:MID
}
function second(u,v){
 if(v>-15.62||v<-44.06)return
 if(u>-.4||u<line(v,wallL)+.42)return false
 if(v<-33.2&&v>-40.4&&u>-2.05)return false
 if(u<-3.8&&v<-24.35&&v>-26.05)return false
 if(u>-4.25&&v>-32.75&&v<-31.95)return false
 if(v>-24.2&&v<-16.8&&u<line(v,wallL)+1.05)return false
 if(v<-39.4&&v>-41.6&&u<-6.65)return false
 if(v>-16.45&&u>-6.25)return false
 return line(v,rampB)
}
function lobby(u,v){return v>-15.62&&v<-13.42&&u>-9.35&&u<2.72?LOW:undefined}
function third_(u,v){return v<=-15.6&&v>=-44.2&&u>1.42&&u<2.72?line(v,rampC):undefined}
function back(u,v){return v<=-44.0&&v>=-46.45&&u>1.42&&u<line(v,faceTV)-.35?HALF:undefined}
function hall(u,v){
 if(v>-13.38||v<-44.1)return
 return u>3.72&&u<line(v,faceTV)-.62?line(v,rampD):undefined
}
function out(u,v){return v<=-9.6&&v>=-13.5&&u>5.4&&u<7.98?BASE:undefined}
function shop(u,v){
 if(!inside(u,v,shopArea))return
 const c=counter,r=Math.hypot(u-c[0],v-c[1])
 if(r<c[2]+.3)return false
 for(const s of islands)if(fromLine(u,v,s)<.62)return false
 if(fromLine(u,v,[[.75,-7.5],[-.95,-5.85]])<.58)return false
 return BASE
}
export function level(x,z,eye){
 if(x>-24||x<-70||z>-182||z<-292)return
 const [u,v]=toLocal(x,z)
 if(v<-53.4||v>21.9||Math.abs(u)>14)return
 const foot=eye-1.67
 let found
 for(const f of [upper,entry,first,turn,second,lobby,third_,back,hall,out,shop]){
  const y=f(u,v)
  if(!Number.isFinite(y)||!near(y,foot))continue
  if(found===undefined||Math.abs(y-foot)<Math.abs(found-foot))found=y
 }
 if(found!==undefined)return found
 if(foot<2.3&&closed.some(p=>inside(u,v,p)))return false
 const wall=v<-4?11.7+(v+4)*.081:12.5
 // 上階では広場と外殻の内側、地上では来場者域の壁・什器を塞ぐ。階段下の外部は既存判定へ渡す。
 if(foot>2.3)return v<14.9&&Math.abs(u)<wall?false:undefined
 if(v<-9.9)return u>-8.4+(v+9.9)*-.074&&u<wall?false:undefined
 return inside(u,v,shopArea)||(v<6&&u>-6.6&&u<11&&v>-9.9)?false:undefined
}
