import {guideBase,guideRib,guideMaterial} from './roof-guide.js'
// 東・北東・北。既存の会場座標では右が x、扉の正面から内周へ進む向きが z。
// frn:5020、steps、r2000 の対応面。h は床上面 + 既存通路と同じ 6 mm の仕上げ。
export const eastSites=[
  {id:1,zone:'東',x:332.917575,z:23.11905,a:.06936765,first:186,count:148,h:12.506,top:16.99,width:4.056,depth:3.508,sill:.054,
   start:22627,faces:496,area:110.40,side:-1,axis:5.15,join:4.20,drop:.076,half:.45,travel:13.2,wait:1.6,
   rails:[[[-1.51,.81],[-3.87,.79],[-3.99,-2.84],[-7.59,-2.73],[-7.5,.06],[-6.66,.04],[-6.53,4.25],[-6.06,18.91]],[[1.41,.98],[1.39,3.62],[-3.79,3.60],[-3.30,18.82]]]},
  {id:2,zone:'北東',x:277.304187,z:-185.813486,a:-.59035552,first:506,count:148,h:12.376,top:16.86,width:4.024,depth:3.489,sill:.054,
   start:42387,faces:504,area:112.33,side:1,axis:5.50,join:4.29,drop:.076,half:.45,travel:13.3,wait:1.7,
   rails:[[[1.534,.86],[4.22,.86],[4.34,-2.76],[7.96,-2.64],[7.87,.15],[7.02,.13],[6.88,4.34],[6.39,19]], [[-1.38,.97],[-1.38,3.64],[4.14,3.64],[3.63,18.91]]]},
  {id:3,zone:'北',x:-2.041187,z:-333.67489,a:-1.57692318,first:334,count:86,h:11.636,top:15.935,width:4.008,depth:3.498,sill:.016,
   start:43311,faces:508,area:99.41,side:1,axis:5.16,join:4.17,drop:.081,half:.487,travel:13.1,wait:1.4,
   rails:[[[.777,.81],[3.84,.81],[3.96,-2.97],[7.34,-2.86],[7.25,.11],[6.62,.09],[6.49,4.21],[6.01,19.08]],[[-1.223,.81],[-3.12,.81],[-3.03,3.54],[3.86,3.54],[3.36,19]]]}
]
const clamp=x=>Math.min(1,Math.max(0,x))
// r5020 の上面。3号機の370、371面は戸口から床まで一続きの勾配。
export const sillHeight=(b,d)=>b.sill*clamp(b.id===3?1-d/.703:(.567-d)/.2)
const deckY=(b,d)=>b.h-b.drop*clamp((d-b.join)/14.66)
const path=(b,d)=>b.side*(b.axis-.032*(d-b.join))
export function eastHall(b,u,d,level){
  const x=u*b.side
  if(d>=.24&&d<1.28&&u>-.46&&u<(b.id===3?.56:.88))return level(b,b.h,d)
  if(d>=1.28&&d<3.19&&x>(b.id===3?-2.61:-1.05)&&x<b.axis+.83)return b.h
  const gap=Math.abs(u-path(b,d))
  if(d>=3.19&&d<19.32&&gap<1.02)return deckY(b,d)
  if(d> -3.2&&d<4.3&&x> -3.35&&x<7.35)return false
  if(gap<1.8&&d>3.1&&d<18.99)return false
}

// 京都エレベータ gnSnvSkFMsg の各号機の閉まり切りから次の開扉、別撮影の上りと照合。
// かご呼出しの制御と歩行は既存と共通。開口率は戸先の隙間の比率。
// 4〜6号機の有孔板を通る窓や左右一対の正面操作盤は使わない。
export function eastCycle(b,curve){
  return {travel:b.travel,levelTime:b.wait,delay:1.8,hold:9.6,openingTime:2.1,closingTime:2.3,
    open:t=>curve(t,[[0,0],[.35,.06],[.78,.34],[1.16,.66],[1.57,.9],[2.1,1]]),
    close:t=>curve(t,[[0,1],[.35,.93],[.75,.71],[1.13,.46],[1.55,.21],[1.91,.07],[2.3,0]])}
}

