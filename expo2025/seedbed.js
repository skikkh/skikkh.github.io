import {railPlanting} from './woods-ascent.js'
import {restLawn} from './group-rest-lawn.js'
import {lowApproach} from './east-approach.js'
import {arenaTurf} from './arena-verge.js'
import {stoneBorders} from './venue-stone-borders.js'
import {extendVerges} from './venue-verges.js'
import {electricityTurf} from './electricity-visit.js'
import {playGravel,playSoil,playHedge} from './playground-gravel.js'
import {playgroundBed} from './playground-bed.js'
import {guideBed} from './east-guide-bed.js'
import {monacoSoil} from './monaco-palms.js'
import {schoolStones} from './school-border.js'
import {womenBedOverlap} from './women-garden.js'
import {fitGravel,dateGravel} from './banks.js'
import {fillStock,blendStock} from './collar.js'
import {mergeSoils,repaveBeds,bedGrass,wellGrass,lush} from './venue-grass.js'
import {fitParkFoliage,prepareCanyon,treeWells} from './park-seats.js'
import {avenuePaving,avenueSoil} from './avenue-beds.js'
import {linkGrass,linkBed} from './roof-links.js'
// トイレ4の手洗い前。植込みの推定範囲に含まれた床のみ対象。
function clayFloor(x,z){
  if(x< -240||x> -234||z< -267||z> -260)return false
  const a=x+241.128207,b=z+282.416934
  const u=(.026356506*a+.017168276*b)/.000989415
  const v=(.026356506*b-.017168276*a)/.000989415
  return u>397&&u<475&&v>386&&v<523
}
import {rootbed,bankFinish} from './rootbed.js'
import {bankCover} from './shore.js'
import {fillInterior,fillWoods,openBeds,ringEdge,turfLawns} from './bed-interior.js'
// 位置と層の高さは断面集計。葉数・個体ごとの向き・色・遮蔽の幅は描画近似。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {discardBuffer} from './static-memory.js'
import {air,shade,wrap} from './light.js'

const N=40, bytes=4*N*N
const key=(i,j)=>i+j*4096
const tile=x=>Math.floor(x/8)
// 内部状態を符号付き32ビットに保ち、出力時だけ符号なしに戻す。次の imul の入力ビットは同じ。
const random=s=>()=>((s=(Math.imul(1664525,s)+1013904223)|0)>>>0)/4294967296
const tau=2*Math.PI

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
  repaveBeds(cells)
  return {cells,level,rise}
}

// 10cmの地表断面と会期の外観で照合した舗装。緑白の敷材、人工芝の縁、誘導帯、
// 西の外周道路の路肩、腰掛け下などの旧被覆だけを除外する。実測樹木・勾配・影・乱数の進みは変えない。
// Zごとに並べた20cm格子。前の帯の直後からの差、東へ続く格子数の順。
function clearPaving(cells){
  // 近くも遠くも、平滑化の後に同じ舗装の中心を抜く。1m内の明示指定25点だけを記録する。
  const masks=[0]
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
  while(cursor<strips.length){
    at+=next()
    const end=at+next()
    for(;at<end;at++){
      const u=(at&8191)-4096,v=(at>>>13)-4096
      const a=Math.floor(u/N),b=Math.floor(v/N),t=cells.get(key(a,b))
      if(!t)continue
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
  }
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
  playgroundBed(scene,field,nav.park.ground,raised)
  const banks=[]
  for(const [id,{xyz,indices}] of parts){
    if(!indices.length)continue
    const g=new T.BufferGeometry()
    field.refine(g,xyz,indices,typeof id==='string')
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,raised)
    mesh.name='植樹床・舗装からの比高'
    scene.add(mesh)
    banks.push(mesh)
  }
  return banks
}

