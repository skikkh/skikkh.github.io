// フューチャーライフゾーンの黒いトイレ棟、L82（円形の広場 EXPOアリーナ の南東）と双子の L81（北西）。
// 協会の360度実写から、棟の角でカメラを解いて測った。L82 広場側: 339-3・339-4・338-1・340-2、裏側: 292-1・296-3。
// L81 広場側: 327-1、裏側: 288-3。寸法は L82 の座標で書き、L81 は左右を裏返して同じ部品を使う。
// u は棟の幅の向き（広場側が負）、v は長手の向き。
import * as T from './lib/three.module.min.js'
import {metalMaterial,metalSheet,finish as F} from './ext-w-metal.js'
import {toiletSigns} from './ext-w-signs.js'

const angle=33.7*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
// W 広場側の壁、E 裏側の上の壁、L 裏側の下の壁（上より0.7m奥）。
const W=-4.97,N=-23.63,S=24.69,E=6.53,L=5.83,EAVE=2.955,OUT=-6.46,LOW=2.875,B=.08,STEP=3.83,TOP=EAVE-.03
const skin=[.162,.162,.165],flat=[.150,.150,.153],pale=[.215,.216,.22],dark=[.028,.028,.031],pipe=[.048,.048,.052]
const edge=[.80,.80,.80],trim=[.215,.215,.222],steel=[.62,.625,.63],stone=[.72,.73,.75],kerb=[.27,.285,.305]
const vent=[.10,.102,.108],grey=[.36,.365,.375],guide=[.74,.45,.20],milk=[.215,.20,.18],under=.2

const row=(x,z)=>({
  to:(u,v)=>[x+u*c-v*s,z+u*s+v*c],
  from:(a,b)=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]
})
const r82=row(-719,-346),r81=row(-829,-396)

// 扉のまとまり。bay=板を張らない範囲、leaf=[左,右,細窓の中心,窓の色,前へ出す量]、pull=引手の左端、open=[左,右,奥行き]。
const pair=(slit)=>({bay:[-20.93,-18.56],leaf:[[-20.79,-19.709,slit<-19.7?slit:null],[-19.701,-18.60,slit>-19.7?slit:null]],pull:[-19.865,-19.646],lock:[-19.632]})
const single={bay:[-16.47,-14.33],leaf:[[-15.98,-14.35,-14.77,'dark']],pull:[-15.93],lock:[-15.87],plate:[-15.65,-15.40],grille:[-15.66,-15.41],post:-16.27}
const frontVents=[[-13.99,.11],[-9.99,.15],[-8.56,.11],[-1.33,.15],[2.75,.11],[5.15,.11],[9.19,.15],[10.64,.11],[14.75,.11],[18.15,.15],[21.92,.11],[24.1,.11]]
const frontPipes=[-22.80,-17.35,-12.25,-10.55,-7.30,-4.10,-.78,2.55,5.75,7.87,15.47,18.81,21.81]
const beams=[[-21.90,-17.17],[-15.98,-12.32]]
const third={bay:[10.47,13.28],leaf:[[10.60,11.926],[11.934,13.26]],pull:[11.77,11.973]},fourth={bay:[22.25,23.95],leaf:[[22.32,23.88]],pull:[22.42]}
const northMat=[[-22.92,-20.08,-1.09,-.36],[-21.92,-20.66,-.66,-.36]]
// 男女のトイレの入口（裏側の中ほど）。引き戸は両側へ開いている。
const middle={bay:[10.0,12.42],leaf:[[12.35,13.80,13.46,'milk',.05],[8.72,10.12,null,null,.05]],pull:[12.40],open:[10.12,12.35,2.1]}

// 裏側の南の出口。戸は北へ開き、板の継ぎ目と、横桟の入った細窓がある。
const exit={bay:[22.20,23.52],leaf:[[20.70,22.24,21.13,'louver',.05,[21.97,21.73,21.48,20.93]]],pull:[22.085],lock:[22.19],open:[22.22,23.47,5.6]}

