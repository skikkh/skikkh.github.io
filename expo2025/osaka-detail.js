// E02　来場記と協会全周の両方で特定した展示の細部。単位は m。
import {printRects} from './osaka-print.js'

// 協会 12.012 秒。平面の17窓を同一の投影に戻し、くぼみと白い縁を分離する。
const windows=[
  [-1.5698,1.7275,.0968],[-1.7392,1.4898,.097],[-1.4167,1.4851,.097],
  [-1.8645,1.1721,.0949],[-1.548,1.1695,.1529],[-1.1105,1.2088,.1553],
  [-.8926,1.5266,.0994],[-.7865,1.2062,.0974],[-.472,1.5774,.0994],
  [-.1924,1.5774,.0994],[.106,1.5496,.0995],[-.4735,1.2479,.0997],
  [-.1443,1.2454,.1577],[.2015,1.1985,.0998],[.4192,1.387,.0997],
  [.7365,1.4821,.0997],[.6477,1.2122,.0999]
]
export function cells(k,at){
  const {A,B,G,tau,print,white,box,curve,V,mobile}=k
  const edges=[
    [[-1.7,1.848],[-1.33,1.854],[-.787,1.711],[-.645,1.338],[-.765,1.106],[-1.236,.81],[-1.944,.873],[-2,.996],[-1.863,1.632]],
    [[-.672,1.802],[-.16,1.75],[.223,1.668],[.342,1.225],[.113,1.045],[-.43,.938],[-.61,1.184]],
    [[.281,1.54],[.456,1.753],[.84,1.613],[.901,1.211],[.681,1.012],[.437,1.106]]
  ]
  for(const line of edges){
    const ring=curve(line.map(([x,y])=>V(x,y,0)),true,4)
    const c=ring.reduce((s,v)=>s.add(v),V(0,0,0)).multiplyScalar(1/ring.length)
    const mid=B.pt(at(c.x,c.y,.014),0xb7d7e5,3)
    const loops=[[.823,.015,0xc8dfe8],[.925,.011,0xd7e4ea],[1,.004,0xe3edf1]].map(([t,z,h])=>
      ring.map(v=>B.pt(at(c.x+t*(v.x-c.x),c.y+t*(v.y-c.y),z),h,3)))
    for(let j=0;j<ring.length;j++){
      const m=(j+1)%ring.length
      B.index.push(mid,loops[0][j],loops[0][m])
      for(let l=1;l<3;l++)B.face(loops[l-1][j],loops[l][j],loops[l][m],loops[l-1][m])
    }
  }
  const count=mobile?20:32
  for(const [i,[x,y,r]] of windows.entries()){
    const [u,v,w,h]=printRects['細胞'+(i+1)]
    const a=A.pt(at(x,y,.023),white,(u+w/2)/2048,(v+h/2)/2048)
    const g=G.pt(at(x,y,.034),0x7da1c1,0,.062)
    let prev
    for(let j=0;j<=count;j++){
      const t=tau*j/count,c=Math.cos(t),s=Math.sin(t)
      const e=(off,z)=>at(x+(r+off)*c,y+(r+off)*s,z)
      const b=A.pt(e(0,.023),white,(u+w*(.5+c*.482))/2048,(v+h*(.5-s*.482))/2048)
      const q=G.pt(e(-.0003,.025),0x8497ae,0,.134+.077*s)
      const ring=[[.021,.016,0x9faaa8],[.016,.022,0xd0d6dc],[.01,.027,0xf4f7fa],[.001,.028,white],[-.0003,.022,0x4b5968]].map(([d,z,col])=>B.pt(e(d,z),col,2))
      if(prev){
        A.index.push(a,prev.b,b)
        G.index.push(g,prev.q,q)
        for(let l=1;l<5;l++)B.face(prev.ring[l-1],ring[l-1],ring[l],prev.ring[l])
      }
      prev={b,q,ring}
    }
  }
  for(const [label,x,y,w]of [['外胚葉',-1.106,1.662,.264],['中胚葉',-.627,1.704,.201],['内胚葉',.559,1.687,.259]])
    print(label,at,x,y,.022,w,.195)
  // 12秒時点の人物映像は再生せず、同じ縦画面に4.004秒で写る青い像を採る。
  box(at,1.358,1.318,.019,.584,1.059,.051,0x1e2026)
  print('医療',at,1.358,1.318,.046,.57,1.042)
  G.sheet(at(1.073,0,.048),at(1.643,0,.048),.797,1.839,0x394252,0,.101)
  box(at,1.359,.714,.013,.193,.073,.023,white)
  for(let j=0;j<5;j++)box(at,1.359,.694+j*.009,.026,.139,.003,.004,0x949694)
}

