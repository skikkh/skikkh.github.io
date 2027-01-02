// ベルギー館〔Belgium〕の北の前庭。白い小石の庭、入口の坂と手すり、白い案内の塔、足元の壁の扉の金物。
// 根拠は協会の360度実写81、82（立ち位置は壁の目地5本、柱2本、外皮の角で解いた。残差0.1度以内）と、大阪市の2025年の空中写真（庭の東の端）。
// 実物の床は館の前で広場より約0.45m高いが、館内の床が0.16mで作られているため、坂の上は館内の高さに合わせた。砕石の盛り上がりは壁の際だけ実物に合わせる。
import {registerPart} from './ext-c-one.js'
// 汚れの無い塗装と金物。雨だれと苔の式の結果を捨てる。
registerPart('素地',`base=tint*col*(.97+.05*sampleGrit.r);gloss=.05;`)
registerPart('小石',`
      base=tint*col;
      // 約4cmの白い丸石。一粒ずつ丸みと濃淡をつけ、離れたら平均の明るさへ移す。
      vec2 pebAt=P.xz/.037;float pebWide=max(fwidth(pebAt.x),fwidth(pebAt.y)),pebNear=1.-smoothstep(.22,.75,pebWide);
      if(abs(n.y)<.4)base*=.72;else if(pebNear>0.){
        vec2 pebId=floor(pebAt),pebIn=fract(pebAt),pebKeep=vec2(0.);float pebD=9.,pebE=9.;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 o=vec2(float(i),float(j)),k=pebId+o,h=fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3))))*43758.5453);
          vec2 r=o+.12+.76*h-pebIn;float a=h.x*6.283,c=cos(a),s=sin(a);r=vec2(c*r.x+s*r.y,(c*r.y-s*r.x)*1.35);float d=dot(r,r);
          if(d<pebD){pebE=pebD;pebD=d;pebKeep=h;}else pebE=min(pebE,d);
        }
        float pebGap=smoothstep(.02,.22,sqrt(pebE)-sqrt(pebD));
        base*=mix(.93,(.46+.54*pebGap)*(1.10-.34*pebD)*(.90+.20*pebKeep.y),pebNear);
      }else base*=.93;
      base*=.965+.07*texture2D(grain,P.xz*.19).r;gloss=.03;`)