const steel=0xadb1b3,dark=0x22262a,black=0x111417,skin=0xc9c9c5,glassTint=0xb8cdd1,wall=0xbdbebc
function landingDeck(b,steps,s,V,guide){
  const p=steps.attributes.position,idx=steps.index
  const read=k=>{
    const i=idx.getX(k),x=p.getX(i)-b.x,z=p.getZ(i)-b.z
    // timber.dat で量子化された乗場の平坦部を設計高に戻す（各基0.16 mm以内）。
    const d=-x*b.c-z*b.s,y=p.getY(i)+.006
    return V(z*b.c-x*b.s,d<b.join+.2&&Math.abs(y-b.h)<.0002?b.h:y,d)
  }
  let area=0
  for(let j=3*b.start;j<3*(b.start+b.faces);j+=3){
    const tri=[read(j),read(j+1),read(j+2)]
    if(tri.some(a=>a.y<b.h-.087||a.y>b.h+.002))continue
    const n=tri[1].clone().sub(tri[0]).cross(tri[2].clone().sub(tri[0]))
    if(Math.abs(n.y)<.99*n.length()||n.lengthSq()<1e-10)continue
    area+=Math.abs(n.y)/2
    s.top(tri,0xd8cfc1,8)
  }
  if(Math.abs(area-b.area)>.45)throw Error('東側の乗場形状を再照合してください')
  const at=(x,z,h=0)=>V(x,deckY(b,z)+h,z)
  const post=(x,z)=>{
    s.box(x,deckY(b,z)+.575,z,.05,1.15,.047,steel,1)
    s.box(x,deckY(b,z)+.008,z,.115,.016,.095,steel,1)
  }
  // 既存の金網は全て維持し、各号機の実際の折れ点と縦材に沿わせる。
  for(const points of b.rails){
    let last
    for(const [x,z] of points){
      post(x,z)
      if(last){
        const [a,d]=last,n=Math.round(Math.hypot(x-a,z-d)/1.2)
        for(let j=1;j<n;j++)post(a+(x-a)*j/n,d+(z-d)*j/n)
        for(const [h,r] of [[.68,.014],[.84,.019],[1.15,.016]])s.bar(at(a,d,h),at(x,z,h),r,steel)
      }
      last=[x,z]
    }
  }
  // 屋上の端部。柱間の長い列は既存のまま。
  const turn=b.id===3?1.60:2.12,start=path(b,turn)-b.side*.37
  function tiles(x,z,u,d,skew=false){
    const len=Math.hypot(u-x,d-z),n=Math.round(len/.3)
    const spot=(j,k,h)=>{
      // 3号機の斜めの短片は敷居と角の両端で水平に切り揃える。
      const v=z+(d-z)*j/n+(skew?0:(u-x)*k/len)
      return at(x+(u-x)*j/n-(skew?1:(d-z)/len)*k,v,h+sillHeight(b,v))
    }
    for(let j=0;j<n;j++){
      const stripe=(r,k,h,t)=>{
        const a=j+.006,c=j+.994
        const cap=y=>[spot(a,k-r,y),spot(c,k-r,y),spot(c,k+r,y),spot(a,k+r,y)]
        const top=cap(h)
        guide.top(top,t,0)
        if(d<=turn){
          const base=cap(k?.006:0)
          for(let m=0;m<4;m++){
            const n=(m+1)%4
            guide.top([base[m],base[n],top[n],top[m]],k?0xd8a957:0xb78444,0)
          }
        }
      }
      stripe(.148,0,.006,guideBase)
      for(const k of [-.108,-.036,.036,.108])stripe(.009,k,.011,guideRib)
    }
  }
  // 1号機 NkoOpBy0paI 0:28、0:36。2・3号機 gnSnvSkFMsg 2:39、2:47。
  // 部材の高さは歩行と同じ断面から取り、傾斜が変わる位置で板を分ける。
  const north=b.id===3,center=north?.44:.56,bend=north?.525:center
  const surface=(x,z,h)=>at(x,z,h+sillHeight(b,z))
  function dots(x,z,rows=5){
    const a=z-rows*.03+.002,c=z+rows*.03-.002
    const plate=(lo,hi)=>{
      const p=(side,d,h)=>surface(x+side*.148,d,h)
      const top=[p(-1,lo,.006),p(-1,hi,.006),p(1,hi,.006),p(1,lo,.006)]
      guide.top(top,guideBase,0)
      for(let j=0;j<4;j++){
        const v=top[j],w=top[(j+1)%4]
        guide.top([v,w,surface(w.x,w.z,0),surface(v.x,v.z,0)],0xb78444,0)
      }
    }
    if(!north&&a<.367&&c>.367){plate(a,.367);plate(.367,c)}
    else plate(a,c)
    for(let i=-2;i<=2;i++)for(let j=0;j<rows;j++){
      const u=x+i*.06,d=z+(j-(rows-1)/2)*.06
      const ring=(r,h)=>Array.from({length:6},(_,k)=>surface(u+r*Math.cos(k*Math.PI/3),d+r*Math.sin(k*Math.PI/3),h))
      const lo=ring(.012,.006),hi=ring(.007,.011)
      for(let k=0;k<6;k++){
        const n=(k+1)%6
        guide.top([lo[k],lo[n],hi[n],hi[k]],0xd8a957,0)
      }
      guide.top(hi.slice(0,4),guideRib,0)
      guide.top([hi[0],...hi.slice(3)],guideRib,0)
    }
  }
  for(const side of [-1,1])dots(center+.15*side,north?.413:.337)
  dots(center,north?.623:.517,north?2:1)
  if(b.id===1)dots(center,.664,3)
  tiles(center,b.id===1?.754:north?.71:.574,bend,turn-.45,north)
  for(const z of [turn-.30,turn])for(const x of [bend,bend+b.side*.30])dots(x,z)
  // RU-in33 で確認した3号機の横断路側の曲がり角。
  if(north)for(const z of [turn,turn+.30])for(const x of [start,start-.30])dots(x,z)
  tiles(start,turn+(north?.45:.15),path(b,18.78)-b.side*.37,18.78,north)
  tiles(north?start-.45:start+b.side*.15,turn,bend+b.side*.45,turn)
}

