import * as T from './lib/three.module.min.js'
import {rockDetails,rockMask} from './granite-wash.js'
import {heading} from './garden-title.js'
import {workbench} from './facility-kit.js'
// S72 トイレ2。建屋、盛土、残念石の外形は会場の既存形状を使用。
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
  board(-228.35,74.51,Math.PI+.217,true)
  board(-231.45,86.34,.548,false)
  // 出入口の小径灯。全高は地面に対する点群の最高点。盛土内の下端を基面まで延ばす。
  for(const [dx,dz,h]of [[-.98,-5.87,.60],[2.34,-4.79,.75],[-4.06,-4.44,.90],[.48,-2.46,.75],[5.26,.4,.90],[5.84,2.8,.75],[-5.97,-.50,.60]]){
    const x=-228+dx,z=80+dz
    pipe([x,Math.min(0,ground(x,z)),z],[x,h-.22,z],.048,0x847e73,'鋼板')
    pipe([x,h-.22,z],[x,h,z],.0485,0xd9d5c7,'小径灯',16)
    collide([x-.016,z],[x+.016,z],.093)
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
  const open=rockDetails(kit,scene)
  const o=kit.end()
  // 庭の小径灯の乳白筒のみ。鋼製の下部と壁の金物には発光を掛けない。
  const lamp=o.group.getObjectByName('小径灯').material
  const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  lamp.fragmentShader=lamp.fragmentShader.replace(end,`
    float footDiffuser=power*(1.-smoothstep(52.,78.,dist));
    result+=vec3(1.18,.81,.49)*footDiffuser;
    ${end}`)
  return {...o,passage:open}
}
export const zannen={build,...rockMask,groups:[73],finish:`
    {
      vec2 a=P.xz-vec2(-232.295,79.76);
      vec2 b=P.xz-vec2(-226.365,83.47);
      vec2 ax=abs(vec2(dot(a,vec2(.9654,.261)),dot(a,vec2(-.261,.9654))));
      vec2 bx=abs(vec2(dot(b,vec2(.795,-.607)),dot(b,vec2(.607,.795))));
      bool room=(ax.x<1.455&&ax.y<2.705)||(bx.x<2.988&&bx.y<1.909);
      float luminance=dot(base,vec3(.254,.627,.119));
      vec2 q=abs(n.y)>.58?P.xz:vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);
      if(!room&&P.y<2.64&&P.y>.024){
        float grainA=texture2D(grain,q*.777).r;
        float grainB=texture2D(grain,q*1.783).g;
        float grainC=texture2D(grain,q*.241).b;
        if(n.y>.49&&P.y<.942)base=vec3(.772,.739,.701)*(.61+.41*grainA+.38*grainB);
        else{
          base=vec3(.697,.524,.423)*(.232+.36*luminance+.47*grainA+.44*grainB+.235*grainC);
          vec2 gritCell=floor(q*170.);
          float grainD=fract(52.982*fract(dot(gritCell,vec2(.06711,.00584))));
          float fade=1.-smoothstep(.45,1.56,length(fwidth(q))*170.);
          base+=.085*smoothstep(.582,.80,grainB)+.35*(grainD-.5)*fade;
          gloss=.038;
        }
      }else if(room){
        base=vec3(.381,.357,.35)*(.536+1.037*luminance+.185*sampleGrit.r);
      }else if(P.y>=2.64) base=vec3(.183,.167,.163)*(.609+.87*luminance);
    }
`}