const twins=[
  {key:'L82',row:r82,to:r82.to,from:r82.from,flip:false,H:5.42,
    front:{roof:[[N,S]],bays:[pair(-20.36),single,third,fourth],pipes:frontPipes,beams:[...beams,[8.89,14.9],[22.05,24.2]],
      vents:frontVents,lamps:[-19.9,12.9],box:[-17.17],spots:[[-22.80,2.63,-22.56],[-17.42,2.24,-17.35],[-12.66,2.25,-12.0],[8.5,2.22,8.1],[14.88,2.19,15.4],[21.3,2.19,21.74]],mats:[northMat]},
    back:{roof:[[-22.70,-12.0],[8.09,14.35],[20.7,24.29]],bays:[pair(-19.05),single,middle,exit],pipes:[7.99,20.34],down:[-22.66,.3,20.04],beams:[[-21.84,-17.17],[-15.98,-12.32],[8.0,14.83,2.83,3.11],[17.68,20.6,2.83,3.11],[20.47,23.6,2.69,2.80]],
      vents:[[-15.68,.11],[-14.83,.11],[-11.15,.11],[-10.23,.14],[-2.86,.14],[2.3,.15]],grilles:[[-20.3,-19.55,3.40,3.75],[3.23,5.08,3.15,3.38],[18.52,19.86,3.16,3.74,.055]],
      lamps:[-19.35,11.3],spots:[[-22.31,3.31,-22.45],[-12.71,2.24,-12.2],[14.57,2.35,14.5],[19.70,2.29,19.5],[23.86,2.76,23.9]],low:[19.65],guide:[[14.5,12.9],[12.9,11.2]]}},
  {key:'L81',row:r81,to:(u,v)=>r81.to(.516-u,v-.73),from:(x,z)=>{const [u,v]=r81.from(x,z);return [.516-u,v+.73]},flip:true,H:5.50,
    front:{roof:[[N,S]],bays:[
        {bay:[-20.80,-19.30],leaf:[[-21.76,-20.69,null,null,.05],[-19.32,-18.20,-18.67,'milk',.05]],pull:[-20.80,-19.31],lock:[-20.76],open:[-20.73,-19.35,7.4]},
        {bay:[-16.05,-14.45],leaf:[[-14.52,-12.90,-13.41,'milk',.05]],pull:[-14.50],lock:[-14.43],plate:[-14.29,-14.04],grille:[-14.30,-14.05],open:[-15.98,-14.52,6.7]},third,fourth],
      pipes:frontPipes,beams:[...beams,[8.89,14.9],[22.05,24.2]],vents:[[-21.65,.17,'grey'],[-22.8,.13],...frontVents.map(([v,r])=>[v+1.2,r])],lamps:[-19.8,12.9],box:[],
      spots:[[-12.55,2.2,-12.25],[8.5,2.22,8.1]],mats:[],guide:[[-22.3,-20.0]]},
    back:{roof:[[-22.66,-12.07],[-6.57,14.33],[20.73,24.23]],bays:[pair(-20.54),single],pipes:[-17.0],down:[-22.87],beams:[[-22.08,-17.17],[-15.98,-12.32]],
      vents:[[-21.41,.11],[-17.77,.11],[-17.31,.11]],grilles:[[-20.3,-19.62,3.40,3.75]],lamps:[-19.9],spots:[[-22.48,2.68,-22.3]],guide:[[-22.6,-20.2]],bend:[-20.2,2.9]}}
]

