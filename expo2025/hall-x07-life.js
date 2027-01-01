// プロローグから「いのちのフロア」まで。寸法は公式360度動画の正面図と床の合成図、形は企画会社の公式写真による。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {F,world,walls,field,bench,cashier} from './hall-x07-plan.js'
import {K,pi,mix,mul,seeded,curve,offset,disc} from './hall-x07-kit.js'
import {trays} from './hall-x07-trays.js'
const columns=trays.length/5

export const tone={wall:[.2,.205,.215],deep:[.034,.035,.039],black:[.014,.014,.016],floor:[.63,.61,.575],white:[.83,.825,.81],metal:[.47,.455,.43],steel:[.2,.205,.21],zinc:[.36,.37,.38],timber:[.8,.63,.42],warm:[1.55,1.46,1.22],lit:[1.75,1.75,1.66]}
// 二つの輪郭のあいだを水平に埋める
export function ring(b,k,c,p,q,y,y2=y){for(let i=0;i<p.length;i++){const j=(i+1)%p.length;b.face(k,c,[[p[i][0],y,p[i][1]],[p[j][0],y,p[j][1]],[q[j][0],y2,q[j][1]],[q[i][0],y2,q[i][1]]],null,[0,1,0])}}
// 壁。開口の上の垂れ壁は別に足す。
export function shell(b,names,high){
 for(const {name,e,n} of walls)if(names.includes(name))b.face(K.wall,tone.wall,[[e[0],0,e[1]],[e[2],0,e[3]],[e[2],high[name],e[3]],[e[0],high[name],e[1]]],null,[n[0],0,n[1]])
}
export const lintel=(b,c,[u0,v0,u1,v1],y0,y1,k=K.wall)=>b.face(k,c,[[u0,y0,v0],[u1,y0,v1],[u1,y1,v1],[u0,y1,v0]])
// 天井のスポットライト。レールから下がる黒い筒と、光る口。
export function lampAt(b,u,v,y,to,lit=[2.1,2,1.75]){
 const d=[to[0]-u,to[1]-y,to[2]-v],l=Math.hypot(...d),e=[u+d[0]/l*.17,y+d[1]/l*.17,v+d[2]/l*.17]
 b.rod(K.deck,[.09,.09,.1],[u,y+.16,v],[u,y,v],.012,.012,4)
 b.rod(K.deck,[.1,.1,.11],[u,y,v],e,.042,.05,8)
 const q=[0,1,2].map(i=>e[i]+d[i]/l*.004),n=d.map(x=>x/l),a=Math.abs(n[1])>.9?[1,0,0]:[0,1,0]
 const x=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],m=Math.hypot(...x),f=x.map(i=>i/m),g=[n[1]*f[2]-n[2]*f[1],n[2]*f[0]-n[0]*f[2],n[0]*f[1]-n[1]*f[0]]
 b.face(K.glow,lit,Array.from({length:8},(_,i)=>{const t=i*pi/4;return q.map((o,j)=>o+.042*(Math.cos(t)*f[j]+Math.sin(t)*g[j]))}))
}
// 斜めに吊った売場の札。表と裏に同じ文字がある。
export function hang(b,rect,u,v,y,a,w=.92,h=.78,rim=[.12,.13,.13]){
 const e=[Math.cos(a)*w/2,Math.sin(a)*w/2],n=[-Math.sin(a)*.016,Math.cos(a)*.016]
 b.block(K.paint,rim,u,v,a,w,.022,y,y+h,{bottom:true})
 if(rect){b.sheet(rect,[u-e[0]-n[0],v-e[1]-n[1]],[u+e[0]-n[0],v+e[1]-n[1]],y,y+h,{tint:[1.5,1.5,1.5]});b.sheet(rect,[u+e[0]+n[0],v+e[1]+n[1]],[u-e[0]+n[0],v-e[1]+n[1]],y,y+h,{tint:[1.5,1.5,1.5]})}
 for(const s of [-.42,.42])b.rod(K.deck,[.2,.2,.2],[u+e[0]*2*s,y+h,v+e[1]*2*s],[u+e[0]*2*s,y+h+1.5,v+e[1]*2*s],.004,.004,3)
}
// 天井の骨組み。母屋・斜材・ダクトを写真の並びで通す。
export function truss(b,[u0,v0,u1,v1],y,{step=1.9,along='v',c=[.26,.27,.29]}={}){
 if(along==='v')for(let v=v0+.6;v<v1;v+=step){b.box(K.deck,c,[u0,v-.05,u1,v+.05],y,y+.16,{bottom:true});for(let u=u0+.8;u<u1-1;u+=2.1)b.rod(K.deck,mul(c,.8),[u,y+.05,v],[u+1.05,y+1,v],.03,.03,4)}
 else for(let u=u0+.6;u<u1;u+=step){b.box(K.deck,c,[u-.05,v0,u+.05,v1],y,y+.16,{bottom:true});for(let v=v0+.8;v<v1-1;v+=2.1)b.rod(K.deck,mul(c,.8),[u,y+.05,v],[u,y+1,v+1.05],.03,.03,4)}
}
export function duct(b,p,r,c=[.66,.67,.68]){for(let i=1;i<p.length;i++){b.rod(K.metal,c,p[i-1],p[i],r,r,12);const [a,e]=[p[i-1],p[i]],l=Math.hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2]);for(let s=.6;s<l;s+=1.2){const q=a.map((x,j)=>x+(e[j]-x)*s/l),z=a.map((x,j)=>x+(e[j]-x)*(s+.05)/l);b.rod(K.metal,mul(c,.82),q,z,r*1.05,r*1.05,12)}}}

