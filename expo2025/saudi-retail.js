// C14 店舗。FP949294/295と3-31-0を館と同じ局所座標で重ねる。
// u は前庭から奥、v は平面図の下。寸法はm。配置の根拠と残差は調査/統合.md。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
const c=.3759,s=.92666
const world=([u,v],y)=>[-76.5+c*u-s*v,y,-244+s*u+c*v]
const uv=(x,z)=>[c*(x+76.5)+s*(z+244),c*(z+244)-s*(x+76.5)]
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
function axis(a,b){
 const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z),dx=x/l,dz=z/l
 const at=(d,n=0)=>[a[0]+d*dx-n*dz,a[1]+d*dz+n*dx]
 const from=p=>[(p[0]-a[0])*dx+(p[1]-a[1])*dz,(p[1]-a[1])*dx-(p[0]-a[0])*dz]
 return {l,at,from,rect:(i,j,k,h)=>[at(i,k),at(j,k),at(j,h),at(i,h)]}
}
const cloth=axis([-16.07,-7.09],[-3.75,-8.26]),souq=axis([-4.06,-10.64],[-13.25,-9.54])
const coffee=axis([-22.97,-11.79],[-17.76,-7.39]),lift=axis([-16.31,-12.45],[-18.28,-10.38])
const side=axis([-17.76,-7.39],[-20.39,-1.98])
// FP949294 の IRTH RESTAURANT LOBBY。入口はスーク棟の斜壁の奥側、扉は昇降路の北東面。
// 会期映像605・610秒では、カフェへ向く昇降路の石壁に開口がない。
const slant=axis([-13.25,-9.54],[-16.31,-12.45]),shaft=axis([-17.75,-15.21],[-16.6,-14.11])
const lobby=[slant.at(2.26),slant.at(2.26,2),[-12.26,-13.61],[-11.95,-14.95],[-12.4,-15.51],[-18.1,-16.27],shaft.at(-.1),shaft.at(2.1),shaft.at(2.1,-.7),shaft.at(2.95,-.7),slant.at(slant.l)]
const bridge=[[-9.71,-9.96],[-6.98,-10.29],[-6.76,-7.98],[-9.50,-7.72]]
const terrace=[[-24.88,-4.62],[-24.64,-10.31],[-23.08,-11.02],[-18.56,-7.22],[-19.25,-5.81],[-20.24,-3.78]]
const hall=[[-16.07,-7.09],[-3.75,-8.26],[-3.38,-4.35],[-8.73,2.21],[-18.2,-1.03]]
const counter=[[-15.92,-14.14],[-14.75,-15.32],[-6.93,-14.37],[-6.98,-10.29],[-13.24,-9.55],[-16.01,-12.23],[-16.08,-13.98]]
const passage=[[-3.75,-8.26],[-4.06,-10.64],[-13.25,-9.54],[-16.31,-12.45],[-18.28,-10.38],[-19.25,-8.68],[-17.76,-7.39],[-20.39,-1.98],[-18.2,-1.03],[-16.07,-7.09]]
const front=[[-34.15,-15.61],[-34.82,-15.29],[-38.34,-14.28],[-38.7,-4.81],[-37.7,-2.94],[-33.88,-4.19],[-31.1,-4.18],[-26.92,-4.17],[-25.55,-4.2],[-25.27,-10.73],[-22.97,-11.79],[-17.76,-7.39],[-18.28,-10.38],[-21.54,-13.49],[-23.14,-13.95],[-26.61,-13.02],[-33.12,-14.61]]
// 三つの直線階段。下端の中央、上端の中央、踏面数、最初の踏面高、蹴上げ。
const stairs=[
 [[-32.67,-15.365],[-28.935,-16.485],13,.143,.168],
 [[-27.265,-16.13],[-24.075,-15.22],11,2.495,.168],
 [[-23.01,-15.43],[-19.77,-16.05],11,4.513,.17]
].map(([a,b,count,y,rise])=>({...axis(a,b),count,y,rise}))
function inside([x,z],p){
 let yes=false
 for(let i=0,a=p.at(-1);i<p.length;i++){
  const b=p[i]
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])yes=!yes
  a=b
 }
 return yes
}
function walking(galleryLevel){
 const lower=[],upper=[],seating=[]
 function block(a,b,r=.22,high=false){
  const x=b[0]-a[0],z=b[1]-a[1]
  ;(high?upper:lower).push([a[0],a[1],x,z,1/(x*x+z*z||1),r*r])
 }
 function blocked([u,v],list){
  for(const [x,z,dx,dz,f,r] of list){
   const t=Math.min(1,Math.max(0,((u-x)*dx+(v-z)*dz)*f))
   if((u-x-t*dx)**2+(v-z-t*dz)**2<r)return true
  }
  return false
 }
 const bays=[]
 function bay(frame,a,b,depth){
  const {at,rect,l}=frame
  bays.push(rect(a,b,-.41,depth))
  block(at(0),at(a));block(at(b),at(l))
  for(const x of [a,b])block(at(x),at(x,depth))
  block(at(a,depth),at(b,depth))
 }
 bay(cloth,.85,11.27,2.93);bay(souq,.93,7.82,3.19)
 bay(coffee,.91,5.94,3.72)
 // 地上の乗場。閉じた扉と柱型の手前まで。上階の床とは高さで分かれる。
 bays.push([slant.at(2.26,-.41),...lobby.slice(1,-1),slant.at(slant.l,-.41)])
 for(let i=1;i<lobby.length;i++)block(lobby[i-1],lobby[i])
 block(slant.at(0),lobby[0]);block(lift.at(0),lift.at(lift.l))
 // 開口から離れた側壁、外階段の裾と前庭棟。輪郭を歩行半径ぶん内側に寄せる。
 function edge(points,high=false){
  for(let i=1;i<points.length;i++)block(points[i-1],points[i],.205,high)
 }
 edge([[-18.2,-1.03],[-16.07,-7.09]])
 edge([[-18.28,-10.38],[-21.54,-13.49],[-23.14,-13.95],[-26.61,-13.02],[-33.12,-14.61]])
 edge([[-22.97,-11.79],[-25.27,-10.73],[-25.55,-4.2]])
 edge([[-31.08,-4.67],[-31.39,-10.27],[-29.78,-11.78],[-26.1,-10.68],[-26.92,-4.17]])
 edge([[-34.98,-15.31],[-33.72,-15.69]])
 edge([[-17.75,-15.21],[-16.6,-14.11],[-16.36,-14.37],[-16,-14.02]],true)
 edge([[-14.77,-16.03],[-15.11,-15.67],[-14.75,-15.32]],true)
 edge([[-15.09,-6.83],[-9.51,-7.36]],true)
 edge([[-16.58,-4.59],[-16.78,-4.03]],true)
 block(side.at(0),side.at(side.l))
 block([-15.97,-9.52],[-15.97,-9.52],.41)
 const landing=[[-19.88,-16.64],[-19.69,-16.68],[-14.77,-16.03],[-16.6,-14.11],[-17.75,-15.21],[-19.66,-15.46]]
 const entry=axis([-16.36,-14.37],[-15.11,-15.67])
 const doors=entry.rect(0,entry.l,-.36,1.12)
 const link=[[-20.24,-3.78],[-19.25,-5.81],[-16.35,-4.79],[-16.91,-2.81]]
 const top=[hall,link,terrace,counter,doors,landing,[[-9.66,-10.34],[-7.06,-10.63],[-6.75,-7.71],[-9.44,-7.38]]]
 for(const [a,b] of [[bridge[0],bridge[3]],[bridge[1],bridge[2]],[[-19.45,-3.67],[-17.08,-2.91]],[[-19.25,-5.68],[-16.59,-4.59]],[[-19.69,-16.68],[-14.77,-16.03]],[[-19.66,-15.46],[-17.75,-15.21]],[[-17.75,-15.21],[-16.36,-14.37]]])block(a,b,.22,true)
 for(const [p,skip] of [[terrace,[4]],[hall,[0,4]],[counter,[0,3,6]]]){
  for(let i=0;i<p.length;i++)if(!skip.includes(i))block(p[i],p[(i+1)%p.length],.24,true)
 }
 for(const [a,b] of [[hall[0],bridge[3]],[hall[1],bridge[2]],[counter[4],bridge[0]],[hall[0],[-16.91,-4.7]],[hall[4],[-17.48,-3.1]],[[-19.62,-3.56],[-20.24,-3.78]]])block(a,b,.225,true)
 const bends=[
  [[-28.935,-16.485],[-27.265,-16.13],2.326],
  [[-24.075,-15.22],[-23.01,-15.43],4.342]
 ].map(([a,b,y])=>({...axis(a,b),y}))
 function level(x,z,eye=1.69){
  if(x< -91||x> -60||z< -286||z> -244)return
  const p=uv(x,z),[u,v]=p,h=eye-1.67
  // 既存踏面は幅1.20m。高さの離れた上階や階段側面へは飛び移らない。
  if(v< -14.4&&u< -19.4){
   for(const {from,l,count,y,rise} of stairs){
    const [d,n]=from(p)
    if(d<0||d>l||Math.abs(n)>.4)continue
    const step=Math.min(count-1,Math.floor(d*count/l)),floor=y+step*rise
    return Math.abs(h-floor)<.245?floor:false
   }
   for(const {from,l,y} of bends){
    const [d,n]=from(p)
    if(d>=-.16&&d<=l+.16&&Math.abs(n)<.38)return Math.abs(h-y)<.245?y:false
   }
   const [a,n]=stairs[0].from(p)
   if(a> -1.21&&a<.01&&Math.abs(n)<.4)return h<.29?.02:false
   if(u> -33.08&&u< -19.91&&v> -17.5)return false
  }
  if(h>5.9&&u> -25.65&&u< -3&&v> -17.3&&v<2.7){
   if(!top.some(t=>inside(p,t))||blocked(p,upper)||seating.some(b=>inside(p,b)))return false
   return v< -9.95?6.38:6.29
  }
  if(h>.32&&u> -33.4&&u< -3&&v> -18&&v<2.4)return false
  if(bays.some(t=>inside(p,t))||inside(p,passage))return blocked(p,lower)?false:.02
  if(inside(p,front)&&(v< -4.67||u< -31.38)){
   if(galleryLevel&&u< -31&&v> -8&&galleryLevel(x,z)===false)return false
   // 31-5 の既設植えます・前庭のヤシ。外階段へは西側の園路を回る。
   if(inside(p,[[-37,-12.48],[-36.62,-10.28],[-34.21,-9.49],[-31.47,-10.05],[-29.66,-11.99]]))return false
   if(Math.hypot(u+36.06,v+5.31)<1.25||Math.hypot(u+34.37,v+4.42)<1.25)return false
   if(u< -25.25&&u> -31.57&&v> -11.81&&inside(p,[[-31.39,-10.27],[-31.08,-4.67],[-26.92,-4.17],[-26.1,-10.68],[-29.78,-11.78]]))return false
   return blocked(p,lower)?false:.02
  }
  if(!galleryLevel&&inside(p,[[-36,-6],[-31.1,-4.67],[-25.55,-4.2],[-18.2,-1.03],[-18,2.5],[-31,2.5],[-36,4]]))return .02
 }
 return {block,level,enclose:p=>seating.push(p)}
}

