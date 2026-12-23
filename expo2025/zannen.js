import * as T from './lib/three.module.min.js'
import {rockDetails,rockMask} from './granite-wash.js'
import {bankHeight,clearShell,lamps,rockGarden,rockLane,stoneBlock} from './zannen-rock.js'
import {heading} from './garden-title.js'
import {workbench} from './facility-kit.js'
// S72 トイレ2。建屋の外壁は会場の既存形状、残念石・築山・屋根は zannen-rock.js。
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ2・残念石の庭',-228,80,11,ground)
  const {box,pipe,collide}=kit
  const at=(x,z,c,s,u,v)=>[x+c*u-s*v,z+s*u+c*v]
  // 二つの案内板の中心と向きは反射点による。背面は表示未確認。
  function board(x,z,theta,display){
    const c=Math.cos(theta),s=Math.sin(theta),total=1.35
    const pt=(u,v)=>at(x,z,c,s,u,v)
    const draw=(u,v,y,w,h,d,a,col)=>{
      const [X,Z]=pt(u,v)
      box(X,y,Z,w,h,d,theta+a,col)
    }
    const y0=Math.min(0,ground(x,z))
    draw(0,0,(total+y0)*.5,.315,total-y0,.064,0,0x797675)
    collide(pt(-.157,0),pt(.157,0),.064)
    if(!display)return
    draw(0,.033,1.05,.306,.578,.002,0,0x8b8988)
    const scale=.268/1616
    for(const [row,letters] of heading.entries())for(const contours of letters){
      const loops=contours.map(points=>{
        const loop=[]
        for(let j=0;j<points.length;j+=2)loop.push(new T.Vector2(points[j]*scale-.143,1.339-row*.024-points[j+1]*scale))
        return loop
      })
      const faces=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)).flat()
      const vertices=loops.flat().map(({x,y})=>{const [a,b]=pt(x,.0352);return [a,y,b]})
      kit.surface(vertices,faces,0xe1e1df)
    }
    // 現地の円形配置図。印刷の線を面と短い区画線に分解。
    function dot(u,y,r,col){
      const [a,b]=pt(u,.0344),[j,k]=pt(u,.0356)
      pipe([a,y,b],[j,y,k],r,col,'普通',48)
    }
    dot(0,1.046,.133,0xb9c4c5)
    function plan(x,y,d,e,w,h,color,a=0){
      const X=x+d*Math.cos(a)-e*Math.sin(a),Y=y+d*Math.sin(a)+e*Math.cos(a)
      const p=(i,j)=>{
        const [u,v]=pt(X+i*Math.cos(a)-j*Math.sin(a),.0368+(color===0x817977?0:.0006))
        return [u,Y+i*Math.sin(a)+j*Math.cos(a),v]
      }
      kit.surface([p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2)],[0,1,2,0,2,3],color)
    }
    for(const [u,y,w,h,a,n]of [[-.052,1.069,.068,.107,-.692,4],[.066,1.052,.05,.089,.054,2]]){
      plan(u,y,0,0,w,h,0x817977,a)
      for(let j=1;j<n;j++)plan(u,y,0,(j/n-.5)*h,w,.002,0xbfbabb,a)
      if(n===4)plan(u,y,0,0,.004,h,0xbfbabb,a)
    }
  }
  // 会期前後の実写から解いた位置。
  board(-228.35,74.51,Math.PI+.217,true)
  board(-231.45,86.34,.548,false)
  // 小径灯。[x,z,頂の高さ]。実写で位置を確かめた11本。上4割が乳白、下は灰褐の金属。
  for(const [x,z,top]of lamps){
    pipe([x,Math.min(0,ground(x,z)),z],[x,top-.205,z],.047,0x8a8278,'鋼板',20)
    pipe([x,top-.205,z],[x,top-.196,z],.041,0x2f2d2b,'鋼板',20)
    pipe([x,top-.196,z],[x,top,z],.048,0xe9e6de,'小径灯',24)
    collide([x-.016,z],[x+.016,z],.093)
  }
  // 壁の丸い換気口。前の円板・上半分の筒・下側の暗い開口と桟・壁の輪からなる。中心は写真2枚の視線の交点、壁からの出は17cm。
  for(const [x,y,z,nx,nz]of [[-224.000,1.104,81.672,.795,-.607],[-224.000,.831,81.672,.795,-.607],[-233.914,2.170,82.108,-.261,.9654],[-227.919,2.310,86.347,-.795,.607]]){
    const pt=(a,r,d)=>{const u=Math.cos(a)*r;return [x+nx*d+nz*u,y+Math.sin(a)*r,z+nz*d-nx*u]},mid=d=>pt(0,0,d)
    pipe(mid(-.03),mid(.020),.117,0x8f959a,'鋼板',32);pipe(mid(.018),mid(.150),.086,0x17191c,'普通',24)
    pipe(mid(.156),mid(.170),.119,0xb4babf,'鋼板',36)
    const n=18,loop=[];for(const d of [.018,.158])for(let i=0;i<=n;i++)loop.push(pt(-.21+i/n*(Math.PI+.42),.108,d))
    const faces=[];for(let i=0;i<n;i++){const a=i,b=i+1,c=a+n+1,e=b+n+1;faces.push(a,b,c,b,e,c,a,c,b,b,c,e)}
    kit.surface(loop,faces,0xa4abb1,'鋼板')
    for(const a of [-.75,-Math.PI/2,-2.39])pipe(pt(a,.100,.018),pt(a,.100,.158),.0045,0x8f959a,'鋼板',8)
  }
  // 庭側の引き戸。戸面は既存のくぼみを利用。外から見える把手と金物だけを足す。
  const front=(v,offset)=>at(-232.295,79.76,.9654,.261,-1.275-offset,v)
  const garden=(u,offset)=>at(-226.365,83.47,.795,-.607,u,1.772+offset)
  const point=([x,z],y)=>[x,y,z]
  function mount(f,u,h,len,r){
    pipe(point(f(u,0),h),point(f(u,len),h),r,0xb4b2ad,'鋼板',8)
  }
  for(const v of [-.16,.58]){
    for(const h of [.91,1.46])mount(front,v,h,.056,.012)
    pipe(point(front(v,.055),.886),point(front(v,.055),1.484),.015,0xc7c0b5,'鋼板',8)
    mount(front,v,.813,.016,.027)
  }
  for(const v of [-1.253,1.672])
    kit.strip(front(v-.042,.187),front(v+.042,.187),1.995,2.124,.064,0xaaa8a1,'鋼板')
  for(const u of [-.939,.052,1.042,2.032]){
    kit.strip(garden(u-.022,.018),garden(u+.022,.018),.928,1.177,.038,0x73716e,'鋼板')
    mount(garden,u,.856,.022,.026)
  }
  // 砕石の上の投光器2台と点検口3枚。夜景IMG_7706の画素から築山の面へ下ろした位置。
  const disc=(x,z,r,h,side,face,inner)=>{
    const y=(bankHeight(x,z)??0);pipe([x,y-.03,z],[x,y+h,z],r,side,'普通',28);pipe([x,y+h,z],[x,y+h+.003,z],r*inner,face,'普通',28)
  }
  disc(-222.51,80.56,.086,.060,0xb9b5ab,0xd8d4c8,.90);disc(-222.17,80.24,.086,.060,0xb9b5ab,0xd8d4c8,.90)
  disc(-222.862,82.557,.140,.036,0x5c6266,0x83898d,.86);disc(-223.070,82.393,.120,.036,0x5c6266,0x83898d,.86);disc(-223.179,82.207,.080,.034,0x7d8285,0x9a9c9c,.86)
  // 園路の東の角の排水桝。竣工写真b01の四隅から求めた。
  {
    const cx=-225.85,cz=74.48,p=(u,v)=>[cx+.918*u+.397*v,cz+.397*u-.918*v],bar=(a,b,y,w,c,k='鋼板')=>kit.strip(p(...a),p(...b),.004,y,w,c,k)
    bar([-.30,0],[.30,0],.013,.70,0x26292c,'普通')
    for(const v of [-.352,.352])bar([-.315,v],[.315,v],.026,.030,0xc4c7c9)
    for(const u of [-.302,.302])bar([u,-.365],[u,.365],.026,.030,0xc4c7c9)
    for(let k=1;k<6;k++)bar([-.302+k*.1007,-.34],[-.302+k*.1007,.34],.024,.007,0xb7babc)
    for(let k=1;k<28;k++)bar([-.292,-.34+k*.0243],[.292,-.34+k*.0243],.021,.0075,0x8d9195)
  }
  pipe([-227.49,.004,73.66],[-227.49,.015,73.66],.112,0xd4d6d7,'普通',36)
  // 西の庭のマンホール。白いモルタルの輪の中に暗い蓋。竣工写真b02・b04と夜景IMG_7712の輪郭から、床が12cm高い条件で中心と半径を解いた。
  pipe([-234.83,.004,79.80],[-234.83,.0145,79.80],.44,0xc9c7c0,'普通',56);pipe([-234.83,.004,79.80],[-234.83,.0175,79.80],.33,0x55585c,'普通',56)
  for(const [a,l]of [[.4,.20],[2.0,.17],[3.7,.21],[5.1,.16]])pipe([-234.83+l*Math.cos(a),.0175,79.80+l*Math.sin(a)],[-234.83+l*Math.cos(a),.0185,79.80+l*Math.sin(a)],.021,0x2e3033,'普通',14)
  // 誘導線の端。黄色の線状板が園路の縁まで来て、そこから先は金属の点状鋲10×5個。
  for(let k=0;k<3;k++){
    const q0=[-228.215,73.715],e=[-.0235,-.3133],a=[q0[0]+e[0]*k,q0[1]+e[1]*k],b=[q0[0]+e[0]*(k+.985),q0[1]+e[1]*(k+.985)],n=[-.997,.075]
    kit.strip(a,b,.002,.0135,.30,0xc79a3e)
    for(const d of [-.1125,-.0375,.0375,.1125]){const q=t=>[a[0]+(b[0]-a[0])*t+n[0]*d,a[1]+(b[1]-a[1])*t+n[1]*d];kit.strip(q(.04),q(.96),.012,.0185,.020,0xd9ac4c)}
  }
  for(let i=0;i<10;i++)for(let j=0;j<5;j++){
    const x=-227.905-.0605*i,z=73.775+.0615*j;pipe([x,.010,z],[x,.0185,z],.0125,0xc9c6bf,'鋼板',10)
  }
  // 壁の上部の球形の器具。西棟の東面はb05とb03、東棟の南面はb03に写る。用途は確認できないため光らせない。
  for(const [x,y,z,nx,nz]of [[-231.416,2.247,81.987,.9654,.261],[-227.464,2.328,86.700,.607,.795]]){
    const o=[x+nx*.105,y,z+nz*.105],rings=[]
    for(let j=0;j<=10;j++){const e=(j/10-.5)*Math.PI,r=Math.max(.0004,.055*Math.cos(e));rings.push(Array.from({length:18},(_,k)=>[o[0]+r*Math.cos(k*Math.PI/9),o[1]+.055*Math.sin(e),o[2]+r*Math.sin(k*Math.PI/9)]))}
    const faces=[];for(let j=0;j<10;j++)for(let k=0;k<18;k++){const a=j*18+k,b=j*18+(k+1)%18;faces.push(a,a+18,b,b,a+18,b+18)}
    kit.surface(rings.flat(),faces,0x9a9da0);pipe([x-nx*.01,y,z-nz*.01],[o[0],y,o[2]],.018,0x6d7175,'鋼板',12)
  }
  // 戸と壁の白い絵記号。位置と大きさは竣工写真b02・b03・b04。小さい文字は読めないため、行の位置だけを細い帯で示す。
  function sign(o,nx,nz,draw,ink=0xe9ebec){
    const at=(u,v)=>[o[0]+nz*u,o[1]+v,o[2]-nx*u]
    const shape=loop=>{const f=T.ShapeUtils.triangulateShape(loop.map(q=>new T.Vector2(...q)),[]).flat();kit.surface(loop.map(q=>at(...q)),f,ink)}
    const round=(u,v,r,n=16)=>shape(Array.from({length:n},(_,i)=>[u+r*Math.cos(i*2*Math.PI/n),v+r*Math.sin(i*2*Math.PI/n)]))
    const bar=(a,b,w)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];shape([[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]]])}
    const arc=(u,v,r,w,a,b,n=20)=>{for(let i=0;i<n;i++){const t=a+(b-a)*i/n,q=a+(b-a)*(i+1.02)/n;bar([u+r*Math.cos(t),v+r*Math.sin(t)],[u+r*Math.cos(q),v+r*Math.sin(q)],w)}}
    // 立つ人。h は全高、skirt は裾の広い形
    const person=(u,v,h,skirt)=>{
      const s=h/.15;round(u,v+.066*s,.0115*s)
      if(skirt)shape([[-.010,.050],[-.033,-.012],[-.013,-.012],[-.013,-.075],[.013,-.075],[.013,-.012],[.033,-.012],[.010,.050]].map(([a,b])=>[u+a*s,v+b*s]))
      else shape([[-.022,.050],[-.022,-.008],[-.0135,-.008],[-.0135,-.075],[.0135,-.075],[.0135,-.008],[.022,-.008],[.022,.050]].map(([a,b])=>[u+a*s,v+b*s]))
    }
    const chair=(u,v,h)=>{const s=h/.15;round(u-.012*s,v+.064*s,.0105*s);bar([u-.012*s,v+.048*s],[u-.012*s,v-.004*s],.012*s);bar([u-.014*s,v+.024*s],[u+.018*s,v+.024*s],.007*s);bar([u-.014*s,v-.004*s],[u+.022*s,v-.004*s],.010*s);bar([u+.020*s,v-.002*s],[u+.036*s,v-.046*s],.010*s);bar([u+.032*s,v-.044*s],[u+.047*s,v-.038*s],.008*s);arc(u-.010*s,v-.030*s,.034*s,.0075*s,Math.PI*.62,Math.PI*1.93)}
    // 部分の記号を平行移動して描く
    const move=(u,v,f)=>f({bar:(a,b,w)=>bar([a[0]+u,a[1]+v],[b[0]+u,b[1]+v],w)})
    // 文字は線の組で描く。升目は幅1・小文字の高さ1、上へ伸びる字は1.45
    const strokes={T:'0,1.4 1,1.4;.5,1.4 .5,0',E:'0,0 0,1.4 .9,1.4;0,.72 .8,.72;0,0 .9,0',P:'0,0 0,1.4 .7,1.4 .95,1.2 .95,.9 .7,.68 0,.68',S:'.95,1.2 .7,1.4 .25,1.4 0,1.15 .15,.8 .8,.62 .95,.3 .7,0 .2,0 0,.22',
      a:'.1,.9 .5,1 .8,.85 .8,0;.8,.55 .3,.55 .05,.3 .25,0 .6,.05 .8,.25',k:'0,0 0,1.45;.75,1 0,.42;.25,.6 .8,0',r:'0,0 0,1;0,.65 .3,.95 .6,1',s:'.75,.85 .4,1 .08,.8 .2,.58 .62,.45 .75,.2 .4,0 .02,.15',
      t:'.3,1.35 .3,.2 .5,0 .75,.05;0,1 .7,1',n:'0,0 0,1;0,.7 .4,1 .75,.8 .75,0',d:'.8,0 .8,1.45;.8,.7 .4,1 .08,.75 .08,.25 .4,0 .8,.3'}
    const text=(word,u,v,unit,pitch,w)=>{let x=u;for(const l of word){if(l!==' ')for(const line of strokes[l].split(';')){const p=line.split(' ').map(q=>q.split(',').map(Number));for(let i=0;i+1<p.length;i++)bar([x+p[i][0]*unit*.8,v+p[i][1]*unit],[x+p[i+1][0]*unit*.8,v+p[i+1][1]*unit],w)}x+=pitch*(l===' '?.45:l==='T'||l==='k'?1.05:l==='r'||l==='t'?.86:1.06)}}
    draw({person,chair,bar,arc,move,text})
  }
  // 南の庭に面した個室4つは男女の並び、男性入口の脇は小便器の印、石の庭に面した個室は一人、西の二室は車いす。
  const south=(u,h,d=.004)=>{const [x,z]=garden(u,d);return [x,h,z]}
  const wash=k=>{k.bar([-.008,.018],[.009,-.014],.016);k.bar([.011,.010],[.016,-.018],.006)}
  for(const u of [-.720,.286,1.293,2.324])sign(south(u,1.650),.607,.795,k=>{
    k.person(-.027,0,.100,false);k.person(.027,0,.100,true);k.move(0,-.123,wash);k.bar([-.080,-.208],[.080,-.208],.009);k.bar([-.024,-.224],[.024,-.224],.003)
  })
  sign(south(-2.289,1.744,.134),.607,.795,k=>{k.person(-.022,0,.100,false);k.bar([.012,.042],[.012,-.046],.004);k.arc(.026,-.032,.012,.006,0,Math.PI*2,12);k.bar([.026,.036],[.026,-.018],.010);k.bar([-.088,-.109],[.088,-.109],.010)})
  for(const u of [2.316,1.330,.345]){
    const [x,z]=at(-226.365,83.47,.795,-.607,u,-1.776);sign([x,1.598,z],-.607,-.795,k=>{k.person(0,0,.135,true);k.move(0,-.165,wash);k.bar([-.036,-.262],[.036,-.262],.008)})
  }
  for(const v of [1.172,-.50]){const [x,z]=front(v,.004);sign([x,1.588,z],-.9654,-.261,k=>{
    k.chair(0,0,.104);k.person(-.058,-.123,.052,true);k.person(.004,-.123,.052,false);k.person(.026,-.123,.052,true);k.chair(.090,-.123,.054)
    k.bar([-.062,-.202],[.104,-.202],.013);k.bar([-.062,-.215],[.104,-.215],.003);k.bar([.002,-.224],[.044,-.224],.004);k.bar([-.034,-.238],[.076,-.238],.005)
  })}
  // 西棟の北の壁の配線室の扉（EPS）。石Cと石Dの間。左右と上下の縁・丁番・引手・錠・文字の位置は竣工写真b02。中は設備室なので開かない。
  {
    const wall=(u,d)=>at(-232.295,79.76,.9654,.261,u,-2.690-d),line=(a,b,y0,y1,d,c,k='普通')=>kit.strip(wall(a,d/2),wall(b,d/2),y0,y1,d,c,k),gap=0x14171b
    line(-.838,-.828,.668,2.290,.003,gap);line(.187,.197,.668,2.290,.003,gap);line(-.838,.197,.662,.672,.003,gap);line(-.862,.212,2.286,2.300,.005,gap)
    line(-.866,.216,2.300,2.318,.022,0x767c84)
    line(.041,.0445,.674,2.284,.002,0x2c3138)
    for(const y of [.822,2.163]){const [x,z]=wall(-.834,.008);pipe([x,y-.062,z],[x,y+.062,z],.0085,0xb9bdc1,'鋼板',12)}
    line(.118,.140,1.250,1.319,.006,0xc3c6c9,'鋼板')
    const [a,b]=wall(.131,0),[c,e]=wall(.131,.014);pipe([a,.829,b],[c,.829,e],.017,0xb9bdc1,'鋼板',20)
    const [x,z]=wall(-.722,.0035);sign([x,2.240,z],.261,-.9654,k=>k.text('EPS',0,0,.023,.029,.0042))
  }
  {const [x,z]=at(-232.295,79.76,.9654,.261,-1.440-.0035,2.046);sign([x,.362,z],-.9654,-.261,k=>k.text('Takara standard',0,0,.0265,.0262,.0052),0xaeb3b8)}
  // 壁の上端の水切りの切欠き3か所。外板の抜けは外壁の仕上げで作り、ここでは底と両脇の小口だけを張る。
  for(const [f,c]of [[(d,t)=>at(-226.365,83.47,.795,-.607,2.978-d,.015+t),0],[(d,t)=>at(-226.365,83.47,.795,-.607,-2.978+d,.025+t),1],[(d,t)=>at(-232.295,79.76,.9654,.261,-1.182+t,2.690-d),2]]){
    kit.strip(f(.002,0),f(.40,0),2.682,2.688,.104,0x5b6068);for(const t of [-.052,.052])kit.strip(f(.002,t),f(.40,t),2.684,2.766,.004,0x4a4f57)
  }
  const open=rockDetails(kit,scene)
  const rock=rockGarden(scene,light)
  const o=kit.end()
  // 庭の小径灯の乳白筒のみ。鋼製の下部と壁の金物には発光を掛けない。
  const lamp=o.group.getObjectByName('小径灯').material
  const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  lamp.fragmentShader=lamp.fragmentShader.replace(end,`
    float footDiffuser=power*(1.-smoothstep(52.,78.,dist));
    result+=vec3(1.18,.81,.49)*footDiffuser;
    ${end}`)
  return {...o,rock,block:(x,z)=>o.block(x,z)||stoneBlock(x,z),passage:(x,z)=>open(x,z)||rockLane(x,z),
    update(p){o.update(p);rock.update(p)}}
}
// 外壁はつやのある濃灰のほうろう板。縦目地と切欠きの位置は写真2〜3枚で一致した値。日陰では空を映して青く明るみ、夜は小径灯を映して銀色に見える。室内と戸は従来の扱いを保つ。
export const zannen={build,...rockMask,cut:clearShell,groups:[73],finish:`
    {
      vec2 a=P.xz-vec2(-232.295,79.76);
      vec2 b=P.xz-vec2(-226.365,83.47);
      vec2 ax=vec2(dot(a,vec2(.9654,.261)),dot(a,vec2(-.261,.9654)));
      vec2 bx=vec2(dot(b,vec2(.795,-.607)),dot(b,vec2(.607,.795)));
      bool room=(abs(ax.x)<1.375&&abs(ax.y)<2.625)||(abs(bx.x)<2.908&&abs(bx.y)<1.829);
      // 奥まった戸の外側の面と、その脇は外壁と同じ板
      bool door=length(a)<length(b)?ax.x<-1.20&&(dot(n.xz,vec2(.9654,.261))<-.5||ax.x<-1.282):abs(bx.y)>1.70&&bx.x>-1.21&&(dot(n.xz,vec2(.607,.795))*bx.y>0.||abs(bx.y)>1.78);
      bool first=length(a)<length(b);
      vec2 local=first?ax:bx;
      vec2 facing=first?vec2(dot(n.xz,vec2(.9654,.261)),dot(n.xz,vec2(-.261,.9654))):vec2(dot(n.xz,vec2(.795,-.607)),dot(n.xz,vec2(.607,.795)));
      float luminance=dot(base,vec3(.254,.627,.119));
      if(P.y>2.688){
        if(!first&&abs(bx.x)>2.57&&abs(bx.y-(bx.x>0.?.015:.025))<.050)discard;
        if(first&&ax.y>2.29&&abs(ax.x+1.182)<.050)discard;
      }
      if(room&&!door&&P.y<2.60){
        base=vec3(.381,.357,.35)*(.536+1.037*luminance+.185*sampleGrit.r);
      }else if(abs(n.y)<.5){
        bool side=abs(facing.x)>abs(facing.y);
        float along=side?local.y:local.x,aa=max(fwidth(along),.0006),seam=9.;
        if(!first&&side)seam=abs(fract((along-.030)/.827)-.5)*.827;
        else if(first&&side&&facing.x>0.)seam=min(abs(along-2.355),abs(fract((along-1.98)/.849+.5)-.5)*.849);
        else if(first&&side)seam=P.y>2.235||along>1.7?min(min(abs(along+1.072),abs(along+.073)),min(min(abs(along-.646),abs(along-1.594)),abs(along-2.461))):9.;
        else if(first&&facing.y<0.)seam=min(P.y>2.30||P.y<.665?min(abs(along-.21),abs(along+.855)):9.,min(abs(along-.398),abs(along+1.010)));
        else if(first)seam=abs(along+.660);
        float lit=smoothstep(.0,.30,lightAt(P,n)),day=(1.-night)*(1.-after);
        vec3 plate=vec3(.395,.408,.430)*(.97+.05*sampleGrit.r),mirror=reflect(-view,n);
        // 日陰では空と砕石の照り返しを受ける
        base=plate*mix(vec3(1.),mix(vec3(1.60,1.48,1.58),vec3(.93,.96,1.06),lit),day);
        float graze=pow(1.-clamp(dot(view,n),0.,1.),3.);
        base+=day*(1.-.7*lit)*vec3(.12,.15,.19)*graze*smoothstep(-.05,.30,mirror.y);
        float wallPowerS72=duration();
        if(wallPowerS72>.001&&dist<90.){
          vec3 glow=vec3(0.);
          const vec3 lampAt[${lamps.length}]=vec3[${lamps.length}](${lamps.map(([x,z,t])=>`vec3(${x.toFixed(2)},${(t-.1).toFixed(2)},${z.toFixed(2)})`).join()});
          for(int i=0;i<${lamps.length};i++){
            vec3 d=lampAt[i]-P;float t=dot(d,mirror),q=dot(d,d);
            if(dot(d,n)<.02||q>90.)continue;
            glow+=vec3(1.,.83,.50)*.62/(.5+q);
            // 乳白の筒の映り込み。遠いほどぼける
            if(t>0.){vec3 o=d-mirror*t;o.y*=.62;glow+=vec3(1.,.86,.56)*2.3*exp(-dot(o,o)/(.0045+.0040*t*t))/(1.+.12*t*t);}
          }
          base=mix(base,plate*mix(vec3(2.0,2.15,2.35),vec3(1.45,1.85,2.60),smoothstep(.5,2.4,P.y)),wallPowerS72)+wallPowerS72*glow;
        }
        if(!door||P.y>2.235)base*=1.-.40*(1.-smoothstep(.0018,.0018+aa*1.3,seam))*(1.-smoothstep(.004,.03,aa));
        base*=1.-.30*(1.-smoothstep(.0012,.0012+aa*1.3,abs(P.y-2.735)))*(1.-smoothstep(.004,.03,aa));
        gloss=.34;
      }else base=vec3(.375,.388,.410)*(.92+.15*sampleGrit.r);
    }
`}
