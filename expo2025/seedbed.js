import {sitePlants} from './ext-b-solar-ground.js'
import {railPlanting} from './woods-ascent.js'
import {trimSkyRamp} from './roof-ramp-trim.js'
import {islandLawn} from './ext-lawn-island.js'
import {restLawn} from './group-rest-lawn.js'
import {walletLawn} from './ext-d-wallet-lawn.js'
import {plantGarden} from './ext-d-plant-garden.js'
import {forestGarden} from './ext-d-forest-paths.js'
import {eastGarden} from './ext-d-east-rocks.js'
import {forecourtPaint} from './ext-f-commons-floor.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {scrub} from './ext-west-scrub.js'
import {seaWastePlants} from './ext-mobility-ground.js'
import {windTufts} from './ext-wind-beds.js'
import {bamboo} from './ext-common-s-bamboo.js'
import {parted,thicket} from './ext-common-s-thicket.js'
import {pineGrove} from './ext-common-s-trees.js'
import {palmGrove} from './ext-common-s-palm.js'
import {featherGrove} from './ext-common-s-feather.js'
import {plazaShrubs} from './ext-common-s-plaza.js'
import {swissGarden} from './ext-common-s-swiss.js'
import {gapBeds} from './ext-common-s-gaps.js'
import {lowIsles,lowBeds} from './ext-common-s-lawn-isle.js'
import {cityBeds} from './ext-common-s-city-bed.js'
import {gasBeds} from './ext-common-s-gas-bed.js'
import {lawnPlot,wedgeBeds} from './ext-common-s-two-plots.js'
import {isleCells,isleBBeds} from './ext-common-s-b-isles.js'
import {rockCells,rockBeds} from './ext-common-s-rock-beds.js'
import {gateCells,gateBeds,clearPots} from './ext-common-s-gate-isles.js'
import {gateBedCells,gateStray,plazaBeds} from './ext-common-s-gate-beds.js'
import {nomoFoot,cornerCells} from './ext-common-s-nomo-foot.js'
import {electricCells,electricBeds} from './ext-common-s-electric-beds.js'
import {shoreGrass} from './ext-common-s-shore.js'
import {westCells,westBeds} from './ext-common-s-electric-west.js'
import {quayPines,quayPlants} from './ext-quay-beds.js'
import {plantBeds} from './ext-common-s-bed.js'
import {turfTuft,turfRows,turfFar,longTuft,turfTop} from './ext-common-s-turf.js'
import {shortLawn} from './ext-common-s-lawn.js'
import {fan,one,wrapSphere} from './ext-common-s-fan.js'
import {longTuftFar} from './ext-common-s-turf.js'
import {courtPlants} from './ext-common-s-court.js'
import {southeastPlants} from './ext-common-s-southeast.js'
import {miraiLawns} from './ext-common-s-mirai-lawn.js'
import {miraiBerm} from './ext-i-mirai-berm.js'
import {solarVerge} from './ext-common-s-verges.js'
import {roadsidePlants} from './ext-common-s-roadside.js'
import {nttPlants} from './ext-common-s-ntt.js'
import {ledgePlants} from './ext-common-s-ledge.js'
import {islePlants} from './ext-common-s-isle.js'
import {nomoPlants} from './ext-common-s-nomo.js'
import {arenaPlants} from './ext-common-s-arena.js'
import {arenaEastPlants} from './ext-common-s-arena-east.js'
import {southLot} from './ext-common-s-southlot.js'
import {outerVerge} from './ext-common-s-north.js'
import {lowApproach} from './east-approach.js'
import {bedGround} from './ext-r-blooms.js'
import {lawnHeight,lawnTiles,roofPlant,roofBlue,roofThin,roofBand} from './ext-r-roof-bands.js'
import {arenaTurf} from './arena-verge.js'
import {stoneBorders} from './venue-stone-borders.js'
import {extendVerges} from './venue-verges.js'
import {forestWalk} from './ext-g-forest-walk.js'
import {electricityTurf} from './electricity-visit.js'
import {playGravel,playSoil,playHedge} from './playground-gravel.js'
import {playgroundBed} from './playground-bed.js'
import {guideBed} from './east-guide-bed.js'
import {restCage} from './ext-g-small.js'
import {monacoSoil} from './monaco-palms.js'
import {schoolStones} from './school-border.js'
import {womenBedOverlap} from './women-garden.js'
import {fitGravel,dateGravel} from './banks.js'
import {bedGravel} from './ext-common-bed-gravel.js'
import {fillStock,blendStock} from './collar.js'
import {domeBeds} from './ext-dome-yard.js'
import {clearCourt} from './ext-common-s-saudi-west.js'
import {mergeSoils,repaveBeds,bedGrass,wellGrass,lush} from './venue-grass.js'
import {fitParkFoliage,prepareCanyon,treeWells} from './park-seats.js'
import {avenuePaving,avenueSoil} from './avenue-beds.js'
import {nordicFront} from './ext-g-nordic-wall.js'
import {linkGrass,linkBed,edgeTiles} from './roof-links.js'
import {civilFloor,civilTurf} from './ext-g-civil.js'
// トイレ4の手洗い前。植込みの推定範囲に含まれた床のみ対象。
function clayFloor(x,z){
  if(x< -240||x> -234||z< -267||z> -260)return false
  const a=x+241.128207,b=z+282.416934
  const u=(.026356506*a+.017168276*b)/.000989415
  const v=(.026356506*b-.017168276*a)/.000989415
  return u>397&&u<475&&v>386&&v<523
}
import {rootbed,bankFinish} from './rootbed.js'
import {bankFar,bankLeaf} from './ext-common-s-bank.js'
import {cellPlot} from './ext-cell-concrete.js'
import {bankCover} from './shore.js'
import {nomoSand} from './ext-i-grounds.js'
import {nomoLawn,nomoBare} from './ext-common-s-nomo-lawn.js'
import {nttClear,edgePlants} from './ext-i-ntt-lawn.js'
import {eastVerge} from './ext-arena-east.js'
import {dutchBed} from './ext-f-dutch-bed.js'
import {studioBed,studioShrubs} from './ext-f-studio-side.js'
import {hillGrass} from './ext-f-hungary-hill.js'
import {polandBed} from './ext-f-poland-court.js'
import {fillInterior,fillWoods,openBeds,ringEdge,turfLawns} from './bed-interior.js'
import {miraiBeds,miraiGarden} from './ext-mirai-garden.js'
import {futureBeds} from './ext-common-q-future-vendor.js'
import {rows as binRows,binBeds} from './ext-common-q-bins.js'
import {spots as taps} from './ext-common-q-fountain.js'
import {tapSide} from './ext-common-q-tap-side.js'
// 位置と層の高さは断面集計。葉数・個体ごとの向き・色・遮蔽の幅は描画近似。
import * as T from './lib/three.module.min.js'
import {sandBeds} from './ext-c-forest-sand.js'
import {unpack} from './data.js'
import {discardBuffer} from './static-memory.js'
import {coolBeds,coolLawn} from './ext-cool-spot.js'
import {air,shade,wrap} from './light.js'

const N=40, bytes=4*N*N
const key=(i,j)=>i+j*4096
const tile=x=>Math.floor(x/8)
// 内部状態を符号付き32ビットに保ち、出力時だけ符号なしに戻す。次の imul の入力ビットは同じ。
const random=s=>()=>((s=(Math.imul(1664525,s)+1013904223)|0)>>>0)/4294967296
const tau=2*Math.PI

// 東・南東。実測から外れた幹の補完、照明柱、鉢の下の舗装だけ。Z、X始端・終端の20cm格子。
function eastSouthPaving228(mark){
  const bands=[
    [500,739,740],[501,738,739],[502,739,739],[503,739,739], // 5629
    [571,865,867],[572,865,867],[573,864,864],[573,867,867],[574,864,864],[574,867,868],[575,864,867],[576,866,866], // 5634
    [587,601,601],[588,600,604],[589,600,604],[590,600,604],[591,601,603], // 5643
    [543,1655,1655],[544,1654,1654],[545,1651,1653],[546,1651,1654],[547,1650,1655],[548,1650,1655],[549,1649,1655], // 5680
    [605,809,813],[606,809,813],[607,809,813],[608,810,812], // 5690
    [675,807,811],[676,807,811],[677,808,810], // 5706
    [810,925,928],[811,925,929],[812,925,930],[813,926,929],[814,926,929],[815,927,928], // 5761
  ]
  for(const [v,u0,u1] of bands)for(let u=u0;u<=u1;u++)mark(u,v)
}

// 06OC95991A/C・95992A。鉢と柱を地表の補間から独立させ、接地位置を近景・遠景で共用する。
function eastSouthDetails228(T,scene,light,nav){
  const ground=nav.park.ground,limits=[],rnd=random(2285680)
  let pos=[],rgb=[],tri=[]
  function point(x,y,z,c,s=1){
    pos.push(x,y,z)
    rgb.push(Math.min(255,(c>>>16)*s+.5|0),Math.min(255,((c>>>8)&255)*s+.5|0),Math.min(255,(c&255)*s+.5|0))
    return pos.length/3-1
  }
  function mesh(name,mat){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    g.setIndex(tri)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    const m=new T.Mesh(g,mat)
    m.name=name
    scene.add(m)
    pos=[];rgb=[];tri=[]
  }
  // 周方向に滑らかな面と、縁・土・底のかどを分ける。輪郭は下から上、内側へたどる。
  function profile(x,y,z,n,steps){
    for(let k=1;k<steps.length;k++){
      const [r,h]=steps[k-1],[R,H,c,brightness=1]=steps[k]
      const start=pos.length/3
      for(let j=0;j<n;j++){
        const a=tau*j/n,u=Math.cos(a),v=Math.sin(a)
        point(x+r*u,y+h,z+r*v,c,brightness)
        if(R>0)point(x+R*u,y+H,z+R*v,c)
      }
      if(!R){
        const q=point(x,y+H,z,c)
        for(let j=0;j<n;j++)tri.push(start+j,q,start+(j+1)%n)
      }else for(let j=0;j<n;j++){
        const a=start+j*2,b=start+((j+1)%n)*2
        tri.push(a,a+1,b,b,a+1,b+1)
      }
    }
  }
  function box(x,y,z,w,h,d,ang,c){
    const C=Math.cos(ang),S=Math.sin(ang)
    const corners=[]
    for(const a of [-1,1])for(const b of [-1,1])for(const e of [-1,1]){
      const u=a*w/2,v=e*d/2
      corners.push([x+C*u-S*v,y+b*h/2,z+S*u+C*v])
    }
    for(const face of [[0,1,3,2],[4,6,7,5],[2,3,7,6],[0,4,5,1],[1,5,7,3],[0,2,6,4]]){
      const i=pos.length/3
      for(const j of face)point(...corners[j],c,j&2?1:.8)
      tri.push(i,i+1,i+2,i,i+2,i+3)
    }
  }
  const matte=light.material(5,null,[1,1,1],true)
  matte.side=T.DoubleSide
  // Chowa-21、22。白い日傘の横の円盤灯。円筒脚だけを目印に島の高木をここへ移さない。
  {
    const x=120.425,z=117.89,y=ground(x,z),iron=0x34383f
    profile(x,y,z,20,[[.161,-.018],[.161,.032,iron],[.126,.041,0x494c51],[.096,2.73,iron,.76],
      [.086,2.757,0x494d50],[.073,5.511,iron],[.042,5.59,iron],[.042,5.84,0x55595e]])
    // 笠と光る面は四角い形で ext-common-q-disc-lamp.js が描く。
    const angle=Math.atan2(.836,-.548)
    box(x+.132,y+1.445,z-.181,.224,.517,.255,angle,0x3a3b42)
    box(x+.196,y+1.446,z-.283,.018,.463,.231,angle,0x64666c)
    box(x-.234,y+4.485,z+.355,.873,.025,.024,angle,iron)
    for(const s of [.183,.737])box(x-.548*s,y+4.448,z+.836*s,.009,.066,.009,angle,0x565b60)
    limits.push([x,z,.162])
    mesh('東南・日傘横の円盤灯と幟',matte)
  }
  // 植木鉢の底の絞り、胴、返しと実際に下がった用土面。貫通する幹は既存の株。
  function pot(x,z,r,h,c){
    const y=ground(x,z)
    profile(x,y,z,20,[[r*.66,-.019],[r*.66,.022,0x303132],[r*.78,.039,c,.43],
      [r*.925,h*.25,c,.67],[r,h-.017,c,.9],[r-.007,h,c],[r-.026,h,c,1.18],
      [r-.034,h-.058,c,.83],[0,h-.058,0x392e26,.76]])
    limits.push([x,z,r])
    return y+h-.058
  }
  function branch(a,b,r,c){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const u=new T.Vector3(v.y,-v.x,0).normalize(),t=new T.Vector3().crossVectors(v,u)
    const k=pos.length/3
    for(let j=0;j<5;j++){
      const w=u.clone().multiplyScalar(Math.cos(j*tau/5)*r).addScaledVector(t,Math.sin(j*tau/5)*r)
      point(a[0]+w.x,a[1]+w.y,a[2]+w.z,c,.79)
      point(b[0]+.51*w.x,b[1]+.51*w.y,b[2]+.51*w.z,c)
      const p=k+2*j,q=k+2*((j+1)%5)
      tri.push(p,q,p+1,p+1,q,q+1)
    }
  }
  // 小鉢の枝先と角鉢の株元。葉の曲がり、個々の枝の向き・葉数は固定近似。
  function tuft(x,y,z,r,h,c,count){
    for(let i=0;i<count;i++){
      const angle=tau*rnd(),w=Math.cos(angle),s=Math.sin(angle)
      const l=r*(.53+.47*rnd()),bend=h*(.16+.83*rnd()),half=l*(.135+.16*rnd()),light=.79+.43*rnd()
      const k=point(x,y,z,c,.52*light)
      point(x+.56*l*w-half*s,y+bend*.8,z+.56*l*s+half*w,c,.79*light)
      point(x+.5*l*w,y+bend*.9+.012,z+.5*l*s,c,light)
      point(x+.56*l*w+half*s,y+bend*.83,z+.56*l*s-half*w,c,.85*light)
      point(x+l*w,y+bend-l*.123,z+l*s,c,1.11*light)
      tri.push(k,k+1,k+2,k,k+2,k+3,k+2,k+1,k+4,k+2,k+4,k+3)
    }
  }
  // RL-out08、RL-mid21。黒い小棟の横に見える6鉢を、点群の鉢胴の中心で分離。
  // 写真左から右へ。主木5680だけは既存の樹冠を生かし、隣鉢は実測の低い樹形に留める。
  const pots=[
    [332.452,106.243,.318,.657,1.86,.51,0x7c9033],
    [331.63,107.356,.306,.581,2.21,.54,0x475d33],
    [331.091,108.477,.221,.43,1.74,.39,0x426036],
    [330.756,109.166,.329,.681,0,.46,0x36582a],
    [330.034,109.862,.244,.473,1.56,.51,0x385438],
    [329.872,111.099,.31,.643,2.04,.52,0x596435]]
  for(const [x,z,r,h,top,span,c] of pots){
    const y=pot(x,z,r,h,0x505056)
    for(let j=0;j<6;j++)tuft(x+r*.39*Math.sin(j),y,z+r*.39*Math.cos(j),r*.51,.14,c,8)
    if(!top)continue
    for(let j=0;j<5;j++){
      const a=j*2.4+.26*rnd(),d=span*(.15+.37*rnd()),up=(top-h)*(j===0?.89:.48+.38*rnd())
      const root=[x+.06*Math.cos(a),y-.008,z+.06*Math.sin(a)]
      const head=[x+d*Math.cos(a),y+up,z+d*Math.sin(a)]
      const mid=root.map((u,k)=>u+(head[k]-u)*(k===1?.52:.33))
      branch(root,mid,.014,0x69533c)
      branch(mid,head,.009,0x77634b)
      for(let i=0;i<4;i++){
        const t=(i+1)/4,ang=a+2.4*i
        const from=mid.map((v,k)=>v+t*(head[k]-v))
        const to=[from[0]+span*.27*Math.cos(ang),from[1]+.07,from[2]+span*.27*Math.sin(ang)]
        branch(from,to,.005,0x6b603d)
        tuft(...to,span*.52,.197,c,13)
      }
    }
  }
  mesh('東南・東ゲート小棟の六鉢',matte)
  // P23とP22の間。木床際の灰色の丸鉢は入口正面の小鉢列と異なる。
  pot(162.341,121.359,.321,.648,0x797775)
  // 同じ木床の奥。P1200895の幹のすぐ外だけが暗く開く。鋼製の桝や縁石は足さない。
  // 20cm格子の四隅では、平滑化で幹の直下まで薄くなるので暗い切り口を別に作る。
  {
    const x=173.135,z=114.638,y=ground(x,z),p=point(x,y+.005,z,0x372b24)
    for(let i=0;i<20;i++){
      const a=tau*i/20,r=.203+.013*rnd(),u=Math.cos(a),v=Math.sin(a)
      point(x+r*u,y+.005+.005*rnd(),z+r*v,0x443026,.83+.22*rnd())
      point(x+(r+.018)*u,y+.013,z+(r+.018)*v,0x312e30)
      const j=p+1+2*i,k=p+1+2*((i+1)%20)
      tri.push(p,k,j,j,k,j+1,j+1,k,k+1)
    }
  }
  mesh('東南・館間の丸鉢と奥の木床の植え穴',matte)
  // P21東側。白いパラソルの奥。外壁に沿う角鉢と、天端から見える緑。
  {
    const x=185.608,z=162.483,y=ground(x,z),ang=48*Math.PI/180
    const C=Math.cos(ang),S=Math.sin(ang),h=.767
    box(x,y+.038,z,.802,.103,.802,ang,0x414449)
    for(let i=0;i<4;i++){
      const a=ang+i*tau/4,u=x+.443*Math.cos(a),v=z+.443*Math.sin(a)
      box(u,y+(h+.056)/2,v,.046,h-.118,.84,a,0xb9bdc0)
      box(u,y+h-.014,v,.051,.032,.84,a,0xc8cace)
      box(x+.443*(Math.cos(a)-Math.sin(a)),y+(h+.087)/2,z+.443*(Math.sin(a)+Math.cos(a)),.046,h-.087,.046,a,0xadb1b5)
    }
    box(x,y+h-.079,z,.84,.062,.84,ang,0x453931)
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      const u=.106*i+.02*(rnd()-.5),v=.106*j+.02*(rnd()-.5)
      tuft(x+C*u-S*v,y+h-.053,z+S*u+C*v,.156,.217+.177*rnd(),rnd()<.45?0x536531:0x445734,13)
    }
    limits.push([x,z,0,C,S])
    mesh('東南・コロンビア館脇の角鉢と下草',matte)
  }
  const prev=nav.blocked
  nav.blocked=(x,z)=>{
    if(z>105.5&&z<163.5&&((x>329&&x<333.3)||(x>119.9&&x<120.9)||(x>161.7&&x<163)||(x>184.6&&x<186.6))){
      for(const [a,b,r,C,S] of limits){
        const u=x-a,v=z-b
        if(r?(u*u+v*v<(r+.16)**2):Math.max(Math.abs(C*u+S*v),Math.abs(C*v-S*u))<.621)return true
      }
    }
    return prev(x,z)
  }
}


