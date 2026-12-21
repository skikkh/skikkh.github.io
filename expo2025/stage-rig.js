// 協会の東内・東外の音響・照明機器表と各社の寸法図。取り付け方向はそれぞれの会期実写による。
import * as T from './lib/three.module.min.js'
const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
const at=(p,e,t)=>p.clone().addScaledVector(e,t)
const black=0x101115,seal=0x191b20,caseBody=0x212226,stud=0x666870
function axes(pos,forward,sideways=0){
  const w=forward.clone().normalize(),u=up.clone().cross(w).normalize(),v=w.clone().cross(u)
  const x=sideways?v.clone().multiplyScalar(sideways):u
  const y=sideways?u.clone().multiplyScalar(-sideways):v
  const p=(a,b,c)=>pos.clone().addScaledVector(x,a).addScaledVector(y,b).addScaledVector(w,c)
  return {x,y,w,p}
}
// 断面をつないで、中間に見えない蓋を作らない。
function sleeve(m,a,b,col){
  const n=a.length
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    m.quad(a[i],a[j],b[j],b[i],col)
  }
}
function cap(m,a,col){
  const k=m.point(a[0],col)
  m.point(a[1],col)
  for(let i=2;i<a.length;i++)m.ids.push(k,k+i-1,m.point(a[i],col))
}
function outline(p,w,h,z,r){
  return [[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]].map(([x,y])=>p(x,y,z))
}
function plate(m,p,x,y,z,w,h,c){
  m.quad(p(x-w,y-h,z),p(x+w,y-h,z),p(x+w,y+h,z),p(x-w,y+h,z),c)
}
function lead(m,a,b,depth,offset){
  const bend=a.clone().lerp(b,.68).add(offset)
  bend.y-=depth
  const curve=new T.CatmullRomCurve3([a,a.clone().lerp(b,.27).addScaledVector(offset,.9),bend,b])
  const normal=b.clone().sub(a).cross(bend.clone().sub(a)).normalize()
  if(normal.lengthSq()>.8)m.pipe(curve.getPoints(7),.0056,black,normal,false,4)
}
// Electro-Voice Sx300PI。幅429・高さ586・奥行312mm。背面が絞られた成形筐体、前面は網と裏打ち。
export function sx300(body,trim,pos,dir,roll,bracket){
  const {p,y}=axes(pos,dir,roll)
  const shell=[
    [-.156,.087,.268,.022,black],[-.143,.101,.282,.022,seal],
    [.046,.2145,.293,.022,caseBody],[.110,.2145,.293,.023,caseBody],
    [.147,.176,.277,.016,seal],[.156,.167,.270,.012,caseBody],
    [.156,.154,.254,.008,0x303139],[.151,.150,.25,.007,black]]
  let last
  for(const [z,w,h,r,color] of shell){
    const ring=outline(p,w,h,z,r)
    if(last)sleeve(body,last,ring,color)
    else cap(body,ring,seal)
    last=ring
  }
  // 遮音材の前の細かいパンチング面。局所座標を使い、遠景では穴を平均する。
  const i=body.point(p(-.151,-.251,.152),0xa141519,0,0)
  body.point(p(.151,-.251,.152),0xa141519,.302,0)
  body.point(p(.151,.251,.152),0xa141519,.302,.502)
  body.point(p(-.151,.251,.152),0xa141519,0,.502)
  body.ids.push(i,i+1,i+2,i,i+2,i+3)
  const socket=p(0,-.037,-.161)
  plate(trim,p,0,-.037,-.157,.062,.056,black)
  plate(trim,p,0,-.037,-.158,.05,.042,0x2c2e31)
  for(const s of [-1,1]){
    const z=s>0?-.014:-.068
    trim.tube(p(0,z,-.158),p(0,z,-.166),.011,black,7)
    for(const corner of [-1,1]){
      for(const [x,z] of [[.135,.064],[.068,-.105]]){
        const a=p(corner*x,.292*s,z)
        trim.tube(at(a,y,-.022*s),at(a,y,.002*s),.016,black,7)
      }
    }
    trim.tube(p(s*.051,.009,-.158),p(s*.051,.009,-.16),.004,stud,5)
    // 両側の持ち手と側板の境を背の絞りに合わせる。
    const side=(x,h)=>p(s*(.101+.1135*(x+.143)/.189+.002),h,x)
    trim.quad(side(-.101,-.092),side(.025,-.092),side(.025,.092),side(-.101,.092),black)
    for(const v of [-.126,.126])trim.tube(side(-.137,v),side(.041,v),.006,seal,5)
    trim.tube(side(-.071,-.09),side(-.071,.09),.012,caseBody,6)
  }
  if(bracket){
    const top=bracket.pos
    const pin=at(top,up,-.056)
    for(const side of [-1,1]){
      const stop=p(0,side*.293,.033),joint=p(0,side*.31,.033)
      body.tube(stop,joint,.037,seal,8)
      const knee=at(pin,y,side*.31)
      body.tube(knee,joint,.016,caseBody,6)
      body.tube(knee,pin,.016,caseBody,6)
      trim.tube(joint,at(joint,y,side*.011),.013,stud,6)
    }
    body.tube(top,pin,.025,black,6)
    trim.tube(at(top,bracket.bar,-.032),at(top,bracket.bar,.032),.047,seal,9)
    lead(trim,socket,at(top,bracket.bar,.15),.126,at(V(0,0,0),dir,-.105))
  }
}
// 下面の金具と側面にある固定つまみは本体軸と独立してバトンに固定する。
export function ledPar(body,trim,pos,dir,mount,bar,lens,silver=false){
  const {p,w,x}=axes(pos,dir)
  const shell=silver?0x48494b:0x202124,ridge=silver?0x393b40:0x16171b
  const ring=(r,z,n=10)=>Array.from({length:n},(_,j)=>{
    const a=(j+.5)*Math.PI*2/n
    return p(r*Math.cos(a),r*Math.sin(a),z)
  })
  // AcmeJAPAN LED-PAR100 RGBA IP。レンズの奥に発光部一つ。胴と絞り、放熱フィン、角形色枠。
  let last
  for(const [z,r,c] of [[-.158,.072,ridge],[-.14,.087,shell],[-.062,.091,ridge],[-.035,.099,shell],[.153,.099,shell],[.229,.092,ridge],[.249,.115,shell],[.249,.082,black],[.213,.078,0x383538]]){
    const a=ring(r,z,8)
    if(last)sleeve(body,last,a,c)
    else cap(body,a,ridge)
    last=a
  }
  cap(body,last,lens)
  const rim=ring(.115,.249,8)
  sleeve(trim,ring(.115,.243,8),rim,ridge)
  sleeve(trim,ring(.078,.214,12),ring(.051,.217,12),0x555254)
  for(const z of [-.129,-.105,-.081,-.057,.162]){
    const rr=z<0?.094:.102
    sleeve(trim,ring(rr,z,10),ring(rr,z+.009,10),ridge)
  }
  const offset=mount.y>pos.y?-.061:.039
  const head=at(mount,up,offset)
  body.tube(mount,head,.017,ridge,6)
  for(const s of [-1,1]){
    const a=p(s*.091,0,-.025),b=p(s*.123,0,-.025)
    const pin=at(head,x,.123*s)
    body.tube(a,b,.029,ridge,8)
    body.tube(b,pin,.013,shell,5)
    body.tube(head,pin,.013,shell,5)
    trim.tube(b,at(b,x,.016*s),.021,black,7)
    trim.tube(at(b,x,.016*s),at(b,x,.018*s),.008,stud,6)
    trim.tube(p(.106*s,0,.23),p(.106*s,0,.252),.009,black,6)
    trim.tube(p(0,.106*s,.23),p(0,.106*s,.252),.009,black,6)
  }
  trim.tube(at(mount,bar,-.021),at(mount,bar,.021),.042,ridge,8)
  const entry=p(.021,.028,-.179)
  trim.tube(p(.021,.028,-.155),entry,.012,black,6)
  lead(trim,entry,at(mount,bar,.134),.07,at(V(0,0,0),w,-.085))
}
export const cabinetFinish=`
     vec2 grille=vec2(U.x-10.,U.y);
     vec2 aperture=grille*212.;
     float pixel=max(length(dFdx(aperture)),length(dFdy(aperture)));
     aperture.x+=.5*mod(floor(aperture.y),2.);
     float cut=1.-smoothstep(.275,.4,length(fract(aperture)-.5));
     float grilleTone=mix(1.04-.34*cut,.916,smoothstep(.11,.54,pixel));
     result=(result*.61+base*(.055+.029*power))*grilleTone;
`
