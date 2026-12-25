// カザフスタン。受付の八角台、館章の自立壁、二つの「Connecting」の壁、ALEM装置、映像のある天幕。
import {M,unit,tau} from './hall-c05-kit.js'
import {R,S,screenSize,kazakh,fit} from './hall-c05-print.js'
import {lining,line,desk,board,yurt} from './hall-c05-route.js'
import {ink,black} from './hall-c05-shell.js'
export const film=([x,y,w,h])=>[x/screenSize[0],y/screenSize[1],w/screenSize[0],h/screenSize[1]]
const down=-Math.PI/2,ahead=Math.PI/2,back=Math.PI
const wall=0x34363d,bronze=0x574a43,copper=0xa8683f,white=0xe4e0d6,wood=0xb0895a,cloth=0xd8cfb4
// 国土や設備の板。右へ伸びる x と高さ y を壁面へ移す
export function kazakhstan(k,g){
 const end=lining(6.5)
 k.quad([line+.2,.015,3.45],[lining(3.45),.015,3.45],[lining(9.9),.015,9.9],[line+.2,.015,9.9],0x26272b,M.gloss,null,[0,1,0])
 k.quad([line-.02,.0145,3.45],[line+.2,.0145,3.45],[line+.2,.0145,9.9],[line-.02,.0145,9.9],0x26272b,M.gloss,null,[0,1,0])
 for(const [v,s] of [[3.45,1],[9.9,-1]]){
   k.quad([line+.21,.015,v+s*.03],[lining(v),.015,v+s*.03],[lining(v),4.55,v+s*.03],[line+.21,4.55,v+s*.03],wall,M.paint,null,[0,0,s])
   k.quad([line+.21,.015,v],[line+.21,.015,v+s*.03],[line+.21,4.55,v+s*.03],[line+.21,4.55,v],wall,M.paint)
 }
 k.quad([lining(3.45),.015,3.45],[lining(9.9),.015,9.9],[lining(9.9),4.55,9.9],[lining(3.45),4.55,3.45],wall,M.paint)
 // 黒い格子天井。桟の厚みで奥の配管が見え隠れする。
 for(let v=3.6;v<9.85;v+=.205)k.box(line+.05,lining(v),4.44,4.5,v-.007,v+.007,0x1b1c1e,M.steel,'-x+x+y')
 for(let u=line+.12;u<14.85;u+=.205)k.box(u-.007,u+.007,4.44,4.5,3.48,Math.min(9.87,(15.336-u)/.1396),0x1b1c1e,M.steel,'-z+z+y')
 for(const [u,v] of [[4.5,4.75],[4.6,8.4],[5.1,6.75],[6.6,4.5],[6.9,8.9],[7.3,6.7],[8.7,4.3],[8.7,9.2]]){
   k.cyl(u,v,.055,4.35,4.52,black,M.steel,14,false);k.disc(u,4.352,v,.045,0xffeccb,M.light,null,0,14,-1)
 }
 k.lathe(12.9,4.3,[[.075,4.44],[.075,4.38],[0,4.35]],0xe4e4e1,M.paint,{seg:16})
 // 金の渦文。二つの壁の上端に連ねる。
 for(let i=0;i<6;i++){
   k.raised(4.78+i*1.72,3.97,3.482,1.72,.42,down,ink(R.orn),.018,M.gold,0xa77f4c,3)
   k.raised(4.78+i*1.72,3.97,9.868,1.72,.42,ahead,ink(R.orn),.018,M.gold,0xa77f4c,3)
 }
 k.raised(5.35,2.92,3.482,2.0,.654,down,ink(R.legacy),.04)
 k.raised(6.35,3.02,9.868,2.5,.726,ahead,ink(R.opp),.04)
 // 国土形の地形板。厚みの側面を白く光らせ、映像面には起伏と州名を置く。
 const w=2.62,h=1.42,mu=8.15,my=2.02,s=film(S.map)
 k.plate(fit(kazakh,0,0,w,h),(x,y,d)=>[mu+w/2-x,my+h/2-y,3.48+d],.09,0xffffff,M.screen,0xbfd6d2,M.glow,(x,y)=>[s[0]+s[2]*x/w,s[1]+s[3]*y/h])
 // 操作できる縦型の画面三台と上の絵画灯
 for(const [i,r] of [S.find,S.menu,S.film].entries()){
   const u=[4.95,6.75,8.25][i],v=9.868,b=i?.86:1.04,q=b*490/280,y=1.72
   k.box(u-b/2-.05,u+b/2+.05,y-q/2-.05,y+q/2+.05,v-.075,v,0x0e0f11,M.steel,'+z')
   k.sign(u,y,v-.078,b,q,ahead,film(r),M.screen)
   k.box(u-.05,u+.05,y+q/2+.13,y+q/2+.2,v-.03,v,black,M.steel)
   k.tube([[u,y+q/2+.17,v],[u,y+q/2+.25,v-.14],[u,y+q/2+.2,v-.25]],.012,black,M.steel,8)
   k.tube([[u-.23,y+q/2+.18,v-.26],[u+.23,y+q/2+.18,v-.26]],.024,black,M.steel,10)
   k.quad([u-.21,y+q/2+.157,v-.27],[u+.21,y+q/2+.157,v-.27],[u+.21,y+q/2+.157,v-.25],[u-.21,y+q/2+.157,v-.25],0xffe0a8,M.light,null,[0,-1,0])
 }
 reception(k)
 alem(k,g)
 tent(k,g)
}
function reception(k){
 const [a,b,c,d]=desk,base=[[b,c],[a+.3,c],[a,c+.3],[a,d-.3],[a+.3,d],[b,d]]
 const ring=(o,y0,y1,col,mat)=>{
   const m=[(a+b)/2+.1,(c+d)/2],p=base.map(([u,v])=>[u+(u<b?Math.sign(u-m[0])*o:0),v+Math.sign(v-m[1])*o])
   for(let i=0;i<5;i++){const [e,f]=p[i],[g,h]=p[i+1];k.quad([e,y0,f],[g,y0,h],[g,y1,h],[e,y1,f],col,mat,null,unit2(f-h,g-e))}
   return p
 }
 const unit2=(x,z)=>{const l=-Math.hypot(x,z);return [x/l,0,z/l]}
 ring(-.03,.012,.08,0x141416,M.steel)
 ring(0,.08,.73,bronze,M.gloss);ring(-.012,.73,.755,copper,M.gold);ring(0,.755,.985,bronze,M.gloss);ring(.012,.985,1.0,copper,M.gold)
 const lid=ring(.03,1.0,1.035,0x2b2624,M.gloss)
 for(const y of [1.035,.985])for(const t of [[0,1,2],[0,2,3],[0,3,5],[3,4,5]])for(let i=0;i<1;i++){
   const p=t.map(j=>lid[j]);k.quad([p[0][0],y,p[0][1]],[p[1][0],y,p[1][1]],[p[2][0],y,p[2][1]],[p[2][0],y,p[2][1]],0x2b2624,M.gloss,null,[0,y>1?1:-1,0])
 }
 // 稜の細い銅線
 for(const [u,v] of base.slice(1,5))k.box(u-.006,u+.006,.08,.985,v-.006,v+.006,copper,M.gold)
 k.box(b-.38,b,.68,.71,c+.04,d-.04,0x2f2b29,M.paint);k.box(b-.36,b-.33,.05,.68,c+.04,d-.04,0x211f1e,M.paint)
 k.raised(a,.41,c+1.13,.72,.36,0,ink(R.deskOrn),.022,M.gold,0xc98c4e,4)
 // 足元を照らす帯
 k.box(a-.022,a-.004,.02,.034,c+.3,d-.3,0xffe2b2,M.light)
 for(const v of [6.35,7.15]){
   // 白い背の椅子
   k.lathe(5.2,v,[[.2,.46],[.215,.49],[0,.5]],0xd6d3cc,M.paint,{seg:20})
   k.lathe(5.2,v,[[.2,.5],[.225,.68],[.21,.84],[.2,.845]],0xd6d3cc,M.paint,{seg:14,a0:Math.PI*.55,a1:Math.PI*1.45})
   for(const s of [.8,2.4,4,5.5])k.bar([5.2,.46,v],[5.2+.23*Math.cos(s),.02,v+.23*Math.sin(s)],.018,.018,0x77736c,M.steel)
 }
 for(const v of [5.44,8.1]){k.cyl(3.86,v,.165,.015,.035,black,M.steel,20);k.cyl(3.86,v,.026,.035,.97,black,M.steel,10);k.cyl(3.86,v,.036,.89,.99,0x222326,M.steel,12)}
 // 「入口」の丸い床表示。通路から奥へ読める向き。
 k.sheet(4.35,.018,4.52,.56,.27,0,ink(R.floor))
 const [e,f,m,n]=board
 k.box(e,f,.015,4.4,m,n,0x7b766e,M.paint,'-y')
 k.raised(e,3.06,(m+n)/2,.6,.866,0,ink(R.logo),.035)
 k.raised(e,2.42,(m+n)/2,1.06,.342,0,ink(R.bold),.045)
 k.box(e-.012,e,.98,1.12,m+.07,m+.21,0x35342f,M.paint)
 for(const x of [m+.108,m+.172])for(const y of [1.02,1.08])k.box(e-.016,e-.012,y-.02,y+.02,x-.02,x+.02,0xb9b5ad,M.paint)
}
// 臓器の体外保存装置。自立壁と平行に置かれ、白い殻が入口側、太い取手が奥側を向く。
function alem(k,g){
 const [,f]=board,cu=f+.44,cv=6.76,a=.42,b=.29
 // x=取手側、z=壁から離れる側
 const at=(x,y,z)=>[cu+z,y,cv+x],box=(x0,x1,y0,y1,z0,z1,col,m=M.paint,skip)=>k.box(cu+z0,cu+z1,y0,y1,cv+x0,cv+x1,col,m,skip)
 k.sign(f+.052,2.0,6.75,1.74,.68,back,film(S.alem),M.screen)
 k.box(f,f+.05,1.6,2.4,5.82,7.68,0x101114,M.steel)
 k.raised(f,3.2,7.02,.78,.25,back,ink(R.lives),.035)
 const n=36,body=Array.from({length:n},(_,i)=>{const q=i/n*tau,x=Math.cos(q),z=Math.sin(q),p=2/5;return [a*Math.sign(x)*Math.abs(x)**p,b*Math.sign(z)*Math.abs(z)**p]})
 const band=(y0,y1,s0,s1,col,mat)=>{for(let i=0;i<n;i++){const p=body[i],q=body[(i+1)%n],l=Math.hypot(q[1]-p[1],q[0]-p[0])||1;k.quad(at(p[0]*s0,y0,p[1]*s0),at(q[0]*s0,y0,q[1]*s0),at(q[0]*s1,y1,q[1]*s1),at(p[0]*s1,y1,p[1]*s1),col,mat,null,y0===y1?[0,1,0]:[-(q[0]-p[0])/l,0,(q[1]-p[1])/l])}}
 band(.1,.17,.93,1,0xc9c7c1,M.paint);band(.17,.56,1,1,0x202226,M.gloss);band(.56,.79,1,1,white,M.paint);band(.79,.79,1,.9,white,M.paint);band(.79,.75,.9,.88,0xd8d5cc,M.paint);band(.75,.75,.88,0,0xc9c7c0,M.model)
 for(const s of [-1,1])box(-a+.12,-a+.27,.17,.57,s*(b-.002)-.006,s*(b-.002)+.006,white)
 for(const s of [-1,1])for(const t of [-1,1]){const c=at(s*.29,0,t*.2);k.cyl(c[0],c[2],.05,.012,.1,0x1b1c1e,M.paint,12)}
 // 太い取手と銘板。後ろ側にも低い取手が出る。
 k.tube([at(a-.04,.63,-b+.02),at(a+.12,.655,-b+.03),at(a+.175,.665,-b+.1),at(a+.175,.665,b-.1),at(a+.12,.655,b-.03),at(a-.04,.63,b-.02)],.027,white,M.paint,12)
 k.tube([at(-a+.03,.7,-.16),at(-a-.1,.71,-.14),at(-a-.1,.71,.14),at(-a+.03,.7,.16)],.022,white,M.paint,10)
 box(a-.002,a+.008,.69,.75,-.13,.13,0x9da0a2,M.steel);for(let i=0;i<4;i++)box(a+.008,a+.011,.703,.738,.075-i*.05-.016,.075-i*.05+.014,0x26282b)
 // 覆い。断面は肩の丸い門形で、殻から取手側へ弧を描いて低くなる。
 const nx=16,ns=14,top=x=>.7*Math.pow(Math.max(0,1-Math.pow((x+a)/(2*a),2.7)),.52),shape=(i,j)=>{
   const x=-a*.94+(2*a*.93)*i/nx,q=Math.PI*j/ns,c=Math.cos(q),z=Math.sin(q);return [x,.79+Math.max(.004,top(x))*Math.pow(z,.5),.268*Math.sign(c)*Math.pow(Math.abs(c),.5)]
 }
 const shellUntil=4
 for(const [t,i0,i1,col,mat] of [[k,0,shellUntil,0xe9e5da,M.paint],[g,shellUntil,nx,0xf2f6f7,M.print]]){
   const ids=[]
   for(let i=i0;i<=i1;i++){ids.push([]);for(let j=0;j<=ns;j++){
     const p=shape(i,j),A=shape(Math.min(nx,i+.1),j),B=shape(i,Math.min(ns,j+.1)),C=shape(i,Math.max(0,j-.1)),e=[A[0]-p[0],A[1]-p[1],A[2]-p[2]],h=[B[0]-C[0],B[1]-C[1],B[2]-C[2]]
     let m=unit([e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]]);if(!(Math.hypot(...m)>.9))m=[0,1,0]
     ids.at(-1).push(t.vert(at(...p),[m[2],m[1],m[0]],col,mat))
   }}
   for(let i=0;i<i1-i0;i++)for(let j=0;j<ns;j++)t.join(ids[i][j],ids[i+1][j],ids[i+1][j+1],ids[i][j+1])
 }
 // 殻の縁と内側の壁、黒い留め具
 const rim=Array.from({length:ns+1},(_,j)=>shape(shellUntil,j));for(let j=0;j<ns;j++){const c=at(rim[0][0],.79,0);k.quad(c,at(...rim[j]),at(...rim[j+1]),c,0xdcd8cc,M.paint,null,[0,0,1])}
 k.tube(rim.map(p=>at(...p)),.009,0xf1eee6,M.paint,6,false)
 for(const s of [-.1,.1])for(const [y,l] of [[1.33,.06],[1.25,.045],[1.18,.03]])k.bar(at(rim[0][0]+.008,y,s-l),at(rim[0][0]+.008,y-.04,s+l*.2),.012,.006,0x2a2c2f,M.paint)
 // 斜めに起こした透明の受け皿。上に赤い模型、周りに青い布が覗く。
 const T0=[.02,1.06,0],up=[-.62,.785],nr=[.785,.62],tray=(p,q,h=0)=>at(T0[0]+up[0]*q+nr[0]*h,T0[1]+up[1]*q+nr[1]*h,p)
 k.quad(tray(-.17,-.21),tray(.17,-.21),tray(.17,.21),tray(-.17,.21),0x9fc3d6,M.model)
 for(const h of [0,.055])for(const s of [1,.86])k.tube([[-.12,-.21],[.12,-.21],[.17,-.16],[.17,.16],[.12,.21],[-.12,.21],[-.17,.16],[-.17,-.16],[-.12,-.21]].map(([p,q])=>tray(p*s,q*s,h)),.0085,0xdde4e4,M.model,6,false)
 const lump=(p,q,h,r,w,l,col)=>{const c=tray(p,q,h),R=8;let last;for(let i=0;i<=R;i++){const e=-Math.PI/2+Math.PI*i/R,row=[];for(let j=0;j<=14;j++){const o=j/14*tau,d=[Math.cos(e)*Math.cos(o),Math.sin(e),Math.cos(e)*Math.sin(o)];row.push(k.vert([c[0]+d[0]*r,c[1]+d[1]*w,c[2]+d[2]*l],unit([d[0]/r,d[1]/w,d[2]/l]),col,M.model))}if(last)for(let j=0;j<14;j++)k.join(last[j],last[j+1],row[j+1],row[j]);last=row}}
 lump(0,-.07,.012,.14,.045,.1,0x2f79b8);lump(.07,-.13,.012,.07,.03,.06,0x3a86c2);lump(-.08,-.02,.012,.06,.035,.07,0x2a6ca8)
 lump(.0,.09,.045,.055,.062,.085,0x7e2430);lump(.035,.05,.045,.04,.048,.05,0x8d2c38);k.tube([tray(-.02,.16,.05),tray(-.03,.2,.09),tray(-.075,.2,.08)],.013,0xb78a84,M.model,7)
 // 皿を支える白い部材、蛇腹の管、受けの円筒
 k.quad(at(-.2,.76,-.19),at(-.2,.76,.19),at(-.14,1.17,.15),at(-.14,1.17,-.15),0xe6e4dc,M.paint);for(const s of [-1,1])k.quad(at(-.2,.76,s*.19),at(.1,.76,s*.19),at(.12,.93,s*.17),at(-.14,1.17,s*.15),0xe0ded6,M.paint)
 for(const s of [-1,1])k.tube(Array.from({length:19},(_,i)=>at(-.1+.02*i*.6,.8+.012*i,s*(.215-.002*(i%2)))),Array.from({length:19},(_,i)=>i%2?.024:.018),0xd6d6d1,M.model,9)
 for(const [x,z,r,h,col] of [[.17,.0,.045,.17,0xd9d8cf],[.27,.1,.032,.1,0xcfc9b4],[.27,-.1,.032,.1,0xcfc9b4]]){const c=at(x,0,z);k.cyl(c[0],c[2],r,.752,.752+h,col,M.model,14)}
 for(let i=0;i<5;i++){const z=-.16+i*.08;k.tube([at(.1,.95,z),at(.2,.9+.015*(i%2),z+.02),at(.3,.8,z*.8),at(.34,.756,z*.7)],.0085,0xe9e8e2,M.model,6)}
}
// 白布の天幕。外は焦茶の角文、内は木の菱格子と曲がった垂木、頂部は光る輪。
function tent(k,g){
 const {u,v,from,to}=yurt,r=3,a=to,z=from+tau,seg=52
 const add=(q,s,y)=>{const [m,n]=k.polar(u,v,s,q);return [m,y,n]}
 k.lathe(u,v,[[r,.015],[r,2.62]],white,M.felt,{seg,a0:a,a1:z});k.lathe(u,v,[[r-.07,.015],[r-.07,2.5]],cloth,M.canvas,{seg,a0:a,a1:z,inside:true,uv:[-1,-1,-1,-1]})
 for(const q of [a,z]){k.tube([add(q,r-.035,.015),add(q,r-.035,2.62)],.05,white,M.felt,10);k.tube([add(q+(q===a?.02:-.02),r-.1,.015),add(q+(q===a?.02:-.02),r-.1,2.5)],.024,wood,M.wood,8)}
 const rep=(rect,rows,count,q0,q1,s)=>{const [x,y,w,h]=ink(rect);for(let i=0;i<count;i++)k.lathe(u,v,rows,0xffffff,M.canvas,{seg:s,a0:q0+(q1-q0)*i/count,a1:q0+(q1-q0)*(i+1)/count,uv:[x,y+h,x+w,y]})}
 rep(R.foot,[[r+.012,.03],[r+.012,.48]],6,a,z,9)
 rep(R.yurt,[[r+.1,2.6],[r-.06,3.28]],6,0,tau,12)
 rep(R.valance,[[r+.085,2.36],[r+.105,2.62]],7,0,tau,10)
 k.lathe(u,v,[[r-.06,3.28],[2.2,3.66],[1.4,3.94],[.84,4.08]],white,M.felt,{seg:48});k.lathe(u,v,[[r-.07,2.45],[r-.13,2.72],[2.62,3.06],[2.0,3.46],[1.4,3.78],[.8,4.02]],cloth,M.canvas,{seg:48,inside:true,uv:[-1,-1,-1,-1]})
 for(let i=0;i<30;i++){const q=i/30*tau+.05;k.tube([add(q,2.89,2.4),add(q,2.83,2.72),add(q,2.58,3.05),add(q,1.97,3.45),add(q,1.38,3.76),add(q,.8,4.0)],.0145,wood,M.wood,5,false)}
 for(const y of [2.4])k.tube(Array.from({length:49},(_,i)=>add(a+(z-a)*i/48,2.88,y)),.022,wood,M.wood,6)
 k.tube(Array.from({length:Math.ceil((to-from)*12)+1},(_,i,)=>add(from+(to-from)*Math.min(1,i/Math.ceil((to-from)*12)),2.93,2.6)),.03,wood,M.wood,6)
 // 光る頂部。三本ずつの弧が直交し、端に短い受け桟が付く。
 k.tube(Array.from({length:49},(_,i)=>add(i/48*tau,.8,4.03)),.034,0xfff8ec,M.light,8,false);k.tube(Array.from({length:49},(_,i)=>add(i/48*tau,.86,4.05)),.045,0xd8d4cb,M.paint,6,false)
 for(const d of [.55,.55+Math.PI/2])for(const s of [-1,0,1])k.tube(Array.from({length:13},(_,i)=>{const x=(i/6-1)*Math.sqrt(.64-(.17*s)**2),y=4.06+.25*(1-x*x/.64),e=.17*s;return [u+x*Math.cos(d)-e*Math.sin(d),y,v+x*Math.sin(d)+e*Math.cos(d)]}),.013,0xfff8ec,M.light,6)
 for(const d of [.55,.55+Math.PI/2])for(const x of [-.46,.46])k.bar([u+x*Math.cos(d)-.22*Math.sin(d),4.225,v+x*Math.sin(d)+.22*Math.cos(d)],[u+x*Math.cos(d)+.22*Math.sin(d),4.225,v+x*Math.sin(d)-.22*Math.cos(d)],.022,.03,0xf3ede1,M.light)
 // 奥の曲面映像と両側の菱格子
 const c=Math.PI+(from+to)/2,half=.96,[x,y,w,h]=film(S.yurt)
 k.lathe(u,v,[[2.8,.3],[2.8,2.36]],0xffffff,M.screen,{seg:36,a0:c+half,a1:c-half,uv:[x+w*.13,y+h,x+w*.91,y]})
 for(const e of [.27,2.38])k.tube(Array.from({length:25},(_,i)=>add(c-half+2*half*i/24,2.8,e)),.014,wood,M.wood,5)
 for(const [p,q] of [[a+.04,c-half-.02],[c+half+.02,z-.04]]){
   const n=Math.round((q-p)*2.84/.2),y0=.12,y1=2.3
   for(let i=-9;i<=n;i++)for(const s of [-1,1]){
     // 上下に掛かる斜材を、格子の範囲で切る
     const pts=[];for(let j=0;j<=6;j++){const e=j/6,m=s>0?p+(q-p)*(i+9*e)/n:p+(q-p)*(i+9*(1-e))/n;if(m>=p-.001&&m<=q+.001)pts.push(add(m,2.86-(s>0?.012:0),y0+(y1-y0)*e))}
     if(pts.length>1)k.tube(pts,.0115,wood,M.wood,4,false)
   }
   for(const m of [p,q,(p+q)/2])k.tube([add(m,2.83,.03),add(m,2.83,2.4)],.017,wood,M.wood,6)
   // 格子に掛かる細い案内端末
   const m=p+(q-p)*(p===a+.04?.72:.28),o=add(m,2.79,1.38),t=m
   k.turned(o[0],o[1],o[2],.17,.34,.03,t+Math.PI/2,0xf0efea,M.paint)
   const f=[Math.cos(t),Math.sin(t)]
   k.sign(o[0]+f[0]*.017,1.39,o[2]+f[1]*.017,.13,.24,t+Math.PI,film([S.menu[0]+20,S.menu[1]+100,240,390]),M.screen)
 }
 // 投影機二台。口のある黒い箱を垂木から吊る。
 for(const q of [.95,-.6]){
   const p=add(q,1.75,3.2);k.turned(p[0],p[1],p[2],.46,.17,.4,q,0x101113,M.steel);const e=add(q,1.5,3.18),d=add(q,1.36,3.16);k.tube([e,d],.055,0x191a1d,M.steel,12);k.bar([p[0],3.28,p[2]],[p[0],3.62,p[2]],.03,.03,black,M.steel)
 }
 k.lathe(u,v,[[2.93,.017],[0,.017]],0x1d1e21,M.gloss,{seg:40})
}
