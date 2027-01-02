// 会場全域の植え床の欠けと、縁まで続く草の層。位置・比高・被覆は公開点群06OC95ほか、草の丈の目安は公式VRの実写。
// 1区画8m、20cm格子。層1: 0=変更なし、1〜250=比高cm+1、255=舗装(誤って土になっていた所)。層2: 草丈5cm刻み5bit＋種別3bit。
// 葉束の本数、向き、色、葉姿は描画近似。既存の草木の乱数列と配置は進めない。
const N=40
const tau=Math.PI*2
export function mergeSoils(raw,cells,key){
  const view=new DataView(raw)
  if(view.getUint32(0)!==0x534f4931||(raw.byteLength-8)%3204||(raw.byteLength-8)/3204!==view.getUint32(4,true))throw Error('植え床の補完データが不正です')
  for(let p=8;p<raw.byteLength;p+=3204){
    const a=view.getInt16(p,true),b=view.getInt16(p+2,true),id=key(a,b)
    const soil=new Uint8Array(raw,p+4,1600),grass=new Uint8Array(raw,p+1604,1600)
    let t=cells.get(id)
    if(!t){
      t={x:a*8,z:b*8,data:new Uint8Array(6400),contact:new Uint8Array(1600)}
      cells.set(id,t)
    }
    const d=t.data
    for(let i=0;i<1600;i++){
      const v=soil[i]
      if(!v)continue
      if(v===255){
        (t.repave??=[]).push(i)
        continue
      }
      // 既存の床は比高だけ、欠けていた所は土の被覆も加える。草丈0なので従来の株の抽選は変わらない。
      if(!d[4*i]){
        d[4*i]=grass[i]?168:4
        d[4*i+1]=0
        d[4*i+3]=20
      }
      d[4*i+2]=v-1
    }
    t.grass=grass
  }
}
export function repaveBeds(cells){
  for(const t of cells.values())if(t.repave){
    // 幹でなかった設備の足元に残る、株元用の土も同じ印で消える。
    const inner=t.interior??=new Uint8Array(N*N)
    for(const i of t.repave)inner[i]=2
    t.repave=null
  }
}
// 表土の塗りに使う被覆。草の層がある格子は、近景・遠景・森の地形で同じ低い緑として扱う。
export const lush=(t,k)=>t.grass?.[k]&&t.interior?.[k]!==2?Math.max(t.data[4*k],240):t.data[4*k]
function covered(cells,key,t,i,j){
  let a=t.x/8,b=t.z/8
  if(i<0){i+=N;a--}else if(i>=N){i-=N;a++}
  if(j<0){j+=N;b--}else if(j>=N){j-=N;b++}
  const q=a===t.x/8&&b===t.z/8?t:cells.get(key(a,b))
  return !!q&&!q.shadowOnly&&q.data[4*(i+j*N)]>0&&q.interior?.[i+j*N]!==2
}
// 40cm間隔に1束。床の縁では葉の広がりを縁までの距離に合わせ、舗装へ張り出すのは10cm以内。
export function bedGrass(t,rows,cells,key,ground,blocked){
  const grass=t.grass
  if(!grass)return rows
  let s=Math.imul(t.x,73856093)^Math.imul(t.z,83492791)^51407
  const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
  const out=[]
  for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){
    const u=rand(),v=rand(),q=rand(),w=rand(),e=rand(),f=rand()
    const a=Math.min(N-1,i+Math.floor(2*u)),b=Math.min(N-1,j+Math.floor(2*v)),k=a+b*N,g=grass[k]
    if(!g||!t.data[4*k]||t.interior?.[k]===2||t.contact[k]>176)continue
    const kind=g>>5,top=(g&31)*.05
    if(top<.05)continue
    let clear=3
    for(let r=1;r<3&&clear===3;r++)for(let h=0;h<8;h++){
      const dx=Math.round(r*Math.cos(h*tau/8)),dz=Math.round(r*Math.sin(h*tau/8))
      if(!covered(cells,key,t,a+dx,b+dz)){clear=r;break}
    }
    // 縁の角では土の塗りが升より内側で終わる。舗装の上に一束だけ生えないよう、周囲8升の6升以上が床の所に限る。
    if(clear===1){
      let near=0
      for(let h=0;h<9;h++)if(h!==4&&covered(cells,key,t,a+h%3-1,b+Math.floor(h/3)-1))near++
      if(near<6)continue
    }
    const x=t.x+a*.2+(q-.5)*.19,z=t.z+b*.2+(w-.5)*.19
    // Mori-114。20cm格子(352,-262)から舗装側へ出る株だけを除く。
    if(g===42&&t.x*5+a===352&&t.z*5+b===-262&&
       1.85*(x-69.83)+2.41*(z+51.97)<0)continue
    if(blocked(x,z))continue
    const y=ground(x,z)-.009
    // 短い芝の升は ext-common-s-turf.js の層が覆う。丈のある株は間を空けて立てる。
    if(kind!==1&&(kind===2||top<.26||e>.3+2.3*Math.max(0,top-.3)))continue
    if(kind===1){
      const r=Math.min(.21+.2*clear*.5,.25+.3*top)*(.86+.3*e)
      out.push(x,y,z,r,top*(.78+.34*f)+.009,tau*u,.71+.27*e,.9+.2*v,1)
    }else{
      // 実写の縁の草は大人の腰より低い。葉幅も広がりに比例するので、丈の高い所でも一束を大きくし過ぎない。
      const r=Math.min(.1+.2*clear*.62,.17+.42*top,.34)*(.84+.32*e)
      const h=Math.min(top*(.74+.42*f),.05+2.15*r)
      out.push(x,y,z,r,h+.009,tau*u,.83+.31*e,.91+.27*v,0)
    }
  }
  // 西水盤の対岸。採取済みの株に続けて補う草にも同じ石と水の境界を用いる。
  // 別区画と周囲の植込みは候補順、位置、高さを保つ。
  if(t.bankLimit&&t.z===-120&&(t.x===-24||t.x===-16)){
    let cursor=0
    for(let j=0;j<out.length;j+=9){
      const x=out[j],z=out[j+2]
      if(x>=-16.8&&x<=-12.6&&z>=-119.4&&z<=-113.6){
        const fitted=t.bankLimit(out.slice(j,j+9))
        if(!fitted.length)continue
        out[j+3]=fitted[3]
        out[j+4]=fitted[4]
      }
      for(let k=0;k<9;k++)out[cursor++]=out[j+k]
    }
    out.length=cursor
  }
  // 静けさの森の北の石垣。後から足す草も石の上には生やさない
  if(t.wallLimit){const fitted=t.wallLimit(out);out.length=0;for(const q of fitted)out.push(q)}
  if(!out.length)return rows
  // 新しい草の丈の半分に満たない従来の葉束は中に隠れる。描画数を増やさないよう省く。専用の区画は残す。
  const keep=[]
  const special=t.local||t.guide||t.monaco||t.school||t.bankLimit
  for(let k=0;k<rows.length;k+=9){
    const a=Math.round((rows[k]-t.x)*5),b=Math.round((rows[k+2]-t.z)*5)
    const g=a>=0&&b>=0&&a<N&&b<N?grass[a+b*N]:0
    if(!special&&g&&rows[k+4]<(g&31)*.026)continue
    for(let n=0;n<9;n++)keep.push(rows[k+n])
  }
  const all=new Float32Array(keep.length+out.length)
  all.set(keep);all.set(out,keep.length)
  return all
}
// 広場の円い植え床。腰掛けの有無によらず草が茂る。公式VR 202-2、203-3、207-1、208-2、222-2、223-1。
// 草丈は座面(高さ約43cm)との比較による近似。土の円(半径0.97m)から外へは出さない。
export function wellGrass(cells,key,ground,treeWells){
  // park-seats.js の土は半径0.97mの正32角形。葉束の横幅を各辺の内側に収める。
  const edge=.97*Math.cos(Math.PI/32)
  for(const [n,[x,z,,radius]] of treeWells.entries()){
    // 半径を個別に測った openPlots と northOpen は park-plants.js に専用の下草がある。
    // 232-3 の裸地や 218-3 の突起に共通の草を重ねない。後続の配置には元の番号を使う。
    if(radius!=null)continue
    for(let k=0;k<40;k++){
      const g=((n*37+k*61)%101)/101,e=((n*53+k*29)%89)/89
      const r=.86*Math.sqrt((k+.5)/40),a=k*2.399963+n*.7
      const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
      const t=cells.get(key(Math.floor(u/8),Math.floor(v/8)))
      if(!t)continue
      t.shadowOnly=false
      const w=Math.min(.19+.1*g,edge-r)
      ;(t.bank??=[]).push(u,ground(u,v)+.01,v,w,(.24+.22*e)*(r>.7?.8:1),(a+g*3)%tau,.78+.3*g,.93+.24*e,0)
    }
  }
}