// カメラ近傍の区画だけを転送。元の舗装・日照・濡れ・雲と水面の反射を共用する。
function surface(scene,field,open){
  const masks=clearPaving(field.cells)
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
    const ends=[1350,-94,-93,1351,-95,-91,1352,-95,-90,1353,-94,-90,1354,-92,-89,1355,-90,-89,1360,-59,-57,1361,-59,-56,1362,-59,-56,1363,-58,-57,1366,-56,-56,1367,-57,-56,1368,-58,-56,1369,-58,-56,1370,-57,-56,1379,-61,-60,1380,-61,-60,1381,-61,-60,1382,-61,-60,1385,-63,-63,1386,-64,-62,1387,-64,-62,1388,-63,-63,1405,-59,-58,1406,-60,-58,1407,-61,-59,1408,-62,-60,1409,-63,-61,1410,-63,-62,1437,-68,-67,1438,-68,-67,1439,-68,-67,1440,-68,-67,1441,-67,-67,1442,-68,-67,1443,-68,-67,1461,-73,-71,1462,-73,-71,1463,-73,-71,1464,-73,-73,
      // 光の広場。砂利の外にあるゴム舗装と板状座面下の旧土色を外す。
      1336,-93,-91,1337,-94,-91,1338,-95,-92,1339,-96,-93,1340,-96,-93,1341,-97,-95,1342,-98,-96,1343,-99,-96,1344,-99,-97,1345,-99,-97,1346,-100,-97,1347,-99,-97,1348,-98,-97,1349,-98,-96,1350,-98,-95,1351,-97,-96,1355,-92,-91,1358,-60,-58,1359,-59,-58,1362,-55,-54,1363,-56,-54,1364,-58,-54,1365,-58,-55,1366,-57,-57,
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
  mats.add(plaza)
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
      ${outer?'':'soil.a=max(soil.a*smoothstep(.4,.89,textureLod(tex,U,0.).r),openBed);'}
      float strength=1.-smoothstep(24.,${outer?'28.':'31.'},bedDist);
      float blend=raisedBed?1.:smoothstep(${outer?'.374,.57':'.19,.47'},soil.a+.054*(sampleGrit.r-.5))*${outer?'strength':'mix(strength,1.,smoothstep(.0,.19,openBed))'};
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
        float cover=smoothstep(.25,1.,soil.r)*${outer?'(raisedBed?strength:1.)':'mix(strength,1.,openBed)'};
        float leafy=smoothstep(.38,.73,humus.g+.19*chips.b)*cover*(1.-collar);
        // 低い緑の被覆。暗い芝と表土の境目に地際の細葉の陰影を残す。
        float matCover=smoothstep(.72,.94,soil.r)*(1.-smoothstep(.119,.241,soil.g));
        leafy=max(leafy,matCover*(.73+.25*humus.g)*(1.-collar)*strength);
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
        vec3 tint=mix(vec3(.268,.219,.16),vec3(.168,.232,.094),leafy);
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
        // 公式151-1・152-3。館名板の奥は短い黄緑の芝で、建物側にかけて土がのぞく。
        vec2 nomo=P.xz-vec2(471.773,-16.906);
        float along=dot(nomo,vec2(-.63826,.76982)),behind=dot(nomo,vec2(.76982,.63826));
        float dryGrass=(1.-smoothstep(4.2,7.6,abs(along-1.1)))*(1.-smoothstep(3.7,7.4,abs(behind-3.4)));
        if(dryGrass>.0){
          float straw=smoothstep(.34,.79,.61*humus.g+.26*chips.g+.21*soil.r);
          vec3 shortGrass=mix(vec3(.47,.416,.259),vec3(.349,.389,.163),straw);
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
        const tone=[.122+.197*hue,.234+.165*hue,.084+.08*hue]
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
    if(t.interior[i]!==1)continue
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

function lowCover(t,ground){
  if(t.guide)return t.guide(lowCover,ground)
  if(t.monaco)return t.monaco(lowCover,ground,true)
  if(t.school)return t.school(lowCover,ground,true)
  if(t.local)return t.local[1]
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
  const data=t.data,span=[.214,.023,.055,.127],step=[.093,.018,.052,.085]
  let end=N*N/8,size=0
  for(let i=0;i<N*N;i++){
    if(!(data[i>>3]&(1<<(i&7))))continue
    const k=end,y=(data[k]+256*data[k+1])*.001
    end+=4
    const u=t.x*5+i%N,v=t.z*5+Math.floor(i/N),width=data[k+3]>>6
    // 屋上.py と共通のハッシュ。緑地に再投影できた場所だけ座標をずらす。
    let seed=Math.imul(u+1720,73856093)^Math.imul(v+1720,19349663)
    seed=Math.imul(seed^(seed>>>16),0x7feb352d)
    seed=Math.imul(seed^(seed>>>15),0x846ca68b)
    seed^=seed>>>16
    const move=(data[k+3]&32)?step[width]:0
    const x=u*.2+((seed&65535)/32767.5-1)*move,z=v*.2+((seed>>>16)/32767.5-1)*move
    const radius=span[width]*(.88+.12*rand())
    // 狭いマスクの縁で長い葉を束ねて立てず、支持幅に収まる低い部分だけ描く。
    const h=Math.min(.019+radius*2.94,(.75+.25*rand())*data[k+2]*.01)
    const tint=(data[k+3]&31)/31
    const height=linkGrass(x,z,y,h),angle=tau*rand(),scale=.8+.32*rand(),phase=rand()
    if(height>0)size=writePlant(size,x,y-.009,z,radius,height+.009,angle,scale,.847+.544*tint,phase)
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
  fillWoods(nav.park)
  const surfaceMap=surface(scene,field,openBeds(field,key,nav.park))
  arenaTurf(surfaceMap.plaza)
  restLawn(surfaceMap.plaza,field.cells)
  turfLawns(surfaceMap.plaza,field.cells)
  dateGravel(T,scene,light)
  schoolStones(T,scene,light)
  const gravelAt=playGravel(T,scene,light)
  bankFinish(surfaceMap.plaza)
  embankments(scene,nav,field,surfaceMap.plaza)
  stoneBorders(T,scene,light,nav.park.ground)
  ringEdge(T,scene,light,nav)
  playHedge(field.cells,key,nav.park.ground)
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
  nav.park.shore.undergrowth(field,nav.park.ground,specimens)
  connect(nav.park.ground,specimens,lowCover)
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
  const ranges=mobile?[4.8,16,28]:[7,24,38]
  const groups=[0,1,2,3,4,5,6,7,8].map(i=>{
    const sky=i===4||i===5,near=i<2||i===4||i>=6,bush=i%2===1,detail=i===6||i===7
    const count=(mobile?[1400,1400,10500,10500,1650,13100,640,640,5350]:
                        [2450,2450,23800,23800,3200,25300,1100,1100,9900])[i]
    const shape=sky?ribbons(near):i===8?ribbons(true,true):foliage(bush,near,detail)
    const m=new T.InstancedMesh(skyView(shape),material,count)
    m.name='植樹床・'+(sky?'屋上草地':i===8?'下草':bush?'低木':'細葉')+(detail?'至近':near?'近景':'中景')
    m.frustumCulled=false
    m.count=0
    m.setColorAt(0,new T.Color())
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.instanceColor.setUsage(T.DynamicDrawUsage)
    scene.add(m)
    return m
  })
  let previous=new T.Vector3(Infinity,Infinity,Infinity),resident=new Set()
  const basis=new T.Matrix4(),tint=new T.Color()
  const range=mobile?21:32
  function update(p){
    const ringDistance=Math.abs(Math.hypot(p.x,p.z)-327)
    if(!request&&p.y>3&&p.y<48+range&&ringDistance<range+42&&performance.now()>retryAfter){
      loadRoof().catch(e=>{if(e.name!=='AbortError')console.warn('屋上の草地の取得を延期',e)})
    }
    if(previous.distanceToSquared(p)<.25)return
    previous.copy(p)
    surfaceMap.update(p)
    gravelAt(p)
    for(const m of groups)m.count=0
    const active=new Set(),radius=ranges[2]
    // 俯瞰で草だけが先に消えないよう、縦方向の距離係数を表土と一致させる。
    if(p.y<(radius/.44)+4)for(let j=tile(p.z-radius);j<=tile(p.z+radius);j++){
      for(let i=tile(p.x-radius);i<=tile(p.x+radius);i++){
        const t=field.cells.get(key(i,j))
        if(!t||t.shadowOnly||outside(t,p,radius))continue
        active.add(t)
        const rows=t.rows??=bedGrass(t,fitParkFoliage(t,specimens(t,nav.park.ground),nav.park.ground),field.cells,key,nav.park.ground,nav.blocked)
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
          const m=groups[zone+rows[k+8]]
          if(m.count>=m.instanceMatrix.count)continue
          const w=rows[k+3],h=rows[k+4],a=rows[k+5],v=rows[k+6]
          const c=w*Math.cos(a),s=w*Math.sin(a)
          const side=.731+.258*priority
          basis.set(c,0,-s*side,x,0,h,0,y,s,0,c*side,z,0,0,0,1)
          m.setMatrixAt(m.count,basis)
          m.setColorAt(m.count++,tint.setRGB(v*rows[k+7],v,v*(2-rows[k+7])))
        }
        const reach=mobile?5.68:8.31
        if(Math.abs(t.x+4-p.x)>reach+4||Math.abs(t.z+4-p.z)>reach+4||p.y>reach+5){
          if(t.low)t.low=null
          continue
        }
        const low=t.low??=railPlanting(t,lowCover(t,nav.park.ground),nav.park.ground,true)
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
    if(roof&&p.y>6&&p.y<24+range&&ringDistance<range+14){
      for(let j=tile(p.z-range);j<=tile(p.z+range);j++)for(let i=tile(p.x-range);i<=tile(p.x+range);i++){
        const t=roof.get(key(i,j))
        if(!t||outside(t,p,range))continue
        active.add(t)
        const rows=t.rows??=meadow(t)
        for(let k=0;k<rows.length;k+=9){
          const x=rows[k],y=rows[k+1],z=rows[k+2]
          const d=(x-p.x)**2+(z-p.z)**2+Math.max(0,Math.abs(p.y-y)-1.5)**2
          const f=rows[k+8]
          if(d>=(range*(.37+.63*f*f))**2)continue
          const m=groups[d<((mobile?4.3:6)*(.83+.2*f))**2?4:5]
          if(m.count>=m.instanceMatrix.count)continue
          const w=rows[k+3],h=rows[k+4],a=rows[k+5],v=rows[k+6]
          const c=w*Math.cos(a),s=w*Math.sin(a)
          basis.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1)
          m.setMatrixAt(m.count,basis)
          m.setColorAt(m.count++,tint.setRGB(v*rows[k+7],v,v*.94))
        }
      }
    }
    for(const t of resident)if(!active.has(t)){t.rows=null;t.low=null}
    resident=active
    for(const m of groups){
      m.visible=m.count>0
      if(m.visible)for(const attr of [m.instanceMatrix,m.instanceColor]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,m.count*attr.itemSize)
        attr.needsUpdate=true
      }
    }
  }
  return {update,loadRoof}
}