// 棟の外側の面。k は棟の座標で受ける。
function shell(k,o){
  const {quad,box}=k,{H}=o
  const holes=side=>o[side].bays.map(q=>q.bay)
  const strip=(list,f)=>{let v=N;for(const [a,b]of [...list].sort((p,q)=>p[0]-q[0]).concat([[S,S]])){if(a>v)f(v,a);v=b}}
  quad(skin,F.rib,[W,EAVE,N],[W,EAVE,S],[W,H,S],[W,H,N])
  quad(skin,F.rib,[L,B,N],[W,B,N],[W,H,N],[L,H,N]);quad(skin,F.rib,[E,STEP,N],[L,STEP,N],[L,H,N],[E,H,N])
  quad(skin,F.rib,[W,B,S],[L,B,S],[L,H,S],[W,H,S]);quad(skin,F.rib,[L,STEP,S],[E,STEP,S],[E,H,S],[L,H,S])
  // 裏側は、高さ3.83mから上が0.7m張り出す。張り出しの裏は黒い。
  quad(skin,F.rib,[E,STEP,S],[E,STEP,N],[E,H,N],[E,H,S])
  quad(dark,F.paint+under,[L,STEP,N],[L,STEP,S],[E,STEP,S],[E,STEP,N])
  box(trim,F.paint,E-.012,E+.004,STEP-.006,STEP+.02,N,S)
  strip(holes('front'),(a,b)=>{quad(skin,F.rib+under,[W,B,a],[W,B,b],[W,LOW,b],[W,LOW,a]);box(stone,F.stone,W-.006,W+.05,-.03,B,a,b)})
  strip(holes('back'),(a,b)=>{box(dark,F.paint+under,L-.01,L+.014,B,B+.07,a,b);quad(skin,F.rib+under,[L,B,b],[L,B,a],[L,2.72,a],[L,2.72,b]);box(stone,F.stone,L-.05,L+.006,-.03,B,a,b)})
  quad(skin,F.rib+under,[L,2.72,S],[L,2.72,N],[L,STEP,N],[L,STEP,S])
  box(stone,F.stone,W,L,-.03,B,N-.006,N+.05);box(stone,F.stone,W,L,-.03,B,S-.05,S+.006)
  quad(kerb,F.stone,[W-.34,.006,N-.34],[W-.34,.006,S],[W,.006,S],[W,.006,N-.34])
  quad(kerb,F.stone,[W,.006,N-.34],[W,.006,N],[L,.006,N],[L,.006,N-.34])
  // 屋根。短い向きに山が通る折板（山の間隔 .5m）。片側の縁とほぼ同じ高さから、もう一方の縁へ下がり、
  // そこに深さ約.85mの立ち上がりが残る（ドローン空撮 ntJaWlwyQ14 の157秒と161秒。L82は裏側、L81は広場側が低い）。
  const deck=[.150,.163,.177],rib=[.185,.20,.216],low=o.flip?W+.1:E-.1,high=o.flip?E-.1:W+.1,HI=H-.09,LO=H-.85
  const yR=u=>HI+(LO-HI)*(u-high)/(low-high),x0=W+.1,x1=E-.1,n0=N+.1,s0=S-.1
  quad(deck,F.paint,[x0,yR(x0),n0],[x0,yR(x0),s0],[x1,yR(x1),s0],[x1,yR(x1),n0])
  for(let v=n0+.35;v<s0-.2;v+=.5){
    const p=(u,h,w)=>[u,yR(u)+h,w]
    quad(rib,F.paint,p(x0,.08,v-.08),p(x0,.08,v+.08),p(x1,.08,v+.08),p(x1,.08,v-.08))
    quad(rib,F.paint,p(x0,0,v+.14),p(x1,0,v+.14),p(x1,.08,v+.08),p(x0,.08,v+.08))
    quad(rib,F.paint,p(x1,0,v-.14),p(x0,0,v-.14),p(x0,.08,v-.08),p(x1,.08,v-.08))
  }
  // 立ち上がりの内側。低い側には、約3mおきに縦の補強が見える。
  quad(skin,F.paint,[x0,yR(x0),n0],[x1,yR(x1),n0],[x1,H,n0],[x0,H,n0])
  quad(skin,F.paint,[x1,yR(x1),s0],[x0,yR(x0),s0],[x0,H,s0],[x1,H,s0])
  if(o.flip)quad(skin,F.paint,[x0,LO,s0],[x0,LO,n0],[x0,H,n0],[x0,H,s0]);else quad(skin,F.paint,[x1,LO,n0],[x1,LO,s0],[x1,H,s0],[x1,H,n0])
  for(let v=N+1.6;v<S-.5;v+=3)box(trim,F.paint,Math.min(low,low+(high>low?.09:-.09)),Math.max(low,low+(high>low?.09:-.09)),LO,H-.05,v-.03,v+.03)
  // 笠木と角の見切り。
  for(const q of [[W-.03,W+.12,N-.03,S+.03],[E-.12,E+.03,N-.03,S+.03],[W,E,N-.03,N+.12],[W,E,S-.12,S+.03]])box(pale,F.paint,q[0],q[1],H-.055,H+.045,q[2],q[3])
  for(const [u,v,p,q,y,t]of [[W,N,1,1,B,H],[E,N,-1,1,STEP,H],[W,S,1,-1,B,H],[E,S,-1,-1,STEP,H],[L,N,-1,1,B,STEP],[L,S,-1,-1,B,STEP]]){
    const a=u-p*.012,b=v-q*.012
    box(trim,F.paint,Math.min(a,u+p*.038),Math.max(a,u+p*.038),y,t-.05,Math.min(b,v+.001*q),Math.max(b,v+.001*q))
    box(trim,F.paint,Math.min(a,u+.001*p),Math.max(a,u+.001*p),y,t-.05,Math.min(b,v+q*.038),Math.max(b,v+q*.038))
  }
}
// 1つの長手の壁に付く物。k は、壁の外向きが u の負になる座標で受ける。
function fittings(k,o,back){
  const {quad,box,tube}=k
  const wall=(col,code,a,b,lo,hi,out,thick=.04)=>box(col,code,W-out,W-out+thick,lo,hi,a,b)
  const lift=back?.09:0
  // 薄い庇。先端の上の縁だけが明るい。
  for(const [a,b]of o.roof){
    const e=EAVE+lift,f=e-.018,m=LOW
    quad(flat,F.paint,[OUT,e,a],[OUT,e,b],[W,e+.03,b],[W,e+.03,a])
    quad(dark,F.paint+under,[W,f+.02,a],[W,f+.02,b],[OUT,f,b],[OUT,f,a])
    quad(dark,F.paint+under,[W-.012,m,a],[W-.012,m,b],[W-.012,f+.02,b],[W-.012,f+.02,a])
    box(back?[.27,.275,.30]:edge,F.paint,OUT-.004,OUT+.010,f+.004,e+.004,a-.004,b+.004)
    for(const v of [a,b])box(trim,F.paint,OUT,W-.13,f+.004,e+.014,v-.005,v+.005)
    // 庇の付け根の見切りと、端を留める金物。
    wall(pale,F.paint+under,a,b,LOW-.065,LOW,.03,.03)
    for(const v of [a-.012,b+.004]){
      box(pale,F.paint,W-.15,W+.02,m-.03,e+.075,v,v+.008)
      for(const y of [m+.012,m+.075])tube(steel,F.metal,[W-.075,y,v-.006],.011,.02,'v',6)
    }
  }
  // 竪樋。壁の前を地面まで下り、掴み金物で留まる。
  for(const v of o.pipes){
    tube(pipe,F.paint+under,[W-.075,.0,v],.043,LOW-.02,'y',12,false)
    for(const y of [.42,1.18,1.98,2.62]){
      tube(pipe,F.stone+under,[W-.075,y,v],.049,.028,'y',12)
      box(pipe,F.stone+under,W-.075,W,y+.004,y+.024,v-.10,v+.012)
    }
  }
  // 裏側の太い灰色の樋。銀色の帯で留まる。
  for(const v of o.down||[]){
    tube(grey,F.paint+under,[W-.14,0,v],.078,STEP,'y',16,false)
    for(const y of [.26,1.31,2.48,3.18]){tube(steel,F.metal,[W-.14,y,v],.081,.03,'y',16);box(steel,F.metal,W-.07,W,y+.004,y+.026,v-.02,v+.02)}
  }
  for(const [a,b,lo=2.69,hi=2.835]of o.beams)wall(pale,F.paint+under,a,b,lo,hi,back?.045:.07,back?.045:.07)
  for(const v of o.low||[])wall(pipe,F.paint+under,v-.045,v+.045,.33,.41,.06,.06)
  // 長方形の彫り込み引手。白く光る枠と暗い底。
  const pull=(a,b,lo,hi,D,white)=>{
    const w=.024
    // 開いている戸の引手は、白い板の中に細い溝がある。
    if(white){box([.66,.665,.67],F.paint+under,D-.012,D+.002,lo,hi,a-.005,b+.005);box(dark,F.paint+under,D-.014,D-.011,lo+.03,hi-.03,(a+b)/2-.020,(a+b)/2+.020);return}
    box(dark,F.paint+under,D-.004,D+.01,lo+w,hi-w,a+w,b-w)
    for(const [p,q,l,h]of [[a,a+w,lo,hi],[b-w,b,lo,hi],[a+w,b-w,lo,lo+w],[a+w,b-w,hi-w,hi]])box(steel,F.metal+under,D-.014,D+.002,l,h,p,q)
  }
  for(const d of o.bays){
    const [a,b]=d.bay,Q=W+.045
    const front=out=>out?W-out:Q
    if(!d.open)quad(dark,F.paint+under,[Q+.05,0,a],[Q+.05,0,b],[Q+.05,LOW,b],[Q+.05,LOW,a])
    else room(k,d)
    for(const v of [a,b])quad(dark,F.paint+under,[W,0,v],[Q+.05,0,v],[Q+.05,LOW,v],[W,LOW,v])
    quad(flat,F.paint+under,[W+.012,2.665,a],[W+.012,2.665,b],[W+.012,LOW,b],[W+.012,LOW,a])
    quad(flat,F.paint+under,[W+.012,2.665,a],[W+.012,2.665,b],[Q+.05,2.665,b],[Q+.05,2.665,a])
    quad(stone,F.stone+under,[W-.02,.012,a],[W-.02,.012,b],[Q+.05,.012,b],[Q+.05,.012,a])
    let D=Q
    for(const [p,q,slit,kind,out,seams=[]]of d.leaf){
      D=front(out);box(flat,F.paint+under,D,D+.04,.018,2.655,p,q)
      for(const v of seams)box(dark,F.paint+under,D-.0015,D+.01,.02,2.65,v-.003,v+.003)
      if(slit!=null){
        const h=kind==='dark'?.07:.0975
        if(kind==='louver')for(let y=.32;y<2.47;y+=.05)box([.25,.20,.175],F.paint+under,D-.022,D+.002,y,y+.026,slit-h,slit+h)
        box(dark,F.paint+under,D-.003,D+.01,.17,2.50,slit-h-.028,slit+h+.028)
        box(kind==='dark'?[.11,.112,.112]:milk,F.film+under,D-.006,D+.004,.185,2.485,slit-h,slit+h)
      }
    }
    for(const v of d.pull)pull(v,v+.117,d.open?.93:.846,d.open?1.145:1.046,D,!!d.open)
    for(const v of d.lock||[])tube(steel,F.metal+under,[D-.014,.745,v],.017,.016,'u',12)
    if(d.grille){
      const [p,q]=d.grille
      box(dark,F.paint+under,D-.004,D+.01,.51,1.05,p,q)
      for(let i=0;i<17;i++)box([.075,.076,.08],F.stone+under,D-.014,D-.003,.52+i*.031,.538+i*.031,p+.005,q-.005)
    }
    if(d.post)wall(pale,F.paint+under,d.post-.02,d.post+.025,0,2.66,-.02,.03)
  }
  // 45度に振った箱。中心、長手と短手の半分、高さ。
  const prism=(col,code,u,v,l,w,lo,hi)=>{
    const h=Math.SQRT1_2,p=[[l,w],[-l,w],[-l,-w],[l,-w]].map(([a,b])=>[u+(a-b)*h,v+(a+b)*h])
    for(let i=0;i<4;i++){const [a,b]=[p[i],p[(i+1)%4]];quad(col,code,[a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]])}
    quad(col,code,...p.map(q=>[q[0],lo,q[1]]))
  }
  // 腕の先に付いた黒い小さな灯具。先端に白い光点が見える。
  for(const [v,y,to]of o.spots){
    tube(dark,F.paint+under,[W-.16,y-.05,v],.05,.10,'y',12)
    tube(steel,F.metal+under,[W-.16,y-.056,v],.014,.007,'y',8)
    box(pipe,F.paint+under,W-.17,W-.15,y+.02,y+.04,Math.min(v,to),Math.max(v,to));box(pipe,F.paint+under,W-.17,W,y+.02,y+.04,to-.01,to+.01)
  }
  // 庇の下の灯具と人感の灯り、壁の小箱。灯具は壁に対して45度に振って付いている。
  for(const v of o.lamps){
    const t=TOP+lift
    prism([.80,.78,.72],F.paint+under,-5.44,v-.2,.185,.09,t-.055,t+.02)
    prism([.90,.88,.82],F.lamp,-5.44,v-.2,.17,.075,t-.059,t-.054)
    box([.80,.79,.75],F.paint+under,-6.03,-5.93,t-.06,t+.02,v-.62,v-.42)
    box([.72,.71,.68],F.paint+under,-6.01,-5.95,t-.072,t-.06,v-.59,v-.45)
  }
  for(const v of o.box||[])wall([.42,.425,.43],F.paint+under,v,v+.17,2.10,2.255,.07,.07)
  // 庇より上の換気口。釣鐘形のフードを大小に分ける。
  for(const [v,r,tone]of o.vents)k.hood(tone?[.44,.45,.47]:vent,F.paint,[W-.002,back?3.18:3.27,v],r)
  for(const [a,b,lo,hi,rim]of o.grilles||[]){
    if(rim){
      for(const [p,q,l,h]of [[a,a+rim,lo,hi],[b-rim,b,lo,hi],[a,b,lo,lo+rim],[a,b,hi-rim,hi]])wall(pale,F.paint+under,p,q,l,h,.05,.05)
      for(let y=lo+rim;y<hi-rim-.02;y+=.034)wall([.13,.115,.105],F.stone+under,a+rim,b-rim,y,y+.013,.035,.03)
      wall(dark,F.stone+under,a,b,lo,hi,.008,.01);continue
    }
    wall(dark,F.stone+under,a,b,lo,hi,.012,.01)
    for(let y=lo+.02;y<hi-.02;y+=.045)wall(vent,F.stone+under,a+.015,b-.015,y,y+.018,.03,.02)
  }
  // 入口前の淡い板。黒い縁が付き、戸の側に灰色の敷物の分の欠けがある。
  const mat=(col,h,a,b,p,q)=>box(col,F.stone,a,b,.0,h,p,q)
  for(const [[a,b,p,q],[e,f,g,h]]of o.mats||[]){
    mat(dark,.014,W+p,W+q,a,b);mat([.47,.435,.375],.017,W+p+.03,W+q-.03,a+.03,b-.03)
    mat(dark,.0185,W+g,W+h,e,f);mat([.17,.18,.195],.020,W+g+.03,W+h,e+.03,f-.03)
  }
  // 入口へ続く点字の帯。黒い縁付きの橙色で、帯の中に細い筋が通る。
  const band=(p,q,a,b)=>{
    mat(dark,.010,p-.03,q+.03,a-.03,b+.03);mat(guide,.014,p,q,a,b)
  }
  for(const [a,b]of o.guide||[])band(W-.86,W-.56,Math.min(a,b),Math.max(a,b))
  if(o.bend)band(W-o.bend[1],W-.56,o.bend[0]-.15,o.bend[0]+.15)
}
// 開いた扉の中。壁と天井は明るく、奥ほど暗い。
function room(k,d){
  const {quad,box}=k,[a,b,deep]=d.open,X=W+.095,Y=X+deep,H=2.665,R=F.room
  // 壁の切れ目と小部屋の間をふさぐ縁。
  for(const [p,q]of [[d.bay[0]-.02,a],[b,d.bay[1]+.02]])quad(dark,F.paint+under,[X,0,p],[X,0,q],[X,LOW,q],[X,LOW,p])
  quad(dark,F.paint+under,[X,H,a],[X,H,b],[X,LOW,b],[X,LOW,a])
  const wall=[.62,.585,.53],far=deep>4?[.10,.095,.088]:[.60,.565,.51],ceil=[.70,.68,.63],ceilFar=deep>4?[.12,.115,.11]:ceil,floor=[.44,.43,.41],floorFar=deep>4?[.12,.115,.11]:floor
  quad([wall,far,far,wall],R,[X,0,a],[Y,0,a],[Y,H,a],[X,H,a])
  quad([far,wall,wall,far],R,[Y,0,b],[X,0,b],[X,H,b],[Y,H,b])
  quad(far,R,[Y,0,a],[Y,0,b],[Y,H,b],[Y,H,a])
  quad([ceil,ceilFar,ceilFar,ceil],R,[X,H,a],[Y,H,a],[Y,H,b],[X,H,b])
  quad([floor,floor,floorFar,floorFar],R,[X,.012,a],[X,.012,b],[Y,.012,b],[Y,.012,a])
  // 天井の四角い灯り、壁の幅木、床の点字の帯。
  const m=(a+b)/2
  box([.92,.90,.84],F.lamp,X+.75,X+.95,H-.03,H,m-.1,m+.1)
  for(const [v,w]of [[a,a+.012],[b-.012,b]])box([.24,.235,.225],R,X,X+Math.min(deep,3),.012,.09,v,w)
  if(b-a<1.6&&deep>7)box(guide,R,X,X+1.6,.012,.02,m-.15,m+.15)
  // 奥の仕切りの戸。白い板と縦の取っ手が、片側に並ぶ。
  if(deep>7)for(let i=0;i<3;i++){
    const u=X+1.3+i*1.15,t=.62-.16*i,col=[t,t*.985,t*.95]
    box(col,R,u,u+.95,.06,2.2,a+.02,a+.05);box([.2,.2,.2],R,u+.8,u+.83,.8,1.25,a+.05,a+.075)
  }
}
function replaces(x,y,z){
  for(const o of twins){
    const [u,v]=o.from(x,z)
    if(u>-6.62&&u<7.5&&v>N-.14&&v<S+.14)return true
  }
  return false
}
function build(scene,light,ground){
  const g=new T.Group();g.name='トイレ L81・L82'
  const mat=metalMaterial(light,{eave:[LOW,-OUT+W]}),parts=[]
  for(const o of twins){
    const back=(u,v)=>o.to(L+W-u,v)
    const a=metalSheet(o.to,{flip:o.flip}),b=metalSheet(o.to,{flip:o.flip}),d=metalSheet(back,{flip:!o.flip})
    shell(a,o);fittings(b,o.front,false);fittings(d,o.back,true)
    const near=new T.Group()
    near.add(b.mesh(mat,o.key+' 広場側の金物'),d.mesh(mat,o.key+' 裏側の金物'),
      toiletSigns(light,o.to,W,o.key,o.flip),toiletSigns(light,back,W,o.key+'裏',!o.flip))
    g.add(a.mesh(mat,o.key+' 外壁'),near)
    parts.push([near,...o.row.to(0,0)])
    // 庇の下の灯具。夜だけ、床と扉へ届く。
    for(const [side,to]of [['front',o.to],['back',back]])for(const v of o[side].lamps){
      const [x,z]=to(-5.64,v),[p,q]=to(-5.26,v)
      light.rig.line([x,TOP-.06,z],[p,TOP-.06,q],[6.4,5.6,4.5],6.2,.4,.85,[0,-1,0])
    }
  }
  scene.add(g)
  // 開いた扉の中は歩いて入れる。
  const inside=(o,u,v)=>['front','back'].some(side=>{
    const d=side==='front'?u-W:L-u
    return o[side].bays.some(q=>q.open&&v>q.open[0]+.2&&v<q.open[1]-.2&&d>-.5&&d<q.open[2]-.2)
  })
  const each=f=>(x,z)=>twins.some(o=>{const [u,v]=o.from(x,z);return Math.abs(u)<10&&Math.abs(v)<28&&f(o,u,v)})
  return {group:g,
    block:each((o,u,v)=>u>W-.24&&u<L+.24&&v>N-.24&&v<S+.24&&!inside(o,u,v)),
    passage:each((o,u,v)=>inside(o,u,v)||(u<=W-.24&&u>-8||u>=L+.24&&u<9)&&v>N-1&&v<S+1),
    update(p){for(const [m,x,z]of parts)m.visible=Math.hypot(p.x-x,p.z-z)<130}}
}
export const arenaToilets={groups:[27,44],build,replaces}
