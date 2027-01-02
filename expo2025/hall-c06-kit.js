// C06 専用。棟ごとの直交座標と、面・箱・丸棒の組立、材質。
import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'

// 棟の座標。u は東、v は南（来場者が奥へ進む向き）、角度は度。
export function frame(ox,oz,degrees){
  const c=Math.cos(degrees*Math.PI/180),s=Math.sin(degrees*Math.PI/180)
  return {
    ox,oz,c,s,
    // (u,v) を原点に、上から見て degrees だけ回した子の座標。
    turn:(u,v,more)=>frame(ox+u*c-v*s,oz+u*s+v*c,degrees+more),
    at:(u,y,v)=>[ox+u*c-v*s,y,oz+u*s+v*c],
    inside:(x,z)=>[(x-ox)*c+(z-oz)*s,(z-oz)*c-(x-ox)*s]
  }
}
export const site={
  F:frame(95.55,-257.62,9.2),    // 受付のテントとデッキ
  A:frame(100.93,-256.05,9.03),  // 記念撮影室 4-2
  B:frame(95.42,-246.68,9.44),   // レジェンドラウンジ 4-5
  R:frame(95.08,-234.85,18.7)    // テラスのテント
}
// 材種と区画。塗装の面だけは区画の照明で陰影が決まる。
export const M={paint:0,deck:1,turf:2,guide:3,carpet:4,metal:5,sheet:6,lamp:7,cloth:8,wall:9,sign:10,blind:11,mural:12,reed:13,film:14,gel:15}
export const Z={open:0,tent:1,lounge:2,studio:3,rest:4}