const mix=(a,b,t)=>a+(b-a)*t
// 折れ線を、長さに沿って n 等分した点へ直す。
const even=(q,n)=>{
 const d=[0];for(let i=1;i<q.length;i++)d.push(d[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]))
 return Array.from({length:n+1},(_,k)=>{const s=d[d.length-1]*k/n;let i=1;while(i<q.length-1&&d[i]<s)i++;const t=(s-d[i-1])/(d[i]-d[i-1]);return [mix(q[i-1][0],q[i][0],t),mix(q[i-1][1],q[i][1],t)]})
}
// 庭の外の縁（西の角から北、東の角、東の館との間へ）と、内の縁（通路の奥から足元の壁に沿って東へ、角を回って南へ）。
export const outer=[[-258.02,-120.75],[-257.6,-121.05],[-254.5,-120.95],[-250,-120.4],[-245,-120],[-242,-119.55],[-240,-119.25],[-237,-118.98],[-235.5,-118.85],[-235.75,-117],[-236.5,-114.4],[-237.4,-111.8],[-238.1,-109.4]]
export const inner=[[-259.12,-117.2],[-256.8,-117.15],[-254.9,-117.1],[-254.1,-117.2],[-253.2,-117.55],[-252.6,-117.62],[-247,-116.98],[-241.6,-116.3],[-240.7,-115.6],[-240.55,-114.6],[-241.3,-112],[-242.1,-109.4]]
export function belgiumFront(kit,{dark,stone,gravel,white}){
 const N=52,R=7,a=even(outer,N),b=even(inner,N),P=[],F=[]
 for(let i=0;i<=N;i++){
  // 壁の際の盛り上がり。通路の側と南の奥では低くする。
  const [x,z]=b[i],west=Math.min(1,Math.max(0,(-252.3-x)/3)),south=Math.min(1,Math.max(0,(z+115)/4)),top=mix(mix(.45,.16,west),.2,south)
  for(let j=0;j<=R;j++){const t=j/R,s=t*t*(3-2*t);P.push([mix(a[i][0],x,t),mix(.03,top,s),mix(a[i][1],z,t)])}
 }
 for(let i=0;i<N;i++)for(let j=0;j<R;j++){const p=i*(R+1)+j,q=p+R+1;F.push(p,p+1,q,q,p+1,q+1)}
 const o=P.length;a.forEach(([x,z],i)=>{P.push([x,.03,z],[x,-.03,z]);if(i)F.push(o+i*2-2,o+i*2,o+i*2-1,o+i*2,o+i*2+1,o+i*2-1)})
 kit.surface(P,F,gravel,'小石')
 // 坂。広場の高さから館内の床の高さへ。
 const Q=[[-260,.03,-121],[-258.02,.03,-120.95],[-259.12,.155,-117.2],[-261.15,.155,-117.4]],G=[[0,2,1],[0,3,2]].flat()
 kit.surface(Q,G,dark,'石')
 kit.slab([[-261.15,-117.4],[-259.12,-117.2],[-256.8,-117.05],[-254.45,-116.5],[-256,-111.1],[-261.5,-109.8],[-264.4,-110.9],[-265.2,-113.6],[-262.5,-113.65]],-.03,.155,dark,'石')
 // 誘導の板。坂の前の広場側、坂の始まり、坂の中央の細い列。4本の筋を立てる。
 const guide=(p,q,w,y0,y1)=>{
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-u[1],u[0]],face=(d,e,y)=>{
   const c=[[p,d-e],[q,d-e],[q,d+e],[p,d+e]].map(([r,k],i)=>[r[0]+n[0]*k,(i%3?y1:y0)+y,r[1]+n[1]*k]);kit.surface(c,[0,2,1,0,3,2],stone,'石')}
  face(0,w/2,.004);for(let i=0;i<4;i++)face((i-1.5)*w/4.3,.012,.009)
 }
 guide([-256.7,-121.27],[-259.3,-121.45],.3,.012,.012)
 guide([-258.55,-120.12],[-259.55,-120.42],.3,.055,.05)
 guide([-259.08,-120.3],[-260.1,-117.35],.3,.053,.157);guide([-260.1,-117.35],[-262.1,-110.6],.3,.157,.157)
 // 手すり。白い平鋼の柱4本と、坂に沿う上の平鋼。
 const foot=[-258.08,-119.95],head=[-259.05,-116.75],at=t=>[mix(foot[0],head[0],t),mix(foot[1],head[1],t)],turn=Math.atan2(head[1]-foot[1],head[0]-foot[0])
 for(let i=0;i<4;i++){const t=.03+.94*i/3,[x,z]=at(t),y=mix(.06,.17,t);kit.box(x,y+.47,z,.055,.96,.016,turn,white,'素地')}
 {const [x,z]=foot,[u,v]=head,w=.024,nx=-Math.sin(turn)*w,nz=Math.cos(turn)*w,A=[];for(const [p,q,y]of[[x,z,1.0],[u,v,1.11]])for(const e of[-1,1])for(const h of[0,.014])A.push([p+nx*e,y+h,q+nz*e])
  kit.surface(A,[1,5,3,3,5,7,0,2,4,2,6,4,0,4,1,1,4,5,2,3,6,3,7,6,0,1,2,1,3,2,4,6,5,5,6,7],white,'素地')}
 // 案内の塔。白い板に黒い地図の段。字と地図は文字の担当。
 const c=[-257.22,-120.08],r=-.12+Math.PI
 kit.box(c[0],1.27,c[1],.68,2.5,.13,r,white,'素地')
 kit.box(c[0],1.01,c[1],.686,.58,.136,r,0x191b1d,'素地');kit.box(c[0],1.02,c[1],.69,.012,.14,r,white,'素地')
 // 足元の壁の扉（幅1.0m、下端0.47m）。目地は外皮の塗りで描き、沓摺り、丁番、取っ手を立体にする。
 const wall=s=>[-241.8-.9937*s+.112*.012,-116.4-.112*s-.9937*.012],y=Math.atan2(-.112,-.9937)
 {const [x,z]=wall(5.45);kit.box(x,.455,z,1.04,.03,.09,y,0x8b8f91,'素地')}
 for(const h of[.66,1.42,1.86]){const [x,z]=wall(4.965);kit.box(x,h,z,.028,.18,.028,y,0xb6b9ba,'素地')}
 {const [x,z]=wall(5.845);kit.box(x,1.28,z,.075,.19,.014,y,0xa9adaf,'素地');kit.box(x+.112*.03,1.25,z-.9937*.03,.05,.05,.05,y,0x55595b,'素地')}
 // 東の館との間を閉じる黒い板（実写81。高さ約2m、進入禁止の表示は文字の担当）。
 kit.strip([-236.9,-112.05],[-241.05,-112.45],.02,2.0,.05,0x23272a,'素地');for(let i=1;i<4;i++)kit.box(-236.9-i*1.04,1.0,-112.05-i*.1-.03,.012,1.94,.012,0,0x15181a,'素地')
 // 壁を照らす小さな灯り。約1.5m間隔。
 for(const [x,z]of[[-242,-117.75],[-243.8,-117.95],[-245.4,-118.1],[-247.5,-118.3],[-248.8,-118.4],[-253.1,-118.75]]){kit.pipe([x,.12,z],[x,.40,z],.018,0x2b2f30,'普通',6);kit.pipe([x,.36,z-.02],[x,.41,z+.02],.085,0x2b2f30,'普通',12)}
}
