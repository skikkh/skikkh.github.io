// コモンズE（66-1）の外壁に付く物。協会の360度実写 861、862 と、元の壁の画像で読めた窓と配管の位置。壁の鋼板は ext-f-walls.js が描く。
import {workbench} from './facility-kit.js'
import {onWall} from './ext-f-wall-kit.js'
const W=[-.9908,-.1352,127.70],E=[.9908,.1352,-111.28],Elow=[.9908,.1353,-111.45],N=[.1352,-.9908,-2.76]
export function commonsEWalls(scene,light,ground){
 const kit=workbench(scene,light,'コモンズEの外壁の窓と配管',-120,12,60,ground)
 const dark=0x3a3b40,line=0x2c2d31,alu=0xc4c7ca
 // 引き違いの白いアルミ窓。左は開いた網戸の側で暗く、右は曇り硝子。
 const slide=(box,a,b)=>{const y0=1.47,y1=2.75,m=(a+b)/2
  box(a,b,y0,y1,-.05,.02,0x23252a);box(a,b,y1-.05,y1,-.05,.075,alu);box(a-.03,b+.03,y0-.02,y0+.05,-.05,.10,alu);box(a,a+.05,y0,y1,-.05,.075,alu);box(b-.05,b,y0,y1,-.05,.075,alu)
  box(a+.05,m-.02,y0+.05,y1-.05,.02,.035,0x9fa8a6);box(m-.03,m+.03,y0+.05,y1-.05,.02,.06,alu);for(const u of[a+.07,m-.05])box(u-.02,u+.02,y0+.05,y1-.05,.02,.05,alu)}
 for(const [k,F,pipes,racks,panes,vents,slides]of[
  ['W',W,[-6.6,-17.55,-26.6,-37.3],[-8.05,-18.87,-28.06,-38.9],[[-11.83,-8.47],[-22.8,-19.33],[-31.8,-28.4]],[[-13.5,-11.83],[-24.4,-22.8],[-33.4,-31.8]],[[11.8,13.44],[8.17,9.8],[4.53,6.17]]],
  ['E',E,[36.8,25.9,16.85,5.9],[35.35,24.75,15.4,4.5],[[31.66,35.17],[20.6,24.7],[11.75,15.85]],[[29.94,31.66],[19.0,20.6],[10.0,11.75]],[[-7.97,-6.34],[-11.6,-9.97],[-15.2,-13.6]]]]){
  const {spot,box,floor,pipe}=onWall(kit,ground,F)
  for(const s of pipes){const u=s;for(const v of[u-.09,u+.09])pipe(v,floor(u)+.15,7.55,.05,0x36373c,.10);box(u-.22,u+.22,7.4,7.68,-.02,.24,0x35363b)}
  // 縦の配線の棚。2本の縦材と約30cmごとの横桟、中に束ねた管。
  for(const r of racks){const u=r,y=floor(u)+.1;for(const v of[u-.2,u+.2])box(v-.018,v+.018,y,5.45,.03,.10,0x4d4f55);for(let h=y+.25;h<5.4;h+=.3)box(u-.2,u+.2,h,h+.035,.03,.06,0x4d4f55);for(const v of[u-.09,u,u+.08]){const [x,z]=spot(v,.085);kit.pipe([x,y,z],[x,5.75,z],.022,line,'普通',8)}}
  for(const q of panes){const [a,b]=q,n=4,w=(b-a)/n;for(let i=0;i<n;i++){const p=a+w*i+.03,r=a+w*(i+1)-.03;box(p,r,5.27,6.36,-.05,.03,0x25262a);box(p+.05,r-.05,5.32,6.31,.02,.036,0x4a4e55);box(p,r,5.23,5.27,-.05,.07,dark)}}
  for(const q of vents){const [a,b]=q;box(a,b,5.18,6.40,-.05,.02,0x141518);for(const e of[[a,a+.05],[b-.05,b],[(a+b)/2-.025,(a+b)/2+.025]])box(...e,5.18,6.40,-.05,.075,dark);for(const y of[5.18,6.35])box(a,b,y,y+.05,-.05,.075,dark);for(let y=5.26;y<6.33;y+=.075)box(a+.05,b-.05,y,y+.028,.0,.06,0x43454b)}
  for(const q of slides){const [a,b]=q,G=k==='W'?null:onWall(kit,ground,Elow).box;slide(G??box,a,b)}
  // 屋根の縁の帯と、壁の下の水切り。
  for(const [a,b,y]of k==='W'?[[-40.7,-2.8,7.71],[.0,19,4.34]]:[[2.8,40.7,7.71],[-19,-.8,4.34]]){box(a,b,y-.03,y+.05,-.03,.10,0x35363b);for(let s=a;s<b;s+=3.03){const e=Math.min(b,s+3.03);box(s,e-.006,floor((s+e)/2)-.05,floor((s+e)/2)+.12,-.05,.03,0x2e2f33)}}
 }
 {const {box,floor}=onWall(kit,ground,N)
  for(const [a,b]of[[-116.85,-115.15],[-124,-122.3]]){const y0=.42,y1=2.6,m=(a+b)/2,y=floor(m)
   // 上半分が硝子の白いアルミの両開き戸、2段の踏み台、庇。
   box(a,b,y0,y1,-.05,.02,0x2a2d31);for(const e of[[a,a+.05],[b-.05,b],[m-.045,m+.045]])box(...e,y0,y1,-.05,.075,alu);for(const h of[y0,1.42,y1-.06])box(a,b,h,h+.07,-.05,.075,alu)
   for(const e of[[a+.05,m-.045],[m+.045,b-.05]]){box(...e,y0+.07,1.42,.0,.05,0xb4b7ba);box(...e,1.49,y1-.06,.0,.03,0x59656a)}
   box(m+.07,m+.10,1.15,1.32,.07,.12,0x85878b)
   box(a-.1,b+.1,y-.02,.39,.02,.95,0x77797c);box(a-.1,b+.1,y-.02,.19,.95,1.27,0x77797c)
   box(a-.08,b+.08,4.12,4.36,-.05,.95,0x4a5059);box(a-.08,b+.08,4.10,4.12,-.05,.95,0x2d2f34)
  }}
 kit.end()
}
