import {landingRails,onFloor} from './ext-r-landing-rails.js'
import {deckDirections} from './roof-directions.js'
import {guideBase,guideRib,guideMaterial} from './roof-guide.js'
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {surfaces,beds} from './roof-surfaces.js'
import {roofPlant} from './ext-r-roof-bands.js'
import {bedEdges,edgeBlock,edgePlants,edgeSoil} from './ext-r-bed-edge.js'

// escalators.js の原点から外向き u、右 v。降り口5か所の直近のみ。
// 緑化際は点群の支柱の山をたどる。東北東の芝面には柵を敷かない。
const stops=[
  [190.920773,199.733012,.827123,30.354,12.52635,38.589,12.445],
  [-265.412641,75.707113,2.857684,30.613,12.571,38.849,12.484],
  [265.157262,-78.182396,-.29309,30.173,12.506,38.234,12.426],
  [55.060289,-270.436303,-1.36318,30.634,11.626,38.931,11.562],
  [-239.020074,-138.00884,-2.624277,30.614,12.571,38.849,12.484]
].map(([x,z,a,lip,h,joint,low],i)=>({i,x,z,c:Math.cos(a),s:Math.sin(a),lip,h,joint,low}))
const bedOf=[0,1,,2,3]
const rows=[
  [[-8.1,-6.9,-5.8,-4.8,-3.65,-2.55,-1.43],[1.23,2.4,3.6,4.8,6.1,7.3,8.5]],
  [[-8.8,-7.6,-6.4,-5.2,-4,-2.8,-1.6,-.4,.8,2,3.2,4.4,5.4,6.4,7.3,8.5]],
  [],
  [[-8.7,-7.4,-6.5,-5.4,-4.5,-3.5,-2.4,-1.3,-.12,1.1,2.3,3.6,4.7,5.9,6.9,8]],
  [[-8.1,-7.1,-6.1,-4.9,-3.6,-2.5,-1.3,-.1,1.1,2.4,3.3,4.3,5.4,6.3,7.4,8.5]]
]
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function rail(i,v){
  if(i===0)return 38.18+clamp((v+4.8)*.30,-1.04,0)
  if(i===1)return v<=4.4?38.2:37.37-(v-4.4)*.147
  if(i===3)return v<=-8.7?38.48:37.31+.0045*(v-4.5)**2
  return 38.2-.003*v*v
}
function pavement(b,u,v){
  const f=surfaces[b.i][0]
  for(let j=0;j<f.length;j+=9){
    const x=f[j],z=f[j+2],s=f[j+3]-x,t=f[j+5]-z,p=f[j+6]-x,q=f[j+8]-z
    const det=s*q-p*t,l=((u-x)*q-(v-z)*p)/det,m=((v-z)*s-(u-x)*t)/det
    if(l>=-.00001&&m>=-.00001&&l+m<=1.00001)return f[j+1]+l*(f[j+4]-f[j+1])+m*(f[j+7]-f[j+1])
  }
  return b.h+(b.low-b.h)*clamp((u-b.lip)/(b.joint-b.lip),0,1)
}
// k5010 first23449。床高は入口で谷を作り、奥で平坦になる。
const crossing=u=>12.445+.081*clamp((u-38.589)/14.666,0,1)
const fork=v=>55.265+.03*(v+1.69)
const finish=.006
function locate(x,z,eye,block){
  for(const b of stops){
    const dx=x-b.x,dz=z-b.z
    if(dx*dx+dz*dz>3900||Math.abs(eye-1.67-b.h)>1.05)continue
    const u=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
    if(u<b.lip||Math.abs(v)>8.8)continue
    if(!b.i&&Math.abs(v)<=8.5&&u>=37.9&&u<60.86){
      const straight=v>=-1.22&&v<=1.02
      const spur=Math.abs(u-fork(v))<1.17&&v<-.1&&v>=-8.1
      if((straight||spur)&&u<=59.97)return block?false:(u<38.589?pavement(b,u,v):crossing(u))+finish
      if(u>38.18)return block?true:undefined
    }
    if(block){
      if(!rows[b.i].length||v<rows[b.i][0][0]||v>rows[b.i].at(-1).at(-1))return false
      if(b.i===1&&Math.abs(v-4.4)<.2&&u>=37.16&&u<=38.42)return true
      if(b.i===3&&Math.abs(v+8.7)<.2&&u>=37.9&&u<=38.68)return true
      return u>rail(b.i,v)-.21&&u<rail(b.i,v)+.26
    }
    if(Math.abs(v)>8.5)continue
    if(u<=b.joint)return pavement(b,u,v)+finish
    if(b.i===2&&u<=45.12)return b.low+.199*(u-b.joint)
  }
}
export const linkLevel=(x,z,eye)=>locate(x,z,eye,false)
export const linkBarrier=(x,z,eye)=>eye>12&&eye<15.4&&edgeBlock(x,z,eye)||locate(x,z,eye,true)===true

