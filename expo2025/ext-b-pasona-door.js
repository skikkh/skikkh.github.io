// パソナ館の入口の扉の景色と、上の細い文字「PASONA」。協会の360度実写 936-4 の高精細を見て、式と形で描く（画像は使わない）。
// 扉の実物には手塚治虫の人物が3人描かれているが、権利のある絵なので描かない。空、入道雲、木、道、草むら、扉の合わせ目とくぐり戸だけにする。
import * as T from './lib/three.module.min.js'
const f=v=>v.toFixed(4)
// 雲と茂みは円の重なり。[横,縦,半径]。横は扉の幅1、縦は高さ1。
const CLOUD=[[.29,.735,.075],[.225,.675,.062],[.335,.672,.066],[.275,.655,.07],[.38,.645,.035],[.60,.785,.078],[.665,.725,.085],[.555,.70,.066],[.62,.665,.085],[.70,.66,.06],[.535,.635,.05],[.80,.93,.085],[.88,.965,.09],[.735,.955,.05],[.90,.885,.05],[.14,.95,.05],[.20,.975,.055]]
const HAZE=[[.40,.55,.040],[.45,.545,.030],[.35,.545,.026],[.50,.54,.022],[.76,.57,.036],[.81,.56,.03],[.71,.555,.024],[.17,.56,.03],[.13,.55,.022]]
// 入道雲と葉の輪郭のこまかな盛り上がり。円の縁に小さな円を足す（並びは決まった式で、毎回同じ）。
const rand=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)}
const puffs=(list,n,k,up)=>list.flatMap(([x,y,r],j)=>[[x,y,r],...[...Array(n)].map((_,i)=>{const h=rand(j*31+i),t=(up?-.15+1.3*(i+h*.8)/n:2*(i+h)/n)*Math.PI,q=r*k*(.75+.6*rand(j*17+i*7+3));return [x+Math.cos(t)*r*.86/1.187,y+Math.sin(t)*r*.86,q]})])
const BUSH=[[.185,.485,.052],[.225,.455,.045],[.15,.45,.045],[.80,.49,.05],[.85,.525,.065],[.76,.455,.04]]
const LEAF=[[.0,.93,.085],[.035,.80,.075],[-.01,.69,.085],[.04,.60,.06],[.0,.50,.09],[.05,.45,.05],[1.0,.90,.05],[.975,.78,.07],[1.01,.67,.09],[.955,.60,.05],[.985,.50,.085]]
const blobs=(name,list)=>'float '+name+'=-9.;'+list.map(([x,y,r])=>`${name}=max(${name},1.-length(q-vec2(${f(x*1.187)},${f(y)}))/${f(r)});`).join('')
export const doorScene=`
    vec2 garden=vec2(localP.x/5.284+.5,localP.y/4.451);
    vec4 gA=texture2D(grain,garden*vec2(1.785,1.5)),gB=texture2D(grain,garden*vec2(5.3,4.46)),gC=texture2D(grain,garden*vec2(14.2,12.));
    vec2 q=vec2(garden.x*1.187,garden.y)+.030*(vec2(gA.r,gA.g)-.5)+.026*(vec2(gB.g,gB.b)-.5)+.010*(vec2(gC.r,gC.b)-.5);
    vec3 sceneC=mix(vec3(.72,.86,.97),vec3(.036,.261,.608),smoothstep(.40,.93,garden.y+.05*(gA.b-.5)));
    ${blobs('hazeC',HAZE)}
    sceneC=mix(sceneC,vec3(.80,.89,.96),.62*smoothstep(-.10,.55,hazeC));
    ${blobs('cloudC',puffs(CLOUD,4,.36,true))}
    float puffC=clamp(cloudC*1.6+1.7*(gB.r-.5)+.6*(gC.g-.5),0.,1.);
    sceneC=mix(sceneC,mix(vec3(.58,.73,.88),vec3(.976,.966,.94),puffC),smoothstep(-.02,.10,cloudC));
    // 遠くの青い山と林
    float hillC=.445+.012*sin(garden.x*23.)+.02*(gA.r-.5);
    sceneC=mix(sceneC,vec3(.30,.48,.62),1.-smoothstep(hillC,hillC+.008,garden.y));
    float woodC=.415+.03*(gB.r-.5)+.02*(gA.g-.5);
    sceneC=mix(sceneC,vec3(.13,.29,.17)*(.8+.5*gC.g),1.-smoothstep(woodC,woodC+.006,garden.y));
    // 草地。手前ほど濃く、右の手前に桃色の花。
    vec2 petalQ=garden*vec2(52.,44.)+.9*(gC.rg-.5)+vec2(0.,.5*step(.5,fract(garden.x*26.))),petalI=floor(petalQ);vec2 petalH=fract(sin(vec2(dot(petalI,vec2(127.1,311.7)),dot(petalI,vec2(269.5,183.3))))*43758.5453);
    float petalC=(1.-smoothstep(.22,.42,length(fract(petalQ)-.5+.3*(petalH-.5))))*step(petalH.x,.95*smoothstep(.66,.95,garden.x+.10*(gA.r-.5))*smoothstep(.07,.18,garden.y)*(1.-smoothstep(.24,.33,garden.y+.05*(gB.r-.5))));
    vec3 grassC=mix(vec3(.12,.21,.10),vec3(.416,.66,.25),smoothstep(.10,.36,garden.y+.10*(gA.b-.5)))*(.70+.62*gC.r);
    grassC=mix(grassC,vec3(.76,.44,.60),petalC);
    float floorC=1.-smoothstep(.385,.392,garden.y+.008*(gB.b-.5));
    sceneC=mix(sceneC,grassC,floorC);
    // 手前から奥の右へ細くなる道。両脇は草の影。
    float farC=clamp(garden.y/.385,0.,1.),midC=mix(.46,.55,farC*farC)+.018*sin(farC*7.),wideC=mix(.27,.012,pow(farC,.72)),sideC=abs(garden.x-midC+.018*(gB.g-.5))-wideC;
    sceneC=mix(sceneC,mix(vec3(.50,.40,.24),vec3(.866,.72,.44),smoothstep(.06,.30,garden.y))*(.80+.34*gB.r),floorC*(1.-smoothstep(-.008,.008,sideC)));
    sceneC*=1.-.5*floorC*(1.-smoothstep(.02,.15,garden.y+.05*(gA.r-.5)));
    ${blobs('bushC',BUSH)}
    ${blobs('leafC',puffs(LEAF,3,.42,false))}
    float lightC=clamp(.45+1.5*(gC.g-.5)+1.0*(gB.b-.5),0.,1.);
    sceneC=mix(sceneC,mix(vec3(.07,.20,.09),vec3(.34,.56,.20),lightC),smoothstep(-.03,.05,bushC+.5*(gC.r-.5)));
    sceneC=mix(sceneC,mix(vec3(.04,.12,.06),vec3(.25,.46,.15),lightC*lightC),smoothstep(-.03,.06,leafC+.9*(gC.r-.5)));
    // 扉の合わせ目と、左のくぐり戸の線
    float seamC=min(abs(garden.x-.5),max(abs(garden.x-.108),step(.9,garden.y)));
    seamC=min(seamC,max(abs(garden.y-.9)*.842,max(step(garden.x,.108),step(.5,garden.x))));
    base=sceneC*mix(.30,1.,smoothstep(.0012,.0026+fwidth(garden.x)*.7,seamC));
    gloss=.057;
  `
