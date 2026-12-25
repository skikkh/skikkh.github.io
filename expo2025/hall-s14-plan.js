// S14 コモンズ-D の平面。会期中の館内案内板（6月30日撮影）の図を、点群の外壁 47.47m × 65.4m に合わせる。
// 図の右が正面（南）、上が東。u は正面の西端から東へ、d は正面から奥（北）へ測る。
export const SITE={x:-231.47655,z:37.49115,nx:.0349979,nz:.9993874,w:47.4735,depth:65.36}
export const toWorld=(u,d)=>[SITE.x+u*SITE.nz-d*SITE.nx,SITE.z-u*SITE.nx-d*SITE.nz]
export const toLocal=(x,z)=>{
  const a=x-SITE.x,b=z-SITE.z
  return [a*SITE.nz-b*SITE.nx,-a*SITE.nx-b*SITE.nz]
}
// 図面の画素から館内座標へ。縦横の縮尺差は2.2%。
export const at=(x,y)=>[(706-y)*SITE.w/463,(859-x)*SITE.depth/652]
const many=list=>list.map(([x,y])=>at(x,y))
// 会期中に外開き90度で使われた両開き戸。西が入口、東が出口。
export const DOORS=[{u0:13.2,u1:16.21,way:'入口'},{u0:31.17,u1:34.18,way:'出口'}]
export const BAY=[16.76,30.78]
export const FLOOR=.016
export const names={
  palestine:['パレスチナ','Palestine'],mongolia:['モンゴル','Mongolia'],burkina:['ブルキナファソ','Burkina Faso'],
  congo:['コンゴ民主共和国','Democratic Republic of the Congo'],saotome:['サントメ・プリンシペ','Sao Tome and Principe'],
  tajikistan:['タジキスタン','Tajikistan'],antigua:['アンティグア・バーブーダ','Antigua and Barbuda'],liberia:['リベリア','Liberia'],
  marshall:['マーシャル','Marshall Islands'],eqguinea:['赤道ギニア','Equatorial Guinea'],bhutan:['ブータン','Bhutan'],
  guinea:['ギニア','Guinea'],cuba:['キューバ','Cuba'],mali:['マリ','Mali'],laos:['ラオス','Lao People’s Democratic Republic'],
  belize:['ベリーズ','Belize'],honduras:['ホンジュラス','Honduras'],togo:['トーゴ','Togo'],pakistan:['パキスタン','Pakistan'],
  nigeria:['ナイジェリア','Nigeria'],cameroon:['カメルーン','Cameroon'],madagascar:['マダガスカル','Madagascar'],
  southsudan:['南スーダン','South Sudan'],sudan:['スーダン','Sudan'],moldova:['モルドバ','Republic of Moldova']
}
// 案内板の一覧表。前がメインエリア、後ろがアイランドエリアの番号。
export const numbers={
  palestine:[53,53],mongolia:[54,54],burkina:[55,64],congo:[56,69],saotome:[57,65],tajikistan:[58,66],antigua:[59,67],liberia:[60,76],
  marshall:[61,60],eqguinea:[62,59],bhutan:[63,74],guinea:[64,75],cuba:[65,73],mali:[66,72],laos:[67,71],belize:[68,77],
  honduras:[69,57],togo:[70,58],pakistan:[71,55],nigeria:[72,56],cameroon:[73,62],madagascar:[74,63],southsudan:[75,61],sudan:[76,70],moldova:[77,68]
}
const east=(a,b)=>many([[a,254],[a,338],[b,338],[b,254]])
const west=(a,b)=>many([[a,694],[a,610],[b,610],[b,694]])
export const main={
  palestine:many([[336,254],[336,330],[397,338],[397,254]]),mongolia:east(397,457),burkina:east(457,517),congo:east(517,577),
  saotome:east(577,636),tajikistan:east(636,696),antigua:east(696,752),liberia:many([[752,254],[752,338],[806,328],[814,254]]),
  marshall:many([[336,694],[336,620],[397,612],[397,694]]),eqguinea:west(397,457),bhutan:west(457,517),guinea:west(517,577),
  cuba:west(577,636),mali:west(636,696),laos:west(696,752),belize:many([[752,694],[752,610],[806,618],[814,694]]),
  nigeria:many([[301,337],[370,362],[385,418],[301,418]]),pakistan:many([[301,418],[385,418],[403,475],[301,475]]),
  togo:many([[301,475],[403,475],[385,530],[301,530]]),honduras:many([[301,530],[385,530],[370,588],[301,613]]),
  cameroon:many([[518,384],[500,398],[484,430],[475,474],[484,518],[500,550],[518,564]]),
  southsudan:many([[518,384],[545,379],[572,378],[572,474],[518,474]]),moldova:many([[572,378],[600,378],[628,383],[628,474],[572,474]]),
  madagascar:many([[518,474],[572,474],[572,570],[545,569],[518,564]]),sudan:many([[572,474],[628,474],[628,565],[600,570],[572,570]])
}
const flip=list=>list.map(([x,y])=>[x,948-y])
const se={
  burkina:[[671,408],[671,390],[684,373],[710,370],[710,408]],saotome:[[710,370],[740,370],[740,408],[710,408]],
  tajikistan:[[740,370],[770,372],[784,382],[781,408],[740,408]],congo:[[671,408],[740,408],[740,433],[683,433]],
  moldova:[[683,433],[740,433],[740,454],[722,460],[700,454]],antigua:[[740,408],[781,408],[770,430],[740,454]]
}
const sw={mali:se.tajikistan,cuba:se.saotome,bhutan:se.burkina,sudan:se.moldova,guinea:se.congo,laos:se.antigua}
const oval=(cx,cy,left,top)=>{
  const list=[[cx,cy]]
  for(let i=0;i<=6;i++){
    const a=Math.PI/2*i/6
    list.push([cx+(left?-1:1)*34*Math.cos(a),(top?404:404)+(cy-404)+(top?-1:1)*(top?48:55)*Math.sin(a)])
  }
  return list
}
export const island={
  ...Object.fromEntries(Object.entries(se).map(([k,v])=>[k,many(v)])),
  ...Object.fromEntries(Object.entries(sw).map(([k,v])=>[k,many(flip(v))])),
  palestine:many(oval(440,404,true,true)),mongolia:many(oval(440,404,false,true)),nigeria:many(oval(440,404,true,false)),pakistan:many(oval(440,404,false,false)),
  honduras:many(oval(440,545,true,false).map(([x,y])=>[x,1090-y])),togo:many(oval(440,545,false,false).map(([x,y])=>[x,1090-y])),
  marshall:many(oval(440,545,true,true).map(([x,y])=>[x,1090-y])),eqguinea:many(oval(440,545,false,true).map(([x,y])=>[x,1090-y])),
  southsudan:many([[628,392],[645,399],[655,425],[659,453],[628,447]]),cameroon:many([[628,447],[659,453],[660,474],[659,494],[628,500]]),
  madagascar:many([[628,500],[659,494],[655,523],[645,547],[628,554]]),
  liberia:many([[819,254],[841,254],[841,323],[811,328]]),belize:many([[819,694],[841,694],[841,626],[811,620]])
}
export const STAGE={at:at(802,470),r:3.52}
export const DIRECTORY=at(802,498)
// 消火器の印と写真の柱から読んだ12.6m角の柱割。通路の中の柱は通行の障害になる。
export const COLUMNS=[11.15,23.73,36.35].flatMap(u=>[10.6,23.2,35.8,48.4].map(d=>[u,d]))
export const BACK={wall:at(277,474)[1],toilet:[at(0,463)[0],at(0,273)[0]]}
export const centre=list=>{
  let a=0,u=0,d=0
  for(let i=0;i<list.length;i++){
    const p=list[i],q=list[(i+1)%list.length],c=p[0]*q[1]-q[0]*p[1]
    a+=c;u+=(p[0]+q[0])*c;d+=(p[1]+q[1])*c
  }
  return [u/(3*a),d/(3*a)]
}
export const inside=(list,u,d)=>{
  let hit=false
  for(let i=0,j=list.length-1;i<list.length;j=i++){
    const p=list[i],q=list[j]
    if((p[1]>d)!==(q[1]>d)&&u<(q[0]-p[0])*(d-p[1])/(q[1]-p[1])+p[0])hit=!hit
  }
  return hit
}