export function assembly(){
  const pos=[],nor=[],rgb=[],uv=[],idx=[]
  let F=site.F,zone=0,kind=0
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
  function vertex(p,n,k){
    pos.push(...F.at(...p))
    nor.push(n[0]*F.c-n[2]*F.s,n[1],n[0]*F.s+n[2]*F.c)
    rgb.push(...k);uv.push(kind,zone)
    return pos.length/3-1
  }
  const me={
    use(f,z,k=0){F=f;zone=z;kind=k;return me},
    kind(k){kind=k;return me},
    // 局所座標は (u,y,v)。頂点順に見て法線側を表とする。
    face(points,k,normal){
      const n=normal||unit(cross(sub(points[1],points[0]),sub(points[2],points[0])))
      const a=points.map(p=>vertex(p,n,k))
      for(let i=2;i<a.length;i++)idx.push(a[0],a[i-1],a[i])
      return me
    },
    // skip は 'u-u+y-y+v-v+' のうち見えない面。
    box(u0,u1,y0,y1,v0,v1,k,skip=''){
      const f=(id,p,n)=>{if(!skip.includes(id))me.face(p,k,n)}
      f('u-',[[u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0]],[-1,0,0])
      f('u+',[[u1,y0,v0],[u1,y1,v0],[u1,y1,v1],[u1,y0,v1]],[1,0,0])
      f('y-',[[u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1]],[0,-1,0])
      f('y+',[[u0,y1,v0],[u0,y1,v1],[u1,y1,v1],[u1,y1,v0]],[0,1,0])
      f('v-',[[u0,y0,v0],[u0,y1,v0],[u1,y1,v0],[u1,y0,v0]],[0,0,-1])
      f('v+',[[u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1]],[0,0,1])
      return me
    },
    // 2点を結ぶ角材。w は水平幅、h は直交方向の丈。
    bar(p,q,w,h,k,caps=true){
      const d=unit(sub(q,p))
      let side=Math.abs(d[1])>.999?[1,0,0]:unit(cross(d,[0,1,0]))
      const up=unit(cross(side,d))
      const c=(o,i,j)=>[0,1,2].map(t=>o[t]+side[t]*w*.5*i+up[t]*h*.5*j)
      const r=[[-1,-1],[1,-1],[1,1],[-1,1]],ns=[up.map(e=>-e),side,up,side.map(e=>-e)]
      for(let i=0;i<4;i++){
        const a=r[i],b=r[(i+1)%4]
        me.face([c(p,...a),c(p,...b),c(q,...b),c(q,...a)],k,ns[i])
      }
      if(caps){
        me.face(r.map(e=>c(p,...e)),k,d.map(e=>-e));me.face(r.map(e=>c(q,...e)),k,d)
      }
      return me
    },
    // 丸棒・円錐台。法線は曲面に沿わせる。
    rod(p,q,r0,r1,k,sides=8,caps=true){
      const d=unit(sub(q,p)),side=Math.abs(d[1])>.999?[1,0,0]:unit(cross(d,[0,1,0])),up=cross(side,d)
      const a=[],b=[]
      for(let i=0;i<sides;i++){
        const t=i/sides*Math.PI*2,n=[0,1,2].map(j=>side[j]*Math.cos(t)+up[j]*Math.sin(t))
        a.push(vertex([0,1,2].map(j=>p[j]+n[j]*r0),n,k));b.push(vertex([0,1,2].map(j=>q[j]+n[j]*r1),n,k))
      }
      for(let i=0;i<sides;i++){const j=(i+1)%sides;idx.push(a[i],b[i],a[j],b[i],b[j],a[j])}
      if(caps)for(const [o,r,n] of [[p,r0,d.map(e=>-e)],[q,r1,d]])if(r>.004)
        me.face(Array.from({length:sides},(_,i)=>{const t=i/sides*Math.PI*2;return [0,1,2].map(j=>o[j]+(side[j]*Math.cos(t)+up[j]*Math.sin(t))*r)}),k,n)
      return me
    },
    // 断面 [[横,高さ],…] を u 軸または v 軸方向へ押し出す。
    extrude(axis,profile,from,to,k,closed=true,caps=true){
      const P=(e,t)=>axis==='u'?[t,e[1],e[0]]:[e[0],e[1],t]
      const count=closed?profile.length:profile.length-1
      for(let i=0;i<count;i++){
        const a=profile[i],b=profile[(i+1)%profile.length]
        me.face([P(a,from),P(b,from),P(b,to),P(a,to)],k)
      }
      if(caps&&closed){me.face(profile.map(e=>P(e,from)),k);me.face(profile.map(e=>P(e,to)),k)}
      return me
    },
    // 縦のひだを持つ幕。f(t) は 0〜1 の横位置、g(t,h) は奥行きのふくらみ。
    drape(from,to,y0,y1,folds,depth,k,shape=(t,h)=>t,rows=1,steps=6){
      const n=folds*steps,du=to[0]-from[0],dv=to[1]-from[1],l=Math.hypot(du,dv),nx=-dv/l,nz=du/l
      const row=[]
      for(let j=0;j<=rows;j++){
        const h=j/rows,line=[]
        for(let i=0;i<=n;i++){
          const t=i/n,s=shape(t,h),w=Math.sin(t*folds*Math.PI*2)*depth,g=Math.cos(t*folds*Math.PI*2)*depth*folds*Math.PI*2/l
          const nn=unit([nx-g*du/l,0,nz-g*dv/l])
          const shadeFold=.80+.20*Math.sin(t*folds*Math.PI*2)
          line.push(vertex([from[0]+du*s+nx*w,y0+(y1-y0)*h,from[1]+dv*s+nz*w],nn,k.map(e=>e*shadeFold)))
        }
        row.push(line)
      }
      for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
        const [a,b]=[row[j],row[j+1]]
        idx.push(a[i],a[i+1],b[i],a[i+1],b[i+1],b[i])
      }
      return me
    },
    get triangles(){return idx.length/3},
    geometry(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(idx)
      g.computeBoundingSphere();g.computeBoundingBox()
      return g
    }
  }
  return me
}

