// 2台の車で共通に使う部品。hall-c11-parts.js の組み立て器へ描く。どの面も外向きをローカルの+zにして呼ぶ。
export const RED=[.585,.082,.098],DEEP=[.30,.035,.045],WHITE=[.80,.80,.79],ALU=[.60,.61,.62],BLACK=[.045,.045,.05],PIPE=[.569,.102,.165]
export const PAINT=0,SATIN=1,METAL=2,RUBBER=3,GLASS=4,LAMP=5,ROOM=6,STEEL=7,GLOW=8,CHROME=9,PAPER=10

export const rect=(a,u0,u1,y0,y1,z,kind,col)=>a.poly([[u0,y0,z],[u1,y0,z],[u1,y1,z],[u0,y1,z]],kind,col,[[0,0],[1,0],[1,1],[0,1]])
// 四角い口を抜いた板。holeは[左,右,下,上]。
export function pierced(a,[u0,u1,y0,y1],[l,r,b,t],z,kind,col){
 rect(a,u0,l,y0,y1,z,kind,col);rect(a,r,u1,y0,y1,z,kind,col)
 rect(a,l,r,y0,b,z,kind,col);rect(a,l,r,t,y1,z,kind,col)
}
// 口の縁。外へout、内へdeep。見付けの幅はw。
export function casing(a,[l,r,b,t],w,out,deep,kind,col){
 a.box(l-w,l,b-w,t+w,-deep,out,kind,col,'n');a.box(r,r+w,b-w,t+w,-deep,out,kind,col,'n')
 a.box(l,r,b-w,b,-deep,out,kind,col,'nwe');a.box(l,r,t,t+w,-deep,out,kind,col,'nwe')
}
// 口の内側へ引っ込んだ窓枠。板の外へは出さず、左右は二段の見込み、下は低い敷居、上は細い鴨居。
export function reveal(a,[l,r,b,t],{step=.05,deep=.13,lip=.048,head=.03,inset=.007},kind,col,edge){
 const side=(u,d)=>{
  a.poly([[u,b,0],[u,t,0],[u,t,-step],[u,b,-step]],kind,edge)
  a.poly([[u,b,-step],[u,t,-step],[u+d,t,-step],[u+d,b,-step]],kind,edge)
  a.poly([[u+d,b,-step],[u+d,t,-step],[u+d,t,-deep],[u+d,b,-deep]],kind,col)
 }
 side(l,inset);side(r,-inset)
 a.poly([[l,b,-.004],[r,b,-.004],[r,b+lip,-.004],[l,b+lip,-.004]],kind,col);a.poly([[l,b+lip,-.004],[r,b+lip,-.004],[r,b+lip,-deep],[l,b+lip,-deep]],kind,col)
 a.poly([[l,t,0],[r,t,0],[r,t,-step],[l,t,-step]],kind,edge);a.poly([[l,t-head,-step],[r,t-head,-step],[r,t,-step],[l,t,-step]],kind,col)
 a.poly([[l,t-head,-step],[r,t-head,-step],[r,t-head,-deep],[l,t-head,-deep]],kind,edge)
}
// 横から見た形を、z0からz1まで通した立体。凸の輪郭だけを渡す。
export function prism(a,line,z0,z1,kind,col,{ends='01',skip=[]}={}){
 for(let i=0;i<line.length;i++){
  if(skip.includes(i))continue
  const p=line[i],q=line[(i+1)%line.length]
  a.poly([[p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1]],kind,col)
 }
 if(ends.includes('0'))a.poly(line.map(([x,y])=>[x,y,z0]),kind,col)
 if(ends.includes('1'))a.poly(line.map(([x,y])=>[x,y,z1]),kind,col)
}
// 連なる点をなめらかにつなぐ面。
export function sweep(a,line,z0,z1,kind,col){
 a.grid(1,line.length-1,(u,v,i,j)=>[line[j][0],line[j][1],i?z1:z0],kind,col)
}
const turn=(a,x,y,z,line,kind,col,seg)=>{
 seg=Math.max(10,Math.round(seg*a.fine))
 a.grid(seg,line.length-1,(u,v,i,j)=>{const t=u*Math.PI*2,[r,d]=line[j];return [x+Math.cos(t)*r,y+Math.sin(t)*r,z+d]},kind,col,{wrap:true})
}
// 車輪。外側の面がz、奥へw。
export function wheel(a,x,y,z,r,w,rim,hole=BLACK){
 turn(a,x,y,z,[[r*.55,-w],[r*.96,-w],[r,-w*.86],[r,-w*.14],[r*.955,-.004],[r*.74,0],[r*.70,-.010]],RUBBER,[.055,.055,.06],26)
 turn(a,x,y,z,[[r*.72,-.006],[r*.685,-.004],[r*.655,-.022],[r*.60,-.046],[r*.43,-.030],[r*.33,-.020],[r*.25,-.022]],METAL,rim,26)
 turn(a,x,y,z,[[r*.25,-.022],[r*.235,-.002],[r*.15,.006],[0,.007]],RUBBER,[.07,.07,.075],16)
 for(let i=0;i<8;i++){
  const t=(i+.5)*Math.PI/4,c=Math.cos(t),s=Math.sin(t),q=r*.525
  a.poly(Array.from({length:7},(_,k)=>{const b=k*2*Math.PI/7,e=Math.cos(b)*r*.050,f=Math.sin(b)*r*.090;return [x+c*(q+e)-s*f,y+s*(q+e)+c*f,z-.0365+e*.10]}),RUBBER,hole)
 }
}
// 跳ね上げた板。hinge=[y,z]から外へout、drop だけ下がる。
export function lifted(a,u0,u1,[y,z],out,drop,under,ribs=0,t=.024,rim=.016){
 const l=Math.hypot(out,drop),ny=out/l,nz=drop/l
 const p=(u,k,h)=>[u,y-drop*k+ny*h,z+out*k+nz*h]
 a.poly([p(u0,0,t),p(u0,1,t),p(u1,1,t),p(u1,0,t)],PAINT,RED)
 a.poly([p(u0,0,0),p(u1,0,0),p(u1,1,0),p(u0,1,0)],...under)
 a.poly([p(u0,1,0),p(u1,1,0),p(u1,1,t),p(u0,1,t)],METAL,ALU)
 for(const u of [u0,u1])a.poly([p(u,0,0),p(u,1,0),p(u,1,t),p(u,0,t)],METAL,ALU)
 // 下面の縁と補強の桟。
 const bar=(a0,a1,k0,k1)=>{
  const h=-rim,q=[p(a0,k0,h),p(a1,k0,h),p(a1,k1,h),p(a0,k1,h)],o=[p(a0,k0,0),p(a1,k0,0),p(a1,k1,0),p(a0,k1,0)]
  a.poly(q,METAL,ALU);for(let i=0;i<4;i++)a.poly([o[i],o[(i+1)%4],q[(i+1)%4],q[i]],METAL,ALU)
 }
 bar(u0,u1,.955,1);bar(u0,u1,0,.04);bar(u0,u0+.035,.04,.955);bar(u1-.035,u1,.04,.955)
 for(let i=1;i<=ribs;i++)bar(u0+.035,u1-.035,i/(ribs+1)-.016,i/(ribs+1)+.016)
}
// 突っ張り。太い筒と細い軸。
export function strut(a,p,q){
 const m=p.map((v,i)=>v+(q[i]-v)*.58)
 a.tube(p,m,.009,RUBBER,BLACK,6);a.tube(m,q,.0045,CHROME,[.42,.42,.44],5)
}
// 留め金。
export function latch(a,x,y,z,side=1){
 a.box(x-.040,x+.040,y-.020,y+.020,z,z+.008,CHROME,[.66,.67,.68],'n')
 a.box(x-.006,x+.034*side+.006,y-.010,y+.010,z+.008,z+.026,CHROME,[.72,.73,.74],'n')
}
// 帯の付いた支柱。
export function pole(a,x,z,head=false){
 a.lathe([[0,0],[.165,0],[.165,.016],[.150,.030],[.050,.042],[.034,.060],[.034,.775],[.040,.780],[.040,.846],[.032,.855],[0,.856]],RUBBER,[.075,.075,.085],18,x,0,z)
 if(head)a.box(x-.03,x+.06,.79,.85,z-.028,z+.028,RUBBER,[.06,.06,.07])
}
export function belt(a,[x0,z0],[x1,z1]){
 const n=8,at=(k,y)=>[x0+(x1-x0)*k,y-.030*Math.sin(k*Math.PI),z0+(z1-z0)*k]
 for(let i=0;i<n;i++)a.poly([at(i/n,.785),at((i+1)/n,.785),at((i+1)/n,.835),at(i/n,.835)],RUBBER,[.60,.075,.10])
}
// 線。塗装の継ぎ目を表す細い帯。
export const seam=(a,u0,u1,y0,y1,z)=>rect(a,u0,u1,y0,y1,z,PAINT,[.44,.058,.072])