// 送出器と操作盤の前傾、窓上の間接灯。実機の金属ヘアラインを横長に見せる。
export function bandReader(k,at,x){
  const {B,G,box,print,white}=k
  const face=(u,y,z=0)=>at(x+u,y,.213-(y-1.16)*.477+z)
  const e=(u,y,z)=>at(x+u,y,z)
  const gradient=(a,b,c,d,base,top)=>{
    B.face(B.pt(a,base,3),B.pt(b,base,3),B.pt(c,top,3),B.pt(d,top,3))
  }
  for(const sign of [-1,1]){
    const u=.466*sign
    B.quad(e(u,.93,.004),face(u,.93),face(u,1.498),e(u,1.498,.004),0xc7c5c2,6)
    B.quad(e(u,1.499,.005),e(u,1.499,.18),e(u,1.895,.18),e(u,1.895,.005),0xd8d7d2,6)
  }
  gradient(e(-.466,1.489,.009),e(.466,1.489,.009),e(.466,1.695,.009),e(-.466,1.695,.009),0xaba59e,0xc5c6c2)
  gradient(e(-.466,1.695,.009),e(.466,1.695,.009),e(.466,1.895,.009),e(-.466,1.895,.009),0xc5c6c2,0xe6faff)
  B.quad(e(-.466,1.498,.009),e(.466,1.498,.009),face(.466,1.498),face(-.466,1.498),0xb1aca5,6)
  B.quad(face(-.466,.925),face(.466,.925),face(.466,1.498),face(-.466,1.498),0xdfdfdd,6)
  const plate=(u,y,w,h,col)=>B.quad(face(u-w/2,y-h/2,.002),face(u+w/2,y-h/2,.002),face(u+w/2,y+h/2,.002),face(u-w/2,y+h/2,.002),col,2)
  plate(-.164,1.201,.211,.359,0x818c99)
  print('発行中',face,-.164,1.201,.005,.196,.346)
  G.quad(face(-.262,1.028,.007),face(-.066,1.028,.007),face(-.066,1.374,.007),face(-.262,1.374,.007),0x9bd3fa,0,.155)
  plate(.191,1.255,.065,.091,0x33302d)
  print('読取',face,.191,1.331,.005,.211,.04)
  plate(.191,1.097,.086,.096,0x0c1014)
  box(at,x+.191,1.029,.331,.122,.026,.129,white)
  B.quad(face(.169,1.123,.008),face(.213,1.123,.008),e(.21,1.049,.372),e(.17,1.049,.372),0x538ac3)
}

// 下から見ても内外周と乳白の拡散板が別々に読める円形の灯具。
export function halo(k,c){
  const {V,B,tau,mobile}=k
  const n=mobile?36:64
  const section=[[.927,3.447,0xd0d2d2,2],[.925,3.352,0xf9faf5,3],[.942,3.335,0xdedfd7,2],[.953,3.334,0xedfffc,3],[1.049,3.334,0xedfffc,3],[1.065,3.347,0xd6d3c8,2],[1.069,3.439,0xfffffa,3],[1.058,3.452,0xcdd0cf,2],[.927,3.447,0xd0d2d2,2]]
  const q=(i,[r,y])=>V(c.x+r*Math.cos(tau*i/n),y,c.z+r*Math.sin(tau*i/n))
  for(let i=0;i<n;i++)for(let j=1;j<section.length;j++){
    const a=section[j-1],b=section[j]
    B.quad(q(i,a),q(i+1,a),q(i+1,b),q(i,b),b[2],b[3])
  }
}