export function prologue(b,R){
 shell(b,['prologue','gate'],{prologue:6.3,gate:2.36});for(const v of [1.6,3.34])lintel(b,tone.wall,[30.6,v,31.02,v],0,2.45)
 b.cap(K.floor,mul(tone.floor,.86),[[20.4,5.87],[20.9,5.87],[20.9,.8],[30.72,.8],[30.72,1.6],[31.02,1.6],[31.02,3.34],[30.72,3.34],[30.72,15.3],[20.9,15.3],[20.9,9.65],[20.4,9.65]],F)
 b.cap(K.deck,tone.deep,[[20.9,.8],[30.72,.8],[30.72,15.3],[20.9,15.3]],6.3)
 b.cap(K.paint,tone.deep,[[30.6,1.6],[31.02,1.6],[31.02,3.34],[30.6,3.34]],2.45);b.cap(K.paint,tone.deep,[[20.4,5.87],[20.9,5.87],[20.9,9.65],[20.4,9.65]],2.36)
 lintel(b,tone.wall,[30.72,1.6,30.72,3.34],2.45,6.3)
 truss(b,[20.9,.8,30.72,15.3],5.75,{step:2.4})
 // 投影面。v 1.1〜14.45m、床から4.1m。開いた扉の部分は投影の当たる枠だけが残る。
 const a=R('店構え')
 if(a){
  const [x0,y0,x1,y1]=a,at=v=>x0+(x1-x0)*(v-1.1)/13.35,up=y=>y0+(y1-y0)*y/4.12
  // 東から見る面なので左が南
  for(const [v0,v1,h0,h1] of [[1.1,5.87,0,4.12],[9.65,14.45,0,4.12],[5.87,9.65,2.36,4.12]])b.print([at(v0),up(h0),at(v1),up(h1)],[[20.915,h0,v0],[20.915,h0,v1],[20.915,h1,v1],[20.915,h1,v0]],{glow:.82})
 }
 lintel(b,tone.wall,[20.9,5.87,20.9,9.65],2.36,6.3)
 // 入口の黒いマット、壁際の低い巾木、非常灯
 b.cap(K.paint,[.03,.03,.032],[[29.2,1.7],[30.6,1.7],[30.6,3.24],[29.2,3.24]],F+.006)
 for(const [e,n] of [[[30.69,3.6,30.69,15.2],1],[[21,15.27,30.7,15.27],1],[[21,.83,30.7,.83],1]])lintel(b,[.05,.051,.055],e,F,.1,K.paint)
 // 東壁と北壁の扉の見切り
 for(const [u,v0,v1] of [[30.7,8.3,9.25]])for(const [y0,y1,p,q] of [[0,2.15,v0,v0+.012],[0,2.15,v1,v1+.012],[2.14,2.152,v0,v1]])lintel(b,[.02,.02,.022],[u,p,u,q],y0,y1,K.paint)
 if(R('非常口')){b.sheet(R('非常口'),[30.69,3.86],[30.69,3.56],2.5,2.65,{glow:.9});b.box(K.paint,tone.black,[30.69,3.55,30.72,3.87],2.49,2.66)}
 // 天井の投影機とスポット。光は床に届かせず、機器の形だけを置く。
 for(const v of [4.3,7.7,11.1]){b.block(K.deck,[.12,.12,.13],27.4,v,0,.62,.5,5.05,5.3,{bottom:true});b.rod(K.deck,[.1,.1,.1],[27.1,5.17,v],[27.02,5.15,v],.07,.07,10);b.rod(K.deck,[.1,.1,.1],[27.4,5.3,v],[27.4,6.3,v],.02,.02,4)}
}
// 投影面と同じ位置で手前へ開く扉。閉じると木の扉が映り、開くと暗い裏の面になる。
export function gateLeaves(){
 // [軸のv, 閉じたときの向き, 刷り面の左端, 右端]
 return [[5.88,1,5.87,6.82],[6.82,1,6.82,7.76],[8.7,-1,7.76,8.7],[9.64,-1,8.7,9.65]]
}
export function vegetables(b,g,R,rand,small){
 const p=curve(field,3),q=offset(p,-.045),r=offset(p,-.13),s=offset(p,-.09)
 b.ribbon(K.paint,tone.black,offset(p,-.16),0,.13,{closed:true});b.ribbon(K.glow,tone.warm,offset(p,-.14),.035,.075,{closed:true})
 ring(b,K.paint,tone.black,p,offset(p,-.18),.125)
 b.ribbon(K.metal,tone.metal,p,.125,.56,{closed:true,smooth:true});ring(b,K.metal,mul(tone.metal,1.15),p,q,.56)
 b.ribbon(K.wood,[.2,.125,.075],q,.55,.6,{closed:true});ring(b,K.wood,[.24,.15,.09],q,r,.6);b.ribbon(K.wood,[.14,.09,.05],r,.5,.6,{closed:true})
 b.cap(K.soil,[.23,.145,.075],r,.52)
 // 土の上の盛り上がりと枯れ草の束
 for(let i=0;i<26;i++){const v=5+rand()*5.6,u=17.1+(rand()-.5)*.75;b.ball(K.straw,mix([.31,.26,.19],[.45,.39,.29],rand()),u,.52,v,.2+rand()*.22,.1+rand()*.2,8,4,.25+rand()*.3)}
 // 枯れた枝葉。細い線で描いた透ける絵を、向きを変えて重ねる。
 const n=small?120:230,card=(v,e)=>Math.abs(v-7.77)<e||Math.abs(v-9.85)<e // 札の前は空ける
 for(let i=0;i<n;i++){
  const t=i/n,v=4.95+rand()*5.75,middle=1-Math.abs(v-7.7)/4.6,u=17.12+(rand()-.5)*(.95)*(rand()<.5?.6:1),h=(.8+1.15*middle+.5*rand())*(Math.abs(u-17.12)>.33?.72:1),w=h*(.55+.3*rand()),a=rand()*pi,k=R('枯れ草'+(i%4))
  if(!k)break
  if(u>17.2&&card(v,.5))continue
  const c=mul(mix([.95,.72,.56],[.58,.4,.31],rand()),.78+.45*rand()),lean=(rand()-.5)*.5,e=[Math.cos(a)*w/2,Math.sin(a)*w/2],o=[-Math.sin(a)*lean+(u-17.12)*.35,Math.cos(a)*lean]
  b.print(k,[[u-e[0],.5,v-e[1]],[u+e[0],.5,v+e[1]],[u+e[0]+o[0],.5+h,v+e[1]+o[1]],[u-e[0]+o[0],.5+h,v-e[1]+o[1]]],{tint:c})
 }
 // 縁に並ぶ野菜。かぼちゃ、にんじん、大根、玉ねぎ、いも、とうもろこし、なす。
 const rim=curve(offset(field,-.3),7),kinds=[[[.86,.4,.09],.11,.085],[[.68,.5,.26],.055,.05],[[.8,.62,.36],.05,.05],[[.33,.42,.14],.12,.09],[[.55,.36,.2],.045,.04],[[.76,.7,.54],.05,.045],[[.2,.08,.17],.045,.04]]
 rim.forEach(([u,v],i)=>{
  if(u>17.3&&card(v,.26))u-=.27
  const m=i%11
  if(m===4){for(let j=0;j<6;j++){const x=u+(rand()-.5)*.16,z=v+(rand()-.5)*.2,a=rand()*pi;b.rod(K.ceramic,mix([.86,.36,.08],[.8,.5,.2],rand()),[x,.57+j*.012,z],[x+.17*Math.cos(a),.58+j*.012,z+.17*Math.sin(a)],.024,.006,7)}return}
  if(m===7){for(let j=0;j<4;j++){const x=u+(rand()-.5)*.12,z=v+(rand()-.5)*.16,a=rand()*pi;b.rod(K.ceramic,[.84,.82,.74],[x,.58+j*.02,z],[x+.27*Math.cos(a),.59+j*.02,z+.27*Math.sin(a)],.034,.01,8);b.rod(K.straw,[.3,.36,.12],[x,.58+j*.02,z],[x-.12*Math.cos(a),.62+j*.02,z-.12*Math.sin(a)],.012,.03,5)}return}
  const [c,r0,h]=kinds[(i*3+(i>>2))%kinds.length]
  for(let j=0;j<3;j++){const x=u+(rand()-.5)*.17,z=v+(rand()-.5)*.17,e=.96+.52*rand();b.ball(K.ceramic,mul(c,.75+.4*rand()),x,.54+h*e*.8+(j===2?.05:0),z,r0*e,h*e,9,6)}
 })
 // 橙色の収穫かご。格子の側面と、中のいも類。
 const crate=(u,v,a)=>{
  const c=[.83,.33,.085],s=Math.sin(a),e=Math.cos(a),at=(x,z)=>[u+x*e-z*s,v+x*s+z*e],w=.5,d=.36,h=.27,y=.56,q=[at(-w/2,-d/2),at(w/2,-d/2),at(w/2,d/2),at(-w/2,d/2)]
  b.cap(K.paint,mul(c,.55),q,y+.02)
  for(let i=0;i<4;i++){
   const [m,o]=[q[i],q[(i+1)%4]]
   for(const [y0,y1] of [[0,.055],[.105,.125],[.165,.185],[.225,.27]])b.face(K.paint,c,[[m[0],y+y0,m[1]],[o[0],y+y0,o[1]],[o[0],y+y1,o[1]],[m[0],y+y1,m[1]]])
   for(let j=0;j<=8;j++){const t=j/8,x=[m[0]+(o[0]-m[0])*t,m[1]+(o[1]-m[1])*t];b.rod(K.paint,c,[x[0],y,x[1]],[x[0],y+h,x[1]],.009,.009,4)}
  }
  for(let i=0;i<14;i++){const p=at((rand()-.5)*.38,(rand()-.5)*.25);b.ball(K.ceramic,mix([.5,.3,.15],[.62,.43,.22],rand()),p[0],y+.16+rand()*.08,p[1],.045,.036,7,5)}
 }
 crate(17.05,10.55,.35);crate(16.75,5.1,-.5);crate(17.45,5.35,1.9)
 // 説明板（東の黒い板と、西の白い板）
 if(R('野菜の説明黒'))b.print(R('野菜の説明黒'),[[17.52,.66,6.42],[17.52,.66,7.18],[17.38,1.12,7.18],[17.38,1.12,6.42]],{tint:[1.2,1.2,1.2]})
 // 野菜の最期の札。場所は写真に写る土の縁の範囲での推定。
 if(R('最期の大根'))b.print(R('最期の大根'),[[17.78,.61,7.62],[17.78,.61,7.92],[17.72,.785,7.92],[17.72,.785,7.62]],{tint:[1.2,1.2,1.2]})
 if(R('最期のかぼちゃ'))b.print(R('最期のかぼちゃ'),[[17.71,.61,9.72],[17.71,.61,9.98],[17.66,.775,9.98],[17.66,.775,9.72]],{tint:[1.2,1.2,1.2]})
 if(R('野菜の説明白'))b.print(R('野菜の説明白'),[[17.56,.62,8.75],[17.56,.62,9.45],[17.34,.98,9.45],[17.34,.98,8.75]])
 hang(b,R('札やさい'),16.2,9.6,3.1,.35)
}
export function jars(b,R,colors){
 // 色の棚。4面の枠、17段、1段に約20個の瓶。瓶の中身の色は写真の並びに合わせて段ごとに変わる。
 const face=1.82,c=[.31,.3,.285]
 b.face(K.metal,c,[[16.2,F,face],[20.4,F,face],[20.4,.78,face],[16.2,.78,face]],null,[0,0,1])
 b.face(K.metal,c,[[16.2,2.94,face],[20.4,2.94,face],[20.4,3.42,face],[16.2,3.42,face]],null,[0,0,1])
 b.cap(K.paint,tone.black,[[16.2,.72],[20.4,.72],[20.4,face],[16.2,face]],3.42)
 b.face(K.metal,c,[[16.2,F,1],[16.2,F,face],[16.2,3.42,face],[16.2,3.42,1]],null,[-1,0,0])
 for(let i=1;i<4;i++)lintel(b,tone.black,[16.2+i*1.05-.004,face+.002,16.2+i*1.05+.004,face+.002],F,.78,K.paint)
 if(R('瓶の題字'))b.sheet(R('瓶の題字'),[19.7,face+.004],[16.9,face+.004],2.97,3.4,{tint:[1,1,1]})
 const spots=[]
 for(let i=0;i<4;i++){
  const l=20.32-i*1.045,r=l-.97,back=face-.3
  // 枠と発光する背面
  for(const [a,e,y0,y1] of [[l,l-.05,.78,2.94],[r+.05,r,.78,2.94]])b.box(K.metal,[.22,.22,.215],[e,face-.03,a,face+.012],y0,y1)
  b.box(K.metal,[.22,.22,.215],[r,face-.03,l,face+.012],.78,.83);b.box(K.metal,[.22,.22,.215],[r,face-.03,l,face+.012],2.88,2.94)
  lintel(b,[1.32,1.29,1.19],[l,back,r,back],.83,2.88,K.glow)
  for(const u of [l-.05,r+.05])b.face(K.paint,[.62,.6,.55],[[u,.83,back],[u,.83,face],[u,2.88,face],[u,2.88,back]])
  for(let j=0;j<17;j++){
   const y=.87+j*.117
   b.box(K.metal,[.3,.3,.29],[r+.05,back+.02,l-.05,face-.07],y-.012,y-.004,{bottom:true})
   for(let k=0;k<20;k++)spots.push([l-.075-k*.0432,y,face-.12,i*20+k,j])
  }
 }
 return spots
}
export function showcase(b,g,R){
 const w0=1.6,w1=16.2,front=1.86,back=.98
 // 映像の流れる壁の裏と両端。映像面そのものは showcaseScreen。
 lintel(b,tone.black,[w0,back-.02,w1,back-.02],.6,3.52,K.paint)
 for(const u of [w0,w1])b.face(K.paint,tone.deep,[[u,F,.72],[u,F,front],[u,3.5,front-.88],[u,3.5,.72]])
 b.box(K.paint,tone.black,[.66,.72,w0,1.1],F,5);b.cap(K.paint,tone.black,[[w0,.72],[w1,.72],[w1,back],[w0,back]],3.5)
 // 手前の陳列台。黒い縁、光る内側、食卓の写真、足元の光。
 b.box(K.paint,tone.black,[w0,back,w1,back+.06],.6,.68);b.face(K.glow,[1.55,1.62,1.5],[[w0,.585,back+.062],[w1,.585,back+.062],[w1,.6,back+.062],[w0,.6,back+.062]])
 b.face(K.glow,[.86,.92,.86],[[w0,.3,back],[w1,.3,back],[w1,.3,front-.05],[w0,.3,front-.05]])
 b.face(K.glow,[1.05,1.12,1.04],[[w0,.3,back],[w1,.3,back],[w1,.6,back],[w0,.6,back]]);b.face(K.paint,[.5,.52,.5],[[w0,.3,front-.05],[w1,.3,front-.05],[w1,.555,front-.03],[w0,.555,front-.03]])
 b.face(K.metal,[.24,.215,.19],[[w0,.12,front],[w1,.12,front],[w1,.56,front],[w0,.56,front]],null,[0,0,1]);b.face(K.metal,[.33,.33,.32],[[w0,.56,front],[w1,.56,front],[w1,.56,front-.035],[w0,.56,front-.035]],null,[0,1,0])
 b.face(K.glow,tone.warm,[[w0,.05,front-.09],[w1,.05,front-.09],[w1,.1,front-.09],[w0,.1,front-.09]]);b.face(K.paint,tone.black,[[w0,.12,front],[w1,.12,front],[w1,.12,front-.12],[w0,.12,front-.12]]);b.face(K.paint,tone.black,[[w0,F,front-.1],[w1,F,front-.1],[w1,.12,front-.1],[w0,.12,front-.1]])
 g.face(1,[.5,.58,.56],[[w0,.6,back+.06],[w1,.6,back+.06],[w1,.562,front],[w0,.562,front]],[[-1,-.07],[-1,-.07],[-1,-.07],[-1,-.07]])
 for(let i=0;i<13;i++){const u=14.35-i*1.0,k=R('食卓'+i);if(k)b.print(k,[[u+.36,.37,front-.12],[u-.36,.37,front-.12],[u-.36,.42,back+.18],[u+.36,.42,back+.18]],{glow:.62})}
}
// 「いのちのショーケース」の投影。東端の題字は動かず、5段の食品トレーがその下を右から左へ流れる。
// 速さは、公式映像 64〜72秒の列の位置と撮影位置の差から毎秒約0.22m。列は0.92m、段は0.558mごと。
export function showcaseScreen(light,uniforms,R){
 const r=R('トレーの札'),t=R('ショーケースの題字');if(!r||!t)return null
 // 升目の絵は1升を1画素の画像にし、拡大しても升の角が立つように読む
 const W=columns*66,H=5*37,d=new Uint8Array(W*H*4);for(let i=0;i<W*H;i++)d.set([236,239,246,255],i*4)
 trays.forEach((e,i)=>{const [x,y,c,q]=e.split('|'),ink=c.split(' ').map(s=>[0,2,4].map(k=>parseInt(s.slice(k,k+2),16)));let row=Math.floor(i%5)*37+ +y;const left=Math.floor(i/5)*66+ +x
  for(const s of q.split('/')){const [l,n]=s.split('*');for(let k=0;k<(+n||1);k++,row++){let p=left;for(const m of l.matchAll(/([.a-z])(\d*)/g)){const w=+(m[2]||1);if(m[1]!=='.')for(let j=0;j<w;j++)d.set(ink[m[1].charCodeAt(0)-97],(row*W+p+j)*4);p+=w}}}})
 const cells=new T.DataTexture(d,W,H,T.RGBAFormat);cells.magFilter=T.LinearFilter;cells.minFilter=T.LinearMipmapLinearFilter;cells.generateMipmaps=true;cells.needsUpdate=true
 const [u0,u1,y0,y1,v]=[1.6,16.2,.68,3.5,.984],p=[],n=[],q=[];for(const [u,y,a,e] of [[u1,y0,0,0],[u0,y0,1,0],[u0,y1,1,1],[u1,y1,0,1]]){p.push(...world(u,y,v));n.push(.2673,0,-.9636);q.push(a*(u1-u0),e*(y1-y0))}
 const g=new T.BufferGeometry();for(const [k,a,z] of [['position',p,3],['normal',n,3],['uv',q,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,z));g.setIndex([0,1,2,0,2,3]);g.computeBoundingSphere()
 return new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,uniforms:{...light.uniforms,...uniforms,cells:{value:cells},labels:{value:new T.Vector4(...r)},title:{value:new T.Vector4(...t)}},fragmentShader:varying+air+`
 uniform sampler2D prints,cells;uniform vec4 labels,title;uniform float captureFloor;
 float slab(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
 void main(){
  if(P.y<captureFloor)discard;
  vec3 c;vec2 dx=dFdx(U),dy=dFdy(U),step2=fwidth(U);
  if(U.x<1.38){
   vec2 q=vec2(U.x/1.38,(U.y-.42)/1.85),k=(title.zw-title.xy)/vec2(1.38,1.85);
   c=vec3(.89,.915,.965);
   if(q.y>0.&&q.y<1.)c=textureGrad(prints,mix(title.xy,title.zw,q),dx*k,dy*k).rgb;
  }else{
   vec2 m=vec2((U.x-1.38+time*.22)/.92,(2.82-U.y)/.5576),id=vec2(floor(m.x),min(4.,floor(m.y))),q=(m-id)*vec2(.92,.5576);
   id.x=mod(id.x,COLUMNS.);
   float e=max(step2.x,step2.y)*.7+.0004;
   c=vec3(.955,.97,1.);
   // 発泡トレーの厚み。右下へずれた影と、丸い角の本体、内側の浅いくぼみ。
   vec2 p=q-vec2(.461,.251);float shadow=1.;
   for(int i=1;i<5;i++)shadow=min(shadow,slab(p-vec2(.0098,.0092)*float(i),vec2(.421,.238),.1));
   c=mix(c,vec3(.6,.615,.62),smoothstep(e+.006,-e-.004,shadow));
   float d=slab(p,vec2(.421,.238),.1);
   vec3 tray=vec3(.925,.937,.965)*(1.-.035*smoothstep(-.036,-.026,d)*smoothstep(-.016,-.026,d)+.03*smoothstep(-.012,-.002,d)+.018*sin(p.x*7.+1.)*p.y*4.);
   // 升目の絵
   vec2 s=(q-vec2(.0221,-.0017))/.01303;
   if(s.x>.5&&s.x<65.5&&s.y>.5&&s.y<36.5){
    vec2 w=max(step2/.01303,vec2(1e-3)),i=floor(s+.5),f=clamp((s-i)/w,-.5,.5),size=vec2(COLUMNS.*66.,185.);
    tray*=textureGrad(cells,(id*vec2(66.,37.)+i+f)/size,dx/.01303/size,dy/.01303/size).rgb/vec3(.9255,.9373,.9647);
   }
   // 札
   vec2 l=(q-vec2(.528,.292))/vec2(.309,.169);
   if(l.x>0.&&l.x<1.&&l.y>0.&&l.y<1.){
    float n=id.x*5.+id.y;vec2 k=(labels.zw-labels.xy)/10.,t=vec2(mod(n,10.)+clamp(l.x,.012,.988),9.-floor(n/10.)+clamp(1.-l.y,.02,.98));
    tray=textureGrad(prints,labels.xy+t*k,dx*k/vec2(.309,.169),dy*k/vec2(.309,.169)).rgb;
   }
   c=mix(c,tray,smoothstep(e,-e,d));
   c*=1.-.22*(1.-smoothstep(0.,.03,U.x-1.38));
  }
  float edge=.92+.08*smoothstep(0.,.5,min(U.y,2.82-U.y));
  gl_FragColor=vec4(haze(c*vec3(.96,.985,1.04)*edge,P),1.);
 }`.replaceAll('COLUMNS',String(columns))}))
}
export function friedEgg(b,g,R){
 const p=curve(bench,5),c=[13.12,5.75],n=p.length,G=[],N=[],rows=12
 for(let i=0;i<=rows;i++){
  const t=i/rows,s=Math.pow(Math.sin(t*pi/2),.8)
  G.push([]);N.push([])
  for(let j=0;j<=n;j++){
   const [u,v]=p[j%n],h=F+.36*Math.pow(Math.max(0,1-Math.pow(s,5.2)),.42)*(1-.14*Math.cos(j*2*pi/n*3+1)*s*(1-s)*2)+(s<.62?.02*(1-s/.62):0)
   G[i].push([c[0]+(u-c[0])*s,h,c[1]+(v-c[1])*s])
  }
 }
 for(let i=0;i<=rows;i++)for(let j=0;j<=n;j++){
  const a=G[Math.max(0,i-1)][j],e=G[Math.min(rows,i+1)][j],f=G[i][(j+n-1)%n],h=G[i][(j+1)%n],x=[0,1,2].map(k=>e[k]-a[k]),y=[0,1,2].map(k=>h[k]-f[k]),m=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...m)
  N[i].push(l<1e-7?[0,1,0]:m.map(k=>k/l*(m[1]<0?-1:1)))
 }
 b.mesh(K.ceramic,[.88,.86,.82],G,N)
 b.lathe(K.ceramic,[1.02,.5,.045],13.0,6.02,[[.47,.36],[.465,.4],[.43,.45],[.35,.5],[.22,.535],[.09,.55],[.001,.552]],28,.98,.9)
 if(R('卵の説明'))b.print(R('卵の説明'),[[12.92,.359,4.6],[13.52,.359,4.6],[13.52,.377,4.9],[12.92,.377,4.9]])
 // 黒いフライパン形の説明板。床から低く立てる。
 const [u,v]=[13.98,5.55];b.rod(K.paint,tone.black,[u,F,v-.04],[u,.23,v+.04],.02,.02,8);b.lathe(K.paint,tone.black,u,v,[[.05,F],[.16,F+.01],[.16,F+.02],[.02,F+.02]],14)
 const tilt=(x,z,o)=>[u+x,.3+z*.5+o,v+z*.86],pan=disc(0,0,.27,26)
 b.face(K.paint,tone.black,pan.map(([x,z])=>tilt(x,z,0)));for(let i=0;i<26;i++){const [a,e]=[pan[i],pan[(i+1)%26]];b.face(K.paint,[.05,.05,.052],[tilt(...a,0),tilt(...e,0),tilt(e[0]*1.06,e[1]*1.06,.035),tilt(a[0]*1.06,a[1]*1.06,.035)])}
 if(R('フライパンの説明'))b.print(R('フライパンの説明'),[tilt(-.25,-.25,.004),tilt(.25,-.25,.004),tilt(.25,.25,.004),tilt(-.25,.25,.004)],{tint:[1,1,1]})
 b.rod(K.paint,tone.black,tilt(0,-.26,.02),tilt(0,-.62,.05),.022,.028,8,true)
}
// 卵を通した約1,200本の糸。外周ほど短く、中心で最も低くなる。
export function eggStrings(small){
 const c=[13.03,6.21],out=[],low=[[0,1.28],[.84,1.98],[1.68,2.72],[2.2,3.5],[2.6,4.3],[2.75,4.6],[3.2,5]],drop=r=>{let i=1;while(r>low[i][0])i++;const [a,e]=[low[i-1],low[i]];return a[1]+(e[1]-a[1])*(r-a[0])/(e[0]-a[0])}
 for(let k=0;k<=19;k++){
  const r=.05+k*.141,n=k?Math.round(2*pi*r/.141):1
  for(let i=0;i<n;i++){
   const a=i*2*pi/n+k*.7,u=c[0]+r*Math.cos(a),v=c[1]+r*Math.sin(a),y0=drop(r)+.03*Math.sin(i*7.1+k)
   // 携帯では、外側の列に隠れて見えない上の部分を省く
   for(let y=y0;y<(small?Math.min(5,y0+(k>16?1.2:.62)):5);y+=.08)out.push([u,y,v])
  }
 }
 return out
}
export function eggFrame(b){
 const [u,v]=[13.03,6.21]
 b.lathe(K.deck,[.09,.09,.095],u,v,[[2.98,5.04],[3.02,5.04],[3.02,5.13],[.01,5.13]],48);b.lathe(K.deck,[.05,.05,.055],u,v,[[3.0,5.05],[.01,5.05]],48)
 for(let i=0;i<8;i++){const a=i*pi/4;b.rod(K.deck,[.3,.3,.3],[u+2.7*Math.cos(a),5.12,v+2.7*Math.sin(a)],[u+2.4*Math.cos(a),6.9,v+2.4*Math.sin(a)],.008,.008,3)}
}
export function scales(b,g,R){
 const [u0,v0,u1,v1]=[7.8,4.25,9.38,7.95],base=curve([[u0,v0+.16],[u0+.05,v0+.04],[u0+.16,v0],[u1-.16,v0],[u1-.05,v0+.04],[u1,v0+.16],[u1,v1-.16],[u1-.05,v1-.04],[u1-.16,v1],[u0+.16,v1],[u0+.05,v1-.04],[u0,v1-.16]],1)
 b.slab(K.paint,tone.black,offset(base,-.1),F,.07);b.ribbon(K.glow,[1.7,1.68,1.62],offset(base,-.08),.03,.06,{closed:true});b.slab(K.gloss,[.03,.03,.032],base,.07,.11,{bottom:true})
 const steel=[.2,.18,.16]
 for(const [side,u] of [[1,8.98],[-1,8.2]])[4.86,6.1,7.34].forEach((v,i)=>{
  // 胴：裾の広い台形と丸い文字盤、上に皿
  const y=.11,foot=[[-.27,-.25],[.27,-.25],[.27,.25],[-.27,.25]],top=[[-.13,-.17],[.13,-.17],[.13,.17],[-.13,.17]],at=([x,z],h)=>[u+x,h,v+z]
  for(let k=0;k<4;k++){const m=(k+1)%4;b.face(K.metal,steel,[at(foot[k],y),at(foot[m],y),at(top[m],y+.58),at(top[k],y+.58)]);const e=(q,t)=>q.map((x,j)=>x*(1-t)+0*t);b.face(K.gloss,mul(steel,.45),[at([foot[k][0]*.99+(foot[m][0]-foot[k][0])*.2,foot[k][1]*.99+(foot[m][1]-foot[k][1])*.2],y+.06),at([foot[m][0]-(foot[m][0]-foot[k][0])*.2,foot[m][1]-(foot[m][1]-foot[k][1])*.2],y+.06),at([top[m][0]*1.04-(top[m][0]-top[k][0])*.2,top[m][1]*1.04-(top[m][1]-top[k][1])*.2],y+.5),at([top[k][0]*1.04+(top[m][0]-top[k][0])*.2,top[k][1]*1.04+(top[m][1]-top[k][1])*.2],y+.5)])}
  b.face(K.metal,steel,top.map(q=>at(q,y+.58)));b.rod(K.metal,steel,[u,y+.58,v],[u,y+.68,v],.1,.13,12)
  b.lathe(K.metal,[.34,.31,.28],u,v,[[.1,y+.68],[.33,y+.7],[.39,y+.755],[.4,y+.76],[.385,y+.765],[.32,y+.725],[.001,y+.72]],30)
  b.lathe(K.metal,[.22,.2,.18],u,v,[[.12,y+.7255],[.125,y+.7265],[.13,y+.7255]],22)
  // 文字盤：白い円、針、橙の区切り。公式写真の向きどおり、台の外側を向く。
  const d=.3*side,o=u+d,ringed=disc(0,0,.285,30)
  b.rod(K.metal,[.12,.11,.105],[u+.08*side,.41,v],[o,.41,v],.3,.3,30)
  b.face(K.metal,[.3,.29,.28],ringed.map(([x,z])=>[o+.001*side,.41+z,v+x]))
  const k=R('文字盤');if(k){const e=.262,f=side>0?-1:1;b.print(k,[[o+.006*side,.41-e,v-e*f*-1],[o+.006*side,.41-e,v+e*f*-1],[o+.006*side,.41+e,v+e*f*-1],[o+.006*side,.41+e,v-e*f*-1]].map(q=>q),{glow:.98})}
 })
 // 積み重ねた白い買い物かご
 for(const [u,v] of [[8.92,5.48],[8.92,6.72],[8.28,5.48],[8.28,6.72]])basket(b,u,v,.11,12,pi/2)
 // 中央の透明板と三つの黒い丸
 for(const u of [8.6]){b.rod(K.metal,[.4,.4,.4],[u,.11,5.05],[u,1.9,5.05],.008,.008,4);b.rod(K.metal,[.4,.4,.4],[u,.11,7.15],[u,1.9,7.15],.008,.008,4);g.face(1,[.4,.42,.42],[[u,.11,5.05],[u,.11,7.15],[u,1.9,7.15],[u,1.9,5.05]],Array(4).fill([-1,-.05]))
  ;['重さ一','重さ二','重さ三'].forEach((n,i)=>{const v=6.55-i*.45,k=R(n);b.face(K.paint,tone.black,disc(0,0,.185,28).map(([x,z])=>[u+.004,1.14+z,v+x]));if(k){b.print(k,[[u+.008,.955,v-.185],[u+.008,.955,v+.185],[u+.008,1.325,v+.185],[u+.008,1.325,v-.185]],{tint:[1.6,1.6,1.6]});b.print(k,[[u-.004,.955,v+.185],[u-.004,.955,v-.185],[u-.004,1.325,v-.185],[u-.004,1.325,v+.185]],{tint:[1.6,1.6,1.6]})}})
  if(R('はかりの説明'))b.print(R('はかりの説明'),[[u+.006,1.34,5.52],[u+.006,1.34,6.68],[u+.006,1.9,6.68],[u+.006,1.9,5.52]],{tint:[1.7,1.7,1.7]})
 }
 hang(b,R('札はかりうり'),8.1,7.6,3.55,pi/2-.12,.92,.8)
}
// 白い格子の買い物かごを、少しずつずらして重ねる
export function basket(b,u,v,y,n,a,w=.46,d=.33){
 const c=[.72,.7,.64],s=Math.sin(a),e=Math.cos(a),at=(x,z)=>[u+x*e-z*s,v+x*s+z*e]
 for(let i=0;i<n;i++){
  const h=y+i*.052+(i===n-1?.0:0),k=.86,q=[[-1,-1],[1,-1],[1,1],[-1,1]],lo=q.map(([x,z])=>at(x*w/2*k,z*d/2*k)),hi=q.map(([x,z])=>at(x*w/2,z*d/2)),t=i===n-1||i===0?.2:.052
  for(let j=0;j<4;j++){const m=(j+1)%4
   b.face(K.paint,mul(c,.62),[[lo[j][0],h,lo[j][1]],[lo[m][0],h,lo[m][1]],[hi[m][0],h+.2,hi[m][1]],[hi[j][0],h+.2,hi[j][1]]].map((p,f)=>f>1&&t<.2?[lo[f===2?m:j][0]+(hi[f===2?m:j][0]-lo[f===2?m:j][0])*.8,h+.2,lo[f===2?m:j][1]+(hi[f===2?m:j][1]-lo[f===2?m:j][1])*.8]:p))
   b.rod(K.paint,c,[hi[j][0],h+.2,hi[j][1]],[hi[m][0],h+.2,hi[m][1]],.011,.011,4)
  }
 }
}
export function giantCart(b,R){
 // 東側面の測点 [v,高さ]。籠の奥行きは公式写真の正面の縦横比から2.0mとした。
 const near=3.58,far=1.58,p=[[5.02,1.62],[8.72,1.8],[8.6,4.13],[4.82,3.6]],q=[[5.02,1.62],[8.6,1.8],[8.48,4.05],[4.82,3.56]],lit=[1.28,1.31,1.3],tube=[.74,.745,.74]
 // 和紙の面と細い格子は一枚の刷り面。広げた面を小さく分け、中央ほど明るくする。
 const r=R('カートの布'),cloth=(m,q,x,y,dx,dy)=>{if(r){const w=r[2]-r[0],h=r[3]-r[1];b.print([r[0]+w*x,r[1]+h*y,r[0]+w*(x+dx),r[1]+h*(y+dy)],q,{glow:1.08*m})}else b.face(K.glow,mul(lit,m),q)}
 const side=(u,w,s)=>{
  // 上下端がわずかにふくらむ和紙張りの面。格子の針金と、濃い横帯。
  const at=(x,y)=>[u,(w[0][1]*(1-x)+w[1][1]*x)*(1-y)+(w[3][1]*(1-x)+w[2][1]*x)*y,(w[0][0]*(1-x)+w[1][0]*x)*(1-y)+(w[3][0]*(1-x)+w[2][0]*x)*y]
  // 籠の四隅は半径約15cmで丸い。隅の点だけ内側へ引く。
  const nx=18,ny=7,put=(x,y)=>at(x<.001?(y<.001||y>.999?.013:0):x>.999?(y<.001||y>.999?.987:1):x,y<.001?(x<.001||x>.999?.022:0):y>.999?(x<.001||x>.999?.978:1):y)
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const m=.86+.2*Math.sin((i+.5)/nx*pi)*Math.sin((j+.6)/ny*pi)-(j===2||j===5?.13:0);cloth(m,[put(i/nx,j/ny),put((i+1)/nx,j/ny),put((i+1)/nx,(j+1)/ny),put(i/nx,(j+1)/ny)],i/nx,j/ny,1/nx,1/ny)}
  const o=(x,y)=>{const e=at(x,y);e[0]+=s*.008;return e}
  return at
 }
 const at=side(near,p,1);side(far,p,-1)
 // 正面・背面・上・底
 const wrap=(i,j,n)=>{for(let k=0;k<10;k++)for(let m=0;m<6;m++){const f=(t,y)=>[far+(near-far)*t,p[i][1]*(1-y)+p[j][1]*y,p[i][0]*(1-y)+p[j][0]*y];cloth(.95+.1*Math.sin((k+.5)*pi/10),[f(k/10,m/6),f((k+1)/10,m/6),f((k+1)/10,(m+1)/6),f(k/10,(m+1)/6)],k/20,m/6,1/20,1/6)}
}
 wrap(1,2,.008);wrap(0,3,-.008)
 b.face(K.glow,mul(lit,.72),[[far,p[3][1],p[3][0]],[near,p[3][1],p[3][0]],[near,p[2][1],p[2][0]],[far,p[2][1],p[2][0]]]);b.face(K.glow,mul(lit,.6),[[far,p[0][1],p[0][0]],[near,p[0][1],p[0][0]],[near,p[1][1],p[1][0]],[far,p[1][1],p[1][0]]])
 // 縁と、銘板
 const loop=[];p.forEach((e,i)=>{const a=p[(i+3)%4],c=p[(i+1)%4],to=(q)=>{const l=Math.hypot(q[0]-e[0],q[1]-e[1]);return [e[0]+(q[0]-e[0])*.16/l,e[1]+(q[1]-e[1])*.16/l]},s=to(a),t=to(c);for(let k=0;k<=4;k++){const m=k/4,o=1-m;loop.push([o*o*s[0]+2*o*m*e[0]+m*m*t[0],o*o*s[1]+2*o*m*e[1]+m*m*t[1]])}})
 for(const u of [near,far])b.pipe(K.paint,tube,[...loop,loop[0]].map(([v,y])=>[u,y,v]),.035,7)
 for(let i=0;i<4;i++){const e=loop[i*5+2];b.rod(K.paint,tube,[far,e[1],e[0]],[near,e[1],e[0]],.028,.028,7)}
 const k=R('カートの銘板')
 if(k){const o=(x,y,u)=>{const e=at(x,y);e[0]=u;return e};b.print(k,[o(.27,.4,near+.016),o(.73,.4,near+.016),o(.73,.58,near+.016),o(.27,.58,near+.016)],{glow:.98});b.print(k,[o(.73,.4,far-.016),o(.27,.4,far-.016),o(.27,.58,far-.016),o(.73,.58,far-.016)],{glow:.98})}
 // 骨組み。取っ手、斜めの脚、下の荷台、4輪。
 for(const u of [near-.1,far+.1]){
  b.pipe(K.paint,tube,[[u,3.98,4.28],[u,3.62,4.62],[u,3.4,4.72],[u,1.6,4.86],[u,.78,4.46],[u,.48,4.42],[u,.4,4.7],[u,.36,7.6],[u,.5,7.95]],.062,9)
  b.pipe(K.paint,tube,[[u,3.98,4.28],[u,3.5,4.36],[u,3.05,4.7]],.05,8)
  b.pipe(K.paint,tube,[[u,1.6,4.86],[u,1.64,6.82]],.062,9);b.pipe(K.paint,tube,[[u,1.56,6.62],[u,.42,5.98]],.062,9);b.pipe(K.paint,tube,[[u,1.56,6.02],[u,.66,5.58]],.05,8)
  b.pipe(K.paint,tube,[[u,.66,4.5],[u,.62,7.2],[u,.4,7.8]],.045,8)
  for(const v of [4.52,7.62]){
   b.rod(K.paint,tube,[u,.46,v],[u,.3,v+.03],.05,.05,8);for(const s of [-.075,.075])b.block(K.paint,tube,u+s,v+.05,0,.02,.2,.16,.4)
   b.rod(K.paint,[.6,.6,.59],[u-.055,.2,v+.06],[u+.055,.2,v+.06],.175,.175,18,true)
  }
 }
 for(const [y,v,r] of [[3.98,4.28,.062],[1.6,4.86,.055],[1.64,6.82,.055],[.42,4.7,.045],[.62,7.2,.045],[.4,7.8,.045]])b.rod(K.paint,tube,[far+.1,y,v],[near-.1,y,v],r,r,9)
 for(let i=0;i<9;i++){const u=far+.3+i*(near-far-.6)/8;b.rod(K.paint,tube,[u,.63,4.55],[u,.6,7.3],.02,.02,5)}
}
// 黒い帯の柵。測点は床の合成図で読んだ脚の位置。
export function belts(b,p){
 for(const [u,v] of p){b.lathe(K.paint,tone.black,u,v,[[.001,F],[.165,F],[.165,F+.012],[.03,F+.035],[.026,F+.05],[.026,.86],[.036,.86],[.036,.95],[.001,.95]],12)}
 for(let i=1;i<p.length;i++){const [a,e]=[p[i-1],p[i]];b.face(K.paint,[.02,.02,.022],[[a[0],.885,a[1]],[e[0],.885,e[1]],[e[0],.935,e[1]],[a[0],.935,a[1]]])}
}
export function sardines(b,g,R,rand,small){
 const face=15.36,front=14.0,u0=15.22,u1=20.4,c=[.33,.33,.325]
 // 台。金属の前面、光る天板、足元の光。
 b.face(K.metal,c,[[u0,.13,front],[u1,.13,front],[u1,.56,front],[u0,.56,front]],null,[0,0,-1]);b.face(K.metal,c,[[u0,.13,front],[u0,.13,face],[u0,.56,face],[u0,.56,front]],null,[-1,0,0])
 for(const u of [17.8])lintel(b,tone.black,[u-.004,front-.002,u+.004,front-.002],.13,.56,K.paint)
 b.face(K.glow,tone.lit,[[u0+.1,.04,front+.1],[u1,.04,front+.1],[u1,.085,front+.1],[u0+.1,.085,front+.1]]);b.face(K.paint,tone.black,[[u0,.13,front],[u1,.13,front],[u1,.13,front+.14],[u0,.13,front+.14]])
 b.face(K.glow,[.82,.87,.84],[[u0+.04,.5,front+.04],[u1,.5,front+.04],[u1,.5,face],[u0+.04,.5,face]]);b.face(K.glow,[1.5,1.55,1.48],[[u0+.1,.6,face-.03],[u1,.6,face-.03],[u1,.625,face-.03],[u0+.1,.625,face-.03]]);b.box(K.metal,c,[u0+.05,face-.05,u1,face],.625,.7)
 g.face(1,[.5,.58,.58],[[u0,.562,front],[u1,.562,front],[u1,.6,face-.05],[u0,.6,face-.05]],Array(4).fill([-1,-.06]))
 if(R('鰯の足し札'))b.print(R('鰯の足し札'),[[17.62,.565,front+.26],[17.98,.565,front+.26],[17.98,.62,front+.42],[17.62,.62,front+.42]])
 // 4枚のガラス。枠の内側に青い奥行き、手前に小さな魚と線の目盛り。
 b.face(K.metal,c,[[15.12,3.33,face],[u1,3.33,face],[u1,3.95,face],[15.12,3.95,face]],null,[0,0,-1]);b.face(K.metal,c,[[15.12,F,face],[15.24,F,face],[15.24,3.95,face],[15.12,3.95,face]],null,[0,0,-1])
 const k=R('鰯の海')
 for(let i=0;i<4;i++){
  const l=15.27+i*1.285,r=l+1.25,e=.055
  for(const [a,o,y0,y1] of [[l,l+e,.7,3.33],[r-e,r,.7,3.33],[l,r,.7,.7+e],[l,r,3.33-e,3.33]])b.box(K.metal,[.5,.48,.45],[a,face-.045,o,face],y0,y1)
  if(i>2){const deep=[[.755,1.3,[.01,.016,.04]],[1.3,1.9,[.013,.026,.075]],[1.9,2.5,[.018,.042,.12]],[2.5,2.95,[.024,.06,.165]],[2.95,3.275,[.034,.08,.2]]];for(const [y0,y1,t] of deep)b.face(K.glow,t,[[l+e,y0,face-.004],[r-e,y0,face-.004],[r-e,y1,face-.004],[l+e,y1,face-.004]]);if(R('鰯の説明'))b.sheet(R('鰯の説明'),[l+.085,face-.006],[r-.085,face-.006],1.98,2.706,{glow:.96})}else if(k){const [x0,y0,x1,y1]=k,f=(l+e-15.27)/3.82,h=(r-e-15.27)/3.82;b.print([x0+(x1-x0)*f,y0,x0+(x1-x0)*h,y1],[[l+e,.755,face-.004],[r-e,.755,face-.004],[r-e,3.275,face-.004],[l+e,3.275,face-.004]],{glow:.96})}
  g.face(1,[.3,.4,.5],[[l+e,.755,face-.03],[r-e,.755,face-.03],[r-e,3.275,face-.03],[l+e,3.275,face-.03]],Array(4).fill([-1,-.03]))
 }
 hang(b,R('札さかな'),14.75,13.35,3.35,.12,.95,.8)
 // 床に落ちる白い鮫と、東の壁に流れる魚の影
 const s=R('鮫');if(s)for(const [u,v,a,l] of [[17.9,12.9,.55,2.1],[16.3,13.35,-.25,1.15],[16.55,12.7,.1,1.25],[19.35,13.15,.7,1.2]]){const e=[Math.cos(a)*l/2,Math.sin(a)*l/2],w=[-Math.sin(a)*l*.2,Math.cos(a)*l*.2];b.print(s,[[u-e[0]-w[0],F+.004,v-e[1]-w[1]],[u+e[0]-w[0],F+.004,v+e[1]-w[1]],[u+e[0]+w[0],F+.004,v+e[1]+w[1]],[u-e[0]+w[0],F+.004,v-e[1]+w[1]]],{glow:.8})}
 const m=R('魚影');if(m)b.sheet(m,[20.385,9.9],[20.385,15.36],.5,4.9,{tint:[1.25,1.25,1.3],lift:-.004})
}
// 天井から泳ぎ下る鰯。中央の渦と、ガラスへ流れ込む筋。位置と向きだけを返す。
export function shoal(rand,small){
 const out=[],n=small?620:1500
 for(let i=0;i<n;i++){
  const a=rand()*2*pi,k=Math.sqrt(rand()),r=1.15+1.75*k,y=3.55+1.15*rand()+.35*Math.sin(a*2),u=17.6+r*1.02*Math.cos(a),v=9.6+r*1.35*Math.sin(a)
  out.push([u,y,v,a+pi/2+(rand()-.5)*.7,(rand()-.5)*.5,.9+.35*rand()])
 }
 for(let i=0;i<(small?190:470);i++){
  // 渦からガラスの前へ寄り、台のすぐ上まで細くなって下りる
  const t=rand(),z=.9+.35*rand()
  if(t<.4){const s=t/.4,w=1.9-s;out.push([17.75+.2*s+(rand()-.5)*w*2,3.95-.25*s-.25*rand(),11.6+2.2*s+(rand()-.5)*.55,pi/2+(rand()-.5)*.9,-.2+(rand()-.5)*.3,z])}
  else{const s=(t-.4)/.6,r=(.95*Math.pow(1-s,1.25)+.1)*Math.sqrt(rand()),a=rand()*2*pi;out.push([17.9+.25*s+r*Math.cos(a),3.7-2.5*s,Math.min(14.98,13.95+.45*s+r*.62*Math.sin(a)),a+pi/2+(rand()-.5)*.5,-.35-.5*s+(rand()-.5)*.3,z*.95])}
 }
 return out
}
export function livestock(b,g,R,rand){
 const c=[.4,.385,.365],top=2.9
 // 三つの面。大判の板を目地で割り、画面を一段手前の枠で納める。
 for(const [e,n] of [[[6.75,11.1,11.85,11.1],[0,0,-1]],[[11.85,11.1,11.85,15.42],[1,0,0]],[[11.85,15.42,15.06,15.42],[0,0,-1]]]){b.face(K.metal,c,[[e[0]+n[0]*.012,0,e[1]+n[2]*.012],[e[2]+n[0]*.012,0,e[3]+n[2]*.012],[e[2]+n[0]*.012,top,e[3]+n[2]*.012],[e[0]+n[0]*.012,top,e[1]+n[2]*.012]],null,n)
  const l=Math.hypot(e[2]-e[0],e[3]-e[1]),d=[(e[2]-e[0])/l,(e[3]-e[1])/l],at=s=>[e[0]+d[0]*s+n[0]*.015,e[1]+d[1]*s+n[2]*.015]
  for(let s=.9;s<l;s+=1.62){const p=at(s-.003),q=at(s+.003);b.face(K.paint,[.07,.068,.065],[[p[0],.6,p[1]],[q[0],.6,q[1]],[q[0],top,q[1]],[p[0],top,p[1]]])}
  for(const y of [.86,2.12]){const p=at(.02),q=at(l-.02);b.face(K.paint,[.07,.068,.065],[[p[0],y-.003,p[1]],[q[0],y-.003,q[1]],[q[0],y+.003,q[1]],[p[0],y+.003,p[1]]])}
 }
 const screen=(key,tag,p,q,n)=>{ // p は左下、q は右下
  const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),x=[d[0]/l,d[1]/l],at=(s,o)=>[p[0]+x[0]*s+n[0]*o,p[1]+x[1]*s+n[1]*o]
  const box=(s0,s1,y0,y1,o,t,k=K.metal)=>{const a=at(s0,o),e=at(s1,o),f=at(s0,0),h=at(s1,0);b.face(k,t,[[a[0],y0,a[1]],[e[0],y0,e[1]],[e[0],y1,e[1]],[a[0],y1,a[1]]],null,[n[0],0,n[1]]);for(const [m,w,h0,h1] of [[a,f,y0,y1],[e,h,y0,y1]])b.face(k,mul(t,.8),[[m[0],h0,m[1]],[w[0],h0,w[1]],[w[0],h1,w[1]],[m[0],h1,m[1]]]);for(const y of [y0,y1])b.face(k,mul(t,.9),[[a[0],y,a[1]],[e[0],y,e[1]],[h[0],y,h[1]],[f[0],y,f[1]]])}
  for(const [s0,s1,y0,y1] of [[-.11,0,.86,2.24],[l,l+.11,.86,2.24],[0,l,.86,.98],[0,l,2.13,2.24]])box(s0,s1,y0,y1,.1,mul(c,1.12))
  const k=R(key),a=at(0,.055),e=at(l,.055);b.face(K.gloss,[.02,.02,.022],[[a[0],.98,a[1]],[e[0],.98,e[1]],[e[0],2.13,e[1]],[a[0],2.13,a[1]]])
  const r=at(.03,.06),s=at(l-.03,.06);if(k)b.print(k,[[r[0],1.01,r[1]],[s[0],1.01,s[1]],[s[0],2.1,s[1]],[r[0],2.1,r[1]]],{glow:.9})
  const m=at(l/2-.075,.104),o=at(l/2+.075,.104);b.face(K.paint,tone.black,[[m[0],.74,m[1]],[o[0],.74,o[1]],[o[0],.84,o[1]],[m[0],.84,m[1]]]);if(R(tag))b.print(R(tag),[[m[0]+n[0]*.003,.742,m[1]+n[1]*.003],[o[0]+n[0]*.003,.742,o[1]+n[1]*.003],[o[0]+n[0]*.003,.838,o[1]+n[1]*.003],[m[0]+n[0]*.003,.838,m[1]+n[1]*.003]],{tint:[1.3,1.3,1.3]})
 }
 screen('家畜一','家畜札一',[8.22,11.1],[10.1,11.1],[0,-1]);screen('家畜二','家畜札二',[11.85,12.04],[11.85,13.94],[1,0]);screen('家畜三','家畜札三',[12.53,15.42],[14.43,15.42],[0,-1])
 if(R('家畜の題字'))b.sheet(R('家畜の題字'),[11.868,11.34],[11.868,11.93],1.31,1.72,{lift:-.002,tint:[1,1,1]})
 // 干し草の腰台。角を回り込み、端は丸い。
 const o=[[6.86,11.1],[6.9,10.82],[7.08,10.56],[7.4,10.36],[7.9,10.26],[8.6,10.25],[12.65,10.25],[12.65,14.6],[14.5,14.6],[14.78,14.68],[14.93,14.88],[14.97,15.15],[14.97,15.42]],i=offset(o,.07,false),e=offset(o,.13,false)
 b.ribbon(K.metal,[.44,.42,.39],o,.13,.56,{smooth:false});b.ribbon(K.paint,tone.black,offset(o,.1,false),F,.13);b.ribbon(K.glow,tone.warm,offset(o,.09,false),.035,.085)
 for(let j=1;j<o.length;j++){b.face(K.metal,[.5,.48,.45],[[o[j-1][0],.56,o[j-1][1]],[o[j][0],.56,o[j][1]],[i[j][0],.56,i[j][1]],[i[j-1][0],.56,i[j-1][1]]],null,[0,1,0]);b.face(K.paint,[.12,.115,.11],[[i[j-1][0],.555,i[j-1][1]],[i[j][0],.555,i[j][1]],[e[j][0],.555,e[j][1]],[e[j-1][0],.555,e[j-1][1]]],null,[0,1,0]);b.face(K.paint,tone.black,[[o[j-1][0],.13,o[j-1][1]],[o[j][0],.13,o[j][1]],[e[j][0],.13,e[j][1]],[e[j-1][0],.13,e[j-1][1]]])}
 b.cap(K.straw,[.52,.44,.2],[...e,[11.85,15.42],[11.85,11.1]],.54)
 // 乾いた草の一本ずつ
 for(let j=0;j<2300;j++){
  const t=rand(),q=t<.52?[7.3+rand()*4.7,10.42+rand()*.66]:t<.82?[11.9+rand()*.62,10.4+rand()*4.9]:[11.9+rand()*2.9,14.74+rand()*.64],a=rand()*2*pi,l=.07+.12*rand(),h=.545+rand()*.055
  if(q[0]<7.75&&q[1]<10.75)continue
  b.face(K.paint,mul(mix([.5,.43,.17],[.72,.62,.33],rand()),.6+.55*rand()),[[q[0],h,q[1]],[q[0]+.006*Math.sin(a),h+.004,q[1]-.006*Math.cos(a)],[q[0]+l*Math.cos(a),h+(rand()-.3)*.05,q[1]+l*Math.sin(a)]])
 }
 // 画面の下の照明箱と、食肉の包み
 for(const [a,f] of [[[7.7,11.02],[11.2,11.02]],[[11.93,11.7],[11.93,14.6]],[[12.2,15.34],[14.1,15.34]]]){const h=Math.abs(a[0]-f[0])>.1;b.box(K.metal,[.42,.4,.38],h?[a[0],a[1]-.05,f[0],a[1]+.08]:[a[0]-.08,a[1],a[0]+.05,f[1]],.66,.72,{bottom:true});b.face(K.glow,[2.1,1.95,1.55],h?[[a[0],.655,a[1]-.03],[f[0],.655,a[1]-.03],[f[0],.655,a[1]+.02],[a[0],.655,a[1]+.02]]:[[a[0]+.03,.655,a[1]],[a[0]+.03,.655,f[1]],[a[0]-.02,.655,f[1]],[a[0]-.02,.655,a[1]]])}
 for(const [u,v,a] of [[9.2,10.72,.1],[12.26,13.0,1.75],[13.5,14.98,-.05]]){const s=Math.sin(a),f=Math.cos(a),at=(x,z,y)=>[u+x*f-z*s,y,v+x*s+z*f];b.block(K.gloss,[.02,.02,.022],u,v,a,.21,.15,.58,.612);b.block(K.ceramic,[.62,.13,.12],u,v,a,.17,.105,.61,.632);b.block(K.ceramic,[.86,.7,.64],u+.045*f,v+.045*s,a,.03,.1,.625,.6335);if(R('肉の値札'))b.print(R('肉の値札'),[at(.03,-.06,.6345),at(.085,-.06,.6345),at(.085,-.01,.6345),at(.03,-.01,.6345)])}
 // 角柱と、その先まで伸びる細い光の線
 b.box(K.metal,[.075,.077,.084],[13.9,10.87,14.52,11.5],0,6.6)
 b.pipe(K.glow,[2.2,2.15,2.0],[[13.9,3.02,10.8],[15.02,2.98,15.3]],.014,5);b.pipe(K.glow,[2.2,2.15,2.0],[[13.9,3.02,10.8],[8.4,3.02,9.9]],.014,5)
 hang(b,R('札にく'),13.3,9.75,3.25,-.12,.95,.8)
 // 非常口の奥まり
 b.box(K.paint,tone.black,[15.06,15.38,15.12,15.44],0,2.3);if(R('非常口')){b.box(K.paint,tone.black,[14.66,15.36,15.04,15.42],2.52,2.71);b.sheet(R('非常口'),[14.68,15.355],[15.02,15.355],2.535,2.695,{glow:.95})}
}
export function checkout(b,g,R,rand){
 const w=[.79,.765,.725],top=3.04,p=cashier.wall,q=curve(p.slice(1),6,false),h=[p[0],...q]
 // 南端の壁、黒い窪みを抜いた前面、北へ回る曲面
 b.face(K.paint,w,[[.66,F,12.45],[1.95,F,12.45],[1.95,top,12.45],[.66,top,12.45]],null,[0,0,-1])
 const cut=[[14.35,.2],[14.35,1.88]];for(let i=0;i<=6;i++){const a=pi-i*pi/12;cut.push([14.6+.25*Math.cos(a),1.88+.25*Math.sin(a)])}for(let i=0;i<=6;i++){const a=pi/2-i*pi/12;cut.push([20.02+.25*Math.cos(a),1.88+.25*Math.sin(a)])}cut.push([20.27,.2])
 b.face(K.paint,w,[[1.95,F,12.45],[1.95,F,14.35],[1.95,top,14.35],[1.95,top,12.45]],null,[1,0,0])
 for(let i=1;i<cut.length;i++){const [a,e]=[cut[i-1],cut[i]];if(Math.abs(a[0]-e[0])>1e-4)b.face(K.paint,w,[[1.95,a[1],a[0]],[1.95,e[1],e[0]],[1.95,top,e[0]],[1.95,top,a[0]]],null,[1,0,0]);b.face(K.gloss,tone.black,[[1.95,a[1],a[0]],[1.95,e[1],e[0]],[1.42,e[1],e[0]],[1.42,a[1],a[0]]])}
 b.face(K.paint,[.028,.028,.032],[[1.42,.2,14.35],[1.42,.2,20.27],[1.42,2.13,20.27],[1.42,2.13,14.35]],null,[1,0,0])
 b.ribbon(K.paint,w,[[1.95,20.27],...q],F,top,{smooth:true});b.ribbon(K.paint,tone.wall,offset([[1.95,20.27],...q],-.12,false),F,top,{smooth:true})
 const z=q.at(-1);b.face(K.paint,w,[[z[0],F,z[1]],[z[0]+.02,F,z[1]+.12],[z[0]+.02,top,z[1]+.12],[z[0],top,z[1]]]);b.cap(K.paint,w,[[.66,12.45],...h,...offset(h,-.12,false).reverse().slice(0,-1),[.66,12.6]],top)
 // 台。白い前面と黒い天板、金属の縁
 const d=cashier.desk;b.ribbon(K.ceramic,[.8,.775,.74],d.slice(0,-1).concat([d.at(-1)]),.1,.6);b.ribbon(K.paint,tone.black,offset(d,-.1),F,.1);b.cap(K.gloss,[.022,.022,.025],d,.6);b.cap(K.gloss,[.022,.022,.025],[[1.42,14.35],[1.95,14.35],[1.95,20.27],[1.42,20.27]],.6)
 for(const [v,k] of [[15.75,'レジ画面一'],[18.8,'レジ画面二']]){
  b.box(K.gloss,[.018,.018,.02],[1.44,v-.86,1.5,v+.86],1.02,1.99);if(R(k))b.sheet(R(k),[1.503,v-.83],[1.503,v+.83],1.05,1.96,{glow:.86})
  // 読み取り台と小さな端末
  b.box(K.gloss,[.03,.03,.033],[2.2,v-1.1,2.75,v+.5],.6,.7);b.block(K.metal,[.1,.1,.105],2.42,v-.9,.25,.16,.2,.7,.86);b.face(K.gloss,[.05,.06,.07],[[2.38,.8,v-1.0],[2.38,.8,v-.8],[2.27,.98,v-.8],[2.27,.98,v-1.0]]);b.block(K.paint,[.62,.61,.58],2.93,v+.05,pi/2,.26,.12,.6,.655)
 }
 if(R('レジの題字'))b.sheet(R('レジの題字'),[1.425,16.95],[1.425,17.62],1.22,1.62,{tint:[1.7,1.7,1.7],lift:-.002})
 // 北端の台に積んだ買い物かごと、色付きの銘
 b.slab(K.ceramic,[.8,.775,.74],cashier.plinth,F,.62);for(const [u,v,n] of [[2.68,21.35,15],[3.16,21.42,11],[3.68,21.52,6]])basket(b,u,v,.62,n,.1,.42,.34)
 if(R('色の銘'))b.wrap(R('色の銘'),[[2.9,21.8],[3.1,21.925],[3.5,22.0],[3.86,22.045]],1.95,2.5,{tint:[1.05,1.05,1.05]})
 // 床の案内枠
 for(const v of [14.72,17.72]){const k=R('床の枠');if(k)b.print(k,[[4.33,F+.004,v],[4.33,F+.004,v+2.32],[3.5,F+.004,v+2.32],[3.5,F+.004,v]],{tint:[.6,.57,.52]})}
 cartSmall(b,2.46,13.45,1.75)
}
// 買い物カート（実物大）
export function cartSmall(b,u,v,a){
 const s=Math.sin(a),e=Math.cos(a),c=[.62,.62,.61],at=(x,y,z)=>[u+x*e-z*s,y,v+x*s+z*e]
 const lo=[[-.28,.52,-.17],[.36,.46,-.15],[.36,.46,.15],[-.28,.52,.17]],hi=[[-.36,.94,-.25],[.46,.8,-.2],[.46,.8,.2],[-.36,.94,.25]]
 for(let i=0;i<4;i++){const j=(i+1)%4;for(const q of [lo,hi])b.rod(K.metal,c,at(...q[i]),at(...q[j]),.007,.007,4);for(let k=0;k<=9;k++){const t=k/9,m=(p,q)=>p.map((x,f)=>x+(q[f]-x)*t);b.rod(K.metal,c,at(...m(lo[i],lo[j])),at(...m(hi[i],hi[j])),.0028,.0028,3)}for(const t of [.35,.7]){const m=q=>lo[q].map((x,f)=>x+(hi[q][f]-x)*t);b.rod(K.metal,c,at(...m(i)),at(...m(j)),.0028,.0028,3)}}
 for(let k=1;k<8;k++){const t=k/8;b.rod(K.metal,c,at(-.28+.64*t,.52-.06*t,-.17),at(-.28+.64*t,.52-.06*t,.17),.0028,.0028,3)}
 for(const z of [-.24,.24]){b.pipe(K.metal,c,[at(-.46,1.02,z),at(-.36,.94,z),at(-.26,.5,z*.9),at(-.38,.16,z*1.05),at(.42,.14,z*.85)],.012,6);for(const x of [-.36,.42])b.rod(K.paint,[.06,.06,.065],at(x,.075,z-.014),at(x,.075,z+.014),.062,.062,10,true)}
 b.rod(K.paint,[.05,.05,.055],at(-.46,1.02,-.25),at(-.46,1.02,.25),.017,.017,8)
}
// 西の壁に白く刷られた、国ごとのカートの比較図
export function cartChart(b,R){if(R('カートの比較'))b.sheet(R('カートの比較'),[.665,8.6],[.665,10.5],1.05,1.86,{tint:[1.75,1.75,1.75],lift:-.003})}
export const receipts=[[17.69,18.16,.67],[16.96,17.4,.53],[16.22,16.66,.58],[15.49,15.93,.97],[14.76,15.2,.71],[14.04,14.48,.55],[13.31,13.75,.88],[12.59,13.03,.42]]
export function passage(b,R){
 // 世界のレシート。南から順に貼られた8枚。
 receipts.forEach(([v0,v1,y],i)=>{const k=R('レシート'+i);if(k)b.sheet(k,[6.744,v1],[6.744,v0],y,2.37,{tint:[.98,.97,.95]})})
 if(R('レシートの題字'))b.sheet(R('レシートの題字'),[6.744,12.06],[6.744,11.4],1.3,1.68,{tint:[1.5,1.5,1.5]})
 b.box(K.paint,[.045,.045,.05],[6.5,10.72,6.8,11.1],F,.62);b.rod(K.ceramic,[.62,.03,.025],[6.62,.06,10.9],[6.62,.5,10.9],.065,.065,12,true)
 b.box(K.paint,[.55,.54,.5],[6.73,12.93,6.752,13.0],.24,.36)
 // 北へ続く扉、火災報知の赤い灯、突き当りの書
 for(const [y0,y1,v0,v1] of [[F,2.12,20.28,20.3],[F,2.12,21.68,21.7],[2.1,2.12,20.28,21.7]])b.face(K.paint,tone.black,[[6.744,y0,v0],[6.744,y0,v1],[6.744,y1,v1],[6.744,y1,v0]]);b.rod(K.metal,tone.zinc,[6.74,1.0,21.55],[6.66,1.0,21.55],.012,.012,6);b.rod(K.metal,tone.zinc,[6.66,1.0,21.55],[6.66,1.0,21.43],.012,.012,6)
 b.box(K.gloss,[.03,.03,.033],[6.7,18.55,6.75,18.85],.95,1.62);b.face(K.glow,[1.5,.07,.05],disc(0,0,.075,18).map(([x,z])=>[6.697,1.12+z,18.7+x]));b.face(K.glow,[.5,.02,.015],disc(0,0,.105,18).map(([x,z])=>[6.699,1.12+z,18.7+x]))
 if(R('非常口')){b.box(K.paint,tone.black,[6.7,20.75,6.75,21.1],2.35,2.53);b.sheet(R('非常口'),[6.697,21.08],[6.697,20.77],2.37,2.51,{glow:.9})}
 lintel(b,tone.wall,[.66,25.42,2.74,25.42],2.46,5.6);lintel(b,tone.wall,[.66,25.72,2.74,25.72],2.46,5.6);b.cap(K.wall,tone.wall,[[.66,25.42],[2.74,25.42],[2.74,25.72],[.66,25.72]],2.46)
 b.box(K.straw,[.62,.44,.2],[5.18,25.34,5.62,25.42],1.28,1.72);b.box(K.straw,[.5,.35,.16],[5.16,25.35,5.64,25.42],1.26,1.74);if(R('一食入魂'))b.sheet(R('一食入魂'),[5.26,25.335],[5.54,25.335],1.35,1.65,{tint:[1.05,1.05,1.02]})
 b.face(K.wall,[.52,.51,.52],[[.664,0,29.72],[.664,0,21.86],[.664,4.4,21.86],[.664,4.4,29.72]],null,[1,0,0])
 if(R('未来の題字'))b.sheet(R('未来の題字'),[.669,22.2],[.669,24.2],1.78,2.06,{tint:[1.9,1.9,1.9]})
 b.box(K.metal,[.42,.42,.41],[.66,23.55,.69,23.68],.62,.98)
 // レジ裏の通用口
 b.face(K.paint,tone.black,[[.66,F,21.85],[1.75,F,21.85],[1.75,2.3,21.85],[.66,2.3,21.85]]);lintel(b,tone.wall,[.66,21.84,1.75,21.84],2.3,5.6)
 if(R('床の題字'))b.print(R('床の題字'),[[19.72,F+.004,6.75],[19.72,F+.004,8.77],[19.2,F+.004,8.77],[19.2,F+.004,6.75]],{tint:[.62,.58,.53]})
}
export function lifeCeiling(b,rand){
 // 茅葺き屋根の裏：明るい灰色の野地板、鉄骨の母屋と斜材、銀色のダクト
 const board=[.44,.41,.35]
 const hip=(v,u)=>Math.min(6.7,5.25+(v-.72)*.6,5.35+(u-.66)*1.3)
 for(let u=.66;u<20.3;u+=1.41)for(const [a,e] of [[.72,1.7],[1.7,3.1],[3.1,6.3],[6.3,9.5],[9.5,12.6],[12.6,15.42]]){const r=Math.min(20.4,u+1.41);b.face(K.deck,mul(board,.75+.5*rand()),[[u,hip(a,u),a],[r,hip(a,r),a],[r,hip(e,r),e],[u,hip(e,u),e]],null,[0,-1,0])}
 truss(b,[.66,2.4,20.4,15.42],6.2,{step:2.35,c:[.4,.41,.42]});for(const v of [3.2,7.4,11.6])b.box(K.deck,[.44,.45,.46],[.66,v-.06,20.4,v+.06],5.98,6.2,{bottom:true})
 for(const u of [4.7,9.4,14.1,18.8])for(const v of [3.2,7.4,11.6])b.rod(K.deck,[.44,.45,.46],[u,6,v],[u+.02,5.3,.9+(v-3.2)*.9],.05,.05,6)
 duct(b,[[9.8,5.55,13.2],[9.8,5.55,9.6],[8.6,5.3,8.4],[8.6,5.3,5.4]],.26);duct(b,[[6.1,5.5,24.6],[6.1,5.5,13.2],[9.8,5.55,13.2]],.24);duct(b,[[2.3,5.35,24.9],[2.3,5.35,14]],.17)
 b.cap(K.deck,tone.deep,[[.5,.6],[20.5,.6],[20.5,15.5],[.5,15.5]],6.95);b.face(K.deck,tone.deep,[[.5,5.4,15.43],[6.9,5.4,15.43],[6.9,7,15.43],[.5,7,15.43]])
 // 廊下側の低い天井（2階の床下）
 b.cap(K.deck,[.1,.1,.105],[[.66,15.42],[6.75,15.42],[6.75,25.72],[.66,25.72]],5.55);for(let v=15.6;v<25.6;v+=1.35)b.box(K.deck,[.24,.245,.25],[.66,v,6.75,v+.16],5.2,5.55,{bottom:true});for(const u of [1.4,3.9,5.6])b.box(K.deck,[.34,.31,.2],[u,13.5,u+.3,25.6],5.06,5.12,{bottom:true})
}