// 8m区画に20cm格子。被覆密度6bit＋下草2bit・下層高cm・既存舗装からの比高cm・対象外までの余裕cm。
function survey(raw,trees,soils){
  const view=new DataView(raw),cells=new Map()
  if(view.getUint32(0)!==0x42454432||(raw.byteLength-4)%(bytes+4))throw Error('植樹床の区画データが不正です')
  for(let i=4;i<raw.byteLength;i+=bytes+4){
    const x=view.getInt16(i,true),z=view.getInt16(i+2,true)
    const data=new Uint8Array(raw,i+4,bytes)
    cells.set(key(x/8,z/8),{x,z,data,contact:new Uint8Array(N*N)})
  }
  if(soils){
    mergeSoils(soils,cells,key)
    // 補完済みの比高と空の草丈層を保持しない。後から補植する区画には個別の配列を使う。
    for(const t of cells.values())if(t.grass){
      const grass=t.grass
      let i=0
      while(i<grass.length&&!grass[i])i++
      t.grass=i<grass.length?grass.slice():null
    }
    discardBuffer(soils)
  }
  // 全ての表示幹に接触陰影を付ける。植穴の未確認地点は色と高さを変えず、遮蔽だけを計算する。
  const empty=new Uint8Array(bytes)
  for(const row of trees){
    const [x,z,h,,,d=h*.027]=row
    const xmin=Math.floor(x*5)-4,xmax=Math.ceil(x*5)+4,zmax=Math.ceil(z*5)+4
    const depth=.047+.78*d*d
    for(let v=Math.floor(z*5)-4;v<=zmax;v++){
      const b=Math.floor(v/N),dz=(v/5-z)**2
      // 一行ずつ、同じ区画に属する幹の接触範囲を一度に読む。
      for(let u=xmin;u<=xmax;){
        const a=Math.floor(u/N),id=key(a,b)
        let t=cells.get(id)
        if(t===undefined){
          t={x:a*8,z:b*8,data:empty,contact:new Uint8Array(N*N),shadowOnly:true}
          cells.set(id,t)
        }
        const end=Math.min(xmax,(a+1)*N-1)
        let i=u-t.x*5+(v-t.z*5)*N
        for(;u<=end;u++,i++){
          const r2=(u/5-x)**2+dz
          t.contact[i]=Math.max(t.contact[i],Math.round(255*Math.exp(-r2/depth)))
        }
      }
    }
  }
  function level(u,v){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    const rise=t?.data[4*(u-t.x*5+N*(v-t.z*5))+2]
    return rise?rise*.01:-.023
  }
  function rise(x,z){
    const u=Math.floor(x*5),v=Math.floor(z*5),a=x*5-u,b=z*5-v
    // 株元の4標本が同一区画なら、区画の検索は1回で済む。
    const i=Math.floor(u/N),j=Math.floor(v/N),col=u-i*N,row=v-j*N
    let s,e,f,h
    if(col<N-1&&row<N-1){
      const data=cells.get(key(i,j))?.data
      if(!data)return 0
      const k=(col+row*N)*4+2
      s=data[k]*.01||-.023
      e=data[k+4]*.01||-.023
      f=data[k+4*N]*.01||-.023
      h=data[k+4*N+4]*.01||-.023
    }else{
      s=level(u,v);e=level(u+1,v);f=level(u,v+1);h=level(u+1,v+1)
    }
    return Math.max(0,a+b<=1?s+(e-s)*a+(f-s)*b:h+(f-h)*(1-a)+(e-h)*(1-b))
  }
  // わずかな反射の飛び地から舗装に一株だけ生えるのを防ぐ。
  // 20cm格子の周囲8点のうち7点以上が地表と判定されたときだけ立体を立てる。
  for(const t of cells.values())if(!t.shadowOnly){
    const interior=t.interior=new Uint8Array(N*N)
    for(let i=0;i<interior.length;i++){
      if(!t.data[4*i])continue
      const a=i%N,b=Math.floor(i/N)
      // 内側は同じ配列を参照できる。中央は既に被覆ありなので、周囲8点のうち7点で足りる。
      if(a>0&&a<N-1&&b>0&&b<N-1){
        const v=t.data,j=4*i,up=j-4*N,down=j+4*N
        const count=+(v[up-4]>0)+(v[up]>0)+(v[up+4]>0)+
          (v[j-4]>0)+(v[j+4]>0)+(v[down-4]>0)+(v[down]>0)+(v[down+4]>0)
        interior[i]=+(count>=7)
        continue
      }
      let count=0
      for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
        const x=a+dx,z=b+dz
        if(x>=0&&z>=0&&x<N&&z<N)count+=+(t.data[4*(x+z*N)]>0)
        else{
          const other=cells.get(key(t.x/8+Math.floor(x/N),t.z/8+Math.floor(z/N)))
          count+=+(other?.data[4*((x+N)%N+(z+N)%N*N)]>0)
        }
      }
      interior[i]=+(count>=8)
    }
  }
  avenuePaving(cells,key)
  prepareCanyon(cells,key)
  fillStock(cells,key)
  fitGravel(cells,key)
  womenBedOverlap(cells,key)
  electricityTurf(cells,key)
  guideBed(cells,key,trees)
  lowApproach(cells,key)
  clearCourt(cells)
  clearPots(cells)
  gateStray(cells)
  repaveBeds(cells)
  c19LimitBeds(cells)
  return {cells,level,rise}
}

// C19南の腰掛け沿い。測量点群の1m断面を既設の占有格子と照合。
// 反射が混ざる中央は隣の断面と既設格子まで。端の外へ広げず、土と下草に同じ境界を使う。
const c19Sections=[[-.217,.714],[-.473,.625],[-.418,.184],[-.281,.154],[-.255,.154],
 [-.267,.174],[-.421,.066],[-.345,.15],[-.39,.093],[-.35,.111],[-.228,.753]]
function c19SoilRoom(x,z){
 const dx=x+217.254,dz=z+148.734,u=.8674*dx+.4975*dz+5,v=-.4975*dx+.8674*dz
 const i=Math.floor(u)
 if(i<0||i>=c19Sections.length)return 0
 // 水平10cmの集約点の半幅を含める。実際の床の被覆は既設格子まで。
 const [a,b]=c19Sections[i]
 // 背面の縁と手前の座面内端から離す。座面が絞られる両端では点群の形を保つ。
 const front=.207+Math.max(0,(-2.75-(u-5))*.38,(u-5-3.55)*.24)
 let d=Math.min(v-a+.05,b-v+.05,u,c19Sections.length-u,v+.412,(front-v)*.93)
 for(const j of [i-1,i+1]){
  if(!c19Sections[j])continue
  const [l,r]=c19Sections[j],du=Math.abs(u-Math.max(j,i))
  d=Math.min(d,Math.hypot(du,Math.max(0,Math.min(v-l+.05,r-v+.05))))
 }
 return d
}
function c19LimitBeds(cells){
 for(const x of [-224,-216]){
  const t=cells.get(key(x/8,-19))
  if(!t?.interior||t.shadowOnly)continue
  for(let i=0;i<N*N;i++)if(t.data[4*i]&&c19SoilRoom(x+i%N*.2,t.z+Math.floor(i/N)*.2)<.137)t.interior[i]=2
 }
}
function c19LimitLeaves(t,rows){
 if(t.z!==-152||(t.x!==-224&&t.x!==-216))return rows
 const out=[]
 for(let k=0;k<rows.length;k+=9){
  const w=Math.min(rows[k+3],c19SoilRoom(rows[k],rows[k+2])-.014)
  if(w<.04)continue
  // 根元は既設地表に固定し、葉先だけを前面の舗装基準で測った高さへ合わせる。
  out.push(rows[k],rows[k+1],rows[k+2],w,Math.min(.87,rows[k+4]+.30,.321+w*(rows[k+8]===1?3.9:1.94)),
   rows[k+5],rows[k+6],rows[k+7],rows[k+8])
 }
 return new Float32Array(out)
}

const {nordicCells,nordicVerge}=(()=>{
// P36 正面。06OC95983E の地表と第24層、協会 Chowa-32・33、AMDL CIRCLE の両斜めの写真。
// 横材面の中心基準から右 u・通路側 d (m)。室内の座標系と前後が逆。展示の読込に依存させない。
const X=58.673305,Z=184.997736,A=.95846419,B=.28521289
const point=(u,d)=>[X+A*u-B*d,Z+B*u+A*d]
const front=6.98
// 低い縁の天端中心。両端以外は0.5mごとの横断で求めた。幅、高さは断面と写真の近似。
const line=[[-1.72,6.13],[-1.5,5.90],[-1,5.39],[-.5,4.96],[0,4.67],[.5,4.43],[1,4.32],[1.5,4.25],
 [2,4.22],[2.5,4.26],[3,4.36],[3.5,4.48],[4,4.61],[4.5,4.76],[5,4.92],[5.5,5.05],[6,5.17],
 [6.5,5.26],[7,5.36],[7.5,5.42],[8,5.46],[8.5,5.48],[9,5.46],[9.5,5.42],[10,5.34],[10.5,5.24],[11.05,5.14]]
// 旧地面1167の格子だけ。旧1170・1172は従来の舗装マスクで既に除外。根元の影や隣区画の乱数を変えない。
function nordicCells(mark){
 const runs=[[950,296,296],[951,294,298],[952,289,299],[953,286,302],[954,287,303],[955,287,303],
  [956,290,304],[957,291,305],[958,292,295],[958,298,306],[959,299,309],[960,300,311],[961,302,311],[962,303,311]]
 for(const [v,a,b] of runs)for(let u=a;u<=b;u++)mark(u,v)
}
function profiles(){
 const rows=[]
 for(let i=0;i<line.length;i++){
  const [u,d]=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)]
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  rows.push([u,d,-Math.sin(angle)*.305,Math.cos(angle)*.305])
 }
 const back=rows.map(([u,d,s,t])=>[u-s,d-t]),face=rows.map(([u,d,s,t])=>[u+s,d+t])
 const gravel=[[-2.52,front],...face,[11.82,front]]
 return {back,face,gravel,limits:[...back,...face.slice(-1),[11.82,front],[-2.52,front],face[0]]}
}
function distanceToEdge(edges,u,d){
 let distance=Infinity
 for(let i=1;i<edges.length;i++){
  const [x,z]=edges[i-1],[a,b]=edges[i],dx=a-x,dz=b-z
  const t=Math.max(0,Math.min(1,((u-x)*dx+(d-z)*dz)/(dx*dx+dz*dz)))
  distance=Math.min(distance,Math.hypot(u-x-t*dx,d-z-t*dz))
 }
 return distance
}
function depth(edge,u){
 for(let j=1;j<edge.length;j++){
  const [a,b]=edge[j-1],[x,z]=edge[j]
  if(u>=a&&u<=x)return b+(z-b)*(u-a)/(x-a)
 }
 return Infinity
}
// 外周と同じ頂点で判定する。案内柱の既存判定と、縁の背後の入口・店舗・行事用入口の通路は維持。
function blockedBy(limits,x,z){
 if(x<53.8||x>69.5||z<187||z>195.5)return false
 const u=(x-X)*A+(z-Z)*B,d=(z-Z)*A-(x-X)*B
 if(u< -2.52||u>11.82||d<3.75||d>front)return false
 let inside=false
 for(let a=limits.length-1,b=0;b<limits.length;a=b++){
  const [p,q]=limits[a],[r,s]=limits[b]
  if((q>d)!==(s>d)&&u<p+(r-p)*(d-q)/(s-q))inside=!inside
 }
 return inside
}
function nordicVerge(T,scene,light,nav,cells,key){
 const {back,face,gravel,limits}=profiles()
 const ground=nav.park.ground
 const pos=[],rgb=[],tri=[]
 let seed=95983
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function vertex(u,d,h,l,g=l,b=l){
  const [x,z]=point(u,d)
  pos.push(x,ground(x,z)+h,z)
  rgb.push(Math.round(l),Math.round(g),Math.round(b))
  return pos.length/3-1
 }
 const pair=(a,b,c,d)=>tri.push(a,b,c,c,b,d)
 // 天端、両側の立面、面取り、端面。下端の色を落とし、会場の共通材質で陰影を受ける。
 const section=[[0,-.008,101],[0,.476,164],[.023,.493,187],[.977,.493,187],[1,.476,164],[1,-.008,91]]
 const edge=(i,r,h,l)=>{
  const [a,b]=back[i],[x,z]=face[i]
  return vertex(a+(x-a)*r,b+(z-b)*r,h,l,l-6,l-14)
 }
 for(let j=1;j<section.length;j++)for(let i=0;i<line.length;i++){
  const k=edge(i,...section[j-1])
  edge(i,...section[j])
  if(i)pair(k-2,k-1,k,k+1)
 }
 for(const i of [0,line.length-1]){
  const cap=section.map(s=>edge(i,...s))
  if(!i)cap.reverse()
  for(let j=2;j<cap.length;j++)tri.push(cap[0],cap[j-1],cap[j])
 }
 // 前は直線、奥は曲面と接する砂利。横断の両端を固定し、旧20cmの緑のぼかしを使わない。
 const steps=22
 let prev=[vertex(...gravel[0],.003,136,135,133)]
 for(let i=1;i<gravel.length;i++){
  const [a,b]=gravel[i-1],[u,d]=gravel[i]
  const slices=Math.ceil((u-a)/.081)
  for(let k=1;k<=slices;k++){
   const next=[],x=a+(u-a)*k/slices,start=b+(d-b)*k/slices
   if(k===slices&&i===gravel.length-1)next.push(vertex(u,d,.003,136,135,133))
   else for(let j=0;j<=steps;j++){
    const q=j&&j<steps
    const v=start+(front-start)*(j+(q?(random()-.5)*.53:0))/steps
    const h=q?.003+.015*random():.003
    const l=(95+83*random())*(j===0?.67:j===1?.88:1)
    next.push(vertex(x,v,h,l+3,l+2,l))
   }
   for(let j=0;j<steps;j++){
    if(prev.length>1)tri.push(prev[j],prev[j+1],next[j]??next[0])
    if(next.length>1)tri.push(next[j],prev[j+1]??prev[0],next[j+1])
   }
   prev=next
  }
 }
 // 砕石上の低い株。旧格子の草丈・位置を使い、壁際と路面際の余白を株幅にも適用。
 // 葉形・株数・草丈は描画上の近似。元の区画の抽選列と別に置き、通常の距離切替を通す。
 function plant(u,d,width,h,tone,yellow){
  if(d>=front||d<=depth(gravel,u))return
  const w=Math.min(width,(Math.min(front-d,distanceToEdge(gravel,u,d))-.075)*.81)
  if(!(w>=.068))return
  const [x,z]=point(u,d)
  const a=Math.floor(x/8),b=Math.floor(z/8),id=key(a,b)
  let t=cells.get(id)
  if(!t){
   t={x:a*8,z:b*8,data:new Uint8Array(6400),contact:new Uint8Array(1600),interior:new Uint8Array(1600)}
   cells.set(id,t)
  }
  if(t.shadowOnly){t.data=t.data.slice();t.interior??=new Uint8Array(1600);t.shadowOnly=false}
  ;(t.bank??=[]).push(x,ground(x,z)+.001,z,w,h,random()*2*Math.PI,tone,yellow,0)
 }
 nordicCells((u,v)=>{
  const a=Math.floor(u/40),b=Math.floor(v/40),i=u-a*40+(v-b*40)*40
  const t=cells.get(key(a,b)),h=(t?.grass?.[i]&31)*.05
  if(t?.grass)t.grass[i]=0
  if(!h||random()<.27)return
  const x=u*.2-X,z=v*.2-Z
  plant(x*A+z*B,z*A-x*B,.17+random()*.105,h*(.91+.34*random()),.86+random()*.23,1.04+.14*random())
 })
 // 協会38-4、38-0の左端、背の高い中央、右端の疎らな株。中間の砂利を残す。
 for(const [u,d,r,n,h] of [[-.95,6.16,.39,9,.21],[.02,5.93,.53,14,.31],[1.53,5.4,.62,19,.57],
  [2.95,5.39,.54,15,.45],[4.4,5.97,.45,10,.28],[5.64,6.19,.43,10,.3],[6.52,6.19,.38,9,.25],
  [7.44,6.33,.32,7,.23],[8.47,6.26,.31,6,.18],[9.37,6.09,.28,6,.23],[10.68,6.06,.25,5,.14]]){
  for(let j=0;j<n;j++){
   const a=j*2.39996,s=r*Math.sqrt(j/n)
   plant(u+s*Math.cos(a),d+s*Math.sin(a),.17+.1*random(),h*(.65+.53*random()),1+.22*random(),1.19+.16*random())
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
 geo.setIndex(tri)
 geo.computeVertexNormals()
 geo.computeBoundingSphere()
 const mesh=new T.Mesh(geo,light.material(5,null,[1,1,1],true))
 mesh.name='P36 北欧館正面・曲がる縁と砂利'
 scene.add(mesh)
 const previous=nav.blocked
 nav.blocked=(x,z)=>blockedBy(limits,x,z)||previous(x,z)
}
 return {nordicCells,nordicVerge}
})()