// 植樹床の既存候補と乱数列は保ち、RU-in17の低い芝と南東の切欠きを分離。
export function linkGrass(x,z,y,h){
  for(const b of stops){
    const dx=x-b.x,dz=z-b.z
    if(dx*dx+dz*dz>2704)continue
    const u=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
    if(b.i===2&&Math.abs(v)<=21&&u>38.02&&u<45.13&&y<14)return h<.15?h:0
    if(Math.abs(v)>10||u<(b.i===3?37.69:b.joint-.36)||u>50)continue
    if(b.i===0&&Math.abs(v+.1)<1.64&&u<47.87)return 0
    // 公式360°の手すりと草丈の比。内周の帯だけ。葉長の描画近似で、支点と幅は元のまま。
    if(b.i!==2&&u>(b.i===3?37.69:b.joint)&&u<b.joint+4.6&&h>=.12){
      const k=clamp((b.joint+4.6-u)*.86,0,1)*clamp((9-Math.abs(v))*.65,0,1)
      const target=[.76,.78,0,.68,.79][b.i]
      return h+k*Math.max(0,target*.74-h*.58)*Math.min(1,h/.25)
    }
  }
  return h
}
// 既存20cm格子で空いていた支持面。別の乱数列を始めず、同区画末尾に足す。
const byCell=new Map()
for(const row of beds){
  const [x,z]=row,key=Math.floor(x/40)+4096*Math.floor(z/40)
  if(!byCell.has(key))byCell.set(key,[])
  byCell.get(key).push(row)
}
export const edgeTiles=[]
edgePlants((i,j,y)=>{
  const key=Math.floor(i/40)+4096*Math.floor(j/40)
  if(!byCell.has(key))byCell.set(key,[])
  const row=byCell.get(key),at=[Math.floor(i/40),Math.floor(j/40)]
  if(!row.some(v=>v[3]))edgeTiles.push(at)
  row.push([i,j,y*1000,1])
})
export function linkBed(x0,z0,out,rand){
  const rows=byCell.get(x0/8+4096*z0/8)
  if(!rows)return
  for(const [a,b,c,edge] of rows){
    const x=a*.2,z=b*.2,y=c*.001
    if(edge){
      // 張り出した分は、奥の斜面と同じ植え分けと丈で続ける。
      const phase=rand(),r=316.2/Math.hypot(x,z),[tall,share,spread,bright,red,shrub]=roofPlant(x*r,z*r,phase),h=tall*(.74+.42*rand())
      const px=x+(rand()-.5)*.1,pz=z+(rand()-.5)*.1,keep=rand()
      if(keep<=share)out.push(px,y-.009,pz,h*spread*(.88+.24*rand()),h+.009,6.283185307*rand(),(.8+.32*rand())*bright,(shrub>rand()?20:0)+(red>=10?red:(.94+.25*rand())*red),phase)
      continue
    }
    const height=linkGrass(x,z,y,.2+.1*rand())
    if(height>0)out.push(x,y-.009,z,.159,height+.009,6.283185307*rand(),.8+.25*rand(),.9,rand())
  }
}
const V=(x,y,z)=>new T.Vector3(x,y,z)
const steel=[.49,.526,.56],dark=[.179,.19,.21],edge=[.42,.43,.445]
const wood=[.671,.624,.575]
function material(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+shade+`
 uniform sampler2D wood,grass;
 uniform float captureFloor;
 varying float surface;
 void main(){
   if(P.y<captureFloor)discard;
   vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
   if(dot(n,v)<0.)n=-n;
   float nightMix=max(night,after);
   float direct=lightAt(P,n)*sat(dot(n,sun));
   float shine=pow(1.-sat(dot(v,n)),4.);
   vec3 refl=reflect(-v,n);
   vec3 color=col;
   if(surface<.5){
     vec3 stock=texture2D(wood,U*vec2(.195,.485)).rgb;
     float grain=dot(stock,vec3(.32,.51,.17));
     color*=.76+.39*grain;
     color*=.964+.036*smoothstep(.0,.04+fwidth(U.y)*4.,abs(fract(U.y*6.3+.5)-.5));
   }else if(surface>3.5){
     vec3 turf=texture2D(grass,U*.27).rgb;
     float shadeGrass=texture2D(grass,U*.071).g;
     color*=.59+turf.g+shadeGrass*.91;
     // 離れると、周りの斜面（light.js）と同じ草に見せる。
     color=mix(color,vec3(.205,.255,.105)*(.45+1.1*smoothstep(.100,.135,texture2D(grass,U*.043).g)),smoothstep(36.,60.,distance(cameraPosition,P)));
     // 東北東の降り口は、周りと同じ短く刈った芝。
     float east=atan(P.x,-P.z);
     if(east>1.035&&east<1.576)color=mix(vec3(.225,.290,.150),vec3(.365,.350,.250),smoothstep(.100,.145,shadeGrass))*(.45+1.25*turf.g);
   }
   vec3 fill=mix(vec3(.68,.71,.75)+.085*n.y,mix(vec3(.112,.130,.180)+.022*n.y,vec3(.045,.066,.155),step(surface,.5)*smoothstep(.5,.7,n.y)),nightMix);
   vec3 outColor=color*(fill+direct*vec3(.42,.38,.33)*(1.-nightMix));
   if(nightMix>.001&&n.y>.6&&surface<3.5){
     float r=length(P.xz),t=atan(P.z,P.x)/6.2831853;
     vec2 s=abs(fract(vec2(t*800.,t*350.)+.5)-.5)*vec2(2.54,2.96);
     #define PEAK(x) (1./(1.+(x)*(x)))
     float lip=PEAK((r-307.9)*1.23)+PEAK((r-337.)*1.23),run=PEAK((r-309.36)*.86)+PEAK((r-335.69)*.86),under=1.-smoothstep(2.5,6.4,r-308.);
     float glow=lip*(.39+.648*PEAK(s.x*1.28))+run*(.217+.42*PEAK((s.x-.04)*.892))+under*.096+.045*PEAK((r-315.)*.64);
     outColor+=nightMix*color*mix(vec3(.558,.451,.273),vec3(.66,.545,.335)*glow,smoothstep(10.9,12.4,P.y));
   }
   if(surface<.5&&rain>.001){
     vec3 sky=atmosphere(refl);
     outColor=mix(outColor,outColor*.63+sky*(.032+.47*shine),rain);
   }
   if(surface>1.5&&surface<2.5){
     vec3 env=atmosphere(refl)*mix(.34,.98,smoothstep(-.4,.3,refl.y));
     float spec=pow(sat(dot(refl,sun)),72.)*direct*(1.-nightMix);
     outColor+=env*(.084+.19*shine)+vec3(1.,.97,.89)*spec*.45;
   }
   gl_FragColor=vec4(haze(outColor,P),1.);
 }`,})
}
function build(b,mat,floor,directions){
  // 726・785・741・754・774。円周方向の誘導帯を横切る板。6号機の橋とは色と割りを分ける。
  // 周回の歩廊と一続きの床。歩廊の色（昼の動画 vpPcCDuBP5g、PJ9Ier-RM2I）に、境目の両側の画素で合わせた。
  const landing=[.741,.693,.594]
  const guide=guideBase.toArray(),ridge=guideRib.toArray()
  const pos=[],normal=[],uv=[],tint=[],kind=[],ids=[]
  function polygon(points,col,type=2){
    const [p,q,r]=points,base=pos.length/3,n=q.clone().sub(p).cross(r.clone().sub(p)).normalize()
    if(!n.lengthSq())return
    for(const a of points){
      pos.push(b.x+a.x*b.c-a.z*b.s,a.y,b.z+a.x*b.s+a.z*b.c)
      normal.push(n.x*b.c-n.z*b.s,n.y,n.x*b.s+n.z*b.c)
      uv.push(a.x,a.z*(col===landing?1.321:1))
      tint.push(...col);kind.push(type)
    }
    ids.push(base,base+1,base+2)
    if(points.length===4)ids.push(base,base+2,base+3)
  }
  const Y=V(0,1,0)
  function bar(a,b,w,h,col=steel,type=2,round=0,across){
    const axis=b.clone().sub(a).normalize()
    if(!axis.lengthSq())return
    const side=across??axis.clone().cross(Math.abs(axis.y)>.999?V(1,0,0):Y).normalize()
    const up=side.clone().cross(axis).normalize()
    const ring=[]
    for(let i=0;i<(round||4);i++){
      const angle=(i+.5)*Math.PI*2/(round||4),scale=round?.5:Math.SQRT1_2
      ring.push(side.clone().multiplyScalar(w*scale*Math.cos(angle)).addScaledVector(up,h*scale*Math.sin(angle)))
    }
    for(let j=0;j<ring.length;j++){
      const r=ring[j],s=ring[(j+1)%ring.length]
      polygon([a.clone().add(r),b.clone().add(r),b.clone().add(s),a.clone().add(s)],col,type)
    }
    if(!round)for(const end of [a,b])polygon(ring.map(d=>d.clone().add(end)),col,type)
    else for(const end of type===1?[b]:[a,b]){
      for(let j=1;j<ring.length-1;j++)polygon([ring[0],ring[j],ring[j+1]].map(v=>v.clone().add(end)),col,type)
    }
  }
  function deck(u,v,y=0){
    return V(u,(b.i===0&&u>=38.589?crossing(u):pavement(b,u,v))+finish+y,v)
  }
  const line=(u,v,s,t,y,w,h,c=steel,kind=2,n=0)=>bar(deck(u,v,y),deck(s,t,y),w,h,c,kind,n)
  for(const [i,a] of surfaces[b.i].entries()){
    for(let k=0;k<a.length;k+=9){
      const p=j=>V(a[k+j],a[k+j+1]+finish,a[k+j+2])
      polygon([p(0),p(3),p(6)],[landing,[.690,.725,.735],[.211,.228,.151],[.16,.202,.102]][i],[0,3,4,4][i])
    }
  }
  const joints=new Map()
  const planks=[[[38.589,-1.69],[60.381,-1.69],[60.381,1.49],[38.589,1.49]],[[53.675,-1.69],[53.472,-8.449],[56.646,-8.653],[56.855,-1.689]]]
    .flatMap(q=>{const [a,b,c,d]=q.map(([x,z])=>({x,z}));return [[a,b,c],[a,c,d]]})
  const paint=new Map(),framed=landingRails((p,c)=>{if(!paint.has(c))paint.set(c,new T.Color(c).toArray());polygon(p,paint.get(c),1)},(u,v,h)=>deck(u,v,h),onFloor(planks))
  function fence(poly,high=false,net=true){
    if(high){
      // 727-3・4。枠と握り棒は昇降口前と同じ。菱網は0.68mの横材まで。
      framed(poly)
      for(let i=1;net&&i<poly.length;i++){
        const [s,t]=poly[i-1],[u,v]=poly[i],span=Math.hypot(u-s,v-t),height=.61,dx=.119
        for(let k=-5;k*dx<span+height*.5;k++)for(const dir of [-1,1]){
          const x=k*dx,a=clamp(-dir*2*x,0,height),z=clamp(dir*2*(span-x),0,height)
          if(Math.abs(z-a)<.02)continue
          const p=y=>{const f=(x+dir*y*.5)/span;return deck(s+(u-s)*f,t+(v-t)*f,y+.07)}
          bar(p(a),p(z),.0033,.0033,steel)
        }
      }
      return
    }
    let prev
    for(const [u,v] of poly){
      const H=high?1.19:.79
      const along=high?.075:.06
      const id=u.toFixed(3)+'/'+v.toFixed(3)
      if(!joints.has(id)){
        line(u-along,v,u+along,v,.008,.103,.016)
        bar(deck(u,v,.014),deck(u,v,H),high?.058:.036,.045)
      }else if(high&&joints.get(id)<H)bar(deck(u,v,joints.get(id)),deck(u,v,H),.036,.045)
      joints.set(id,H)
      if(prev){
        const [s,t]=prev
        const levels=high?[[.06,.022],[.68,.033],[.842,.038],[H,.032]]:[[.16,.006],[.37,.006],[.58,.006],[H,.034]]
        for(const [y,d]of levels)line(s,t,u,v,y,d,d,steel,2,d>.025?8:0)
        if(high&&net){
          const span=Math.hypot(u-s,v-t),height=H-.06,dx=.119
          for(let k=-5;k*dx<span+height*.5;k++)for(const dir of [-1,1]){
            const x=k*dx,a=clamp(-dir*2*x,0,height),z=clamp(dir*2*(span-x),0,height)
            if(Math.abs(z-a)<.02)continue
            const p=y=>{const f=(x+dir*y*.5)/span;return deck(s+(u-s)*f,t+(v-t)*f,y+.06)}
            bar(p(a),p(z),.0033,.0033,steel)
          }
        }
        if(!high){
          line(s+.155,t,u+.155,v,.073,.064,.145,dark,1)
          line(s+.117,t,u+.117,v,.016,.18,.032,edge)
        }
      }
      prev=[u,v]
    }
  }
  // 植栽の際の柵は ext-r-rails.js が全周で1列に描く。ここは張り出した植え床の土だけ。
  if(bedEdges[bedOf[b.i]])edgeSoil(bedEdges[bedOf[b.i]],(...q)=>polygon(q.map(([x,y,z])=>V((x-b.x)*b.c+(z-b.z)*b.s,y,(z-b.z)*b.c-(x-b.x)*b.s)),[.16,.202,.102],4))
  if(!b.i){
    // 実際の44三角形の上面に合わせる。左右の切欠きと外側のEV前を矩形で塞がない。
    const corners=[[38.589,-1.69],[53.255,-1.69],[53.255,1.49],[38.589,1.49]]
    const surface=path=>polygon(path.map(([u,v])=>deck(u,v)),wood,0)
    surface(corners)
    surface([[53.255,-1.69],[60.381,-1.689],[60.381,1.49],[53.255,1.49]])
    surface([[53.675,-1.69],[53.472,-8.449],[56.646,-8.653],[56.855,-1.689]])
    surface([[57.35,1.49],[60.381,1.49],[60.381,2.134],[57.35,2.134]])
    for(const side of [-1,1]){
      const v=-.1+1.33*side
      // 入口の額縁と、41.78 までの低い手すりは ext-r-passages.js。
      const path=[[41.78,v],[42.98,v]]
      for(let j=1;j<=9;j++)path.push([42.98+1.175*j,v])
      // 57.35〜60.38 は南東の階段の出口。元の網も、ここには無い。
      if(side>0)path.push([54.73,v],[55.9,v],[57.25,v])
      else path.push([53.91,v],[53.874,-2.65],[53.838,-3.85],[53.802,-5.05],[53.766,-6.25],[53.73,-7.45])
      fence(path,true)
    }
    // RU-in03 の分岐から EV6 へ。乗場への通路を横切らない。
    fence([[56.55,-7.36],[56.59,-6.18],[57.12,-6.2]],true)
    fence([[57.18,-4.62],[56.63,-4.6],[56.66,-3.82],[56.69,-2.64],[56.73,-1.43],[57.84,-1.43],[59.01,-1.43],[60.18,-1.43],[60.18,-.1],[60.18,1.23]],true)
    // 排水溝の横桟と縦格子。誘導路の下では格子を分割する。
    for(const [s,t] of [[-1.69,-.25],[.05,1.49]]){
      line(38.435,s,38.435,t,.003,.215,.006,dark,1)
      for(const u of [38.332,38.383,38.435,38.487,38.538])line(u,s,u,t,.007,.006,.006)
      for(let v=s+.013;v<t;v+=.029)line(38.33,v,38.54,v,.007,.008,.006)
    }
  }
  function tiles(u,v,s,t,steps,across){
    const du=(s-u)/steps,dv=(t-v)/steps,w=Math.hypot(du,dv)
    for(let j=0;j<steps;j++){
      const at=(f,d,y)=>deck(u+du*(j+f)+(across?across.x*d:-dv*d/w),v+dv*(j+f)+(across?across.z*d:du*d/w),y)
      bar(at(.005,0,.003),at(.995,0,.003),.297,.006,guide,1,0,across)
      for(const d of [-.109,-.036,.036,.109])bar(at(.035,d,.008),at(.965,d,.008),.019,.005,ridge,1,0,across)
    }
  }
  function dots(u,v){
    line(u-.148,v,u+.148,v,.003,.297,.006,guide,1)
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const p=deck(u+.06*i,v+.06*j,.006)
      bar(p,p.clone().add(V(0,.005,0)),.019,.019,ridge,1,6)
    }
  }
  const firstTile=ids.length
  const u=[34.61,34.18,33.9,34.7,34.18][b.i]
  if(!b.i){
    tiles(u+.45,-.1,38.589,-.1,12)
    tiles(38.589,-.1,54.93,-.1,54)
    for(const u of [55.08,55.38])for(const v of [-.4,-.1])dots(u,v)
    // 6号機。正面の右側で曲がる。端の切り口は点状部に合わせる。
    tiles(55.23,-.55,55.09,-4.38,13,V(1,0,0))
    for(const u of [55.09,55.39])for(const v of [-4.83,-4.53])dots(u,v)
    tiles(55.54,-4.83,56.76,-4.97,4,V(0,0,1))
    for(const v of [-5.12,-4.82])dots(56.91,v)
  }
  {
    // 東北東も741-0/2で両側に続く四本線。降り口外の経路は別。
    if(!b.i){
      for(const v of [-.4,-.1,.2])for(const a of [u,u+.3])dots(a,v)
      tiles(u,-8.45,u,-.55,26);tiles(u,.35,u,8.45,27)
    }else if(b.i===2){
      // 東北東の板面の横断勾配へ誘導面と突起の底を合わせる。
      const cross=V(1,(pavement(b,u+.15,0)-pavement(b,u-.15,0))/.3,0).normalize()
      tiles(u,-8.45,u,8.45,56,cross)
    }else tiles(u,-8.45,u,8.45,56)
  }
  const g=new T.BufferGeometry()
  for(const [name,values,size]of [['position',pos,3],['normal',normal,3],['color',tint,3],['uv',uv,2],['finishId',kind,1]])
    g.setAttribute(name,new T.Float32BufferAttribute(values,size))
  const tileIndices=ids.splice(firstTile)
  g.setIndex(ids);g.computeBoundingSphere()
  const m=new T.Mesh(g,mat)
  // 頂点と表示距離を共有し、接続先の本線と同じ材質で誘導面だけ描き分ける。
  {
    const tiles=new T.BufferGeometry()
    for(const key of ['position','normal','color','uv'])tiles.setAttribute(key,g.attributes[key])
    tiles.setIndex(tileIndices);tiles.boundingSphere=g.boundingSphere
    const strip=new T.Mesh(tiles,floor)
    strip.name='降り口'+b.i+'の誘導面'
    m.add(strip,directions(b,surfaces[b.i][0],u,finish))
  }
  m.name='降り口'+b.i
  return m
}
export function roofLinks(scene,light){
  const mat=material(light)
  const floor=guideMaterial(light),directions=deckDirections(light)
  mat.vertexShader='attribute float finishId; varying float surface;\n'+vert.replace('U=uv;','U=uv; surface=finishId;')
  const group=new T.Group()
  group.name='大屋根・降り口と横断路'
  for(const b of stops){
    const mesh=build(b,mat,floor,directions)
    const lod=new T.LOD()
    const center=mesh.geometry.boundingSphere.center
    lod.position.copy(center);mesh.position.copy(center).negate()
    lod.addLevel(mesh,0)
    lod.addLevel(new T.Group(),175,.1)
    group.add(lod)
  }
  // 降り口の外の8か所の、張り出した植え床の土。
  {
    const pos=[],up=[],tint=[],uv=[],id=[],ids=[]
    for(const e of bedEdges.slice(4))edgeSoil(e,(...quad)=>{
      const n=pos.length/3
      for(const [x,y,z]of quad){pos.push(x,y,z);up.push(0,1,0);tint.push(.16,.202,.102);uv.push(x,z);id.push(4)}
      ids.push(n,n+1,n+2,n,n+2,n+3)
    })
    const g=new T.BufferGeometry()
    for(const [name,values,size]of [['position',pos,3],['normal',up,3],['color',tint,3],['uv',uv,2],['finishId',id,1]])g.setAttribute(name,new T.Float32BufferAttribute(values,size))
    g.setIndex(ids);g.computeBoundingSphere()
    const soil=new T.Mesh(g,mat);soil.name='屋上の植え床の縁の土';group.add(soil)
  }
  scene.add(group)
}
