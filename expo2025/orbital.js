import {brushed,meshBatch,panes,axis,sheet,V} from './join.js'
import {thicket} from './thicket.js'
import {incandescent} from './fixtures.js'

const ink=0x272931,red=0xd51726,edge=0xc3c7cc
const shades=[0x535860,0x71747a,0x9fa2aa,0xbbc0c3,0xced1d0,0xe0e2de,0xf0efe9]
const cut=3.685
// 庇の先は角で2.39 mを超す。真下から測った下面と外縁から高さと勾配を分ける。
function canopy(S,f,r){
  const mat=brushed(S,[.763,.041,.061],'gloss=.174;','result+=vec3(.125,.005,.003)*power;')
  const rim=S.light.material(5,null,[.428,.037,.06])
  const top=4.541
  const toArr=p=>p.toArray()
  const knot=V(16.376,top,35.387)
  function reach(J,side){
    const start=side?0:9.928,end=side?25.104:f.len
    const tip=side?J.p(end-.022,top,.977):J.p(start-.134,top,.976)
    const a=J.p(start,cut,.003),b=J.p(end,cut,.003)
    const c=side?tip:knot,d=side?knot:tip
    const a1=a.clone().setY(top),b1=b.clone().setY(top)
    const co=c.clone().setY(4.413),dn=d.clone().setY(4.413)
    const ab=side?.239:.247
    const cl=co.clone().lerp(b,ab).setY(cut)
    const ds=dn.clone().lerp(a,ab).setY(cut)
    for(const p of [[a,b,cl,ds],[ds,cl,co,dn],[dn,co,c,d],[a1,d,c,b1],[a,a1,b1,b]]){
      sheet(S,p.map(toArr),mat)
    }
    if(side)sheet(S,[b,b1,c,co,cl].map(toArr),mat)
    else sheet(S,[a,ds,dn,d,a1].map(toArr),mat)
    const count=side?18:12
    for(let i=0;i<count;i++){
      const t=(i+.88)/count
      const h=a.clone().lerp(b,t).lerp(ds.clone().lerp(cl,t),.763)
      if(i%2===0){
        S.pipe(h.x,cut-.014,h.z,.159,.031,.159,0x86252e)
        S.unit(h.x,cut-.033,h.z,.109,.009,.109,0xffefdf)
        const hot=side?i>3:i<10
        if(hot)J.beam(start+t*(end-start),cut-.052,.795,.18,[2.461,1.341,1.018],5.431,.707,[0,-.962,-.172],.133)
      }
      const e=i/count
      const P=a.clone().lerp(b,e),Q=ds.clone().lerp(cl,e),R=dn.clone().lerp(co,e)
      P.y=Q.y=cut-.002
      S.metal.bar(P,Q,.008,0x6a1e22)
      S.metal.bar(Q,R,.008,0x801e26)
      const ro=R.clone().setY(top+.001)
      const ri=P.clone().setY(top+.001)
      S.metal.bar(ri,ro,.015,0xab4143)
    }
    sheet(S,[c,d,d.clone().setY(top+.037),c.clone().setY(top+.037)].map(toArr),rim)
  }
  reach(f,false);reach(r,true)
}