// 照明。区画ごとに昼の実写の明暗へ合わせる。閉館後の夜の実写では受付のテントは暗く、
// ラウンジは灯がともり、窓と戸口の光が奥のデッキへ落ちている。撮影室の夜は未確認で暗めに保つ。
const hallLight=`
uniform float captureFloor;
const vec2 siteO=vec2(95.55,-257.62),siteU=vec2(.987136,.159881);
const vec2 roomO=vec2(95.42,-246.68),roomU=vec2(.986458,.164015);
const vec2 restO=vec2(95.08,-234.85),restU=vec2(.947210,.320613);
vec2 local(vec2 p,vec2 o,vec2 e){vec2 d=p-o;return vec2(dot(d,e),dot(d,vec2(-e.y,e.x)));}
float grit(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
// 継ぎ目。遠くでは幅に応じて平均の濃さへ寄せる。
float seam(float x,float w){
  float f=fwidth(x),d=.5-abs(fract(x)-.5);
  return mix(1.-smoothstep(w-f*.5,w+f*.5,d),w*2.,smoothstep(.22,.7,f));
}
// ラウンジの窓と戸口から外へ出る夜の光。
vec3 windowGlow(vec3 n){
  vec2 q=local(P.xz,roomO,roomU);
  float away=max(0.,-q.x),run=max(max(-q.y,q.y-9.6),0.);
  float face3=.55+.45*dot(n,normalize(vec3(roomU.x,.35,roomU.y)));
  return step(q.x,.25)*vec3(.44,.435,.375)*exp(-away*.27-run*.55)*face3;
}
void daylight(vec3 n,int zone,float late,out vec3 noon,out vec3 dark){
  float beam=lightAt(P,n)*sat(dot(n,sun));
  if(zone==0){
    noon=vec3(.375,.425,.496)*(.89+.21*n.y)+vec3(.93,.835,.691)*beam;
    dark=vec3(.205,.185,.225)*(.82+.18*n.y)+windowGlow(n);
  }else if(zone==1){
    // 膜を透けた光が上から、開いた四周の光が横から回る。
    noon=vec3(.81,.79,.725)*(.83+.15*n.y)+vec3(.80,.72,.60)*beam;
    dark=vec3(.205,.185,.215)*(.86+.14*n.y)+windowGlow(n);
  }else if(zone==2){
    vec2 q=local(P.xz,roomO,roomU);
    float lamp=.74+.10*n.y;
    float side=sat(.5-.5*dot(n.xz,roomU))*exp(-max(0.,q.x)*.36);
    float corner=smoothstep(-.12,.62,P.y-.54)*.13+.87;
    noon=(vec3(.985,1.,1.)*lamp+vec3(.37,.345,.335)*side)*corner;
    dark=vec3(.83,.835,.80)*lamp*corner;
  }else if(zone==4){
    // 飲み物の小部屋。北のガラス戸から入る光が奥へ弱まる。夜の様子は未確認で控えめに保つ。
    vec2 q=local(P.xz,restO,restU);
    float day=exp(-max(0.,q.y-21.2)*.24),front=.5-.5*dot(n.xz,vec2(-restU.y,restU.x));
    noon=vec3(.50,.505,.495)*(.86+.12*n.y)+vec3(.40,.395,.375)*day*(.35+.65*front);
    dark=vec3(.30,.30,.295)*(.86+.14*n.y);
  }else{
    noon=vec3(.965,.975,1.)*(.80+.115*n.y)*(smoothstep(-.12,.62,P.y-.54)*.1+.9);
    dark=vec3(.27,.27,.285)*(.86+.14*n.y);
  }
}
`
export function finish(light){
  return new T.ShaderMaterial({
    name:'C06 部材',uniforms:{...light.uniforms},vertexShader:floorVert,vertexColors:true,side:T.DoubleSide,
    fragmentShader:varying+air+shade+hallLight+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 face=normalize(toolNormal),v=normalize(cameraPosition-P),n=face;
  if(dot(n,v)<0.)n=-n;
  int kind=int(U.x+.5),zone=int(U.y+.5);
  float late=max(night,smoothstep(.05,.88,after));
  vec3 base=col,extra=vec3(0.);
  vec2 q=local(P.xz,siteO,siteU);
  float blur=length(fwidth(P));
  if(kind==1){
    // 溝の並ぶ樹脂木デッキ。板は南北に通る。
    float x=q.x/.145,id=floor(x),y=q.y/1.82+grit(vec2(id,3.))*.9;
    float tone=grit(vec2(id+41.,floor(y)+17.));
    base*=.93+.14*mix(.5,tone,1.-smoothstep(.04,.6,fwidth(x)));
    base*=1.-.09*seam(x*7.,.16)*(1.-smoothstep(.002,.012,blur));
    if(n.y>.5)base*=1.-.56*seam(x,.022)-.42*seam(y,.0016);
  }else if(kind==2){
    float close=1.-smoothstep(.003,.02,blur);
    base*=.90+.20*grit(floor(P.xz*61.))*(1.-smoothstep(.008,.05,blur))+.24*(grit(floor(P.xz*vec2(310.,190.)))-.4)*close;
    base*=1.-.05*seam(q.x/2.,.006);
  }else if(kind==3){
    // 30cm角の誘導用・警告用ブロック。色の濃淡ではなく突起の陰で見せる。
    vec2 t=q/.30,c=fract(t*5.)-.5;
    float r=length(c),w=max(fwidth(t.x),fwidth(t.y))*5.;
    float bump=(1.-smoothstep(.29,.29+w,r))*(1.-smoothstep(.3,.9,w));
    base*=1.+.07*bump-.16*(smoothstep(.25,.33,r)-smoothstep(.33,.43+w,r))*(1.-smoothstep(.2,.7,w));
    base*=1.-.25*max(seam(t.x,.012),seam(t.y,.012));
  }else if(kind==4){
    vec2 r=local(P.xz,roomO,roomU);
    vec2 w=floor(r*vec2(118.,150.));
    float close=1.-smoothstep(.002,.013,blur);
    base*=.92+.16*grit(floor(r*vec2(9.,47.)))*(1.-smoothstep(.01,.05,blur))+.36*(grit(w)-.42)*close;
    base*=1.-.13*max(seam(r.x*2.,.007),seam(r.y*2.,.007));
  }else if(kind==5){
    vec3 r=reflect(-v,n);
    extra=vec3(.13,.14,.15)*pow(1.-sat(dot(n,v)),3.)*(1.-.8*late)*(zone==0?1.5:1.);
    base*=.93+.14*sat(r.y);
  }else if(kind==8){
    base*=.97+.06*grit(floor(P.xy*vec2(260.,310.)+P.zz*210.))*(1.-smoothstep(.002,.012,blur));
    extra=base*.13*pow(1.-sat(dot(n,v)),2.)*(1.-.85*late);
  }else if(kind==9){
    vec2 r=local(P.xz,roomO,roomU);
    float x=(abs(dot(n.xz,roomU))>.5?r.y:r.x)/.021;
    float stripe=smoothstep(.12,.32,abs(fract(x)-.5));
    base*=1.-.055*mix(stripe,.5,smoothstep(.25,.8,fwidth(x)));
    base*=1.-.10*seam(x*.021/.92,.0018);
  }else if(kind==13){
    // すだれ。横に並ぶよしと縦の編み糸。近くでは隙間から奥が見える。
    float y=P.y/.0086,far=smoothstep(.22,.6,fwidth(y)),row=floor(y);
    float reed=abs(fract(y)-.5);
    if(far<.5&&reed>.40-.10*grit(vec2(row,floor(q.y*9.))))discard;
    base*=.80+.34*mix(grit(vec2(row,7.)),.5,far)-.26*(1.-far)*reed;
    base*=1.-.62*seam(q.y/.155,.014);
  }else if(kind==12){
    // 撮影室の西壁。上空の実写に残る帯と、正面・受付からの見えを通る円で描く。
    vec2 d=P.xz-vec2(100.93,-256.05);
    vec2 w=vec2(dot(d,vec2(-.156951,.987606)),P.y);
    float e=length(fwidth(w))*.6+.0008;
    vec3 white=vec3(.93,.93,.94),deep=vec3(.07,.305,.68),red=vec3(.86,.085,.13);
    base=mix(white,deep,1.-smoothstep(-e,e,length(w-vec2(-2.4,2.25))-3.53));
    base=mix(base,deep,1.-smoothstep(-e,e,length(w-vec2(10.35,2.5))-1.61));
    base=mix(base,red,1.-smoothstep(-e,e,min(length(w-vec2(5.12,2.95))-3.18,length(w-vec2(1.87,3.1))-.77)));
    base=mix(base,white,1.-smoothstep(-e,e,length(w-vec2(5.7,1.95))-1.));
    base=mix(base,deep,1.-smoothstep(-e,e,length(w-vec2(5.45,1.86))-.42));
    // 扉を含む北寄りの鋼板は一面の青。
    vec2 plate=abs(w-vec2(3.02,1.36))-vec2(1.40,1.36);
    base=mix(base,vec3(.095,.355,.71),1.-smoothstep(-e,e,max(plate.x,plate.y)));
    base*=1.-.22*seam((w.x-.90)/.91,.004);
  }
  else if(kind==14){
    // 太陽電池のフィルム。横に細い白線、縦に区切り線。裏からの光が少し抜ける。
    float line=max(seam(P.y/.030,.045),.8*seam((q.x+q.y)/.115,.018));
    base=mix(base,vec3(.72,.76,.76),.40*line);
    extra=(base*.16+vec3(.10,.12,.15)*pow(1.-sat(dot(n,v)),3.))*(1.-.9*late);
  }else if(kind==15){
    // 色を刷ったつやのある半透明の板。
    // 斜めに流れる色の筋。
    float run=P.y*13.+(q.x+q.y)*9.;
    base=mix(base,base.gbr,.34*smoothstep(.45,.95,grit(vec2(floor(run),3.))));
    base*=.84+.30*grit(vec2(floor(run*1.7),7.));
    extra=(base*.30+vec3(.14,.16,.19)*pow(1.-sat(dot(n,v)),3.))*(1.-.9*late);
  }
  vec3 noon,dark;
  daylight(n,zone,late,noon,dark);
  vec3 result=base*mix(noon,dark,late)+extra;
  if(kind==6){
    // テントの膜。法線は外向き。内側から見ると日を透かし、骨の近くだけ陰る。
    bool under=dot(face,v)<0.;
    float through=.655+.235*sat(dot(face,sun));
    vec3 inside=base*vec3(1.,.957,.835)*through;
    vec3 nightSheet=base*(under?vec3(.185,.162,.200):vec3(.255,.225,.282))+base*windowGlow(vec3(0.,-1.,0.))*.8;
    // 外からは空の光に、膜を抜けた淡い光が重なる。
    float sunlit=sat(dot(face,sun))*lightAt(P,face);
    vec3 outer=base*(vec3(.375,.425,.496)*(.89+.21*face.y)+vec3(.71,.64,.535)*sunlit+vec3(.20,.195,.18)*(1.-sunlit));
    result=mix(under?inside:outer,nightSheet,late);
  }else if(kind==7){
    result=base*mix(vec3(1.),zone==2?vec3(.97,.97,.94):vec3(.30,.30,.32),late);
  }else if(kind==10){
    result=base*mix(1.,.72,late);
  }else if(kind==11){
    // 日の当たるロール幕。室内側は淡く透け、外からは暗い。
    bool within=dot(n.xz,roomU)>0.;
    vec3 glow=base*vec3(.93,.90,.90)*(.79+.10*smoothstep(.6,2.5,P.y));
    result=mix(within?glow:base*vec3(.40,.375,.365),base*(within?vec3(.60,.585,.56):vec3(.60,.58,.50)),late);
  }
  gl_FragColor=vec4(haze(result,P),1.);
}`})
}
export function pane(light){
  return new T.ShaderMaterial({
    name:'C06 透明板',uniforms:{...light.uniforms},vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
    fragmentShader:varying+air+shade+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  float late=max(night,smoothstep(.05,.88,after)),f=.04+.8*pow(1.-sat(dot(n,v)),4.);
  // U.x が 1 の面は半透明の樹脂シート、0 は透明ガラス。
  vec3 sheet=col*mix(vec3(.80,.82,.83),vec3(.14,.13,.16),late);
  vec3 mirror=atmosphere(reflect(-v,n))*mix(.72,.5,late);
  vec3 result=mix(mix(col*mix(.42,.05,late),mirror,sat(f*2.2)),sheet,U.x);
  gl_FragColor=vec4(haze(result,P),mix(.085+f,.66,U.x));
}`})
}
// 掲示の面。色の頂点値は R に区画、G に自発光の割合、B に明度を入れる。
// 会場の地面は大きな三角形なので、人の目の高さで奥行きがずれ、2cm上の人工芝が負けて消えていた。
// 床に寝た面だけ、見える位置は変えずに奥行きを約3cm分だけ手前にする。
const floorVert=vert.replace(/\}\s*$/,'  if(position.y<.06&&toolNormal.y>.9)gl_Position.z-=.007;\n}')
export function printed(light,sheet){
  return new T.ShaderMaterial({
    name:'C06 掲示',uniforms:{...light.uniforms,sheet:{value:sheet}},vertexShader:vert,vertexColors:true,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    fragmentShader:varying+air+shade+hallLight+`
uniform sampler2D sheet;
void main(){
  if(P.y<captureFloor)discard;
  vec4 ink=texture2D(sheet,U);
  if(ink.a<.42)discard;
  vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  float late=max(night,smoothstep(.05,.88,after));
  vec3 noon,dark;
  daylight(n,int(col.r*8.+.5),late,noon,dark);
  vec3 base=ink.rgb/max(ink.a,.5)*col.b;
  vec3 result=base*mix(mix(noon,dark,late),vec3(mix(.94,int(col.r*8.+.5)==2?.84:.16,late)),col.g);
  gl_FragColor=vec4(haze(result,P),1.);
}`})
}