// 通行判定。体の半幅を含めて5.5cm格子に焼き、歩行中は表を引くだけにする。
export function walkway(shapes,body=.2){
  const step=.055,u0=-.6,d0=-1.9,nu=Math.ceil((SITE.w+1.2)/step),nd=Math.ceil((SITE.depth+2.6)/step)
  const grid=new Uint8Array(nu*nd)
  const near=(p,a,b)=>{
    const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/l)):0
    return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)
  }
  for(const s of shapes){
    const pts=s.disc?[s.disc]:s.line||s.poly,r=(s.r||0)+body
    const lo=[0,1].map(i=>Math.min(...pts.map(p=>p[i]))-r),hi=[0,1].map(i=>Math.max(...pts.map(p=>p[i]))+r)
    const i0=Math.max(0,Math.floor((lo[0]-u0)/step)),i1=Math.min(nu-1,Math.ceil((hi[0]-u0)/step))
    const j0=Math.max(0,Math.floor((lo[1]-d0)/step)),j1=Math.min(nd-1,Math.ceil((hi[1]-d0)/step))
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      if(grid[j*nu+i])continue
      const p=[u0+i*step,d0+j*step]
      let hit=false
      if(s.disc)hit=Math.hypot(p[0]-s.disc[0],p[1]-s.disc[1])<r
      else if(s.line)hit=s.line.some((q,k)=>k&&near(p,s.line[k-1],q)<r)
      else hit=inside(s.poly,...p)||s.poly.some((q,k)=>near(p,q,s.poly[(k+1)%s.poly.length])<body)
      if(hit)grid[j*nu+i]=1
    }
  }
  const blocked=(u,d)=>{
    const i=Math.round((u-u0)/step),j=Math.round((d-d0)/step)
    return i<0||j<0||i>=nu||j>=nd||grid[j*nu+i]===1
  }
  return {blocked,grid,nu,nd,step,u0,d0}
}
// 戻り値は床の世界高、壁と什器は false、館の外は undefined。
export function floorLevel(way,x,z,eye){
  if(x<-236||x>-182||z<-32||z>41)return undefined
  if(Number.isFinite(eye)&&Math.abs(eye-1.67-FLOOR)>1.4)return undefined
  const [u,d]=toLocal(x,z)
  if(u<-.35||u>SITE.w+.35||d>SITE.depth+.35)return undefined
  if(d<-.02){
    // 開いた扉の間だけを外の舗装へつなぐ。扉の袖と軒下の他の面は既設の判定に任せる。
    for(const {u0,u1} of DOORS)if(u>u0-.3&&u<u1+.3&&d>-1.75){
      if(u<u0+.23||u>u1-.23)return d>-1.72?false:undefined
      return d>-1.05?0:undefined
    }
    return undefined
  }
  return way.blocked(u,d)?false:FLOOR
}