// 全周24.024秒、紀行18・19、細胞7。立ち上がりの左右から見えるくびれと蓋の反り。
export function washer(k,unit){
  const {B,G,V,tau,curve,rod,white,lit,metal,box,drum,hoop,print,mobile,disk}=k
  const ink=0x252329,pale=0xeceff4,small=mobile?12:20
  // 先端・足もと・腰・背もたれの断面。浴槽の内張りは水平面で閉じない。
  const sections=[
    [-1.055,.251,.642,.932,.908],[-1.024,.327,.64,.949,.889],
    [-.966,.376,.627,.94,.851],[-.798,.396,.619,.91,.76],
    [-.615,.403,.616,.901,.728],[-.34,.411,.611,.905,.72],
    [-.058,.414,.61,.922,.728],[.161,.426,.61,.968,.772],
    [.327,.436,.611,1.082,.888],[.445,.447,.618,1.229,1.029],
    [.563,.462,.633,1.322,1.213],[.695,.476,.656,1.362,1.321],
    [.852,.473,.679,1.358,1.373],[.983,.431,.732,1.341,1.336],
    [1.083,.364,.81,1.298,1.294],[1.116,.252,.971,1.206,1.161]
  ]
  const q=([x,w,lo,hi,bed],j,s)=>{
    const y=t=>lo+(hi-lo)*t
    const [z,h]=[[0,lo],[.817,lo],[.941,lo+.024],[.988,y(.18)],[1,y(.554)],[.997,y(.763)],
      [.983,y(.849)],[.96,hi-.016],[.928,hi],[.848,hi+.006],[.812,hi-.014],[.78,hi-.027],
      [.68,bed+.019],[.536,bed],[0,bed-.006]][j]
    return unit(x,h,s*z*w)
  }
  const colors=[0xcbc8c4,0xdbd9dc,0xe6e3e3,0xe5e7ee,0xebeef3,0xf5f6fa,0xfffdff,0xf4f6fc,ink,0x302b31,0xfdfcfa,0xd2d1d3,0xe1e1e3,0xf8f9fc]
  for(const s of [-1,1]){
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],b=sections[i]
      for(let j=1;j<=colors.length;j++)
        B.quad(q(a,j-1,s),q(b,j-1,s),q(b,j,s),q(a,j,s),colors[j-1],j<11?metal:0)
    }
    for(const end of [sections[0],sections.at(-1)]){
      const c=unit(end[0],(end[2]+end[3])/2,end[1]*s*.326)
      for(let j=0;j<colors.length;j++)
        B.index.push(B.pt(c,white,2),B.pt(q(end,j,s),white,2),B.pt(q(end,j+1,s),white,2))
      B.index.push(B.pt(c,white,2),B.pt(q(end,14,s),white,2),B.pt(q(end,0,s),white,2))
    }
    const cheek=(a,t)=>unit(.807+Math.cos(a)*.31*t,1.033+Math.sin(a)*.304*t,s*(.476+.047*(1-t*t)))
    for(let j=0;j<small;j++){
      const a=tau*j/small,b=tau*(j+1)/small
      for(const [r,t,c] of [[1,.942,0xd7d9da],[.942,.838,pale],[.838,.614,white]]){
        B.quad(cheek(a,r),cheek(b,r),cheek(b,t),cheek(a,t),c,metal)
      }
      B.index.push(B.pt(cheek(0,0),0xfffeff,metal),B.pt(cheek(a,.614),0xf9fbff,metal),B.pt(cheek(b,.614),0xf9fbff,metal))
    }
    for(let j=0;j<12;j++){
      const f=cheek(j*tau/12,.386)
      rod(f,f.clone().addScaledVector(unit.n,s*.012),.0064,0xb5c6cd,metal,5)
    }
    // 扶手の返しと前後のビス。
    const rail=curve([[-.568,.912],[-.565,1.039],[-.514,1.068],[-.338,1.082],[-.301,1.034],[-.294,.886]].map(([x,y])=>unit(x,y,s*.211)),false,3)
    for(let i=1;i<rail.length;i++)rod(rail[i-1],rail[i],.011,0xa6acad,metal,7)
    for(const p of [rail[0],rail.at(-1)])drum(p,p.y-.012,.017,.023,0xa4a8ab,metal,8)
    rod(unit(-.718,.604,s*.283),unit(.849,.625,s*.283),.009,0x8891e6,lit,6)
  }
  // フードは中央がふくらみ、内周の太い黒帯から外周の白い縁へ回り込む。
  const path=curve([[.971,1.267],[1.107,1.458],[1.042,1.77],[.857,2.003],[.593,2.132],
    [.312,2.241],[-.061,2.553],[-.319,2.66],[-.559,2.578],[-.724,2.377]].map(([x,y])=>V(x,y,0)),false,mobile?3:5)
  const lid=(j,s,d=0)=>{
    const p=path[j],a=path[Math.max(0,j-1)],b=path[Math.min(j+1,path.length-1)]
    const axis=V(b.y-a.y,a.x-b.x,0).normalize()
    const h=d+.114*(1-s*s),width=.393+.021*Math.sin(j*Math.PI/(path.length-1))
    return unit(p.x+h*axis.x,p.y+h*axis.y,width*s)
  }
  for(let j=1;j<path.length;j++){
    for(const s of [-1,1]){
      const trim=[[.824,-.038,0xdedce1],[.938,-.044,0xf5f6f8],[.995,-.034,white],[1.013,-.002,white],
        [1.01,.027,ink],[.972,.036,ink],[.854,.047,0x211d22],[.819,.028,0x39323b]]
      for(let i=1;i<trim.length;i++){
        const [u,h]=trim[i-1],[v,t,c]=trim[i]
        B.quad(lid(j-1,u*s,h),lid(j,u*s,h),lid(j,v*s,t),lid(j-1,v*s,t),c,metal)
      }
    }
    for(let i=0;i<8;i++){
      const u=(i-4)*.211,v=(i-3)*.211
      const panel=[lid(j-1,u),lid(j,u),lid(j,v),lid(j-1,v)]
      if(j<path.length*.26)B.quad(...panel,0x30272c,metal)
      else if(j>path.length*.745)B.quad(...panel,0xf1efed,metal)
      else G.quad(...panel,0xbac0cb,0,.177)
    }
    if([.261,.571,.743].some(t=>Math.round(t*path.length)===j)){
      for(let i=-4;i<4;i++)rod(lid(j,i*.211),lid(j,(i+1)*.211),.008,0x8a8988,metal,5)
    }
  }
  for(let i=-4;i<4;i++)rod(lid(path.length-1,i*.212),lid(path.length-1,(i+1)*.212),.027,ink,metal,7)
  const end=k.basis(unit(-1.058,0).x,unit(-1.058,0).z,-unit.r.x,-unit.r.z)
  box(end,0,.775,0,.519,.229,.019,ink)
  print('サイエンス',end,0,.777,.012,.377,.098)
  box(unit,.758,1.457,0,.318,.178,.364,0x393438,2)
  // 白い円柱上の透明な水槽。前縁の立入防止柵より内側に収める。
  for(const x of [-1.538,1.52]){
    const p=unit(x,0,.356)
    drum(p,.017,1.012,.28,white)
    drum(p,1.029,.037,.162,0xb1b4a7,2)
    drum(p,1.066,.014,.148,0xdefbf3,lit,24)
    G.rod(k.up(p,1.08),k.up(p,1.399),.141,0xcee5e6,0,small)
    const side=(j,y)=>unit(x+.133*Math.cos(tau*j/small),y,.356+.133*Math.sin(tau*j/small))
    for(let j=1;j<=small;j++){
      G.quad(side(j-1,1.081),side(j,1.081),side(j,1.328),side(j-1,1.328),0x84c4ce,0,.26)
    }
    for(const y of [1.08,1.328,1.399])hoop(p,y,.138,.004,0xc3e4df,2,small)
    disk(p,.27)
  }
  // 画面左背後の黒い三脚。紀行18と協会24秒の位置から概算。
  const stand=unit(-1.327,0,-.803)
  for(let i=0;i<3;i++){
    const a=i*tau/3
    rod(unit(-1.327+.258*Math.cos(a),.041,-.803+.258*Math.sin(a)),k.up(stand,.674),.019,ink,0,5)
  }
  rod(k.up(stand,.549),k.up(stand,1.173),.019,ink,0,6)
  box(unit,-1.327,1.386,-.803,.266,.469,.215,0x312e31)
  for(const [y,r] of [[1.328,.102],[1.506,.057]])rod(unit(-1.327,y,-.696),unit(-1.327,y,-.688),r,0x222126,0,16)
  disk(stand,.28)
}

