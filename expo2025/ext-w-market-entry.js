// ウォータープラザマーケットプレイス西（S74）のトイレ入口の外まわり。871番の実写からカメラを解いて測った（残差は1600画素幅で平均5画素）。
// 座標は [u,o]（m）。u は water-market.js の平面の値で、小さいほど外から見て右。o は外壁の面からの奥行きで、外側が負。
// 外壁の面は 3Dの棟の実測値（平面の u 軸から約6.7度傾く）。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {letterSheet,toiletGuide} from './ext-common-l-print.js'
// 図記号の輪郭。871の高精細画像の画素。板は 525×555 画素で 1.16×1.10m。
export const man=[[402,1290],[410,1262],[430,1246],[537,1246],[557,1262],[565,1290],[565,1403],[538,1403],[538,1312],[534,1312],[534,1405],[537,1580],[497,1580],[485,1405],[473,1580],[434,1580],[433,1405],[433,1312],[429,1312],[429,1403],[402,1403]]
export const woman=[[606,1268],[622,1250],[645,1243],[707,1243],[730,1250],[744,1268],[763,1380],[737,1386],[718,1318],[712,1342],[746,1442],[705,1442],[697,1580],[660,1580],[652,1442],[608,1442],[641,1342],[634,1318],[617,1386],[590,1380]]
export const heads=[[483,1204],[676,1201]]
const cream=0xeef0f2,plate=0x2a282b,box1=0x201f23,steel=0xa4a8ad
export function marketEntry(scene,light,kit,ground,{pos:flatPos,border}){
  const face=0,lean=-.1173,nk=Math.hypot(1,lean),pos=(u,o)=>flatPos(u-lean*o/nk,.607+lean*(u-13)+o/nk)
  const back0=(u,o)=>flatPos(u,border(u)+o)
  const {strip,pipe,surface,collide}=kit
  const at=(u,y,v)=>{const [x,z]=pos(u,v);return [x,y,z]}
  // 多角形を三角形へ。向きは法線が up になる側へそろえる。
  function fill(list,place,out,color){
    const tri=T.ShapeUtils.triangulateShape(list.map(p=>new T.Vector2(...p)),[]),v=list.map(place)
    for(const t of tri){
      const [a,b,c]=t.map(i=>v[i]),e=b.map((q,i)=>q-a[i]),f=c.map((q,i)=>q-a[i])
      const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]
      surface([a,b,c],n[0]*out[0]+n[1]*out[1]+n[2]*out[2]>0?[0,1,2]:[0,2,1],color)
    }
  }
  const round=([x,y],r,n=24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*Math.PI*2/n),y+r*Math.sin(i*Math.PI*2/n)])
  const outward=(()=>{const a=pos(0,0),b=pos(0,-1);return [b[0]-a[0],0,b[1]-a[1]]})()
  const figures=(place,out)=>{for(const f of [man,woman])fill(f,place,out,cream);for(const h of heads)fill(round(h,30),place,out,cream)}
  const block=(u0,u1,y0,y1,v0,v1,color,kind)=>strip(pos((u0+u1)/2,v0),pos((u0+u1)/2,v1),y0,y1,Math.abs(u1-u0),color,kind)
  // 壁の図記号の板。
  block(10.74,11.96,1.15,2.29,face-.035,face-.002,plate)
  // 角で続く「← TOILETS」の板と、その奥の案内板。872番の実写で確かめた。前室の横の壁に付く。
  strip(pos(11.942,-.035),pos(11.942,.34),1.15,2.29,.036,plate);strip(pos(11.947,.76),pos(11.947,1.37),.745,2.176,.03,0x2a2c31)
  const wall=([x,y])=>at(11.87-(x-320)/525*1.13,2.29-(y-1097)/555*1.14,face-.0375)
  figures(wall,outward)
  // 床の同じ図記号。頭が入口の側。
  const lift=.004,plan=[[14.21,-2.45],[12.90,-2.45],[12.90,-.94],[14.21,-.94]]
  const bevel=[];for(let i=0;i<4;i++){const p=plan[i],a=plan[(i+3)%4],b=plan[(i+1)%4],to=(q,d)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])*d/l,p[1]+(q[1]-p[1])*d/l]};bevel.push(to(a,.11),to(a,.035).map((v,k)=>v+(to(b,.035)[k]-p[k])),to(b,.11))}
  const flat=y=>([u,v])=>{const [x,z]=pos(u,v);return [x,ground(x,z)+y,z]}
  // 床の札は、壁ではなく棟の平面の軸に平行（男女の頭と足の4点で確かめた）。
  const floor=y=>([u,v])=>{const [x,z]=flatPos(u,v);return [x,ground(x,z)+y,z]}
  fill(bevel,floor(lift),[0,1,0],0x6d6a70)
  figures(([x,y])=>floor(lift+.0015)([13.61-(x-579.5)*.00297,-1.24-(y-1201)*.0027]),[0,1,0])
  // 点字ブロック（点状）。入口の前の横棒、奥へ、右へ折れて端の1枚。目地と突起は30cm角。
  const slope=0,tile=(u,v)=>{
    const q=[[0,0],[.3,0],[.3,.3],[0,.3]].map(([a,b])=>[u+a-b*slope,v+b+a*slope])
    const w=q.map(p=>p.map((c,k)=>c+(q.reduce((s,r)=>s+r[k],0)/4-c)*.012))
    fill(w,flat(.006),[0,1,0],0xb29372)
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){const a=.03+i*.06,b=.03+j*.06,p=flat(.006)([u+a-b*slope,v+b+a*slope]);pipe(p,[p[0],p[1]+.005,p[2]],.0105,0xb99a78,'普通',6)}
  }
  const line=(a,b)=>tile(12.77+a,-.72+b)
  for(const a of [-.3,0,.3])line(a,-.3)
  for(let k=0;k<7;k++)line(0,k*.3)
  line(-.3,1.8);line(-.6,1.8);line(-.6,1.5)
  // 消火栓とホース格納箱。脚、天板の出、換気の切り込み、取手。
  const doors=[]
  const cabinet=(u0,u1,h,vents)=>{
    const v0=face-.31,v1=face-.03
    block(u0,u1,.07,h-.03,v0,v1,box1);block(u0-.02,u1+.02,h-.03,h,v0-.02,v1,0x27262a)
    for(const u of [u0+.04,u1-.04])block(u-.03,u+.03,.0,.08,v0+.01,v1,0x19181b)
    doors.push([u0+.028,u1-.028,.105,h-.07,v0-.007])
    for(const c of vents)for(let k=0;k<4;k++)block(c-.055,c+.055,.30+k*.022,.309+k*.022,v0-.008,v0-.005,0x55565b)
    collide(pos((u0+u1)/2,v0),pos((u0+u1)/2,v1),u1-u0);return v0
  }
  const a=cabinet(9.73,10.665,1.67,[10.415,10.04]),b=cabinet(8.59,9.21,1.07,[9.037,8.774])
  block(10.612,10.642,.63,.765,a-.018,a-.006,0xb4b7bb);block(9.125,9.152,.505,.63,b-.018,b-.006,0xb4b7bb)
  for(const y of [1.445,1.23])block(10.61,10.66,y,y+.035,a-.012,a-.004,0xc4c7ca)
  pipe(at(10.232,1.471,a-.006),at(10.232,1.471,a-.03),.034,0xc22026,'赤い灯り',14)
  block(9.745,9.89,1.672,1.705,a+.02,a+.06,0xa8282c)
  // 消火栓から地面へ下りる銀色の管。角は丸く曲げ、継ぎ目に黒い細い帯が付く。
  const v=face-.22,corner=[[9.73,.888],[9.487,.892],[9.472,.55],[9.42,.42],[9.42,.22]],run=[corner[0]]
  for(let i=1;i<corner.length-1;i++){
    const [a,b,c]=corner.slice(i-1,i+2),cut=(q,d)=>{const l=Math.hypot(q[0]-b[0],q[1]-b[1]);return [b[0]+(q[0]-b[0])*d/l,b[1]+(q[1]-b[1])*d/l]}
    const m=cut(a,.06),n=cut(c,.06);for(let k=0;k<=5;k++){const t=k/5,f=1-t;run.push([0,1].map(d=>m[d]*f*f+2*b[d]*f*t+n[d]*t*t))}
  }
  run.push(corner.at(-1))
  for(let i=1;i<run.length;i++)pipe(at(run[i-1][0],run[i-1][1],v),at(run[i][0],run[i][1],v),.042,steel,'鋼板',16)
  for(const [a,b,c,d]of [[9.73,.888,9.685,.889],[9.585,.89,9.576,.89],[9.484,.80,9.483,.791],[9.474,.60,9.473,.591],[9.42,.36,9.42,.351]])pipe(at(a,b,v),at(c,d,v),.0445,0x1c1b1f,'普通',16)
  pipe(at(9.42,.0,v),at(9.42,.23,v),.05,0x1c1b1f,'普通',16)
  // 前室の天井の灯りと、戸の左の札（字は読めないので地だけ）。
  for(const u of [14.45,12.55])pipe(at(u,2.575,.67),at(u,2.56,.67),.05,0xfff2d8,'天井の灯り',16)
  strip(back0(15.685,-.072),back0(15.839,-.072),1.99,2.23,.012,0xb9b6b0);strip(back0(15.707,-.079),back0(15.817,-.079),2.02,2.20,.004,0x6a6864)
  // 右へ離れた壁の白い札（872番）。字は読めないので地だけ。幅は推定。
  block(1.25,1.53,1.44,1.73,face-.012,face,0xd9dcdf)
  // 足元の淡い基礎、箱の下の薄い土間、入口の上の見切り。
  for(const [a,b]of [[8.16,11.90],[15.88,16.58]])block(a,b,0,.14,face-.03,face+.02,0xaaadb1)
  block(9.60,10.77,0,.022,face-.36,face-.03,0xc9cccf)
  block(11.65,16.17,2.70,2.735,face-.045,face+.01,0x2b2a2f)
  // 前室の奥の壁。幅の広い山と細い溝の縦の板を、下地の手前に張る。
  const back=(a,b,y0,y1)=>{
    strip(back0(a,-.052),back0(b,-.052),y0,y1,.008,0x1b1a1e)
    const n=Math.max(1,Math.round((b-a)/.14)),d=(b-a)/n
    for(let i=0;i<n;i++){const p=a+i*d+.011,q=a+(i+1)*d-.011;strip(back0(p,-.060),back0(q,-.060),y0,y1,.012,0x35343a)}
  }
  back(12.13,14.75,.07,2.575);back(15.62,16.02,.07,2.575);back(14.75,15.62,2.235,2.575)
  for(const [a,b]of [[12.13,14.75],[15.62,16.02]])strip(back0(a,-.058),back0(b,-.058),0,.07,.022,0x8f9195)
  // 前室の右の横の壁。棟の外壁との継ぎ目から室内の白い壁が細く見えていたので、同じ縦の板で覆う。
  strip(pos(11.925,.03),pos(11.925,1.80),.07,2.585,.012,0x1b1a1e)
  for(let i=0;i<12;i++)strip(pos(11.933,.04+i*.147),pos(11.933,.165+i*.147),.07,2.585,.014,0x35343a)
  strip(pos(11.93,.0),pos(11.93,1.80),0,.07,.024,0x8f9195)
  // 引き戸。窓が右端まで続いて見えるので、戸は開口より広く、右（u の小さい側）の壁の裏へ入る。
  const base=back0(14.665,0),leaf=workbench(scene,light,'店舗棟西の引き戸',...base,16,ground)
  const span=(a,b,lo,hi,out,w,color)=>leaf.strip(back0(a,out),back0(b,out),lo,hi,w,color)
  const x0=14.58,x1=15.61,white=0xdfe3e8
  span(x1-.16,x1,.02,2.232,.078,.036,white);span(x0,x0+.07,.02,2.232,.078,.036,white)
  span(x0+.07,x1-.16,.02,.46,.078,.036,white);span(x0+.07,x1-.16,2.03,2.232,.078,.036,white)
  span(x0+.07,x1-.16,.46,2.03,.080,.014,0x8f7d68)
  const grip=x1-.04,g=y=>{const [x,z]=back0(grip,.028);return [x,y,z]},h=y=>{const [x,z]=back0(grip,.06);return [x,y,z]}
  leaf.pipe(g(.912),g(1.342),.011,0x2a2a2e,'普通',10);for(const y of [.93,1.32])leaf.pipe(g(y),h(y),.008,0x2a2a2e,'普通',8)
  leaf.pipe(g(.731).map((q,i)=>i===1?q:q+(h(0)[i]-q)*.8),h(.731),.017,0x2a2a2e,'普通',12)
  const door=leaf.end().group,A=back0(0,0),B=back0(-1,0);let open=0
  const slide=()=>door.position.set(base[0]-door.parent.position.x+(B[0]-A[0])*open,0,base[1]-door.parent.position.z+(B[1]-A[1])*open)
  const mid=back0(15.2,0)
  // 天井の灯りと消火栓の赤い灯り（871番の夕方で点いている）。夜は奥の壁、戸、点字ブロックも照らす。
  const lamps=[14.45,12.55].map(u=>pos(u,.67)),last='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  const glow=(m,code)=>{
    if(!m.material.fragmentShader.includes(last))throw Error('灯りの式が見つかりません')
    m.material.fragmentShader=m.material.fragmentShader.replace(last,code+last)
  }
  const shine='{float on=duration();vec3 sum=vec3(0.);vec3 to;'+lamps.map(([x,z])=>`to=vec3(${x.toFixed(3)},2.5,${z.toFixed(3)})-P;sum+=max(dot(n,normalize(to)),0.)/(.6+dot(to,to));`).join('')+'if(P.y<2.55)result+=base*sum*on*vec3(2.6,2.1,1.5)*(1.-smoothstep(2.2,4.2,distance(P.xz,vec2('+[0,1].map(k=>((lamps[0][k]+lamps[1][k])/2).toFixed(3)).join(',')+'))));}\n'
  return result=>{
    for(const m of result.group.children){
      if(m.name==='天井の灯り')glow(m,'result+=(.35+duration()*2.4)*vec3(1.,.86,.64);\n')
      if(m.name==='赤い灯り')glow(m,'result+=(.16+duration()*.9)*vec3(1.,.03,.03);\n')
      if(m.name==='普通')glow(m,shine)
    }
    for(const m of door.children)glow(m,shine)
    door.removeFromParent();result.group.add(door);slide()
    const letters=boxLetters(light,pos,doors);letters.position.copy(result.group.position).negate();result.group.add(letters)
    const before=result.update
    result.update=(p,...rest)=>{
      before(p,...rest)
      const want=Math.hypot(p.x-mid[0],p.z-mid[1])<2.1?1.02:0
      if(Math.abs(want-open)>.002){open+=(want-open)*.09;slide()}
    }
  }
}
// 字の面。写真で読めた「消火栓」「ホース格納箱」「← TOILETS」と、担当Lの版「トイレ／Toilets」だけを描く。
// 案内板の間取り図、凡例、設備の一覧は、この棟では読めないので描かない（未確認）。
const scale=640,W=1560,H=960
const letterDraw=p=>{
  const {box,line,text,at,round,c}=p,white='#f3f4f6',m=v=>v*scale
  box(0,0,W,H,'#29282d')
  for(const [i,q]of ['消','火','栓'].entries())text(q,m(.282+i*.099),m(.477),m(.062),m(.064),white,700)
  text('ホース格納箱',570+m(.102),m(.156),m(.334),m(.068),white,700)
  // 縦の板。左上が奥。幅.34m、高さ1.14m。
  const x=940+m(.172),y=m(.108)
  box(940,0,m(.34),m(1.14),'#2a282b');c.lineCap='butt'
  line(white,m(.013),`M${x+m(.074)} ${y}H${x-m(.066)}M${x-m(.018)} ${y-m(.055)}L${x-m(.072)} ${y}L${x-m(.018)} ${y+m(.055)}`)
  for(const [i,q]of [...'TOILETS'].entries()){const w=m([.078,.09,.019,.066,.068,.078,.08][i]);text(q,x-w/2,m(.214+i*.1275),w,m(.093),white,700)}
  const guide=()=>toiletGuide(p,'L77'),g=c.createLinearGradient(1165,0,1455,915)
  g.addColorStop(0,'#363a40');g.addColorStop(1,'#23272d');box(1165,0,390,918,g)
  at(1165,0,390,340,540,470.8,guide)
  round(1165+288*.7222,1026*.7222,154*.7222,112*.7222,6,'#fcfbf4')
}
function boxLetters(light,pos,doors){
  const P=[],C=[],U=[],J=[]
  const face=(a,b,lo,hi,[x,y,w,h])=>{
    const i=P.length/3
    for(const [q,z,s,t]of [[a,lo,0,1],[b,lo,1,1],[b,hi,1,0],[a,hi,0,0]]){P.push(q[0],z,q[1]);C.push(.8,.8,.8);U.push((x+s*w)/W,(y+t*h)/H)}
    J.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(const [k,[a,b,lo,hi,v]]of doors.entries())face(pos(b,v),pos(a,v),lo,hi,[[0,570][k],0,(b-a)*scale,(hi-lo)*scale])
  face(pos(11.9615,.34),pos(11.9615,0),1.15,2.29,[940,0,.34*scale,1.14*scale])
  face(pos(11.9635,1.37),pos(11.9635,.76),.745,2.176,[1165,0,390,918])
  const g=new T.BufferGeometry(),print=letterSheet({w:W,h:H,draw:letterDraw,flipY:false})
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(J);g.computeVertexNormals()
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='消火栓とホース格納箱の扉';print.attach(m)
  return m
}