// 574、595、617、629秒と会期の昇降口写真。価格は判読できる札に限定。
function signs(){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=1024
 const g=pen(canvas.getContext('2d'),letters)
 g.textAlign='center';g.textBaseline='middle'
 const labels=[
  ['出口','EXIT','サウジスーク','SAUDI SOUK'],['サウジスーク','SAUDI SOUK'],
  ['IRTHカフェ','IRTH CAFÉ'],['IRTHレストラン','IRTH RESTAURANT','مطعم إرث'],
  ['↑↓','エレベーター','ELEVATOR'],['IRTHレストラン','IRTH RESTAURANT'],
  ['マスープケーキ','¥ 1,000'],['クッキー'],['Date Chocolate Loaf Cake']
 ]
 labels.forEach((lines,i)=>{
  const x=i<6?512*(i%2):256*(i-6),y=i<6?256*Math.floor(i/2):768,w=i<6?512:256
  g.fillStyle=i<6?'#ece4d9':'#865459';g.fillRect(x,y,w,256)
  if(i>=6){
   g.strokeStyle='#fff7eb';g.lineWidth=5;g.setLineDash([5,3]);g.strokeRect(x+6,y+5,244,246)
   // 実写で文言を読めない部分は細かな印字濃淡だけを残す。
   g.fillStyle='#efd9c8'
   for(const [k,width] of [[51,112],[74,168],[90,126],[107,76],[169,145],[184,97],...(i===6?[]:[[218,47]])])
    {/* 読めない行。文字に見せかけないため描かない（未確認） */}
  }
  if(i===1){
   // 17、640秒。画面左の女性と男性を縦線で分け、その右に上向き矢印。
   g.fillStyle=g.strokeStyle='#38281e';g.lineWidth=4
   g.font='600 28px sans-serif';g.fillText(lines[0],633,43,224)
   g.font='25px sans-serif';g.fillText(lines[1],633,79,224)
   for(const xx of [802,856]){
    g.beginPath();g.arc(xx,38,8,0,Math.PI*2);g.fill()
    g.fillRect(xx-10,48,20,31)
    for(const k of [-1,1]){
     g.fillRect(xx+k*5-3,76,7,29);g.fillRect(xx+k*14-3,50,5,28)
    }
   }
   g.beginPath();g.moveTo(802,49);g.lineTo(818,86);g.lineTo(786,86);g.fill()
   g.fillRect(828,29,3,76)
   for(const [cx,cy,r] of [[922,41,27],[996,16,17]]){
    g.beginPath();g.moveTo(cx,cy+2*r);g.lineTo(cx,cy)
    g.moveTo(cx-r,cy+.71*r);g.lineTo(cx,cy);g.lineTo(cx+r,cy+.71*r);g.stroke()
   }
   g.font='600 38px sans-serif';g.fillText('トイレ',856,164,165)
   g.font='34px sans-serif';g.fillText('TOILETS',856,216,163)
   return
  }
  if(i===4){
   // 乗場左の上下矢印の下に人形三体。室内18。
   g.fillStyle=g.strokeStyle='#38281e';g.lineWidth=2.8
   g.strokeRect(x+224,y+44,64,43)
   for(const xx of [x+237,x+256,x+275]){
    g.beginPath();g.arc(xx,y+53,4,0,Math.PI*2);g.fill()
    g.fillRect(xx-6,y+58,12,12);g.fillRect(xx-5,y+69,4,12);g.fillRect(xx+1,y+69,4,12)
   }
  }
  lines.forEach((txt,j)=>{
   const h=i===4&&!j?33:i>=6?19:Math.min(54,206/lines.length)
   g.font=(j===0||i===0&&j===2?'600 ':'400 ')+h+'px sans-serif'
   g.fillStyle=i>=6?'#fff8ec':'#38281e'
   g.fillText(txt,x+w/2,y+(i===4&&!j?25:i<6?128+(j-(lines.length-1)/2)*h*1.17:j?216:144),w*.89)
  })
 })
 // 旅を編むの会期写真。シャツとバッグにある3段の国名とヤシの意匠を同じ版に置く。
 g.setLineDash([])
 const names=['المملكة','العربية','السعودية']
 for(const [x,y,bg,fg,palm] of [[768,768,'#e1d3b7','#201a19',true],[896,768,'#fff7ee','#18141c',false],[768,896,'#211e20','#fffbf1',true]]){
  g.fillStyle=bg;g.fillRect(x,y,128,128)
  if(palm){
   g.fillStyle='#15784a';g.fillRect(x+26,y+23,76,87)
   g.fillStyle='#cb4827'
   g.beginPath();g.moveTo(x+27,y+25);g.lineTo(x+101,y+25);g.lineTo(x+101,y+65);g.lineTo(x+64,y+95);g.lineTo(x+27,y+65);g.fill()
   g.strokeStyle='#dfbe81';g.lineWidth=1.25
   g.strokeRect(x+26,y+23,76,87)
   for(const side of [-1,1])for(let i=0;i<4;i++){
    const px=x+64+side*(12+i*7)
    for(let j=0;j<1+i;j++){
     const py=y+104-j*7
     g.beginPath();g.moveTo(px,py-3);g.lineTo(px+3,py);g.lineTo(px,py+3);g.lineTo(px-3,py);g.closePath();g.stroke()
    }
   }
   g.fillStyle='#daa029';g.fillRect(x+61,y+42,6,51)
   g.strokeStyle='#175f3e';g.lineWidth=3
   for(const side of [-1,1])for(let i=0;i<5;i++){
    g.beginPath();g.moveTo(x+64,y+45)
    g.quadraticCurveTo(x+64+side*(10+i*4),y+12+i*5,x+64+side*(24+i*2),y+36+i*6);g.stroke()
   }
  }else{
   g.fillStyle='#ed9c22'
   for(let j=0;j<3;j++){
    g.beginPath();g.ellipse(x+62,y+40+j*22,39,16,.15,0,Math.PI*2);g.fill()
   }
  }
  g.fillStyle=fg;g.font='bold 20px sans-serif'
  names.forEach((name,i)=>g.fillText(name,x+64,y+19+i*44,117))
 }
 g.textAlign='left'
 for(const [i,name,price] of [[0,'トートバッグ','¥ 3,160'],[1,'フィンジャンカップ','¥ 2,480']]){
  const y=896+i*64
  g.fillStyle=i?'#008f8a':'#246438';g.fillRect(896,y,128,64)
  g.fillStyle='#96b93b';g.beginPath();g.moveTo(983,y+62);g.lineTo(1024,y+20);g.lineTo(1024,y+62);g.fill()
  g.fillStyle='#fff';g.font='11px sans-serif';g.fillText(name,902,y+24,112)
  // 右上の印刷の形と白い細行。小さなロゴと説明は文言を補わない。
  for(let j=0;j<4;j++){
   g.fillRect(996+j*4,y+4+j,2,6+j)
   g.fillRect(984+j*3,y+16+j*2,27-j*3,1)
  }
  if(!i){g.font='7px sans-serif';g.fillText('TOTE BAG',902,y+33,66)}
  /* 読めない行。文字に見せかけないため描かない（未確認） */
  g.font='bold 16px sans-serif';g.fillText(price,902,y+49)
 }
 const t=new T.CanvasTexture(canvas)
 t.flipY=false;t.anisotropy=4;fixedPrint(t)
 return t
}
function material(light,print,glass=false){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{...light.uniforms,printSheet:{value:print}},
  transparent:glass,depthWrite:!glass,forceSinglePass:true,
  vertexShader:'attribute float finishId;varying float surface;\n'+vert.replace('U=uv;','U=uv;surface=finishId;'),
  fragmentShader:varying+air+`
   uniform float captureFloor;
   uniform sampler2D printSheet;
   varying float surface;
   float grain(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
   }
   float joints(vec2 t){
    vec2 p=t*1.72;
    float d=4.,b=4.,k=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec2 h=vec2(float(i),float(j)),a=floor(p)+h;
     float v=grain(a);
     vec2 r=h+.15+.7*vec2(v,grain(a+3.2))-fract(p);
     float z=dot(r,r);
     if(z<d){b=d;d=z;k=v;}else b=min(b,z);
    }
    float aa=length(fwidth(p));
    return .98+.04*k-.51*(1.-smoothstep(.002,.019+aa*.6,b-d))*min(1.,.032/max(.001,aa));
   }
   void main(){
    if(P.y<captureFloor)discard;
    vec2 p=P.xz+vec2(76.5,244.);
    vec2 q=vec2(dot(p,vec2(.3759,.92666)),dot(p,vec2(-.92666,.3759)));
    float n=max(after,night),f=floor(surface+.5);
    vec3 N=normalize(toolNormal),V=normalize(cameraPosition-P);
    if(dot(N,V)<0.)N=-N;
    vec3 R=reflect(-V,N);
    float G=grain(floor((P.xz+P.y)*241.))-.5;
    float dif=.72+.21*max(0.,N.y)+.13*dot(N,normalize(vec3(.45,.18,.6)));
    float shine=pow(max(.0,dot(R,normalize(vec3(.3,.7,.3)))),19.);
    vec3 warm=vec3(1.,.72,.42);
    float shop=exp(-.8*abs(q.y+8.98)-.29*max(0.,abs(q.x+9.)-4.));
    float cafe=exp(-.49*length(q+vec2(20.53,9.41)));
    vec3 light=mix(vec3(.86,.88,.92),vec3(.38,.313,.267)+warm*(shop*.52+cafe*.88),n);
    vec3 a=col*(dif+.033*G);
    float alpha=1.;
    // 昼の展開・夜の収納は別々の会期写真から。開閉動作と時刻は未確定。
    if((f==16.&&night>.5)||(f==17.&&night<=.5)||((f==20.||f==21.)&&night<=.5))discard;
    // 階段9、22。夜の卓上灯の位置から白いテーブル、編み背と床に光を落とす。
    float spot=0.;
    if(night>.5&&P.y>6.25&&P.y<8.5&&q.x< -19.3&&q.y> -11.1&&q.y< -3.5){
     vec2 d=q+vec2(23.46,8.76);
     float d2=dot(d,d);
     d=q+vec2(23.51,6.92);d2=min(d2,dot(d,d));
     d=q+vec2(23.20,5.44);d2=min(d2,dot(d,d));
     d=q+vec2(21.20,5.01);d2=min(d2,dot(d,d));
     d=q+vec2(21.40,7.49);d2=min(d2,dot(d,d));
     float h=7.318-P.y;
     spot=exp(-1.93*sqrt(d2+h*h*.46))*(.46+.54*smoothstep(-.05,.17,h));
    }
    if(f==1.||f==11.||f==14.){ // 屋外石張りと室内腰壁
     a=col*joints(U)*(1.+G*.042);
     if(f==1.)a*=light*(.965+.18*max(0.,dot(N,sun)));
     else if(f==14.){
      float band=exp(-1.22*max(.0,P.y-clamp((q.x+32.84)*.468,.12,6.37)));
      a*=mix(vec3(.78,.76,.733),vec3(.42,.36,.32)+vec3(.76,.553,.33)*band,n);
     }else a*=vec3(.893,.829,.758)+warm*(.37*exp(-2.3*abs(P.y-7.13)));
    }else if(f==2.||f==12.){ // 外部床・店舗床
     vec2 j=abs(fract(q*.83)-.5);
     float edge=min(j.x,j.y),w=max(.0008,fwidth(edge));
     a*=1.-.36*(1.-smoothstep(.001,.004+w,edge))*min(1.,.008/w);
     if(f==2.){
      if(P.y>5.){
       float shade=min(length(q+vec2(23.23,9.02)),min(length(q+vec2(23.24,6.)),length(q+vec2(20.55,7.45))));
       a*=mix(vec3(.93,.94,1.)*(.75+.25*smoothstep(1.21,1.62,shade)),vec3(.179,.156,.143)+spot*vec3(.93,.772,.562),n);
       a+=vec3(.009,.28,.224)*n*exp(-4.25*length(q+vec2(19.143,5.518)));
      }else a*=light;
     }
     a+=warm*(.035+shine*.061)*(1.+n);
    }else if(f==3.){
     a*=1.+.058*sin(P.y*147.+sin(P.z*1.4+P.x)*4.)+.045*G;
    }else if(f==4.){
     a=col*(1.+.075*G)+vec3(1.,.89,.68)*(.28*shine+.16*pow(1.-abs(dot(N,V)),3.));
    }else if(f==5.)a=col*(1.+n*.18);
    else if(f==6.){ // 背面の間接照明
     float edge=min(U.x,1.-U.x);
     a+=warm*(.38*exp(-3.4*U.y)+.62*exp(-14.*edge));
    }else if(f==7.){
     a=texture2D(printSheet,U).rgb;
     if(U.y<.75&&a.g>.656)discard;
     a*=.98+.035*G;
    }
    else if(f==8.){ // ガラスの映り込みは周囲の石、空、室内の照明列の近似
     float fres=pow(1.-abs(dot(N,V)),3.);
     vec3 sky=mix(vec3(.68,.82,.9),vec3(.16,.26,.43),n);
     a=mix(vec3(.56,.468,.381),sky,smoothstep(.02,.6,R.y));
     float bar=pow(abs(sin(R.x*5.+R.z*3.)),32.);
     a+=warm*(shine+.46*bar)+.18;
     alpha=.135+.54*fres+.15*bar+.13*shine;
    }else if(f==9.||f==16.||f==17.){
     a*=mix(vec3(.97,1.,1.),vec3(.39,.342,.288)+spot*vec3(1.,.78,.45),n)*(.81+.32*max(.0,dot(N,sun)));
     a+=vec3(.009,.34,.24)*n*exp(-3.9*distance(vec3(q,P.y),vec3(-19.143,-5.518,6.61)));
    }else if(f==18.)a*=.37+1.07*n;
    else if(f==19.){
     float stripe=sin(atan(U.y,U.x)*48.);
     float rim=smoothstep(.57,.73,length(U));
     a*=.9+.24*stripe*rim;
     a+=vec3(.085,.08,.076)*rim*smoothstep(.5,.99,stripe);
    }
    else if(f==10.){ // オーク床
     vec2 uv=vec2(q.x*5.,q.y+.44*floor(q.x*5.));
     a*=1.+.052*G+.08*(grain(floor(uv))-.5)-.165*step(.984,fract(uv.x));
     a+=warm*.064*shine;
    }else if(f==15.){
     a=col*(.71+.162*max(N.y,0.)+.03*G)*mix(vec3(.95,.965,1.),vec3(1.3,1.171,1.),n);
    }else if(f==13.)a*=light;
    else if(f==22.){
     // 真鍮の曲面に映る棚と窓口の明暗、棚の細い光。
     float band=abs(sin(atan(R.z,R.x)*4.8+R.y*2.));
     float line=pow(band,22.)+.83*pow(abs(sin(R.y*9.)),38.);
     a=col*(.51+.62*band+.58*R.y)+vec3(1.,.86,.59)*(.61*line+shine);
    }
    else if(f==20.)a=col*(.49+.72*shine);
    else if(f==21.)a=vec3(1.92,1.55,.91);
    if(spot>0.&&(f==0.||f==4.||f==19.))a*=vec3(.27,.22,.17)+spot*vec3(1.1,.88,.61);
    if(spot>0.&&f==1.)a+=spot*warm*.56;
    gl_FragColor=vec4(haze(max(a,vec3(.0)),P),alpha);
   }`})
}
const stone=0xebe5dc,cream=0xe9daca,wood=0x976547,frame=0x6e4936,bronze=0x78523c,brass=0xd6a24e,ink=0x392c25,white=0xfffaf2,gold=0xffbc66
function batch(){
 const pos=[],rgb=[],tex=[],surface=[],idx=[]
 function face(points,color,f=0,t){
  const a=pos.length/3
  for(let i=0;i<points.length;i++){
   pos.push(...points[i]);rgb.push(color>>16,(color>>8)&255,color&255);surface.push(f)
   tex.push(...(t?.[i]||[0,0]))
   if(i>1)idx.push(a,a+i-1,a+i)
  }
 }
 function wall(a,b,y,h,color,f=0,t){
  if(!t&&(f===1||f===11||f===6)){
   const w=f===6?1:Math.hypot(b[0]-a[0],b[1]-a[1])
   t=f===6?[[0,1],[1,1],[1,0],[0,0]]:[[0,y],[w,y],[w,h],[0,h]]
  }
  face([world(a,y),world(b,y),world(b,h),world(a,h)],color,f,t)
 }
 function label(a,b,y,h,i){
  if(i===1||i===14||i===15){
   const [x,z,w,d]=i===1?[514,2,237,118]:i===14?[770,2,194,252]:[970,2,52,59]
   wall(a,b,y,y+h,white,7,[[x,z+d],[x+w,z+d],[x+w,z],[x,z]].map(([u,v])=>[u/1024,v/1024]))
   return
  }
  if(i>=9){
   const u=i===10||i>=12?.875:.75,v=i<11?.75:i===13?.9375:.875,d=i>=12?.0625:.125
   wall(a,b,y,y+h,white,7,[[u+.002,v+d-.002],[u+.123,v+d-.002],[u+.123,v+.002],[u+.002,v+.002]])
   return
  }
  const x=i<6?i%2*.5:(i-6)*.25,z=i<6?Math.floor(i/2)*.25:.75,w=i<6?.5:.25
  wall(a,b,y,y+h,white,7,[[x+.002,z+.248],[x+w-.002,z+.248],[x+w-.002,z+.002],[x+.002,z+.002]])
 }
 function floor(p,y,color,f=0){
  const tri=T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[])
  for(const ids of tri)face(ids.map(i=>world(p[i],y)),color,f)
 }
 function box(a,b,y,h,w,color,f=0){
  const {rect,l}=axis(a,b),q=rect(0,l,-w/2,w/2)
  face(q.map(p=>world(p,y+h)),color,f)
  if(h>0){
   face(q.map(p=>world(p,y)),color,f)
   for(let i=0;i<4;i++)wall(q[i],q[(i+1)%4],y,y+h,color,f)
  }
 }
 function rod(a,y,b,h,r,color,f=0,n=5,end=r){
  const A=new T.Vector3(...world(a,y)),B=new T.Vector3(...world(b,h)),D=B.clone().sub(A).normalize()
  const u=new T.Vector3(0,Math.abs(D.y)>.95?0:1,Math.abs(D.y)>.95?1:0).cross(D).normalize(),v=D.clone().cross(u)
  let m,k
  for(let i=0;i<=n;i++){
   const t=i*2*Math.PI/n,off=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
   const p=A.clone().addScaledVector(off,r).toArray(),q=B.clone().addScaledVector(off,end).toArray()
   if(i)face([m,k,q,p],color,f)
   m=p;k=q
  }
 }
 function disc(a,y,r,color,f=0,n=12){
  const p=[]
  for(let i=0;i<n;i++)p.push(world([a[0]+r*Math.cos(i*2*Math.PI/n),a[1]+r*Math.sin(i*2*Math.PI/n)],y))
  face(p,color,f)
 }
 function lathe(p,y,profile,color,f=0,n=10){
  for(let i=1;i<profile.length;i++)rod(p,y+profile[i-1][0],p,y+profile[i][0],profile[i-1][1],color,f,n,profile[i][1])
 }
 function mesh(name,mat){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  g.setAttribute('finishId',new T.Uint8BufferAttribute(surface,1))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name='C14 店舗 '+name;m.userData.group=31
  return m
 }
 return {face,wall,floor,box,rod,disc,lathe,label,mesh}
}

