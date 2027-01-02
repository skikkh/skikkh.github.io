// 静けさの森の北の屋外アートと石垣の周り。石の上に生える株を除き、板の前の株は写真と同じく板の下端までの丈にする。
import {walls,west,edgeAt,rows as lines} from './ext-d-plant-lines.js'
// 前の線からの奥行き。道の側は負
export function behind(x,z){
 let best=9,side=9
 for(const {line:w} of walls)for(let i=1;i<w.length;i++){
  const [a,b]=w[i-1],[c,d]=w[i],u=c-a,v=d-b,l=u*u+v*v,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/l)),q=Math.hypot(x-a-u*t,z-b-v*t)
  if(q<best){best=q;let n=[-v,u];if(n[1]<0)n=[v,-u];side=(Math.sign((x-a-u*t)*n[0]+(z-b-v*t)*n[1])||1)*q}
 }
 return side
}
// 板の列 [東の端の柱, 向き, 長さ]。前へ1.1m、後ろへ.3mまで
const rows=lines.map(([x,z,a])=>[x,z,Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180),3.3])
const limit=(x,z)=>{for(const [a,b,c,e,l] of rows){const s=(x-a)*c+(z-b)*e,q=-(x-a)*e+(z-b)*c;if(s>-.5&&s<l&&q>-.3&&q<1.1)return q<.5?.66:.80}return 9}
export function plantGarden(cells){
 for(const t of cells.values()){
  if(t.shadowOnly||!(t.x+8>=4&&t.x<=37&&t.z+8>= -158&&t.z<=-147||t.x+8>=-44&&t.x<=-31&&t.z+8>= -125&&t.z<=-115))continue
  const old=t.bankLimit
  // venue-grass.js が後から足す草にも、同じ除外を使う（t.wallLimit）
  t.wallLimit=all=>{
   const out=[]
   for(let i=0;i<all.length;i+=9){
    const x=all[i],z=all[i+2],b=behind(x,z);if(b>-.62&&b<.78)continue
    // 北西の道の敷石と縁の小石の上
    const e=edgeAt(west,x);if(e!==null&&z<e+.2&&z>e-1.6)continue
    const h=Math.min(all[i+4],b>0&&b<2?.42:9,limit(x,z));for(let j=0;j<9;j++)out.push(j===4?h:all[i+j])
   }
   return new Float32Array(out)
  }
  t.bankLimit=all=>t.wallLimit(old?old(all):all)
 }
}
