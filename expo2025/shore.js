import {buildVenueNormals} from './normal-fast.js'
import {lush} from './venue-grass.js'
// 岸の断面を既存の築山に縫い合わせる。独立した平面は重ねない。
import * as T from './lib/three.module.min.js'
import {forestLamps} from './ext-common-q-path-lamp-spots.js'

const id=(i,j)=>i+512*j
export function shores(raw,plan,landscape){
  const view=new DataView(raw)
  if(view.getUint32(0)!==0x53485232)throw Error('水際標本の形式が違います')
  const cells=new Map(),roots=[]
  const blocks=view.getUint32(4,true),count=view.getUint32(8,true)
  const trunk=[view.getFloat32(12,true),view.getFloat32(16,true)]
  let off=20
  for(let k=0;k<blocks;k++){
    const x=view.getUint16(off,true),z=view.getUint16(off+2,true)
    const n=view.getUint8(off+4),group=view.getUint8(off+5)
    if((n!==4&&n!==8)||cells.has(id(x,z))||x>=380||z>=330)throw Error('水際の重複または範囲外')
    cells.set(id(x,z),{n,group,start:off+6})
    off+=6+5*(n+1)**2
  }
  for(let k=0;k<count;k++,off+=9){
    const x=view.getInt16(off,true)*.01,z=view.getInt16(off+2,true)*.01
    roots.push([x,z,view.getUint8(off+4)*.01,view.getUint8(off+5)*.01,view.getUint8(off+6)*Math.PI/128,
      view.getUint8(off+7)*.005,view.getUint8(off+8)*.005])
  }
  const pools=new Set(),before=plan.pools.map(p=>p[1].slice())
  while(off+10<=raw.byteLength){
    const pool=view.getUint8(off),index=view.getUint8(off+1)
    plan.pools[pool][1][index]=[view.getFloat32(off+2,true),view.getFloat32(off+6,true)]
    pools.add(pool)
    off+=10
  }
  // 各水際と同じ高さで交わる辺のXを先に求め、全ての格子点で辺を走査し直さない。
  function crossings(poly,z,out){
    out.length=0
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length]
      if((a[1]>z)!==(b[1]>z))out.push(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))
    }
    out.sort((a,b)=>a-b)
  }
  const changed=new Map(),hit=[],old=[]
  for(const j of pools){
    // 同じポリゴンの内側だけを歩行禁止に追加。光量の上位ビットは維持。
    const poly=plan.pools[j][1]
    const v=poly.map(p=>p[1])
    for(let t=Math.floor(Math.min(...v)*10);t<=Math.ceil(Math.max(...v)*10);t++){
      const z=t*.1
      crossings(poly,z,hit)
      if(!hit.length)continue
      let cursor=0,ready=false
      for(let n=0;n<hit.length;n+=2)for(let s=Math.ceil(hit[n]*10);s<hit[n+1]*10;s++){
        const k=4*(s+660+1521*(1660+t))+3
        if(landscape[k]&7)continue
        if(!ready){crossings(before[j],z,old);ready=true}
        while(cursor<old.length&&old[cursor]<=s*.1)cursor++
        if((old.length-cursor)%2===0){
          landscape[k]|=j+1
          landscape[k-3]=0
          changed.set(s+t*4096,[s,t])
        }
      }
    }
  }
  // 東水盤の推定灯具は水盤面しか返っていない。水盤内に入った場合だけ台座と寄与分を外す。
  if(changed.has(432-921*4096)){
    const ix=plan.lights.findIndex(([x,z])=>x===43.173&&z===-92.121)
    if(ix!==-1){
      plan.lights.splice(ix,1)
      const lamps=plan.lights.map(([a,b,c,d])=>[Math.round((a+.32*c)*10),Math.round((b+.32*d)*10)])
      // 75格子以上離れると上位5ビットへの寄与は丸めで0。
      const close=lamps.filter(([x,z])=>x>352-75&&x<505+75&&z> -999-75&&z< -846+75)
      for(let j=-999;j<=-846;j++)for(let i=352;i<=505;i++){
        let d=Infinity
        for(const [x,z] of close)d=Math.min(d,(i-x)**2+(j-z)**2)
        const k=4*(i+660+(1660+j)*1521)+3
        landscape[k]=(landscape[k]&7)|8*Math.round(31/(1+d*.0109))
      }
    }
  }
  forestLamps(plan,landscape)
  if(off!==raw.byteLength)throw Error('水際標本の長さが違います')
  function sample(x,z,channel=0){
    const u=(x+66)*2.5,v=(z+166)*2.5
    const i=Math.floor(u),j=Math.floor(v),cell=cells.get(id(i,j))
    if(!cell||i<0||i>=380||j<0||j>=330)return 0
    const {n,start}=cell,w=(u-i)*n,t=(v-j)*n
    const a=Math.floor(w),b=Math.floor(t),s=w-a,r=t-b
    const p=start+5*(a+(n+1)*b),step=5*(n+1)
    function value(k){return channel?view.getUint8(k+channel)/255:view.getInt16(k,true)*.001}
    if(s+r<=1)return value(p)*(1-s-r)+value(p+5)*s+value(p+step)*r
    return value(p+5+step)*(s+r-1)+value(p+step)*(1-s)+value(p+5)*(1-r)
  }

  // 岸の細分化で追加する頂点と面を先に数える。元の格子も最終配列に直接書く。
  function grid(i,j,sx,sz,step){
    let extra=0,total=0
    for(let v=0;v<sz;v++)for(let u=0;u<sx;u++){
      const cell=cells.get(id(i+u,j+v))
      if(cell)extra+=(cell.n+1)**2
      total+=cell?cell.n**2:1
    }
    const vertices=(sx+1)*(sz+1)+extra
    const geo=extra?new T.BufferGeometry():new T.PlaneGeometry(sx*step,sz*step,sx,sz)
    geo.userData.fine=extra>0
    if(extra){
      geo.setAttribute('position',new T.BufferAttribute(new Float32Array(vertices*3),3))
      geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(vertices*2),2))
      const Index=vertices>65535?Uint32Array:Uint16Array
      geo.setIndex(new T.BufferAttribute(new Index(total*6),1))
    }
    geo.setAttribute('bankInk',new T.BufferAttribute(new Uint8Array(vertices*3),3,true))
    return geo
  }
  function detail(geo,i,j,sx,sz){
    if(!geo.userData.fine)return
    const fine=geo.attributes.position,pos=fine.array,uv=geo.attributes.uv.array
    const ink=geo.attributes.bankInk.array,indices=geo.index.array
    let cursor=(sx+1)*(sz+1),index=0
    function quad(k,row){
      indices[index++]=k;indices[index++]=k+row;indices[index++]=k+1
      indices[index++]=k+row;indices[index++]=k+row+1;indices[index++]=k+1
    }
    for(let v=0;v<sz;v++)for(let u=0;u<sx;u++){
      const cell=cells.get(id(i+u,j+v)),k=u+(sx+1)*v
      if(!cell){quad(k,sx+1);continue}
      const {n,start}=cell
      const A=fine.getY(k),B=fine.getY(k+1),C=fine.getY(k+sx+1),D=fine.getY(k+sx+2)
      for(let b=0;b<=n;b++)for(let a=0;a<=n;a++,cursor++){
        const s=a/n,t=b/n,p=start+5*(a+(n+1)*b)
        const x=(i+u+s)*.4,z=(j+v+t)*.4
        pos[3*cursor]=x-66
        pos[3*cursor+1]=(s+t<=1?A+(B-A)*s+(C-A)*t:D+(B-D)*(1-t)+(C-D)*(1-s))+view.getInt16(p,true)*.001
        pos[3*cursor+2]=z-166
        uv[2*cursor]=(x*10+.5)/1521;uv[2*cursor+1]=(z*10+.5)/1321
        for(let c=0;c<3;c++)ink[3*cursor+c]=view.getUint8(p+2+c)
        if(a<n&&b<n)quad(cursor,n+1)
      }
    }
    if(cursor*3!==pos.length||index!==indices.length)throw Error('岸の面数が不一致です')
    buildVenueNormals(geo)
  }
  function adjust(trees){
    const row=trees.find(([x,z])=>x===11.592&&z===-28.711)
    if(!row||row.length<6)return
    // 幹下部の反射帯へ寄せ、偏心を逆補正して上部の中心は保持する。
    for(let i=0;i<2;i++){
      row[i+3]+=row[i]-trunk[i]
      row[i]=trunk[i]
    }
  }
  function undergrowth(field,ground,specimens){
    // 既存株の水側への広がりも、新たに水面が及ぶ格子までに抑える。
    const existing=new Map()
    // 西水盤の低い対岸。10cmごとに実測で石と確認できた面を、下草に限り水際と同様に避ける。
    // 植栽の展開前にのみ作り、歩行・照明に使う境界は維持する。
    const border=new Map(changed)
    for(const [v,left,right] of [[-1189,-137,-131],[-1188,-137,-131],[-1187,-141,-140],[-1187,-137,-131],[-1186,-143,-140],[-1186,-138,-131],[-1185,-143,-131],[-1184,-143,-133],[-1183,-144,-133],[-1182,-143,-133],[-1181,-143,-140],[-1181,-138,-132],[-1180,-142,-141],[-1180,-138,-132],[-1179,-137,-132],[-1178,-136,-132],[-1177,-137,-131],[-1176,-136,-131],[-1175,-136,-131],[-1174,-138,-131],[-1173,-141,-131],[-1172,-141,-133],[-1171,-141,-133],[-1170,-141,-140],[-1170,-138,-133],[-1169,-136,-133],[-1168,-137,-133],[-1167,-139,-133],[-1166,-140,-134],[-1165,-140,-134],[-1164,-141,-137],[-1163,-141,-140],[-1163,-138,-137],[-1162,-140,-137],[-1161,-141,-137],[-1160,-143,-137],[-1159,-144,-138],[-1158,-144,-138],[-1157,-144,-138],[-1156,-145,-142],[-1155,-145,-141],[-1154,-145,-141],[-1153,-146,-141],[-1152,-152,-141],[-1151,-152,-141],[-1150,-153,-141],[-1149,-153,-141],[-1148,-153,-142],[-1147,-154,-143],[-1146,-156,-143],[-1145,-156,-144],[-1144,-156,-145],[-1143,-157,-147],[-1143,-142,-142],[-1142,-157,-149],[-1142,-144,-142],[-1141,-157,-150],[-1141,-147,-144]]){
      for(let u=left;u<=right;u++)border.set(u+v*4096,[u,v])
    }
    for(const [u,v] of border.values()){
      for(let i=Math.floor((u-6)/80);i<=Math.floor((u+6)/80);i++)
        for(let j=Math.floor((v-6)/80);j<=Math.floor((v+6)/80);j++){
          const tile=field.cells.get(i+4096*j)
          if(tile)tile.bankLimit=limit
        }
    }
    function limit(rows){
      let cursor=0
      for(let i=0;i<rows.length;i+=9){
        const x=rows[i]*10,z=rows[i+2]*10
        let d=rows[i+3]*10
        for(let j=Math.floor(z-d-1);j<=Math.ceil(z+d+1);j++)
          for(let k=Math.floor(x-d-1);k<=Math.ceil(x+d+1);k++){
            if(!border.has(k+j*4096))continue
            d=Math.min(d,Math.hypot(x-k,z-j)-.76)
          }
        if(d<.26)continue
        if(d<rows[i+3]*10){
          rows[i+3]=.1*d
          rows[i+4]=Math.min(rows[i+4],.34*d)
        }
        for(let k=0;k<9;k++)rows[cursor++]=rows[i+k]
      }
      rows.length=cursor
      return rows
    }
    function sparse(x,z){
      // 既存の近接株と同じ場所には重ねない。
      for(let j=Math.floor((z-.19)/8);j<=Math.floor((z+.19)/8);j++)for(let i=Math.floor((x-.19)/8);i<=Math.floor((x+.19)/8);i++){
        const k=i+j*4096,t=field.cells.get(k)
        if(!t||t.shadowOnly)continue
        if(!existing.has(k))existing.set(k,specimens(t,ground))
        const rows=existing.get(k)
        for(let n=0;n<rows.length;n+=9)if((rows[n]-x)**2+(rows[n+2]-z)**2<.19**2)return false
      }
      return true
    }
    for(const [x,z,w,h,angle,tone,hue] of roots){
      if(!sparse(x,z))continue
      const i=Math.floor(x/8),j=Math.floor(z/8),k=i+4096*j
      let t=field.cells.get(k)
      if(!t){
        t={x:i*8,z:j*8,data:new Uint8Array(6400),contact:new Uint8Array(1600)}
        field.cells.set(k,t)
      }
      if(t.shadowOnly)t.shadowOnly=false
      t.interior??=new Uint8Array(1600)
      t.bank??=[]
      t.bank.push(x,ground(x,z)-.009,z,w,h+.009,angle,tone,hue,0)
    }
  }
  // 既存の仮の石と、測量から得た石積みの二重描画を避ける。
  function measured(x,z){
    if(Math.abs(Math.hypot(x-10.61,z+103.85)-9.46)<.65)return true
    if(sample(x,z,4)>.48)return true
    for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
      if(a*a+b*b<=10&&sample(x+a*.4,z+b*.4,2)>.24)return true
    }
    return false
  }
  return {sample,grid,detail,adjust,undergrowth,measured}
}