// 既存の三角形を個別に切り分ける。別担当が加工する館名壁は対象外。
function shell(base,B,G,restore,combined){
 const {box,wall,label,floor,face}=B
 const {index:{array:I},attributes:{position:P}}=base.geometry
 function take(i){
  const k=i*3
  if(I[k]===I[k+1])return []
  restore.push([k,I[k+1],I[k+2]])
  return [I[k],I[k+1],I[k+2]].map(j=>[P.getX(j),P.getY(j),P.getZ(j)])
 }
 function clip(poly,f){
  if(!poly.length)return []
  const out=[]
  let a=poly.at(-1),v=f(a)
  for(const b of poly){
   const w=f(b)
   if((v<0)!==(w<0))out.push(a.map((n,j)=>n+(b[j]-n)*v/(v-w)))
   if(w>=0)out.push(b)
   a=b;v=w
  }
  return out
 }
 function open(frame,tris,left,right,h){
  const {at,from}=frame,d=([x,,z])=>from(uv(x,z))[0]
  const put=p=>{if(p.length>=3)face(p,stone,1,p.map(q=>[d(q),q[1]]))}
  for(const i of tris){
   const p=take(i)
   put(clip(p,q=>left-d(q)));put(clip(p,q=>d(q)-right))
   put(clip(clip(clip(p,q=>d(q)-left),q=>right-d(q)),q=>q[1]-h))
  }
  for(const a of [left,right]){
   wall(at(a,-.011),at(a,.52),.01,h,cream)
   box(at(a,.43),at(a,.48),.02,h-.02,.04,frame===side?bronze:ink)
   for(let j=1;j<3;j++)box(at(a,.01),at(a,.41),j*1.17,.005,.006,0xb2a697)
  }
  box(at(left,.23),at(right,.23),h-.07,.07,.49,cream)
  box(at(left,.43),at(right,.43),h-.09,.03,.045,ink)
  box(at(left,.15),at(right,.15),.021,.005,.31,0xc9b8aa)
  box(at(left,-.095),at(right,-.095),.027,.002,.025,ink)
 }
 open(cloth,[1418,1419,1420,1421,1422,1423,1424,1425,1426,1427,1428,1429],.85,11.27,3.58)
 open(souq,[2253,2254,2255,2256,2257,2258,2259,2260,2261],.93,7.82,3.58)
 open(coffee,[1148,1149],.91,5.94,3.49)
 // カフェ側の昇降路は一続きの石壁。隣の斜壁の奥側だけを乗場へ抜く。
 for(const i of [2161,2162]){
  const q=take(i)
  if(q.length)face(q,stone,1,q.map(([x,y,z])=>[lift.from(uv(x,z))[0],y]))
 }
 for(const i of [1955,1957]){
  const d=([x,,z])=>slant.from(uv(x,z))[0],p=take(i)
  for(const q of [clip(p,q=>2.26-d(q)),clip(clip(p,q=>d(q)-2.26),q=>q[1]-3.03)])if(q.length>2)face(q,stone,1,q.map(a=>[d(a),a[1]]))
 }
 open(side,[1676,1680,1681,1683],3.32,4.96,2.63)
 for(const i of [818,819,834,835,913,914,935,936,1573,1574])take(i)
 // 踊り場の昇降機の扉（FP949295）を横切る手摺だけを外し、階段側の端に小口を付ける。
 for(const [a,b] of [[2424,2435],[2450,2457],[2466,2491],[2710,2721],[2802,2803],[2808,2811],[2816,2819],[2824,2831]])for(let i=a;i<=b;i++)take(i)
 face([[-.036,-.129,7.165],[-.022,-.084,7.165],[-.022,-.084,7.205],[-.036,-.129,7.205]].map(([d,n,y])=>world(shaft.at(d,n),y)),ink)
 // テラス内側の石張りは頂部のシルエットと既存欄干を変えず、元の立面のみに戻す。
 for(const i of [945,946,971,972,1211,1212,1269,1401,1402,1638,1639,1714,1715]){
  const q=take(i)
  if(q.length)face(q,stone,1,q.map(([x,y,z])=>[x+.426*z,y]))
 }
 // 外階段の左右。実際の踏面・踊り場の位置と黒い手摺を保持。
 for(const [start,end,line] of [[1031,1060,0],[391,419,0],[1745,1771,1],[1981,2006,1],[485,511,2],[364,390,2]]){
  for(let j=start;j<=end;j++){
   const q=take(j)
   if(q.length)face(q,stone,14,q.map(([x,y,z])=>[stairs[line].from(uv(x,z))[0],y]))
  }
 }
 // 踏面・蹴込みの152面。元形状と踊り場は移動せず、壁灯の縁光と石の明るさだけを置換。
 const steps=[
  27,28,61,62,287,288,291,292,293,294,347,348,441,442,477,478,518,519,
  547,548,549,550,654,655,658,659,691,692,704,705,712,713,755,756,832,833,
  840,841,860,861,879,880,915,916,963,964,967,968,977,978,979,996,997,998,
  999,1000,1001,1021,1022,1069,1070,1079,1080,1085,1086,1118,1119,1222,1223,1270,1271,1292,
  1293,1304,1305,1374,1375,1393,1394,1395,1396,1414,1415,1446,1447,1448,1449,1456,1457,1482,
  1483,1577,1578,1579,1580,1603,1604,1630,1631,1642,1643,1654,1655,1666,1667,1674,1675,1686,
  1687,1729,1730,1743,1744,1775,1776,1833,1834,1945,1946,1947,1973,1974,2058,2059,2062,2063,
  2077,2078,2087,2088,2107,2108,2111,2112,2118,2119,2154,2155,2159,2160,2185,2186,2262,2263,
  2270,2271,2316,2317,2322,2323,2336,2337
 ]
 for(const i of steps){
  const q=take(i)
  if(q.length)face(q,0xe9dac7,15)
 }
 label(stairs[0].at(-1.19,-.58),stairs[0].at(-.31,-.58),1.4,.379,5)
 if(!combined)floor(passage,.02,0xd7c7b0,2)
 // コーヒー窓口から裏へ抜ける細道の入口。館側 streets の端点に合わせる。
 floor([[-18.28,-10.38],[-21.54,-13.49],[-23.14,-13.95],[-26.61,-13.02],[-29.78,-11.78],[-31.39,-10.27],[-26.10,-10.68],[-25.27,-10.73],[-22.97,-11.79],[-19.25,-8.68]],.02,0xd7c7b0,2)
 {
  const {at,l}=axis([-18.28,-10.38],[-21.54,-13.49])
  wall(at(0,-.016),at(l,-.016),.02,5.48,stone,1)
 }
 // カフェ側の裏扉は会期643秒の閉じた状態を保持。
 wall(side.at(3.31,.41),side.at(4.98,.41),.013,2.64,frame,3)
 box(side.at(4.83,.38),side.at(4.62,.38),1.04,.035,.13,brass,4)
 // 植えます向かいの路地案内。元面121・122は館側の石張りを維持する。
 const sign=axis([-25.55,-4.20],[-20.39,-1.98]).at
 label(sign(3.44,.017),sign(4.425,.017),2.593,.385,5)
 label(sign(3.615,.017),sign(4.389,.017),2.276,.34,2)
 for(const h of [2.806,2.46])label(sign(4.452,.017),sign(4.52,.017),h,.071,15)
 label(sign(3.905,.017),sign(4.489,.017),1.649,.626,14)
 label(cloth.at(.735,-.021),cloth.at(.219,-.021),1.61,.639,14)
 label(souq.at(.86,-.026),souq.at(.095,-.026),1.44,.57,0)
 label(souq.at(7.8,.03),souq.at(7.8,.36),1.59,.155,1)
 label(coffee.at(5.92,.055),coffee.at(5.92,.427),1.57,.152,2)
 for(let i=0;i<3;i++)for(let j=0;j<6;j++)B.disc(souq.at(1.11+j*.063,.14+i*.066),.032,.012,ink,0,6)
 landing(B)
 // ガラス渡り廊下の下端は既存天井5.10。腰壁・天井ルーバー・側枠、透過面を分離。
 for(const [a,b] of [[bridge[0],bridge[3]],[bridge[1],bridge[2]]]){
  box(a,b,5.101,1.184,.114,bronze,4)
  box(a,b,6.285,.087,.14,ink)
  G.wall(a,b,6.36,9.66,white,8)
  box(a,b,9.63,1.47,.16,bronze,4)
  for(const p of [a,b])B.rod(p,6.32,p,9.7,.058,ink,0,4)
 }
 for(let i=0;i<19;i++){
  const t=(i+.5)/19
  box(mix(bridge[0],bridge[3],t),mix(bridge[1],bridge[2],t),4.985,.11,.062,frame,3)
 }
 // テラス連絡口。元の壁の見込みを残し、開放側と袖の扉を分ける。
 const door=axis([-17.15,-2.98],[-16.58,-4.59])
 box(door.at(1.11),door.at(1.7),6.296,2.34,.073,frame,3)
 for(let i=0;i<14;i++)box(door.at(.03,-.39-i*.143),door.at(1.69,-.39-i*.143),5.89,.091,.068,frame,3)
 const win=axis([-15.09,-6.83],[-9.51,-7.36])
 G.wall(win.at(0),win.at(win.l),7.14,8.64,white,8)
 for(let j=0;j<5;j++)box(win.at(j*win.l/4-.033),win.at(j*win.l/4+.033),7.14,1.5,.11,ink)
 for(const y of [7.14,8.58])box(win.at(0),win.at(win.l),y,.06,.12,ink)
}
// 地上の乗場と、外階段を上がった踊り場側の扉。かごの移動は扱わない。
function landing(B){
 const {floor,wall,box,label,rod}=B,S=shaft.at,L=lift.at
 floor(lobby,.024,stone,12);floor(lobby,3.01,cream)
 floor(shaft.rect(.45,1.4,0,.45),.024,stone,12)
 // 外の石壁は柱型の角までそのまま奥へ続く。
 wall(L(0),L(-1.74),.02,3.03,stone,1,[[0,.02],[-1.74,.02],[-1.74,3.03],[0,3.03]])
 wall(lobby[0],lobby[1],.02,3.03,cream)
 for(let j=1;j<3;j++)box(slant.at(2.26,.01),slant.at(2.26,1.98),j*1.17,.005,.006,0xb2a697)
 for(const [a,b] of [[1,2],[2,3],[3,4],[4,5],[5,6],[7,8],[8,9]])wall(lobby[a],lobby[b],.02,3.02,stone,11)
 for(const [a,b,h] of [[-.1,.45,.02],[1.4,2.1,.02],[.45,1.4,2.47]])wall(S(a),S(b),h,3.02,stone,11)
 for(const a of [.45,1.4])wall(S(a),S(a,.45),.02,2.47,stone,11)
 floor(shaft.rect(.45,1.4,0,.45),2.47,cream)
 doors(.022,.42)
 // 昇降表示・押しボタンと、柱型の三行の店名。
 label(S(2.02,-.012),S(1.48,-.012),1.36,.36,4)
 box(S(1.695,-.013),S(1.805,-.013),1.09,.045,.024,ink)
 rod(S(1.75,.002),1.02,S(1.75,-.03),1.02,.024,bronze,4,10)
 rod(S(1.75,-.03),1.02,S(1.75,-.032),1.02,.024,ink,4,10,.0001)
 label(S(2.405,-.722),S(2.127,-.722),1.975,.205,3)
 // 605秒、カフェ脇の石壁にある店名。
 label(L(1.26,-.022),L(.74,-.022),1.54,.26,5)
 // 上階。FP949295 では真上の同じ面が外階段の踊り場へ向く。扉の仕上げと枠は地上に合わせた推定。
 for(const d of [.405,1.4])box(S(d,-.017),S(d+.045,-.017),6.382,2.495,.034,bronze,4)
 box(S(.405,-.017),S(1.445,-.017),8.832,.045,.034,bronze,4)
 doors(6.382,-.012)
 function doors(y,n){
  for(const d of [.45,.9265])box(S(d,n),S(d+.4735,n),y,2.45,n<0?.02:.052,bronze,4)
 }
}
function cabinet(B,a,b,y,n,m,stock){
 const {at,l}=axis(a,b),w=l/n,h=2.33/m
 const {box,wall}=B
 box(at(0,.18),at(l,.18),y,.32,.36,frame,3)
 for(let j=0;j<=n;j++)box(at(j*w),at(j*w,.37),y+.32,2.36,.036,frame,3)
 for(let i=0;i<=m;i++)box(at(0,.185),at(l,.185),y+.32+i*h,.043,.37,bronze,3)
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
  const x=w*j,v=y+.365+h*i
  wall(at(x,.01),at(x+w,.01),v,v+h,wood,6)
  box(at(x+.03,.305),at(x+w-.03,.305),v+h-.067,.016,.023,gold,5)
  box(at(x+.034,.052),at(x+.04,.052),v,.7*h,.018,gold,5)
  stock?.((d,k=.23)=>at(x+w*.5+d,k),w,v,j,i)
 }
}
function till(B,at,x,d,y){
 const {box,rod}=B
 box(at(x-.171,d),at(x+.171,d),y,.034,.27,ink)
 rod(at(x,d),y,at(x,d),y+.186,.033,ink)
 box(at(x-.14,d),at(x+.14,d),y+.156,.18,.049,ink)
 box(at(x-.122,d-.027),at(x+.122,d-.027),y+.17,.15,.007,0x555f62,4)
 box(at(x+.18,d-.08),at(x+.264,d-.08),y,.066,.153,0x1a1c19)
}
function wares(B,W,G){
 const {box,wall,floor,rod,face}=B
 for(const [frame,left,right,depth] of [[cloth,.85,11.27,2.93],[souq,.93,7.82,3.19]]){
  const {at,rect}=frame
  floor(rect(left,right,.01,depth),.022,stone,12)
  floor(rect(left,right,.01,depth),3.58,ink)
  for(const x of [left,right])wall(at(x,.4),at(x,depth),.013,3.58,cream)
  wall(at(left,depth),at(right,depth),.01,3.58,cream)
  for(let x=left+.12;x<right;x+=.225)box(at(x,.51),at(x,depth),3.418,.157,.104,0x65432d,3)
  for(let x=left+.69;x<right;x+=1.39)B.disc(at(x,.87),3.409,.035,white,5,8)
 }
 const packs=[0x163d36,0x763c3b,0x347669,0xbd9159,0xe7d9c0,0x4b3649]
 function display(at,w,y,j,i){
  if(j===2&&i===1&&w>.9){
   // 会期の物販写真。手前4列、中央2列、奥4列。3個ずつ重ねたフィンジャン。
   const honey=0xd79246,coffee=0x382427,sage=0x8ab6b9,lemon=0xe9d854
   for(const [w,d,h] of [[.365,.104,.163],[.124,.232,.086]]){
    G.box(at(-w,d),at(w,d),y+h-.006,.006,.115,white,8)
    for(const k of [-1,1])G.box(at(w*k,d-.057),at(w*k,d+.057),y,h,.006,white,8)
    rod(at(-w,d+.057),y+h,at(w,d+.057),y+h,.0025,white,4,4)
   }
   for(const [d,base,offset,colors] of [
    [.104,.163,[-.293,-.183,.183,.293],[honey,coffee,sage,lemon]],
    [.232,.086,[-.057,.057],[honey,coffee]],
    [.303,0,[-.337,-.215,.215,.337],[coffee,lemon,lemon,coffee]]
   ]){
    colors.forEach((color,c)=>{
     const x=offset[c],p=at(x,d)
     for(let k=0;k<3;k++){
      const h=y+base+k*.054
      if(!k)rod(p,h,p,h+.019,.029,color,4,10,.04)
      rod(p,h+.019,p,h+.067,.04,color,4,10,.046)
      B.disc(p,h+.067,.046,color,4,10)
      B.disc(p,h+.068,.041,0x453329,0,10)
      const v=(u,z)=>world(at(x+u,d+.0454+z*.11),h+.043+z)
      const mark=color===lemon?0xffefad:0xe4c292
      for(const side of [-1,1]){
       face([v(0,.013),v(side*.013,0),v(side*.009,0),v(0,.009)],mark,4)
       face([v(0,-.013),v(side*.013,0),v(side*.009,0),v(0,-.009)],mark,4)
      }
     }
    })
   }
   box(at(-.027,.36),at(.027,.36),y,.027,.022,ink)
   B.label(at(-.068,.375),at(.068,.375),y+.022,.081,13)
   return
  }
  const color=packs[(j+3*i)%6]
  for(let k=-1;k<=1;k++){
   const x=k*w*.244,h=.128+.038*((i+j+k+1)%4)
   if(i===1&&j%2===0){
    rod(at(x),y,at(x),y+h,.066,color,4,9)
    B.disc(at(x),y+h,.067,brass,4,9)
   }else{
    box(at(x-w*.103),at(x+w*.103),y,h,.14,color)
    box(at(x-w*.052,.304),at(x+w*.052,.304),y+h*.41,.034,.01,0xdcc398)
   }
  }
 }
 const A=souq.at,F=cloth.at
 cabinet(B,A(6.54,3.17),A(1.08,3.17),.022,6,3,display)
 cabinet(B,A(7.78,.64),A(7.78,3.12),.022,3,3,display)
 cabinet(B,A(.97,3.12),A(.97,1.36),.022,2,3,display)
 box(A(6.68,3.12),A(7.41,3.12),.02,2.3,.07,ink)
 // 会計台のくり抜き、下段の商品・灯り。店員側には入れない。
 box(A(2.02,1.74),A(5.79,1.74),.02,.96,.65,cream)
 box(A(1.97,1.74),A(5.84,1.74),.98,.097,.83,wood,3)
 wall(A(2.28,1.406),A(5.57,1.406),.24,.782,wood,6)
 for(let i=0;i<8;i++){
  const a=2.41+i*.399
  box(A(a,1.389),A(a+.214,1.389),.242,.152,.07,packs[i%6])
 }
 till(B,A,2.8,1.67,1.077)
 W.block(A(2.1,1.73),A(5.76,1.73),.62)
 W.block(A(1,2.61),A(7.74,2.61),.42)
 W.block(A(1,1.38),A(1,2.84),.51)
 W.block(A(7.77,.64),A(7.77,2.84),.52)
 // 左側は奥行きの違う折れ棚。実写582・590秒。
 wall(F(.85,1.01),F(5.85,1.01),.01,3.58,cream)
 wall(F(5.85,1.01),F(5.85,2.92),.01,3.58,cream)
 cabinet(B,F(11.21,2.91),F(6.18,2.91),.02,5,3,(q,w,y,j,i)=>{
  if(i===2)return display(q,w,y,j,i)
  const color=i===1?[0x318588,0xe7ddc9,0xae3e31,0xe9dfbf,0x436028][j]:cream
  rod(q(-.25,.26),y+.651,q(.25,.26),y+.651,.013,brass,4)
  if(j===1||j===3){
   box(q(-.135,.236),q(.135,.236),y,.008,.131,ink)
   rod(q(0,.236),y+.008,q(0,.236),y+.468,.006,ink,4)
   rod(q(0,.236),y+.411,q(0,.282),y+.411,.006,ink,4)
   const bag=(x,h)=>world(q(x,.282),y+h)
   face([bag(-.225,.583),bag(.225,.583),bag(.225,.22),bag(.172,.166),bag(-.171,.166),bag(-.225,.22)],cream)
   B.label(q(-.161,.288),q(.161,.288),y+.228,.325,9)
   box(q(.05,.356),q(.102,.356),y,.035,.03,ink)
   B.label(q(.006,.369),q(.146,.369),y+.032,.081,12)
  }else{
   const x=i?0:-.16,z=i?.207:.16
   const v=(d,h,r)=>world(q(x+d,z+r),y+h)
   face([v(-.19,.57,0),v(.19,.57,.022),v(.2,.128,.047),v(-.18,.098,.011)],color)
   for(let j=-3;j<=3;j++)wall(q(x+j*.043-.012,z+.064),q(x+j*.043+.011,z+.064),y+.194,y+.23+.152*Math.cos(j*.76),packs[(j+4)%6])
  }
 })
 cabinet(B,F(6.25,2.52),F(6.25,1.11),.02,2,3,display)
 cabinet(B,F(5.8,1.02),F(.93,1.02),.02,6,2,(q,w,y,j,i)=>{
  const fabric=[cream,0x231f20,white,cream,0x232629,white][j]
  rod(q(-.39,.32),y+1.065,q(.39,.32),y+1.065,.018,brass,4)
  for(let h=0;h<(i?1:6);h++){
   const x=i?0:-.31+h*.117
   const v=(a,b,n)=>world(q(x+(i?a:n*.32),i?.266+n:.34+a),y+b)
   for(const k of [-1,1]){
    rod(q(x,i?.27:.34),y+1.05,q(x+(i?k*.198:0),i?.27:.34+k*.203),y+.88,.011,wood,3,4)
    face([v(0,.889,0),v(k*.219,.904,.023),v(k*.21,.298,.078),v(0,.271,.065)],fabric)
    face([v(k*.218,.909,.021),v(k*.327,.83,.023),v(k*.292,.645,.09),v(k*.19,.68,.03)],fabric)
   }
   if(i){
    rod(q(-.061,.318),y+.884,q(.061,.318),y+.884,.027,ink)
    B.label(q(-.138,.332),q(.138,.332),y+.489,.285,fabric===cream?9:fabric===white?10:11)
   }
  }
 })
 W.block(F(.9,.82),F(5.97,.82),.45)
 W.block(F(6.04,.91),F(6.04,2.93),.77)
 W.block(F(6.18,2.91),F(11.21,2.91),.64)
}