// 10cmの地表断面と会期の外観で照合した舗装。緑白の敷材、人工芝の縁、誘導帯、
// 西の外周道路の路肩、腰掛け下などの旧被覆だけを除外する。実測樹木・勾配・影・乱数の進みは変えない。
// Zごとに並べた20cm格子。前の帯の直後からの差、東へ続く格子数の順。
function clearPaving(cells){
  // 近くも遠くも、平滑化の後に同じ舗装の中心を抜く。1m内の明示指定25点だけを記録する。
  const masks=[0]
  // C16出口のG-2937とG-2939。06OC95880B・81Bの平坦な舗装に続く補完土だけ。
  // 同じ13中心を平滑化後と遠景にも渡す。根元、草や盛土の実測値、向かいの植木鉢は残す。
  for(const [v,x0,x1] of [
    [-1221,-691,-688],[-1220,-688,-687],[-1219,-688,-688],
    [-1214,-688,-686],[-1212,-685,-685],[-1211,-685,-685],[-1210,-685,-685]
  ])for(let u=x0;u<=x1;u++){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=i*4
    if(t.data[j]!==4||t.data[j+1]||t.data[j+2]||t.data[j+3]!==20||t.grass?.[i]||t.interior?.[i]===2)continue
    t.data.fill(0,j,j+4)
    mark(u,v)
  }
  eastSouthPaving228(mark)
  const strips=atob(
    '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'+
    'sAgCAQLwNgFZAbAIAfQ2AVkBrwgBzzcBrwgBzzcB/z8B/z8B/z8BpP8BAf4/Av4/Af8/Af8/AdrAAgGrCAH/PwH9vwMB/r8BAcm+AQGzgQIB/z8B'+
    '/r8BAf2/AwH+/wEBzL4BAf6/AgH/PwH/PwH+/wEB/z8B/z8B/z8B/z8BrwEBzj4B7DgCkQcBhDkI8wYB/z8B/z8B/z8B/z8BrgEB/z8B/r8BAf8/'+
    'AdB+Aa1BAdD+AQH/PwH9vwYB/z8B/z8B/z8BjQQC8DsBjgQC7vsBAaoBAegCAes7AaoBAdQ+Af8/AakBAf8/Af5/Af8/Af6/AQH/PwH+fwHWPgH/'+
    'PwH/vwEB/r8BAf8/Af8/Af8/AaYBAdg+AaYBAf8/Af5/Af8/Af6/AQH+vwEB/z8B2T4B/z8B/z8BpAEB2j4B/r8BAf8/Af8/Af8/Af8/AaLBAQHa'+
    'vgUB/z8B/r8DAf6/AwHQswcBgEABgUAB+r8BA4FAAf0/A/8/AZmADAH+PwHwXQH+PwL+PwL/PwGI6QEG7xYDgykDAQjuFgKBKRHtFgGBKRLtPxTs'+
    'PxTsPxTtPxLvPxHvPxDxPxDxPw/yPw7zPw30Pwv2Pwn3Pwn3Pwn4Pwf6PwWFhREB/j8C/j8CkhIC6i0BkhIC6y0BkhIB7C0BkRIC7C0BkBID7C0B'+
    'kBID7C0B/z8BkoABAes/ARIB7D8BEAECAQUB5D8CDwQFA+M/Ag8BAQIEBeI/Ag4FBAXiPwISAQQF4j8BFAECAQEG4D8BIAHdPwL+PwL+PwL+PwL+'+
    'PwL+PwH/PwH+PwL+PwL+PwL+PwL+PwL+PwH/PwH+PwL+PwL+PwL+PwL+PwL+PwL9PwL+PwL+PwL+PwL+PwL9PwP9PwP9PwL/PwGIgAIBuAoBzXUB'+
    'sgoBzzUB84ADAf8/Af5/AYOAAQH+PwH7PwH/PwH/PwHGfwI2Aco/AoJAAYJAAisB1j8BKALYPwIkAtw/ASIBAQHdPwGCQAIZAeg/ARYB7D8BEQLv'+
    'PwEOA/A/AgsD9D8CBwL5PwEDAsG6EwH9/ggC/T8E+z8G+j8H+T8H+j8G+z8EmYUGAeu/AQH+PwL+PwKGQAPciQYBq3cC/j8B/z8B/z8B/j8B/z8B'+
    '/z8B/n8B/z8B10gCgEABpDcB/z8B/z8B/n8B/z8B6T4BlQEB6D4FkQEB6j4EkQEB6j4DkgEB6z4CkgEB6z4CkQEC6z4BkgEC6z4BkgEC/X8B/z8B'+
    '8T4BjQEB/z8BvwUBvjoCvgUEvToBvQUF+T8H+D8HrjkByQYHlwMBlzYByAYHrDkEyAYGrjkExwYGrjkFxgYGrjkGxgYFrjkGxwYDsDkGjQEB7D4G'+
    'jQEB7D4GjQEB6z4GjgEB6z4G+j8G+j8F+z8F+z8FrToDywUFrToBzQUE/D8E/D8E/D8D/T8D/T8D/T8D/T8C2QYCozkC2AYEojkC1wYGoTkC1gYH'+
    'oTkB1gYHojkB1QYHozkB1AYH+D8JoTkC0gYKojkC0QYKozkCzwYKpTkB0AYJpjkBzwYJpzkBzwYG+j8G+z8Dq3kB/j8B/z8B/z8B/z8B40QC/j8C'+
    '/j8BmXsB/z8B/z8B/j8B/j8C/j8C/T8C/T8D/T8D/T8D+z8EljoB5QUElToC5QUEjjoBAQfkBQWOOgnkBQSTOgbjBQSUOgTjBQWWOgPiBQSYOgLi'+
    'BQT8PwT8PwT8PwP9PwP9PwP9PwP9PwL+PwKagBAD/z8E/j8FYwGYPwhfAZ4/Bf4/Bf4/BVQCqT8FUAOsPwRNA64/BUoCsz8FRgG3PwX/PwSAQASA'+
    'QAOJwAEBgEADKgHUPwQmA9U/BiIE1D8CBAMeBd0/AxsF3j8FGAThPwEbAfO/AQH7yi0Bv/MnAv8/A4BAArWJCQH+PwKEvgYC/T8D/D8C/j8C/j8C'+
    '/j8CocIHAcq/AgL9PwP/PwGEgAEBgEACuPkNCQEB8D8R7D8U6T8PAQYLA9o/DgUDDAfWPw4UCdQ/DhUK0T8PFgvPPxAWC84/EBcLzT8JAQcXCs0/'+
    'CAQFGAnOPwgFAxkI0D8GIgjRPwQkBvs/BM++BgP8PwX6Pwf5Pwf5Pwf6PwX8PwOXQQH/PwHefwP8PwX7Pwb6Pwb6Pwb7PwX8PwT9PwK0gAIB9j8D'+
    '/D8E+z8G+j8F+z8F+z8F+z8F/D8D/j8B7v8BAf4/Avs/Bfo/Bvk/CPg/Cfc/CvY/Cvc/CvY/CvY/CvY/CvY/C/U/C/U/C/U/C/U/C/U/C/U/CxMG'+
    '3T8LEgPgPwwQAuM/DPQ/DPU/C/Y/Cfo/A+XIBAL+PwP9PwS9hzcDgEADgUAD9bQBBP4/AYvAAQL+PwL+PwMFAfk/AwIC/D8E/j8Cw4pMAey/FQH9'+
    'PwT8PwM=')
  // 実測で平らな外縁に限り、空の舗装に周囲の土色を補間しない。
  // 草、土、盛土、現地の縁や内側の陰影があればそのまま残す。
  for(const [u,v] of [[-758,574],[-757,567],[-757,568],[-757,569],[-756,567],[-756,568],[-756,569],[-756,575],[-755,567],[-755,568],[-755,575],[-754,567],[-754,568],[-754,575],[-753,567],[-753,568],[-753,569],[-753,574],[-753,575],[-752,568],[-752,569],[-751,568],[-751,569],[89,-1260],[89,-1259],[89,-1258],[89,-1257],[89,-1256],[89,-1255],[90,-1260],[90,-1259],[90,-1258],[90,-1257],[90,-1256],[90,-1255],[90,-1254],[91,-1261],[91,-1260],[91,-1255],[92,-1261],[92,-1260],[472,-122],[473,-122],[473,-121],[766,185],[769,189],[776,201],[776,202],[777,201],[777,203],[777,204],[778,204],[779,204],[788,200],[789,200],[790,199],[790,200],[791,198],[791,199],[791,200],[792,198],[792,199],[793,197],[793,198],[846,151],[846,152],[847,153],[847,154]]){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=i*4
    if(t.grass?.[i]||t.interior?.[i]||t.data[j]||t.data[j+1]||t.data[j+2]||t.data[j+3])continue
    mark(u,v)
  }
  let cursor=0,at=0
  function next(){
    let n=0,shift=0,b
    do{
      b=strips.charCodeAt(cursor++)
      n|=(b&127)<<shift
      shift+=7
    }while(b&128)
    return n
  }
  // フランス館南の囲いの外、G-5546とG-5547。白灰色の通路へ続く補完土のみ。
  // 傾いた舗装と低い縁は接触の影と別に扱う。木、元の草、囲いの内側は残す。
  for(const [u,v] of [[777,200],[778,201],[790,198]]){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=i*4
    if(t.data[j]!==4||t.data[j+1]||t.data[j+2]||t.data[j+3]!==20||t.grass?.[i]||t.interior?.[i]===2)continue
    t.data.fill(0,j,j+4)
    mark(u,v)
  }
  function mark(u,v){
    const a=Math.floor(u/N),b=Math.floor(v/N),t=cells.get(key(a,b))
    if(!t)return
    t.interior??=new Uint8Array(N*N)
    const cell=u-a*N+(v-b*N)*N
    t.interior[cell]=2
    const x=u-a*N,z=v-b*N,slot=Math.floor(z/5)*8+Math.floor(x/5)
    t.paving??=new Uint16Array(64)
    if(!t.paving[slot])t.paving[slot]=masks.push(0)-1
    masks[t.paving[slot]]|=1<<((z%5)*5+x%5)
    // 実測に混入した塊の高さも落とす。色・葉・盛土の三角形・接地で同じ舗装を使う。
    t.data[cell*4+2]=0
  }
  while(cursor<strips.length){
    at+=next()
    const end=at+next()
    for(;at<end;at++){
      const u=(at&8191)-4096,v=(at>>>13)-4096
      mark(u,v)
    }
  }
  // G-3055は岩の背後の平坦面、G-5191は東脇の上下二面。両方とも幹から40cm外。
  // 植込みの中心、陰影、既存の草や盛土、測点のない箇所には手を入れない。
  for(const [u,v] of [[-755,574],[-754,569],[-754,574],[91,-1259],[92,-1259]]){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=i*4
    if(t.data[j]!==4||t.data[j+1]||t.data[j+2]||t.data[j+3]!==20||t.grass?.[i]||t.interior?.[i])continue
    t.data.fill(0,j,j+4)
    mark(u,v)
  }
  nordicCells(mark)
  return new Uint32Array(masks)
}

// 林内は既存の築山そのものに土と接触陰影を描く。外部は舗装と標高差のある断面だけ三角形化。
// 平面の複製を避ける。辺の末端は舗装より下へ閉じ、歩行・幹・草も同じ対角線を補間する。
function embankments(scene,nav,field,material){
  const {cells,level,rise}=field,parts=new Map()
  const original=nav.park.ground
  // 実際に重ねている二面の高い方を返す。地形上の盛土は絶対高で頂点を書き出している。
  // 以前は歩行・草・一般の幹だけが二つの和を使い、森の起伏の上で最大39cm浮いていた。
  nav.ground=nav.park.ground=nav.park.stemHeight=(x,z)=>{
    const h=rise(x,z),base=original(x,z)
    return h>0?Math.max(base,h):base
  }
  const stride=N+2, cache=new Int32Array(stride*stride)
  for(const t of cells.values()){
    if(t.shadowOnly)continue
    const id=t.local?(t.z< -80?"コモンズB脇":"園路脇"):key(Math.floor(t.x/256),Math.floor(t.z/256))
    if(!parts.has(id))parts.set(id,{xyz:[],indices:[],seen:new Map()})
    const {xyz,indices,seen}=parts.get(id)
    // 区画内部は配列で参照。境の両側1列だけ隣接区画と同じ頂点を使う。
    cache.fill(-1)
    const U=t.x*5,V=t.z*5,src=t.data
    function point(x,z){
      const slot=(z+1)*stride+x+1
      if(cache[slot]!==-1)return cache[slot]
      const u=U+x,v=V+z,n=v*16384+u
      const edge=x<=0||z<=0||x>=N-1||z>=N-1
      if(edge){
        const found=seen.get(n)
        if(found!==undefined)return cache[slot]=found
      }
      const index=xyz.length/3
      xyz.push(u/5,level(u,v),v/5)
      if(edge)seen.set(n,index)
      return cache[slot]=index
    }
    for(let i=0;i<N*N;i++){
      if(!src[4*i+2])continue
      const x=i%N,z=Math.floor(i/N),j=4*i+2
      // 北、西、北東の既存の頂点があるときだけ、隣で作成済みの三角形を省く。
      const north=z?src[j-4*N]>0:level(U+x,V+z-1)>0
      const west=x?src[j-4]>0:level(U+x-1,V+z)>0
      const ne=z&&x<N-1?src[j-4*N+4]>0:level(U+x+1,V+z-1)>0
      const k=point(x,z)
      if(!north&&!west)indices.push(k,point(x,z-1),point(x-1,z))
      if(!west)indices.push(k,point(x-1,z),point(x-1,z+1))
      indices.push(k,point(x-1,z+1),point(x,z+1))
      indices.push(k,point(x,z+1),point(x+1,z))
      if(!ne)indices.push(k,point(x+1,z),point(x+1,z-1))
      if(!ne&&!north)indices.push(k,point(x+1,z-1),point(x,z-1))
    }
  }
  // ShapeGeometry の uv には負の会場座標もある。面種はマテリアルで明示する。
  const raised=new T.ShaderMaterial({
    uniforms:material.uniforms,vertexShader:material.vertexShader,fragmentShader:material.fragmentShader,
    defines:{...material.defines,RAISED_BED:1},side:T.DoubleSide
  })
  // 植樹床は舗装と条件が違うので、確定済みの専用材質で条件を評価する。
  raised.onBeforeCompile=material.onBeforeCompile
  raised.customProgramCacheKey=material.customProgramCacheKey
  bankFar(raised)
  playgroundBed(scene,field,nav.park.ground,raised)
  const yard=scene.getObjectByName('光の広場・遊具西の植え込み')?.geometry
  yard?.setAttribute('bankLeaf',new T.BufferAttribute(bankLeaf(yard,cells,key),1,true))
  const banks=[]
  for(const [id,{xyz,indices}] of parts){
    if(!indices.length)continue
    const g=new T.BufferGeometry()
    field.refine(g,xyz,indices,typeof id==='string')
    g.setAttribute('bankLeaf',new T.BufferAttribute(bankLeaf(g,cells,key),1,true))
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,raised)
    mesh.name='植樹床・舗装からの比高'
    scene.add(mesh)
    banks.push(mesh)
  }
  return banks
}