function face(S,J,side,wall,glass,block){
  const {len,box,metal,put,beam}=J
  const [xs,rows]=S.metallicPanels[side?1:0]
  const stop=side?4.627:len-3.961
  const cladding=(left,right,lo,hi,color)=>{
    if(right-left<.026)return
    put(wall,(left+right)/2,(lo+hi)/2,-.027,right-left-.01,hi-lo-.013,.08,color)
  }
  const above=[cut,6.517,8.17,9.806,10.83]
  const hatch=side?[8.479,9.571]:null
  const open=x=>side?x<stop:x>stop
  for(let i=0;i<xs.length-1;i++){
    const l=xs[i]*.001,h=xs[i+1]*.001
    if(!open((l+h)/2)||l<stop&&stop<h){
      const lo=side?Math.max(stop,l):l,hi=side?h:Math.min(h,stop)
      if(hatch&&lo<hatch[1]&&hi>hatch[0]){
        cladding(lo,Math.min(hi,hatch[0]),.326,cut,shades[rows[0][i]])
        cladding(Math.max(lo,hatch[1]),hi,.326,cut,shades[rows[0][i]])
        cladding(Math.max(hatch[0],lo),Math.min(hatch[1],hi),2.245,cut,shades[rows[0][i]])
      }else cladding(lo,hi,.326,cut,shades[rows[0][i]])
    }
    for(let j=0;j<4;j++){
      const x=(l+h)/2
      if(side&&j===1&&(Math.abs(x-22.63)<.457||Math.abs(x-39.785)<.692||Math.abs(x-37.721)<.57)){
        cladding(l,h,6.514,6.708,edge)
        for(let r=0;r<29;r++)metal(x,6.727+r*.049,-.019,h-l-.01,.032,.085,0x5a5f66,0,.39)
      }else cladding(l,h,above[j],above[j+1],shades[rows[j+1][i]])
    }
  }
  box(len*.5,(10.833+cut)*.5,-.139,len-.009,10.833-cut,.136,ink)
  const u=side?(len+stop)*.5:stop*.5,w=side?len-stop:stop
  box(u,1.846,-.136,w,3.741,.135,ink)
  metal(u,.158,-.036,w,.327,.096,0x515358)
  metal(len*.5,10.833,-.091,len,.04,.244,0x737781)
  if(hatch){
    const x=(hatch[0]+hatch[1])*.5
    box(x,1.118,-.041,1.087,2.244,.046,0x46494a)
    metal(x,1.118,-.013,1.063,2.193,.039,0xb1b6b8)
    metal(x-.443,1.029,.021,.054,.218,.046,0x404349)
    metal(x-.392,1.074,.079,.159,.025,.029,0x3c4242)
    for(const y of [.224,.996,1.965])metal(x+.536,y,.018,.031,.098,.031,0x64676b)
  }
  const x0=side?.049:stop,x1=side?stop:len-.049
  const L=x1-x0,c=(x1+x0)*.5,n=side?5:4
  for(let k=0;k<n;k++){
    const x=x0+L*(k+.5)/n
    put(glass,x,1.836,-.061,L/n-.008,3.637,.018,0xb8cac7)
    if(k)metal(x-L/n*.5,1.837,-.081,.019,3.645,.029,0x697572)
    for(const y of [.172,3.47])metal(x, y,-.094,.028,.179,.083,0x616463)
  }
  metal(c,.026,-.076,L,.068,.113,edge)
  metal(c,3.631,-.064,L,.089,.152,0x959897)
  beam(c,2.715,-.707,L*.884,[4.488,3.024,2.236],5.122,1.324,[0,-.751,.512],.11)
  const a=J.p(.02,0,.049),b=J.p(len-.02,0,.049)
  block(a.x,a.z,b.x,b.z,.237)
}
function provision(S,f,block){
  // 10 cm 格子上で 6 行に分かれる待機列。1 mの上桟と脚部を個別に拾う。
  function rails(a,b){
    const J=axis(S,a.x,a.z,b.x,b.z)
    const n=Math.round(J.len/1.544)
    for(let i=0;i<n;i++){
      const l=J.len/n,x=(i+.5)*l
      J.metal(x,.977,0,l-.034,.068,.061,0xe1ded2)
      J.metal(x,.941,0,l-.034,.016,.054,0x8b8c88)
      for(const d of [-1,1]){
        const u=x+(l*.5-.143)*d
        J.metal(u,.486,0,.059,.954,.051,0xdcd9ca)
        J.metal(u,.019,0,.085,.031,.473,0xadaea4)
        J.metal(u,.866,0,.071,.071,.069,0x929595)
        J.metal(u,.036,0,.078,.049,.087,0xc7c6be)
        for(const s of [-1,1])J.metal(u,.008,s*.209,.096,.016,.052,0x64605d)
      }
    }
    block(a.x,a.z,b.x,b.z,.221)
  }
  const run=(x,z,u,v)=>rails(f.p(x,0,z),f.p(u,0,v))
  const rows=[[7.124,2.678,21.279,2.556],[5.77,4.127,19.813,4.083],[7.166,5.677,19.786,5.579],[5.814,6.992,19.796,6.947],[7.187,8.474,22.431,8.368],[5.962,9.925,22.485,9.821]]
  for(const p of rows)run(...p)
  run(5.781,.078,5.864,9.928);run(19.831,4.075,19.85,6.936)
  run(22.506,8.35,22.518,9.804);run(21.289,2.547,21.346,7.849);run(22.453,2.186,22.391,4.819)
  // 記録時の三つの白い四脚テント。四隅のうち二か所でウェイトが手前に出る。
  for(const [x,z,angle] of [[2.461,1.714,.008],[22.951,6.239,-.005],[null,null,-0.127]]){
    const c=x===null?V(18.608,0,27.961):f.p(x,0,z)
    const dir=x===null?angle:Math.atan2(f.face.x,f.face.z)+angle
    const a=Math.cos(dir),s=Math.sin(dir)
    const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>V(c.x+1.464*(i*a+j*s),2.131,c.z+1.464*(j*a-i*s)))
    const cream=S.light.material(5,null,[.956,.932,.827])
    const fabric=S.light.material(5,null,[.857,.851,.772])
    for(let i=0;i<4;i++){
      const p=corners[i],q=corners[(i+1)%4],P=p.clone().setY(2.246),Q=q.clone().setY(2.246)
      S.metal(p.x,1.088,p.z,.037,2.173,.037,edge,dir)
      S.box(p.x,.078,p.z,.239,.154,.241,0x838580,dir)
      S.metal(p.x,1.673,p.z,.053,.093,.05,0x858685,dir)
      S.metal.bar(p,q,.033,0x817f78)
      S.metal.bar(p,c.clone().setY(2.843),.021,edge)
      const peak=c.clone().setY(2.902)
      const t=P.clone().lerp(peak,.461).setY(2.501),v=Q.clone().lerp(peak,.461).setY(2.501)
      for(const [pts,mat] of [[[p,q,Q,P],fabric],[[P,Q,v,t],cream],[[t,v,peak],cream]])sheet(S,pts.map(r=>r.toArray()),mat)
      block(p.x,p.z,p.x,p.z,.212)
    }
    S.pipe(c.x,2.906,c.z,.088,.057,.088,0x888780)
  }
}
function planting(S,block){
  // 点群の低い層から拾った芝の角と植込み。樹木の位置を外周に合わせて動かさない。
  const pad=[[20.94,28.543],[21.968,30.208],[23.271,31.274],[29.76,27.76],[31.417,26.803],[31.36,22.543],[29.788,17.172],[27.86,16.67],[26.18,17.47]]
  const surf=S.light.material(5,null,[.264,.338,.183])
  sheet(S,pad.map(([u,v])=>[u,.067,v]),surf,.074)
  const planting=thicket(S,'東側の混植',709)
  const greens=[0x65672d,0x46622e,0x344b28,0x7f8e3d,0x5c762b]
  for(let i=0;i<pad.length;i++){
    const [x,z]=pad[i],[s,t]=pad[(i+1)%pad.length]
    const l=Math.hypot(s-x,t-z)
    S.metal.bar(V(x,.073,z),V(s,.073,t),.028,0x44483c,.047)
    block(x,z,s,t,.135)
    const count=Math.ceil(l/.443)
    for(let j=0;j<count;j++){
      const k=(j+.5)/count
      const u=x+(s-x)*k+(t-z)*.284/l,v=z+(t-z)*k-(s-x)*.284/l
      const h=.248+.167*Math.sin(u*.483+v*1.832)
      planting.cluster(u,.059,v,.285,h+.103,greens,7)
    }
    const n=Math.ceil(l/1.18)
    for(let j=0;j<n;j++){
      const p=V(x+(s-x)*j/n,.071,z+(t-z)*j/n)
      const q=V(x+(s-x)*(j+1)/n,.071,z+(t-z)*(j+1)/n)
      S.pipe(p.x,.367,p.z,.041,.713,.041,edge)
      S.pipe(p.x,.098,p.z,.146,.048,.146,0x77797a)
      for(const h of [.218,.433,.648])S.metal.bar(p.clone().setY(h),q.clone().setY(h),.009,edge)
    }
  }
  planting.end()
}
function lantern(S,f,r){
  // ガラスの内側を通る光。角柱と目地の間から両側へ透け、前を歩くと奥行きが変わる。
  f.beam(f.len-1.816,2.13,.14,3.314,[6.788,5.378,3.847],6.995,1.634,[.12,-.602,.754],.216)
  r.beam(2.34,2.012,.12,4.423,[7.288,5.878,4.247],6.995,1.634,[-.12,-.602,.754],.216)
  const rear=meshBatch(S,incandescent(S.light,[1,.936,.837],1.693,.441))
  const a=f.p(f.len-3.961,0,0),b=r.p(4.627,0,0)
  const W=axis(S,a.x,a.z,a.x,b.z),D=axis(S,a.x,b.z,b.x,b.z)
  for(const J of [W,D]){
    J.put(rear,J.len*.5,1.814,-.033,J.len,3.827,.057,0xfffbea)
    for(let i=0;i<=5;i++){
      J.metal(J.len*i/5,1.843,.014,.024,3.683,.052,0xacafa9)
      J.metal(J.len*.5,.157+i*.658,.023,J.len,.013,.022,0xccccbd)
    }
    for(const s of [.228,.752]){
      J.lens(J.len*s,3.614,.889,J.len*.383,.016,.066,0xfff8d6)
    }
  }
  sheet(S,[[a.x,.035,a.z],[13.896,.035,33.952],[b.x,.035,b.z],[a.x,.035,b.z]],S.light.material(5,null,[.72,.69,.601]),.051)
  S.pipe(13.869,1.836,33.928,.247,3.71,.247,0xf3f2ef)
  S.pipe(13.869,3.592,33.928,.286,.141,.286,edge)
  for(let j=0;j<3;j++){
    const x=a.x+.775+j*.936
    S.metal.bar(V(x,.045,b.z+.314),V(x-.411,3.548,b.z+2.117),.014,edge)
    S.metal.bar(V(x,3.548,b.z+.314),V(x-.411,.045,b.z+2.117),.014,edge)
  }
  rear.add()
}
const facade=[
  [14.177,4.376,.371,1.601],[16.482,5.361,.311,1.013],[18.306,4.506,.385,1.481],
  [19.543,4.577,.308,.888],[20.871,5.145,.302,.926],[21.504,4.572,.295,.853],
  [22.687,4.691,.428,1.512],[24.336,4.53,.33,1.898],[25.494,5.211,.441,1.405],
  [17.938,8.327,.327,.929],[19.408,8.676,.291,.924],[20.372,8.422,.309,.917],
  [21.587,8.815,.381,1.568],[22.747,8.221,.301,1.817],[23.915,8.799,.371,.933],
  [24.281,6.539,.426,1.838],[25.507,6.971,.309,1.49],[23.853,9.863,.395,1.488],[25.117,10.149,.372,1.72]
]
const sidewall=[
  [.608,9.04,.348,1.444],[1.623,10.164,.366,1.051],[2.732,9.782,.358,.952],
  [4.106,8.145,.441,1.511],[5.275,8.633,.388,1.579],[6.528,8.073,.417,1.317],
  [1.644,7.009,.309,1.678],[.854,5.218,.496,1.511],[3.101,4.545,.394,1.419],
  [4.984,5.158,.317,.92],[6.361,4.672,.342,.909],[8.074,5.041,.371,.808],[10.272,4.643,.368,.935]
]
function ornament(S,f,r){
  const m=brushed(S,[1,1,1],'gloss=.29;',`
    vec3 R=reflect(-view,n);
    vec2 rd=normalize(R.xz+vec2(.0001));
    float d=dot(P.xz,rd);
    float q=d*d-dot(P.xz,P.xz)+335.*335.;
    float h=-d-sqrt(max(q,.0001));
    vec3 p=P+R*(h/max(.001,length(R.xz)));
    vec3 env=atmosphere(R)*mix(.961,.256,power);
    if(R.y<.0)env=mix(vec3(.544,.477,.451),vec3(.08,.068,.052),power);
    if(q>0.&&h>0.&&p.y>=0.&&p.y<20.2){
      float u=atan(p.z,p.x)*38.1972;
      float beam=1.-smoothstep(.031,.062+fwidth(u),abs(fract(u+.5)-.5));
      float v=fract(p.y*.283);
      float rail=1.-smoothstep(.04,.084+fwidth(v),abs(v-.52));
      env=mix(vec3(.129,.116,.114),vec3(.211,.16,.099),power)+vec3(.626,.405,.198)*max(beam,rail);
    }
    result=mix(result,env,.69)+vec3(.031,.045,.07);
  `,10)
  const plate=meshBatch(S,m)
  const rim=meshBatch(S,incandescent(S.light,[.867,.934,1],2.13,.462))
  const dark=S.light.material(5,null,[.078,.083,.082])
  const light=incandescent(S.light,[.558,.731,1.],2.07,.743)
  for(const J of [f,r]){
    const side=J===r
    for(const [u,y,w,h] of side?sidewall:facade){
      const mid=y+h*.5
      J.metal(u,mid,.043,w*.473,h*.837,.112,ink)
      J.put(rim,u,mid,.107,w+.03,h+.052,.082,0xebefff)
      J.put(plate,u,mid,.181,w,h,.099,edge)
      for(const s of [-1,1])J.beam(u+s*w*.452,mid,.135,.142,[.26,.339,.399],1.478,.354,[0,.039,-1])
    }
    J.beam(side?8.89:18.097,2.496,1.876,side?18.917:15.132,[4.681,2.027,1.317],8.11,2.181,[0,-.613,-.756],.086)
    const print=(label,x,y,w,h,mat=dark)=>{
      const obj=J.print(label,x,y,.124,w,h,.136,mat)
      obj.material[1]=light
    }
    const x=side?10.551:17.038,w=side?16.211:12.74
    J.metal(x,6.53,.143,w+.357,.133,.271,0x52585d)
    J.put(rim,x,6.495,.221,w+.246,.041,.162,0xfffbef)
    if(side){
      print('LIFE IS SPREADING INTO THE FUTURE',x,6.713,w,.701)
    }else{
      print('GUNDAM',14.71,6.7,8.127,1.27)
      J.box(21.114,7.679,.141,4.257,.611,.146,0x181c23)
      J.print('NEXT FUTURE',21.114,7.47,.221,4.01,.426,.029,light)
      print('PAVILION',21.114,6.695,4.173,.591)
      J.box(3.384,9.823,.062,3.379,.657,.086,red)
      J.box(3.378,9.823,.119,3.238,.553,.047,0xf4f3ee)
      J.print('BANDAI NAMCO',3.354,9.664,.154,3.06,.322,.022,dark)
    }
    for(let i=0;i<5;i++)J.beam(x+w*(i-2)/5,side?7.067:7.261,.214,w*.2,[1.04,1.18,1.969],1.928,.413,[0,0,-1])
  }
  plate.add();rim.add()
}