// カフェはテイクアウト窓口。会期617〜634秒。手前は焼き菓子、奥は抽出器と積み重ねたカップ。
function cafe(B,G,W){
 const {at,rect}=coffee,{floor,box,wall,rod,disc,lathe,label}=B
 floor(rect(.91,5.94,.01,3.73),.022,stone,12)
 floor(rect(.91,5.94,.31,3.77),3.48,cream)
 for(const a of [.91,5.94])wall(at(a,.4),at(a,3.77),.01,3.5,cream)
 wall(at(.91,3.72),at(5.94,3.72),.01,3.5,cream)
 for(let i=0;i<4;i++)for(const n of [.71,2.95])disc(at(1.31+1.19*i,n),3.47,.031,white,5)
 function stock(q,w,y,j,i){
  for(let k=-3;k<=3;k++){
   const x=k*w*.128,color=[0x244637,0x401d25,0xce8485,0xdac2ab][(j+i+(k>0?1:0))%4]
   box(q(x-.054),q(x+.054),y,.16,.128,color)
   wall(q(x-.042,.301),q(x+.042,.301),y+.027,y+.08,0xb9956a)
  }
 }
 cabinet(B,at(5.9,.73),at(5.9,3.43),.025,2,5,stock)
 cabinet(B,at(.95,3.56),at(.95,.59),.025,2,5,stock)
 cabinet(B,at(5.08,3.673),at(1.64,3.673),.534,3,5,stock)
 box(at(1.22,3.09),at(5.54,3.09),.02,.954,.61,wood,3)
 box(at(1.22,3.09),at(5.54,3.09),.974,.068,.65,bronze,4)
 box(at(1.84,3.12),at(2.99,3.12),1.044,.45,.46,0x30292b,4)
 for(let i=0;i<3;i++){
  const x=2.03+i*.334
  rod(at(x,2.91),1.39,at(x,2.63),1.371,.053,ink,4)
  for(let k=0;k<5;k++)rod(at(x,3.07),1.49+k*.036,at(x,3.07),1.62+k*.036,.048,white,0,9,.064)
 }
 box(at(1.23,1.68),at(5.57,1.68),.022,.91,.747,cream)
 box(at(1.18,1.68),at(5.62,1.68),.932,.089,.85,wood,3)
 box(at(1.22,1.14),at(3.1,1.14),.726,.053,.36,wood,3)
 box(at(3.1,1.23),at(5.62,1.23),.726,.053,.18,wood,3)
 till(B,at,3.11,1.55,1.024)
 box(at(3.19,2.48),at(4.37,2.48),2.37,1.11,1.06,0xae8567,4)
 box(at(3.19,2.48),at(4.37,2.48),2.348,.022,1.06,ink)
 box(at(3.855,1.644),at(5.139,1.644),1.021,.027,.38,bronze,4)
 box(at(3.877,1.644),at(5.117,1.644),1.048,.002,.344,0xd4b082,3)
 box(at(4.403,1.356),at(4.843,1.356),1.021,.012,.15,0xd7b78c,3)
 box(at(5.123,1.841),at(5.54,1.841),1.022,.012,.177,wood,3)
 for(let i=0;i<5;i++){
  const x=4.01+i*.252,p=at(x,1.6)
  lathe(p,1.05,[[0,.066],[.013,.076],[.059,.08],[.131,.046],[.184,.064],[.211,.069],[.217,.072],[.224,.071],[.254,.025],[.273,.016],[.285,.019],[.302,.008]],brass,22,16)
  rod(p,1.352,p,1.365,.011,0xcec4b8,4,9,.003)
  rod(at(x-.025,1.61),1.211,at(x-.142,1.61),1.309,.036,brass,4,8,.006)
  for(let j=0;j<4;j++){
   const a=Math.PI*j/4,b=Math.PI*(j+1)/4
   rod(at(x+.049+.08*Math.sin(a),1.6),1.204+.072*Math.cos(a),at(x+.049+.08*Math.sin(b),1.6),1.204+.072*Math.cos(b),.009,brass,4)
  }
 }
 // ポット横の重ねた紙コップと豆の見本。
 for(let i=0;i<3;i++){
  const p=at(5.198+i*.132,1.877)
  rod(p,1.035,p,1.24+i*.047,.054,white,0,10,.036)
  disc(p,1.24+i*.047,.036,white)
  for(let j=0;j<9+i*2;j++)rod(p,1.036+j*.012,p,1.04+j*.012,.055-.00047*j,cream,0,8)
  const q=at(4.5+i*.127,1.36)
  rod(q,1.034,q,1.115,.035,white,0,10,.048)
  disc(q,1.111,.047,frame)
  for(let j=-2;j<=2;j++)disc(at(4.5+i*.127+j*.012,1.36+Math.sin(j*2)*.014),1.114,.008,ink,0,5)
 }
 for(const [i,x,n,y] of [[0,1.47,1.78,.131],[1,1.94,1.80,.174],[2,2.39,1.776,.119],[3,1.754,1.409,0],[4,2.253,1.41,0]]){
  const p=at(x,n),h=1.022+y
  for(const k of [-1,1])if(y)rod(at(x+k*.128,n),1.02,at(x+k*.128,n),h,.021,wood,3)
  rod(p,h,p,h+.023,.196,wood,3,16,.202);disc(p,h+.023,.202,0xc79160,3,16)
  for(let j=0;j<5;j++){
   const a=j*1.256,q=at(x+.096*Math.cos(a),n+.096*Math.sin(a))
   const z=i===4?.023:i===1?.102:.059
   const color=[0x673823,0xf5d38a,0x954b2a,0xb57544,0xc99363][i]
   rod(q,h+.023,q,h+.023+z,.043,color,0,8,.052);disc(q,h+.023+z,.052,color,0,8)
   for(let k=0;k<4;k++)disc(mix(q,p,.09*k),h+.024+z,.007,i===3?0xe8c187:0x78361a,0,5)
  }
  G.lathe(p,h+.024,[[0,.183],[.096,.183],[.158,.165],[.206,.12],[.243,.047],[.249,.015],[.281,.024],[.297,.007]],white,8,14)
 }
 for(const [x,id] of [[1.346,8],[1.957,6],[2.576,7]]){
  box(at(x-.057,1.281),at(x+.057,1.281),1.021,.019,.065,0x391926)
  label(at(x+.054,1.275),at(x-.054,1.275),1.04,.128,id)
 }
 W.block(at(1.19,1.682),at(5.58,1.682),.681)
 W.block(at(1.15,2.8),at(5.57,2.8),1.08)
 W.block(at(1.02,.65),at(1.02,3.45),.56)
 W.block(at(5.84,.65),at(5.84,3.45),.56)
}
// レストラン上端の受付、渡り廊下、食堂。サービス動線は開放しない。
function restaurant(B,W){
 const {floor,box,wall,rod,disc,lathe}=B
 floor(counter,6.38,0xb17d51,10)
 floor(counter,9.61,cream)
 floor(bridge,6.29,0xb17d51,10);floor(bridge,9.615,cream)
 for(let i=0;i<4;i++){
  const a=mix(bridge[0],bridge[3],i/4),b=mix(bridge[1],bridge[2],i/4)
  box(a,b,9.33,.27,.145,frame,3)
 }
 for(const i of [1,2,4,5]){
  const a=counter[i],b=counter[i+1]
  wall(a,b,6.38,9.62,stone,11)
  box(a,b,6.38,.14,.07,frame,3)
 }
 const E=axis([-16,-14.02],[-14.75,-15.32])
 box(E.at(.03),E.at(.54),6.38,2.75,.09,frame,3)
 W.block(E.at(.02),E.at(.54),.21,true)
 for(let i=0;i<7;i++)box([-14.25+i*.984,-15.3+i*.129],[-14.63+i*.984,-12.29+i*.325],9.293,.318,.169,wood,3)
 cabinet(B,[-14.28,-15.36],[-8.44,-14.54],6.38,7,3,(q,w,y,j,i)=>{
  const p=q(0)
  if((i+j)%3===1){
   lathe(p,y,[[0,.051],[.047,.096],[.143,.139],[.277,.112],[.301,.051],[.364,.053]],white,0,12)
   disc(p,y+.364,.052,0x654a3b)
  }else if((i+j)%3===0){
   lathe(p,y,[[0,.08],[.096,.099],[.228,.051],[.293,.11],[.38,.016]],brass,4)
   rod(q(.048),y+.19,q(.214),y+.318,.036,brass,4,5,.008)
  }else{
   for(const x of [-.136,.136])lathe(q(x),y,[[0,.065],[.086,.116],[.123,.119],[.169,.046]],0xe9d7b1,0,9)
  }
 })
 W.block([-14.28,-15.36],[-8.44,-14.54],.67,true)
 const stand=[-10.19,-13.87]
 rod(stand,6.38,stand,7.45,.275,wood,3,20,.249)
 disc(stand,7.45,.252,bronze,4,20)
 W.block(stand,stand,.49,true)
}
function dishes(B,q,h,outside){
 const {rod,disc}=B
 const side=outside?.232:.316
 for(const k of [-1,1]){
  const p=q(.07,k*side)
  rod(p,h,p,h+.022,.113,white,0,12,.143);disc(p,h+.022,.143,white,0,12)
  disc(p,h+.027,.092,0xf0e2c1,0,12)
  for(let j=0;j<4;j++)disc(q(.05+.03*j,k*(side-.018+.026*Math.sin(j*4))),h+.034,.021,0x92522c,0,7)
  for(let j=0;j<2;j++)rod(q(-.104-j*.029,k*(outside?.205:.214)),h+.011,q(-.104-j*.029,k*(outside?.364:.407)),h+.014,.007,brass,4)
  rod(q(.303,k*.231),h,q(.303,k*.231),h+.116,.034,0xd8c5ac,4,7,.044)
 }
 const p=q(-.268,0)
 // 黒いひだのある皿に米と焼いた肉。室内外とも配膳時の一例。
 rod(p,h+.009,p,h+.033,.104,ink,0,18,.164)
 const rim=[],uv=[]
 for(let j=0;j<18;j++){
  const a=j*Math.PI/9,c=Math.cos(a),s=Math.sin(a)
  rim.push(world(q(-.268+.164*c,.164*s),h+.033));uv.push([c,s])
 }
 B.face(rim,0x453e38,19,uv)
 rod(p,h+.033,p,h+.048,.12,0xf8edcc,0,12,.097);disc(p,h+.048,.097,0xfaf0d1)
 rod(q(-.352,-.005),h+.066,q(-.287,.003),h+.074,.012,0x663416,0,8,.039)
 rod(q(-.287,.003),h+.074,q(-.194,.014),h+.068,.039,0x7b3d1c,0,8,.025)
 rod(q(-.194,.014),h+.068,q(-.171,.008),h+.064,.025,0x4d2a17,0,8,.002)
 for(let i=0;i<9;i++)disc(q(-.336+i*.015,Math.sin(2*i)*.013),h+.09+.021*Math.sin(i*.391),.007,0x47210f,0,5)
 // 会期写真「階段38」の木製トレーと3つの小鉢。各匙を卓の縁に収める。
 const board=q(-.316,0)
 rod(board,h,board,h+.009,.235,wood,3,16,.243);disc(board,h+.009,.243,wood,3,16)
 for(let k=-1;k<=1;k++){
  const z=.082*k,j=q(-.478,z)
  rod(j,h+.009,j,h+.052,.025,frame,0,8,.038)
  disc(j,h+.052,.036,[0xd8be91,0xa7391d,0x75644e][k+1],0,8)
  rod(q(-.475,z),h+.05,q(-.563,z),h+.085,.004,brass,4,4)
  disc(q(-.475,z),h+.055,.013,brass,4,6)
 }
}
// FP949295 と会期写真。橋から入って窓沿いの床座と卓、対角に床座、折れた奥の卓、
// 中央の床座、テラスの扉近くの長卓。長辺をそのまま長方形にせず、食堂の斜壁に沿わせる。
// 各 path は背の外側を座面が左に来る順で結ぶ。閉じていない一辺は出入りのための切れ目。
const booths=[
 {path:[[-15.17,-4.26],[-16.45,-4.83],[-15.86,-6.55],[-13.32,-6.791],[-13.073,-4.362],[-13.95,-4.271]],
  mats:[[-14.57,-5.389,.531]],shoes:[4]},
 // FP949295 は窓際に一枚の輪郭。9月の写真2、6、19では中央に隙間のある二卓で脚と灯具も別。
 {path:[[-11.441,-4.476],[-12.915,-4.336],[-13.159,-6.813],[-9.724,-7.136],[-9.514,-5.316],[-9.965,-4.789]],
  long:2,shoes:[0,4],edge:[[.57,.604],[1.604,.604],[1.604,1.671],[.57,1.671]],
  legs:[[1.095,1.148]],lamp:[1.488,1.155],places:[[.884,.83,-.715,.208,.076],[.806,1.378,-1.86,-.196,.111],[1.317,1.43,3.083,.206,.098]],
  sheet:[568,13,170],second:{edge:[[1.848,.604],[2.886,.604],[2.886,1.196],[2.529,1.67],[1.848,1.67]],
   legs:[[2.35,1.104]],lamp:[1.968,1.083],places:[[2.289,.826,.042,-.184,.132],[2.666,1.06,1.33,-.196,.129],[2.363,1.421,2.336,-.212,.092]]}},
 {path:[[-6.895,-5.716],[-6.426,-6.177],[-6.54,-7.688],[-4.038,-7.897],[-3.738,-4.719],[-5.30,-2.808],[-6.919,-4.126]],
  mats:[[-5.172,-6.29,.545],[-5.502,-4.835,.61]],shoes:[1],drawers:[0]},
 {path:[[-7.368,-4.19],[-5.402,-2.645],[-7.127,-.511],[-8.835,-.536],[-8.921,-2.134]],
  shoes:[3],lamp:[1.272,1.502],edge:[[.62,.55],[2.14,.55],[2.4,1.47],[1.8,1.84],[.712,1.694]],
  legs:[[.928,1.122],[1.882,1.035]],places:[[.936,.839],[1.438,.824],[1.958,.825],[.957,1.368,-1.60],[2.115,1.294,1.3,-.171,.131],[1.785,1.543,2.51,.124,.196]],sheet:[13,276,154]},
 {path:[[-9.238,-1.814],[-9.053,1.83],[-12.554,.632],[-11.706,-1.883],[-10.873,-1.96]],
  mats:[[-10.665,-.308,.637]],drawers:[3]},
 {path:[[-13.413,-2.047],[-11.958,-1.882],[-12.746,.56],[-16.292,-.663],[-16.034,-1.956]], long:2,
  edge:[[.788,.724],[2.904,.743],[3.033,1.209],[1.764,1.775],[.773,1.678]],
  legs:[[1.081,1.366],[2.495,1.293]],places:[[.965,1.165,-1.27,.047,.214],[1.7,.922,-.017,-.175,.126],[2.402,.923,.037,-.221,.136]],sheet:[12,2,192]}
]
const diningTables=booths.filter(b=>b.edge).flatMap(b=>b.second?[b,{...b,...b.second}]:[b])
const roomBase=6.29,seatBase=6.611,seatTop=6.731,tableTop=7.029
const sheetUV=(x,y)=>[x/1024,y/1024]
const texBox=(x,y,w,h)=>[sheetUV(x,y+h),sheetUV(x+w,y+h),sheetUV(x+w,y),sheetUV(x,y)]
const oakUV=({sheet:[x,y,k]},u,v)=>[x+(u-.53)*k,y+(v-.52)*k]
const deckUV=([u,v])=>[10+(u+18.25)*66.7,534+(v+8.35)*21]
const cupAt=([x,z,t=0,u=-.192,v=.118])=>[x+u*Math.cos(t)-v*Math.sin(t),z+u*Math.sin(t)+v*Math.cos(t)]
function fabrics(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=innerWidth<760?1024:1536
 const g=pen(canvas.getContext('2d'),letters)
 g.scale(canvas.width/1024,canvas.height/1024)
 let seed=158037
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function fill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function fade(x,y,w,h,a,b){
  const grad=g.createLinearGradient(x,y,x,y+h)
  grad.addColorStop(0,a);grad.addColorStop(1,b)
  fill(x,y,w,h,grad)
 }
 function stroke(p,c,r,loop=false){
  g.beginPath();g.moveTo(...p[0])
  for(let i=1;i<p.length;i++)g.lineTo(...p[i])
  if(loop)g.closePath()
  g.strokeStyle=c;g.lineWidth=r;g.stroke()
 }
 function oval(x,y,rx,ry,c){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI)
  g.fillStyle=c;g.fill()
 }
 // 横に走るオークの導管。長卓は腰裏からの反射、窓の二卓は奥からの日射を加える。
 fill(0,0,1024,768,'#a16030')
 fade(0,0,537,265,'#96521f','#ca7e39')
 fade(0,267,435,251,'#98582c','#bc7847')
 fade(559,1,460,239,'#d49f79','#885035')
 for(let j=0;j<2100;j++){
  const x=rand()*1090-90,y=rand()*520
  g.beginPath();g.moveTo(x,y)
  g.bezierCurveTo(x+90,y-4,x+158,y+3,x+237+rand()*175,y)
  g.strokeStyle=j%3?'rgba(83,30,14,.091)':'rgba(255,175,102,.169)'
  g.lineWidth=.27+rand()*.63;g.stroke()
 }
 for(let i=0;i<8200;i++)fill(rand()*1022,rand()*519,rand()*8+.4,.21+rand()*.55,i%3?'rgba(250,187,109,.224)':'rgba(51,16,5,.263)')
 for(const b of diningTables){
  const edge=b.edge.map(([x,z])=>oakUV(b,x,z))
  g.lineJoin='round'
  for(const r of [19,13,8,6])stroke(edge,'rgba(75,27,3,.054)',r,true)
  stroke(edge,'rgba(232,157,95,.42)',3.8,true)
  stroke(edge,'rgba(86,31,5,.42)',1.9,true)
  for(const p of b.places){
   for(const [q,r] of [[p,.152],[cupAt(p),.044]]){
    const [x,y]=oakUV(b,...q),k=b.sheet[2]*r
    for(let j=0;j<9;j++)oval(x+1.9,y+2.3,k*(.69+j*.047),k*(.68+j*.049),'rgba(46,11,4,.14)')
    if(r<.1){
     oval(x,y,k*.71,k*.71,'rgba(253,173,82,.68)')
     oval(x-1,y-1,k*.45,k*.55,'rgba(94,43,27,.68)')
    }
   }
  }
  if(!b.lamp)continue
  const [x,y]=oakUV(b,...b.lamp)
  for(let j=0;j<7;j++){
   oval(x+2,y+2,9+j*.82,9+j*.76,'rgba(47,13,1,.169)')
   oval(x+6,y+13,12+j,6+j,'rgba(69,27,9,.048)')
  }
 }
 // Pouchの床座と9月の二卓。赤黒の帯の上下で白い小菱の向きが反転する。
 fill(441,264,580,254,'#86101b')
 const ecru='#ff9567'
 for(const [y,h,c] of [[266,13,'#591020'],[280,4,'#361221'],[287,44,'#210d15'],[334,6,'#330c12'],[342,9,'#aa0b1b'],[359,7,'#200c18'],[375,30,'#1d0b10'],[414,7,'#200b10'],[430,9,'#a70f21'],[442,6,'#370818'],[450,45,'#1f0a0e'],[498,4,'#330a0f'],[505,8,'#b60e1e']])fill(443,y,574,h,c)
 const stitch=(x,y,w,h,c)=>{
  fill(x,y+1,w,h,'rgba(13,2,7,.5)')
  fill(x,y,w,h-1,c)
  fill(x+.5,y,w*.81,1.7,'rgba(255,157,102,.62)')
 }
 for(let i=-1;i<4;i++)for(let j=-7;j<=7;j++){
  const x=549+167*i+j*10.4,d=7-Math.abs(j)
  for(let k=0;k<Math.ceil(d/2);k++){
   const y=d*5.8-k*10.7
   if(x>448&&x<995){stitch(x,284+y,8,7,ecru);stitch(x,490-y,8,7,ecru)}
  }
 }
 for(let k=0;k<62;k++){
  const x=448+k*9.2
  for(const y of [366,405])stitch(x,y,5.7,3.2,'#bf8875')
  if(k%15>10)for(const y of [381,390])stitch(x,y,7,8,ecru)
  else for(const y of [382,394])stitch(x,y,5,4,'#a43036')
 }
 for(let i=0;i<158;i++)fill(447+i*3.58,267,.84,245,'rgba(10,0,2,.21)')
 for(let i=0;i<52;i++)fill(447,269+i*4.6,571,.88,'rgba(17,1,4,.28)')
 fade(446,410,569,108,'rgba(37,4,13,0)','rgba(23,1,5,.48)')
 for(let j=0;j<12;j++){
  const width=3+j*4.8
  fill(451,265,width,251,'rgba(18,1,4,.05)')
  fill(1008-width,265,width,251,'rgba(18,1,4,.05)')
 }
 // 窓の正面の写真2と見通し19。床板は窓の短手へ通り、端部を互い違いに継ぐ。
 fill(0,520,1024,250,'#91512c')
 for(let i=0;i<86;i++){
  const x=i*12
  for(let y=526-35*rand();y<767;){
   const end=Math.min(767,y+26+rand()*36),z=Math.max(522,y),d=Math.round(rand()*28)
   if(end>z){
    fill(x,z,12,end-z,'rgb('+(145+d)+','+(78+d)+','+(39+d)+')')
    fill(x,z,.57,end-z,'#764629')
    fill(x+1,z,.41,end-z,'#cb8450')
    fill(x,z,12,.31,'#724023')
    for(let k=0;k<10;k++){
     const a=x+1+k+rand(),h=z+(end-z)*.64
     g.beginPath();g.moveTo(a,z)
     g.bezierCurveTo(a+.5,z+1,a+1.82*Math.sin(i),h,a,end)
     g.strokeStyle=k%3?'rgba(56,19,9,.21)':'rgba(254,163,87,.23)'
     g.lineWidth=.19+.42*rand();g.stroke()
    }
    if(rand()<.12)for(const k of [0,1,2])oval(x+6.5,z+.45*(end-z),2.5-.78*k,(end-z)*(.27-.09*k),'rgba(65,23,11,.19)')
   }
   y=end
  }
 }
 fade(0,530,1024,128,'rgba(225,163,137,.33)','rgba(209,152,94,0)')
 for(const b of booths){
  const p=b.path.map(deckUV)
  g.lineJoin='round'
  for(let j=0;j<6;j++)stroke(p,'rgba(51,20,7,.046)',3+2*j,false)
  g.beginPath();g.moveTo(...p[0]);for(const t of p.slice(1))g.lineTo(...t)
  g.fillStyle='rgba(53,23,9,.31)';g.fill()
 }
 for(const b of diningTables){
  const {at}=axis(b.path[b.long||1],b.path[(b.long||1)+1])
  const shadow=b.edge.map(([u,v])=>deckUV(at(u+.04,v+.094)))
  for(let j=0;j<6;j++)stroke(shadow,'rgba(52,17,3,.04)',j*1.9+3,true)
  g.beginPath();g.moveTo(...shadow[0]);for(const t of shadow.slice(1))g.lineTo(...t)
  g.fillStyle='rgba(30,8,3,.42)';g.fill()
  for(const t of b.legs)for(let j=0;j<9;j++)oval(...deckUV(at(...t)),6+j,2+j/2,'rgba(16,6,4,.15)')
 }
 // 下1/4はf7の明色用。腰裏7.16mがUVの約957。目地を光源近くで淡くする。
 fill(0,768,1024,256,'#ddcbb0')
 const light=[[769,'#887561'],[801,'#b9a593'],[883,'#dacbbf'],[911,'#e4d4bd'],[934,'#fce1ad'],[946,'#fff1b9'],[955,'#fffef0'],[961,'#fff9d8'],[982,'#996442'],[1023,'#776253']]
 for(let j=1;j<light.length;j++){
  const [y,c]=light[j-1],[h,d]=light[j]
  fade(0,y,533,h-y,c,d)
 }
 for(let i=0;i<1500;i++)oval(rand()*530,773+rand()*184,rand()*1.3,rand()*.99,i%3?'rgba(83,57,29,.086)':'rgba(250,241,206,.3)')
 const dots=[]
 for(let i=-1;i<=12;i++)for(let j=-1;j<=5;j++)dots.push([(i+rand()*.72)*38,761+(j+rand()*.78)*53])
 for(const [x,y] of dots){
  let p=[[0,770],[531,770],[531,1020],[0,1020]]
  for(const [u,v] of dots){
   if(x===u&&y===v||Math.hypot(u-x,v-y)>186)continue
   const out=[],d=([a,b])=>(a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y)
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],r=d(a),t=d(b)
    if(r<=0)out.push(a)
    if((r<0)!==(t<0))out.push(mix(a,b,r/(r-t)))
   }
   p=out
   if(!p.length)break
  }
  if(p.length>2){
   stroke(p.map(([x,y])=>[x+.46,y+.68]),'rgba(255,250,237,.52)',1.38,true)
   stroke(p,'rgba(79,53,36,.35)',.92,true)
  }
 }
 // 外から見える背の麻布と床座の毛足。卓下の木目を小上がりに流用しない。
 fade(406,769,126,104,'#f3e3cb','#c8af93')
 fill(406,873,126,151,'#b28875')
 for(let i=0;i<230;i++){
  const x=407+rand()*124,y=874+rand()*147
  oval(x,y,rand()*7,rand()*6,i%2?'rgba(68,41,31,.047)':'rgba(255,191,166,.09)')
 }
 for(let i=0;i<3000;i++){
  const x=407+rand()*123,y=772+rand()*248
  fill(x,y,rand()*.6+.38,rand()+.6,i%2?'rgba(78,37,9,.17)':'rgba(255,238,204,.25)')
 }
 for(let i=0;i<63;i++){
  fill(407+i*1.97,772,.75,98,'rgba(93,53,28,.088)')
  fill(407,772+i*1.54,124,.77,'rgba(255,249,230,.23)')
 }
 // 布張り。左113は背板、右118は座面。クッションに対応する反復単位に陰を焼く。
 fade(537,771,240,244,'#ecd5b2','#b89472')
 fade(538,774,112,36,'#f8e9d2','#dec9ae')
 fade(538,810,112,132,'#dec9ae','#cfb696')
 fade(538,942,112,70,'#cfb696','#856042')
 fade(653,774,120,79,'#a47858','#eed8b8')
 fade(653,853,120,71,'#eed8b8','#e7caa1')
 fade(653,924,120,87,'#e7caa1','#966e4a')
 for(let j=0;j<14;j++){
  oval(592,933,24+j*1.5,58+j*1.63,'rgba(41,18,11,.046)')
  oval(711,815,25+j*1.19,24+j*1.52,'rgba(58,30,14,.095)')
 }
 for(let i=0;i<164;i++){
  fill(538+i*1.45,774,.68,242,'rgba(77,52,32,.105)')
  fill(538,775+i*1.47,238,.74,'rgba(255,242,209,.15)')
 }
 for(let i=0;i<4500;i++){
  const x=538+rand()*235,y=774+rand()*240
  fill(x,y,.92,rand()*2.25,i%2?'rgba(73,45,21,.19)':'rgba(255,239,211,.48)')
 }
 // 編み込みは藁色の螺旋。中央の菱、途中の輪、巻き上げた赤い縁にだけ色糸を通す。
 const braid=['#972d42','#c66d54','#f5dfae','#602441','#a70f41','#e6bb86']
 oval(901,895,119,119,'#c99864')
 for(let j=0;j<32;j++){
  const r=1.7+j*3.62
  g.beginPath();g.arc(901,895,r,0,Math.PI*2)
  g.strokeStyle=j%2?'#efcf99':'#e3b780';g.lineWidth=3.4;g.stroke()
  g.setLineDash([1.4,2]);g.strokeStyle='#fff3cf';g.lineWidth=2.1;g.stroke();g.setLineDash([])
  if(j>8&&j<18||j>21&&j<30)continue
  const count=j<9?Math.max(6,j*6):j<30?80:158
  for(let i=0;i<count;i++){
   if(j===18&&i%4||j===21&&i%4!==2||j===20&&i%4===0||j===19&&i%4===2)continue
   const t=i*Math.PI*2/count
   const c=braid[(i+2*j)%6],a=t+(j===31?.029:.067)
   stroke([[901+(r-1.72)*Math.cos(t),895+(r-1.72)*Math.sin(t)],[901+(r+1.75)*Math.cos(a),895+(r+1.75)*Math.sin(a)]],c,j<30?2.63:3.16)
  }
 }
 // 上側3/4は看板と同じ色抜き条件。織りの白はアイボリー色を別のUVから引く。
 fill(0,0,1024,766,'rgba(99,39,12,.034)')
 const t=new T.CanvasTexture(canvas)
 t.flipY=false;t.anisotropy=4;fixedPrint(t)
 return t
}
function cushion(B,at,x,y,w,variation){
 // 中央をつまんだ上辺、四隅の耳、背板側へ倒れた袋、左右に広がる詰め物。
 const h=.279+.014*Math.cos(variation),nx=innerWidth<760?7:10,ny=8
 const phase=Math.sin(variation*.87),roll=Math.cos(variation*3.34)
 const point=(i,j,rear=false)=>{
  const u=i/nx,v=j/ny,s=Math.sin(Math.PI*u),f=Math.sin(Math.PI*v)
  const a=(u-.5)*(w-.013*f+.009*Math.cos(variation+v*7))+.023*phase*v
  const seam=.252-.119*v+.04*a*roll+.007*Math.sin(u*6.28+variation)*s
  const t=s*f,bend=.01*Math.sin(15*u+v*2+variation)*s
  const z=seam+(rear?(-.049*t):(.117*t+.048*(s+.39*f-1.39*t)+bend+.006))+.009*f
  const crease=.026*Math.pow(s,6)+.008*s*Math.sin(16*u+variation)
  const base=-.002-.002*f+.003*Math.sin(u*16+variation)
  const k=y+base+v*(h+.057*roll*a)-v*v*v*crease
  return world(at(x+a,z),k)
 }
 // 下辺の生成りの縫い代と、上辺の折返し。端の色まで側面へ回す。
 const rows=[0,.55,1.69,2.9,3.95,5.12,6.31,7.22,8]
 for(let j=0;j<ny;j++){
  const l=rows[j],r=rows[j+1]
  for(let i=0;i<nx;i++){
   const q=[[i,l],[i+1,l],[i+1,r],[i,r]]
   const pts=q.map(([a,b])=>point(a,b))
   const border=j===0||j===ny-1
   const u=border?texBox(675+i*6,864+(j?0:45),6,14):q.map(([a,b])=>sheetUV(460+a*54,511-36*(b-.55)))
   B.face(pts,cream,7,u)
  }
  for(const i of [0,nx])B.face([point(i,l),point(i,r),point(i,r,true),point(i,l,true)],0xead5b7)
 }
 for(let i=0;i<nx;i++)for(const j of [0,ny]){
  const a=point(i,j),b=point(i+1,j),c=point(i+1,j,true),d=point(i,j,true)
  const rim=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5+(j?.005:-.002),(a[2]+b[2])*.5]
  B.face([a,b,rim(b,c),rim(a,d)],0xf5e4c6,4)
  B.face([rim(a,d),rim(b,c),c,d],0xdac4a2)
 }
 // 背側の曲面は外周の全頂点を共有する。
 const loop=[]
 for(let i=0;i<nx;i++)loop.push(point(i,0,true))
 for(let j=0;j<ny;j++)loop.push(point(nx,rows[j],true))
 for(let i=nx;i>0;i--)loop.push(point(i,ny,true))
 for(let j=ny;j>0;j--)loop.push(point(0,rows[j],true))
 const center=point(nx/2,ny/2,true)
 for(let i=0;i<loop.length;i++)B.face([center,loop[i],loop[(i+1)%loop.length]],0xd0ae83)
}
function salon(B,W,b,n){
 const {path:p,mats,shoes=[],drawers=[]}=b,{face,box,rod}=B
 const Y=roomBase,s=seatBase
 const last=p.length-1
 const runs=p.slice(1).map((e,i)=>axis(p[i],e))
 // 相隣る壁のなす角の二等分線で布と木の小口を突き合わせる。
 const joins=p.map(([x,z],i)=>{
  const a=(runs[i-1]||runs[0]).at(0,1),b=(runs[i]||runs.at(-1)).at(0,1)
  const d=p[Math.max(0,i-1)],e=p[Math.min(i,last-1)]
  const u=a[0]-d[0],v=a[1]-d[1],w=b[0]-e[0],h=b[1]-e[1]
  const m=1+u*w+v*h
  return r=>[x+r*(u+w)/m,z+r*(v+h)/m]
 })
 // 通路側の切れ目は卓と小上がりの内側へ抜けない範囲で確保。
 for(let i=0;i<p.length;i++)W.block(p[i],p[(i+1)%p.length],.156,true)
 W.enclose(p)
 if(mats){
  const floor=[...p]
  if(n===0){
   // 窓の右下を見返した来場写真7。履物棚の隣に二つの踏面が納まる。
   const {at,l}=axis(p[last],p[0])
   floor.push(at(.01,.409),at(l-.01,.409))
   for(let j=0;j<2;j++){
    const d=.102+.203*j,k=Y+.106*(j+1)
    box(at(.009,d),at(l-.009,d),Y,k-Y,.202,0x764227,3)
    box(at(.009,d),at(l-.009,d),k-.008,.009,.206,0xad7547,3)
    box(at(.009,d+.088),at(l-.009,d+.088),k+.001,.001,.028,0x663721)
   }
   B.wall(at(.009,.407),at(l-.009,.407),Y,s,0x67361f,3)
   for(const d of [.009,l-.009])B.wall(at(d),at(d,.409),Y,s,0x76482d,3)
  }else B.wall(p[last],p[0],Y,s,0x784329,3)
  const mesh=T.ShapeUtils.triangulateShape(floor.map(a=>new T.Vector2(...a)),[])
  const cx=mats[0][0],cz=mats.reduce((s,v)=>s+v[1],0)/mats.length
  for(const tri of mesh){
   const q=tri.map(i=>floor[i])
   face(q.map(a=>world(a,s)),cream,7,q.map(([x,z])=>sheetUV(468+(x-cx)*22,950+(z-cz)*24)))
  }
  for(const [u,v,r] of mats){
   for(let j=0;j<3;j++)B.disc([u,v],s+.0006+j*.00072,r+.033-.012*j,[0xad7e6b,0x916450,0x674137][j],0,36)
  }
  for(const [u,v,r] of mats){
   const rim=[],t=[]
   for(let j=0;j<36;j++){
    const a=j*Math.PI/18,c=Math.cos(a),k=Math.sin(a)
    rim.push(world([u+c*r,v+k*r],s+.009));t.push(sheetUV(901+114*c,895+114*k))
   }
   rod([u,v],s,[u,v],s+.009,r,0xae5145,0,36)
   face(rim,cream,7,t)
  }
 }
 for(let i=0;i<last;i++){
  const {at,l,from}=runs[i]
  // 長卓で途切れる手前の背。ソファ端の座面を包む短い折返し。室内16の手前右。
  if(n===5&&i===last-1){
   const q=(u,d,h)=>world(at(l-d,u),h)
   const rows=[[-.001,s],[-.001,Y+.849],[.008,Y+.876],[.025,Y+.886],[.068,Y+.88],[.088,Y+.863],[.169,seatTop],[.16,s]]
   for(let j=1;j<rows.length;j++){
    const [d,h]=rows[j-1],[e,k]=rows[j]
    face([q(.002,d,h),q(.662,d,h),q(.662,e,k),q(.002,e,k)],cream,7,texBox(410,781,112,j===1?74:12))
   }
   for(const u of [.002,.662])face(rows.map(([d,h])=>q(u,d,h)),0xead7b8)
  }
  const xy=(r,u)=>mix(joins[i](r),joins[i+1](r),u)
  const side=(d,h,t,w,c,f=0,uv)=>{
   face([world(xy(d,0),h),world(xy(d,1),h),world(xy(t,1),w),world(xy(t,0),w)],c,f,uv)
  }
  const cap=(d,h,t,w,c)=>{
   if(i===0||i===last-1){
    const k=i===0?0:1
    face([world(xy(d,k),h[0]),world(xy(t,k),h[1]),world(xy(t,k),w[1]),world(xy(d,k),w[0])],c)
   }
  }
  // 床際の細い影と、履物用の箱を分割した木製台輪。
  side(.029,Y,.029,Y+.032,0x40281e)
  side(.029,Y+.032,0,Y+.041,0x63412f)
  side(.664,Y,.664,s-.016,0x5f402c,3)
  side(.664,s-.016,.66,s,0x44221c)
  side(.664,Y+.013,.667,Y+.028,0x2d1e1a)
  if(b.edge&&i===(b.long||1)){
   box(at(l/2-.092,.668),at(l/2+.092,.668),Y+.117,.057,.008,0x271e1e)
   for(const t of [-.05,.05])box(at(l/2+t-.012,.674),at(l/2+t+.012,.674),Y+.132,.027,.007,0x413737)
  }
  if(shoes.includes(i)){
   const count=n===1&&i===0?4:n===2?3:Math.max(2,Math.round(l/.416))
   side(0,Y+.04,0,Y+.061,frame)
   side(0,Y+.061,.302,Y+.061,0x523524)
   side(.302,Y+.061,.302,s,0x170e0a)
   side(.302,s-.021,0,s-.021,0x39241b)
   side(0,s-.021,0,s,frame)
   // 奥板と仕切りの隙間に斜めの小口を立てる。
   for(let j=0;j<=count;j++){
    const d=.015+j*(l-.03)/count
    box(at(d),xy(.302,d/l),Y+.06,.247,.023,0x7a5038,3)
   }
  }else{
   side(0,Y+.04,0,s,0x764b34,3)
   if(drawers.includes(i)){
    // 入口側の一段低い引出しと次の一段が入れ子。上は座布団と同じ布張り。
    const start=.017,end=l-.016,cut=l*.51
    box(at(start,-.006),at(end,-.006),Y+.043,.258,.012,0x3e2119)
    for(const [a,b,c,h] of [[start,cut,.046,.118],[start,cut,.17,.127],[cut+.005,end,.046,.251]]){
     box(at(a,-.014),at(b,-.014),Y+c,h,.011,0x82543b,3)
     box(at((a+b)*.5-.051,-.021),at((a+b)*.5+.051,-.021),Y+c+h*.55,.012,.009,ink)
    }
   }
  }
  cap(0,[Y,Y],.664,[s,s],0x714932)
  const trim=[0,.5,1].map(t=>xy(.613,t))
  if(l>1.36)for(let j=0;j<2;j++){
   const a=trim[j],c=trim[j+1]
   rod(a,seatTop-.008,c,seatTop-.008,.0028,0xb89874,0,4)
  }
  const a=from(xy(.328,0))[0],z=from(xy(.328,1))[0]
  // 実写で見える背当ての数。長卓の端と窓の二卓の真ん中は空ける。
  const centers=[
   [[.46],[.55],[.36,.70],[.36,.64],[]],
   [[],[.34,.68],[.298,.696],[.36,.72],[]],
   [[],[.434],[.315,.69],[.212,.439,.79],[.287,.676],[.52]],
   [[.31,.675],[.24,.5,.78],[.27,.744],[]],
   [[.31,.64],[.269,.534,.758],[.45],[]],
   [[.814],[.632],[.091,.407,.613,.906],[.51]]
  ][n][i].map(t=>a+(z-a)*t)
  for(const [j,x] of centers.entries()){
   cushion(B,at,x,seatTop,.424+.018*Math.cos(n+3*j),j*3+n*4+i*2)
  }
  // 一枚ごとに背と座面の陰の中心をそろえる。
  const textile=(d,h,e,t,seat)=>{
   const u=seat?655:540,lo=seat?941:793,hi=seat?780:968
   const loX=from(xy(d,0))[0],hiX=from(xy(d,1))[0]
   const point=(x,r,y)=>{
    const l=from(xy(r,0))[0],k=from(xy(r,1))[0]
    return world(xy(r,Math.min(1,Math.max(0,(x-l)/(k-l)))),y)
   }
   const left=Math.min(loX,from(xy(e,0))[0]),right=Math.max(hiX,from(xy(e,1))[0])
   const cell=(x,y,f,g)=>{
    const uv=[[f,lo],[g,lo],[g,hi],[f,hi]].map(([a,b])=>sheetUV(a,b))
    face([point(x,d,h),point(y,d,h),point(y,e,t),point(x,e,t)],cream,7,uv)
   }
   if(!centers.length)cell(left,right,u,u+12)
   else for(let j=0;j<centers.length;j++){
    const x=centers[j]
    const l=j?(centers[j-1]+x)*.5:left,k=j===centers.length-1?right:(centers[j+1]+x)*.5
    const r=Math.min(.388,x-l,k-x)
    if(x-r>l+.0001)cell(l,x-r,u+7,u)
    cell(x-r,x+r,u,u+(seat?114:105))
    if(k>x+r+.0001)cell(x+r,k,u+(seat?114:105),u+(seat?104:97))
   }
  }
  // 側面も織布を回す。背は端が膨らんで細い谷になり、木製の台輪との間に影が入る。
  const profile=(rings)=>{
   for(let j=1;j<rings.length;j++){
    const [a,h]=rings[j-1],[b,t,col,swatch]=rings[j]
    if(swatch===1||swatch===2)textile(a,h,b,t,swatch===1)
    else side(a,h,b,t,col,swatch?7:0,swatch)
   }
   if(i===0||i===last-1){
    const points=rings.map(([d,h])=>new T.Vector2(d,h))
    for(const tri of T.ShapeUtils.triangulateShape(points,[])){
     face(tri.map(k=>world(xy(rings[k][0],i===0?0:1),rings[k][1])),cream,7,
       tri.map(k=>sheetUV(411+154*rings[k][0],779+(Y+.887-rings[k][1])*150)))
    }
   }
  }
  const front=.675
  profile([[.175,s],[front-.024,s,0x78573a],[front-.009,s+.009,0xc3a788],
   [front,s+.025,cream,texBox(656,975,112,26)],[front,seatTop-.032,cream,texBox(656,961,112,16)],
   [front-.004,seatTop-.017,cream,texBox(656,945,112,17)],[front-.014,seatTop-.006,cream,texBox(656,934,112,11)],
   [front-.037,seatTop,cream,texBox(656,928,112,6)],[.61,seatTop,cream,texBox(656,923,112,6)],
   [.194,seatTop,cream,1],[.163,seatTop-.014,0xbfa68c]])
  const panel=texBox(410,778,117,85)
  profile([[0,s],[0,Y+.853,cream,panel],[.004,Y+.871,cream,texBox(541,789,17,13)],
   [.016,Y+.883,cream,texBox(542,782,19,8)],[.036,Y+.887,cream,texBox(542,778,20,5)],
   [.071,Y+.884,cream,texBox(544,777,19,6)],[.089,Y+.873,cream,texBox(542,780,17,6)],
   [.098,Y+.854,cream,texBox(542,786,18,8)],[.198,seatTop-.006,cream,2],
   [.21,s,0xba9d7c],[0,s,0x887056]])
  if(i){
   const a=xy(.21,0),b=xy(.651,0),c=xy(.037,0)
   rod(a,seatTop-.001,b,seatTop-.001,.0026,0x946b4a,0,4)
   rod(a,seatTop,c,Y+.884,.0024,0x9c794f,0,4)
  }
  if(mats&&((n===2&&(i===2||i===3||i===4))||(n===0&&(i===2||i===3))||(n===4&&i===1))){
   const d=a+(z-a)*(n===2&&i===3?.609:.092)
   sideRest(B,(x,v)=>at(d+x,v),.18)
  }
  if(mats&&(i===0||i===last-1)){
   const d=i===0?.11:l-.11
   const q=(x,z)=>at(d+x,z)
   sideRest(B,q,.181)
  }
 }
}
function sideRest(B,q,w){
 // 写真6。横長の脇息は上の稜線が細く、座面に向かって広がる台形。
 const y=seatTop
 const points=[[-.40,.002],[.4,.002],[.48,.009],[.5,.02],[.463,.058],
  [.231,.209],[.184,.222],[.121,.228],[-.117,.228],[-.188,.222],[-.239,.207],
  [-.465,.053],[-.5,.019],[-.484,.01]]
 const ring=(d,scale)=>points.map(([u,h])=>world(q(u*w*scale,d),y+.114+(h-.114)*scale))
 const cap=points.map(([u,h])=>sheetUV(467+u*98,862-340*h))
 let prev=ring(.202,.89)
 B.face(prev,cream,7,cap)
 for(const [d,k] of [[.215,.985],[.391,1],[.632,.992],[.647,.89]]){
  const next=ring(d,k)
  for(let j=0;j<points.length;j++){
   const i=(j+1)%points.length
   const h=t=>862-points[t][1]*340
   B.face([prev[j],prev[i],next[i],next[j]],cream,7,[sheetUV(411,h(j)),sheetUV(411,h(i)),sheetUV(524,h(i)),sheetUV(524,h(j))])
  }
  prev=next
 }
 B.face(prev,cream,7,cap)
 B.box(q(0,.216),q(0,.632),y-.001,.004,w*.823,0x79583d)
}
// 16と4、閉店前の23。長辺に対し通路側の辺が折れ、短辺ごとに奥行きが異なる。
// 丸めた五角形の上面、厚さ約28mmの小口、上下の面取り、黒い脚の台座を分ける。
function oakTable(B,G,b){
 const {at}=axis(b.path[b.long||1],b.path[(b.long||1)+1]),p=b.edge
 const rim=(d,h)=>{
  const points=[]
  for(let i=0;i<p.length;i++){
   const a=p[(i-1+p.length)%p.length],o=p[i],c=p[(i+1)%p.length]
   const delta=x=>[x[0]-o[0],x[1]-o[1]],unit=x=>delta(x).map(t=>t/Math.hypot(...delta(x)))
   const [x,z]=unit(a),[u,v]=unit(c)
   const theta=.5*Math.acos(Math.max(-1,Math.min(1,x*u+z*v))),r=.091
   const k=r/Math.sin(theta)/Math.hypot(x+u,z+v)
   const ox=o[0]+k*(x+u),oz=o[1]+k*(z+v)
   const start=Math.atan2(x,-z)
   const arc=Math.PI-2*theta
   for(let j=0;j<=6;j++){
    const t=start+arc*j/6
    const a=ox+(r-d)*Math.cos(t),b=oz+(r-d)*Math.sin(t)
    points.push([a,b,world(at(a,b),h)])
   }
  }
  return points
 }
 const h=tableTop,top=rim(.005,h)
 B.face(top.map(e=>e[2]),wood,7,top.map(([x,z])=>sheetUV(...oakUV(b,x,z))))
 let ring=top
 for(const [d,u,col,finish] of [[.002,.001,0xd19558,4],[0,.004,0xc48c55,3],[0,.018,0x9b5d31,3],[.004,.024,0x824224,3],[.013,.028,0x633722,3]]){
  const q=rim(d,h-u)
  for(let i=0;i<q.length;i++){
   const j=(i+1)%q.length
   B.face([ring[i][2],ring[j][2],q[j][2],q[i][2]],col,finish)
  }
  ring=q
 }
 B.face(ring.map(e=>e[2]),0x875030,3)
 for(const [x,z] of b.legs){
  const a=at(x,z)
  B.lathe(a,roomBase,[[0,.081],[.009,.081],[.014,.069],[.678,.069],[.694,.111],[.711,.111]],0x241f1c,0,16)
 }
 // 9月の窓際2、6の円盤形の灯具。倒れ込みを防ぐ台座、首、笠、下面の拡散板。
 if(b.lamp){
  const a=at(...b.lamp)
  B.lathe(a,h,[[0,.05],[.004,.053],[.034,.053],[.039,.048],[.041,.013],[.051,.007],[.281,.006],[.295,.019]],0xb68946,22,14)
  B.disc(a,h+.29,.068,0xffdfa2,5,19)
  B.disc(a,h+.2896,.068,0xffdfa2,21,19)
  B.lathe(a,h,[[.29,.064],[.296,.08],[.3,.081],[.308,.036],[.3085,.021]],0xc69d61,22,20)
  B.disc(a,h+.3085,.021,0xac7940,22,14)
 }
 for(const place of b.places)service(B,G,at,place)
}
function service(B,G,at,place){
 const [x,z,t=0]=place,c=Math.cos(t),s=Math.sin(t)
 const pt=(a,b)=>at(x-1.06*c*a-1.08*s*b,z-1.06*s*a+1.08*c*b)
 const level=tableTop
 const lift=(u,v,y)=>world(pt(u,v),level+y)
 const plate=pt(0,0)
 // 階段29。白磁の見込みと縁の間に放射状の畝、釉薬のハイライト。
 B.lathe(plate,level,[[0,.087],[.004,.092],[.011,.128],[.026,.151],[.03,.152],[.0315,.148],[.01,.094]],0xf9ecd6,4,32)
 B.disc(plate,level+.0103,.094,0xf3e8d4,4,30)
 const ray=(r,a,h)=>world([plate[0]+r*Math.cos(a),plate[1]+r*Math.sin(a)],level+h)
 const flutes=innerWidth<760?68:108
 for(let i=0;i<flutes;i++){
  const a=i*Math.PI*2/flutes
  B.face([ray(.101,a,.0135),ray(.144,a,.0309),ray(.144,a+.023,.0309),ray(.101,a+.024,.0135)],i%5?0xd8cbb5:0xb6a990,4)
 }
 // 一つ折りにした布を受皿の曲面に沿わせ、金色の三本の上に斜めの折り目を回す。
 const bed=(x,z)=>.012+Math.max(0,Math.hypot(x,z)-.086)*.394
 const zip=(a,b,c,f=0)=>{for(let i=1;i<a.length;i++)B.face([a[i-1],a[i],b[i],b[i-1]],c,f)}
 let row
 for(const v of [-.116,-.079,-.045,.068,.107]){
  const p=[-.061,-.044,0,.048,.059].map(u=>lift(u,v,bed(u,v)))
  if(row)zip(row,p,0xf8efdd,4)
  row=p
 }
 // 四本の爪、ナイフの刃、楕円形の匙のくぼみ。
 for(const i of [-1,0,1]){
  const a=i*.032
  B.rod(pt(a,-.076),level+.024,pt(a,.063),level+.033,.0047,0xbb8d40,22,5)
 }
 for(let i=0;i<4;i++)B.rod(pt(-.042+.006*i,.075),level+.037,pt(-.042+.006*i,.113),level+.046,.00195,0xd8ac65,22,4,.001)
 B.face([lift(-.045,.077,.037),lift(-.022,.077,.037),lift(-.031,.051,.032),lift(-.036,.051,.032)],0xe4b662,22)
 B.face([lift(-.005,.045,.031),lift(.003,.051,.034),lift(.009,.114,.047),lift(.002,.121,.047),lift(-.005,.109,.044)],0xa17535,22)
 B.rod(pt(-.004,.047),level+.033,pt(-.004,.107),level+.046,.0018,0xf6bf66,22,4)
 const spoon=(a,r,y)=>lift(.032+.017*r*Math.cos(a),.089+.026*r*Math.sin(a),y+.0045*r*Math.sin(a))
 const circle=(r,y)=>Array.from({length:15},(_,i)=>spoon(i*Math.PI/7,r,y))
 zip(circle(1,.047),circle(.68,.038),0xdca950,22)
 zip(circle(.68,.038),circle(.09,.034),0xffcf83,22)
 row=null
 const across=[-.062,-.058,-.044,-.022,.005,.028,.049,.062]
 const cloth=(u,v)=>{
  const z=-.114+v*(.141+u*.56)
  const y=bed(u,z)+.019+(.003*Math.cos(u*150)+.005*(1-u*u/.004))*(1-.67*v)+.012*v
  return lift(u,z,y)
 }
 for(const v of [0,.18,.47,.89,.98,1]){
  const p=across.map(u=>cloth(u,v))
  if(row)zip(row,p,v===1?0xfff9ed:0xfff5df,4)
  row=p
 }
 const drop=(p,h)=>[p[0],p[1]-h,p[2]]
 zip(row,row.map(p=>drop(p,.004)),0xc9b8a3)
 const ends=across.map(u=>cloth(u,0))
 zip(ends,ends.map(p=>drop(p,.024)),0xcdbda9)
 for(const t of [.003,.009,.014,.02])zip(ends.map(p=>drop(p,t)),ends.map(p=>drop(p,t+.0037)),0xf7eddb,4)
 for(const u of [-.062,.062]){
  const edge=[0,.18,.47,.89,.98,1].map(v=>cloth(u,v))
  zip(edge,edge.map(p=>drop(p,.018)),0xcaba9e)
 }
 // 飲み口と厚い底。透明なグラスの両側に窓枠と灯りの細い映り込み。
 const cup=at(...cupAt(place))
 G.lathe(cup,level,[[.003,.034],[.015,.038],[.089,.047]],white,8,16)
 G.disc(cup,level+.014,.037,white,8,16)
 B.lathe(cup,level,[[0,.034],[.003,.038],[.007,.036],[.012,.037]],0x96795a,22,14)
 B.lathe(cup,level,[[.088,.047],[.09,.047],[.0904,.0455]],0x977b54,22,16)
 for(const t of [.2,.36,2.89,3.04,4.4]){
  const a=r=>[cup[0]+r*Math.cos(t),cup[1]+r*Math.sin(t)]
  B.rod(a(.038),level+.015,a(.047),level+.088,.00087,t===.2||t===2.89?0xffedc6:0x6c4b33,4,3)
 }
}
// 室内17・階段5/23。側壁の腰裏から上向きに回る光、木梁に挟まる配線溝と白い筒形灯。
function dining(B,W,G){
 const {box,rod,disc,face,wall,lathe}=B
 const y=roomBase
 const indices=T.ShapeUtils.triangulateShape(hall.map(a=>new T.Vector2(...a)),[])
 for(const tri of indices){
  const q=tri.map(i=>hall[i])
  face(q.map(a=>world(a,y)),wood,7,q.map(a=>sheetUV(...deckUV(a))))
  face(q.map(a=>world(a,9.94)),0xf1dfc6)
 }
 const plaster=(a,b,h=y,k=9.94)=>{
  const {at,l}=axis(a,b)
  const count=1
  for(let i=0;i<count;i++){
   const q=at(l*i/count,.026),r=at(l*(i+1)/count,.026)
   const u=782+(9.94-k)*63,v=782+(9.94-h)*63
   wall(q,r,h,k,stone,7,texBox(10,u,Math.min(381,l/count*60),v-u))
  }
 }
 for(let i=1;i<4;i++){
  const a=hall[i],b=hall[i+1],{at,l}=axis(a,b)
  plaster(a,b)
  // 腰裏のアルミ見切り。返り光は同じ壁の目地を途切れさせず、上まで連続させる。
  box(at(0,.053),at(l,.053),7.154,.012,.05,0xfffadb,5)
  box(at(0,.058),at(l,.058),y,.841,.094,0xccba9f)
 }
 plaster([-17.135,-2.974],[-16.565,-4.584],8.64)
 plaster([-17.47,-3.093],[-17.135,-2.974])
 plaster([-16.565,-4.584],[-16.905,-4.706])
 for(const [a,b] of [[[-16.02,-7.04],[-15.1,-7.12]],[[-18.208,-1.01],[-17.475,-3.102]],[[-16.895,-4.686],[-16.043,-7.09]]])plaster(a,b)
 // 入口反対側の小窓。階段6と室内17の室内側の見込みまで。既存外壁は残す。
 const inset=axis([-6.72,-7.96],[-3.78,-8.24]).at
 plaster(inset(0,.225),inset(.279,.225))
 plaster(inset(2.232,.225),inset(2.95,.225))
 plaster(inset(.279,.225),inset(2.232,.225),8.763)
 plaster(inset(.279,.225),inset(2.232,.225),y,7.159)
 for(const a of [.279,2.232]){
  wall(inset(a,.044),inset(a,.261),7.159,8.763,cream)
  box(inset(a,.051),inset(a,.111),7.159,1.604,.087,ink)
 }
 for(const h of [7.124,8.739])box(inset(.279,.146),inset(2.232,.146),h,.047,.227,0xe7d7bd)
 wall(inset(.279,.037),inset(2.232,.037),7.159,8.763,0xfcfaff,16)
 wall(inset(.279,.04),inset(2.232,.04),7.159,8.763,0x1f2331,17)
 for(const u of [.335,2.176])box(inset(u,.052),inset(u,.096),7.159,1.604,.043,0x393332)
 for(const h of [7.159,8.744])box(inset(.3,.064),inset(2.21,.064),h,.019,.057,0x483f36)
 G.wall(inset(.279,.071),inset(2.232,.071),7.159,8.763,white,8)
 W.block(inset(.002,.19),inset(2.951,.19),.211,true)
 // 連絡口の見込みと扉脇の低い棚。
 const door=axis([-17.135,-2.974],[-16.565,-4.584])
 for(const i of [0,door.l])box(door.at(i,-.068),door.at(i,.055),y,2.374,.054,frame,3)
 box(door.at(0),door.at(door.l),8.615,.045,.169,0x9e704b,3)
 box([-17.625,-1.811],[-17.246,-2.881],y,.824,.36,0x785036,3)
 box([-17.621,-1.814],[-17.242,-2.882],7.114,.039,.397,0xe2cfb7)
 W.block([-17.625,-1.811],[-17.246,-2.881],.345,true)
 // 隣接する背の間の暗い溝。小口から床が光って見えないよう、すき間に芯を通す。
 for(const [b,i,j,c,k,m] of [[5,1,2,4,3,2],[1,1,2,0,4,3],[3,0,1,2,6,5]]){
  const a=booths[b].path,d=booths[c].path
  const q=[a[i],a[j],d[m],d[k]]
  wall(a[j],d[m],seatBase,7.151,0xb29371)
  wall(a[i],d[k],y,seatBase,0x78523d,3)
  // 背と背が並ぶ仕切り。天端より少し低く布を張り、底に木の見切りが残る。
  face(q.map(p=>world(p,7.151)),cream,7,texBox(540,784,11,15))
  wall(a[i],d[k],seatBase,7.151,cream,7,texBox(410,783,112,77))
  W.block(a[i],d[k],.159,true)
 }
 // 既存窓に深い額縁と腕の短いポット。床座の窓下に小さな銀器が並ぶ。
 // 背もたれと外壁の間を低い棚でつなぐ。
 for(const [i,j,k] of [[0,1,0],[1,2,0],[2,2,0],[2,3,1],[2,4,2],[3,1,2],[4,1,3],[5,2,3]]){
  const a=booths[i].path[j],b=booths[i].path[j+1],q=axis(hall[k],hall[(k+1)%hall.length])
  const lo=q.from(a)[0],hi=q.from(b)[0],r=q.at(lo,.042),s=q.at(hi,.042)
  face([a,b,s,r].map(x=>world(x,7.149)),k?0xfff1bc:0xdccfbf,5)
  wall(a,r,y,7.149,0xb89d80);wall(b,s,y,7.149,0xb89d80)
  W.block(a,r,.13,true);W.block(b,s,.13,true)
 }
 const win=axis([-15.095,-6.813],[-9.515,-7.343])
 W.block(win.at(0,.175),win.at(win.l,.175),.254,true)
 for(const d of [0,win.l])box(win.at(d,.012),win.at(d,.29),7.137,1.558,.116,cream)
 for(const h of [7.115,8.645])box(win.at(0,.155),win.at(win.l,.155),h,.082,.308,0xe8d8bf)
 // 来場者の内観2・6・7と「万博訪問記」の接写。先の下がった嘴、鎖、環状の耳。
 const sill=7.197
 for(const [d,k] of [[.32,.82],[.581,.93],[.861,.78],[1.161,.88],[3.099,.85],[3.521,1.09],[3.991,.91],[4.404,.99],[4.845,.89]]){
  const q=(a=0)=>win.at(d+k*a,.157),h=t=>sill+k*t
  const range=(arr,c,n)=>lathe(q(),sill,arr.map(([y,r])=>[y*k,r*k]),c,22,n)
  range([[0,.048],[.009,.061],[.032,.073],[.063,.073],[.105,.056],[.162,.049],[.192,.063]],0xbcb2a5,12)
  range([[.189,.063],[.199,.063],[.205,.052],[.223,.029],[.232,.014],[.236,.004],[.246,.011],[.257,.002]],0xcf943b,10)
  range([[.09,.062],[.096,.062]],0x663c2c,12)
  const run=(path,col,n=4)=>{
   for(let i=1;i<path.length;i++){
    const [x,y,r]=path[i-1],[u,v,w]=path[i]
    rod(q(x),h(y),q(u),h(v),r*k,col,22,n,w*k)
   }
  }
  run([[-.034,.142,.027],[-.067,.181,.021],[-.093,.192,.014],[-.123,.19,.009],[-.15,.177,.002]],0xb4a188,7)
  run([[-.064,.196,.007],[-.09,.205,.006],[-.119,.2,.005],[-.146,.18,.002]],0xcb994b)
  run([[-.11,.198,.0018],[-.097,.11,.0016],[-.082,.092,.0014],[-.06,.095,.002]],0x9e7139,3)
  run([[.055,.194,.008],[.092,.188,.006],[.12,.174,.006],[.128,.151,.006],[.117,.126,.006],[.062,.064,.005]],0x92744d,5)
  rod(q(.043),h(.2),q(.058),h(.226),.006*k,brass,22,4,.003)
  disc(q(),sill+.0006,.076*k,0x8c7560,0,13)
 }
 // ポットの間の透明容器。2本は高さが違う。内容物の材質は未確定。
 for(const [x,h,r] of [[1.442,.189,.055],[1.721,.246,.06],[2.126,.101,.107],[5.112,.108,.089],[5.404,.174,.069]]){
  const a=win.at(x,.16)
  rod(a,sill,a,sill+h*.87,r*.84,0x8a7360,3,11)
  disc(a,sill+h*.87,r*.842,0x6b594b)
  for(let j=0;j<12;j++){
   const u=Math.sin(j*2.399)*r*.72,v=Math.cos(j*2.399)*r*.72
   const p=win.at(x+u,.16+v)
   rod(p,sill+.01,p,sill+h*(.76+.17*Math.sin(j)),r*.24,[0x69594c,0x594537,0xb19a76][j%3],3,4)
  }
  G.rod(a,sill,a,sill+h,r,white,8,11)
  lathe(a,sill,[[0,r],[.004,r],[.008,r-.003]],0xa89e8e,4,12)
  lathe(a,sill,[[h-.008,r],[h,r],[h+.001,r-.005]],0xbdb5b3,4,12)
 }
 // 窓の召合せと台石。金属枠の反射線と額縁の影を分離。
 for(const d of [.073,2.82,win.l-.073]){
  box(win.at(d,.07),win.at(d,.115),sill,1.448,.073,0x393330,3)
  box(win.at(d,.115),win.at(d,.123),sill,1.448,.034,0x594c40,4)
 }
 for(const h of [sill,8.629])box(win.at(.08,.065),win.at(win.l-.08,.065),h,.016,.027,ink)
 for(const d of [1.397,2.812,4.211])box(win.at(d,.019),win.at(d,.306),sill,.001,.004,0xb8ad9b)
 // 長卓の奥。天板に重ねた盆と小皿、赤褐色のコップの束を連絡口の横に寄せる。
 const rack=axis([-17.621,-1.814],[-17.242,-2.882]).at
 for(let j=0;j<3;j++){
  const y=7.155+j*.012
  box(rack(.102),rack(.496),y,.011,.314,0x3e3229)
  for(const k of [-1,1])box(rack(.102,k*.155),rack(.496,k*.155),y+.011,.005,.007,ink)
  const a=rack(.634)
  lathe(a,y,[[0,.04],[.011,.093],[.016,.097]],cream,4,12)
  disc(a,y+.016,.097,0xe3d8c0,4,12)
 }
 for(const x of [.872,1.027]){
  const a=rack(x)
  rod(a,7.153,a,7.419,.057,0x95441a,4,12,.067)
  for(let j=0;j<5;j++)rod(a,7.292+j*.033,a,7.297+j*.033,.069,0xa95c36,4,12)
  disc(a,7.42,.066,0x532b1e,0,12)
 }
 for(let i=0;i<11;i++){
  const u=-16.038+i*1.124
  const lo=-7.06-(u+16.07)*.095
  const hi=Math.min(2.15+(u+8.73)*.343,2.18-(u+8.73)*1.226)
  box([u,lo],[u,hi],9.598,.342,.221,0x805039,3)
  box([u,lo],[u,hi],9.594,.009,.21,0x83583a,3)
  if(i<10){
   box([u+.554,lo],[u+.554,hi-.24],9.928,.012,.034,0xe0d0bb)
   box([u+.554,lo],[u+.554,hi-.24],9.926,.004,.013,0x866f5b)
  }
  box([u+.119,lo],[u+.119,hi],9.913,.021,.049,0x785a44)
  if(i===3||i===7)for(let j=0;j<3;j++){
   const x=u+.28+j*.055
   box([x,-4.371],[x,-2.643],9.927,.009,.024,0x533f34)
  }
  if(i%2)continue
  for(const v of [-5.68,-2.65])if(v<hi-.12){
   const t=[u+.554,v]
   rod(t,9.938,t,9.859,.013,cream)
   rod(t,9.859,t,9.712,.032,0xf9edda,4,9)
   disc(t,9.711,.029,0xfff1d2,5)
  }
 }
 for(const [i,b] of booths.entries()){
  salon(B,W,b,i)
 }
 for(const b of diningTables)oakTable(B,G,b)
}

