// EARTH TABLE（アース・テーブル）37-0 のテラスニチレイの館名。店の欄間の左に寄せた2段の赤い字で、面が光り、側面は黒い。
// 資料は来場者の写真2人分（2025年4月と7月）。欄間の枠を正面に起こし、字の形と並びを1mm単位で読んだ。
// 字の出の深さ（ガラスから約10cm）と、出の分の見かけのずれの戻しは推定。
import * as T from './lib/three.module.min.js'
import {K,M} from './hall-b37-0-kit.js'
// 字の形。x は左から、y は字の上端から下、単位mm。高さは174。
const arc=(cx,cy,rx,ry,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)]})
const glyph={
 T:[[[0,0],[121,0],[121,46],[91,46],[91,174],[34,174],[34,46],[0,46]]],
 E:[[[0,0],[102,0],[102,46],[57,46],[57,59],[100,59],[100,105],[57,105],[57,120],[102,120],[102,174],[0,174]]],
 R:[[[0,0],...arc(74,60,59,60,-90,42,14),[142,174],[78,174],[55,134],[55,174],[0,174]],[[55,48],[55,82],...arc(62,65,19,17,90,-90,8)]],
 A:[[[56,0],[104,0],[165,174],[113,174],[104,153],[62,153],[54,174],[0,174]],[[81,90],[70,118],[92,118]]],
 C:[[...arc(91,87,91,92,-48,-311,30),...arc(91,87,38,38,46,317,18)]],
 N:[[[0,0],[52,0],[90,52],[90,0],[146,0],[146,174],[102,174],[56,112],[56,174],[0,174]]],
 I:[[[0,0],[62,0],[62,174],[0,174]]],
 H:[[[0,0],[56,0],[56,58],[86,58],[86,0],[147,0],[147,174],[86,174],[86,110],[56,110],[56,174],[0,174]]]
}
const rows=[[0,'TERRACE',[0,138,273,433,595,759,937]],[188,'NICHIREI',[3,175,263,430,605,693,855,988]]]
export function nichireiSign(B){
 const X=-.8825,Y=2.783,front=-.10,back=-.045,red=M([1.30,.075,.085],K.glow,1),black=M(0x17171a),rod=M(0x77787a)
 B.place(-10.8155,()=>[.05,.05,.05,.5])
 for(const [dy,word,at]of rows)[...word].forEach((ch,i)=>{
  const loops=glyph[ch].map(l=>l.map(([x,y])=>new T.Vector2(X+(at[i]+x)/1000,Y-(dy+y)/1000)))
  const pts=loops.flat(),first=pts.map(q=>B.v([q.x,q.y,front],[0,0,-1],[q.x,q.y],red))
  for(const t of T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)))B.tri(...t.map(k=>first[k]))
  for(const l of loops)l.forEach((a,k)=>{
   const b=l[(k+1)%l.length],h=Math.hypot(b.x-a.x,b.y-a.y)||1,n=[(b.y-a.y)/h,(a.x-b.x)/h,0]
   B.quad([[a.x,a.y,front],[b.x,b.y,front],[b.x,b.y,back],[a.x,a.y,back]],n,[[0,0],[h,0],[h,.055],[0,.055]],black)
  })
 })
 // 字を欄間から離して留める細い棒。
 for(const x of [.03,.97])for(const y of [.004,-.355])B.tube([X+x,Y+y,-.05],[X+x,Y+y,0],.004,rod,6)
}