// カメラ近傍の区画だけを転送。元の舗装・日照・濡れ・雲と水面の反射を共用する。
const {ringRoots,ringPaving,ringAt}=(()=>{
// C02 屋外。RL-in17〜19、STDM 12・60・62、06OC95891B。位置は lux-visit と同じ u,d。
// 実測の庭と植樹桝の範囲だけ。20cm格子の除外は適用範囲.py から生成し、樹種や色から推定しない。
const X=192.891,Z=-201.804,A=.86015,B=.51004,n=A*A+B*B
const xy=(u,d)=>[X+A*u-B*d,Z+B*u+A*d]
const g0=-B*X+A*Z,g1=A*X+B*Z
const end=u=>(-Math.sqrt(n*302.57**2-(g1+n*u)**2)-g0)/n
const left=6.45,right=14.54,back=-18.88,start=18.944,stop=20.51,gate=-17.35
const taper=d=>2.64+.323*(d+23.24)
// 西の砂利の境と環状舗装との交点。
let corner=2.64
for(let j=0;j<5;j++)corner=taper(end(corner))
function ringAt(x,z){
 if(x<198||x>221||z< -226||z> -203)return 0
 const u=(A*(x-X)+B*(z-Z))/n,d=(A*(z-Z)-B*(x-X))/n
 if(d<end(u))return 0
 if(u>=left&&u<=right&&d<=back)return 1
 if(u>=start&&u<=stop&&d<=gate)return 2
 if(u>=-3.15&&u<=taper(d)&&d<=-17.48)return 3
 return 0
}
function ringPaving(cells,prior){
 const masks=Array.from(prior)
 const runs=[
  [-2044,-219,-218],[-2043,-220,-215],[-2042,-219,-212],[-2041,-214,-208],[-2040,-211,-208],[-2039,-209,-208],
  [-2029,-172,-169],[-2028,-173,-166],[-2027,-168,-162],[-2026,-164,-161],[-2025,-164,-161],[-2024,-164,-164],
  [-2015,-124,-123],[-2014,-125,-119],[-2013,-123,-116],[-2012,-118,-113],[-2011,-116,-113],[-2010,-116,-113],
  [-2000,-76,-73],[-2000,-69,-69],[-1999,-76,-68],[-1998,-72,-66],[-1997,-68,-65],[-1996,-68,-68],
  [-1996,-66,-65],[-1994,-72,-72],[-1994,-69,-69],[-1993,-71,-70],[-1986,-28,-27],[-1986,-23,-23],
  [-1985,-29,-22],[-1984,-28,-26],[-1984,-23,-21],[-1983,-20,-17],[-1982,-20,-17],[-1981,-17,-17],
  [-1972,20,20],[-1971,19,23],[-1970,21,27],[-1969,24,29],[-1968,28,30],[-1957,67,69],
  [-1957,73,73],[-1956,67,74],[-1955,73,76],[-1954,76,79],[-1953,76,80],[-1952,78,79],
  [-1943,115,116],[-1942,114,119],[-1941,115,122],[-1940,120,126],[-1939,124,126],[-1938,123,123],
  [-1938,125,126],[-1938,128,128],[-1929,163,163],[-1929,168,168],[-1928,162,169],[-1927,162,170],
  [-1926,167,173],[-1925,170,174],[-1924,172,174],[-1922,166,167],[-1913,210,215],[-1912,213,219],
  [-1911,217,221],[-1910,219,222],[-1909,222,222],[-1899,266,266],[-1898,263,267],[-1897,264,268],
  [-1896,267,270],[-1895,267,267],[-1895,269,271],[-1886,302,305],[-1885,304,305],[-1884,312,312],
  [-1883,311,315],[-1882,312,317],[-1881,316,318],[-1872,348,348],[-1872,350,352],[-1871,350,353],
  [-1870,352,353],[-1869,360,363],[-1868,359,363],[-1867,359,362],[-1867,364,364],[-1866,359,359],
  [-1866,361,362],[-1857,398,401],[-1856,398,401],[-1855,399,399],[-1855,408,409],[-1854,407,411],
  [-1853,407,409],[-1852,407,408],[-1845,448,450],[-1844,447,452],[-1843,446,449],[-1843,452,456],
  [-1842,447,449],[-1842,455,456],[-1841,455,456],[-1840,455,458],[-1839,457,458],[-1599,1266,1267],
  [-1595,1265,1266],[-1585,1313,1315],[-1581,1313,1313],[-1580,1314,1315],[-1571,1362,1363],[-1570,1363,1364],
  [-1566,1362,1363],[-1119,1017,1018],[-1118,1016,1019],[-1117,1016,1019],[-1116,1015,1019],[-1116,1021,1021],
  [-1115,1014,1021],[-1114,1011,1020],[-1114,1022,1022],[-1113,1011,1020],[-1112,1010,1021],[-1111,1011,1022],
  [-1110,1013,1020],[-1109,1014,1021],[-1108,1015,1022],[-1107,1015,1022],[-1106,1017,1022],[-1105,1018,1021],
  [-1103,1024,1026],[-1102,1023,1027],[-1101,1023,1027],[-1100,1023,1029],[-1099,1024,1031],[-1098,1023,1030],
  [-1097,1023,1031],[-1096,1022,1031],[-1095,1018,1022],[-1095,1026,1030],[-1094,1016,1023],[-1094,1028,1028],
  [-1093,1016,1023],[-1092,1016,1023],[-1091,1016,1022],[-1090,1019,1020],[-1089,1050,1050],[-1088,1048,1052],
  [-1087,1047,1053],[-1086,1046,1053],[-1085,1046,1054],[-1084,1044,1056],[-1083,1043,1056],[-1082,1044,1057],
  [-1081,1043,1058],[-1080,1043,1059],[-1079,1043,1059],[-1078,1043,1059],[-1077,1042,1058],[-1076,1041,1059],
  [-1075,1042,1063],[-1074,1041,1063],[-1073,1042,1064],[-1072,1046,1065],[-1071,1048,1065],[-1070,1051,1068],
  [-1069,1052,1068],[-1068,1053,1068],[-1067,1055,1069],[-1066,1056,1071],[-1065,1057,1072],[-1064,1059,1073],
  [-1063,1061,1074],[-1062,1063,1075],[-1061,1065,1076],[-1060,1066,1075],[-1059,1068,1075],[-1058,1070,1075],
  [-1057,1043,1043],[-1057,1072,1076],[-1056,1044,1045],[-1056,1074,1076],[-1055,1029,1029],[-1055,1074,1075],
  [-1054,1028,1028],[-1054,1059,1060],[-1053,1028,1028],[-1053,1037,1037],[-1053,1061,1061],[-1052,1027,1028],
  [-1052,1039,1039],[-1051,1027,1030],[-1051,1040,1040],[-1051,1064,1064],[-1050,1027,1028],[-1050,1066,1066],
  [-1049,1027,1027],[-1048,1034,1035],[-1048,1045,1045],[-1048,1069,1069],[-1046,1071,1071],[-1045,1038,1038],
  [-1044,1051,1052],[-1043,1042,1043],[-1043,1050,1052],[-1042,1049,1053],[-1042,1056,1056],[-1041,1046,1046],
  [-1041,1048,1052],[-1041,1057,1057],[-1041,1098,1099],[-1040,1038,1039],[-1040,1048,1051],[-1040,1097,1099],
  [-1039,1040,1041],[-1039,1095,1100],[-1038,1040,1040],[-1038,1095,1099],[-1037,1030,1030],[-1037,1036,1040],
  [-1037,1053,1053],[-1037,1094,1099],[-1036,1031,1032],[-1036,1035,1040],[-1036,1094,1098],[-1035,1033,1033],
  [-1035,1037,1039],[-1035,1044,1044],[-1035,1057,1057],[-1035,1093,1097],[-1034,1037,1038],[-1034,1094,1096],
  [-1033,1036,1037],[-1033,1095,1095],[-1031,1040,1040],[-1030,1040,1040],[-1030,1042,1042],[-1029,1042,1044],
  [-1028,1043,1045],[-1027,1045,1047],[-1026,1047,1047],[-1955,71,71,1],[-1955,72,72,1],[-1954,72,72,1],
  [-1954,73,73,1],[-1954,75,75,1],[-1954,74,74,1],[-1953,75,75,1],[-1951,70,70,1],[-1951,71,71,1],
  [-1951,72,72,1],[-1984,-25,-25,1],[-1984,-24,-24,1],[-1983,-24,-24,1],[-1980,-24,-24,1],[-1980,-25,-25,1],
  [-1979,-24,-24,1],[-1983,-23,-23,1],[-1983,-22,-22,1],[-1983,-21,-21,1],[-1982,-21,-21,1],[-1979,-23,-23,1]]
 for(const [v,lo,hi,rimOnly] of runs)for(let u=lo;u<=hi;u++){
  const a=Math.floor(u/N),b=Math.floor(v/N),t=cells.get(key(a,b))
  if(!t)continue
  const x=u-a*N,z=v-b*N,i=x+N*z,slot=Math.floor(z/5)*8+Math.floor(x/5)
  // 桝の内側25cm以内で元の草丈がある点は、専用面の下のぼかしだけを止める。
  if(!rimOnly){
   t.interior??=new Uint8Array(N*N)
   t.interior[i]=2
   // 植物の抽選は位置と高さの原データで進め、対象外の株の形・並びを維持。
   if(t.grass)t.grass[i]=0
   if(t.data[4*i+2])t.data[4*i+2]=0
  }
  t.paving??=new Uint16Array(64)
  if(!t.paving[slot])t.paving[slot]=masks.push(0)-1
  masks[t.paving[slot]]|=1<<(5*(z%5)+x%5)
 }
 return new Uint32Array(masks)
}
// 高さと位置を先に固定し、写真で確認できた地被・砂利と低い見切りを一つの外構として組む。
function ringRoots(T,scene,light,nav){
 const pos=[],color=[],idx=[],ground=nav.park.ground
 let state=41024127
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 function put(u,d,h,r,g,b){
  const [x,z]=xy(u,d)
  pos.push(x,ground(x,z)+h,z)
  color.push(Math.round(r),Math.round(g),Math.round(b))
  return pos.length/3-1
 }
 const quad=(a,b,c,d)=>idx.push(a,b,c,c,b,d)
 // 左右の辺、白い見切り、砂利の移り目を同じ端点に置く。円弧は内接折線。
 const wells=[[-1.61,-22.9,1.08,.68],[1.985,-21.55,.64,.50],[1.07,-20.025,.48,.44],[19.94,-17.97,.435,.425]]
 function strip(u0,u1,d0,d1,steps,rows,kind,jitter=.62){
  let prev
  for(let i=0;i<=steps;i++){
   const u=u0+(u1-u0)*i/steps
   let a=d0(u),b=d1(u)
   const line=[]
   if(Math.abs(a-b)<1e-5)b=a
   if(b===a){
    const v=put(u,a,kind===2?.008:.019,kind===2?108:202,kind===2?111:204,kind===2?115:207)
    line.push(v)
    if(prev)for(let j=1;j<=rows;j++)idx.push(prev[j-1],prev[j],v)
    prev=line
    continue
   }
   for(let j=0;j<=rows;j++){
    const inner=i&&j&&i<steps&&j<rows
    const x=u+(inner?(rand()-.5)*jitter*(u1-u0)/steps:0)
    const d=a+(b-a)*(j+(inner?(rand()-.5)*.64:0))/rows
    const k=rand()
    let p
    if(kind===1){
     // 通路側は短い地被。土留めと草はどちらも同じ外周より内側にある。
     p=put(x,d,.034,52+k*28,67+k*37,29+k*20)
    }else if(kind===2){
     // 砂利の中の根鉢。別の円盤を重ねず、同じ三角形網の色と凹凸を替える。
     let ring=3
     for(const [l,t,w,h] of wells)ring=Math.min(ring,((x-l)/w)**2+((d-t)/h)**2)
     const y=.008+(inner?.014*k:0)
     if(ring<=1){
      const l=(.65+.35*Math.min(1,ring*2.2))*(.68+.32*k)
      p=put(x,d,y+(.011*(1-ring)),183*l,148*l,101*l)
     }else{
      const g=72+79*k
      p=put(x,d,y,g-1,g+2,g+6)
     }
    }else{
     const l=(kind===3?208:161)+10*k
     p=put(x,d,.019,l,l+1,l+3)
    }
    line.push(p)
    if(j&&prev){
     if(prev.length===1)idx.push(prev[0],p,p-1)
     else quad(prev[j-1],prev[j],p-1,p)
    }
   }
   prev=line
  }
 }
 strip(left,right,end,()=>back,43,11,1)
 strip(start,stop,end,()=>gate,21,20,2)
 strip(-3.15,corner,end,()=>-17.48,65,62,2)
 // 出口側では敷石がリングへ近づくほど幅を増す。
 const wedge=u=>(u-2.64)/.323-23.24
 const cap=taper(-17.48)
 strip(corner,cap,wedge,()=>-17.48,22,42,2,0)
 const divider=-21.63,knee=taper(divider)
 strip(corner,knee,end,wedge,5,1,3)
 strip(knee,left,end,()=>divider,15,1,3)
 strip(knee,cap,()=>divider,wedge,6,5,4,0)
 strip(right,start,end,()=>-19.275,18,1,3)
 // 細い縁。横材は地面の上に出すぎず、通路の側へ広げない。
 function rim(u,d,x,z,du,dd){
  const section=(s,t)=>[
   put(s,t,.002,81,69,49),put(s,t,.044,116,96,71),
   put(s+du,Math.max(t+dd,end(s+du)),.044,140,119,87),put(s+du,Math.max(t+dd,end(s+du)),.033,95,80,53)]
  const l=section(u,d),r=section(x,z)
  for(let k=0;k<3;k++)quad(l[k],l[k+1],r[k],r[k+1])
 }
 for(let i=0;i<43;i++){
  const u=left+(right-left)*i/43,x=left+(right-left)*(i+1)/43
  rim(u,end(u),x,end(x),0,.023)
 }
 rim(right,back,left,back,0,-.023)
 rim(left,back,left,end(left),.024,0)
 rim(right,end(right),right,back,-.024,0)
 // 出口の地被は株の中心から葉が放射状に張る。土留めと同じ境界で葉幅と長さを制限。
 // 乱数を前庭に閉じ、ほかの樹木の色や生え方に影響させない。
 const postSeed=state
 for(let i=0;i<1350;i++){
  const u=left+.03+rand()*(right-left-.06),d=back-.03-rand()*3.66
  const slack=Math.min(u-left,right-u,back-d,(d-end(u))*.92)-.027
  if(slack<.023)continue
  const h=.092+.070*rand()+.021*Math.cos(u*3.7+d*4.3)
  const hue=.92+.14*rand(),shade=.68+.32*rand(),a=rand()*Math.PI*2
  for(let j=0;j<5;j++){
   const ang=a+2.4*j+.31*rand(),x=Math.cos(ang),z=Math.sin(ang)
   const radius=Math.min(slack*.96,(.161-j*.018)*(.76+.38*rand()))
   const w=Math.min(radius*.36,.032+rand()*.018),l=radius*.59
   const y=h*(.67+.11*j+.23*rand()),t=.032+y
   const k=shade*(.72+.48*rand())
   const p=put(u,d,.034,23*k,49*k,19*k)
   put(u+x*l-z*w,d+z*l+x*w,t-.017,55*k*hue,107*k,39*k)
   put(u+x*l+z*w,d+z*l-x*w,t-.009,69*k*hue,123*k,47*k)
   put(u+x*radius,d+z*radius,t+.013*j-.016,99*k*hue,153*k,69*k)
   idx.push(p,p+1,p+2,p+2,p+1,p+3)
  }
 }
 state=postSeed
 // 竹色の三脚支柱。材の径・組み方は写真の近似。葉と幹本体には既存の grove を使用。
 function rod(s,t,r,shade){
  const ax=t[0]-s[0],az=t[1]-s[1],ay=t[2]-s[2],h=Math.hypot(ax,az),l=Math.hypot(h,ay)
  const c=h?ax/h:1,b=h?az/h:0
  const base=pos.length/3
  for(let j=0;j<6;j++){
   const a=Math.PI*j/3,f=r*Math.cos(a),g=r*Math.sin(a)
   for(const e of [s,t]){
    const k=shade*(.86+.14*rand())
    put(e[0]-b*f+c*g*ay/l,e[1]+c*f+b*g*ay/l,e[2]-g*h/l,177*k,143*k,91*k)
   }
  }
  for(let j=0;j<6;j++){const p=base+j*2,q=base+(j+1)%6*2;quad(p,q,p+1,q+1)}
 }
 function stake(u,d,w,h,a){
  const top=[]
  for(let j=0;j<3;j++){
   const f=a+j*2*Math.PI/3,c=Math.cos(f),s=Math.sin(f)
   const t=[u+w*.48*c,d+w*.48*s,h]
   rod([u+w*c,d+w*s,.018],t,.032,1.03)
   top.push([u+w*.51*c,d+w*.51*s,h-.074])
  }
  for(let j=0;j<3;j++)rod(top[j],top[(j+1)%3],.029,.73)
 }
 for(const [u,d,w,h,a]of [[7.32,-21.03,.46,1.20,.57],[9.96,-20.22,.46,1.24,1.35],[12.70,-20.02,.42,1.19,.36],
  [19.94,-17.97,.42,1.19,1.53],[1.985,-21.55,.47,1.20,.8],[1.07,-20.025,.42,1.15,.52],[-1.36,-22.89,.45,1.21,.41]])stake(u,d,w,h,a)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Uint8BufferAttribute(color,3,true))
 geo.setIndex(idx)
 geo.computeVertexNormals()
 geo.computeBoundingSphere()
 const mat=light.material(5,null,[1,1,1],true)
 mat.side=T.DoubleSide
 const mesh=new T.Mesh(geo,mat)
 mesh.name='C02 前庭の環状通路側・地被と砂利'
 scene.add(mesh)
 const base=nav.blocked
 nav.blocked=(x,z)=>!!ringAt(x,z)||base(x,z)
}
 return {ringRoots,ringPaving,ringAt}
})()