function deck(B,W){
 const {box,rod,face,floor}=B
 floor(terrace,6.297,0xe1d7cc,2)
 const metal=0x948e86
 // FP949295上の5卓。ロープを斜めに編んだ背、布張りの座面と角脚。
 for(const [u,v,turn] of [[-23.54,-9.22,1],[-23.59,-7.38,1],[-23.66,-5.52,0],[-21.66,-5.09,0],[-21.48,-7.95,1]]){
  const {at}=axis([u,v],[u+(turn?.17:1),v+(turn?1:.18)])
  box(at(-.48),at(.48),6.3,.036,.45,white,9)
  rod(at(0),6.332,at(0),7.018,.067,white,9,8)
  box(at(-.668),at(.668),7.009,.055,.781,white,9)
  W.block(at(-.36),at(.36),.929,true)
  for(const x of [-.34,.34])for(const k of [-1,1]){
   const chair=(a,b)=>at(x+a,k*(.633+b))
   box(chair(-.218,0),chair(.218,0),6.681,.103,.445,0xd6d1c6,9)
   for(const j of [-1,1]){
    for(const b of [-.18,.18])rod(chair(j*.214,b*1.23),6.298,chair(j*.213,b),6.702,.017,metal,9)
    rod(chair(j*.21,.18),6.702,chair(j*.236,.259),7.148,.018,metal,9)
    rod(chair(j*.236,.259),7.148,chair(j*.236,-.113),6.988,.019,metal,9)
   }
   rod(chair(-.236,.259),7.148,chair(.236,.259),7.148,.022,metal,9)
   for(let j=0;j<6;j++)rod(chair(-.184+j*.073,.196),6.743,chair(-.184+j*.073+.062*(j%2?1:-1),.258),7.14,.01,metal,9,4)
   box(chair(-.182,.17),chair(.182,.17),6.781,.312,.082,0xe1dacc,9)
  }
  dishes(B,at,7.064,true)
  // 閉店前の写真で見える細い金色の支柱と傘状の頭。夜の営業時を採用。
  const lamp=at(.467)
  rod(lamp,7.064,lamp,7.079,.054,brass,20,8)
  rod(lamp,7.079,lamp,7.332,.008,brass,20,6)
  rod(lamp,7.315,lamp,7.333,.053,white,21,9)
  B.disc(lamp,7.315,.053,white,21,9)
  rod(lamp,7.333,lamp,7.37,.062,brass,20,9,.035)
  B.disc(lamp,7.37,.035,brass,20,9)
 }
 // 会期写真に見える片持ち支柱。席側に独立した中央柱を立てない。
 for(const [u,v,dx,dz] of [[-24.54,-8.422,1.31,-.598],[-23.6,-4.71,.36,-1.29],[-19.89,-6.77,-.66,-.68]]){
  const o=[u,v],p=[u+dx,v+dz],h=9.06
  rod(o,6.299,o,h,.045,ink,9,7)
  rod(o,h-.316,p,h,.035,ink,16)
  const folded=mix(o,p,.166)
  rod(o,h-.084,folded,h-.127,.027,ink,17)
  for(let j=0;j<16;j++){
   const edge=(k,d,y)=>{
    const theta=k*Math.PI/8,r=d*(k%2?.72:1)
    return world([folded[0]+Math.cos(theta)*r,folded[1]+Math.sin(theta)*r],y)
   }
   const hem=k=>edge(k,.275,h-1.607+(k%2)*.119)
   face([edge(j,.049,h-.076),edge(j+1,.049,h-.076),hem(j+1),hem(j)],j%2?0xe4cda0:0xd5ba91,17)
   face([world(folded,h-.033),edge(j,.049,h-.076),edge(j+1,.049,h-.076)],0xe6d3b4,17)
  }
  W.block(o,folded,.353,true)
  for(let k=0;k<8;k++){
   const q=i=>[p[0]+1.46*Math.cos(i*.785398+.196),p[1]+1.46*Math.sin(i*.785398+.196)]
   const a=q(k),b=q(k+1)
   face([world(p,h),world(a,h-.399),world(b,h-.399)],0xe6d3b4,16)
   rod(p,h-.05,a,h-.422,.014,ink,16,4)
   rod(a,h-.41,b,h-.41,.009,frame,16,4)
   rod(p,h-.406,mix(p,a,.47),h-.232,.012,ink,16,4)
  }
 }
}
function garden(B,W){
 const {face,rod,floor,disc,lathe}=B
 // テラスから見て左側のヤシ状の一株。周囲は踏面6.29、手すり7.29。
 const p=[-19.38,-7.325]
 W.block(p,p,1.018,true)
 lathe(p,6.297,[[0,.215],[.38,.277],[.42,.286],[.457,.276]],0x9a8573,9,12)
 disc(p,6.747,.272,0x614f3c,9)
 for(let i=0;i<24;i++)rod(p,6.746+i*.054,p,6.813+i*.054,.076+.006*(i%2),0x856343,9,7,.057)
 for(let k=0;k<17;k++){
  const a=k*2.399,r=.731+.151*Math.sin(k*1.1)
  const q=(t,w=0)=>[p[0]+r*t*Math.cos(a)-w*Math.sin(a),p[1]+r*t*Math.sin(a)+w*Math.cos(a)]
  const h=t=>8.045+t*(.39-.045*k)+.386*Math.sin(Math.PI*t)
  for(let j=0;j<9;j++){
   const t=j/9
   rod(q(t),h(t),q(t+1/9),h(t+1/9),.009,0x84934b,9,3,.006)
   if(!j)continue
   for(const n of [-1,1]){
    const w=n*(.038+.119*Math.sin(t*3.14))
    for(let a=0;a<3;a++){
     const b=t+a*.036,d=.196+.07*Math.sin(k*1.29+b)
     const color=[0x8b993d,0x637928,0x788932,0x7e9a44][(k+j+a)%4]
     face([world(q(b),h(b)),world(q(b+.024),h(b+.024)),world(q(b+.11,w*.77),h(b)-d*.38),world(q(b+.083,w*.75),h(b)-d*.39)],color,9)
     face([world(q(b+.083,w*.75),h(b)-d*.39),world(q(b+.11,w*.77),h(b)-d*.38),world(q(b+.148,w),h(b)-d)],color,9)
    }
   }
  }
 }
 // 室内1 のヤシの株元と、階段9 で連絡口の右手に写る別の小鉢。
 const small=[-19.64,-5.71]
 W.block(small,small,.33,true)
 lathe(small,6.297,[[0,.116],[.279,.163],[.302,.158]],0xe4d9c7,9,12)
 disc(small,6.596,.157,0x64563f,9)
 for(const [o,y,r,n] of [[small,6.596,.365,79],[p,6.747,.446,97]]){
  for(let j=0;j<n;j++){
   const t=j*2.399,rad=r*(.54+.44*Math.sin(j*2.12)**2),h=y+.229+.18*Math.sin(j*.72)
   const leaf=(w,z,a)=>world([o[0]+rad*w*Math.cos(t)-a*Math.sin(t),o[1]+rad*w*Math.sin(t)+a*Math.cos(t)],z)
   const col=[0x5c742f,0x426334,0x628545][j%3]
   face([leaf(.223,y,-.011),leaf(.251,y,.012),leaf(.65,h,.019),leaf(.65,h,-.018)],col,9)
   const bend=.068+.04*Math.cos(j*1.3)
   face([leaf(.65,h,-.018),leaf(.65,h,.019),leaf(.92,h-bend,.009),leaf(.92,h-bend,-.008)],col,9)
   face([leaf(.92,h-bend,-.008),leaf(.92,h-bend,.009),leaf(1,h-.187,0)],col,9)
  }
 }
 // 小鉢の横の緑の足元灯。発光部の図柄は判読できず。
 // 3660・3661が通路側の面。反対の3658・3659とは20cm離れている。
 const rail=axis([-19.335,-5.633],[-16.888,-4.773]).at
 B.box(rail(.083,.021),rail(.354,.021),6.478,.184,.045,ink,9)
 B.wall(rail(.096,.045),rail(.341,.045),6.495,6.645,0x46fbca,18)
 B.wall(rail(.112,.047),rail(.325,.047),6.51,6.63,0xb1fff1,18)
 // 外階段上の6段の植込み。3-31-0 既存くぼみ 866・867、1600、514・515、1530・1531、1369、2242。
 const beds=[
  [3.9,[[-32.33,-18.3],[-33.72,-16.14],[-29.59,-17.37],[-28.26,-17.76]],[[-32.57,-17.38,.82],[-31.77,-17.72,.91],[-30.28,-17.69,.65]]],
  [3.9,[[-28.38,-15.4],[-30.83,-14.67],[-27.17,-13.77]],[[-29.41,-14.73,.99],[-28.68,-14.58,.85],[-28.08,-14.27,.59]]],
  [5.72,[[-26.79,-17.57],[-27.36,-17.4],[-24.1,-16.53],[-24.28,-17.23]],[[-26.24,-17.22,1.11],[-25.02,-17.04,.73]]],
  [5.72,[[-24.92,-14.45],[-27.43,-15.12],[-26.37,-13.7],[-24.26,-14.27]],[[-26.46,-14.41,.8],[-25.35,-14.28,.94]]],
  [7.7,[[-23.7,-17.21],[-23.52,-16.5],[-21.42,-16.91]],[[-23.14,-16.87,1.12]]],
  [7.7,[[-22.32,-14.34],[-21.07,-13.98],[-20.37,-14.71]],[[-21.29,-14.35,1.54]]]
 ]
 for(const [y,poly,plants] of beds){
  floor(poly,y+.008,0xbdb6a8,9)
  for(let i=0;i<poly.length;i++)B.wall(poly[i],poly[(i+1)%poly.length],y-.007,y+.008,0x9f9588,9)
  for(const [u,v,h] of plants){
   const o=[u,v]
   for(let k=0;k<11;k++){
    const t=2.399*k+u,d=.139+.32*(k/11),a=y+.013+h*(.989-.035*k)
    const q=(r,w=0)=>[u+r*Math.cos(t)-w*Math.sin(t),v+r*Math.sin(t)+w*Math.cos(t)]
    rod(o,y+.008,q(d),a,.014,0x6d5c3c,9,4,.004)
    for(let j=0;j<8;j++){
     const b=a-j*h*.044,r=d*(b-y)/(a-y),w=(j%2?1:-1)*.069
     const hue=(k+j)%3?0x79963b:0x4b642a
     face([world(q(r),b),world(q(r+.053,w),b+.079),world(q(r-.045,w),b+.054)],hue,9)
     face([world(q(r),b),world(q(r+.092,-w),b+.064),world(q(r+.049,-w*1.45),b+.016)],k%2?hue:0x849544,9)
    }
   }
  }
 }
 // 両側の壁面に埋め込まれた小灯具。既存の踏面と手摺は再利用。
 for(const {at,l,count,y,rise} of stairs)for(let j=0;j<count;j++)for(const sign of [-1,1]){
  const d=(j+.51)*l/count,h=y+rise*j+.19
  rod(at(d,sign*.597),h,at(d,sign*.583),h,.031,ink,4,8)
  rod(at(d,sign*.583),h,at(d,sign*.58),h,.019,gold,5,8,.003)
 }
}

