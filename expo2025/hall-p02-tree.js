// 吹き抜けの曲線階段と、調和の樹。
// 根拠: 乃村工藝社の施工写真3・4、会期写真b8・b11〜b13・b17、TSWORKSの施工記録、設計者の各階平面と断面。
import {Y1,Y2,Y3,SOIL,VOID,DRUM,ring,treads,lip,oval as pot,arc,trackA,trackB,PODIUM} from './hall-p02-plan.js'
import {PAINT,LAMP,PRINT,PLASTER,METAL,BAMBOO,LEAF,NET,SKY,WEAVE} from './hall-p02-parts.js'
const tau=Math.PI*2,white=0xf0ede6,rail=0xe9e8e4
// 屋上の庭と植え枡。春の会期写真（ドットコムおおさか、2025年4月）の樹種の形と並びに合わせる。
export function yard(b,fine){
 seed=977
 const pick=l=>l[Math.floor(r()*l.length)],bark=0x9c9183
 // 葉一枚。中心、向き、傾き、長さ、幅。
 const leaf=(p,t,q,l,w,c)=>{const d=[Math.cos(t)*Math.cos(q),Math.sin(q),Math.sin(t)*Math.cos(q)],s=[-Math.sin(t)*w/2,(r()-.5)*w*.6,Math.cos(t)*w/2],m=[0,1,2].map(k=>p[k]+d[k]*l*.45);b.quad(p,m.map((v,k)=>v+s[k]),[0,1,2].map(k=>p[k]+d[k]*l),m.map((v,k)=>v-s[k]),c)}
 // 木の葉は一枚を三角形一つで表す
 const chip=(p,l,w,c)=>{const t=r()*tau,q=(r()-.62)*1.3,a=Math.cos(q)*l,s=[-Math.sin(t)*w/2,(r()-.5)*w*.7,Math.cos(t)*w/2];b.tri([p[0]+s[0],p[1]+s[1],p[2]+s[2]],[p[0]-s[0],p[1]-s[1],p[2]-s[2]],[p[0]+Math.cos(t)*a,p[1]+Math.sin(q)*l,p[2]+Math.sin(t)*a],c)}
 // 反って垂れる細長い葉
 const blade=(p,t,l,rise,w,c,n=3)=>{
  const at=f=>[p[0]+Math.cos(t)*l*Math.cos(rise)*f*(1+.15*f),p[1]+l*(Math.sin(rise)*f-(.62-.35*Math.sin(rise))*f*f*Math.cos(rise)),p[2]+Math.sin(t)*l*Math.cos(rise)*f*(1+.15*f)],s=[-Math.sin(t),0,Math.cos(t)]
  let a=at(0),q=w*.5
  for(let i=1;i<=n;i++){const e=at(i/n),z=i===n?.002:w*(1-(i/n)**2.4*.55);b.quad(a.map((v,k)=>v-s[k]*q/2),a.map((v,k)=>v+s[k]*q/2),e.map((v,k)=>v+s[k]*z/2),e.map((v,k)=>v-s[k]*z/2),c);a=e;q=z}
 }
 // 羽状の葉。軸の両側へ小葉を並べる。
 const frond=(p,t,l,rise,n,wide,c)=>{
  const at=f=>[p[0]+Math.cos(t)*l*f*Math.cos(rise*(1-.55*f)),p[1]+l*(Math.sin(rise)*f-.52*f*f),p[2]+Math.sin(t)*l*f*Math.cos(rise*(1-.55*f))],s=[-Math.sin(t),0,Math.cos(t)]
  b.pipe([0,.5,1].map(at),[.014,.009,.003],0x6f7a3c,0,3)
  for(let i=1;i<=n;i++){const f=.12+.86*i/n,a=at(f-.42/n),e=at(f+.42/n),o=at(Math.min(1.1,f+.13)),z=wide*Math.sin(Math.PI*Math.min(1,.2+f*.78))**.7;for(const k of [-1,1])b.tri(a,e,[o[0]+s[0]*k*z,o[1]-.05*z+.03,o[2]+s[2]*k*z],c)}
 }
 const cycad=(u,v,y,h,l,lean=0)=>{
  const top=[u+lean,y+h,v+lean*.4];b.pipe([[u,y-.03,v],[u+lean*.35,y+h*.5,v+lean*.12],top],[.17,.15,.14],0x4a3b30,0,fine?9:6)
  if(fine)for(let i=0;i<46;i++){const f=r(),t=r()*tau,c=[u+lean*f,y+h*f,v+lean*.4*f];leaf([c[0]+Math.cos(t)*.13,c[1],c[2]+Math.sin(t)*.13],t,.75,.09,.07,pick([0x3c3028,0x5c4a3a]))}
  const n=fine?26:15;for(let i=0;i<n;i++)frond(top,i*2.39996,l*(.82+r()*.28),1.15-1.05*i/n,fine?13:7,l*.17,pick([0x3f5a2c,0x4a6833,0x35502a]))
 }
 const palm=(u,v,y,h,l)=>{b.pipe([[u,y-.03,v],[u+.03,y+h*.6,v],[u,y+h,v]],[.11,.09,.12],0x6b5743,0,fine?8:5);const n=fine?22:12;for(let i=0;i<n;i++)frond([u,y+h,v],i*2.39996,l*(.8+r()*.35),1.3-1.55*i/n,fine?12:6,l*.2,pick([0x5e7a3a,0x6c8543,0x54702f,i>n*.8?0x9a8250:0x5e7a3a]))}
 // ヤシに似た扇形の葉
 const fan=(u,v,y,l)=>{const n=fine?11:6;for(let i=0;i<n;i++){const t=i*2.39996,q=.55+r()*.6,o=[u+Math.cos(t)*l*Math.cos(q)*.7,y+l*Math.sin(q)*.9,v+Math.sin(t)*l*Math.cos(q)*.7];b.pipe([[u,y,v],o],.009,0x7c8b43,0,3);const m=fine?11:7;for(let k=0;k<m;k++){const a=t+(k/(m-1)-.5)*3.1;blade(o,a,l*.52,.35,.045,pick([0x7e9a46,0x6d8a3e,0x93a653]),2)}}}
 // 立ち上がる幅広の葉。枯れた葉を混ぜる。
 const paddle=(u,v,y,l,dry=0)=>{const n=fine?15:9;for(let i=0;i<n;i++){const t=i*2.39996+r()*.4,q=1.42-.75*i/n,d=r()<dry,c=d?pick([0xb49a6b,0xc4ad80,0x9f8354]):pick([0x476836,0x55763f,0x3d5c31]),h=l*(.4+r()*.2),o=[u+Math.cos(t)*h*Math.cos(q),y+h*Math.sin(q),v+Math.sin(t)*h*Math.cos(q)];b.pipe([[u,y,v],o],.011,d?0xa58d62:0x5f7a42,0,3);blade(o,t,l*(d?.45:.62),q-(d?.5:.12),l*.17,c,fine?4:2)}}
 const sword=(u,v,y,l,tone)=>{const n=fine?26:14;for(let i=0;i<n;i++)blade([u+(r()-.5)*.12,y,v+(r()-.5)*.12],r()*tau,l*(.7+r()*.4),1.0+r()*.42,.05,pick(tone),fine?3:2)}
 // 株。小さな葉を半球に散らす。
 const clump=(u,v,y,a,h,n,tone,size=.085)=>{for(let i=0;i<(fine?n:n*.5);i++){const t=r()*tau,q=Math.sqrt(r()),z=Math.sqrt(1-q*q*.92)*h*(.55+r()*.5);leaf([u+Math.cos(t)*q*a,y+z*.9,v+Math.sin(t)*q*a],t+(r()-.5)*1.6,.45-q*.6+(r()-.5)*.5,size*(fine?1:1.35)*(.8+r()*.5),size*(fine?1:1.35)*.85,pick(tone))}}
 // 細い幹の木。枝を二度分け、枝先に葉を付ける。
 const tree=(u,v,y,h,crown,n,tone,{girth=.05,fork=.42,size=.11,limbs=6,skin=bark,flat=.75}={})=>{
  const base=[u,y-.04,v],bend=[(r()-.5)*.18*h*.3,(r()-.5)*.18*h*.3],top=[u+bend[0],y+h*fork,v+bend[1]]
  b.pipe([base,[u+bend[0]*.3,y+h*fork*.5,v+bend[1]*.3],top],[girth*1.25,girth,girth*.85],skin,0,fine?8:5)
  const tips=[]
  for(let i=0;i<limbs;i++){
   const t=i*2.39996+r()*.6,s=(i+.6)/limbs,e=[top[0]+Math.cos(t)*crown*(.42+.3*(1-s)),y+h*(fork+(1-fork)*(.42+.4*s)),top[2]+Math.sin(t)*crown*(.42+.3*(1-s))],m=[0,1,2].map(k=>(top[k]+e[k])/2+(k===1?.09*h*(1-s)*.4:0))
   b.pipe([top,m,e],[girth*.6,girth*.42,girth*.27],skin,0,fine?5:3)
   for(let j=0;j<(fine?4:3);j++){const a=t+(j-1.4)*.75+(r()-.5)*.5,l=crown*(.32+r()*.26),q=[e[0]+Math.cos(a)*l,e[1]+(r()*.75-.1)*l*flat+.05,e[2]+Math.sin(a)*l];b.pipe([j%2?m:e,q],[girth*.24,girth*.08],skin,0,3);tips.push([j%2?m:e,q])}
  }
  for(let i=0;i<(fine?n:n*.45);i++){const [p,q]=tips[i%tips.length],f=.35+r()*.75,s=crown*.17;chip([0,1,2].map(k=>p[k]+(q[k]-p[k])*f+(r()-.5)*2*s*(k===1?flat:1)),size*(fine?1.45:2.1)*(.75+r()*.5),size*(fine?1.05:1.5),pick(tone))}
 }
 const green=[0x5d7040,0x6d8049,0x4f6338,0x7d8b55],olive=[0x7b8257,0x8d9166,0x697349],ruby=[0xa3322f,0xb8433a,0x8c2a2c],plum=[0x5a4553,0x6d5563,0x4a3a48],lime=[0xa9ad45,0xbdb94f,0x8f9c3f],rust=[0x8d5038,0x9c6245,0x74402f],moss=[0x66803f,0x7d9450,0x57703a]
 const soil=0x8c9089,sand=0xbebcb7
 // 園路と、その両側の土。土は園路より5cm高い。
 const E=39.42,edge=l=>l.map(([u,v])=>[Math.max(E,u),v]),A=edge(trackA),B=edge(trackB),lift=Y3+.05
 b.poly([...A,...[...B].reverse()],[],Y3,sand)
 b.poly([[E,7.62],[39.95,7.55],[46.3,.95],[46.5,.95],[46.5,25.7],[43.7,28.5],[E,28.5],...[...A].reverse()],[],lift,soil)
 b.poly([...B,[E,PODIUM[3]],[PODIUM[2],PODIUM[3]],[PODIUM[2],PODIUM[1]],[E,PODIUM[1]]],[],lift,soil)
 for(const l of [A,B])b.strip(l,Y3-.01,lift,0,0,0x999890)
 for(const [p,q] of [[[E,7.62],A[0]],[B[0],[E,PODIUM[1]]],[[E,PODIUM[3]],B.at(-1)],[A.at(-1),[E,28.5]]])b.strip([p,q],Y3-.02,lift+.03,0,0,0x3a3b3e)
 for(const l of [pot,arc])b.poly(l,[],SOIL,0x888b84)
 // 楕円の植え枡。赤紫の葉の大きな木、南西の落葉した木、ヤシ、剣葉、低い株。
 tree(30,15.4,SOIL,4.1,2.25,1900,[0x6d3f45,0x7c4a4e,0x5b353d,0x8b5c58],{girth:.085,fork:.36,size:.12,limbs:9,flat:.8,skin:0x6f625a})
 tree(23.05,13.0,SOIL,4.3,1.75,46,olive,{girth:.055,fork:.3,limbs:7,flat:1.5,skin:0xb1a797})
 for(const [u,v,h] of [[22.75,11.1,2.3],[23.7,9.75,2.5],[25.0,9.1,2.1],[33.9,14.3,2.6],[34.7,11.2,2.4],[33.6,9.5,2.2]])tree(u,v,SOIL,h,.85,fine?330:300,pick([green,olive]),{girth:.028,fork:.34})
 palm(26.55,15.75,SOIL,1.25,1.25);palm(32.1,15.35,SOIL,1.0,.85)
 cycad(24.55,14.95,SOIL,.35,.85)
 sword(25.55,15.35,SOIL,.95,plum);sword(28.1,16.1,SOIL,.85,plum);sword(31.6,15.9,SOIL,.9,[0x6f8450,0x82945c]);paddle(27.5,15.6,SOIL,1.15,.15);paddle(34.6,12.9,SOIL,1.1,.2);paddle(22.35,12.35,SOIL,.8,.8)
 // 外周から0.45m以上内側へ低い株を散らす。天窓と排煙窓には載せない。
 const inside=(l,u,v)=>{let o=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const [a,c]=l[i],[d,e]=l[j];if((c>v)!==(e>v)&&u<(d-a)*(v-c)/(e-c)+a)o=!o}return o}
 const scatter=(l,n,y,clear)=>{const us=l.map(p=>p[0]),vs=l.map(p=>p[1]),a=Math.min(...us),c=Math.min(...vs),w=Math.max(...us)-a,h=Math.max(...vs)-c;let k=0;for(let i=0;i<4000&&k<n;i++){const u=a+r()*w,v=c+r()*h;if([[.42,0],[-.42,0],[0,.42],[0,-.42]].some(([x,z])=>!inside(l,u+x,v+z))||clear(u,v))continue;k++;const q=r();clump(u,v,y,.17+r()*.16,.14+r()*.12,q<.3?34:26,q<.22?ruby:q<.36?plum:q<.52?lime:q<.72?rust:moss,q<.36?.1:.07)}}
 paddle(23.8,15.0,SOIL,.6,.8);paddle(26.15,15.05,SOIL,.7,.9);scatter(pot,46,SOIL,(u,v)=>u>24&&u<33.7&&v>7.8&&v<15.2)
 scatter(arc,20,SOIL,()=>false)
 for(const [u,v,h] of [[12.1,11.6,2.5],[12.3,14.1,2.2],[12.0,16.7,2.7],[11.0,18.9,2.4],[9.8,20.8,2.3]])tree(u,v,SOIL,h,.95,360,pick([green,olive]),{girth:.03,fork:.33})
 for(const [u,v] of [[12.2,12.9],[11.7,17.9]])paddle(u,v,SOIL,.95,.25);sword(12.2,15.4,SOIL,.8,plum);sword(10.3,19.8,SOIL,.8,[0x6f8450,0x82945c])
 // 庭。園路の内側（舞台側）
 tree(40.85,12.1,lift,4.4,1.5,60,olive,{girth:.075,fork:.45,limbs:7,flat:1.4,skin:0xb9ab98})
 cycad(41.05,13.05,lift,1.2,1.25);cycad(40.3,13.0,lift,.85,1.0,.2)
 paddle(41.6,12.55,lift,1.3);paddle(41.95,10.75,lift,1.05,.85);sword(39.95,12.0,lift,1.15,[0x4c4440,0x5d5a48,0x6b4d48,0x59604a])
 for(const [u,v,t,s] of [[41.75,11.75,ruby,.3],[41.4,11.95,ruby,.27],[39.85,11.35,ruby,.34],[41.15,13.45,plum,.27],[42.1,13.3,plum,.22],[41.35,11.35,lime,.24],[41.9,12.25,lime,.22],[40.4,11.6,moss,.25],[40.2,12.55,moss,.24],[43.0,11.0,lime,.24],[42.55,10.3,moss,.22]])clump(u,v,lift,s,.24,54,t,.12)
 // 砂利の間から出る小さな株
 const bedA=[[E+.1,7.7],[40,7.7],[46.2,1.2],[46.4,25.6],[43.6,28.3],[E+.1,28.3],...[...A].reverse()],bedB=[...B,[E,PODIUM[3]],[PODIUM[2],PODIUM[3]],[PODIUM[2],PODIUM[1]],[E,PODIUM[1]]]
 for(const [bed,n] of [[bedA,fine?46:22],[bedB,fine?26:12]])for(let i=0,k=0;i<3000&&k<n;i++){const u=E+r()*7,v=1.2+r()*27;if([[.2,0],[-.2,0],[0,.2],[0,-.2]].some(([x,z])=>!inside(bed,u+x,v+z)))continue;k++;clump(u,v,lift,.13+r()*.16,.1+r()*.12,18,pick([rust,moss,moss,green,rust]),.075)}
 cycad(41.1,24.25,lift,.3,1.15);sword(42.05,24.1,lift,.95,plum);clump(40.1,24.2,lift,.3,.24,44,ruby,.11);clump(43.15,17.6,lift,.26,.22,40,moss,.09);clump(43.0,19.4,lift,.24,.22,40,rust,.08)
 // 外側。竹の柵に沿う細い木と、枯れ葉の混じる株。
 for(const [u,v,h,w] of [[45.05,12.9,3.7,1.35],[45.6,6.3,3.3,1.1],[44.6,4.2,3.0,1.0],[45.7,3.0,3.1,1.0],[42.6,6.0,2.9,.95],[45.75,10.4,3.2,1.05],[45.6,16.2,3.4,1.15],[45.7,19.7,3.3,1.1],[45.1,21.9,3.5,1.2],[45.5,24.7,3.1,1.05],[43.6,27.4,3.2,1.05],[41.2,27.7,3.0,1.0]])tree(u,v,lift,h,w,fine?700:640,pick([green,olive,green]),{girth:.04+r()*.02,fork:.4,skin:pick([bark,0xaca08f])})
 palm(44.95,23.1,lift,1.7,1.3);fan(44.85,14.0,lift,.95);fan(45.6,7.2,lift,.9);paddle(45.75,11.4,lift,.95,.75);paddle(45.9,8.9,lift,1,.7);paddle(45.05,20.8,lift,1.05,.1)
 for(const [u,v,t] of [[44.6,12.2,rust],[45.3,13.9,rust],[44.3,14.9,ruby],[44.9,15.6,lime],[45.6,17.8,moss],[45.4,18.9,rust],[44.5,22.3,ruby],[44.6,24.2,lime],[44.2,26.2,moss],[42.4,27.6,rust],[40.2,27.6,moss],[43.6,6.6,moss],[44.8,5.4,rust],[45.7,4.5,lime],[45.75,7.6,rust],[41.4,7.4,rust],[40.4,8.3,moss],[45.9,1.8,moss]])for(let k=0;k<(fine?3:2);k++)clump(u+(r()-.5)*.35,v+(r()-.5)*.35,lift,.24+r()*.1,.2,38,t,.085)
 // 庭の地面を覆う低い草。園路と舞台には載せない。
 for(const [bed,n] of [[bedA,fine?230:90],[bedB,fine?80:32]])for(let i=0,k=0;i<6000&&k<n;i++){const u=E+r()*7,v=1.2+r()*27;if([[.24,0],[-.24,0],[0,.24],[0,-.24]].some(([x,z])=>!inside(bed,u+x,v+z)))continue;k++;clump(u,v,lift-.02,.26+r()*.2,.08+r()*.1,fine?26:20,pick([moss,moss,green,olive]),.12)}
 // 横たわる壺三つ。白、青、口をこちらへ向けた赤。
 const jar=(u,v,y,t,l,q,c,mouth)=>{const d=[Math.cos(t),0,Math.sin(t)],at=f=>[u+d[0]*l*f,y+q*.92,v+d[2]*l*f],k=[[-.5,.45],[-.46,.62],[-.25,.92],[0,1],[.25,.9],[.42,.68],[.5,.66]];b.pipe(k.map(([f])=>at(f)),k.map(([,s])=>s*q),c,0,fine?16:9);b.pipe([at(-.499),at(-.5)],[q*.45,.001],c,0,fine?16:9);b.pipe([at(.5),at(.46),at(.1),at(.099)],[q*.66,q*.56,q*.6,.001],mouth,0,fine?16:9)}
 jar(23.03,11.93,SOIL-.03,2.55,.62,.25,0xd8d0a4,0x4b4538);jar(23.19,13.78,SOIL-.04,2.2,.5,.19,0x2d86b5,0x1d4963);jar(23.84,14.45,SOIL-.02,2.35,.36,.27,0xb8382b,0x5d1c18)
 // 黒い投光器
 for(const [u,v,y] of [[22.4,13.4,SOIL],[26.1,16.05,SOIL],[29.2,16.35,SOIL],[33.6,15.2,SOIL],[11.4,11.2,SOIL],[12.4,17.4,SOIL],[41.6,11.0,lift],[39.8,10.95,lift],[42.35,13.6,lift],[44.5,11.9,lift],[45.2,17.2,lift],[44.9,20.3,lift],[42.9,24.4,lift]]){const t=r()*tau;b.rod([u,y,v],[u,y+.09,v],.014,0x222326,0,4,.014,false);b.rod([u,y+.08,v],[u+Math.cos(t)*.1,y+.25,v+Math.sin(t)*.1],.042,0x222326,0,fine?8:5)}
}
let seed=31
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const oval=(a,b,t)=>[VOID.u+a*Math.cos(t*Math.PI/180),VOID.v-b*Math.sin(t*Math.PI/180)]
const span=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n))
export function hollow(b,g,fine){
 seed=31
 b.floor(0)
 const n=fine?64:36
 // 外側の漆喰壁。東の開口を残して1階を囲い、北東だけ2階天井まで続く。
 b.strip(span(23,338,n,t=>ring(1.005,t)),Y1,Y2-.02,0,PLASTER,white)
 b.strip(span(23,90,16,t=>ring(1.005,t)),Y2-.02,8.25,0,PLASTER,white);b.strip(span(23,90,16,t=>ring(1.035,t)),Y2,8.25,0,PAINT,0x22252e)
 for(const t of [23,90]){const p=ring(1.005,t),q=ring(1.035,t);b.quad([p[0],Y2,p[1]],[q[0],Y2,q[1]],[q[0],8.25,q[1]],[p[0],8.25,p[1]],white,PLASTER)}
 // 1階の店側と裏側から見える外面。
 b.strip(span(95,281,34,t=>oval(8.54,5.32,t)),Y1,4.6,0,PAINT,0x51403a)
 // 2階床の縁と手摺
 const edge=[...span(90,281,fine?56:30,t=>ring(1.005,t)),...[...lip].reverse().slice(1).map(([v,u])=>[u,v]),ring(0,23)]
 const inner=lip.map(([v,u])=>[u,v]).reverse()
 b.strip([ring(1.005,281),...inner],4.56,Y2+.14,0,PLASTER,white);b.strip(span(90,281,fine?56:30,t=>ring(1.015,t)),Y2-.02,Y2+.12,0,PLASTER,white)
 guard(b,g,edge.map(([u,v])=>[u,Y2,v]),fine)
 // 階段。白い踏面、蹴込み、裏側の鋼板、内側の桁。
 const thick=.055
 for(const [i,[a,c,h]] of treads.entries()){
  const wide=Math.abs(c-a)>20?8:2,top=k=>span(a,c,wide,t=>{const p=ring(k,t);return [p[0],h,p[1]]})
  b.loft(top(.015),top(.995),0xeeebe4,PLASTER)
  const prev=i?treads[i-1][2]:Y2,p=ring(.015,a),q=ring(.995,a),nose=.022
  b.quad([p[0],h,p[1]],[q[0],h,q[1]],[q[0],prev-thick*.4,q[1]],[p[0],prev-thick*.4,p[1]],0xd9d5cc,PLASTER)
  // 段鼻の細い影
  const p2=ring(.02,a+.5),q2=ring(.99,a+.5);b.quad([p[0],prev-nose,p[1]],[q[0],prev-nose,q[1]],[q2[0],prev-nose-.012,q2[1]],[p2[0],prev-nose-.012,p2[1]],0xa9a59c,PAINT)
  b.loft(span(a,c,wide,t=>{const p=ring(.015,t);return [p[0],Math.max(Y1,h-.3),p[1]]}),span(a,c,wide,t=>{const p=ring(.995,t);return [p[0],Math.max(Y1,h-.3),p[1]]}),0xd2cec5,PLASTER)
 }
 const slope=t=>{for(const [a,c,h] of treads)if(t>=a&&t<=c)return Math.abs(c-a)>20?h:h+(1-(t-a)/(c-a))*.1525;return t<23?Y2:Y1}
 for(const [a,c] of [[23,163],[163,197],[197,339]]){
  const m=fine?26:14,line=span(a,c,a===163?6:m,t=>t)
  b.loft(line.map(t=>{const p=ring(0,t);return [p[0],Math.max(Y1,slope(t)-.34),p[1]]}),line.map(t=>{const p=ring(0,t);return [p[0],slope(t)+.06,p[1]]}),white,PLASTER)
  b.loft(line.map(t=>{const p=ring(.018,t);return [p[0],Math.max(Y1,slope(t)-.34),p[1]]}),line.map(t=>{const p=ring(.018,t);return [p[0],slope(t)+.06,p[1]]}),white,PLASTER)
 }
 guard(b,g,span(23,339,fine?72:42,t=>{const p=ring(.004,t);return [p[0],slope(t),p[1]]}),fine)
 // 円環。外は濃紺、内は白。下端の明るい縁。
 const outer=span(0,360,fine?72:40,t=>oval(DRUM.A,DRUM.B,t)),in1=span(0,360,fine?72:40,t=>oval(DRUM.A-.12,DRUM.B-.12,t))
 b.strip(outer,8.1,10.06,0,PAINT,0x1f2a52);b.strip(in1,8.1,10.5,0,PLASTER,white)
 b.loft(outer.map(([u,v])=>[u,8.1,v]),in1.map(([u,v])=>[u,8.1,v]),0xd8c4a0,PLASTER)
 // 白い天井の折板と梁、楕円の天窓。
 const cut=span(0,360,fine?72:40,t=>[28.95+4.05*Math.cos(t*Math.PI/180),12.33-2.12*Math.sin(t*Math.PI/180)])
 b.loft(in1.map(([u,v])=>[u,10.05,v]),cut.map(([u,v])=>[u,10.05,v]),0xe9e4d8,PLASTER)
 b.strip(cut,10.05,10.56,0,PLASTER,0xf4f1ea)
 b.poly(cut.slice(0,-1),[],10.56,0xffffff,SKY)
 for(let i=1;i<9;i++){const u=24.9+i*.9,k=Math.sqrt(Math.max(0,1-((u-28.95)/4.05)**2))*2.12;b.beam([u,10.5,12.33-k],[u,10.5,12.33+k],.05,.09,0xf4f2ec,PLASTER)}
 for(const z of [-1.25,-.42,.42,1.25]){const k=Math.sqrt(1-(z/2.12)**2)*4.05;b.beam([28.95-k,10.5,12.33+z],[28.95+k,10.5,12.33+z],.05,.09,0xf4f2ec,PLASTER)}
 for(let u=21.4;u<36.8;u+=fine?.38:.76){const k=Math.sqrt(Math.max(0,1-((u-28.86)/8.36)**2))*5.1,c=Math.abs(u-28.95)<4.05?Math.sqrt(1-((u-28.95)/4.05)**2)*2.12:0;if(k<.3)continue;for(const s of [-1,1])b.beam([u,10.03,12.33+s*c],[u,10.03,12.33+s*k],.12,.03,0xf1ede3,PLASTER)}
 for(const [p,q] of [[[21.6,9.92,9.4],[36,9.92,15.2]],[[21.6,9.92,15.2],[36,9.92,9.4]]])b.beam(p,q,.1,.14,0xeeeae0,PLASTER)
 // 天井の丸い灯。壁の丸い開口。
 for(let i=0;i<14;i++){const p=oval(6.9,4.15,i*25.7+8);b.rod([p[0],10.02,p[1]],[p[0],9.78,p[1]],.055,0xf2f0ea,PLASTER,8);b.disc(p[0],9.775,p[1],.045,0xfff0d4,LAMP,8)}
 for(const [t,y] of [[44,8.7],[58,8.95],[74,8.6],[99.5,2.47],[86,2.47]]){const p=ring(1,t),c=[VOID.u-p[0],0,VOID.v-p[1]],l=Math.hypot(c[0],c[2]),d=[c[0]/l,0,c[2]/l],o=[p[0]+d[0]*.03,y,p[1]+d[2]*.03];b.rod(o,[o[0]+d[0]*.05,y,o[2]+d[2]*.05],.1,0xbfb9ae,METAL,12);b.rod([o[0]+d[0]*.051,y,o[2]+d[2]*.051],[o[0]+d[0]*.055,y,o[2]+d[2]*.055],.075,0x302d2a,PAINT,12)}
 // 1階北壁、上り階段の下の題名板。施工写真4の画角から位置と大きさを逆算。
 {const f=ring(.992,99.25),e=ring(.992,90.75)
  b.sign([f[0],.53,f[1]],[e[0],.53,e[1]],Math.hypot(e[0]-f[0],e[1]-f[1])*260/190,'tree',PRINT)}
 // 赤い綱と支柱
 const posts=span(-48,150,8,t=>oval(3.02,2.2,t))
 posts.forEach(([u,v],i)=>{b.lathe(u,v,[[.16,Y1],[.16,Y1+.035],[.03,Y1+.05],[.022,Y1+.9],[.03,Y1+.92],[0,Y1+.95]],0x1b1b1d,METAL,8)
  if(i){const [p,q]=posts[i-1];b.pipe(Array.from({length:7},(_,j)=>{const f=j/6;return [p+(u-p)*f,Y1+.86-.3*4*f*(1-f)*.75,q+(v-q)*f]}),.017,0xb8232c,PAINT,5)}})
 tree(b,g,fine)
}
// 白い鋼の手摺と菱形の網。
export function guard(b,g,line,fine){
 const up=h=>line.map(([u,y,v])=>[u,y+h,v])
 b.pipe(up(1.1),.03,rail,METAL,fine?7:5);b.pipe(up(.14),.015,rail,METAL,4);b.pipe(up(.96),.01,rail,METAL,4)
 g.loft(up(.14),up(.96),0xd9dbda,NET)
 let run=0,next=0
 line.forEach(([u,y,v],i)=>{if(i){const [p,,q]=line[i-1];run+=Math.hypot(u-p,v-q)}if(run>=next||i===line.length-1){b.rod([u,y-.02,v],[u,y+1.09,v],.021,rail,METAL,5);next=run+1.15}})
}
function tree(b,g,fine){
 const cu=28.86,cv=12.33
 // 灰色の塚。縁は少し不揃い。
 const m=fine?40:22,mound=[[2.02,.0],[1.96,.12],[1.8,.27],[1.55,.35],[1.2,.38],[0,.39]],rows=mound.map(([a,y],j)=>Array.from({length:m+1},(_,i)=>{const t=tau*(i%m)/m,w=a*(1+.045*Math.sin(t*2+.7)+.03*Math.sin(t*3+2));return [cu+Math.cos(t)*w,Y1+y,cv+Math.sin(t)*w*.92]}))
 for(let j=1;j<rows.length;j++)b.loft(rows[j-1],rows[j],[0x8f8b86,0x8a8782,0x9a958e,0xa39d95,0xb0a89e][j-1],PLASTER)
 // 幹。八枚の簾が同じ向きに捩れ、片側の縁だけが外へ重なる。
 const y0=.42,y1=6.75,turn=1.95
 const radius=f=>.98-.2*Math.sin(Math.min(1,f*2.6)*Math.PI/2)+.2*Math.sin(Math.PI*Math.min(1,Math.max(0,(f-.2)/.5)))-.34*Math.max(0,(f-.62)/.38)**1.3
 const at=(i,f,o)=>{const t=(i+o)*tau/8+turn*f,a=radius(f)+(.5-o)*.2;return [cu+Math.cos(t)*a,y0+(y1-y0)*f,cv+Math.sin(t)*a]}
 const count=fine?84:44
 for(let i=0;i<8;i++){
  const top=[1,.93,.98,.9,1,.94,.97,.91][i]
  for(const [o,q,c] of [[0,.03,0xcda678],[1.12,.024,0xbd9468]])b.pipe(Array.from({length:19},(_,k)=>at(i,k/18*top,o)),q,c,BAMBOO,fine?7:5)
  // 内側に沿う白熱色の線状照明
  b.pipe(Array.from({length:19},(_,k)=>{const p=at(i,k/18*top,.12);return [cu+(p[0]-cu)*.9,p[1],cv+(p[2]-cv)*.9]}),.012,0xffcf9a,LAMP,4)
  for(let k=1;k<count*top;k++){const f=k/count,p=at(i,f,-.05),q=at(i,f,1.17);b.rod(p,q,.0165,[0xdfbf98,0xd6b389,0xe6c9a4,0xcfa97d][(k+i)%4],BAMBOO,fine?5:4,.0165,fine)}
 }
 b.rod([cu,.4,cv],[cu,6.9,cv],.13,0x9d8f83,METAL,10)
 // 枝。幹の上端から外へ反り、赤・黄緑・青の編んだ葉と金の折板を支える。
 const ends=[],branches=fine?34:22
 for(let i=0;i<branches;i++){
  const t=i*2.39996+.3,q=(i+.5)/branches,h=6.0+3.6*Math.pow(q,.85),reach=(4.05-1.9*Math.pow(q,2.4))*(.86+.2*r()),s=.42*(1-.3*q)
  const a=[cu+Math.cos(t)*s,5.25+.9*q,cv+Math.sin(t)*s],e=[cu+Math.cos(t+.12)*reach,h,cv+Math.sin(t+.12)*reach*.84],line=[]
  for(let k=0;k<=8;k++){const f=k/8;line.push([a[0]+(e[0]-a[0])*Math.pow(f,1.28),a[1]+(e[1]-a[1])*(1-Math.pow(1-f,1.7)),a[2]+(e[2]-a[2])*Math.pow(f,1.28)])}
  b.pipe(line,line.map((_,k)=>.024-.0018*k),0xb98358,BAMBOO,5)
  ends.push([line,q])
 }
 const palette=[[0xc4796c],[0xb3b36a],[0xcf9c84],[0x93a972],[0x6786ad]]
 let k=0
 for(const [line,q] of ends)for(const f of [.42,.58,.74,.88,1]){
  const j=Math.min(7,Math.floor(f*8)),h=f*8-j,p=[0,1,2].map(n=>line[j][n]+(line[Math.min(8,j+1)][n]-line[j][n])*h),t=Math.atan2(p[2]-cv,p[0]-cu)+(r()-.5)*1.5,d=.26+r()*.28
  const c=[p[0]+Math.cos(t)*d,p[1]+.1+(r()-.42)*.34,p[2]+Math.sin(t)*d*.9]
  if(k%7!==6||fine)b.pipe([p,[(p[0]+c[0])/2,(p[1]+c[1])/2+.05,(p[2]+c[2])/2],c],.008,0xb98358,BAMBOO,4)
  const lower=c[1]<6.9,tone=palette[lower?[0,2,0,4,1][k%5]:c[1]>8.6?[4,3,1][k%3]:[1,3,2,0,4][k%5]]
  leaf(b,c,t,.42+r()*.15,tone,fine,k++)
  if(k%5<2)fold(b,[p[0]+Math.cos(t+1.7)*.36,p[1]+.02+r()*.16,p[2]+Math.sin(t+1.7)*.34],t+1.2+r(),.2+r()*.09)
 }
}
// 編んだ葉。反った一枚の面に、経緯の太い色糸と細い生成りの糸を式で編む。縁では糸の端だけが飛び出す。
function leaf(b,c,t,s,tone,fine,id){
 // 先が下がる向きの傾きと左右のひねり。施工写真3・b11の葉は寝かせた面より立った面が多い。
 const tilt=(id*.618034)%1*1.5-.3,roll=.75*Math.sin(id*2.3),ca=Math.cos(tilt),sa=Math.sin(tilt),up=[Math.cos(t)*sa,ca,Math.sin(t)*sa],x=[Math.cos(t)*ca,-sa,Math.sin(t)*ca],z=[-Math.sin(t)*Math.cos(roll)+up[0]*Math.sin(roll),up[1]*Math.sin(roll),Math.cos(t)*Math.cos(roll)+up[2]*Math.sin(roll)],n=fine?6:4,m=1.18,j=[]
 for(let a=0;a<=n;a++)for(let e=0;e<=n;e++){
  const p=(2*a/n-1)*m,q=(2*e/n-1)*m,h=.17*(1-p*p-q*q)*s*2.1-.05*p*s+.05*s*Math.sin(p*3+id)*q
  j.push(b.point([c[0]+(x[0]*p+z[0]*q)*s+up[0]*h,c[1]+(x[1]*p+z[1]*q)*s+up[1]*h,c[2]+(x[2]*p+z[2]*q)*s+up[2]*h],tone[0],WEAVE+id%4,a/n,e/n))
 }
 for(let a=0;a<n;a++)for(let e=0;e<n;e++){const k=a*(n+1)+e;b.face(j[k],j[k+1],j[k+n+2]);b.face(j[k],j[k+n+2],j[k+n+1])}
}
// 金色の折板
function fold(b,c,t,s){
 const x=[Math.cos(t)*s,.05,Math.sin(t)*s],z=[-Math.sin(t)*s,.09,Math.cos(t)*s],a=[c[0]-x[0]*1.3,c[1]-.05,c[2]-x[2]*1.3],e=[c[0]+x[0]*1.1,c[1]+.05,c[2]+x[2]*1.1],l=[c[0]-z[0],c[1]-z[1],c[2]-z[2]],m=[c[0]+z[0],c[1]-z[1]*.8,c[2]+z[2]]
 b.tri(a,l,e,0xdcab5c,METAL);b.tri(a,m,e,0xcb9444,METAL)
}
