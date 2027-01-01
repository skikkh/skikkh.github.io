// 立体模型と月面の展示壁。回収した画像の画素を配信に使わない。
// とらすず日記（高度別の観測機器）、NAKO（SLS・高度）、Travel Watch（望遠鏡）。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'

const tau=2*Math.PI
const ice=0xe7f3ff,ink=0x152343,steel=0xbac7d9
export const mural=`
vec3 mural11(vec2 uv){
 vec2 sky=uv*vec2(1.297,1.);
 vec2 earth=(sky-vec2(0.,.485))/.298;
 float r=length(earth);
 float rim=exp(-19.*abs(r-1.));
 vec3 color=.44*stars11(sky*1.44)+vec3(.03,.22,.66)*rim;
 if(r<1.){
   float h=sqrt(max(.0,1.-r*r));
   vec3 N=vec3(earth,h);
   vec2 xy=earth*(.98+.02*h);
   vec2 tile=vec2(261.,256.)+vec2(xy.x,-xy.y)*247.;
   vec3 coast=texture2D(panels11,vec2(tile.x/1536.,1.-tile.y/1024.)).rgb;
   vec2 p=earth*9.2+h*vec2(1.3,-1.8);
   float flow=cloud11(.47*p);
   float bank=cloud11(p+flow*vec2(1.,1.54));
   float haze=cloud11(2.85*p-3.*flow);
   float land=smoothstep(.23,.71,coast.r+.14*(haze-.5));
   vec3 base=mix(vec3(.006,.072,.285),vec3(.097,.194,.123)*(.57+flow),land);
   float day=dot(N,normalize(vec3(.81,.42,.31)));
   float l=smoothstep(-.27,.31,day);
   float fog=smoothstep(.51,.86,.69*bank+.31*haze);
   color=mix(base,vec3(1.1,1.2,1.28),fog)*(.044+.43*l+.76*max(0.,day));
   color+=vec3(.96,.91,.825)*pow(max(0.,dot(N,normalize(vec3(.672,.473,.72)))),9.);
   color+=vec3(1.,.66,.32)*.65*land*(1.-l)*smoothstep(.6,.735,haze)*step(.56,rnd11(floor(earth*128.)));
   color+=vec3(.028,.18,.41)*pow(r,7.)+.72*rim*vec3(.25,.52,.95);
 }else if(uv.y<-.157){
   // 岩の陰は左下へ。地平線の低い山並みと手前の細かい砂を別の縮尺で作る。
   float y=uv.y+.176;
   float ridge=.053*cloud11(vec2(sky.x*6.,.73))-.046;
   if(y<ridge){
     vec2 p=vec2(sky.x*5.,-y*16.)/(.43-y*.73);
     float q=cloud11(p*1.7);
     float m=cloud11(p*vec2(6.,7.)+.74*q);
     float g=cloud11(vec2(p.x*2.,p.y*5.)+1.2*q);
     float slope=smoothstep(.21,.73,.68*g+.51*m-.29*q);
     float grey=.13+.65*slope+.17*m;
     grey*=.8+.26*step(.342,q);
     grey*=.64+.46*smoothstep(.19,.54,m);
     float shadow1=1.-smoothstep(.0,.072,abs(abs(sky.x+.066)-.635)+abs(y+.735)*.81);
     color=vec3(.79,.87,1.)*grey*grey*(1.-shadow1*.81);
   }
 }
 return color;
}
`