function surface(scene,field,open){
  const masks=ringPaving(field.cells,clearPaving(field.cells))
  const side=N*9,trim=16,pixels=side*(side-trim*2),rows=side-trim*2+Math.ceil((40256+2*masks.length)/side)
  const rgba=new Uint8Array(side*rows*4)
  const edge=new Uint16Array(pixels),left=new Uint16Array(side),right=new Uint16Array(side)
  const texture=new T.DataTexture(rgba,side,rows)
  texture.magFilter=texture.minFilter=T.LinearFilter
  const origin=new T.Vector2(Infinity,Infinity)
  const mats=new Set()
  let plaza
  for(const m of scene.children){
    if(m.name==='夢洲の地面')plaza=m.material
    if(m.userData.group===100&&m.material.uniforms?.kind?.value===2){
      const mat=m.material
      // 草地と判定している面の色幅と細部だけを調整し、木床・外装・白い膜には触れない。
      const anchor='base=texture2D(grass,local*.27).rgb*vec3(.69,1.06,.61);'
      mat.fragmentShader=mat.fragmentShader.replace(anchor,`{
        vec3 tuft=texture2D(grass,local*.277).rgb;
        vec3 windrow=texture2D(grain,local*vec2(.029,.31)).rgb;
        vec3 scatter=texture2D(grass,P.xz*mat2(.53,.26,-.26,.53)).rgb;
        float dry=smoothstep(.35,.72,windrow.g+.19*scatter.r);
        base=(.64*tuft+.36*scatter)*mix(vec3(.648,.995,.483),vec3(.916,1.143,.563),dry);
        base*=.86+.26*windrow.r;
        float proximal=1.-smoothstep(4.,13.,dist);
        base*=1.-proximal*.18;
        occ*=1.-proximal*.16;
        n=normalize(n+vec3(scatter.g-.5,0.,scatter.b-.5)*(.35*proximal));
      }`)
      mat.needsUpdate=true
    }
    if(m.name==='静けさの森・築山と歩道'){
      // 地表のフラグメントシェーダーは既に16スロット使用。森では既存の地形頂点を使う。
      const g=m.geometry,p=g.attributes.position,cover=new Uint8Array(4*p.count)
      if(g.userData.fine)bankCover(g,field,cover)
      else for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),t=field.cells.get(key(tile(x),tile(z)))
        if(!t)continue
        const j=Math.round((x-t.x)*5)+N*Math.round((z-t.z)*5)
        cover[4*i+2]=t.contact[j]
        if(!t.data[4*j]||t.interior?.[j]===2)continue
        cover[4*i]=lush(t,j)
        cover[4*i+1]=t.grass?.[j]?0:Math.min(255,t.data[4*j+1]*2)
        cover[4*i+3]=255
      }
      g.setAttribute('bedCover',new T.BufferAttribute(cover,4,true))
      // 森の植栽の区画の外にある植え床。区画の印で消さず、遠くでも床の色を残す。
      const clear=new Uint8Array(p.count)
      if(open)for(let i=0;i<p.count;i++)clear[i]=open(p.getX(i),p.getZ(i))
      g.setAttribute('bedOpen',new T.BufferAttribute(clear,1,true))
      mats.add(m.material)
    }
  }
  if(!plaza||!mats.size)throw Error('植樹床は island の後に初期化してください')
  // 光の広場の植栽2帯は専用面上。元が同じ舗装用のときだけ土と接地影を共用する。
  const slope=scene.children.find(m=>m.name==='光の広場・舗装勾配')
  const base=slope?.material
  if(base&&base.uniforms?.kind?.value===1&&!base.uniforms.mapped.value&&
     base.vertexShader===plaza.vertexShader&&base.fragmentShader===plaza.fragmentShader&&
     base.uniforms.tint.value.equals(plaza.uniforms.tint.value)){
    slope.material=plaza
    playSoil(field.cells,key)
    // 06OC95894B/C。白い舗装で終わる縁を近景と遠景で共用。20cm格子の X、Z 始端、終端。
    const ends=[1350,-94,-93,1351,-95,-91,1352,-95,-90,1353,-94,-90,1354,-92,-89,1355,-90,-89,1360,-60,-57,1361,-59,-56,1362,-59,-56,1363,-58,-57,1366,-56,-56,1367,-57,-56,1368,-58,-56,1369,-58,-56,1370,-57,-56,1379,-61,-60,1380,-61,-60,1381,-61,-60,1382,-61,-60,1385,-63,-63,1386,-64,-62,1387,-64,-62,1388,-63,-63,1405,-59,-58,1406,-60,-58,1407,-61,-59,1408,-62,-60,1409,-63,-61,1410,-63,-62,1437,-68,-67,1438,-68,-67,1439,-68,-67,1440,-68,-67,1441,-67,-67,1442,-68,-67,1443,-68,-67,1461,-73,-71,1462,-73,-71,1463,-73,-71,1464,-73,-73,
      // 光の広場。砂利の外にあるゴム舗装と板状座面下の旧土色を外す。
      1336,-93,-91,1337,-94,-91,1338,-95,-92,1339,-96,-93,1340,-96,-93,1341,-97,-95,1342,-98,-96,1343,-99,-96,1344,-99,-97,1345,-99,-97,1346,-100,-97,1347,-99,-97,1348,-98,-97,1349,-98,-96,1350,-98,-95,1351,-97,-96,1355,-92,-91,1358,-60,-58,1359,-61,-58,1362,-55,-54,1363,-56,-54,1364,-58,-54,1365,-58,-55,1366,-57,-57,
      // 06OC95894Bの西縁と06OC95990C南の島。白い敷き砂利より座板側に出た被覆だけを止める。
      1189,-250,-249,1190,-250,-248,1191,-251,-247,1192,-251,-249,1193,-252,-251,1194,-254,-254,1195,-268,-264,1196,-269,-264,1197,-271,-263,1198,-271,-271,
      1409,44,44,1410,44,45,1411,44,44,1421,23,23,1446,29,29,1446,57,57,1447,57,57,1448,57,57,1449,30,30,1450,28,30,1451,28,30,1452,28,30,1461,52,52]
    for(let n=0;n<ends.length;n+=3){
      const u=ends[n],a=Math.floor(u/N)
      for(let v=ends[n+1];v<=ends[n+2];v++){
        const b=Math.floor(v/N),t=field.cells.get(key(a,b))
        if(!t)continue
        t.interior??=new Uint8Array(N*N)
        t.interior[u-a*N+(v-b*N)*N]=2
      }
    }
  }
  extendVerges(field.cells,key)
  domeBeds(field.cells,key,true)
  mats.add(plaza)
  islandLawn(field.cells,true)
  lowIsles(field.cells)
  lawnPlot(field.cells)
  isleCells(field.cells)
  rockCells(field.cells)
  gateCells(field.cells)
  gateBedCells(field.cells)
  cornerCells(field.cells)
  electricCells(field.cells)
  westCells(field.cells)
  const anchor='float lambert=sat(dot(n,sun));'
  for(const mat of mats){
    if(!mat.fragmentShader.includes(anchor))throw Error('植樹床の地表照明の挿入位置を確認してください')
    const outer=mat===plaza
    if(outer){
      // 夢洲の平面は mapped=false で tex が未使用。舗装、湿潤反射用の他のスロットを維持。
      if(mat.uniforms.mapped.value)throw Error('地表テクスチャが既に割当済みです')
      mat.uniforms.tex=wrap(texture)
    }else{
      mat.vertexShader='attribute vec4 bedCover; attribute float bedOpen; varying vec4 factors; varying float openBed;\n'+mat.vertexShader.replace('void main(){','void main(){factors=bedCover;openBed=bedOpen;')
      mat.fragmentShader='varying vec4 factors; varying float openBed;\n'+mat.fragmentShader
    }
    mat.uniforms.bedOrigin=wrap(origin)
    mat.fragmentShader=`
    uniform vec2 bedOrigin;
    // 斜めの視線では投影幅で細かな土粒を減衰させる。
    float soilGrain(vec2 p){
      vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
      a+=dot(a,a.yzx+19.19);
      return fract((a.x+a.y)*a.z);
    }
    `+mat.fragmentShader.replace(anchor,`
    vec2 bedUv=(P.xz-bedOrigin+.1)/80.;
    vec2 soilWidth=fwidth(P.xz);
    float bedDist=length(vec3(cameraPosition.xz-P.xz,.44*(cameraPosition.y-P.y)));
    #ifdef RAISED_BED
    const bool raisedBed=true;
    if(P.y<.001)discard;
    #else
    const bool raisedBed=false;
    #endif
    ${outer?`
    // 公式109-2、植床台帳4。補修域の外でなじませ、輪郭は既存の20cm格子だけで決める。
    float eastKeep=0.;
    if(!raisedBed&&bedDist>91.&&abs(P.y)<.004&&all(lessThan(abs(P.xz-vec2(493.4,-136.3)),vec2(5.5))))
      eastKeep=1.-smoothstep(4.,5.5,length(P.xz-vec2(493.4,-136.3)));
    `:''}
    if(raisedBed||${outer?'bedDist<94.75||eastKeep>0.':'(openBed>.01||bedDist<31.&&all(greaterThan(bedUv,vec2(.0)))&&all(lessThan(bedUv,vec2(1.))))'}){
      vec4 soil=${outer?'bedDist<28.?textureLod(tex,(P.xz-bedOrigin+vec2(.1,-3.1))/(.2*vec2(textureSize(tex,0))),0.):vec4(0.)':'factors'};
      // 縁の補間で被覆だけが薄まり、茶色くにじむのを防ぐ。
      soil.r=min(1.,soil.r/clamp(soil.a,.4,1.));
      ${outer?'':'soil.a=max(soil.a*smoothstep(.4,.89,textureLod(tex,U,0.).r),openBed);'}
      float strength=1.-smoothstep(24.,${outer?'28.':'31.'},bedDist);
      float blend=raisedBed?1.:smoothstep(${outer?'.446,.446+.03+min(.1,2.*max(soilWidth.x,soilWidth.y))':'.19,.47'},soil.a+.054*(sampleGrit.r-.5)${outer?'+.07*(soilGrain(floor(P.xz*41.))-.5)':''})*${outer?'strength':'mix(strength,1.,smoothstep(.0,.19,openBed))'};
      ${outer?`
      #ifndef RAISED_BED
        if(bedDist>24.){
          // 20cm格子で近景と同じ5段の平滑化を行う。補間する4中心の範囲は6×6点。
          // 1mブロックの境界や負座標でも4区画から読み出せる。
          vec2 cellXZ=P.xz*5.;
          ivec2 firstCell=ivec2(floor(cellXZ))+99998;
          ivec2 meter=firstCell/5%200;
          ivec2 shiftBed=firstCell%5;
          vec2 fraction=fract(cellXZ);
          uvec4 blocks=uvec4(0u),paving=uvec4(0u);
          for(int packIndex=0;packIndex<4;packIndex++){
            ivec2 qBed=(meter+ivec2(packIndex%2,packIndex/2))%200;
            int address=qBed.y*200+qBed.x;
            if(eastKeep>0.)address=40000+(qBed.y-56)*16+qBed.x-86;
            uvec4 packedBed=uvec4(texelFetch(tex,ivec2(address%360,328+address/360),0)*255.+.5);
            blocks[packIndex]=packedBed.x|(packedBed.y<<8)|(packedBed.z<<16)|(packedBed.w<<24);
            uint refBed=blocks[packIndex];
            if(packIndex==0&&refBed==0u)break;
            // 通常の1mは1回の取得。明示の舗装を含む場合だけ末尾の実データと境界を読む。
            if(refBed>0u&&refBed<33554432u){
              int placeBed=40256+2*int(refBed);
              ivec2 pairUV=ivec2(placeBed%360,328+placeBed/360);
              uvec4 dataBed=uvec4(texelFetch(tex,pairUV,0)*255.+.5);
              uvec4 maskBed=uvec4(texelFetch(tex,pairUV+ivec2(1,0),0)*255.+.5);
              blocks[packIndex]=dataBed.x|(dataBed.y<<8)|(dataBed.z<<16)|(dataBed.w<<24);
              paving[packIndex]=maskBed.x|(maskBed.y<<8)|(maskBed.z<<16)|(maskBed.w<<24);
            }
          }
          const uint cells25=33554431u;
          float coverage=0.;
          if(((blocks.x|blocks.y|blocks.z|blocks.w)&cells25)!=0u){
            coverage=1.;
            if(((blocks.x&blocks.y&blocks.z&blocks.w)&cells25)!=cells25){
              uvec4 totals=uvec4(0u);
              for(int rowBed=0;rowBed<6;rowBed++){
                int hBed=shiftBed.y+rowBed;
                uvec2 sliceBed=hBed<5?blocks.xy:blocks.zw;
                sliceBed=(sliceBed>>(5*(hBed%5)))&31u;
                uint lineBed=(sliceBed.x|(sliceBed.y<<5))>>shiftBed.x;
                uvec2 pairBed=uvec2(lineBed,lineBed>>1);
                // 左右2点の横方向の重みは1、4、6、4、1。縦方向にも同じ順で掛ける。
                uvec2 weighted=(pairBed&1u)+((pairBed&2u)<<1)+((pairBed&4u)>>1)*3u+((pairBed&8u)>>1)+((pairBed&16u)>>4);
                totals+=weighted.xyxy*((uvec4(0x14641u,0x14641u,0x146410u,0x146410u)>>(4*rowBed))&15u);
              }
              if((paving.x|paving.y|paving.z|paving.w)!=0u){
                for(int h=0;h<4;h++){
                  ivec2 centre=shiftBed+ivec2(2+h%2,2+h/2);
                  uint mask=paving[centre.x/5+2*(centre.y/5)];
                  if(((mask>>(centre.x%5+5*(centre.y%5)))&1u)!=0u)totals[h]=0u;
                }
              }
              vec4 smoothBed=vec4((totals*255u+128u)>>8)/255.;
              coverage=mix(mix(smoothBed.x,smoothBed.y,fraction.x),mix(smoothBed.z,smoothBed.w,fraction.x),fraction.y);
            }
            // 5格子の平均色は中心にある。既に読んだ4点から空のセルを除き、色だけを補間。
            vec2 bw=(vec2(shiftBed)+fraction)*.2;
            vec4 weights=vec4(1.-bw.x,bw.x,1.-bw.x,bw.x)*vec4(1.-bw.y,1.-bw.y,bw.y,bw.y);
            weights*=vec4(notEqual(blocks&cells25,uvec4(0u)));
            float density=dot(weights,vec4(blocks>>25))/max(1.e-6,dot(weights,vec4(127.)));
            soil.r=mix(soil.r,density,1.-strength);
            blend+=smoothstep(.374,.57,coverage+.054*(sampleGrit.r-.5))*(1.-strength)*(1.-smoothstep(91.,94.75,bedDist)*(1.-eastKeep));
          }
        }
      #endif`:''}
      occ*=1.-.32*soil.b*strength*(1.-blend);
      if(blend>.001){
        vec2 q=P.xz*mat2(.8,.6,-.6,.8);
        vec3 chips=textureLod(grain,q*1.31,clamp(log2(max(.5,dist*.46)),0.,5.)).rgb;
        vec3 humus=textureLod(grain,q*.517,clamp(log2(max(.5,dist*.18)),0.,4.)).rgb;
        float collar=soil.b*strength;
        float cover=smoothstep(.2,.72,soil.r)*${outer?'(raisedBed?strength:1.)':'mix(strength,1.,openBed)'};
        float leafy=smoothstep(.38,.73,humus.g+.19*chips.b)*cover*(1.-collar);
        // 低い緑の被覆。暗い芝と表土の境目に地際の細葉の陰影を残す。
        float matCover=smoothstep(.72,.94,soil.r)*(1.-smoothstep(.119,.241,soil.g));
        leafy=max(leafy,matCover*(.73+.25*humus.g)*(1.-collar)*strength);
        // 会場の西端の盛り上げた床。細かな被覆の表が届かない28m以遠でも、茶色い裸地に見せない。
        if(raisedBed&&P.x< -560.)leafy=max(leafy,(1.-strength)*(.62+.38*humus.g));
        float footprint=max(soilWidth.x,soilWidth.y);
        vec2 cluster=q*vec2(38.,53.)+2.7*humus.gb;
        float seed=soilGrain(floor(cluster));
        vec2 offset=fract(cluster)-.5-.58*(vec2(seed,soilGrain(floor(cluster)+12.9))-.5);
        float speck=(1.-smoothstep(.114,.29,length(offset)))*smoothstep(.62,.935,seed);
        float grit=(soilGrain(floor(q*193.))-.5)*(1.-smoothstep(.003,.012,footprint));
        float edge=1.-smoothstep(.008,.031,footprint);
        vec2 grainTilt=offset*edge*(1.-smoothstep(.077,.26,length(offset)));
        vec2 micro=vec2(chips.r-.5, chips.g-.5)*.38+grainTilt*(.86+seed)+vec2(grit,-grit)*.24;
        float fleck=(seed-.5)*(1.-smoothstep(.013,.043,footprint));
        // 芝と土の色。協会の360度実写の日なたで、隣の床との明るさの比から決めた（一覧.md のS02）。
        float dryTurf=smoothstep(.36,.72,textureLod(grain,P.xz*.083,1.).g*.6+humus.r*.4);
        vec3 turfTone=mix(vec3(.308,.386,.174),vec3(.422,.415,.220),dryTurf*.6);
        // 葉の束の陰影。立体の芝が届かない所でも、のっぺりした面に見せない。
        float bunch=textureLod(grain,P.xz*vec2(.83,.91),clamp(log2(max(.5,dist*.29)),0.,5.)).g+.7*textureLod(grain,P.zx*.31+.4,clamp(log2(max(.5,dist*.1)),0.,4.)).r;
        turfTone*=.62+.62*smoothstep(.45,1.15,bunch);
        // 立体の草が届かない距離では、測量の丈が高い所に下草の色を出す。大阪市の空中写真と公式VR 360・369で、森の地面は下草に覆われ土が見えない。
        float under=smoothstep(14.,30.,dist)*smoothstep(.09,.20,soil.g)*cover*(1.-collar);
        turfTone=mix(turfTone,vec3(.205,.262,.142)*(.62+.62*smoothstep(.45,1.15,bunch)),under);leafy=max(leafy,.94*under);
        vec3 tint=mix(vec3(.415,.385,.360),turfTone,leafy);
        ${outer?`
        // 679-0 の芝。接地部と日陰は既存の光源を使い、下地の植栽色のみ補う。
        if(all(lessThan(abs(P.xz-vec2(342.3,28.9)),vec2(2.3,2.5)))){
          vec2 margin=vec2(2.3,2.5)-abs(P.xz-vec2(342.3,28.9));
          float lawn=0.;
          for(int j=0;j<5;j++){
            vec2 uvBed=(P.xz-bedOrigin+vec2(.1,-3.1)+vec2((j==1?.164:j==2?-.164:0.),(j==3?.164:j==4?-.164:0.)))/(.2*vec2(textureSize(tex,0)));
            vec2 mark=j==0?soil.rg:textureLod(tex,uvBed,0.).rg;
            lawn+=smoothstep(.765,.998,mark.r)*(1.-smoothstep(.015,.257,mark.g))*(j==0?.32:.17);
          }
          float turf=lawn*smoothstep(.003,.64,min(margin.x,margin.y))*(1.-collar)*strength;
          tint=mix(tint,vec3(.487,.741,.216),turf);
          occ+=.15*turf*blend*(1.-occ);
        }
        // 公式151-1・152-3。館名板の奥は淡い砂地。敷いた砂の縁に残る土も同じ色にそろえる。
        vec2 nomo=P.xz-vec2(471.773,-16.906);
        float along=dot(nomo,vec2(-.63826,.76982)),behind=dot(nomo,vec2(.76982,.63826));
        float dryGrass=(1.-smoothstep(4.2,7.6,abs(along-1.1)))*(1.-smoothstep(3.7,7.4,abs(behind-3.4)));
        if(dryGrass>.0){
          float straw=smoothstep(.34,.79,.61*humus.g+.26*chips.g+.21*soil.r);
          vec3 shortGrass=mix(vec3(.505,.48,.515),vec3(.455,.435,.46),straw);
          tint=mix(tint,shortGrass,.91*dryGrass*(1.-collar));
        }
        // 公式109-2。東ゲートの樹下は低い草と褐色の地面。株元を避けた外周に白い小石。
        float east=1.-smoothstep(3.8,5.5,length(P.xz-vec2(493.4,-136.3)));
        if(east>.0){
          float lawn=smoothstep(.25,.66,humus.g+.27*chips.g-.12*seed);
          tint=mix(tint,mix(vec3(.345,.294,.177),vec3(.249,.317,.123),lawn),east*.84*(1.-collar));
          float rim=(1.-smoothstep(.56,.84,soil.a+.1*(chips.r-.5)))*strength;
          float stone=.43+.39*seed+.14*chips.r;
          tint=mix(tint,vec3(stone,stone*.99,stone*.96),rim*east*(1.-collar));
        }
        `:''}
        tint*=.46+.57*chips.r+.41*humus.r+.23*sampleGrit.b+.36*grit+.22*fleck;
        tint+=vec3(.118,.086,.047)*speck*(1.-smoothstep(.008,.024,footprint));
        ${outer?`
        // 西ゲート南の道路脇。航空写真で緑が続き、元の地表も草色のところだけ短い草をつなぐ。
        // 地際が未測のため、舗装・路肩・床の範囲と、既存の植え位置はそのまま。
        if(abs(P.x+447.)<16.&&abs(P.z+121.)<13.){
          float strip=P.x+.65*(P.z+120.);
          float bank=1.-smoothstep(2.4,4.7,min(abs(strip+454.),abs(strip+439.)));
          bank*=1.-smoothstep(7.,12.,abs(P.z+121.));
          float edgeGrass=smoothstep(.008,.046,base.g-max(base.r,base.b))*bank*(1.-collar);
          vec3 sod=base*(.83+.27*chips.g+.09*grit);
          tint=mix(tint,sod,edgeGrass*(1.-.29*smoothstep(.58,1.,soil.a)));
        }
        `:''}
        tint*=1.-.16*rain;
        base=mix(base,tint,blend);
        occ*=1.-blend*(.48*collar+.18*cover+.14*soil.g*strength);
        vitrified*=1.-blend;
        n=normalize(n+vec3(micro.x,0.,micro.y)*(blend*strength));
      }
    }
    `+anchor)
    if(outer)mat.fragmentShader=avenueSoil(mat.fragmentShader)
    mat.needsUpdate=true
  }
  // 遠くの平地にも植樹床の輪郭を残す。1m四方の実データ25点を25bit、
  // 土と地被の比率を7bitで同じテクスチャの下端へ。別の面やサンプラは増やさない。
  const bank=new Uint8Array(bytes)
  function word(k,bits){
    rgba[k]=bits
    rgba[k+1]=bits>>8
    rgba[k+2]=bits>>16
    rgba[k+3]=bits>>24
  }
  for(let i=1;i<masks.length;i++)word(4*(pixels+40256+2*i+1),masks[i])
  function distantBeds(cx,cz,radius=12){
    const ox=origin.x/8+4,oz=origin.y/8+4
    for(let j=cz-radius;j<=cz+radius;j++)for(let i=cx-radius;i<=cx+radius;i++){
      if(Math.abs(i-ox)<=12&&Math.abs(j-oz)<=12)continue
      // 8m区画ごとに循環。歩行で新たに入った行・列だけを差し替える。
      const at=4*(pixels+8*((i+2500)%25)+1600*((j+2500)%25))
      const t=field.cells.get(key(i,j))
      if(!t||t.shadowOnly&&!t.banks){
        // 空区画のうち、隣の区画にも土がない場合は最初の1回で読み終える。
        // 空の25点に上位の印だけがあるときは、平滑化で隣を参照する。
        const rightTile=field.cells.has(key(i+1,j)),down=field.cells.has(key(i,j+1))
        for(let v=0;v<8;v++){
          const k=at+800*v
          rgba.fill(0,k,k+32)
          if(rightTile)rgba[k+31]=2
        }
        if(down)for(let u=0;u<8;u++)rgba[at+5603+4*u]=2
        if(field.cells.has(key(i+1,j+1)))rgba[at+5631]=2
        continue
      }
      const inside=t.interior,b=t.banks?bank:null,d=b||t.data
      if(b){
        b.set(t.data)
        blendStock(t,b,0,N)
      }
      for(let v=0;v<8;v++)for(let u=0;u<8;u++){
        let bits=0,sum=0,n=0
        for(let l=0;l<5;l++){
          let k=(5*v+l)*N+5*u
          for(let a=0;a<5;a++,k++){
            const g=d[4*k]
            if(!g||inside?.[k]===2)continue
            bits|=1<<(5*l+a)
            sum+=lush(t,k)
            n++
          }
        }
        const h=at+v*800+u*4
        // 被覆色の上位7bitが全て0で下位が非0の場合を舗装表への参照に使う。
        bits|=(n?Math.max(1,Math.round(sum*127/(255*n))):1)<<25
        const slot=t.paving?.[8*v+u]
        if(slot)word(4*(pixels+40256+2*slot),bits)
        word(h,slot||bits)
      }
    }
  }
  function update(p){
    const x0=8*(tile(p.x)-4),z0=8*(tile(p.z)-4)
    if(origin.x===x0&&origin.y===z0)return
    if(origin.x===Infinity){
      // 初回だけ東ゲートの16m四方（X486〜501、Z−144〜−129）を同じ手順で詰める。
      // 循環領域の後ろの空き320画素中256画素を使用。通常の初回転送で循環領域は全て上書き。
      distantBeds(61,-18,1)
      for(let j=0;j<16;j++){
        const head=4*(pixels+(56+j)*200+86)
        rgba.copyWithin(4*(pixels+40000+16*j),head,head+64)
      }
    }
    distantBeds(x0/8+4,z0/8+4)
    origin.set(x0,z0)
    rgba.fill(0,0,4*pixels)
    edge.fill(0)
    left.fill(side)
    right.fill(0)
    for(let j=0;j<9;j++)for(let i=0;i<9;i++){
      const t=field.cells.get(key(x0/8+i,z0/8+j))
      if(!t)continue
      // 近景は真ん中の72×65.6m。最短辺まで28.8m、土の補間範囲は28m。
      const b=t.banks?bank:null
      if(b){b.fill(0);blendStock(t,b,0,N)}
      for(let v=j===0?trim:0;v<(j===8?N-trim:N);v++){
        const row=j*N+v-trim
        let k=4*(row*side+i*N),any=false
        for(let u=0;u<N;u++,k+=4){
          const index=v*N+u
          rgba[k+2]=t.contact[index]
          if(t.interior?.[index]===2)continue
          const g=t.data[index*4]
          if(g){
            // 草の層がある所は、株の間も低い緑で埋まる。丈は立体の葉束が受け持つ。
            rgba[k]=lush(t,index)
            rgba[k+1]=t.grass?.[index]?0:Math.min(255,2*t.data[index*4+1])
          }else if(b&&b[4*index])rgba[k]=b[4*index]
          else continue
          rgba[k+3]=255
          any=true
        }
        if(any){
          left[row]=Math.min(left[row],Math.max(2,i*N-2))
          right[row]=Math.max(right[row],Math.min(side-2,i*N+N+2))
        }
      }
    }
    // 被覆の境界だけを平滑化。接地点・占有・草丈は元の格子から変えない。
    for(let r=0;r<side-2*trim;r++){
      const end=r*side+right[r]
      for(let i=r*side+left[r];i<end;i++){
        const k=4*i+3
        edge[i]=rgba[k-8]+4*rgba[k-4]+6*rgba[k]+4*rgba[k+4]+rgba[k+8]
      }
    }
    for(let r=2;r<side-2*trim-2;r++){
      const start=r*side+Math.min(left[r-2],left[r-1],left[r],left[r+1],left[r+2])
      const end=r*side+Math.max(right[r-2],right[r-1],right[r],right[r+1],right[r+2])
      for(let i=start;i<end;i++){
        rgba[i*4+3]=(edge[i-2*side]+4*edge[i-side]+6*edge[i]+4*edge[i+side]+edge[i+2*side]+128)>>8
      }
    }
    // ぼかしが隣の舗装まで戻るのを防ぐ。周囲の植床の濃度・接地影は保持する。
    for(let j=0;j<9;j++)for(let i=0;i<9;i++){
      const cuts=field.cells.get(key(x0/8+i,z0/8+j))?.paving
      if(!cuts)continue
      for(let l=0;l<64;l++){
        let mask=masks[cuts[l]]
        while(mask){
          const a=31-Math.clz32(mask),y=j*N+5*Math.floor(l/8)+Math.floor(a/5)-trim
          if(y>=0&&y<side-2*trim)rgba[4*(y*side+i*N+5*(l%8)+a%5)+3]=0
          mask^=1<<a
        }
      }
    }
    texture.needsUpdate=true
  }
  return {plaza,update}
}

// 同じ株の基部と伸長方向を近・中距離で共用する。葉の両縁、中肋、葉先を別の頂点にする。
function foliage(shrub,near,detail=false){
  const rand=random(shrub?42051:17274)
  const xyz=[],colors=[],indices=[],uv=[]
  function vertex(x,y,z,w,t,tone){
    xyz.push(x,y,z)
    uv.push(w,t)
    colors.push(...tone)
    return xyz.length/3-1
  }
  function leaf(x,y,z,a,r,h,bend,width,shade){
    const dx=Math.cos(a),dz=Math.sin(a),lean=rand()-.5
    const steps=detail?(shrub?6:9):near?4:2
    const base=vertex(x,y,z,0,0,shade.map(v=>v*.64))
    let start=base
    for(let k=1;k<steps;k++){
      const t=k/steps,b=Math.sin(t*Math.PI)
      const w=width*(shrub?b**.68:(1-.87*t*t)*(.87+.28*b))
      // 細葉は二次ベジェ曲線。葉先が外へ垂れ、基部から途中まで立ち上がる。
      const curve=2.*t*(1.-t)
      const u=(shrub?t:t*t+curve*(.208+.257*lean))*r
      const shift=lean*curve*(shrub?.08:.186)
      const roll=lean*(.63+t*1.94)+.11*b
      const height=shrub?t*h+b*bend:t*t*h+curve*(.78*h+1.72*bend)
      const i=xyz.length/3
      for(const side of near?[-1,0,1]:[-1,1]){
        const off=w*side
        vertex(x+u*dx-(off+shift)*dz,y+height+roll*off-Math.abs(off)*.23,z+u*dz+(off+shift)*dx,side,t,
          shade.map(v=>v*(.79+.21*t+(side===0?.068:side*.05))))
      }
      for(let j=0;j<(near?2:1);j++){
        if(k===1)indices.push(base,i+j,i+j+1)
        else indices.push(start+j,i+j,i+j+1,start+j,i+j+1,start+j+1)
      }
      start=i
    }
    const end=vertex(x+dx*r,y+h,z+dz*r,0,1,shade.map(v=>v*1.12))
    for(let j=0;j<(near?2:1);j++)indices.push(start+j,end,start+j+1)
  }
  function stem(dx,h,dz,angle){
    const i=xyz.length/3
    for(let j=0;j<3;j++){
      const a=angle+j*tau/3,u=.016*Math.cos(a),v=.016*Math.sin(a)
      vertex(u,0,v,0,-1,[.17,.116,.065])
      vertex(dx+u*.36,h,dz+v*.36,0,-1,[.299,.31,.121])
      const s=i+2*j,t=i+2*((j+1)%3)
      indices.push(s,t,t+1,s,t+1,s+1)
    }
  }
  if(shrub){
    for(let j=0;j<7;j++){
      const a=2.4*j+.42*rand(),s=j/7
      const h=.93-.38*s+.135*(rand()-.5),d=.11+.69*s
      const dx=d*Math.cos(a),dz=d*Math.sin(a)
      if(near||j<3)stem(dx,h,dz,a)
      for(let k=0;k<11;k++){
        const t=1-.075*k,l=.221+.203*rand()
        const hue=rand(),theta=a+2.4*k+rand()*.54,v=.181*rand()-.092
        const tone=[.205+.2*hue,.352+.165*hue,.124+.09*hue]
        if(near||j<3&&k%2===0)leaf(dx*t,t*h,dz*t,theta,l,v,.02+.063*l,near?.041+.021*hue:.142,tone)
        else rand()
      }
    }
  }else{
    for(let j=0;j<(detail?31:19);j++){
      const a=2.39996*j+.37*rand(),f=Math.sqrt(rand())
      const h=(.94-.71*f*f)*(.82+.26*rand()),tone=rand()
      if(near||j<7)leaf(0,0,0,a,.09+.91*f,h,.099+.247*f,(detail?.009:near?.016:.068)+.021*rand(),
        [.169+.18*tone,.307+.168*tone,.079+.048*tone])
      else {rand();rand()}
    }
  }
  let radius=0
  for(let i=0;i<xyz.length;i+=3)radius=Math.max(radius,Math.hypot(xyz[i],xyz[i+2]))
  for(let i=0;i<xyz.length;i+=3){xyz[i]/=radius;xyz[i+2]/=radius}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// 同一株の上層の葉が遮る空の割合の描画近似。初期化時に一度だけ計算する。
function skyView(g){
  const p=g.attributes.position,n=g.attributes.normal
  const ao=new Float32Array(p.count)
  const step=Math.max(1,Math.floor(p.count/124))
  for(let i=0;i<p.count;i++){
    let obscured=0
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    for(let j=0;j<p.count;j+=step){
      const dy=p.getY(j)-y
      if(dy<.048)continue
      const dx=p.getX(j)-x,dz=p.getZ(j)-z
      const rr=dx*dx+dz*dz
      if(rr>.168)continue
      obscured+=Math.min(1.,.014/(.008+rr+.23*dy*dy))*(.4+.6*Math.abs(n.getY(j)))
    }
    ao[i]=.48+.52/(1.+obscured*.193)
  }
  g.setAttribute('skyView',new T.BufferAttribute(ao,1))
  return g
}

function leaves(light,park){
  return new T.ShaderMaterial({
    uniforms:{...light.uniforms,forestFloor:wrap(park.texture)},
    side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      varying vec3 P,N,C;
      varying vec2 L;
      varying float H,openSky;
      attribute float skyView;
      void main(){
        openSky=skyView;
        P=(instanceMatrix*vec4(position,1.)).xyz;
        mat3 basis=mat3(instanceMatrix);
        N=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])))+vec3(1.e-9));
        C=color*instanceColor;
        H=position.y;
        L=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:air+shade+`
      varying vec3 P,N,C;
      varying vec2 L;
      varying float H,openSky;
      uniform float captureFloor;
      uniform sampler2D forestFloor;
      uniform highp sampler3D bounce;
      float shadeLeaf(vec3 p){
        vec3 q=(nearTransform*vec4(p+vec3(.0,.011,.0),1.)).xyz*.5+.5;
        if(max(abs(q.x-.5),abs(q.y-.5))>.497){
          q=(shadowTransform*vec4(p+vec3(.0,coarse,.0),1.)).xyz*.5+.5;
          if(max(abs(q.x-.5),abs(q.y-.5))>.499)return 1.;
          return smoothstep(-.00022,.0001,texture2D(shadow,q.xy).r-q.z);
        }
        vec2 uv=q.xy*vec2(textureSize(closeShadow,0))-.5;
        ivec2 a=ivec2(floor(uv));
        vec2 t=fract(uv);
        vec4 d=vec4(texelFetch(closeShadow,a,0).r,texelFetch(closeShadow,a+ivec2(1,0),0).r,
                    texelFetch(closeShadow,a+ivec2(0,1),0).r,texelFetch(closeShadow,a+ivec2(1,1),0).r);
        vec4 w=smoothstep(-.000083,.000039,d-q.z);
        return mix(mix(w.x,w.y,t.x),mix(w.z,w.w,t.x),t.y);
      }
      void main(){
        if(P.y<captureFloor)discard;
        vec3 v=normalize(cameraPosition-P),n=normalize(N);
        n=dot(n,v)<0.?-n:n;
        float facing=dot(n,sun);
        float through=pow(sat(dot(-v,sun)),4.)*sat(.4-facing);
        float nearLeaf=1.-smoothstep(1.2,3.8,length(cameraPosition-P));
        float rib=1.-smoothstep(.025,.068+fwidth(L.x),abs(L.x));
        float blade=step(.0,L.y);
        float lift=smoothstep(.0,.71,H);
        float contact=.62+.38*smoothstep(.0,.62,H);
        float vein=abs(fract(L.y*7.6-.59*abs(L.x)-.245*L.x*L.x)-.5);
        float lattice=1.-smoothstep(.02,.062+fwidth(vein),vein);
        // 画素に収まらない細脈は減衰。縁は薄く透け、主脈には幅を持たせる。
        float fine=(1.-smoothstep(.08,.42,fwidth(L.x)))*nearLeaf*blade;
        float striation=cos(42.*L.x+sin(L.y*6.));
        float margin=smoothstep(.79,1.,abs(L.x));
        vec3 albedo=C*(1.+(.148*rib+.041*lattice+.019*striation+.126*margin)*fine);
        albedo=mix(albedo,vec3(dot(albedo,vec3(.25,.66,.09))),.118);
        vec3 sky=mix(vec3(.644,.774,.873),vec3(.5,.538,.72),dusk);
        vec3 key=mix(vec3(1.07,.997,.737),vec3(1.248,.686,.343),dusk);
        float vis=night>.99?0.:shadeLeaf(P);
        float thickness=.76+.21*H-.25*margin+.28*fine*rib+.14*fine*lattice;
        float diffusion=1.0/max(.64,thickness);
        float direct=.136+.758*max(0.,facing)+blade*diffusion*(.471*max(.0,-facing)+through*.71);
        float skyWeight=(.86+.36*abs(n.y))*openSky;
        vec3 indirect=mix(vec3(.59,.494,.337),sky,sat(.65+.35*n.y));
        // 昼の草と低木: canopy.js の葉と同じ直し（陰の側だけを明るく、緑の鮮やかさを抑える）。
        albedo*=mix(vec3(1.06,.93,1.10),vec3(1.),dusk);skyWeight*=mix(1.40,1.,dusk);
        vec3 c=albedo*(indirect*skyWeight+vis*key*direct);
        c+=albedo*vec3(.122,.154,.078)*openSky*sat(.44-.63*n.y);
        c+=mix(vec3(.069,.068,.035),vec3(.088,.082,.047),dusk)*albedo;
        // 逆光で葉の薄い縁に透ける光。光源、影、降雨量は会場の既存値を共用。
        float rim=pow(1.-sat(dot(n,v)),3.2);
        c+=key*vis*blade*(.023+.022*rain)*rim*sat(.51-facing);
        c+=vec3(.094,.137,.028)*vis*through*blade*(.79+.67*margin);
        c+=vis*key*albedo*rim*.14*blade;
        float highlight=sat(dot(reflect(-v,n),sun));
        float relief=1.+fine*(.17*striation-.21*lattice);
        c+=key*vis*pow(highlight,mix(36.,77.,rain))*(.092+.226*rain)*blade*relief;
        float dark=max(night,smoothstep(.17,1.,after));
        if(dark>.001){
          vec2 uv=((P.xz+vec2(66.,166.))*10.+.5)/vec2(1521.,1321.);
          float glow=0.;
          if(all(greaterThan(uv,vec2(.0)))&&all(lessThan(uv,vec2(1.))))
            glow=max(.0,textureLod(forestFloor,uv,0.).a-.016);
          vec3 at=vec3((P.xz+n.xz*.874+vec2(684.,456.))/vec2(1368.,864.),clamp((P.y+n.y*.57-.47)/3.55+.5,.5,7.5)/24.+2./3.);
          vec4 b=texture(bounce,at);
          if(min(at.x,at.y)<0.||max(at.x,at.y)>1.)b=vec4(0.);
          vec3 lamp=vec3(1.,.673,.309)*glow;
          vec3 lit=albedo*(openSky*vec3(.22,.279,.38)+.49*b.rgb+vec3(.86,.636,.38)*b.a+lamp*2.54);
          c=mix(c,lit+.168*lamp+.024*lift*blade,dark);
        }
        gl_FragColor=vec4(haze(c*contact,P),1.);
      }`
  })
}

// 同じ格子から同じ個体を生成。揺れで園路へ越境させず、画面から離れた区画の個体は保持しない。
// 東ゲートのG-4633。測量で連続した同じ植生層の中で、幹を貫通した細葉・下草だけを寄せる。
// 個々の葉束は描画近似。元の株元X、Zと変位はmm。角度は表示距離にも使うので維持する。
const eastTufts=[
 [473006,-75550,229,274],
 [473193,-75665,44,-24],
 [472535,-75416,-16,3],
 [473199,-75430,108,20],
 [472573,-75153,-13,15],
 [472741,-75140,-24,66],
 [472674,-75414,-37,14],
 [472860,-75263,-2,46],
 [473032,-75277,12,16]
]
function setEastTufts(rows,ground){
  for(let j=0;j<rows.length;j+=9){
    const x=rows[j],z=rows[j+2]
    if(x<472.5||x>473.21||z< -75.68||z> -75.13)continue
    const u=Math.round(x*1000),v=Math.round(z*1000)
    for(let k=0;k<eastTufts.length;k++){
      const step=eastTufts[k]
      if(step[0]!==u||step[1]!==v)continue
      rows[j]+=step[2]*.001
      rows[j+2]+=step[3]*.001
      rows[j+1]=ground(rows[j],rows[j+2])-.009
      break
    }
  }
}
// 1格子につき細葉・低木と屋上は最大1株、下草は最大3株。同期処理の区画ごとに
// 同じ作業領域を先頭から使い、出来上がった分だけを独立した配列として返す。
// 位置・幅を補正する場合は、補正前の倍精度と可変長のまま従来の処理に渡す。
const staging=new Float32Array(N*N*3*9)
function writePlant(k,x,y,z,w,h,angle,tone,hue,kind){
  const out=staging
  out[k]=x;out[k+1]=y;out[k+2]=z
  out[k+3]=w;out[k+4]=h;out[k+5]=angle
  out[k+6]=tone;out[k+7]=hue;out[k+8]=kind
  return k+9
}
const eastPatch=t=>t.x===472&&t.z===-80
const plazaPatch=t=>t.x===288&&t.z===-16
const needsAdjustment=t=>t.bankLimit||eastPatch(t)||plazaPatch(t)
function specimens(t,ground){
  if(t.guide)return t.guide(specimens,ground)
  if(t.monaco)return t.monaco(specimens,ground,false)
  if(t.school)return t.school(specimens,ground,false)
  if(t.local)return t.local[0]
  const rand=random(Math.imul(t.x,177409)^Math.imul(t.z,57347)^334478)
  const rows=needsAdjustment(t)?(t.bank?.slice()??[]):null
  let size=0
  for(let i=0;i<N*N;i++){
    const density=(t.data[i*4]>>2)/63,top=t.data[i*4+1]*.01,clear=t.data[i*4+3]*.01
    const root=(t.vergePlacement??t.contact)[i]/255
    if(!top||root>.72||rand()>(.157+.395*density)*(1-.84*root))continue
    const a=tau*rand(),jitter=Math.min(clear*.31,.084)*Math.sqrt(rand())
    const x=t.x+(i%N)*.2+jitter*Math.cos(a),z=t.z+Math.floor(i/N)*.2+jitter*Math.sin(a)
    const bush=top>=.3&&clear>.185&&rand()<Math.min(.87,.036+top*1.03)
    const w=Math.min(clear-jitter-.007,(bush?.204:top<.15?.077:.166)+rand()*.129+top*.194)
    const h=Math.min(.021+(bush?3.9:1.88)*w,top*(.68+.467*rand())),tone=.82+.336*rand()
    const angle=tau*rand(),hue=.879+.344*rand()
    if(t.interior[i]!==1||!rows&&top<turfTop)continue
    // 同じ起点から伸ばし、株の中心を支持面にわずかに埋め込む。
    const y=ground(x,z)-.009
    if(rows)rows.push(x,y,z,w,h+.009,angle,tone,hue,+bush)
    else size=writePlant(size,x,y,z,w,h+.009,angle,tone,hue,+bush)
  }
  if(!rows){
    if(!t.bank)return staging.slice(0,size)
    const all=new Float32Array(t.bank.length+size)
    all.set(t.bank)
    all.set(staging.subarray(0,size),t.bank.length)
    return all
  }
  if(plazaPatch(t)){
    // 4780。生成済みの群れのうち南端の一株を反射のある位置と上端に合わせる。
    for(let j=0;j<rows.length;j+=9){
      if(Math.abs(rows[j]-290.38974)>.002||Math.abs(rows[j+2]+9.23777)>.002)continue
      rows[j]=290.48
      rows[j+2]=-9.065
      rows[j+1]=ground(rows[j],rows[j+2])-.009
      rows[j+4]=1.095-rows[j+1]
      break
    }
  }
  if(eastPatch(t))setEastTufts(rows,ground)
  return new Float32Array(t.bankLimit?t.bankLimit(rows):rows)
}

function lowCover(t,ground,cells){
  if(t.guide)return t.guide(lowCover,ground)
  if(t.monaco)return t.monaco(lowCover,ground,true)
  if(t.school)return t.school(lowCover,ground,true)
  if(t.local)return t.local[1]
  if(!eastPatch(t)){const turf=turfRows(t,ground,cells,key);return new Float32Array(t.bankLimit?t.bankLimit(turf):turf)}
  const rand=random(Math.imul(t.x,554443)^Math.imul(t.z,317437)^89237)
  const east=eastPatch(t)
  const out=t.bankLimit||east?[]:null
  let size=0
  for(let i=0;i<N*N;i++){
    const strength=t.data[i*4]&3,root=(t.vergePlacement??t.contact)[i]/255
    if(!strength||root>.64||rand()>(.29+.22*strength)*(1.-root*.68))continue
    const clear=t.data[i*4+3]*.01,top=t.data[i*4+1]*.01
    // 同一の低い占有層の中に広がる細葉。近景用に基部を分け、各点で接地を取り直す。
    const turn=rand()*tau,n=strength===3?3:2
    for(let k=0;k<n;k++){
      const phase=turn+k*tau/n+rand()*.38,r=.032+.062*rand()
      const u=r*Math.cos(phase),v=r*Math.sin(phase)
      const w=Math.min(clear-r-.007,.069+.12*rand()+strength*.023)
      if(w<.028)continue
      const x=t.x+i%N*.2+u,z=t.z+Math.floor(i/N)*.2+v
      const h=Math.min(.024+1.94*w,Math.min(.3,top)*(k===0?.449+.53*rand():.217+.45*rand()))
      const angle=tau*rand(),tone=.733+.344*rand(),hue=.838+.445*rand()
      if(t.interior[i]!==1)continue
      const y=ground(x,z)-.009
      if(out)out.push(x,y,z,w,h+.009,angle,tone,hue,2)
      else size=writePlant(size,x,y,z,w,h+.009,angle,tone,hue,2)
    }
  }
  if(!out)return staging.slice(0,size)
  if(east)setEastTufts(out,ground)
  return new Float32Array(t.bankLimit?t.bankLimit(out):out)
}

// 大屋根のチガヤ主体の草地。根の高さは描画面の実際の対角線、丈は周囲の占有帯からの描画近似。
function roofSurvey(raw){
  const view=new DataView(raw),cells=new Map()
  const scratch=new Uint8Array(N*N/8+bytes)
  if(view.getUint32(0)!==0x524f4632||(raw.byteLength-4)%(bytes+4))throw Error('屋上草地の区画データが不正です')
  for(let i=4;i<raw.byteLength;i+=bytes+4){
    const x=view.getInt16(i,true),z=view.getInt16(i+2,true)
    // 先頭200バイトに占有ビット、以降は高さがある格子の4バイトを元の順のまま格納。
    const src=new Uint8Array(raw,i+4,bytes)
    let end=N*N/8
    scratch.fill(0,0,end)
    for(let j=0;j<N*N;j++){
      const k=4*j
      if(!(src[k]|src[k+1]))continue
      scratch[j>>3]|=1<<(j&7)
      scratch[end++]=src[k];scratch[end++]=src[k+1]
      scratch[end++]=src[k+2];scratch[end++]=src[k+3]
    }
    cells.set(key(x/8,z/8),{x,z,data:scratch.slice(0,end)})
  }
  discardBuffer(raw)
  return cells
}

function ribbons(near,under=false){
  const pos=[],color=[],uv=[],idx=[],normals=[],rand=random(under?66109:177277)
  for(let i=0;i<(under?12:near?28:7);i++){
    const a=tau*(i*.382+.07*rand()),c=Math.cos(a),s=Math.sin(a)
    const length=.58+.42*rand(),lean=.14+.84*rand()
    const pale=rand(),twist=rand()-.5,root=(under?.19:.116)*rand()
    const w=(under?.029:near?.033:.101)*(.75+.77*rand())
    // 縁と中肋をずらしてV字を作る。伸長につれて傾き、先端で細くなる。
    function append(t,side){
      const control=length*(1.1+.125*lean),tip=length*(1.-lean*.69)
      const width=w*(1.-t*t)*(.87+.21*t)
      const off=width*side
      const base=lean*(under?.71:.82)+root
      const pivot=base*(.66+.34*twist)
      const d=2*t*(1.-t)*pivot+t*t*base
      const y=2*t*(1.-t)*control+t*t*tip+off*twist-Math.abs(off)*.14
      const dx=2*((1.-t)*pivot+t*(base-pivot)),dy=2*((1.-t)*control+t*(tip-control))
      const tilt=twist-.14*side
      const len=Math.hypot(dy,dx,dx*tilt)
      normals.push((c*dy-s*dx*tilt)/len,-dx/len,(s*dy+c*dx*tilt)/len)
      const l=(.76+.358*t)*(1.+.08*side)
      pos.push(c*d-s*off,Math.max(0,y),s*d+c*off)
      if(under)color.push((.165+.199*pale)*l,(.271+.19*pale)*l,(.085+.033*pale)*l)
      else color.push((.28+.204*pale)*l,(.387+.157*pale)*l,(.086+.078*pale)*l)
      uv.push(side,t)
    }
    const b=pos.length/3,n=under?3:near?3:1,spine=near&&!under
    append(0,0)
    const dx=spine?3:2
    for(let j=0;j<n;j++){
      const t=(j+.858)/(n+.83)
      const f=pos.length/3
      for(const side of spine?[-1,0,1]:[-1,1])append(t,side)
      for(let m=f;m<f+dx-1;m++){
        if(j===0)idx.push(b,m,m+1)
        else idx.push(m-dx,m,m+1,m-dx,m+1,m+1-dx)
      }
    }
    const tip=pos.length/3
    append(1,0)
    for(let m=tip-dx;m<tip-1;m++)idx.push(m,tip,m+1)
  }
  let high=0
  for(let j=1;j<pos.length;j+=3)high=Math.max(high,pos[j])
  for(let j=1;j<pos.length;j+=3){pos[j]/=high;normals[j]*=high}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  return g
}

function meadow(t){
  const rand=random(Math.imul(t.x,583181)^Math.imul(t.z,937813)^287445)
  const data=t.data,step=[.093,.018,.052,.085]
  // 測量の時に手すりや機器の陰で抜けた升も、隣の株から続く斜面の高さに植える。
  const base=new Float32Array(N*N).fill(-9),far=(x,z)=>.3485*Math.hypot(x,z)
  for(let i=0,k=N*N/8;i<N*N;i++)if(data[i>>3]&(1<<(i&7))){
    base[i]=(data[k]+256*data[k+1])*.001-far(t.x+i%N*.2,t.z+Math.floor(i/N)*.2);k+=4
  }
  if(!base.some(v=>v>-200&&v!==-9)&&![0,4,7.9].some(u=>[0,4,7.9].some(v=>lawnHeight(t.x+u,t.z+v)>0))){const edge=[];linkBed(t.x,t.z,edge,rand);return new Float32Array(edge)}
  const reach=new Float32Array(base)
  for(let pass=0;pass<2;pass++){
    for(let i=0;i<N*N;i++)if(reach[i]===-9)reach[i]=i%N&&reach[i-1]!==-9?reach[i-1]:i>=N?reach[i-N]:-9
    for(let i=N*N-1;i>=0;i--)if(reach[i]===-9)reach[i]=(i+1)%N&&reach[i+1]!==-9?reach[i+1]:i<N*N-N?reach[i+N]:-9
  }
  let end=N*N/8,size=0
  for(let i=0;i<N*N;i++){
    const real=data[i>>3]&(1<<(i&7)),gx=t.x+i%N*.2,gz=t.z+Math.floor(i/N)*.2
    const bed=bedGround(gx,gz),kind=bed?0:roofBand(gx,gz),lawn=lawnHeight(gx,gz)
    if(lawn<0){if(real)end+=4;continue}
    if(!real&&!(kind>0&&kind<7)&&!lawn&&!bed)continue
    const k=real?end:-1,y=lawn||(real?(data[k]+256*data[k+1])*.001:bed||reach[i]+far(gx,gz))
    if(real)end+=4
    if(kind===7)continue
    const u=t.x*5+i%N,v=t.z*5+Math.floor(i/N),width=real?data[k+3]>>6:0
    // 屋上.py と共通のハッシュ。緑地に再投影できた場所だけ座標をずらす。
    let seed=Math.imul(u+1720,73856093)^Math.imul(v+1720,19349663)
    seed=Math.imul(seed^(seed>>>16),0x7feb352d)
    seed=Math.imul(seed^(seed>>>15),0x846ca68b)
    seed^=seed>>>16
    const move=!real||data[k+3]&32?step[width]:0
    const x=u*.2+((seed&65535)/32767.5-1)*move,z=v*.2+((seed>>>16)/32767.5-1)*move
    const tint=real?(data[k+3]&31)/31:.35+.3*(seed>>>28)/15,angle=tau*rand(),scale=.8+.32*rand(),phase=rand(),keep=rand()
    // 丈と密さは実写から（ext-r-roof-bands.js）。測量の丈は平均で28cmしかなく、葉先を拾えていない。
    const [tall,share,spread,bright,red,shrub]=roofPlant(x,z,phase),bush=shrub>(seed>>>8&255)/255?20:0
    if(keep>share)continue
    const h=tall*(.74+.42*rand())*Math.min(1.12,Math.max(.85,real?(data[k+2]*.036)**.25:1))
    const height=linkGrass(x,z,y,h),radius=height*spread*(.88+.24*rand())
    if(height>0)size=writePlant(size,x,y-.009,z,radius,height+.009,angle,scale*bright,bush+(red>=10?red:(.94+.25*tint)*red),phase)
  }
  const extra=[]
  linkBed(t.x,t.z,extra,rand)
  if(!extra.length)return staging.slice(0,size)
  const rows=new Float32Array(size+extra.length)
  rows.set(staging.subarray(0,size))
  rows.set(extra,size)
  return rows
}

// 探索正方形の四隅で、どの株も距離判定を通らない区画は展開しない。
// 第213回の全株の区画外への張り出しは株元で最大約0.222m。個別の移設を含めて1mを見込む。
// X01 の北西と東、X08 の校舎北。06OC95884C/D と会期の実写で重なる範囲のみ。
// [Z×5, X×5 の始点, 終点, 草丈5cm単位, 盛土cm]。個々の草丈と倒木下の比高は近似。
function moriInsideBeds(cells){
  for(const [v,a,b,grass,rise] of [
    // X01 西。砂利の手前から左の林床へ。
    [-145,61,61,6,0],[-144,52,52,6,0],[-144,62,64,6,0],[-143,51,51,6,0],
    [-143,52,52,7,0],[-143,63,64,9,0],[-143,65,65,6,0],[-142,50,50,6,0],
    [-142,51,52,7,0],[-142,63,65,9,0],[-142,66,66,6,0],[-141,50,50,6,0],
    [-141,51,52,7,0],[-141,63,64,9,0],[-141,65,66,7,0],[-141,67,67,6,0],
    [-140,50,50,6,0],[-140,51,53,7,0],[-140,63,67,9,0],[-140,68,68,6,0],
    [-139,51,51,6,0],[-139,52,54,7,0],[-139,62,62,7,0],[-139,63,67,9,0],
    [-139,68,68,6,0],[-138,52,52,6,0],[-138,53,55,7,0],[-138,62,63,7,0],
    [-138,64,64,9,0],[-138,65,65,7,0],[-138,66,67,9,0],[-138,68,68,6,0],
    [-137,53,53,6,0],[-137,54,57,7,0],[-137,61,65,7,0],[-137,66,66,9,0],
    [-137,67,67,6,0],[-136,54,54,6,0],[-136,55,66,7,0],[-136,67,67,6,0],
    [-135,55,55,6,0],[-135,56,65,7,0],[-135,66,66,6,0],[-134,56,56,6,0],
    [-134,57,65,7,0],[-134,66,66,6,0],[-133,56,56,6,0],[-133,57,66,7,0],
    [-133,67,67,6,0],[-132,57,57,6,0],[-132,58,67,7,0],[-132,68,68,6,0],
    [-131,58,58,6,0],[-131,59,68,7,0],[-131,69,69,6,0],[-130,59,59,6,0],
    [-130,60,69,7,0],[-130,70,70,6,0],[-129,59,59,6,0],[-129,60,69,7,0],
    [-129,70,70,6,0],[-128,60,60,6,0],[-128,61,69,7,0],[-128,70,70,6,0],
    [-127,61,69,6,0],[-126,62,68,6,0],[-125,63,67,6,0],
    // X01 東。砂利と園路の間。
    [-129,133,133,4,0],[-128,132,133,6,0],[-127,132,133,6,0],[-126,132,134,6,0],
    [-125,132,133,6,0],[-124,132,133,6,0],[-123,132,133,4,0],[-122,132,132,4,0],
    // X08 北。倒木の下から既存の植え込みへ。
    [-23,-222,-217,6,6],[-22,-225,-223,6,6],[-22,-222,-217,8,12],[-22,-216,-215,6,6],
    [-21,-226,-226,6,6],[-21,-225,-223,8,12],[-21,-222,-218,8,18],[-21,-217,-217,10,18],
    [-21,-216,-216,10,12],[-21,-215,-215,8,12],[-21,-214,-214,6,6],[-20,-227,-227,6,6],
    [-20,-226,-226,8,12],[-20,-225,-223,8,18],[-20,-222,-219,8,24],[-20,-218,-217,10,24],
    [-20,-216,-215,10,18],[-20,-214,-214,8,12],[-20,-213,-213,6,6],[-19,-228,-228,6,6],
    [-19,-227,-227,8,12],[-19,-226,-226,8,18],[-19,-225,-223,8,24],[-19,-222,-220,8,30],
    [-19,-219,-217,10,30],[-19,-216,-216,10,24],[-19,-215,-215,10,18],[-19,-214,-214,10,12],
    [-19,-213,-213,6,6],[-18,-228,-228,6,6],[-18,-227,-227,10,12],[-18,-226,-226,10,18],
    [-18,-225,-225,8,24],[-18,-224,-220,8,30],[-18,-219,-217,10,30],[-18,-216,-216,10,24],
    [-18,-215,-215,10,18],[-18,-214,-214,10,12],[-18,-213,-213,6,6],[-17,-228,-228,6,6],
    [-17,-227,-227,10,12],[-17,-226,-226,10,18],[-17,-225,-225,10,24],[-17,-224,-220,8,30],
    [-17,-219,-217,10,30],[-17,-216,-216,10,24],[-17,-215,-215,10,18],[-17,-214,-214,10,12],
    [-17,-213,-213,6,6],[-16,-227,-227,6,6],[-16,-226,-226,10,12],[-16,-225,-225,10,18],
    [-16,-224,-223,8,24],[-16,-222,-218,8,30],[-16,-217,-217,8,24],[-16,-216,-216,8,18],
    [-16,-215,-215,10,12],[-16,-214,-214,6,6],[-15,-226,-226,6,6],[-15,-225,-225,8,12],
    [-15,-224,-223,8,18],[-15,-222,-222,8,24],[-15,-221,-219,8,30],[-15,-218,-218,8,24],
    [-15,-217,-217,8,18],[-15,-216,-216,8,12],[-15,-215,-215,6,6],[-14,-225,-225,6,6],
    [-14,-224,-223,8,12],[-14,-222,-222,8,18],[-14,-221,-218,8,24],[-14,-217,-217,8,18],
    [-14,-216,-216,8,12],[-14,-215,-215,6,6],[-13,-224,-223,6,6],[-13,-222,-222,8,12],
    [-13,-221,-218,8,18],[-13,-217,-217,8,12],[-13,-216,-216,8,6],[-12,-222,-222,6,6],
    [-12,-221,-218,8,12],[-12,-217,-217,10,6],[-11,-221,-218,6,6],
  ])for(let u=a;u<=b;u++){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-5*t.x+N*(v-5*t.z),k=i*4
    if(t.interior?.[i]===2)continue
    if(!t.data[k]){
      t.data[k]=168
      t.data[k+3]=20
    }
    if(rise&&!t.data[k+2])t.data[k+2]=rise
    const cover=t.grass??=new Uint8Array(N*N)
    if(!cover[i])cover[i]=grass
  }
}

function outside(t,p,radius){
  const dx=Math.max(0,Math.abs(t.x+4-p.x)-5),dz=Math.max(0,Math.abs(t.z+4-p.z)-5)
  return dx*dx+dz*dz>radius*radius
}

export async function seedbed(scene,light,nav,trees,mobile){
  const [raw,roots,soils]=await Promise.all([unpack('seedbed'),unpack('rootbed'),unpack('venue-soils')])
  const field=survey(raw,trees,soils)
  // 屋上草地の表土は常駐する。根元から生える近距離の穂だけを分離する。
  let roof,request,retryAfter=0
  function loadRoof(){
    if(!request)request=unpack('skymeadow').then(roofSurvey).then(value=>{
      roof=value
      // 縁の張り出しだけがかかり、測量の株が無い区画。
      for(const [i,j]of edgeTiles.concat(lawnTiles()))if(!roof.has(key(i,j)))roof.set(key(i,j),{x:i*8,z:j*8,data:new Uint8Array(N*N/8)})
      previous.x=Infinity
    }).catch(e=>{
      request=null
      retryAfter=performance.now()+15000
      throw e
    })
    return request
  }
  const connect=rootbed(roots,field)
  monacoSoil(field.cells,key)
  fillInterior(field.cells,key)
  // ドイツ館の曲がる網柵と四本の案内柱の間。G-4076の植栽帯で測点に合う欠けだけ。
  for(const [u,v] of [[917,-1121],[917,-1120],[918,-1120],[918,-1119],[919,-1119],[920,-1119]]){
    const t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=i*4
    if(!t.data[j]&&!t.data[j+1]&&!t.data[j+2]&&!t.data[j+3]&&!t.grass?.[i]&&t.interior?.[i]!==2)t.data[j]=4
  }
  moriInsideBeds(field.cells)
  sandBeds(field.cells)
  miraiBeds(field.cells)
  futureBeds(field.cells)
  binBeds(field.cells,binRows,[...taps,...tapSide.map(([x,z])=>[x-.35,z+.2])])
  fillWoods(nav.park)
  nomoSand(field.cells)
  nomoLawn(field.cells,key)
  nttClear(field.cells)
  eastVerge(field.cells)
  dutchBed(field.cells,key);studioBed(field.cells,key);polandBed(field.cells,key)
  coolBeds(field.cells)
  // P22 前庭の5704。左の入口と膜の継ぎ目の間。06OC95992A の茶色の地表が続く15中心。
  // 外装の板を切り欠く下で、既存の土と連続させる。既存の株の乱数と高さは維持。
  for(const [v,u0,u1] of [[663,835,836],[664,834,836],[665,834,836],[666,834,836],[667,835,837],[668,837,837]]){
    for(let u=u0;u<=u1;u++){
      const t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N)))
      if(!t||t.shadowOnly)continue
      const i=u-t.x*5+N*(v-t.z*5),j=4*i
      if(t.data[j]||t.data[j+1]||t.data[j+2]||t.data[j+3]||t.grass?.[i]||t.interior?.[i]===2)continue
      t.data[j]=4
      if((u===835&&v===665)||(u===837&&v===668)){
        const x=u/5,z=v/5
        ;(t.bank??=[]).push(x,nav.park.ground(x,z)-.009,z,u===835 ? .17 : .13,u===835 ? .729 : .589,u===835 ? 2.1 : 4.4,.95,.99,1)
      }
    }
  }
  islandLawn(field.cells)
  lowIsles(field.cells)
  lawnPlot(field.cells)
  isleCells(field.cells)
  rockCells(field.cells)
  gateCells(field.cells)
  gateBedCells(field.cells)
  cornerCells(field.cells)
  electricCells(field.cells)
  westCells(field.cells)
  // C03長椅子裏のG-4073。06OC95891Aで低木が続く北東寄りの欠け1中心だけ。
  {
    const u=948,v=-1131,t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(t&&!t.shadowOnly){
      const i=u-t.x*5+N*(v-t.z*5),j=i*4
      if(!t.data[j]&&!t.data[j+1]&&!t.data[j+2]&&!t.data[j+3]&&!t.grass?.[i]&&t.interior?.[i]!==2)t.data[j]=4
    }
  }
  domeBeds(field.cells,key)
  const surfaceMap=surface(scene,field,openBeds(field,key,nav.park))
  arenaTurf(surfaceMap.plaza)
  coolLawn(field.cells)
  restLawn(surfaceMap.plaza,field.cells);forecourtPaint(surfaceMap.plaza);walletLawn(field.cells);plantGarden(field.cells);forestGarden(field.cells);eastGarden(field.cells)
  restCage(scene,light)
  turfLawns(surfaceMap.plaza,field.cells)
  miraiGarden(surfaceMap.plaza)
  dateGravel(T,scene,light,field.cells,key,nav.park.ground)
  schoolStones(T,scene,light)
  cellPlot(surfaceMap.plaza)
  eastSouthDetails228(T,scene,light,nav)
  const gravelAt=playGravel(T,scene,light)
  forestWalk(surfaceMap.plaza,scene)
  bankFinish(surfaceMap.plaza)
  civilFloor(field.cells)
  embankments(scene,nav,field,surfaceMap.plaza)
  // 夢洲の地面。携帯とPCの広域色を約18m幅に揃える。植樹床の変形面は対象外。
  const floor=surfaceMap.plaza
  floor.fragmentShader=floor.fragmentShader.replace("textureLod(island,uv,4.)",
    "textureLod(island,uv,log2(max(1.,float(textureSize(island,0).x)*(18./3437.86))))")
    .replace("groundTone=mix(groundTone,groundTone*",`
      // 北の工事区画・東の埠頭の内側だけ、青灰色の舗装を芝扱いしない。
      float northYard=max(max(P.z+460.-.099*P.x,-P.x-.615*P.z-484.),max(P.x+.818*P.z-84.,-1050.-P.z));
      vec2 quaySpan=P.xz-vec2(1000.,-100.);
      float dock=max(abs(dot(quaySpan,vec2(-.63267,.77442))+2.)-641.,
                     abs(dot(quaySpan,vec2(.77442,.63267))-198.)-284.);
      float built=1.-smoothstep(-8.,8.,min(northYard,dock));
      turf*=mix(1.,smoothstep(.008,.035,areaColor.g-areaColor.b),built);
      earth*=mix(.12,1.,smoothstep(-8.,8.,dock));
      groundTone=mix(groundTone,groundTone*`)
  stoneBorders(T,scene,light,nav.park.ground)
  nordicVerge(T,scene,light,nav,field.cells,key)
  nordicFront(scene,light,nav.park.ground)
  ringEdge(T,scene,light,nav)
  ringRoots(T,scene,light,nav)
  playHedge(field.cells,key,nav.park.ground)
  civilTurf(surfaceMap.plaza)
  // Hikari-34。06OC95894B/Cの低層のうち葉色と高さが連続する箇所。座標・幅・高さはcm。株姿は描画近似。
  const band=atob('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')+atob('MwY8AxBFEOEFgwMROA0=')+atob('wAAZARNGEg==')+atob('tgEpAg9qDAUCXAIIVQo=')+atob('6gMGAxFiEA==')+atob('iAi1AxhyD+YHkQMYTBHUB8cDGGYJiAgPBBdcC6wIZAMOQRIuCG0DCzMRUghOBBRSCLkH6wMOPwaaCDMEDUUO5gcPBBYuB5EIdgMMPRE=')
  for(let k=0;k<band.length;k+=7){
    const x=267+(band.charCodeAt(k)+256*band.charCodeAt(k+1))*.01
    const z=-21+(band.charCodeAt(k+2)+256*band.charCodeAt(k+3))*.01
    const t=field.cells.get(key(tile(x),tile(z)))
    if(!t)continue
    t.shadowOnly=false
    const w=band.charCodeAt(k+4)*.01,h=Math.max(.112,band.charCodeAt(k+5)*.01-field.rise(x,z)),g=band.charCodeAt(k+6)/36
    const rows=t.bank??=[]
    rows.push(x,nav.park.ground(x,z)-.006,z,w,h+.01,(k*2.399963+g)%tau,.76+.24*g,1.08-.18*g,+(h>.32))
  }
  wellGrass(field.cells,key,nav.park.ground,treeWells)
  // 北・北西の低木。エミュー像の曲線内、モナコ館北、アゼルバイジャン館南の木壁側。
  // 低い反射のある地点のみ。既設の株の抽選順と地形を保ち、近中景で同じ根元を使う。
  for(const [u,v,r,h] of [
    [-642,-1336,17,52],[-640,-1336,24,52],[-646,-1335,18,18],[-644,-1334,20,32],[-642,-1334,19,18],
    [-647,-1332,17,18],[-646,-1328,14,18],[-642,-1329,21,52],[-640,-1329,14,52],[-643,-1327,24,44],
    [-639,-1327,14,52],[-644,-1325,14,52],[-642,-1324,14,32],[149,-1386,14,32],[151,-1386,14,32],
    [148,-1384,17,32],[150,-1384,20,38],[152,-1384,24,32],[148,-1382,18,32],[151,-1382,24,32],
    [153,-1382,14,32],[151,-1380,22,32],[373,-930,23,32],[371,-929,22,33],[382,-929,24,32],
    [385,-929,14,33],[376,-928,14,33],[378,-928,17,18],[380,-928,17,18],[385,-927,14,18],
    [396,-927,14,18],[398,-927,24,33],[403,-926,23,33],[396,-925,14,33],[400,-925,21,33],
    [398,-924,14,33],[404,-924,20,18]
  ]){
    const t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly||t.interior?.[u-t.x*5+N*(v-t.z*5)]===2)continue
    const x=u/5,z=v/5,turn=((u*17+v*31)&255)*Math.PI/128
    // G-3011とヤシの足元は同じ8m区画。専用の低層と草を使う区画ではその標本に追記。
    if(t.monaco?.rows){t.monaco.rows.push(x,z,h*.01,r*.01);continue}
    ;(t.bank??=[]).push(x,nav.park.ground(x,z)-.009,z,r*.01,h*.01+.009,turn,.94+.08*Math.sin(turn),.97+.08*Math.cos(turn),+(h>=30))
  }
  // C03。既存の下草は幹の南側。長椅子後方の北側にある低層の葉を同じ株群に加える。
  for(const [u,v,r,h] of [[947,-1131,.16,.63],[948,-1130,.14,.46]]){
    const t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=i*4
    if(t.data[j]!==4||t.data[j+1]||t.data[j+2]||t.data[j+3]!==20||t.grass?.[i]||t.interior?.[i]===2)continue
    const x=u/5,z=v/5,angle=((u*17+v*31)&255)*Math.PI/128
    ;(t.bank??=[]).push(x,nav.park.ground(x,z)-.009,z,r,h+.009,angle,.94+.08*Math.sin(angle),.97+.08*Math.cos(angle),1)
  }
  nav.park.shore.undergrowth(field,nav.park.ground,specimens)
  // G-3810。受付から丘へ上がる段の内側。3-49-0 の実際の斜面に沿う細葉。
  // X,Zはcm、表面高はmm。既存の土や丘の高さ、歩行判定には加算しない。
  for(const [a,b,y,w,h] of [[1657,-921,122,14,24],[1699,-920,167,17,33],[1720,-923,182,15,33],[1741,-919,210,16,32],[1637,-903,158,16,30],[1658,-899,189,17,29],[1700,-898,234,16,28],[1721,-901,245,14,28],[1742,-897,273,15,27],[1659,-877,255,16,24],[1680,-880,265,14,24],[1701,-883,280,16,24],[1722,-879,309,17,33],[1743,-882,317,15,33],[1681,-858,331,17,29],[1702,-861,345,15,29],[1723,-857,372,16,28],[1744,-860,380,14,28]]){
    const x=a*.01,z=b*.01,t=field.cells.get(key(Math.floor(x/8),Math.floor(z/8)))
    if(!t||t.shadowOnly)continue
    const i=Math.round(x*5)-t.x*5+N*(Math.round(z*5)-t.z*5)
    if(t.grass?.[i]||t.data[4*i+1]||t.data[4*i+2]||t.interior?.[i]===2)continue
    const angle=((a*43+b*37)&255)*Math.PI/128
    ;(t.bank??=[]).push(x,y*.001-.012,z,w*.01,h*.01+.012,angle,.98+.105*Math.cos(angle),.99+.05*Math.sin(angle),0)
  }
  // G-4076。舗装との境を縁取る細葉。既に別の草や遮断がある格子には追加しない。
  for(const [u,v,w,h] of [[917,-1121,0.135,0.2],[918,-1120,0.15,0.23],[920,-1119,0.135,0.19]]){
    const t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=i*4
    if(t.data[j]!==4||t.data[j+1]||t.data[j+2]||t.data[j+3]||t.grass?.[i]||t.interior?.[i]===2)continue
    const x=u/5,z=v/5,a=((u*31+v*59)&255)*Math.PI/128
    ;(t.bank??=[]).push(x,nav.park.ground(x,z)-.009,z,w,h+.009,a,.99+.05*Math.cos(a),1.03+.04*Math.sin(a),0)
  }
  connect(nav.park.ground,specimens,lowCover)
  bedGravel(scene,light,field.cells,key,nav.park.ground)
  nomoBare(field.cells)
  // 各所の補正が全て終わった後だけ、空の接触陰影を読み取り専用で共有する。
  const blank=new Uint8Array(N*N)
  for(const t of field.cells.values()){
    const src=t.contact
    let i=0
    while(i<src.length&&!src[i])i++
    if(i===src.length)t.contact=blank
    // 区画固有の追加株も、位置補正のないものは出力精度で固定する。
    if(t.bank&&!needsAdjustment(t))t.bank=new Float32Array(t.bank)
  }
  const material=leaves(light,nav.park)
  const west=scrub(scene,material,skyView,mobile)
  seaWastePlants(scene,material,skyView,mobile)
  const wind=windTufts(scene,material,skyView,mobile)
  const court=courtPlants(scene,material,skyView,mobile)
  const nttEdge=edgePlants(scene,material,skyView,mobile,(x,z)=>nav.park.ground(x,z))
  const southeast=southeastPlants(scene,material,skyView,(x,z)=>nav.park.ground(x,z),(x,z)=>nav.blocked?.(x,z),mobile,miraiBerm)
  const miraiLawn=miraiLawns(scene,material,skyView,(x,z)=>nav.park.ground(x,z),(x,z)=>nav.blocked?.(x,z),mobile,miraiBerm)
  const outer=outerVerge(scene,material,skyView,mobile)
  const verge=solarVerge(scene,material,skyView,mobile)
  const soilAt=(x,z)=>{
    const u=Math.floor(x*5+1e-6),v=Math.floor(z*5+1e-6),t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N))),i=u-(t?.x??0)*5+N*(v-(t?.z??0)*5)
    return !t||t.shadowOnly||!t.data[4*i]?null:t.data[4*i+1]*.01
  }
  const nttFoot=nttPlants(scene,material,skyView,soilAt,(x,z)=>nav.park.ground(x,z),(x,z)=>nav.blocked?.(x,z),mobile)
  const isle=islePlants(scene,material,skyView,soilAt,(x,z)=>nav.park.ground(x,z),mobile)
  const nomo=nomoPlants(scene,light,material,skyView,(x,z)=>nav.park.ground(x,z),mobile)
  const southlot=southLot(scene,material,skyView,mobile)
  const ledge=ledgePlants(scene,material,skyView,mobile)
  const arena=arenaPlants(scene,material,skyView,mobile)
  const arenaE=arenaEastPlants(material,skyView,mobile)
  const hedge=bamboo(scene,material,skyView,mobile)
  const shrubs=thicket(scene,material,skyView,(x,z)=>{
    const u=Math.round(x*5),v=Math.round(z*5),t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N))),i=u-(t?.x??0)*5+N*(v-(t?.z??0)*5)
    return !t||t.shadowOnly||!t.data[4*i]||t.interior?.[i]===2?null:{top:t.data[4*i+1]*.01,clear:t.data[4*i+3]*.01}
  },nav.park.ground,mobile)
  const pines=pineGrove(scene,material,skyView,nav.park.ground,mobile)
  const palms=palmGrove(scene,material,skyView,nav.park.ground,mobile)
  const feathers=featherGrove(scene,material,skyView,nav.park.ground,mobile)
  const plaza=plazaShrubs(scene,material,skyView,nav.park.ground,mobile)
  const swiss=swissGarden(scene,material,skyView,nav.park.ground,mobile)
  const studio=studioShrubs(scene,material,skyView,nav.park.ground,mobile)
  const hill=hillGrass(scene,material,skyView,mobile)
  const gaps=gapBeds(scene,light,material,skyView,nav.park.ground,mobile)
  const lows=lowBeds(scene,light,material,skyView,nav.park.ground,mobile)
  const city=cityBeds(scene,light,material,skyView,nav.park.ground,mobile)
  const gas=gasBeds(scene,material,skyView,nav.park.ground,mobile)
  const wedge=wedgeBeds(scene,material,skyView,nav.park.ground,mobile)
  const isleB=isleBBeds(scene,material,skyView,field.cells,nav.park.ground,mobile)
  const rock=rockBeds(scene,material,skyView,field.cells,nav.park.ground,mobile)
  const gate=gateBeds(scene,material,skyView,field.cells,nav.park.ground,mobile)
  const gatePlaza=plazaBeds(scene,material,skyView,field.cells,nav.park.ground,mobile)
  const foot=nomoFoot(scene,material,skyView,nav.park.ground,mobile)
  const electric=electricBeds(scene,material,skyView,field.cells,nav.park.ground,mobile)
  const shore=shoreGrass(scene,material,skyView,mobile)
  const ringside=westBeds(scene,material,skyView,field.cells,nav.park.ground,mobile)
  // 水辺の台の松。台ができてから作る。
  const quay=quayPines.map(list=>{let grove=null;return p=>{if(!grove&&list.length)grove=pineGrove(scene,material,skyView,nav.park.ground,mobile,list);grove?.(p)}})
  // 同じ台の低木と芝の斜面。
  let quayBed=null;quay.push(p=>{if(!quayBed&&quayPlants.length)quayBed=plantBeds(scene,material,skyView,quayPlants,mobile);quayBed?.(p)})
  const roadside=roadsidePlants(scene,material,skyView,(x,z)=>{
    const u=Math.floor(x*5+1e-6),v=Math.floor(z*5+1e-6),t=field.cells.get(key(Math.floor(u/N),Math.floor(v/N))),i=u-(t?.x??0)*5+N*(v-(t?.z??0)*5)
    return !t||t.shadowOnly||!t.data[4*i]?null:t.data[4*i+1]*.01
  },(x,z)=>nav.park.ground(x,z),(x,z)=>nav.blocked?.(x,z),mobile)
  const ranges=mobile?[4.8,16,28]:[7,24,38]
  sitePlants(scene,material,skyView,mobile)
  const groups=[0,1,2,3,4,5,6,7,8,9].map(i=>{
    const sky=i===4||i===5||i===9,near=i<2||i===4||i>=6&&i<9,bush=i%2===1,detail=i===6||i===7
    const count=(mobile?[1400,1400,10500,10500,1650,5000,640,640,5350,13100]:
                        [2450,2450,23800,23800,3200,9000,1100,1100,9900,25300])[i]
    const shape=i===9?longTuftFar():sky?longTuft(near):i===8?turfTuft():bush?shrubTuft(detail?2:near?1:0):longTuft(near,true)
    const form=skyView(shape),make=(count,way)=>{
    const m=new T.InstancedMesh(form,material,count)
    m.name='植樹床・'+(sky?i===9?'屋上草地遠':'屋上草地':i===8?'下草':bush?'低木':'細葉')+(detail?'至近':near?'近景':'中景')
    m.frustumCulled=way!==undefined
    if(way!==undefined)m.boundingSphere=new T.Sphere()
    m.count=0
    m.setColorAt(0,new T.Color())
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.instanceColor.setUsage(T.DynamicDrawUsage)
    scene.add(m)
    return m
    }
    return i===3||i===5||i===9?fan(make,count):one(make(count))
  })
  const drawn=groups.flatMap(g=>g.part??g)
  let previous=new T.Vector3(Infinity,Infinity,Infinity),resident=new Set()
  const basis=new T.Matrix4(),tint=new T.Color()
  const range=mobile?34:60
  function update(p){
    const ringDistance=Math.abs(Math.hypot(p.x,p.z)-327)
    if(!request&&p.y>3&&p.y<48+range&&ringDistance<range+42&&performance.now()>retryAfter){
      loadRoof().catch(e=>{if(e.name!=='AbortError')console.warn('屋上の草地の取得を延期',e)})
    }
    if(previous.distanceToSquared(p)<.25)return
    previous.copy(p)
    surfaceMap.update(p)
    pines(p);palms(p);feathers(p);plaza(p);swiss(p);gaps(p);lows(p);city(p);gas(p);studio(p);hill(p);wedge(p);isleB(p);rock(p);gate(p);nttEdge(p);gatePlaza(p);foot(p);electric(p);shore(p);ringside(p);for(const f of quay)f(p);west(p);hedge(p);shrubs(p);wind(p);court(p);southeast(p);miraiLawn(p);roadside(p);outer(p);southlot(p);verge(p);nttFoot(p);ledge(p);isle(p);nomo(p);arena(p);arenaE(p)
    gravelAt(p)
    for(const m of drawn)m.count=0
    const active=new Set(),radius=ranges[2]
    // 俯瞰で草だけが先に消えないよう、縦方向の距離係数を表土と一致させる。
    if(p.y<(radius/.44)+4)for(let j=tile(p.z-radius);j<=tile(p.z+radius);j++){
      for(let i=tile(p.x-radius);i<=tile(p.x+radius);i++){
        const t=field.cells.get(key(i,j))
        if(!t||t.shadowOnly||outside(t,p,radius))continue
        active.add(t)
        const rows=t.rows??=shortLawn(t,parted(turfFar(t,c19LimitLeaves(t,bedGrass(t,fitParkFoliage(t,specimens(t,nav.park.ground),nav.park.ground),field.cells,key,nav.park.ground,nav.blocked)),nav.park.ground,field.cells,key)))
        for(let k=0;k<rows.length;k+=9){
          const x=rows[k],y=rows[k+1],z=rows[k+2]
          if(clayFloor(x,z))continue
          const d=(x-p.x)**2+(z-p.z)**2+(.44*Math.max(0,p.y-y-1.8))**2
          if(d>=radius*radius)continue
          // 池の対岸等で下草が距離境界を一斉に消えないよう、草丈と各株の固定値で打ち切り距離を変える。
          const detail=rows[k+4],priority=rows[k+5]/tau
          const limit=ranges[1]*(.76+.24*priority)+(radius-ranges[1])*Math.min(1,detail*2)*priority**3
          if(d>=limit*limit)continue
          const zone=d<((mobile?2.24:3.43)*(.93+.14*priority))**2?6:d<(ranges[0]*(.87+.21*priority))**2?0:2
          const mat=rows[k+8]===9
          if(mat&&d<((mobile?6.6:11)*(.46+.5*priority))**2)continue
          const m=groups[mat?2:zone+rows[k+8]].pick(x-p.x,z-p.z)
          if(m.count>=m.instanceMatrix.count)continue
          const w=rows[k+3],h=rows[k+4],a=rows[k+5],v=rows[k+6]
          const c=w*Math.cos(a),s=w*Math.sin(a)
          const side=.731+.258*priority
          basis.set(c,0,-s*side,x,0,h,0,y,s,0,c*side,z,0,0,0,1)
          m.setMatrixAt(m.count,basis)
          m.setColorAt(m.count++,tint.setRGB(v*rows[k+7],v,v*(2-rows[k+7])))
        }
        const reach=mobile?6.6:11
        if(Math.abs(t.x+4-p.x)>reach+4||Math.abs(t.z+4-p.z)>reach+4||p.y>reach+5){
          if(t.low)t.low=null
          continue
        }
        const low=t.low??=c19LimitLeaves(t,railPlanting(t,lowCover(t,nav.park.ground,field.cells),nav.park.ground,true))
        const m=groups[8]
        for(let k=0;k<low.length;k+=9){
          const x=low[k],y=low[k+1],z=low[k+2],a=low[k+5],w=low[k+3]
          if(clayFloor(x,z))continue
          const d=(x-p.x)**2+(z-p.z)**2+Math.max(0,p.y-y-1.8)**2
          if(d>(reach*(.43+.57*a/tau))**2||m.count>=m.instanceMatrix.count)continue
          const c=w*Math.cos(a),s=w*Math.sin(a),v=low[k+6]
          basis.set(c,0,-s,x,0,low[k+4],0,y,s,0,c,z,0,0,0,1)
          m.setMatrixAt(m.count,basis)
          m.setColorAt(m.count++,tint.setRGB(v*low[k+7],v,v*.938))
        }
      }
    }
    // モナコ館の庭。北の通り（約35m）から植え込みが丸ごと消えていた。丈のある株だけを、離れても残す。
    const yardReach=mobile?62:92,yx=p.x-31,yz=p.z+246
    if(yx*yx+yz*yz<(yardReach+16)**2)for(let j=-33;j<=-29;j++)for(let i=2;i<=5;i++){
      const t=field.cells.get(key(i,j))
      if(!t||t.shadowOnly||outside(t,p,yardReach))continue
      active.add(t)
      const rows=t.rows??=shortLawn(t,parted(turfFar(t,c19LimitLeaves(t,bedGrass(t,fitParkFoliage(t,specimens(t,nav.park.ground),nav.park.ground),field.cells,key,nav.park.ground,nav.blocked)),nav.park.ground,field.cells,key)))
      for(let k=0;k<rows.length;k+=9){
        const detail=rows[k+4]
        if(detail<.24||rows[k+8]===9)continue
        const x=rows[k],y=rows[k+1],z=rows[k+2],priority=rows[k+5]/tau
        if(clayFloor(x,z))continue
        const d=(x-p.x)**2+(z-p.z)**2+(.44*Math.max(0,p.y-y-1.8))**2
        const limit=ranges[1]*(.76+.24*priority)+(radius-ranges[1])*Math.min(1,detail*2)*priority**3
        if(d<limit*limit&&d<radius*radius||d>(yardReach*(.66+.34*priority))**2)continue
        const m=groups[2+rows[k+8]].pick(x-p.x,z-p.z)
        if(m.count>=m.instanceMatrix.count)continue
        const w=rows[k+3],a=rows[k+5],v=rows[k+6],c=w*Math.cos(a),n=w*Math.sin(a),side=.731+.258*priority
        basis.set(c,0,-n*side,x,0,detail,0,y,n,0,c*side,z,0,0,0,1)
        m.setMatrixAt(m.count,basis)
        m.setColorAt(m.count++,tint.setRGB(v*rows[k+7],v,v*(2-rows[k+7])))
      }
    }
    if(roof&&p.y>6&&p.y<24+range&&ringDistance<range+14){
      for(let j=tile(p.z-range);j<=tile(p.z+range);j++)for(let i=tile(p.x-range);i<=tile(p.x+range);i++){
        const t=roof.get(key(i,j))
        if(!t||outside(t,p,range))continue
        active.add(t)
        const rows=t.rows??=trimSkyRamp(t,meadow(t))
        for(let k=0;k<rows.length;k+=9){
          const x=rows[k],y=rows[k+1],z=rows[k+2]
          const d=(x-p.x)**2+(z-p.z)**2+Math.max(0,Math.abs(p.y-y)-1.5)**2
          const f=rows[k+8]
          if(d>=range*range)continue
          const [share,wide]=roofThin(d,mobile)
          if(f>share)continue
          const near=d<((mobile?4.3:6)*(.83+.2*f))**2,far=!near&&d>((mobile?10:14)*(.85+.3*f))**2,at=[x-p.x,z-p.z]
          let m=groups[rows[k+7]>=20?near?1:3:near?4:far?9:5].pick(...at)
          if(m.count>=m.instanceMatrix.count&&rows[k+7]<20&&!near&&!far)m=groups[9].pick(...at)
          if(m.count>=m.instanceMatrix.count)continue
          const w=rows[k+3]*wide,h=rows[k+4],a=rows[k+5],v=rows[k+6]
          const c=w*Math.cos(a),s=w*Math.sin(a)
          basis.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1)
          m.setMatrixAt(m.count,basis)
          m.setColorAt(m.count++,tint.setRGB(v*(rows[k+7]%10),v,roofBlue(v,rows[k+7])))
        }
      }
    }
    for(const t of resident)if(!active.has(t)){t.rows=null;t.low=null}
    resident=active
    for(const m of drawn){
      m.visible=m.count>0
      if(m.visible&&m.boundingSphere)wrapSphere(m,m.boundingSphere)
      if(m.visible)for(const attr of [m.instanceMatrix,m.instanceColor]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,m.count*attr.itemSize)
        attr.needsUpdate=true
      }
    }
  }
  return {update,loadRoof}
}
