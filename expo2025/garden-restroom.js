// トイレ1「GARDEN FOR YUMESHIMA」。TOTOの平面図に合わせた壁の折点を
// 点群の反射線へ剛体変換。内部は一般公開側から確認できる範囲。
import {workbench} from './facility-kit.js'
const K=.03532051,A=-.00025283
const xy=([x,z])=>[137.409072+K*x-A*z,174.449905+A*x+K*z]
const skin=0xb8bfc3,rim=0xb1b5b7,slate=0x5b6161,dark=0x363a3b,bright=0xdee0e0
export function gardenRestroom(scene,light,ground){
  const kit=workbench(scene,light,'トイレ1・夢洲の庭',151,182,15,ground)
  const {strip,box,pipe,slab}=kit
  // 各外側の壁線。扉のある位置は折れ目からの寸法で区切る。
  function wall(P,Q,doors=[],type='鋼板',top=3.19){
    const a=xy(P),b=xy(Q)
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
    const u=dx/len,v=dz/len,t=Math.atan2(dz,dx)
    const at=(l,r=0)=>[a[0]+l*u-r*v,a[1]+l*v+r*u]
    const bar=(l,y,z,h,w=.042,d=.066,c=rim)=>{
      const [x,p]=at(l,z)
      box(x,y,p,w,h,d,t,c,type)
    }
    function field(first,last){
      if(last-first<.003)return
      strip(at(first),at(last),null,top,.102,skin,type,true)
      const n=Math.max(1,Math.round((last-first)/.495))
      for(let i=0;i<n;i++)bar(first+i/n*(last-first),top*.5,.078,top,.027,.054,bright)
      bar(last-.006,top*.5,.078,top,.027,.054,bright)
    }
    let start=0
    for(const [center,width]of doors){
      const p=center*len-width/2,q=p+width
      field(start,p)
      strip(at(p),at(q),null,2.39,.056,dark,'普通',true)
      strip(at(p),at(q),2.39,top,.102,skin,type)
      strip(at(p+.013,.047),at(q-.013,.047),.016,2.371,.034,0xc1c6c7,type)
      strip(at(p-.028,.102),at(q+.028,.102),2.39,2.422,.173,bright,type)
      for(const l of [p,q])bar(l,1.20,.069,2.4,.03,.069)
      const [mx,mz]=at(p+.123,.148)
      pipe([mx,.81,mz],[mx,1.22,mz],.014,bright,type)
      for(const y of [.81,1.22]){
        const [x,z]=at(p+.123,.064)
        pipe([x,y,z],[mx,y,mz],.015,bright,type)
      }
      start=q
    }
    field(start,len)
    if(P[0]===168&&Q[0]===248){
      // 写真で確認できるパンチングの男女共用表示。穴の奥は暗色。
      const l=(doors[1][0]*len+doors[1][1]/2)*.75+(doors[2][0]*len-doors[2][1]/2)*.25
      const dot=(a,y,size=.0056)=>{
        const [x,z]=at(l+a,.052)
        const [xx,zz]=at(l+a,.054)
        pipe([x,y,z],[xx,y,zz],size,0x22252a,'普通',7)
      }
      for(const j of [-1,1]){
        const m=j*.049
        dot(m,1.744,.011)
        for(let i=0;i<6;i++){
          const x=m+(i<3?-.039:.039)
          dot(x,1.69-.018*(i%3))
        }
        for(let i=0;i<5;i++)dot(m+.036*Math.cos(i*Math.PI/4),1.704+.018*Math.sin(i*Math.PI/4))
        for(let i=0;i<4;i++)for(const s of [-1,1])dot(m+s*.011,1.584+i*.016)
        if(j>0)for(let i=-2;i<=2;i++)dot(m+i*.015,1.639)
      }
      const letters={A:'25755',L:'44447',G:'74457',E:'74647',N:'57775',D:'65556',R:'65655'}
      for(const [i,text]of ['ALL','GENDER'].entries())for(let j=0;j<text.length;j++){
        const rows=letters[text[j]]
        for(let k=0;k<5;k++)for(let a=0;a<3;a++)if((Number(rows[k])&(4>>a))!==0)
          dot((j*4+a-text.length*2+1)*.0076,1.52-k*.008-i*.051,.0029)
      }
    }

  }
  // 面の進行方向左手を外側に保つ。外周と中庭側の裏表は別の線。
  const sides=[
    [[268,45],[208,107],[[.24,.8],[.74,.8]]],
    [[208,107],[205,143]],[[205,143],[168,154]],
    [[248,257],[168,154],[[.18,.775],[.51,.775],[.838,.775]]],
    [[278,231],[248,257]],[[283,321],[278,231],[[.245,.772],[.748,.772]]],
    [[319,318],[283,321]],[[305,349],[319,318]],
    [[433,394],[305,349],[[.18,.8],[.51,.8],[.84,.8]]],
    [[442,433],[435,358]],[[582,416],[442,433],[[.327,1.01],[.699,1.01]]],
    [[574,342],[582,416]],[[310,93],[268,45]]
  ]
  for(const [j,[a,b,doors]]of sides.entries()){
    if(j===0||j===1||j===2||j===12)wall(a,b,doors)
    else wall(b,a,doors?.map(([f,w])=>[1-f,w]).reverse())
  }
  for(const line of [
    [[310,93],[289,74],[233,134],[205,143]],
    [[205,143],[278,231],[310,207],[319,318],[435,358],[574,342]]
  ])for(let k=1;k<line.length;k++)wall(line[k-1],line[k],[],'鋼板',2.87)
  const dividers=[[[244,68],[270,94]],[[221,91],[250,117]],[[195,188],[229,162]],[[222,222],[255,197]],[[280,276],[315,273]],[[345,362],[357,331]],[[384,376],[396,345]],[[511,424],[503,350]]]
  for(const [a,b] of dividers)strip(xy(a),xy(b),null,2.883,.08,0xd5d1c8,'普通',true)
  const chambers=[
   [[208,107],[268,45],[310,93],[289,74],[233,134],[205,143]],
   [[168,154],[205,143],[278,231],[248,257]],
   [[278,231],[310,207],[319,318],[283,321]],
   [[319,318],[435,358],[433,394],[305,349]],
   [[435,358],[574,342],[582,416],[442,433]]
  ]
  for(const loop of chambers){
    const pts=loop.map(xy)
    slab(pts,2.88,2.964,0x93999a,'鋼板')
    // 竣工写真に見える山形の折板。屋根の外には延ばさない。
    const [a,b]=pts,angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const c=Math.cos(angle),s=Math.sin(angle)
    const local=pts.map(([x,z])=>[(x-a[0])*c+(z-a[1])*s,(z-a[1])*c-(x-a[0])*s])
    for(let i=Math.min(...local.map(v=>v[0]))+.107;i<Math.max(...local.map(v=>v[0]))-.063;i+=.171){
      const ends=[]
      for(let j=0;j<local.length;j++){
        const [x,z]=local[j],[u,v]=local[(j+1)%local.length]
        if((x<=i&&u>i)||(u<=i&&x>i))ends.push(z+(v-z)*(i-x)/(u-x))
      }
      if(ends.length!==2)continue
      const y=(ends[0]+ends[1])*.5,l=Math.abs(ends[0]-ends[1])-.065
      if(l>.004)box(a[0]+i*c-y*s,3.012,a[1]+i*s+y*c,.069,.096,l,angle,0xa7acad,'鋼板')
    }
  }
  // 透ける折れ塀。上端、中央、足元の横桟と縦枠を独立させる。
  const fence=[[333,56],[424,63],[410,17],[434,1],[473,51],[478,35],[501,90],[530,55],[557,171],[584,157],[568,213],[600,261],[576,270],[623,346]]
  for(let j=1;j<fence.length;j++){
    const [x,z]=xy(fence[j-1]),[u,v]=xy(fence[j])
    const angle=Math.atan2(v-z,u-x),w=Math.hypot(x-u,z-v)
    kit.collide([x,z],[u,v],.075)
    for(const y of [.205,1.525,3.112])strip([x,z],[u,v],y-.021,y+.021,.068,rim,'鋼板')
    const n=Math.max(1,Math.round(w/.99))
    for(let k=0;k<n;k++)box(x+(u-x)*k/n,1.573,z+(v-z)*k/n,.049,3.146,.061,angle,rim,'鋼板')
    strip([x,z],[u,v],0,.196,.075,slate)
    const m=Math.ceil(w/.038)
    for(let k=0;k<m;k++)box(x+(u-x)*(k+.5)/m,1.66,z+(v-z)*(k+.5)/m,.014,2.866,.014,angle,0xadb5b9,'鋼板')
  }
  // 竣工平面図に基づく中庭の植栽縁と通路の境。
  const garden=[[383,81],[354,95],[363,129],[336,131],[339,168],[374,166],[366,270],[452,273],[503,300],[541,279],[581,293],[575,270],[598,261],[566,214],[582,159],[556,172],[529,58],[501,92],[477,39],[474,53],[434,3],[412,18],[433,93]].map(xy)
  slab(garden,.002,.029,0x857d70)
  for(let i=1;i<11;i++)strip(garden[i-1],garden[i],.025,.097,.082,slate)
  return kit.end()
}