// 線の太さがそろった細い文字。横は0〜212、縦は0〜32の目盛りで、実写の並びを読んだ値。
const arc=(cx,cy,rx,ry,a,b,n=16)=>[...Array(n+1)].map((_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)]})
export const strokes=[
 [[1,0],[1,31],[8,31],...arc(8,23.5,7,7.5,90,-90,10),[1,16]],
 [[25,0],[39,31],[53,0]],[[30,10.5],[48,10.5]],
 [...arc(71,23.6,6.6,7.4,28,238,12),...arc(71.5,8.6,7.6,8,58,-150,14)],
 arc(108,15.5,15,15.5,0,360,32),
 [[139,0],[139,30],[163,1],[163,31]],
 [[182,0],[196,31],[211,0]],[[187,10.5],[206,10.5]]]
export function thinSign(S,mat){
 const k=3.347/212,w=.055,d=.05,P=[],I=[]
 for(const line of strokes)for(let i=0;i+1<line.length;i++){
  const [a,b]=[line[i],line[i+1]].map(([x,y])=>[(x-106)*k,y*k*1.02]),l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue
  const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],e=line.length>6?w*.12:w*.32,v=[-u[1]*w/2,u[0]*w/2],A=[a[0]-u[0]*e,a[1]-u[1]*e],B=[b[0]+u[0]*e,b[1]+u[1]*e],n=P.length/3
  for(const z of [0,d])for(const [q,s]of [[A,-1],[B,-1],[B,1],[A,1]])P.push(q[0]+v[0]*s,q[1]+v[1]*s,z)
  for(const [p,q,r,s]of [[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])I.push(n+p,n+q,n+r,n+p,n+r,n+s)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I)
 const h=g.toNonIndexed();h.computeVertexNormals()
 const m=new T.Mesh(h,mat);m.name='PASONAの細い文字';m.position.set(0,4.554,.224);S.g.add(m);return m
}