// 一枚に収める。地球の陸地は撮影面から北米と中央アメリカのおおよその輪郭を取る。
export function captions(){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=1024
  const c=pen(canvas.getContext('2d'),letters)
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const text=(msg,x,y,n,max,col='#f5fcff')=>{
    c.font='bold '+n+'px Arial,"Hiragino Sans",sans-serif'
    c.fillStyle=col;c.fillText(msg,x,y,max)
  }
  function draw(points,col,w=0){
    c.beginPath()
    for(const q of points)c.lineTo(...q)
    if(!w){c.closePath();c.fillStyle=col;c.fill()}
    else{c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  }
  rect(0,0,1536,1024,'#090f23')
  const light='#f1f5ff',dim='#9fc9ed'
  draw([[19,141],[71,80],[163,22],[286,22],[380,35],[406,72],[371,86],[382,108],[348,122],[370,145],[341,157],[311,150],[327,164],[297,181],[297,196],[275,217],[270,240],[278,260],[267,257],[254,235],[222,230],[213,244],[218,264],[233,271],[261,259],[243,276],[247,289],[272,297],[280,311],[297,317],[292,326],[269,312],[244,298],[224,297],[204,278],[184,238],[167,216],[175,248],[151,217],[142,188],[147,155],[124,138],[129,119],[107,94],[92,98],[74,121],[45,135]],light)
  draw([[294,317],[327,309],[358,319],[382,345],[408,354],[434,366],[407,401],[400,429],[360,467],[349,443],[344,409],[315,393],[286,355]],light)
  draw([[245,68],[261,123],[290,130],[285,91]],'#101126')
  draw([[339,17],[389,12],[447,49],[399,79]],light)
  for(const [x,y,w,h]of [[526,0,503,566],[1035,0,501,566]]){
    const g=c.createLinearGradient(x,y,x+w,y+h)
    g.addColorStop(0,'#202355');g.addColorStop(.58,'#101531');g.addColorStop(1,'#1f1743')
    rect(x,y,w,h,g)
  }
  text('SPACE LAUNCH SYSTEM (SLS)',547,54,30,437)
  text('スペースローンチシステム（SLS）',547,83,22,438)
  const lines=(x,y,w,n)=>{/* 読めない行。文字に見せかけないため描かない（未確認） */}
  lines(547,108,430,4);lines(547,158,430,3)
  for(let j=0;j<6;j++){
    const x=586+j%3*154,y=341+Math.floor(j/3)*164
    draw([[x-6,y],[x-6,y-68],[x,y-103-j*3],[x+6,y-68],[x+6,y],[x-6,y]],dim,1.9)
    for(const s of [-1,1])rect(x+10*s-2,y-58,4,58,dim)
    lines(x+20,y-85,71,4)
    draw([[x-10,y+8],[x+60,y+8]],dim,1)
  }
  // ロケットの図の名札。会期の写真で読めた物だけ。高さの数字と残りの札は未確認。
  for(const [x,y,kind,en] of [[586,341,'1','CREW'],[740,341,'1','CARGO'],[894,341,'1B','CREW'],[740,505,'2','CREW']]){text('SLS BLOCK '+kind,x-22,y+23,10,90,light);text(en,x-22,y+34,10,90,light)}
  for(const [msg,x,y] of [['Launch Abort System',606,248],['Orion Crew Module',606,270],['Exploration Upper',914,248],['Stage',914,259],['Exploration Upper',760,412],['Stage',760,423],['Interstage',606,446],['インターステージ',606,458]])text(msg,x,y,9,112,light)
  text('ALTITUDES OF OBSERVATION',1057,44,27,455)
  text('観測高度',1057,75,23,390)
  lines(1057,96,413,4)
  draw([[1173,161],[1173,524]],dim,2)
  for(let j=0;j<7;j++){
    const y=176+50*j
    draw([[1080,y],[1386,y]],'#a8d5f6',1.1)
    lines(1185,y+7,146,2)
    c.beginPath();c.arc(1430,y,20,0,tau);c.lineWidth=1.4;c.strokeStyle=dim;c.stroke()
  }
  // 交流展示終端と右棟の参加案内。上から下へ読む列は写真と同じ縦組み。
  rect(0,515,512,507,'#070911')
  const words=['IMAGINE','WHAT','WE CAN','CREATE','TOGETHER!']
  words.forEach((s,i)=>text(s,44,610+i*79,76,427,i===3?'#639cff':light))
  rect(522,578,490,439,'#080d21')
  text('JOIN',552,775,182,396);text('US!',552,948,181,351)
  rect(1016,579,126,440,'#101233')
  Array.from('一緒に参加しよう！').forEach((s,i)=>text(s,1054,625+i*46,41,48,'#778eee'))
  // 題字は実写で識別できたものだけ。図の名札は会期の写真で読めた4つ。
  rect(1156,576,376,442,'#171839')
  text('JAMES WEBB SPACE',1174,613,29,319)
  text('TELESCOPE DIAGRAM',1174,645,26,318)
  text('ジェイムズ・ウェッブ宇宙望遠鏡の図',1174,677,18,325)
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if((a||b)&&Math.abs(a+b)<3){
    const x=1384+17*a,y=774+19.64*(b+.5*a)
    draw(Array.from({length:7},(_,j)=>[x+11.3*Math.cos(j*tau/6),y+11.3*Math.sin(j*tau/6)]),light,1.1)
  }
  draw([[1278,767],[1387,717],[1387,836],[1278,767],[1371,798]],light,1.8)
  draw([[1196,834],[1358,817],[1499,836],[1368,858],[1196,834]],light,2)
  for(const [msg,x,y] of [['Primary Mirror',1432,716],['主鏡',1432,729],['Secondary Mirror',1172,742],['副鏡',1172,755],['Multi-layer',1172,782],['Sunshield',1172,793],['多層サンシールド',1172,806],['Trim Flap',1450,790],['トリムフラップ',1450,803]])text(msg,x,y,11,x>1400?78:104,light)
  text('James Webb',1180,977,18,134);text('Hubble',1390,977,18,118)
  for(const x of [1250,1424]){
    c.beginPath();c.arc(x,916,40,0,tau)
    const g=c.createLinearGradient(x-23,889,x+19,952)
    g.addColorStop(0,'#1c3970');g.addColorStop(.55,'#c67c75');g.addColorStop(1,'#404796')
    c.fillStyle=g;c.fill()
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  return map
}

export function observation(p,ring,panel){
  const {beam,globe,quad,box}=p
  const x=-8.09,d=59.04
  // 台面には海と岸の境。船体は先端を細くし、反射鏡の焦点に受信器を置く。
  beam([x,4.65,d],[x,5.7,d],.784,ink,0,28)
  ring(p,(a,b)=>[x+a,5.721,d+b],.791,0xffddbf,.037,1,40)
  panel(p,(a,b)=>[x+a,5.712,d+b],1.53,1.53,31)
  const ship=(a,y,t)=>[x-.305+a+t*.26,5.725+y,d+t-.26*a]
  for(let j=0;j<8;j++){
    const t=j*.085-.34,u=t+.085
    const width=q=>.077*(1-.94*Math.pow(Math.max(0.,q/.34),3))
    for(const s of [-1,1]){
      quad(ship(s*width(t),.056,t),ship(s*width(u),.056,u),ship(0,.004,u),ship(0,.004,t),0x57677c,27)
      quad(ship(0,.055,t),ship(0,.055,u),ship(s*width(u),.056,u),ship(s*width(t),.056,t),steel,27)
    }
  }
  for(const [z,h,w]of [[-.17,.11,.113],[-.055,.18,.104],[.051,.125,.1],[.18,.084,.07]])
    box(...ship(0,h*.5,z),w,h,.089,steel,27)
  beam(ship(0,.17,-.06),ship(.006,.31,-.06),.006,ice)
  beam(ship(-.041,.263,-.06),ship(.041,.263,-.06),.008,ink)
  const dish=(a,h,b)=>[x+.28+a,5.73+h,d-.16+b]
  beam(dish(0,0,0),dish(0,.258,0),.027,steel)
  const rim=(t,r)=>dish(r*Math.cos(t),.246+r*r*2-.50*r*Math.sin(t),r*Math.sin(t)*.87)
  for(let j=0;j<24;j++){
    const a=j*tau/24,b=(j+1)*tau/24
    quad(rim(a,0),rim(b,0),rim(b,.19),rim(a,.19),ice,27)
    if(!(j%8))beam(rim(a,.179),dish(0,.485,.11),.005,steel)
  }
  globe(...dish(0,.485,.11),.031,steel)
  const aircraft=(a,h,b)=>[x+a*.81+b*.59,6.43+h,d+b*.81-a*.59]
  beam(aircraft(0,0,-.32),aircraft(0,0,.36),.036,ice,27,12)
  globe(...aircraft(0,0,.363),.037,ice,27,10)
  for(const s of [-1,1]){
    quad(aircraft(0,0,.132),aircraft(.641*s,.073,-.04),aircraft(.641*s,.075,-.095),aircraft(0,0,-.04),ice,27)
    quad(aircraft(0,0,-.22),aircraft(.15*s,.021,-.33),aircraft(.15*s,.021,-.37),aircraft(0,0,-.31),steel,27)
    beam(aircraft(.207*s,-.015,.122),aircraft(.207*s,-.015,-.093),.029,steel,27,9)
  }
  quad(aircraft(0,0,-.17),aircraft(0,.123,-.32),aircraft(0,.117,-.363),aircraft(0,0,-.32),ice,27)
  for(const [dx,dz,h]of [[0,0,6.42],[.33,.22,7.29],[-.35,-.15,7.9]]){
    beam([x+dx,h,d+dz],[x+dx,8.71,d+dz],.005,steel)
    if(h===7.29){
      const canopy=(i,r,y)=>[x+dx+r*Math.cos(tau*i/20),h+y,d+dz+r*Math.sin(tau*i/20)]
      const profile=[[0,.187],[.144,.154],[.204,.055],[.19,-.041],[.057,-.202],[.015,-.238]]
      for(let i=0;i<20;i++)for(let j=1;j<profile.length;j++){
        const a=profile[j-1],b=profile[j]
        quad(canopy(i,...a),canopy(i+1,...a),canopy(i+1,...b),canopy(i,...b),i%2?0xdddaca:0xf3efe4,27)
      }
      beam([x+dx,h-.17,d+dz],[x+dx,h-.272,d+dz],.022,steel)
    }else if(h===7.9){
      box(x+dx,h,d+dz,.173,.143,.206,steel,27)
      for(const s of [-1,1]){
        box(x+dx+s*.289,h,d+dz,.397,.024,.177,0x576d99,27)
        for(let n=0;n<6;n++)box(x+dx+s*(.119+.062*n),h+.014,d+dz,.008,.02,.178,ice)
      }
    }
  }
  // 高度表示の最上部。NAKOの見上げ写真に写る構体と平行なパネル群。
  const orbit=(i,j,h=0)=>[x+.052+.707*(i-j),8.329+h+.21*i,d+.707*(i+j)]
  beam(orbit(-.548,0),orbit(.548,0),.022,ice,27,8)
  beam(orbit(0,-.273),orbit(0,.279),.051,ice,27,10)
  for(const side of [-1,1]){
    beam(orbit(side*.187,-.103),orbit(side*.187,.103),.033,steel,27,8)
    for(const h of [-1,1])for(const offset of [.301,.415]){
      const at=(a,b)=>orbit(offset*side+a,b*h,.012+.21*b)
      quad(at(-.047,.034),at(.047,.034),at(.047,.291),at(-.047,.291),0x64788f,27)
      for(const j of [-1,1])beam(at(j*.048,.031),at(j*.048,.292),.004,ice,0,4)
      for(let j=0;j<4;j++)beam(at(-.048,.034+j*.085),at(.048,.034+j*.085),.003,steel,0,4)
    }
    beam(orbit(.31*side,0),[x+.052+.219*side,8.721,d+.219*side],.004,steel)
  }
  for(const z of [-.797,.797]){
    for(const a of [-.91,.91])beam([x+a,4.57,d+z],[x+a,5.82,d+z],.021,steel)
    for(const h of [5.34,5.82])beam([x-.91,h,d+z],[x+.91,h,d+z],.018,steel)
  }
}

// 18枚の六角鏡、三脚で支持した副鏡、五層の遮熱膜。
export function webbhall(p,ring,panel){
  const x=-11.61,d=60.92
  const V=(a,b,c)=>[x+.57*a+.822*c,5.77+b,d+.822*a-.57*c]
  const {beam,quad}=p
  beam(V(0,-1.33,0),V(0,-.24,0),.153,ink)
  ring(p,(a,b)=>V(a,-1.16-.099*(.822*a-.57*b),b),.712,0xffb744,.021,1,28)
  for(let i=0;i<5;i++){
    const h=-.145+i*.019
    const f=(a,b)=>V(a,h+.072*a*a+.14*b*b,b)
    for(let s of [-1,1]){
      quad(f(0,-.68),f(.505*s,-.13),f(.482*s,.33),f(0,.74),i%2?0x9496b2:0xe7c5ac,27)
      beam(f(0,-.68),f(.505*s,-.13),.006,steel)
      beam(f(.482*s,.33),f(0,.74),.006,steel)
    }
  }
  beam(V(0,-.12,-.09),V(0,.35,-.095),.065,steel)
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
    if(!(a||b)||Math.abs(a+b)>2)continue
    const at=(i,r)=>V(.139*a+r*Math.cos(i*tau/6),.398+.16*(b+a*.5)+r*Math.sin(i*tau/6),-.088+(.006*a*a))
    for(let j=0;j<6;j++){
      quad(at(j,0),at(j,.09),at(j+1,.09),at(j,0),[0xd19036,0xf7c15a,0xb17d42,0xffdf85][(a+2*b+8)%4],32)
      beam(at(j,.092),at(j+1,.092),.0033,steel,0,4)
    }
  }
  for(const a of [Math.PI/2,-Math.PI/6,Math.PI*7/6])beam(V(.355*Math.cos(a),.398+.355*Math.sin(a),-.075),V(0,.398,.57),.012,0xb17e41)
  beam(V(0,.398,.517),V(0,.398,.571),.06,ink,0,10)
  ring(p,(a,b)=>V(a,2.87-.099*(.822*a-.57*b),b),.69,0xffb22f,.025,1,26)
  panel(p,(u,v)=>[-12.342,6.31+v,60.07+u],1.09,1.37,30,ice,[1156,576,376,442])
  // 右壁のSLS、対面の観測高度の図。
  panel(p,(u,v)=>[-5.67-u,6.91+v,56.344],1.8,2.82,30,ice,[526,0,503,566])
  panel(p,(u,v)=>[-8.09+u,6.61+v,61.81],2.19,2.93,30,ice,[1035,0,501,566])
  const px=-5.8,pz=57.12
  for(const s of [-1,1]){
    const X=px+.284*s
    for(const h of [5.50,5.61,6.02,6.42,6.81,6.97])
      ring(p,(a,b)=>[X+a,h,pz+b],.083,0x797980,.007,27,14)
    beam([X,5.41,pz],[X,5.555,pz],.108,steel,27,16)
    beam([px+.052*s,5.59,pz+.201],[px+.052*s,7.56,pz+.201],.009,0xb67b51,27)
  }
  for(const h of [6.84,7.45,7.57,7.74,7.91,8.34])
    ring(p,(a,b)=>[px+a,h,pz+b],h<7.75?.21:.117,h<7.75?0xd79965:0x8494a4,.007,27,19)
}

// 展示窓は平行な壁に線を引いた形ではなく、客席を囲う斜めの枠と段付きの光源。
export function portals(p,ring,panel){
  const {beam,quad}=p
  const cx=-12
  function disc(F,r,c,k=0,n=32){
    for(let j=0;j<n;j++){
      const at=(i,d)=>F(Math.cos(i*tau/n)*d,Math.sin(i*tau/n)*d)
      quad(at(j,0),at(j,r),at(j+1,r),at(j+1,0),c,k)
    }
  }
  for(const s of [-1,1]){
    const face=(u,v,z=0)=>[cx+s*(4.61-.251*u-.968*z),6.52+v,68.48+.968*u-.251*z]
    const at=(z)=>(u,v)=>face(-s*u,v,z)
    panel(p,at(-.057),5.79,5.61,34)
    panel(p,at(.01),4.27,4.27,5)
    for(let i=0;i<64;i++){
      const q=(r,h,k)=>face(r*Math.sin((i+k)*tau/64),r*Math.cos((i+k)*tau/64),h)
      for(const [a,b,y,h,col,kind] of [[2.134,2.134,.004,.146,0x191f75,0],[2.134,2.312,.146,.155,0x4179fc,33],[2.31,2.342,.155,.157,0x95caff,1],[2.34,2.57,.155,.224,0x18125c,0],[2.57,2.594,.224,.224,0xbcb6ff,1],[2.59,2.73,.224,.179,0x2b297f,0],[2.731,2.751,.179,.179,0x787fff,1]])
        quad(q(a,y,0),q(a,y,1),q(b,h,1),q(b,h,0),col,kind)
    }
    for(const [a,b,r]of [[1.96,1.27,.59],[2.29,-.26,.43],[-1.97,-1.29,.64]]){
      const circle=(u,v)=>face(a+u,b+v,.301)
      disc(circle,r,0x252376)
      ring(p,circle,r,0x638cfa,.022,1,24)
    }
    beam(face(-2.86,-2.76,.054),face(2.79,-2.76,.054),.022,0x789cff,1)
  }
  for(const [x,h,r]of [[.11,4.132,.762],[1.253,3.12,.494],[-1.21,2.50,.461]]){
    const circle=(u,v)=>[cx+x+u,3.7+h+v,72.24]
    disc(circle,r,0x18166f)
    ring(p,circle,r,0x595cea,.019,1,32)
  }
  for(const r of [2.87,4.39]){
    ring(p,(a,b)=>[cx+a,9.388,67.24+b],r,0x839cff,.022,1,52)
  }
  for(const [x,d,r,y]of [[-12.4,68.61,1.17,8.94],[-14.3,66.11,1.07,9.11],[-9.9,66.02,.91,8.93],[-11.51,64.4,.7,8.77],[-14.42,70.15,.76,8.89],[-9.34,70.66,.67,9.04]]){
    const mirror=(a,b)=>[x+a,y,d+b]
    panel(p,mirror,r*2,r*2,35)
    ring(p,mirror,r,0x9d9ce6,.012,0,24)
    beam([x,y,d],[x,9.53,d],.018,ink)
  }
}

// 導入の明かりは短い白の発光部と乳白のカバー、裏側の黒い取付ベース。
// 右の開口は避ける。光が走る時間順序は映像の位相が定まるまで固定する。
export function entryLights(p,panel){
  const {box,beam}=p
  const ox=-10.695,top=3.82
  for(let j=-2;j<=2;j++){
    for(const side of [-1,0,1]){
      const x=ox+(side?1.116*side:j*.356),y=side?2.38+.4*j:3.774
      const back=x+side*.023,cap=y+(side?0:.025)
      const a=side<0?32.18:29.935,b=38.61-1.527*((j+2)%3)
      const t=a+(b-a)*(.21+.159*((j+3*side+8)%4))
      const strip=(u,v,w,h,col,k,x0=x,y0=y)=>box(x0,y0,(u+v)/2,w,h,v-u,col,k)
      strip(a-.04,b+.04,side?.044:.07,side?.07:.044,0x1b2132,0,back,cap)
      strip(a,b,side?.023:.048,side?.048:.023,0x758ffc,1)
      strip(t,t+.705,side?.026:.05,side?.05:.026,0xf8f7ff,1,x-.005*side,y-(side?0:.005))
    }
  }
  for(const side of [-1,1]){
    for(const d of [35.3,39.68]){
      const x=ox+side*.824
      box(x,top-.013,d,.166,.021,1.21,0x8792ac)
      for(const i of [-1,0,1])box(x+.043*i,top-.026,d,.029,.008,1.166,0x0a1021)
    }
    const x=ox+side*1.092,d=side>0?35.32:38.07
    box(x,top-.054,d,.055,.093,.085,steel)
    box(x,top-.147,d,.145,.147,.151,0x161825)
    beam([x,top-.153,d+.075],[x,top-.153,d+.078],.053,0x313548,0,10)
    beam([x,top-.119,d+.075],[x,top-.119,d+.079],.009,0x080a0e,0,6)
    box(ox+side*1.129,2.482,29.909,.031,2.62,.036,ice,1)
  }
  for(const y of [1.192,3.78])box(ox,y,29.909,2.281,.027,.036,ice,1)
  for(const [d,r] of [[40.76,.086],[40.245,.052],[39.94,.037]]){
    beam([ox,top,d],[ox,top-.034,d],r,steel,0,12)
    beam([ox,top-.034,d],[ox,top-.042,d],r*.81,0x1a1d22,0,12)
  }
  // 端部の投影面。六角形の列は少しずつ奥に入る。
  panel(p,(u,v)=>[ox-u,2.49+v,29.867],2.26,2.58,36)
  for(const [x,y,r] of [[-.178,.06,.492],[-.917,.49,.492],[-.917,-.36,.492]]){
    for(let j=0;j<6;j++){
      const point=i=>[Math.max(-11.815,ox+x+r*Math.cos(tau*i/6)),2.39+y+r*Math.sin(tau*i/6),29.88]
      const A=point(j),B=point(j+1)
      if(A[0]!==B[0]||A[1]!==B[1])beam(A,B,.016,ice,1,5)
    }
  }
}

// 旅行展示の上面・下面の反射と、折れる位置でつながるルーバー。
export function canopy(p,face,rail,i){
  const f=(v,y,t)=>{
    const [x,h,d]=face(v,y),[X,D]=rail(x,d)
    return [x+(X-x)*t,h,d+(D-d)*t]
  }
  for(let j=0;j<16;j++){
    const t=.09+j*.202,g=j<6?.115:.163
    const h=j<6?5.05:4.962
    for(const z of [0,g])p.quad(f(0,h,t+z),f(1,h,t+z),f(1,h+.237,t+z),f(0,h+.237,t+z),0x725478,9)
    p.quad(f(0,h,t),f(1,h,t),f(1,h,t+g),f(0,h,t+g),j<6?0xbbacba:0xbb839d,9)
  }
  for(const j of [0,.5]){
    p.beam(f(j,5.255,.18),f(j,5.255,3.5),.081,0x44374b,0,4)
    for(const t of [.82,2.18,3.12])p.beam(f(j,5.26,t),f(j,5.86,t),.018,ink)
    const c=f(j,4.952,2.606)
    p.beam(c,[c[0],c[1]-.033,c[2]],.063,ink,0,9)
    p.beam([c[0],c[1]-.033,c[2]],[c[0],c[1]-.037,c[2]],.034,0x866c89,1,8)
  }
  for(const h of [0,1]){
    p.quad(f(0,h?4.687:1.04,0),f(1,h?4.687:1.04,0),f(1,h?5.06:.437,.644),f(0,h?5.06:.437,.644),ice,38,[4+306*i,h?622:946,304,74])
  }
  for(const v of [0,1])p.quad(f(v,1.04,0),f(v,.44,.645),f(v,5.06,.645),f(v,4.687,0),0x776578,9)
}

// 公式360度の229〜236秒。右舷から月試料と出口の分岐までを既存の渡り幅に収める。
export function joinHall(p,panel,dream){
  const {beam,box}=p
  for(const side of [-1,1]){
    const d=33.03+side*1.267
    box(7.248,7.694,d,2.486,.024,.034,0x3989ff,1)
    box(7.248,5.088,d,2.486,.023,.03,0x389aff,1)
    box(7.248,5.896,d,2.486,.041,.051,0x16151e)
    if(side>0){
      for(const [x,w,h,img]of [[6.688,1.072,1.317,dream],[7.898,.827,1.147,[1020,5,499,400]]]){
        box(x,6.707,d,w+.08,h+.07,.092,0x8d1365)
        panel(p,(u,v)=>[x+u,6.707+v,d-.048],w,h,4,ice,img)
        box(x-.383,5.94,d-.011,.078,.17,.044,0x772779)
      }
    }else for(const x of [6.58,7.781]){
      for(let j=-1;j<2;j++)for(const v of [-1,1]){
        const left=[x+j*.124+.243,6.605,d+.014]
        const right=[x+j*.124-.181,6.605+v*.537,d+.014]
        beam(left,right,.055,0xec1743,1,4)
        beam([left[0],left[1],left[2]+.041],[right[0],right[1],right[2]+.041],.024,0xff8c23,1,4)
      }
    }
  }
  for(const z of [31.96,34.09]){
    box(7.232,7.774,z,.8,.018,.142,0x9295ad)
    for(const j of [-1,0,1])box(7.232,7.759,z+.037*j,.744,.016,.024,0x0c1020)
  }
}