export function orbital(S,block){
  const wall=meshBatch(S,brushed(S,[1,1,1],`
    float striae=texture2D(grain,vec2((localP.x+.783*localP.z)*.456,P.y*1.48)).r;
    base*=.953+.116*striae;
    gloss=.106+.059*striae;
  `,`
    if(P.y<3.68&&power>.0){
      vec2 d=localP.xz-vec2(-9.255,46.274);
      bool east=localP.y>0.&&abs(localP.x-13.902)<.108;
      float u=east?33.965-localP.z:dot(d,vec2(.882994,-.46938))-9.928;
      float span=east?25.104/18.:16.298/12.;
      float id=round((u/span-.88)*.5)*2.;
      if((east?id>=4.:id>=0.&&id<10.)&&u>=-.5&&id<18.){
        float drop=3.685-P.y;
        float delta=abs(u-(id+.88)*span);
        float radius=.179+drop*.525;
        float penumbra=1.-smoothstep(radius*.29,radius+.127,delta);
        result*=1.-.319*power*(1.-penumbra);
        result+=power*base*vec3(.656,.517,.424)*penumbra*exp(-drop*.48)*smoothstep(.03,.442,drop);
      }
    }
    vec3 R=reflect(-view,n);
    result+=mix(atmosphere(R)*.063,vec3(.078,.092,.138)*.523,power)*(.83+sat(1.-P.y*.296)*.31);
  `))
  const glass=panes(S,[.169,.281,.269],.228)
  const f=axis(S,-9.255,46.274,13.902,33.965)
  const r=axis(S,13.902,33.965,13.902,-8.904)
  face(S,f,false,wall,glass,block)
  face(S,r,true,wall,glass,block)
  planting(S,block)
  provision(S,f,block)
  lantern(S,f,r)
  canopy(S,f,r)
  ornament(S,f,r)
  wall.add();glass.add()
}
