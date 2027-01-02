// トイレ1「GARDEN FOR YUMESHIMA」。TOTOの平面図に合わせた壁の折点を
// 点群の反射線へ剛体変換。内部は一般公開側から確認できる範囲。
import {plantCourt} from './yard-planting.js'
import {courtDetail} from './courtyard-wash.js'
import {workbench} from './facility-kit.js'
import {metalSheet} from './ext-w-metal.js'
import {guideBoard,yardMap,yardSize} from './ext-w-guide-maps.js'
import {deckRoof,eaveBeams,courtFloor} from './ext-w-deck-roof.js'
import {zincMaterial,zincWall,zinc,ridge,shade,notes,pitch} from './ext-w-galva.js'
const K=.03532051,A=-.00025283
const xy=([x,z])=>[137.409072+K*x-A*z,174.449905+A*x+K*z]
// 協会の360度実写 Chowa-37（42-2）。亜鉛めっきの鋼板で、青みのある灰色に空が映り、二本組の折り目が明るく光る。
export function gardenRestroom(scene,light,ground){
  const kit=workbench(scene,light,'トイレ1・夢洲の庭',151,182,15,ground)
  const {strip,slab}=kit
  // 外壁は亜鉛めっきの平らな板を二本組の折り目で継ぐ。実写 42-2・43・32 で測った位置を、壁の左端からの長さで置く。
  const boards=[],sheet=metalSheet((u,v)=>[u-151,v-182]),FACE=.058
  const measured={
    '442,433':{seams:[.32,.85,2.43,4.04,4.60],above:[1.39,1.92,2.97,3.51],slide:true,papers:[['text','device'],['text','map']]},
    '582,416':{seams:[.09,.62,1.16,1.72,2.24],vents:[[.42,2.57]]},
    '305,349':{seams:[.40,1.97,3.24,4.66],vents:[[3.41,2.43]],papers:[['text','way','arrows'],['map','way','arrows'],['text','way','arrows']],marks:[.73,2.16,3.44]},
    '435,358':{seams:[.55,1.09],vents:[[1.62,2.45]]},
    '168,154':{seams:[.10,.62,1.32,2.86,4.40],vents:[[.86,2.42]],papers:[['text','way','arrows'],['text','way','arrows']]},
    '248,257':{seams:[.12,1.25],vents:[[.62,2.42]]},
    '623,346':{seams:[.10,.27,.79,1.31,1.84,2.37,2.92]},
    '600,261':{seams:[.03,.45,.99,1.53]},
    '568,213':{seams:[.08,.28,.80,1.36,1.92]},
    '557,171':{seams:[.08,.62,1.16,1.70,2.24,2.79,3.36,4.12]},
    // 中庭側の鏡の壁。3枚の鏡は折り目と折り目の間に収まる。
    '574,342':{seams:[.17,.71,1.25,1.79,2.33,2.87,3.41,3.95,4.49]}
  }
  const even=(L,doors)=>{
    const n=Math.max(1,Math.round((L-.2)/pitch)),out=[]
    for(let i=0;i<=n;i++){const l=.1+(L-.2)*i/n;if(!doors.some(([p,q])=>l>p-.075&&l<q+.075))out.push(l)}
    return out
  }
  function wall(P,Q,doors=[],type='鋼板',top=3.05){
    const w=zincWall(sheet,xy(P),xy(Q)),len=w.L,at=(l,r=0)=>{const q=w.p(l,0,r);return [q[0],q[2]]}
    const plan=measured[P.join()]||{},slide=!!plan.slide,HEAD=slide?2.41:2.50
    const spans=doors.map(([center,width])=>[center*len-width/2,center*len+width/2])
    let start=0
    // 板の裏の骨組み。外から見える面はこの0.6cm外に張る。
    for(const [p,q]of [...spans,[len,len]]){
      if(p-start>.003){
        strip(at(start),at(p),null,top,.104,0x767b80,'普通',true)
        w.plate(zinc,start,p,.035,top,FACE);w.plate([.05,.05,.055],start,p,-.02,.036,FACE-.012,2)
      }
      start=q
    }
    w.quad(ridge,8,[0,top,FACE],[len,top,FACE],[len,top,-FACE],[0,top,-FACE])
    w.ends(top,FACE)
    for(const l of plan.seams||even(len,spans))w.seam(l,.035,top,FACE)
    for(const l of plan.above||[])w.seam(l,HEAD+.012,top,FACE+.004)
    for(const [l,y]of plan.vents||[])w.vent(l,y,FACE)
    spans.forEach(([p,q],i)=>{
      const back=slide?FACE-.23:FACE-.004,m=(p+q)/2
      strip(at(p,back-.03),at(q,back-.03),null,HEAD+.03,.05,0x767b80,'普通',true)
      strip(at(p),at(q),HEAD,top,.104,0x767b80,'普通')
      w.plate(zinc,p,q,HEAD,top,FACE)
      w.plate(zinc,p+.006,q-.006,.012,HEAD-.006,back+.002)
      if(slide){
        // 奥へ0.23m入った引き戸。両脇と上の見込み、取っ手、鍵。
        w.quad(ridge,8,[p,0,FACE],[p,0,back],[p,HEAD,back],[p,HEAD,FACE]);w.quad(zinc,8,[q,0,back],[q,0,FACE],[q,HEAD,FACE],[q,HEAD,back])
        w.quad(shade,8,[p,HEAD,back],[q,HEAD,back],[q,HEAD,FACE],[p,HEAD,FACE])
        w.box(zinc,p-.06,q+.06,HEAD-.012,HEAD+.012,FACE,FACE+.008);w.plate([.10,.10,.105],p,q,0,.014,back+.004,2)
        const l=i?p+.10:q-.10
        w.rod([.62,.63,.64],[l,.70,back+.055],[l,1.13,back+.055],.014);for(const y of [.71,1.12])w.rod([.62,.63,.64],[l,y,back],[l,y,back+.055],.012)
        w.vent(l,.60,back-.085,.024)
      }else{
        // 壁と同じ面の開き戸。周りは細いすき間だけが見える。
        const gap=[.045,.047,.052]
        w.plate(gap,p,p+.006,.012,HEAD,FACE+.0015,2);w.plate(gap,q-.006,q,.012,HEAD,FACE+.0015,2);w.plate(gap,p,q,HEAD-.006,HEAD,FACE+.0015,2)
        w.box([.60,.61,.62],p+.05,p+.15,.850,.868,FACE,FACE+.035)
      }
      // 扉の上の薄い庇。上端にのり、手前へ出る。
      if(top>3)w.box(slide?[.44,.45,.465]:zinc,p-.05,q+.09,top+.012,top+.040,FACE-.12,FACE+.52)
      const list=plan.papers?.[i]||[],z=back+.005
      if(slide){w.paper(m,1.84,.33,.27,z,notes[list[0]]);w.paper(m+(i?.01:0),1.435,i?.47:.42,.35,z,notes[list[1]])}
      else if(list.length){
        list[0]==='map'?w.paper(m,1.85,.38,.28,z,notes.map):w.paper(m,1.87,.31,.23,z,notes.text)
        w.paper(m,1.55,.28,.20,z,notes.way);w.paper(m,1.215,.21,.28,z,notes.arrows)
      }
    })
    for(const [i,l]of (plan.marks||[]).entries()){
      // 扉の左の縦に並ぶ小さな穴あけの印。
      const ring=(y,rx,ry,n)=>{for(let k=0;k<n;k++){const a=k/n*Math.PI*2;w.dot(l+Math.cos(a)*rx,y+Math.sin(a)*ry,FACE+.0015,.0042)}}
      ring(1.70,.026,.026,14);ring(1.70,.013,.013,8);ring(1.51,.029,.034,12);ring(1.32,.031,.031,14);ring(1.32,.016,.010,8)
      if(i===2)ring(1.90,.034,.034,16)
    }
    const key=P.join()
    if(key==='442,433'){
      for(let k=0;k<5;k++)for(let a=0;a<12;a++)w.dot(1+.024*Math.cos(a*Math.PI/6),1.44-k*.135+.024*Math.sin(a*Math.PI/6),FACE+.0015,.0036)
      w.rod([.5,.5,.5],[4.79,.075,FACE],[4.79,.075,FACE+.07],.028)
    }
    if(key==='582,416')w.paper(1.44,1.59,.22,.32,FACE+.040,notes.gents,[.66,.65,.61])
    if(key==='310,93'){
      // 端の壁の「GARDEN FOR YUMESHIMA」の案内板。竣工写真では隣り合う折り目の山と山の間に収まり、図の「現在位置」がこの壁の前を指す。壁の中の横の位置と高さは未確認。
      const l0=1.381-.193,l1=l0+.386,y0=1.10,y1=y0+.386*yardSize[1]/yardSize[0]
      w.box([.60,.60,.585],l0,l1,y0,y1,FACE,FACE+.004,2)
      boards.push([[l0,y0],[l1,y0],[l1,y1],[l0,y1]].map(([l,y])=>w.p(l,y,FACE+.0055)))
    }
    if(key==='435,358')w.paper(1.68,1.62,.38,.28,FACE+.006,notes.map)
    const dot=(l,y,size=.0056)=>w.dot(l,y,FACE+.0015,size)
    if(P[0]===168&&Q[0]===248){
      // 写真で確認できるパンチングの男女共用表示。穴の奥は暗色。
      const mid=(doors[0][0]*len+doors[0][1]/2)*.35+(doors[1][0]*len-doors[1][1]/2)*.65
      for(const j of [-1,1]){
        const m=j*.049
        dot(mid+m,1.744,.011)
        for(let i=0;i<6;i++){
          const x=m+(i<3?-.039:.039)
          dot(mid+x,1.69-.018*(i%3))
        }
        for(let i=0;i<5;i++)dot(mid+m+.036*Math.cos(i*Math.PI/4),1.704+.018*Math.sin(i*Math.PI/4))
        for(let i=0;i<4;i++)for(const s of [-1,1])dot(mid+m+s*.011,1.584+i*.016)
        if(j>0)for(let i=-2;i<=2;i++)dot(mid+m+i*.015,1.639)
      }
      const letters={A:'25755',L:'44447',G:'74457',E:'74647',N:'57775',D:'65556',R:'65655'}
      for(const [i,text]of ['ALL','GENDER'].entries())for(let j=0;j<text.length;j++){
        const rows=letters[text[j]]
        for(let k=0;k<5;k++)for(let a=0;a<3;a++)if((Number(rows[k])&(4>>a))!==0)
          dot(mid+(j*4+a-text.length*2+1)*.0076,1.52-k*.008-i*.051,.0029)
      }
    }

  }
  // 面の進行方向左手を外側に保つ。外周と中庭側の裏表は別の線。
  const sides=[
    [[268,45],[208,107],[[.241,.735],[.595,.726],[.875,.703]]],
    [[208,107],[205,143]],[[205,143],[168,154],[[.621,.737]]],
    [[248,257],[168,154],[[.212,.775],[.546,.775]]],
    [[278,231],[248,257]],[[283,321],[278,231],[[.176,.772],[.637,.772]]],
    [[319,318],[283,321]],[[305,349],[319,318]],
    [[433,394],[305,349],[[.162,.82],[.436,.82],[.735,.82]]],
    [[442,433],[435,358]],[[582,416],[442,433],[[.3605,1.09],[.6695,1.07]]],
    [[574,342],[582,416]],[[310,93],[268,45]]
  ]
  for(const [j,[a,b,doors]]of sides.entries()){
    if(j===0||j===1||j===2||j===12)wall(a,b,doors)
    else wall(b,a,doors?.map(([f,w])=>[1-f,w]).reverse())
  }
  const dividers=[[[244,68],[270,94]],[[221,91],[250,117]],[[195,188],[229,162]],[[222,222],[255,197]],[[280,276],[315,273]],[[344,362.71],[358,331.45]],[[383.6,376.63],[397.6,345.1]],[[511,424],[503,350]]]
  for(const [a,b] of dividers)strip(xy(a),xy(b),null,2.883,.08,0xd5d1c8,'普通',true)
  // 折れ塀。両面とも同じ鋼板で、内側に縦の柱と2段の横桟が見える（42-2の通路ごし）。32で4面を確認、北の5面は写真がなく同じ作り。
  const fence=[[333,56],[424,63],[410,17],[434,1],[473,51],[478,35],[501,90],[530,55],[557,171],[584,157],[568,213],[600,261],[576,270],[623,346]]
  for(let j=1;j<fence.length;j++){
    const Q=fence[j-1],P=fence[j],a=xy(P),b=xy(Q),w=zincWall(sheet,a,b),v=zincWall(sheet,b,a),top=3.0,plan=measured[P.join()]
    strip(a,b,null,top,.05,0x767b80,'普通');kit.collide(a,b,.09)
    for(const f of [w,v]){f.plate(zinc,0,f.L,.035,top,.032);f.plate([.05,.05,.055],0,f.L,-.02,.036,.02,2)}
    w.quad(ridge,8,[0,top,.032],[w.L,top,.032],[w.L,top,-.032],[0,top,-.032])
    w.ends(top,.032)
    const seams=plan?.seams||even(w.L,[])
    for(const l of seams){w.seam(l,.035,top,.032);v.seam(v.L-l,.035,top,.032)}
    for(let i=0;i<=Math.round(v.L/1.05);i++){const l=.03+(v.L-.06)*i/Math.max(1,Math.round(v.L/1.05));v.box(zinc,l-.025,l+.025,0,top-.02,.033,.083)}
    for(const y of [.16,1.27,2.78])v.box([.60,.61,.62],0,v.L,y-.02,y+.02,.033,.073)
    // 柱の間の細い筋交い（映像49秒、58秒）。
    for(let i=0,n=Math.max(1,Math.round(v.L/1.05));i<n;i++){const p=.03+(v.L-.06)*i/n,q=.03+(v.L-.06)*(i+1)/n;for(const [y,Y]of [[.16,2.78],[2.78,.16]])kit.pipe(v.p(p,y,.078),v.p(q,Y,.078),.006,0xa9abac,'普通',5)}
    const key=P.join()
    if(key==='623,346'){
      w.paper(1.55,1.665,.41,.29,.038,notes.map)
      // 配線の箱と、地面へ下りる2本の蛇腹の管。
      const c=[.60,.60,.585],o=.07
      w.box(c,2.38,2.89,.32,.90,o,o+.20,2);w.box([.66,.66,.645],2.36,2.91,.90,.925,o-.01,o+.225,2)
      w.plate([.12,.12,.125],2.43,2.455,.55,.67,o+.202,2);w.plate([.80,.80,.79],2.60,2.70,.838,.862,o+.202,2)
      w.box(shade,2.42,2.46,.36,.86,.033,o);w.box(shade,2.81,2.85,.36,.86,.033,o)
      for(const l of [2.50,2.65])for(let y=0;y<.32;y+=.026){w.rod([.86,.86,.85],[l,y,o+.10],[l,y+.017,o+.10],.062,12);w.rod([.42,.42,.42],[l,y+.017,o+.10],[l,y+.026,o+.10],.054,12)}
      // 通路の屋根から下りる雨どい。
      w.box(zinc,-.13,-.02,2.66,2.80,.02,.13);w.rod(zinc,[-.075,.04,.075],[-.075,2.66,.075],.03,10);w.box(shade,-.115,-.035,1.30,1.33,0,.11)
    }
    if(key==='600,261'){
      // 入口を指す穴あけの矢印。向こうの空が見える。
      const sky=[1.15,1.3,1.5],put=(l,y)=>w.dot(l,y,.0345,.0155,sky)
      for(let i=0;i<7;i++)put(.63+i*.043,2.76);for(let i=1;i<6;i++)for(const s of [-1,1])put(.63+i*.026,2.76+s*i*.026)
    }
    if(key==='557,171')w.paper(3.72,1.38,.20,.28,.038,notes.gents)
  }
  // 通路の屋根の、手前の縁の桁と折板の小口。
  const front=zincWall(sheet,xy([577,374]),xy([619,349]))
  front.box(ridge,-.02,front.L+.02,2.806,2.905,-.03,.03)
  for(let l=.03;l<front.L-.1;l+=.2){front.plate([.035,.037,.042],l,l+.09,2.905,2.975,.012,2);front.box([.42,.43,.445],l+.09,Math.min(front.L,l+.2),2.905,2.982,-.03,.02)}
  // 竣工平面図に基づく中庭の植栽縁と通路の境。
  const garden=[[383,81],[354,95],[363,129],[336,131],[339,168],[374,166],[366,270],[452,273],[503,300],[541,279],[581,293],[575,270],[598,261],[566,214],[582,159],[556,172],[529,58],[501,92],[477,39],[474,53],[434,3],[412,18],[433,93]].map(xy)
  slab(garden,.002,.547,0x817c73)
  courtDetail(kit,xy,wall,garden,sheet)
  deckRoof(kit,xy);eaveBeams(kit,xy);courtFloor(kit,xy)
  const made=kit.end()
  for(const q of boards)made.group.add(guideBoard(light,q,yardSize,yardMap,'トイレ1の案内図',made.group.position))
  const skin=sheet.mesh(zincMaterial(light),'めっき鋼板の外壁');made.group.add(skin)
  // 残る共通の鋼板は屋根の折板と手洗い。2025年の空中写真では、屋根が床よりはるかに明るい白に写る。
  for(const m of made.group.children)if(m.name==='鋼板')m.material.fragmentShader=m.material.fragmentShader.replace('vec3(.444,.421,.37)+.39*skyTone','vec3(.60,.615,.63)+.42*skyTone').replace('base*.845','base*.95')
  return plantCourt(made,garden,light)
}