export function finishShore(mat){
  const anchor='float lambert=sat(dot(n,sun));'
  if(!mat.fragmentShader.includes(anchor))throw Error('地表照明の挿入位置が不一致です')
  // 385の同じ道を両側へたどり、384・386の横断線で材を切り替える。色は境界の1画素だけで分ける。
  const edge='      vec3 lining=mix(terrazzo,loam,smoothstep(.03,.71,leafCover));'
  const head='  vec3 base=tint*col;'
  if(!mat.fragmentShader.includes(edge)||!mat.fragmentShader.includes(head))throw Error('森の外縁の挿入位置が不一致です')
  mat.fragmentShader=mat.fragmentShader.replace(head,head+' float westWalk=0.,westEnd=10.,westOuter=10.;').replace(edge,`
      if(P.x<10.&&P.z< -86.&&P.x> -28.&&P.z> -139.){
        // 横筋の暗部中心は10cm集計で北9本、西11本。路面を横切る線を両端の見切りとする。
        westEnd=max(.98756*(P.x-4.26875-.159233*(P.z+134.1)),.90276*(P.z+92.64503+.476462*(P.x+19.5)));
        float arc=length(P.xz-vec2(2.81538,-106.64112))-27.38370;
        if(P.x> -4.&&P.z< -126.)arc=-P.z-134.122-.203*P.x+.0094*P.x*P.x;
        if(westEnd<4.6&&arc<2.45&&arc> -3.6){
          float side=max(arc,-arc-2.06);
          float aa=max(.0005,.5*fwidth(side));
          westOuter=arc;
          westWalk=1.-smoothstep(-aa,aa,side);
          // 見切りより先の細道と内岸で、外縁の距離を既存の林床と園路の区分値へ連続に戻す。
          float endJoin=smoothstep(1.26,4.6,westEnd);
          float lipJoin=smoothstep(.84,1.48,side);
          float bed=smoothstep(-1.95,-.84,arc);
          float dry=max(smoothstep(-3.3,-1.62,westEnd),bed);
          float join=max(max(endJoin,lipJoin),1.-dry);
          if(join<1.){
            float contour=mix(side,leafCover-.37,join);
            float landAA=mix(aa,.34,join);
            leafCover=clamp(.37+.34*contour/landAA,0.,1.);
            float strip=mix(-side,footpath-.5,join);
            footpath=clamp(.5+.5*strip/mix(aa,.5,join),0.,1.);
          }
        }
      }
`+edge)
  mat.vertexShader='attribute vec3 bankInk; varying vec3 shoreData;\n'+mat.vertexShader.replace('void main(){','void main(){shoreData=bankInk;')
  mat.fragmentShader='varying vec3 shoreData;\n'+mat.fragmentShader.replace(anchor,`
    bool onWest=P.x<5.&&P.z< -91.&&(P.z< -116.||P.x< -15.);
    float eastRim=(trailData.z*255.-128.)*.02,eastAA=max(.0005,.5*fwidth(eastRim));
    float eastWalk=clamp(.5+.5*eastRim/eastAA,0.,1.)*step(.99,trailData.w);
    if(eastWalk>0.||max(shoreData.r,shoreData.b)>.003||(westWalk>0.&&westEnd<.35)){
      vec2 uv=P.xz+vec2(.39,.53)*P.y;
      vec3 grit=texture2D(grain,uv*1.729).rgb;
      vec3 fleck=texture2D(grain,uv*5.442).rgb;
      float wetline=abs(P.y-(length(P.xz-vec2(10.61,-103.85))<13.?1.057:P.z< -75.?.796:.012));
      float damp=1.-smoothstep(.003,.083,wetline);
      float contrast=.56+.4*grit.g+.29*fleck.r;
      float facet=.91+.09*smoothstep(.02,.76,n.y);
      float groove=1.-smoothstep(.04,.41,shoreData.g);
      contrast*=1.-.18*groove*shoreData.r;
      contrast*=mix(1.,facet,shoreData.r);
      vec3 stoneFace=mix(vec3(.148,.136,.118),vec3(.725,.68,.632),shoreData.g)*contrast;
      vec3 wash=mix(vec3(.44,.42,.40),vec3(.725,.685,.646),shoreData.g)*contrast;
      float washArea=shoreData.b;
      // 東の水盤。洗い出しの床を実物の北の端まで続ける。粗いにじみは細かい骨材に替え、色と平均の明るさは変えない（協会389番）
      if(P.x>33.&&P.z< -83.&&(eastWalk>0.||shoreData.b>.003)&&shoreData.r<.04){
        float span=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float chips=noise2(P.xz*137.)*(1.-smoothstep(.006,.024,span))+.66*noise2(P.xz*263.)*(1.-smoothstep(.003,.013,span));
        contrast=(.815+.12*grit.g+.06*fleck.r)*(1.+.42*chips);
        wash=mix(vec3(.44,.42,.40),vec3(.725,.685,.646),mix(.69,shoreData.g,smoothstep(.02,.72,shoreData.b)))*contrast;
        washArea=max(washArea,eastWalk);
      }
      // 385-1・4。西水盤のうち、岸の実測で浅い水から園路まで続く粒状面だけ。
      if(onWest&&shoreData.r<.04&&(westWalk>0.||shoreData.b>.003)){
        float span=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float chips=noise2(P.xz*137.)*(1.-smoothstep(.006,.024,span));
        chips+=.66*noise2(P.xz*263.)*(1.-smoothstep(.003,.013,span));
        float tone=mix(.69,shoreData.g,smoothstep(.02,.72,shoreData.b));
        // 洗い出しの床。粗い模様のにじみを細かい骨材に替える。平均の明るさは同じ（協会356番）
        contrast=.815+.12*grit.g+.06*fleck.r;
        wash=vec3(1.024,1.,1.091)*(.446+.215*tone)*contrast*(1.+.42*chips);
        if(westOuter<2.){
          float aa=max(.0005,.5*fwidth(westEnd));
          float pavingLimit=1.-smoothstep(-aa,aa,westEnd);
          washArea=max(westWalk,shoreData.b*(1.-smoothstep(-.6,-.25,westOuter)))*pavingLimit;
          float joint=clamp((min(westEnd+aa,.026)-max(westEnd-aa,-.026))/(aa*2.),0.,1.);
          wash*=1.-.34*joint;
          base*=1.-westWalk*.34*joint;
        }
        // 385-4の手前を斜めに横切る濃い筋。植込みにも水面にも延長しない。
        float s=P.x+18.572;
        float d=P.z+122.202+.091*min(s,0.)-1.2553*clamp(s,0.,.116)-.5570*max(s-.116,0.);
        float band=.022+.005*grit.g;
        float aa=max(.0005,.5*fwidth(d)),aaX=max(.0005,.5*fwidth(s));
        float dark=max(0.,min(d+aa,band)-max(d-aa,-band))/(2.*aa);
        dark*=smoothstep(-.274-aaX,-.274+aaX,s)*(1.-smoothstep(1.484-aaX,1.484+aaX,s));
        wash*=1.-.29*dark;
      }
      base=mix(base,wash*(1.-.27*damp),washArea);
      base=mix(base,stoneFace*(1.-.23*damp),shoreData.r);
      occ*=1.-shoreData.r*(.068+.134*damp);
      gloss=mix(gloss,.094+.146*damp,max(shoreData.b,shoreData.r));
      n=normalize(n+vec3(grit.r-.45,0.,grit.b-.45)*(.21*shoreData.r+(onWest?.03:.09)*shoreData.b));
    }
  `+anchor)
}

// 地被データは20cm、地形は5〜10cm。格子の中央を挟む4標本で混合する。
export function bankCover(g,field,cover){
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)*5,z=pos.getZ(i)*5
    const u=Math.floor(x),v=Math.floor(z)
    let a=0,b=0,c=0,d=0
    for(let s=0;s<=1;s++)for(let t=0;t<=1;t++){
      const U=u+s,V=v+t
      const cell=field.cells.get(Math.floor(U/40)+4096*Math.floor(V/40))
      if(!cell)continue
      const k=U-cell.x*5+40*(V-cell.z*5)
      const w=(1-Math.abs(U-x))*(1-Math.abs(V-z))
      c+=cell.contact[k]*w
      if(!cell.data[4*k]||cell.interior?.[k]===2)continue
      a+=lush(cell,k)*w
      if(!cell.grass?.[k])b+=Math.min(255,cell.data[4*k+1]*2)*w
      d+=w
    }
    cover[4*i]=Math.round(a)
    cover[4*i+1]=Math.round(b)
    cover[4*i+2]=Math.round(c)
    cover[4*i+3]=Math.round(255*d)
  }
}