export function eastBank(root,b,mat,glass,steps,{batch,group,label,leaf,V},light){
  const w=b.half,W=b.width/2,D=b.depth,H=b.top-.15,F=b.id===3?-.5:-.6
  const fixed=batch(),clear=batch(),g=group(root,'昇降路')
  const tiles=batch()
  landingDeck(b,steps,fixed,V,tiles)
  tiles.add(g,guideMaterial(light),b.id+'号機の誘導面')
  const labels=[]
  function display(parent,x,y,z,a,width,height,type){
    const {c,map}=label(parent,x,y,z,width,height,a,128,160)
    labels.push({c,map,type})
  }
  const door=(parent,side,z,inside)=>{
    const moving=leaf(parent,mat,glass,side,z,inside,w)
    // 閉扉時に外光が抜けないよう、戸袋の内側まで戸板を重ねる。
    const trim=batch()
    trim.box(side*(w+.013),1.05,0,.026,2.10,.035,dark)
    trim.add(moving,mat,'戸袋側の重なり')
    return moving
  }
  function hall(y,upper){
    const entry=group(g,upper?'2階乗場':'1階乗場')
    entry.position.y=y
    const face=F+.21
    const pair=[]
    for(const side of [-1,1]){
      pair.push(door(entry,side,face,false))
      fixed.box(side*(w+.775)/2,y+1.05,(face+.035)/2,.775-w,2.10,-face-.035,steel,1)
      fixed.box(side*(w+.008),y+1.05,face+.026,.016,2.10,.016,dark)
      fixed.box(side*.79,y+1.15,face/2,.03,2.30,-face,dark,1)
    }
    fixed.box(0,y+2.2,face/2,1.55,.2,-face,steel,1)
    fixed.box(0,y+2.09,face+.02,2*w,.02,.026,dark)
    fixed.box(.63,y+1.18,.004,.135,1.42,.008,steel,1)
    display(entry,.63,1.77,.01,0,.11,.245,'乗場')
    for(const height of [.91,1.25]){
      fixed.bar(V(.63,y+height,.008),V(.63,y+height,.018),.03,black)
      for(const side of [-1,1]){
        const a=upper?-1:1
        fixed.bar(V(.63,y+height+.011*a,.02),V(.63+side*.013,y+height-.009*a,.02),.0028,0xffb378,5)
      }
    }
    const lip=upper?(b.id===3?0:.367):.05,end=upper?(b.id===3?.703:.567):.25
    // 3号機の幅200 mmの柵の簡略形状内は、実写の黄帯を支える鋼板を縦材の内側まで。
    const left=upper?(b.id===3?-1.023:-1.307):-.77,right=upper?(b.id===3?.753:1.33):.77
    fixed.box((left+right)/2,y-.032,(lip+F)/2,right-left,.064,lip-F,steel,1)
    const base=upper?b.h:0
    fixed.top([V(left,y,lip),V(right,y,lip),V(right,base,end),V(left,base,end)],steel,1)
    for(const d of [face-.045,face+.03,F+.065])fixed.box(0,y+.0008,d,2*w,.0016,.009,black)
    if(upper){
      for(const [[a,d]] of b.rails){
        const x=b.id===3?a:Math.sign(a)*1.38,l=b.id===3?1.07:.92
        fixed.box(x,b.h+.575,.035,.048,1.15,.046,steel,1)
        for(const v of [.68,.84,1.15]){
          fixed.bar(V(x,b.h+v,.035),V(x,b.h+v,l),.016,steel)
          if(a!==x)fixed.bar(V(x,b.h+v,d),V(a,b.h+v,d),.016,steel)
        }
      }
      fixed.box(0,b.h+(b.id===3?2.169:2.399),b.id===3?.26:.477,b.id===3?1.46:4.024,b.id===3?.05:.15,b.id===3?.52:.954,dark,1)
    }
    return pair
  }
  const lower=hall(.008,false),upper=hall(b.h+b.sill,true)
  for(const side of [-1,1]){
    for(const z of [-.11,-D+.12])fixed.box(side*(W-.11),H/2,z,.15,H,.17,dark,1)
    fixed.box(side*(W-.04),H/2,-D/2,.06,H,.075,dark,1)
    clear.box(side*(W-.01),H/2,-D/2,.012,H,D,glassTint)
    clear.box(side*(W+.805)/2,H/2,-.07,W-.805,H,.012,glassTint)
    fixed.box(side*.815,H/2,-.079,.048,H,.058,dark,1)
    fixed.box(side*.68,H/2,-D+.03,.05,H,.055,dark,1)
    fixed.box(side*1.36,H/2,-1.69,.082,H,.12,steel,1)
  }
  // 点群の横材。扉窓の正面は透明な区画。
  for(const y of [.095,2.85,5.85,8.85,b.h-.16,b.h+2.50,H-.1]){
    for(const side of [-1,1])fixed.box(side*(W-.11),y,-D/2,.14,.144,D-.2,dark,1)
    fixed.box(0,y,-D+.095,b.width-.18,.144,.143,dark,1)
    if(y>.1)fixed.box(0,y,-.1,b.width-.18,.144,.143,dark,1)
  }
  clear.box(0,H/2,-D,b.width,H,.016,glassTint)
  for(const [lo,hi] of [[2.31,b.h],[b.h+b.sill+2.30,H]])clear.box(0,(lo+hi)/2,-.07,1.61,hi-lo,.012,glassTint)
  fixed.box(0,H+.075,-D/2,b.width,.15,D,dark,1)
  fixed.add(g,mat,'乗場枠・外周鉄骨・屋上連絡路')
  clear.add(g,glass,'昇降路の外周ガラス')

  // 背面は腰壁の上の一枚窓。左右側壁では中央の副操作盤を窓で挟む。
  const car=group(root,'かご'),s=batch(),p=batch(),A=1.026,L=2.02
  const front=F-.073,back=front-L,mid=(front+back)/2
  const doors=[-1,1].map(side=>door(car,side,F-.034,true))
  // かご内から右の縦窓に見える注意表示。3基とも同じ側に確認。
  const warning=label(doors[0],-w*.5,1.235,-.009,.084,.119,Math.PI,128,180)
  {
    const {c,map,mesh}=warning
    mesh.material.side=2
    c.fillStyle='#f3f3e8';c.fillRect(0,0,128,180)
    c.fillStyle='#273839';c.font='bold 25px sans-serif';c.fillText('注意',70,25)
    c.strokeStyle='#444846';c.lineWidth=5
    c.beginPath();c.moveTo(54,127);c.lineTo(43,92);c.lineTo(54,100);c.lineTo(56,69);c.lineTo(79,69);c.lineTo(80,107);c.lineTo(73,127);c.stroke()
    c.strokeStyle='#b63138';c.lineWidth=6
    c.beginPath();c.arc(64,96,44,0,Math.PI*2);c.stroke()
    c.beginPath();c.moveTo(32,64);c.lineTo(96,128);c.stroke()
    map.needsUpdate=true
  }
  s.box(0,-.065,(back+F)/2,2*A,.13,F-back,0xe2ded2,4)
  s.box(0,2.266,mid,2*A,.072,L,black)
  s.box(0,2.222,mid,2*A-.05,.016,L-.055,0xfffbef,2)
  s.box(0,2.156,front-.015,2*A,.112,.03,skin,1)
  s.box(0,2.094,front-.018,2*w,.012,.035,dark)
  for(const side of [-1,1]){
    s.box(side*(A+w)/2,1.05,front-.015,A-w,2.10,.03,steel,1)
    s.box(side*(w+.003),1.044,front-.015,.008,2.088,.032,steel,1)
  }
  function windows(side){
    const length=side?L:2*A
    const panel=(u,y,width,height,depth,color,kind,offset=0,layer=s)=>{
      if(side)layer.box(side*(A-offset),y,mid+u,depth,height,width,color,kind)
      else layer.box(u,y,back+offset,width,height,depth,color,kind)
    }
    panel(0,.469,length,.938,.033,wall,0)
    panel(0,2.146,length,.134,.033,wall,0)
    panel(0,.034,length,.068,.007,steel,1,.019)
    panel(0,.807,length-.184,.105,.046,steel,1,.064)
    for(const u of [0,.44*length,-.44*length])panel(u,.805,.047,.057,.051,steel,1,.038)
    const spans=side?[[-.615,.472],[.615,.472]]:[[0,1.20]]
    let end=-length/2
    for(const [u,width] of spans){
      const left=u-width/2,right=u+width/2
      panel((end+left)/2,1.5085,left-end,1.141,.033,wall,0)
      for(const x of [left+.011,right-.011])panel(x,1.5085,.022,1.141,.038,steel,1)
      for(const y of [.948,2.069])panel(u,y,width-.044,.02,.038,steel,1)
      for(const x of [left+.025,right-.025])panel(x,1.5085,.006,1.106,.018,black)
      for(const y of [.962,2.055])panel(u,y,width-.044,.008,.018,black)
      panel(u,1.5085,width-.044,1.101,.008,glassTint,0,0,p)
      end=right
    }
    panel((end+length/2)/2,1.5085,length/2-end,1.141,.033,wall,0)
  }
  for(const side of [-1,0,1])windows(side)
  // かご内から右の主盤。黒い階ボタン、緑の開ボタン、黄の通話ボタン。
  const x=-(A+w)/2,z=front-.046
  s.box(x,1.105,z+.008,.275,2.19,.018,steel,1)
  display(car,x,1.987,z-.003,Math.PI,.141,.18,'主盤')
  s.box(x,1.423,z-.004,.128,.005,.004,black)
  s.box(x-.013,1.342,z-.004,.118,.038,.005,dark)
  const idPlate=label(car,x,1.866,z-.003,.154,.043,Math.PI,260,72)
  idPlate.c.fillStyle='#72716d';idPlate.c.fillRect(0,0,260,72)
  idPlate.c.fillStyle='#fcfbec';idPlate.c.font='bold 31px sans-serif'
  idPlate.c.fillText('24名  1600kg',130,36)
  idPlate.map.needsUpdate=true
  s.box(x,.606,z-.003,.164,.287,.009,wall,1)
  function key(o,n,u,f){
    const at=(du,h,k)=>o.clone().addScaledVector(n,k).addScaledVector(u,du).add(V(0,h,0))
    s.bar(o,at(0,0,.007),.025,steel)
    s.bar(at(0,0,.007),at(0,0,.011),.021,f===0?0xfac14b:f===-1?0x19c58c:black,5)
    const line=(a,b,c,d)=>s.bar(at(a,b,.012),at(c,d,.012),.00175,f?0xffece1:black,f>0?5+f:5)
    if(f===1){line(0,-.01,0,.01);line(-.005,.006,0,.01)}
    if(f===2){
      line(-.006,.008,0,.011);line(0,.011,.006,.008);line(.006,.008,-.006,-.01);line(-.006,-.01,.007,-.01)
    }
    if(f<0)for(const r of [-1,1])for(const y of [-1,1])line(r*(f===-1?.012:.002),0,r*(f===-1?.002:.012),y*.008)
  }
  const main=(dx,y,f)=>key(V(x-dx,y,z-.004),V(0,0,-1),V(-1,0,0),f)
  main(-.035,1.342,0);main(0,1.001,1);main(0,1.096,2);main(-.04,.906,-1);main(.04,.906,-2)
  for(const side of [-1,1]){
    const u=side*(A-.03)
    s.box(u,1.047,mid,.027,.293,.75,steel,1)
    s.box(u-side*.015,1.148,mid,.008,.096,.75,dark)
    display(car,u-side*.021,1.148,mid,-side*Math.PI/2,.167,.072,'副盤')
    // 左右の副盤は正面から読んだ順を保つ。
    const aux=(v,y,f)=>key(V(u-side*.018,y,mid+side*v),V(-side,0,0),V(0,0,side),f)
    aux(-.311,.963,0);aux(-.116,1.043,1);aux(.113,1.043,2);aux(.182,.967,-1);aux(.267,.967,-2)
  }
  s.add(car,mat,'腰壁・平手すり・主盤と副盤・白色床・天井')
  p.add(car,glass,'背面一窓・左右側窓')
  let previous=-1
  function displayState(floor,dir){
    if(floor*10+dir===previous)return
    previous=floor*10+dir
    for(const {type,c,map} of labels){
      const side=type==='副盤',large=type==='主盤'
      c.fillStyle=large?'#282e38':'#0d1017';c.fillRect(0,0,128,160)
      c.fillStyle=large?'#e2ecfa':'#ff893d'
      c.font=side?'bold 126px sans-serif':'bold 73px sans-serif'
      c.fillText(String(floor),side?92:64,side?87:94)
      if(dir){
        const cy=side?80:29,cx=side?33:64
        c.beginPath();c.moveTo(cx,cy-dir*16)
        c.lineTo(cx-20,cy+dir*13);c.lineTo(cx+20,cy+dir*13);c.fill()
      }
      map.needsUpdate=true
    }
  }
  return {lower,upper,car:{g:car,doors,display:displayState}}
}