export function saudiRetail(meshes,light,renderer){
 const base=meshes.find(m=>m.userData.label==='3-31-0')
 if(!base||base.geometry.index.count!==9725*3||meshes.saudiRetail)return
 const parts=[],restore=[],index=base.geometry.index
 let mat,glass,room,walk
 function release(){
  if(!mat)return
  for(const [k,b,c] of restore){index.array[k+1]=b;index.array[k+2]=c}
  index.needsUpdate=true;restore.length=0
  renderer.releaseDetails?.(parts)
  for(const p of parts){p.removeFromParent();p.geometry.dispose()}
  parts.length=0
  const t=mat.uniforms.printSheet.value
  t.dispose();t.image.width=t.image.height=1
  const linen=room.uniforms.printSheet.value
  linen.dispose();linen.image.width=linen.image.height=1
  room.dispose();room=null
  mat.dispose();glass.dispose()
  mat=null;glass=null;walk=null
 }
 function build(){
  const combined=!!meshes.saudiVisit,print=signs()
  mat=material(light,print);glass=material(light,print,true)
  room=material(light,fabrics())
  walk=walking(meshes.saudiLevel)
  const G=batch(),B=batch()
  shell(base,B,G,restore,combined)
  parts.push(B.mesh('店先と渡り廊下',mat))
  for(const [name,draw] of [['スーク',(b,w)=>wares(b,w,G)],['カフェ',(b,w)=>cafe(b,G,w)],['受付と席',(b,w)=>{restaurant(b,w);dining(b,w,G)}],['テラス',deck],['植栽と階段灯',garden]]){
   const b=batch()
   draw(b,walk)
   parts.push(b.mesh(name,name==='受付と席'?room:mat))
  }
  parts.push(G.mesh('ガラス',glass))
  for(const [k] of restore)index.array[k+1]=index.array[k+2]=index.array[k]
  index.needsUpdate=true
  base.add(...parts)
 }
 base.material.addEventListener('dispose',release)
 meshes.saudiRetail=pos=>{
  const [u,v]=uv(pos.x,pos.z)
  const dist=Math.hypot(Math.max(0,Math.abs(u+18)-15),Math.max(0,Math.abs(v+8)-10),Math.max(0,pos.y-13))
  if(dist>40){release();return}
  if(!mat&&dist<29)build()
  for(let i=1;i<parts.length;i++){
   const m=parts[i],b=m.geometry.boundingSphere
   // 大屋根から見えるテラス・緑・ガラスは区画の解放まで保持。
   // 室内は入口奥の壁が欠けない距離まで（会期写真の再投影で30.7m）。
   m.visible=i>=4||pos.distanceTo(b.center)<b.radius+32
  }
 }
 meshes.saudiRetailLevel=(x,z,eye)=>walk?.level(x,z,eye)
}
