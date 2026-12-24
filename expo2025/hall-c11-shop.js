// C11 船体内の物販。岩窟の坑道から入り、奥の壁沿いのレジを左手に見て、右外壁側の丸柱と棚が続く。
// 柱の間隔2.0m、天井2.55mは7月7日の写真12・15枚目の投影から。棚の数量は写真に写る分の近似。
import {areas} from './hall-c11-prints.js'
import {rack,cat,vase,pomegranate} from './hall-c11-rooms.js'

export const columns=[-35.7,-33.7,-31.7,-29.7,-27.7,-25.7]
const cream=0xd9d2b4,shelf=0x6d4c34,black=0x23211f,east=6.2,west=1.92,bay=1.17
const glass=[0x2f63a8,0xb3342c,0xd8d3c6,0x4b86b8,0xc7602c,0x7a2f3c,0x3f7f86,0xe0b34c]

export function shop(k){
 k.poly([[west-.02,0,-31.05],[east,0,-31.05],[east,0,-23.3],[west-.02,0,-23.3]],12,0xd8d5cc);k.poly([[bay,0,-35.9],[east,0,-35.9],[east,0,-31.05],[bay,0,-31.05]],12,0xd8d5cc)
 k.poly([[west,2.55,-31.07],[east,2.55,-31.07],[east,2.55,-23.3],[west,2.55,-23.3]],0,0xe2dfd6);k.poly([[bay,2.55,-35.9],[east,2.55,-35.9],[east,2.55,-31.07],[bay,2.55,-31.07]],0,0xe2dfd6)
 const oak=0x5f4a3a,orange=0xb0743c
 k.poly([[east,0,-35.9],[east,0,-25.3],[east,2.55,-25.3],[east,2.55,-35.9]],10,oak)
 k.poly([[bay,0,-35.9],[east,0,-35.9],[east,2.55,-35.9],[bay,2.55,-35.9]],10,oak)
 // 右外壁の避難口。実測の扉中心z=-24.36に合わせる。通常の順路では使わない。
 k.poly([[east,2.12,-25.3],[east,2.12,-23.3],[east,2.55,-23.3],[east,2.55,-25.3]],10,oak)
 k.poly([[east+.05,0,-25.3],[east+.05,0,-23.3],[east+.05,2.12,-23.3],[east+.05,2.12,-25.3]],0,0x0f0f12);k.poly([[east,2.12,-25.3],[east+.05,2.12,-25.3],[east+.05,2.12,-23.3],[east,2.12,-23.3]],0,0x0f0f12)
 k.poly([[east,0,-25.3],[east+.05,0,-25.3],[east+.05,2.12,-25.3],[east,2.12,-25.3]],10,oak);k.box(east-.10,east,2.24,2.46,-24.75,-24.25,0,0xd8dad4)
 k.poly([[west,0,-31.07],[west,0,-23.3],[west,2.55,-23.3],[west,2.55,-31.07]],11,orange);k.poly([[bay,0,-31.07],[west,0,-31.07],[west,2.55,-31.07],[bay,2.55,-31.07]],11,orange);k.poly([[bay,0,-35.9],[bay,0,-34.2],[bay,2.55,-34.2],[bay,2.55,-35.9]],10,oak);k.poly([[bay,2.4,-34.2],[bay,2.4,-31],[bay,2.55,-31],[bay,2.55,-34.2]],5,0xb3a07f)
 // 突き当たり。橙の木壁、暗い木の丸窓戸、避難口の順に並ぶ。
 k.poly([[west,0,-23.3],[4.45,0,-23.3],[4.45,2.55,-23.3],[west,2.55,-23.3]],11,orange);k.poly([[4.45,0,-23.3],[east,0,-23.3],[east,2.55,-23.3],[4.45,2.55,-23.3]],10,0x4a3529)
 arched(k)
 // 丸みのある柱形と継ぎ目。
 for(const z of columns){
  k.grid(18,1,(u,v)=>{const a=Math.PI*(.5+u);return [east+Math.cos(a)*.44,v*2.55,z+Math.sin(a)*.36]},0,cream)
  k.grid(18,1,(u,v)=>{const a=Math.PI*(.5+u);return [east+Math.cos(a)*.4415,1.245+v*.008,z+Math.sin(a)*.3615]},0,0x9c967e)
 }
 ceiling(k);counter(k);wallShelves(k);floorStands(k);airline(k)
}
function arched(k){
 const c=5.3,z=-23.32,p=(r,h)=>{const q=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;q.push([c+r-.16+.16*Math.cos(a),h-.16+.16*Math.sin(a)])}for(let i=0;i<=8;i++){const a=Math.PI/2+i/8*Math.PI/2;q.push([c-r+.16+.16*Math.cos(a),h-.16+.16*Math.sin(a)])}return [[c+r,0],...q,[c-r,0]]}
 const a=p(.50,2.13),b=p(.42,2.05)
 k.grid(a.length-1,1,(u,v,i,j)=>[...(j?a:b)[i],z-.05],9,0x9a7350);k.grid(a.length-1,1,(u,v,i,j)=>[...a[i],z-(j?.05:0)],9,0x8d6846);k.grid(b.length-1,1,(u,v,i,j)=>[...b[i],z-(j?.05:.01)],9,0x755436)
 k.poly([[c+.42,0,z-.008],[c-.42,0,z-.008],[c-.42,2.05,z-.008],[c+.42,2.05,z-.008]],10,0x452f24)
 k.at(c,1.58,z-.01,Math.PI,()=>{k.ring(0,0,0,.035,.16,.155,9,0x9a7350,24);k.ring(0,0,.035,.035,.155,.115,9,0x9a7350,24);k.ring(0,0,.006,.006,0,.115,0,0xe8e8e6,24)})
}
function ceiling(k){
 for(let i=0;i<7;i++)for(let j=0;j<3;j++){
  const x=2.95+j*1.45,z=-24.5-i*1.75;if(z<-35.5)continue
  k.lathe([[.066,2.538],[.06,2.549]],0,0xefece2,16,x,0,z);k.lathe([[0,2.540],[.056,2.540]],6,[2.0,1.9,1.62],14,x,0,z)
 }
 k.lathe([[0,2.485],[.055,2.49],[.075,2.52],[.08,2.55]],0,0xe6e3da,18,4.6,0,-34.0);k.lathe([[0,2.53],[.06,2.535],[.065,2.55]],0,0xcfcbbf,16,4.25,0,-34.3)
 for(const [a,b,c,d] of [[3.9,4.4,-28.9,-28.89],[3.9,4.4,-28.41,-28.4],[3.9,3.91,-28.9,-28.4],[4.39,4.4,-28.9,-28.4]])k.box(a,b,2.543,2.549,c,d,0,0x8a8780)
 // 柱間の壁にある横長の吹出し口と四角い点検蓋。
 k.box(east-.02,east,2.02,2.10,-35.05,-34.2,0,0xb5b1a5);for(let i=0;i<5;i++)k.box(east-.026,east-.02,2.03+i*.014,2.035+i*.014,-35.03,-34.22,0,0x5e5a51);k.box(east-.012,east,2.22,2.50,-34.8,-34.5,0,0x8b7a68)
}
function counter(k){
 // 両端が半円の淡い台。中央だけ灰色の面を挟む。
 const z=-34.98,r=.33,a=2.10,b=4.20
 const outline=[];for(let i=0;i<=12;i++){const t=Math.PI*(.5+i/12);outline.push([a+Math.cos(t)*r,z+Math.sin(t)*r])}for(let i=0;i<=12;i++){const t=Math.PI*(1.5+i/12);outline.push([b+Math.cos(t)*r,z+Math.sin(t)*r])}outline.push(outline[0])
 k.grid(outline.length-1,1,(u,v,i,j)=>[outline[i][0],j?1.03:0,outline[i][1]],0,cream);k.grid(outline.length-1,1,(u,v,i,j)=>[outline[i][0]+(outline[i][0]-(a+b)/2)*.012,1.03+j*.04,outline[i][1]+(outline[i][1]-z)*.06],0,0xe4dec6)
 k.poly(outline.slice(0,-1).map(([x,y])=>[x+(x-(a+b)/2)*.012,1.07,y+(y-z)*.06]),0,0xe6e0ca)
 k.box(2.88,3.62,.02,1.02,z+r-.02,z+r+.006,0,0x8f9189)
 // 小物の座標は台の左端を基準に描き、台ごと平行に置く。
 k.at(-1.22,0,-.30,0,()=>{
 // 皿へ盛った青い目の飾り、石榴形の陶器、小物の束。
 const eye=(x,y,q,s)=>{k.lathe([[0,.006],[s,.004],[s*.92,0]],9,0x142a86,10,x,y,q);k.lathe([[0,.0072],[s*.55,.0066]],0,0xdfe9ee,10,x,y,q);k.lathe([[0,.0082],[s*.36,.0074]],0,0x58a6cf,10,x,y,q);k.lathe([[0,.0092],[s*.17,.0084]],0,0x10131c,8,x,y,q)}
 const dish=(x,q,s)=>k.lathe([[0,.012],[s*.6,.012],[s*.9,.026],[s,.034],[s*.97,.036],[s*.6,.018],[0,.017]],15,0xffffff,26,x,1.07,q)
 dish(3.42,-34.55,.17);dish(3.76,-34.78,.14);dish(3.72,-34.47,.12);dish(4.05,-34.62,.13)
 for(let i=0;i<34;i++){const t=i*2.39996,s=Math.sqrt(i/34)*.135;eye(3.42+Math.cos(t)*s,1.092+.032*(1-s/.14)+.004*(i%3),-34.55+Math.sin(t)*s,.021)}
 for(let i=0;i<14;i++){const t=i*2.39996,s=Math.sqrt(i/14)*.095;eye(3.76+Math.cos(t)*s,1.09+.02*(1-s/.1),-34.78+Math.sin(t)*s,.024)}
 for(let i=0;i<9;i++){const t=i*2.4,s=Math.sqrt(i/9)*.075;k.ball(3.72+Math.cos(t)*s,1.105,-34.47+Math.sin(t)*s,.028,.012,.02,0,[0xc78a3a,0x4b7a52,0xb33a46][i%3],8,5)}
 pomegranate(k,3.22,1.07,-34.78,1.35,0x9c2f2b);pomegranate(k,3.98,1.07,-34.86,1.1,0x3c7c5a)
 for(let i=0;i<9;i++)k.at(4.34+(i%5)*.085,1.07,-34.57-.10*Math.floor(i/5),.3*i,()=>k.ball(0,.022,0,.062,.024,.036,17,[0x3d6b52,0x7c2b33,0x474a50,0x8c8362,0x2f4f7c][i%5],9,6))
 for(const [i,x] of [4.30,4.42].entries()){k.lathe([[0,.018],[.03,.014],[.032,0]],9,0xd6d3c8,12,x,1.07,-34.84);k.tube([x,1.08,-34.84],[x+.03,1.42,-34.86],.003,9,0xd8d8d8,4)}
 k.box(4.82,5.06,1.07,1.10,-34.88,-34.70,0,0xdedbd2);k.at(4.94,1.10,-34.80,Math.PI+.3,()=>{k.box(-.12,.12,.0,.17,-.012,.012,9,0x1d1f23);k.poly([[-.11,.012,.013],[.11,.012,.013],[.11,.16,.013],[-.11,.16,.013]],6,[.42,.44,.46])})
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)k.box(4.62+j*.062,4.675+j*.062,1.07+i*.032,1.098+i*.032,-34.50,-34.42,0,(i+j)%2?0xbfb284:0xc9b98e)
 for(let i=0;i<4;i++)cat(k,5.10+.05*(i%2),1.07,-34.72+i*.08,.75,0xe9e7e4,1.2)

 })
}
export function lantern(k,x,y,z,s,c,on){
 // 透かし金具の台・モザイク硝子・尖塔形の蓋。
 const metal=0x65563d,p=([r,h])=>[r*s,h*s]
 k.lathe([[.055,0],[.057,.012],[.030,.035],[.016,.06],[.026,.085],[.017,.105],[.030,.125],[.036,.137]].map(p),9,metal,10,x,y,z)
 k.lathe([[.034,.137],[.062,.155],[.079,.187],[.079,.212],[.060,.246],[.033,.262]].map(p),on?18:14,c,14,x,y,z)
 k.lathe([[.036,.262],[.024,.285],[.012,.305],[.010,.325],[.002,.352]].map(p),9,metal,8,x,y,z)
}
function bowl(k,x,y,z,s,c){k.lathe([[.025,0],[.028,.008],[.060,.035],[.078,.065],[.074,.065],[.055,.036],[0,.014]].map(([r,h])=>[r*s,h*s]),15,c,16,x,y,z)}
// 右外壁側の柱間は、手前からかばん、ランプ、薄布、敷物。上二段は木の棚。
function wallShelves(k){
 for(const [a,b] of [[-33.33,-32.07],[-31.33,-30.07],[-29.33,-28.07]])for(const y of [1.66,2.04]){k.box(east-.30,east,y-.045,y,a,b,10,shelf)}
 const wall=(z,w,draw)=>k.at(east-.17,0,z,-Math.PI/2,()=>draw(w))
 for(const y of [1.66,2.04])for(let i=0;i<8;i++)lantern(k,6.05,y,-33.24+i*.153,[.72,.80,.68][i%3]*(y>2?.95:1),glass[(i*3+(y>2))%8],false)
 wall(-32.70,1.2,w=>{rack(k,w,.30,1.52,[.12,.44,.77,1.12]);for(const [r,y] of [.44,.77,1.12].entries())for(let i=0;i<6;i++)lantern(k,-.48+i*.192,y,.02*(i%2),.86,glass[(i*5+r*3)%8],(i*7+r*5)%4===0);for(let i=0;i<8;i++)k.lathe([[.025,0],[.045,.02],[.05,.05],[.035,.075],[.03,.07],[0,.03]],14,i%2?0xa86a78:0xb5634a,12,-.5+i*.14,.12,.03*(i%2))})
 wall(-34.70,1.26,w=>{rack(k,w,.34,1.52,[.12,.46,.80,1.14,1.50])
  for(let r=0;r<2;r++)for(let i=0;i<6;i++)k.at(-.51+i*.204,1.14+.36*r,0,.10*((i%3)-1),()=>bagBody(k,.17,.21,.09))
  for(let i=0;i<9;i++)k.box(-.56+i*.125,-.47+i*.125,.80,1.02,-.10,.10,17,[0x8a2f3c,0x2f4168,0xc9b48a,0x5a3b56,0x3a3a42][i%5]);for(let i=0;i<4;i++)for(let j=0;j<4;j++)k.box(-.59+i*.30,-.33+i*.30,.46+j*.03,.484+j*.03,-.12,.12,17,[0x9c3b40,0xd2c4a0,0x3f5a84,0x7a4f35][(i+j)%4])
 })
 // 薄布は一枚ごとに襞をつけた帯。
 wall(-30.70,1.26,()=>{for(const y of [1.36,1.02])k.tube([-.66,y,-.02],[.66,y,-.02],.010,9,black,8);for(let i=0;i<14;i++){const x=-.60+i*.088,c=[0xb0c4ac,0x26324c,0xd7b7a8,0x31405f,0xe4ddd0,0xa33a3c,0x78937f][i%7];k.lathe([[.018,1.385],[.026,1.35],[.012,1.30],[.022,1.20],[.028,.98],[.026,.74+.05*(i%3)]],17,c,9,x,0,.012)}})
 // 陶器の皿は上段へ立てる。
 for(const [z,y,r] of [[-31.18,2.04,.12],[-30.72,2.04,.11],[-30.22,2.04,.10],[-31.12,1.66,.11],[-30.56,1.66,.10],[-30.22,1.66,.12],[-29.16,2.04,.13],[-28.80,2.04,.12],[-28.25,2.04,.13],[-29.05,1.66,.11]])k.at(6.08,y+r,z,-Math.PI/2,()=>k.grid(24,3,(u,v,i,j)=>{const a=u*6.283,q=[0,.55,.92,1][j]*r*(j>1?1+.03*Math.cos(a*12):1);return [Math.cos(a)*q,Math.sin(a)*q,[.0,.0,.02,.026][j]]},15,0xffffff,{wrap:true}))
 vase(k,6.04,1.66,-28.3,1.3,0x284a86);vase(k,6.04,1.66,-30.86,1.1,0xd8d4cd)
 // 五つ目の柱間は畳んだ布の棚。
 wall(-26.7,1.2,w=>{rack(k,w,.32,1.52,[.12,.46,.80,1.14,1.50]);for(let l=0;l<4;l++)for(let i=0;i<3;i++)for(let j=0;j<3+(i+l)%2;j++)k.box(-.55+i*.38,-.23+i*.38,.12+l*.34+j*.034,.15+l*.34+j*.034,-.13,.13,17,[0x7a3a44,0x3e5a6a,0xb99a72,0x5f4a68,0x90393a][(i+j*2+l)%5])})
 // レジ裏、奥の壁。
 for(const [x,w] of [[1.98,1.35],[3.40,1.35],[4.82,1.35]])k.at(x,0,-35.76,0,()=>{rack(k,w,.24,1.56,[.10,.44,.80,1.14,1.54]);for(let i=0;i<5;i++)lantern(k,-.52+i*.26,1.54,0,.95,glass[(i*3+Math.round(x))%8],(i+Math.round(x))%4===0);for(let i=0;i<6;i++){k.lathe([[.028,0],[.030,.004],[.052,.010]],15,0xf0ece4,14,-.52+i*.21,1.14,0);k.lathe([[.018,.008],[.030,.03],[.032,.055],[.029,.055],[.024,.02],[0,.014]],15,i%2?0xfaf6ee:0x365f9e,12,-.52+i*.21,1.14,0)}for(let i=0;i<7;i++)k.lathe([[.02,0],[.026,.01],[.018,.04],[.026,.085],[.024,.085],[.016,.04],[0,.012]],9,i%2?0xcdb273:0xb8c4c3,12,-.54+i*.18,.80,.02);for(let i=0;i<4;i++)bowl(k,-.48+i*.32,.44,0,1.1,[0xffffff,0x2f63a8,0xb3342c,0xe0b34c][i])})
}
function bagBody(k,w,h,d){k.box(-w/2,w/2,0,h,-d/2,d/2,17,0xd9cfba,'s');k.path([[-w*.25,h,0],[-w*.18,h+.09,0],[w*.18,h+.09,0],[w*.25,h,0]],.007,17,0xc3a884,5)}
function spinner(k,x,z,h){
 k.tube([x,.10,z],[x,h,z],.017,9,0x6c6c6e,10)
 for(let i=0;i<5;i++){const a=i*1.2566,c=[x+Math.cos(a)*.24,.085,z+Math.sin(a)*.24];k.tube([x,.11,z],c,.013,9,black,6);k.ball(c[0],.035,c[2],.03,.035,.03,0,0x1b1b1d,8,6)}
}
function floorStands(k){
 // 布かばんの回転掛け。
 spinner(k,5.35,-34.25,1.62)
 for(const [y,n,r] of [[1.40,9,.17],[.72,8,.16]])for(let i=0;i<n;i++){const a=i/n*6.283;k.at(5.35+Math.sin(a)*r,y-.52+(y<1?.10:0),-34.25+Math.cos(a)*r,a,()=>{k.box(-.12,.12,0,.33,-.012,.018,17,0xdfd4bf,'s');k.path([[-.07,.33,0],[-.02,.52,-.09],[.02,.52,-.09],[.07,.33,0]],.006,17,0xe4dbc9,4)})}
 // 小物の回転掛け二基。環ごとに短い鎖と飾りを下げる。
 for(const [x,z,blue] of [[5.32,-33.10,0],[5.35,-31.35,1]]){
  spinner(k,x,z,1.52)
  for(const [j,y] of [1.42,1.16,.92,.66,.42].entries()){
   k.grid(20,1,(u,v)=>{const a=u*6.283,t=v*.012;return [x+Math.cos(a)*.17,y+t,z+Math.sin(a)*.17]},9,0xb9b9bc,{wrap:true});for(let i=0;i<3;i++){const a=i*2.094;k.tube([x,y,z],[x+Math.cos(a)*.17,y,z+Math.sin(a)*.17],.004,9,0xb9b9bc,4)}
   for(let i=0;i<13;i++){const a=i/13*6.283+j*.2,u=x+Math.cos(a)*.17,w=z+Math.sin(a)*.17,l=.09+.05*((i*3+j)%3);k.tube([u,y,w],[u,y-l,w],.0025,9,0xbcbcc0,3);k.ball(u,y-l-.014,w,.014,.018,.014,9,(blue||(i+j)%3)?[0x173a9a,0x2a64b8,0x1a2c74][i%3]:[0xb52a30,0xd8b14a,0xe6e2dc][i%3],8,5)}
  }
 }
 // 柱側の低い棚二台。
 for(const [z,c] of [[-30.42,0],[-29.32,1]])k.at(5.52,0,z,-Math.PI/2,()=>{rack(k,.98,.42,.90,[.14,.52,.90]);for(let l=0;l<3;l++)for(let j=0;j<(l===2?3:5);j++)k.box(-.42+.02*(j%2),.40-.015*(j%3),[.14,.52,.90][l]+j*.032,[.14,.52,.90][l]+.028+j*.032,-.17,.17,17,(c?[0x8d3b34,0xa8574a,0x6b3d3a]:[0xe2d7c4,0xc7a990,0x55606b])[(j+l)%3])})
 // 中央。皿敷き・タイルと鉢の棚。足元に藍と赤の敷物。
 k.at(3.60,0,-31.15,Math.PI/2,()=>{rack(k,1.15,.45,.94,[.16,.55,.94]);for(let i=0;i<4;i++)for(let j=0;j<5;j++)k.box(-.50+i*.27,-.27+i*.27,.94+j*.014,.952+j*.014,-.16,.06,15,(i+j)%2?0xf2eee4:0x2d5a96);for(let l=0;l<2;l++)for(let i=0;i<5;i++)for(let j=0;j<4;j++)k.lathe([[0,.006],[.08,.006],[.094,.010],[.09,0]],15,[0x4f86bd,0xf1ece2,0x5d4b8c][(i+l)%3],16,-.45+i*.225,.16+l*.39+j*.012,.02)})
 k.at(3.60,0,-29.93,Math.PI/2,()=>{rack(k,1.15,.45,.94,[.16,.55,.94]);const c=[0x3d8a4a,0xd9b62e,0xb8322c,0x2d6fae,0xd8742c,0x2b2f45];for(let l=0;l<3;l++)for(let i=0;i<5;i++)for(let j=0;j<2;j++){const s=j&&l<2?.8:1;for(let h=0;h<(l===2?3:2);h++)bowl(k,-.45+i*.225,[.16,.55,.94][l]+h*.022,-.11+j*.21,s,c[(i+j*2+h+l)%6])}})
 // 橙の壁に寄せた絨毯の棚。
 for(const z of [-29.95,-28.65])k.at(2.2,0,z,Math.PI/2,()=>{rack(k,1.18,.50,1.0,[.14,.56,1.0]);for(let l=0;l<2;l++)for(let j=0;j<3;j++)k.tube([-.48,.21+l*.42+.09*(j%2),-.14+j*.14],[.48,.21+l*.42+.09*(j%2),-.14+j*.14],.062,17,[0x24386a,0x6a2433,0xb9a98a,0x3a2c36][(j+l*2+(z<-29))%4],12,.062,true);for(let j=0;j<4;j++)k.box(-.57+.01*j,.57-.012*j,1.0+j*.016,1.014+j*.016,-.23,.27+.006*j,17,[0xb29a78,0x4a6d82,0xc7b49a,0x6e3038][j]);for(const s of [0,1])for(let i=0;i<26;i++)k.box(-.545+s*.56+i*.0205,-.535+s*.56+i*.0205,.925,.965,.305,.309,17,0xe9dfc8,'tbns')})
}
function airline(k){
 // 白い受付台、模型機、座席の外殻。来場者は台の外から見る。
 k.box(1.95,3.75,0,1.08,-27.02,-26.62,0,0xdeddd6);k.box(1.94,3.79,1.08,1.115,-27.06,-26.58,0,0xe9e8e1);k.box(3.45,3.75,0,1.08,-26.62,-25.3,0,0xdeddd6);k.box(3.42,3.79,1.08,1.115,-26.62,-25.28,0,0xe9e8e1)
 k.at(2.78,.80,-27.02,Math.PI,()=>{k.ring(0,0,0,.026,.15,.15,9,0xb06f4c,36);k.ring(0,0,.026,.026,.15,.132,9,0xb06f4c,36);k.ring(0,0,.010,.010,0,.132,0,0x3b3a3e,36)})
 plane(k,2.72,1.115,-26.83,.42,.5);plane(k,2.2,1.115,-26.8,.22,-.3);plane(k,3.32,1.115,-26.8,.24,.2);bowl(k,2.55,1.115,-26.90,1.9,0xe4dfc6)
 for(const z of [-26.05,-24.85])for(const x of [2.42])k.at(x,0,z,Math.PI/2,()=>{
  // 背の高い殻の内側に灰色の座面、頭当て、肘掛けの台。
  const outer=[[-.52,-.42],[-.52,.30],[-.44,.40],[.44,.40],[.52,.30],[.52,-.42]]
  k.grid(5,1,(u,v,i,j)=>[outer[i][0],j?1.12:0,outer[i][1]],0,0xcfcac0);k.grid(5,1,(u,v,i,j)=>[outer[i][0]*.90,j?1.12:.05,outer[i][1]*.88-.01],17,0xb8b1a6);k.grid(5,1,(u,v,i,j)=>[outer[i][0]*(j?1:.90),1.12,j?outer[i][1]:outer[i][1]*.88-.01],0,0xe6e2d8)
  k.box(-.30,.30,.34,.47,-.36,.18,17,0x6d727a);k.box(-.28,.28,.45,.98,.14,.27,17,0x767b83);k.box(-.20,.20,.86,1.04,.10,.17,17,0x8b9096);for(const s of [-1,1])k.box(s*.40-.08,s*.40+.08,.05,.62,-.36,.22,0,0xc9c3b7);k.box(-.30,.30,.04,.34,-.30,.18,0,0x8f8a82)
 })
 k.box(2.3,3.8,1.25,2.10,-23.36,-23.33,9,0x101114)
}
function plane(k,x,y,z,s,a){
 const w=0xe6e6e8,red=0xb51f2a
 k.at(x,y,z,a,()=>{
  k.box(-.12*s/.4,.12*s/.4,0,.018,-.07*s/.4,.07*s/.4,9,0x3d1c1c);k.tube([0,.018,0],[0,.24*s/.4,0],.008,9,0xa8a8aa,6)
  const h=.27*s/.4,p=(u,v,q)=>[u*s,h+v*s+u*s*.16,q*s]
  k.grid(12,10,(u,v)=>{const b=u*6.283,t=v*2-1,r=.058*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),t<0?2.2:5)),.5);return p(t*.62,Math.cos(b)*r+(t<-.4?(-t-.4)*.05:0),Math.sin(b)*r)},9,(u,v,q)=>Math.abs(u-.25)<.05||Math.abs(u-.75)<.05?red:w,{wrap:true})
  for(const b of [-1,1]){k.poly([p(.16,-.02,b*.04),p(-.08,-.02,b*.04),p(-.26,.02,b*.60),p(-.18,.02,b*.60)],9,w);k.poly([p(-.46,.03,b*.02),p(-.58,.03,b*.02),p(-.66,.05,b*.22),p(-.60,.05,b*.22)],9,w);k.tube(p(.14,-.055,b*.20),p(-.04,-.055,b*.20),.028*s,9,w,10,.022*s,true)}
  k.poly([p(-.42,.05,0),p(-.60,.05,0),p(-.70,.24,0),p(-.62,.24,0)],9,red)
 })
}
export function shopPrints(k,ink){
 const wall=(z,y,w,h,r,x=east-.33)=>k.at(x,y,z,-Math.PI/2,()=>k.card(0,0,0,w,h,r,0xffffff))
 // 7月7日15枚目の順で、柱の気球布、柱間の大判布・肩掛け・敷物。
 curve(k,-31.7,.50,2.02,areas.balloon)
 wall(-31.10,.62,.34,.96,areas.bag);wall(-30.35,.60,.58,.50,areas.shawl,east-.14);wall(-28.70,.98,1.22,.60,areas.suzani,east-.16);wall(-28.70,.30,1.22,.70,areas.paisley,east-.145)
 for(let r=0;r<2;r++)for(let i=0;i<6;i++)k.at(east-.17,1.14+.36*r,-34.70,-Math.PI/2,()=>k.at(-.51+i*.204,0,0,.10*((i%3)-1),()=>k.card(0,.0,.047,.168,.208,areas.bag,0xffffff)))
 for(const [y,n,r] of [[1.40,9,.17],[.72,8,.16]])for(let i=0;i<n;i++){const a=i/n*6.283;k.at(5.35+Math.sin(a)*r,y-.52+(y<1?.10:0),-34.25+Math.cos(a)*r,a,()=>k.card(0,.002,.020,.236,.326,i%3?areas.bag:areas.lace,0xffffff))}
 for(const [i,z] of [-30.95,-30.45,-29.0,-28.52].entries())k.at(6.04,2.04-(i%2)*.38,z,-Math.PI/2,()=>k.card(0,.002,.02,.19,.19,i%2?areas.tileB:areas.tileA,0xffffff,.14))
 // 皿の絵付けは皿面の少し手前に円形で重ねる。
 for(const [i,[z,y,r]] of [[-31.18,2.04,.12],[-30.22,2.04,.10],[-30.56,1.66,.10],[-29.16,2.04,.13],[-28.80,2.04,.12],[-28.25,2.04,.13],[-29.05,1.66,.11]].entries())disc(k,6.08,y+r,z,r*.90,i%3===1?areas.plateB:areas.plateA)
 // 中央の棚のタイルと絨毯、壁の額。
 k.at(3.60,0,-31.15,Math.PI/2,()=>{for(let i=0;i<4;i++)k.card(-.385+i*.27,.96,.13,.21,.21,i%2?areas.tileB:areas.tileA,0xffffff,.5);for(let i=0;i<3;i++)k.card(-.36+i*.36,.57,.12,.24,.24,i%2?areas.tileA:areas.tileB,0xffffff,.45)})
 k.print([[3.98,.006,-29.3],[3.98,.006,-31.8],[4.70,.006,-31.8],[4.70,.006,-29.3]],areas.kilim,[.78,.80,.95])
 for(const [i,z] of [-29.95,-28.65].entries())k.at(2.2,0,z,Math.PI/2,()=>{for(const s of [0,1]){const r=i+s===1?areas.lace:areas.carpet,[u0,v0,u1,v1]=r,c=v0+(v1-v0)*.17,a=-.55+s*.56,b=a+.52,y=1.066+.002*s;k.print([[a,y-.012,.30],[b,y-.012,.30],[b,y,-.22],[a,y,-.22]],[u0,c,u1,v1],0xffffff);k.print([[a,.965,.307],[b,.965,.307],[b,y-.012,.30],[a,y-.012,.30]],[u0,v0,u1,c],0xffffff)}})
 k.at(west+.02,1.45,-28.2,Math.PI/2,()=>k.card(0,0,.03,.34,.62,areas.lace,0xffffff));k.at(2.16,1.06,-29.6,Math.PI/2,()=>k.card(0,.12,0,.24,.38,areas.sheet,[.96,.92,.74]))
 k.at(5.82,.92,-25.70,-Math.PI/2,()=>k.card(0,0,0,.62,.62,areas.horse,0xffffff))
 // レジ脇の掲示、二本の小旗、価格札。
 k.at(2.16,1.42,-35.24,0,()=>k.card(0,0,0,.32,.36,areas.sheet,0xffffff));k.at(3.16,1.28,-35.14,.35,()=>{k.card(-.075,0,0,.17,.115,areas.flagTR,0xffffff);k.card(.115,-.01,.01,.17,.115,areas.flagEX,0xffffff)});k.at(3.72,1.32,-35.2,.15,()=>k.card(0,0,0,.24,.21,areas.discount,0xffffff))
 for(const [x,z] of [[2.42,-34.67],[2.95,-34.70]])k.at(x,1.07,z,0,()=>k.card(0,0,0,.085,.05,areas.price,0xffffff,.5))
 for(const y of [.44,.77,1.12])k.at(5.87,y,-32.70,-Math.PI/2,()=>k.card(.12,0,0,.075,.045,areas.price,0xffffff,.3))
 // 案内は点灯、立入禁止札は鎖された戸の胸高。
 k.at(east-.102,2.25,-24.5,-Math.PI/2,()=>k.card(0,0,0,.46,.20,areas.exit,[2.15,2.15,2.15]));k.at(5.3,1.02,-23.335,Math.PI,()=>k.card(0,0,0,.34,.105,areas.staff,0xffffff))
 // 受付台の社名と鳥の抜き形。文字の縦横比は写真9枚目。
 ink.at(2.78,.80,-27.05,Math.PI,()=>ink.card(0,-.115,.004,.23,.23,areas.bird,0xb06f4c));ink.at(2.62,.12,-27.024,Math.PI,()=>ink.card(0,0,0,1.18,.44,areas.thy,0x19191c))
}
function curve(k,z,y0,y1,[u0,v0,u1,v1]){
 const n=10;for(let i=0;i<n;i++){const p=t=>{const a=Math.PI*(1.225-.45*t);return [east+Math.cos(a)*.452,z+Math.sin(a)*.372]},[a,b]=p(i/n),[c,d]=p((i+1)/n),s=u0+(u1-u0)*i/n,e=u0+(u1-u0)*(i+1)/n;k.print([[a,y0,b],[c,y0,d],[c,y1,d],[a,y1,b]],[s,v0,e,v1],0xffffff)}
}
function disc(k,x,y,z,r,[u0,v0,u1,v1]){
 k.at(x,y,z,-Math.PI/2,()=>{const n=20,c=k.put([0,0,.03],[0,0,1],[1,1,1],(u0+u1)/2,(v0+v1)/2),q=[];for(let i=0;i<=n;i++){const a=i/n*6.283,s=Math.cos(a),t=Math.sin(a);q.push(k.put([s*r,t*r,.03],[0,0,1],[1,1,1],(u0+u1)/2+(u1-u0)*.5*s,(v0+v1)/2+(v1-v0)*.5*t))}for(let i=0;i<n;i++)k.j.push(c,q[i],q[i+1])})
}