// 5月16日来場の窓口写真、満腹1、4K 3083.013・3104.001秒。
// 色帯は壁紙に焼き付けず、各店の天板・柱・吊り下げメニューの手前と奥を区別。
export function counters(k,at,w,index){
  const {B,G,tau,rod,drum,box,lit,white,metal,wood,print,mobile}=k
  const black=0x292625,width=Math.min(w*.851,3.014)
  const stripe=(x1,y1,x2,y2,z,t,col,mode)=>{
    const l=Math.hypot(x2-x1,y2-y1),a=t*(y2-y1)/l,b=t*(x1-x2)/l
    B.quad(at(x1-a,y1-b,z),at(x2-a,y2-b,z),at(x2+a,y2+b,z),at(x1+a,y1+b,z),col,mode)
  }
  if(index===1){
    // ソフトクリーム売り場。左アーチ・受渡しの大アーチ・右の青い案内。
    for(const [x,r,h]of [[-.273*w,.486,1.23],[.149*w,.761,1.302]]){
      const q=(j,t,z)=>at(x+t*Math.cos(Math.PI*j/24),h+t*Math.sin(Math.PI*j/24),z)
      for(let i=0;i<24;i++){
        const t=Math.PI*i/24,u=Math.PI*(i+1)/24
        const a=q(i,r,-.143),b=q(i+1,r,-.143)
        B.quad(a,b,at(x+r*Math.cos(u),2.367,-.143),at(x+r*Math.cos(t),2.367,-.143),0xf4ead7)
        B.quad(a,b,q(i+1,r,-.237),q(i,r,-.237),0xffeed2,lit)
        B.quad(q(i,r,-.139),q(i+1,r,-.139),q(i+1,r+.019,-.139),q(i,r+.019,-.139),0xfff0de,lit)
      }
      for(const s of [-1,1])box(at,x+s*r,1.097,-.189,.027,.471,.116,0xffedd2,lit)
    }
    // 金色の菱形を編んだ奥の面。
    box(at,-.273*w,1.398,-.312,.889,.856,.045,0xc59851)
    for(const s of [-1,1])for(let j=-6;j<=6;j++){
      const left=Math.max(-.432,-.411-j*.122),right=Math.min(.432,.411-j*.122)
      stripe(-.273*w+left,1.398+s*(left+j*.122),-.273*w+right,1.398+s*(right+j*.122),-.281,.008,0xf5d794,2)
    }
    const x=.386*w
    box(at,x,.995,.462,.228,.423,.028,0x17436b)
    print('入口の青札',at,x,.995,.478,.222,.416)
    for(const x of [-width/6,width/6])box(at,x,2.104,.18,.015,.526,.012,black)
    for(let j=0;j<3;j++){
      const u=.029+j*.181
      drum(at(u,0,.258),1.018,.139,.061,0xe4bb79,0,8,.037)
      for(let a=0;a<4;a++)drum(at(u,0,.258),1.155+a*.029,.033,.065-a*.011,white,0,10,.061-a*.011)
    }
    return
  }
  if(index===2){
    const mint=0x48ffa7,side=w*.5-.155
    for(const s of [-1,1]){
      const x=side*s
      box(at,x,1.448,.404,.169,2.861,.138,0x1a2421)
      rod(at(x-s*.129,2.211,.222),at(x-s*.129,2.211,.315),.084,0xe8dec7,2,16)
      rod(at(x-s*.129,2.211,.316),at(x-s*.129,2.211,.32),.064,0xfff9db,lit,12)
      stripe(x-s*.074,1.539,s*width*.423,2.106,.265,.04,0x20443d)
      stripe(x-s*.074,1.539,s*width*.423,2.106,.275,.019,mint,lit)
    }
    box(at,0,2.112,.266,.846*width,.061,.066,0x2e5845)
    box(at,0,2.112,.304,.846*width,.036,.011,mint,lit)
    box(at,0,2.689,.431,w-.011,.528,.049,0x111e1c)
    box(at,0,2.961,.428,w-.085,.014,.069,0x55f0ac,lit)
    for(let j=0;j<51;j++){
      const x=(j-25)*(w-.383)/51
      box(at,x,2.259,.094,.026,.291,.025,j%2?0x85877e:0xa49787,2)
    }
    for(const s of [-1,1]){
      box(at,s*width*.198,.463,.381,.746,.431,.041,0x556061,2)
      print('献立3',at,s*width*.198,.463,.403,.699,.38,0,s===1?.695:0,s===1?1:.326)
    }
    for(const t of [0,.481,.962]){
      const x=t-.785
      box(at,x,1.244,-.064,.161,.437,.199,0x242c2b)
      rod(at(x,1.485,-.047),at(x,1.485,.173),.028,0x786e62,metal,7)
      drum(at(x,0,.173),1.375,.11,.026,0xa59b8b,2,9)
    }
    return
  }
  if(index!==3)return
  // PACKN-TO の吊り下げ3画面、その下に幅の狭い紙の札。緑の窓口とは別の木枠。
  for(const s of [-1,1]){
    const x=s*(w*.5-.113)
    box(at,x,1.493,.42,.218,2.912,.071,0xa08266,wood)
    box(at,x-.063*s,1.439,.467,.028,2.836,.029,0xb19075,wood)
    box(at,x*.926,1.557,-.324,.027,1.416,.019,0xffecc5,lit)
  }
  for(let j=0;j<22;j++)box(at,(j-10.5)*w/22,2.686,.399,w/22-.004,.552,.106,j%3?0x8c7358:0xb59372,wood)
  for(const x of [-width/6,width/6])box(at,x,2.102,.18,.013,.531,.021,black)
  box(at,0,1.697,.139,width*.946,.295,.026,0xb9a386)
  print('紙の献立',at,0,1.697,.155,width*.941,.29)
  for(const x of [-.33,.33]){
    rod(at(x*width,1.842,.15),at(x*width,1.916,.15),.007,0x4c4a43,2,4)
    box(at,x*width,.721,.389,.416,.262,.023,0x3c2d23)
  }
  // 透明の陳列ケース、個包装の三角のおにぎり、紙帯と濃い海苔。
  const n=mobile?5:7
  for(let i=0;i<n;i++){
    const u=-w*.32+(i+.5)*w*.447/n
    const a=at(u-.084,1.024,.304),b=at(u+.084,1.024,.304),c=at(u,1.185,.282)
    const back=at(u,1.058,.176)
    B.index.push(B.pt(a,white),B.pt(b,white),B.pt(c,white))
    for(const [p,q]of [[a,b],[b,c],[c,a]])B.index.push(B.pt(p,0xf1e9d8),B.pt(q,0xf1e9d8),B.pt(back,0xefeadf))
    box(at,u,1.064,.307,.066,.082,.009,i%3?0x292f25:0x78683e)
    box(at,u,1.027,.371,.138,.031,.016,0xffedcf)
  }
  for(const y of [1.043,1.237])box(at,-.1*w,y,.231,w*.494,.017,.303,0xc6bbb0,metal)
  G.sheet(at(-.347*w,0,.37),at(.147*w,0,.37),1.043,1.249,0xe0efee,0,.139)
}
