import {atCulvert} from './approach-paving.js'
import {outerRoad} from './outer-line.js'
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'

// 航空写真を参照し、夢洲東の倉庫、ヤード、外周道路を補う
export function port(scene,light,mobile){
  const site=new T.Group()
  scene.add(site)
  const wall=batch(site,light.material(7,null,[1,1,1])),prop=batch(site,light.material(5,null,[1,1,1]))
  const v=(x,y,z)=>new T.Vector3(x,y,z)
  let seed=9577
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const x=p=>311.12+2.7661*p,z=p=>-1033.64+2.772*p
  const color=[0x384658,0xa1453a,0x81352f,0x244054,0x56666c,0x988677,0xc1c3b9,0x1f5256]
  const roofs=[0xb1b4b7,0xaaa9a5,0x858f9a,0xbac4ca,0x8b9597]
  const ca=Math.cos,sa=Math.sin
  function yard(u,w,a){
    const c=ca(a),s=sa(a)
    return function(add,dx,dz,y,b,d,h,k){
      add(u+dx*c-dz*s,y,w+dx*s+dz*c,b,h,d,k,-a)
    }
  }
  const buildings=[
    [281,96,201,94,27,.65],[319,93,51,38,22,.63],[198,192,185,173,17,.657],
    [138,216,23,239,14,.678],[336,185,149,31,16,-.88],[393,191,92,24,12,.67],
    [164,365,138,96,35,.66],[117,451,85,57,19,.655],[168,477,53,78,16,.655],
    [162,559,96,61,22,.67],[121,540,115,55,13,.64],[80,510,128,66,12,.64],
    [114,598,133,21,6,.615],[279,256,74,16,12,.63],[406,243,111,18,9,.658],
    [210,255,71,16,6,-.89],[143,181,27,181,8,.644],[224,84,173,19,11,-.912],
    [134,400,66,19,9,.653],[181,73,61,54,12,.662],
  ]
  buildings.forEach(([X,Z,b,d,h,a],i)=>{
    // 南東の管理・供給処理棟と重なる仮の倉庫。後続の乱数は同じ順に消費する。
    const covered=(X===162&&Z===559&&b===96&&d===61)||(X===121&&Z===540&&b===115&&d===55)||(X===80&&Z===510&&b===128&&d===66)
    const put=covered||(X===138&&Z===216&&b===23&&d===239)?()=>{}:yard(x(X),z(Z),a)
    put(wall,0,0,h*.5,b,d,h,roofs[i%5])
    put(prop,0,0,h,b+1.6,d+1.6,.85,roofs[(i+3)%5])
    if(i===6){
      for(let row=-3;row<=3;row++){
        for(let j=-5;j<=5;j++)put(prop,j*11,row*11,h+1,10,9.8,1.08,0x485460)
      }
    }else{
      for(let f=0;f<Math.round(b*d/636);f++){
        const dx=rand()*(b-11)-b*.5+5.5,dz=rand()*(d-7)-d*.5+3.5
        put(prop,dx,dz,h+1.45,5+4*rand(),4.8,2.6,0xc7c7c4)
        put(prop,dx,dz,h+2.94,3.2,3.6,.38,0x666970)
      }
    }
    for(let f=-b*.45;f<b*.44;f+=9){
      put(prop,f,d*.5+.46,2.95,5,1,5.92,0x434751)
      if(rand()>.53)put(prop,f,d*.5+5,2.2,2.73,10,3.82,0xcaccce)
    }
  })
  // コンテナ列。東エントランスの外側にある護岸上に配置
  for(const [X,Z,n,m] of [[364,405,13,8],[302,507,7,3],[289,341,11,7],[393,254,8,5],[405,160,6,5],[237,416,7,4],[117,578,8,5]]){
    // カーボンリサイクルファクトリーとその手前の構内道路・駐車場を覆う仮の列。
    const put=X===117&&Z===578&&n===8&&m===5?()=>{}:yard(x(X),z(Z),-.896)
    for(let row=0;row<m;row++)for(let col=0;col<n;col++){
      if(rand()<(X===364?.12:.36))continue
      const length=(2.2+Math.floor(rand()*3))*2.6
      const dx=(col-(n-1)*.5)*12.7,dz=(row-(m-1)*.5)*11.8
      put(prop,dx,dz,length*.5,12.12,8.44,length,color[Math.floor(rand()*8)])
      if(!mobile&&rand()>.36)put(prop,dx,dz-2.99,length+.6,12.12,2.6,1.32,color[Math.floor(rand()*8)])
    }
  }
  const roads=[
    [[168,533],[162,517],[109,478],[88,460],[80,446],[80,430],[85,412],[166,313],[165,299],[102,250],[93,245],[82,255],[58,278],[38,282],[-78,261],[-107,275]],
    [[167,310],[262,191],[256,179],[198,137],[181,135],[102,240]],
    [[-115,9],[28,34],[118,56],[270,177],[282,180],[296,176],[383,48]],
    [[113,218],[194,113],[256,37],[383,48],[423,-4]]
  ]
  for(let [i,path] of roads.entries()){
    const spline=new T.CatmullRomCurve3(path.map(([a,b])=>v(x(a),0,z(b))))
    const length=spline.getLength(),steps=Math.floor(length/(mobile?28:18))
    const width=i?12:19
    for(let k=0;k<steps;k++){
      const p=spline.getPointAt(k/steps),q=spline.getPointAt((k+1)/steps)
      const mid=p.clone().lerp(q,.5),a=Math.atan2(q.z-p.z,q.x-p.x),l=p.distanceTo(q)
      // 外周道路の北端がリング内の歩道に入り込む区間。車等の乱数列は維持。
      const entersRing=i===0&&Math.min(Math.hypot(p.x,p.z),Math.hypot(q.x,q.z))-width*.5<337.2
      // 691〜693の売場と客席、関西館の敷地まで続く旧外周線。1-1〜1-4の範囲で
      // 仮の路面、車両、照明柱が店舗に重なる。乱数は消費して港側の並びを維持する。
      const inMarket=i===0&&mid.x>=117.87&&mid.x<=345.85&&mid.z>=-338.98&&mid.z<=-241.37
      // 南高架橋の置換区間。旧道路上の仮車両も同じ区間だけ除く。
      const southRamp=i===0&&mid.x>510&&mid.z> -251&&mid.z<356
      const put=entersRing||inMarket||southRamp||atCulvert(i,p,q)||outerRoad(i,p,q)?()=>{}:yard(mid.x,mid.z,a)
      put(prop,0,0,.025,l+.55,width,.117,0x545c63)
      put(prop,0,0,.108,l+.37,.32,.062,0xe5e2ce)
      for(let g of [-1,1]){
        put(prop,0,g*(width*.5-.29),.161,l+.3,.32,.24,0xb2aeab)
        if(rand()<.47){
          const shade=[0xf3efe9,0xd8dadd,0x445059,0x324761,0xffffff][Math.floor(5*rand())]
          const bus=rand()<.29,b=bus?10:4.48,d=bus?2.34:1.83
          put(prop,0,g*width*.22,1.12,b,d,bus?2.2:1.34,shade)
          put(prop,bus?0:-.16,g*width*.22,bus?2.32:1.73,bus?b-.44:2.85,d-.12,bus?1.11:.71,0x465369)
          put(prop,bus?0:-.16,g*width*.22,bus?2.94:2.14,bus?b:2.48,d-.12,.21,shade)
        }
      }
      if(k%2===0){
        put(prop,0,width*.5,5.7,.16,.16,11.36,0x696d70)
        put(prop,0,width*.5-1.42,11.4,.26,3.1,.25,0x8a939b)
      }
    }
  }
  // 西の連絡歩道と第2交通ターミナル。51357380では旧仮バス列は
  // 太陽光パネルと団体乗降場をまたぐ。乱数の順序を保ち仮車両だけ除外。
  for(let k=0;k<18*6;k++)rand()
  function atSecond(X,Z,r){
    const x=-.83236*(X+589.42)-.55424*(Z+286.1)
    const q=.55424*(X+589.42)-.83236*(Z+286.1)
    const northRoad=x> -224.5-r&&x< -197.63+r&&q>394-r&&q<811+r
    return northRoad||(x> -197.63-r&&x< -18+r&&q>430.32-r&&q<819.04+r)
  }
  for(let j=0;j<90;j++){
    const X=365*rand()-142,Z=-878+rand()*235
    const deep=rand()*18+8
    const y=rand()*1.2,w=6+rand()*16,h=2+rand()*4
    if(atSecond(X,Z,Math.hypot(w,deep)*.5))continue
    prop(X,y,Z,w,h,deep,[0x9a8e78,0xbbb49f,0xb3a893][j%3],-.2)
  }
  for(let j=0;j<21;j++){
    const X=rand()*386-141,Z=-863+rand()*207
    const turn=rand()*6
    if(atSecond(X,Z,3.6))continue
    const put=yard(X,Z,turn)
    put(prop,0,0,1.4,6.2,3,2.8,0xc78532)
    put(prop,.83,0,3.5,2.5,2.46,1.78,0x676966)
    put(prop,-2.6,0,6.4,1.13,.65,12,0xe7b23a)
  }
  wall.add();prop.add()
  return site
}
