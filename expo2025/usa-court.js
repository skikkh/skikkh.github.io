import {within} from './ext-l-ink.js'
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {wall,edge,cs,sn,deck,door,sill,depth,lanes,signs,outside,backSeats,sideSeats} from './usa-path.js'
import {printAreas,usaPrint,tactilePrint} from './usa-print.js'

// PLATEAU の下端・キューブの切欠きは保持。二つの開き戸の上は左だけ国章の高さまで欠く。
export function openings(values){
  for(const side of [-1,1]){
    const p=(d,h)=>[side*edge(d),h,-d,4]
    function rect(a,b,lo,hi){
      const A=p(a,lo),B=p(b,lo),C=p(b,hi),D=p(a,hi)
      values.push(...A,...B,...C,...C,...D,...A)
    }
    values.push(...p(0,-.025),...p(36.053,3.977),...p(36.053,-.025))
    const a=50-sill*cs,b=50+sill*cs
    for(const [i,j,k] of [[36.053,42.36,0],[42.36,44.77,side<0?6.74:2.61],[44.77,a,0],[a,b,side<0?6.74:2.61],[b,88.25,0]]){
      rect(i,j,k?deck+k:-.025,10.622)
      if(k)rect(i,j,-.025,deck)
    }
  }
}
export const vertex=`
attribute float finish;
attribute vec3 tone;
varying vec3 P,Q,C;
varying vec2 U;
varying float kind;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 P=w.xyz;Q=position;C=tone;kind=finish;U=uv;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const fragment=air+`
varying vec3 P,Q,C;
varying vec2 U;
varying float kind;
uniform float captureFloor;
uniform sampler2D wood,grain,guide11;
float seam11(float p,float w){
 float f=max(fwidth(p),.00001);
 return (1.-smoothstep(w,w+f,abs(fract(p+.5)-.5)))*min(1.,w*2./f);
}
float seed11(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float mist11(vec2 p){
 vec2 a=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 return mix(mix(seed11(a),seed11(a+vec2(1.,0.)),t.x),
            mix(seed11(a+vec2(0.,1.)),seed11(a+1.),t.x),t.y);
}
float nebula11(vec2 p){
 float n=0.,w=.55;
 for(int j=0;j<5;j++){
   n+=w*mist11(p);
   p=mat2(1.64,-1.32,1.32,1.64)*p+vec2(4.45,9.57);
   w*=.55;
 }
 return n;
}
float stars11(vec2 p,float size){
 vec2 id=floor(p);
 float w=max(.02,length(fwidth(p))*.55);
 vec2 center=vec2(.16)+.68*vec2(seed11(id),seed11(id+63.));
 float r=size*(.31+.91*seed11(id-13.));
 return (1.-smoothstep(max(0.,r-w),r+w,length(fract(p)-center)))*min(1.,1.6*r/w);
}
void main(){
 if(P.y<captureFloor)discard;
 int k=int(kind+.5);
 vec3 normal11=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(cameraPosition-P);
 float t=max(night,smoothstep(.053,.923,after));
 float top=normal11.y;
 float face=sat(dot(normal11,eye));
 float d=-Q.z,h=Q.y-1.16;
 float a=abs(Q.x)-5.355;
 float u=.99058*(d-50.)-.13694*a;
 float v=.13694*(d-50.)+.99058*a;
 bool indoor=Q.x>0.&&v>.05;
 bool stage=Q.x<0.&&v>-.14;
 float grain11=texture2D(wood,vec2(d*.25+Q.y*1.4,Q.x*1.58)).r;
 vec3 lamp=vec3(1.,.72,.39);
 vec3 lighting=mix(vec3(.83,.88,.97)*(.71+.33*top+.18*sat(dot(normal11,sun))),vec3(.17,.19,.26)*(.84+.38*top),t);
 if(indoor){
   float bounce=exp(-.27*length(vec2(u,v-3.84)));
   float wall=max(abs(u)-3.4,v-6.4);
   lighting=mix(vec3(.88,.85,.79),vec3(.89,.71,.52),t)*(.52+.48*bounce+.28*top);
   lighting+=lamp*(.32+.38*max(0.,wall))*exp(-abs(h-1.84)*1.3);
   lighting+=vec3(.29,.35,.45)*(1.-t)*exp(-v*.59);
 }else if(stage){
   float back=exp(-abs(v-3.72)*.86);
   lighting=vec3(.59,.66,.82)*(.77+.29*top)*(1.-.55*t);
   lighting+=vec3(.39,.074,.90)*t*(.58+back);
 }else{
   lighting+=lamp*t*.59*exp(-abs(v)*.68);
   lighting+=vec3(.15,.08,.32)*t*exp(-abs(Q.x+3.)*.46);
 }
 vec3 rgb=C*lighting;
 if(indoor)rgb+=vec3(.031,.041,.059)*(.78+.41*top);
 if(stage){
   rgb+=vec3(.049,.051,.059)*(.70+.40*top)*(.95-t*.39);
   // 日中に袖口から回る光。手前の機材だけを奥の幕と分離する。
   if(k==0)rgb+=vec3(.083,.078,.072)*(1.-t)*exp(-max(0.,v-.52)*.78)*(.44+.95*(1.-face)+.47*max(0.,top));
   rgb+=t*vec3(.061,.025,.22)*exp(-abs(h-1.9)*.46);
 }
 if(k==0&&v<0.)rgb+=vec3(.026,.027,.036)*(.64+.31*face);
 float alpha=1.;
 if(k==1||k==2){
   rgb*=.68+.67*grain11;
   rgb+=vec3(.084,.072,.052)*(.78+.3*top);
   if(indoor){
     float pool=exp(-.21*length(vec2(u+.14,v-3.8)));
     rgb=(rgb+vec3(.086,.065,.039)*(.81+.26*top))*vec3(.942,.846,.743);
     rgb*=.52+.439*pool+.21*max(.0,top);
     rgb+=vec3(.23,.121,.037)*pool*max(.0,top)*pow(1.-face,2.);
   }
   if(v<0.)rgb+=vec3(.21,.136,.061)*(.65+.35*top)*(.83-.57*t);
   if(k==2){
    float row=floor(u/.126);
    float join=seam11(u/.126,.01)+seam11(v/1.57+.32*row,.002);
    float shadow=1.-.37*smoothstep(3.35,4.66,abs(u))-.26*smoothstep(6.3,7.65,v);
    rgb*=shadow*(1.-.23*join)*(.97+.04*sin(row*16.));
   }
 }else if(k==3){
   // 舞台の暗幕。上手・下手の返りと奥の襞で照度を変える。
   float pleat=sin(u*21.+.19*sin(h*1.5)+.48*cos(9.*u));
   rgb*=.66+.33*pleat;
   float sidelight=exp(-.44*abs(abs(u)-4.33));
   float overhead=exp(-abs(h-6.07));
   rgb+=t*(.83+.3*pleat)*(vec3(.23,.007,.095)*sidelight+vec3(.021,.113,.692)*overhead);
   rgb*=.81+.19*smoothstep(.91,1.21,h);
   rgb+=t*(.39+.13*pleat)*(vec3(.65,.032,.74)*exp(-abs(h-1.4)*.51)+vec3(.084,.22,1.86)*exp(-abs(h-4.66)*.63));
   float falloff=exp(-abs(v-4.37)*.42);
   rgb*=mix(1.,.53+.23*falloff,t);
 }else if(k==4)rgb=C*(1.42+.64*t)+vec3(.17,.19,.22)*face;
 else if(k==5)rgb=mix(vec3(.13,.123,.112)+C*.064,C*2.5,t);
 else if(k==6){
   rgb=texture2D(guide11,U).rgb;
   rgb=rgb*rgb*(.96-.28*t);
 }else if(k==7){
   // 昼の幕は下端ほど白く、投影中は中央上部の青い光が強い。
   vec2 paper11=(vec2(1536.,1024.)*U-vec2(1340.,657.))/vec2(180.,95.);
   float diffusion=exp(-dot(paper11-vec2(.0,.42),paper11-vec2(.0,.42))*1.15);
   float fade=.99-.089*abs(paper11.x)-.04*paper11.y;
   vec3 fabric=mix(vec3(.97,.925,.88),vec3(.91,.712,.479),smoothstep(-1.,1.,paper11.y));
   vec3 glow=vec3(.048,.312,.73)*diffusion+vec3(.012,.018,.136);
   rgb=fade*mix(fabric,texture2D(guide11,U).rgb*vec3(.38,.49,.81)+glow,t);
 }else if(k==17){
   vec2 plate=U*2.-1.;
   float rr=length(plate);
   vec2 grid=U*vec2(57.,42.);
   float mesh11=(1.-smoothstep(.19,.42,length(fract(grid)-.5)))*(1.-smoothstep(.27,.78,length(fwidth(grid))));
   rgb*=.47+.55*smoothstep(.64,.82,rr)+.37*exp(-26.*abs(rr-.789));
   rgb+=(vec3(.012,.014,.018)+.045*pow(1.-face,3.))*(1.-mesh11);
   rgb*=1.-.67*mesh11;
 }else if(k==18){
   vec3 key11=vec3(.027,.054,.1)+t*vec3(.037,.162,.638);
   float pool11=exp(-.33*u*u-.85*(v-2.14)*(v-2.14));
   float spot11=abs(abs(u)-3.93);
   rgb*=.31+.61*pool11;
   rgb+=t*(key11*pool11+vec3(.35,.024,.18)*exp(-spot11*1.24));
   rgb*=1.-.58*exp(-8.*abs(v-.54)-3.21*abs(abs(u)-1.21));
   rgb*=1.-.61*exp(-5.*abs(v-.52)-4.21*abs(abs(u)-4.12));
 }else if(k==8){
   float rim=pow(1.-face,3.);
   rgb=vec3(.12,.15,.21)+vec3(.27,.25,.23)*rim;
   float band=1.-smoothstep(.021,.055,abs(fract((h+eye.y*3.)*2.1)-.5));
   rgb+=vec3(.22,.18,.13)*band*(1.-t);
   alpha=.094+.42*rim+.082*band;
 }else if(k==9){
   // 二面以上の丸い隅の発光壁。柱の輪郭と粉状の星のみを手続き的に描く。
   vec2 p=U*2.-1.;
   float r=length(max(abs(p)*vec2(C.r,1.)-vec2(C.r-.74,.26),vec2(0.)));
   if(r>.746)discard;
   vec2 st=p*vec2(C.r,1.);
   vec2 q=st*vec2(1.14,1.47)+vec2(C.g*3.17,2.);
   float noise11=nebula11(q+vec2(.62,1.2));
   vec2 displaced=q+vec2(.86*noise11,.73*nebula11(q-3.));
   float dust=nebula11(displaced*2.33);
   float trail=nebula11(displaced*4.72);
   // 写真の青い星野と茶褐色の柱の分布。元画像の画素は保存しない。
   float u1=st.x+.94*st.y+.56*(noise11-.5);
   float plume=max(1.-smoothstep(.08,.80,abs(u1+2.28)),1.-smoothstep(.03,.53,abs(u1+.93)));
   plume*=smoothstep(-.93,-.37,.09-st.y+noise11);
   if(C.g>2.)plume=1.-smoothstep(.08,1.6,abs(st.x-.23+.65*st.y));
   float level=plume*.52+dust*.62+trail*.18-st.y*.18;
   vec3 sky11=mix(vec3(.022,.069,.17),vec3(.14,.519,.673),sat(1.64*noise11-.52));
   rgb=mix(sky11,vec3(.71,.32,.17),smoothstep(.48,.86,level));
   rgb*=.32+.87*dust+.44*trail;
   float density11=smoothstep(.24,.692,trail)*smoothstep(.19,.88,noise11);
   vec3 core11=C.g>2.?vec3(.023,.014,.019):vec3(.039,.033,.055);
   rgb=mix(core11,rgb,(.45+density11*.51)*(C.g>2.?.59:.98));
   rgb+=vec3(.34,.055,.033)*pow(smoothstep(.49,.88,trail),3.)*dust;
   rgb+=vec3(.9,.72,.52)*exp(-abs(level-.726)*14.)*.62*smoothstep(.25,.62,trail);
   rgb+=vec3(.98,.92,.84)*(smoothstep(.63,.735,r)+stars11(q*11.,.064)*1.61+stars11(q*34.,.056)*.49);
 }else if(k==10){
   float radial=length(vec2(u+.14,v-3.80));
   vec2 plane=vec2(u,v);
   float stars=stars11(plane*17.,.106)+stars11(plane*27.,.095)*.94;
   rgb+=vec3(.93,.92,1.)*stars*exp(-pow(abs(radial-2.72)*2.97,2.));
   rgb+=lamp*.197*exp(-abs(radial-1.72)*3.)+vec3(.031,.042,.063);
   rgb+=lamp*.34*exp(-abs(v-6.67)*4.)*pow(.5+.5*cos((u+3.16)*4.91),4.);
   rgb+=lamp*.34*exp(-abs(u+3.71)*4.)*pow(.5+.5*cos((v-1.92)*5.15),4.);
 }else if(k==16){
   // 鏡面内の吊り球を、天井の裏に折り返した位置で照合する。
   vec2 center=vec2(u+.14,v-3.8);
   vec2 ray=vec2(dot(eye,vec3(-.9020,0.,.4316)),dot(eye,vec3(-.4316,0.,-.9020)));
   vec2 slope11=ray/max(.065,-eye.y);
   vec2 hit=center-slope11*.366;
   // 在席者を焼き込まず、反射方向に応じて天板・カーペット・星雲の壁・球を重ねる。
   vec2 table11=center-slope11*1.59;
   vec2 rug11=center-slope11*2.54;
   float grainMirror=mist11(table11*vec2(28.,6.));
   rgb=mix(vec3(.39,.235,.121),vec3(.058,.087,.124),1.-smoothstep(.98,1.03,max(abs(rug11.x)/1.54,abs(rug11.y)/2.26)));
   float desk11=1.-smoothstep(.98,1.03,max(abs(table11.x)/.604,abs(table11.y+.126)/1.702));
   rgb=mix(rgb,vec3(.716,.419,.169)*(.72+.44*grainMirror),desk11);
   vec2 seats11=abs(table11+vec2(0.,.21))-vec2(.889,0.);
   float back11=max(abs(seats11.x),abs(fract(seats11.y*1.773)-.5)*.556);
   rgb=mix(rgb,vec3(.024,.035,.081),(1.-smoothstep(.158,.21,back11))*(1.-smoothstep(1.48,1.68,abs(seats11.y))));
   vec2 wall11=center-slope11*1.04;
   float side11=max(abs(wall11.x)/4.67,abs(wall11.y)/3.71);
   vec3 glow11=mix(vec3(.015,.042,.108),vec3(.651,.286,.129),smoothstep(.42,.87,mist11(wall11*1.9)));
   rgb=mix(rgb,glow11,smoothstep(.89,1.075,side11));
   rgb*=.66+.12*grainMirror;
   for(int i=0;i<8;i++){
     float an=float(i)*.785398+.18;
     float e=length(hit-1.441*vec2(sin(an),cos(an)));
     float leaf11=mist11(hit*54.);
     vec3 ball11=mod(float(i),2.)<.5?vec3(1.22,1.11,.84):vec3(.116,.167,.046)*(.43+1.33*leaf11);
     rgb=mix(rgb,ball11,1.-smoothstep(.161,.208,e));
   }
   float bars11=min(min(abs(center.x-center.y),abs(center.x+center.y)),min(abs(center.x),abs(center.y)));
   rgb*=.19+.81*smoothstep(.014,.032,bars11);
   rgb+=lamp*.914*smoothstep(1.641,1.72,length(center));
 }else if(k==11){
   float rim=pow(1.-face,2.);
   rgb+=vec3(.19,.23,.27)*(.27+.73*rim)+lamp*.18*abs(sin(eye.x*6.-eye.z));
 }else if(k==12){
   float leaf=mist11(vec2(Q.x+d*.69,h)*61.);
   rgb*=.38+.81*leaf+.37*mist11(vec2(Q.x+d*.41,h)*24.);
   rgb+=vec3(.091,.129,.038)*leaf*(.91+.58*top)*(.96-.54*t);
   if(!indoor){
     float pool11=exp(-2.7*abs(fract((d-55.78)*.5+.5)-.5));
     rgb+=lamp*(.077+.51*pool11)*t*exp(-abs(h)*1.11)*(.33+leaf);
     rgb*=.68+.33*smoothstep(.0,.22,h);
   }else{
     rgb+=vec3(.081,.097,.031)*smoothstep(.54,.83,leaf)*(.68+.57*top);
   }
 }else if(k==13){
   float dot11=length((vec2(1536.,1024.)*U-vec2(940.,304.))/400.);
   if(dot11>.499)discard;
   vec3 ink=texture2D(guide11,U).rgb;
   rgb=ink*vec3(1.,.94,.78)*(.72+.16*grain11+t*.34);
 }else if(k==14){
   rgb=C*lighting*(.61+.38*sin(u*7.4+.04*sin(h*6.)))*(.58+.68*grain11);
 }else if(k==15){
   float lamp11=max(0.,1.-length(U*2.-1.));
   if(lamp11<=0.)discard;
   rgb=vec3(.08,.048,.019);alpha=.39*lamp11;
 }
 gl_FragColor=vec4(haze(rgb,P),alpha);
}`

const tau=2*Math.PI,black=0x24252a,steel=0x93989b,ash=0xd7b075,blue=0x46566e,white=0xf9f6e9
// 一括描画。シェーダーの位置は全て P11 基準。横の棟と中庭で面・曲面の生成を共用する。
export function parts(parent,mat,name,point){
  const P=[],U=[],I=[],K=[],C=[]
  function vertex(p,k,color,u,v){
    P.push(...point(...p));U.push(u,v);K.push(k)
    if(Array.isArray(color))C.push(...color)
    else C.push(((color>>16)/255)**2,((color>>8&255)/255)**2,((color&255)/255)**2)
  }
  function quad(a,b,c,d,color,k=0,area){
    const i=P.length/3
    const [x,y,w,h]=area||[0,0,1536,1024]
    let j=0
    for(const p of [a,b,c,d]){
      vertex(p,k,color,(x+(j===1||j===2?w:0))/1536,1-(y+(j<2?h:0))/1024);j++
    }
    I.push(i,i+1,i+2,i,i+2,i+3)
  }
  function box(x,y,z,w,h,d,col,k=0){
    const p=(a,b,c)=>[x+w*a*.5,y+h*b*.5,z+d*c*.5]
    for(const s of [-1,1]){
      quad(p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),col,k)
      quad(p(s,-1,-1),p(s,-1,1),p(s,1,1),p(s,1,-1),col,k)
      quad(p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1),col,k)
    }
  }
  function beam(a,b,r,c,k=0,n=6){
    const dir=new T.Vector3().fromArray(b).sub(new T.Vector3(...a)).normalize()
    const e=new T.Vector3().crossVectors(dir,Math.abs(dir.y)<.95?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize()
    const f=new T.Vector3().crossVectors(dir,e)
    const at=(p,i)=>new T.Vector3(...p).addScaledVector(e,r*Math.cos(tau*i/n)).addScaledVector(f,r*Math.sin(tau*i/n)).toArray()
    const j=P.length/3
    for(let i=0;i<n;i++){
      vertex(at(a,i),k,c,0,0);vertex(at(b,i),k,c,0,1)
      const q=j+2*i,t=j+2*((i+1)%n)
      I.push(q,q+1,t,t,q+1,t+1)
      if(i>0&&i<n-1)I.push(j,q,t,j+1,t+1,q+1)
    }
  }
  function globe(x,y,z,r,c,k=0,n=10,sy=1){
    const start=P.length/3,m=n>>1
    for(let i=0;i<=m;i++){
      const a=Math.PI*i/m
      for(let j=0;j<n;j++){
        const b=tau*j/n
        vertex([x+r*Math.sin(a)*Math.cos(b),y+sy*r*Math.cos(a),z+r*Math.sin(a)*Math.sin(b)],k,c,0,0)
        const l=start+i*n+j,t=start+i*n+(j+1)%n
        if(i)I.push(l-n,t-n,l,l,t-n,t)
      }
    }
  }
  function end(){
    const g=new T.BufferGeometry()
    for(const [key,arr,size] of [['position',P,3],['finish',K,1],['uv',U,2],['tone',C,3]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
    g.setIndex(I);g.computeBoundingSphere()
    const mesh=new T.Mesh(g,mat)
    mesh.name='P11 '+name
    parent.add(mesh)
    return mesh
  }
  return {quad,box,beam,globe,end}
}

function doors(p,side){
  const {box,quad,beam}=p
  const a=-6.50
  box(a,2.59,.076,2.57,.11,.49,black)
  box(a,.022,.10,2.58,.044,.52,steel)
  for(const j of [-1,1]){
    box(a+j*1.19,1.29,.051,.12,2.58,.47,black)
    box(a+j*1.11,1.30,.68,.039,2.49,1.08,0x394454,11)
    box(a+j*1.11,1.3,1.19,.085,2.53,.061,black)
    for(let i=0;i<12;i++)box(a+j*1.077,1.081+i*.083,.68,.009,.061,1.004,0xa1a5a0)
    beam([a+j*1.022,.992,.94],[a+j*1.022,.992,1.15],.018,steel,11)
  }
  box(a,2.55,.023,2.04,.022,.04,0xffda90,4)
  if(side===-1){
    box(a,4.69,.15,2.5,4.23,.31,0x393434,14)
    quad([a-.92,3.69,-.042],[a+.92,3.69,-.042],[a+.92,5.53,-.042],[a-.92,5.53,-.042],white,13,printAreas[3])
    box(-8.88,1.39,-.046,1.037,.631,.079,black)
    quad([-9.39,1.087,-.089],[-8.37,1.087,-.089],[-8.37,1.693,-.089],[-9.39,1.693,-.089],white,6,printAreas[6])
  }
  // 扉の前の点状鋲。
  for(let i=0;i<12;i++)for(let j=0;j<4;j++)box(a+(i-5.5)*.052,.006,-.53-j*.052,.028,.012,.028,steel,11)
}

function music(p,shade){
  const {box,quad,beam}=p
  doors(p,-1)
  // 観覧は板張りの床。舞台は約半メートルの蹴込みを持つ独立の段。
  box(0,.26,2.23,9.43,.52,4.44,0x383839)
  box(0,.507,2.22,9.33,.044,4.45,0x65636a,18)
  box(0,6.795,2.18,9.43,.116,4.55,black)
  for(const j of [-1,1]){
    box(j*4.71,3.38,2.2,.09,6.78,4.53,0x28262b)
    box(j*4.57,3.57,2.57,.14,6.22,3.86,0x18171e,3)
  }
  for(let i=0;i<112;i++){
    const f=(i,y)=>[-4.65+9.30*i/112,y,4.41+.062*Math.cos(i*1.59)]
    quad(f(i,.51),f(i+1,.51),f(i+1,6.76),f(i,6.76),0x211f27,3)
  }
  // 天吊りスクリーン、上部の投影機、4灯の横バー、両袖の2灯ずつ。
  box(0,4.61,3.07,4.49,2.57,.102,black)
  quad([-2.18,3.39,3.01],[2.18,3.39,3.01],[2.18,5.83,3.01],[-2.18,5.83,3.01],white,7,printAreas[4])
  for(const i of [-1,1])beam([2.05*i,5.86,3.07],[2.05*i,6.75,3.07],.014,black)
  box(0,6.54,.68,.59,.266,.62,0x79797e)
  beam([.083,6.54,.96],[.083,6.54,1.04],.072,0x292325,11,12)
  beam([-4.51,6.51,2.15],[4.51,6.51,2.15],.039,black)
  function spot(x,z,col){
    beam([x,6.71,z],[x,6.38,z],.041,black)
    beam([x,6.42,z],[x,6.19,z-.051],.145,black,0,12)
    beam([x,6.19,z-.051],[x,6.167,z-.056],.117,col,5,12)
    for(let i=0;i<7;i++){
      const a=tau*i/7
      beam([x+.086*Math.cos(a),6.178,z+.083*Math.sin(a)-.06],[x+.086*Math.cos(a),6.136,z+.083*Math.sin(a)-.06],.019,white,5)
    }
  }
  for(const j of [-1,1]){
    for(const a of [.66,2.03])spot(j*a,2.15,0x48acff)
    for(const a of [.45,1.71])spot(j*3.98,a,0xff327f)
    box(j*4.12,.789,.49,.52,.53,.58,black)
    const bass=(a,h)=>[j*4.12+a,.789+h,.198]
    quad(bass(-.228,-.226),bass(.228,-.226),bass(.228,.226),bass(-.228,.226),0x26252a,17)
    box(j*4.12,1.84,.49,.12,1.75,.127,0x111014)
    for(let i=0;i<12;i++)box(j*4.12,1.129+i*.13,.424,.086,.109,.014,0x37363d)
    // 返しの傾いた金網と両頬。
    const x=j*1.21,at=(s,y,z)=>[x+s*.34,y,z]
    for(const s of [-1,1])quad(at(s,.53,.23),at(s,.53,.81),at(s,.68,.81),at(s,.961,.44),0x42424b)
    quad(at(-1,.53,.23),at(1,.53,.23),at(1,.961,.44),at(-1,.961,.44),0x494952,17)
    quad(at(-1,.961,.44),at(1,.961,.44),at(1,.68,.81),at(-1,.68,.81),0x16161a)
    box(x,.60,.80,.68,.14,.027,black)
    for(let i=0;i<10;i++)beam([x-.32,.689+i*.027,.811-i*.036],[x+.32,.689+i*.027,.811-i*.036],.005,0x4c4e53,0,4)
    box(x,.79,.348,.164,.089,.023,black)
    // マイクスタンドの三脚とケーブル。
    const mx=j*1.69
    for(let i=0;i<3;i++)beam([mx,.71,1.32],[mx+.28*Math.sin(i*tau/3),.537,1.32+.28*Math.cos(i*tau/3)],.014,steel)
    beam([mx,.61,1.32],[mx,1.94,1.32],.016,black)
    beam([mx,1.419,1.32],[mx,1.488,1.32],.026,0x49464b,11)
    beam([mx+.18*j,1.81,1.32],[mx-.34*j,2.07,1.31],.012,steel)
    beam([mx-.31*j,2.06,1.31],[mx-.455*j,2.106,1.31],.031,black)
    p.globe(mx-.455*j,2.106,1.31,.039,0x262331,11,8)
    for(let i=0;i<16;i++){
      const cord=t=>[j*(1.31+t*2.71),.541,.73+Math.sin(t*9)*.14]
      beam(cord(i/16),cord((i+1)/16),.009,0x141419,0,4)
    }
  }
  box(-4.466,1.64,1.85,.057,2.21,1.72,0x333036)
  for(const z of [1.45,2.25])box(-4.397,2.07,z,.045,.57,.18,0x79756c)
  for(const [x,z] of outside){
    const post=(a,b,y,r)=>beam([x+a,.006,z+b],[x+a,y,z+b],r,ash,1,5)
    box(x,1.04,z,.816,.066,.81,ash,1)
    for(const j of [-1,1]){
      for(const m of [-1,1])post(j*.316,m*.314,1.01,.043)
      box(x+j*.317,.31,z,.045,.05,.66,ash,1)
      box(x,.31,z+j*.316,.66,.05,.045,ash,1)
      const a=x+.596*j
      beam([a,.695,z],[a,.757,z],.186,ash,1,16)
      for(let i=0;i<4;i++){
        const leg=(i,h)=>[a+(.18-.07*h)*Math.cos(i*tau/4+.78),h,z+(.18-.07*h)*Math.sin(i*tau/4+.78)]
        beam(leg(i,0),leg(i,.71),.025,ash,1,5)
        beam(leg(i,.261),leg(i+1,.261),.017,ash,1,5)
      }
    }
    shade(x,z,2.49,2.16,.008)
  }
}
function queue(p,shade){
  const {box,beam,quad}=p
  for(const row of lanes){
    for(const [i,[x,z]] of row.entries()){
      beam([x,0,z],[x,.046,z],.168,black,0,14)
      beam([x,.033,z],[x,1.01,z],.032,black,0,10)
      beam([x,.916,z],[x,1.01,z],.054,black,0,10)
      shade(x,z,.55,.5,.007)
      if(i){
        const [a,b]=row[i-1]
        box((a+x)*.5,.937,(b+z)*.5,Math.abs(x-a)+.016,.052,Math.abs(z-b)+.016,black)
      }
    }
  }
  for(const [x,z,i] of signs){
    if(!i){
      box(x,1.443,z,.041,.191,.34,black)
      quad([x-.024,1.359,z-.158],[x-.024,1.359,z+.158],[x-.024,1.526,z+.158],[x-.024,1.526,z-.158],white,6,printAreas[5])
    }
    box(x,1.182,z,.042,.354,.264,black)
    // 正面側から見て右は棟の内側。
    quad([x-.023,1.024,z-.118],[x-.023,1.024,z+.118],[x-.023,1.341,z+.118],[x-.023,1.341,z-.118],white,6,printAreas[i])
  }
}
function restaurant(p,glass,shade){
  const {box,quad,beam,globe}=p
  doors(p,1)
  queue(p,shade)
  box(0,-.054,depth/2,9.46,.108,depth,ash,2)
  box(0,2.704,depth/2,9.47,.139,depth+.035,0x34333b,10)
  box(0,2.599,.133,9.39,.079,.32,black)
  box(0,1.34,depth,9.41,2.72,.088,0x292933)
  // ガラスは中央が固定。両端だけが開き、手前の出口と奥の入口に分かれる。
  for(const j of [-1,1]){
    box(j*4.72,1.34,3.86,.086,2.73,7.76,0x292933)
    box(j*4.59,1.291,-.625,.082,2.57,.086,black)
    for(const z of [-1.26,.014])box(j*4.59,1.28,z,.066,2.55,.073,black)
    for(const y of [.038,2.517])box(j*4.59,y,-.62,.058,.076,1.32,black)
    glass.quad([j*4.59,.045,-1.26],[j*4.59,.045,0],[j*4.59,2.51,0],[j*4.59,2.51,-1.26],white,8)
    beam([j*4.49,1.02,-1.16],[j*4.49,1.02,-.93],.019,steel,11)
    box(j*4.54,1.02,-1.17,.123,.042,.047,steel,11)
    for(let i=0;i<8;i++)box(j*4.58,1.14+i*.084,-.63,.031,.054,1.19,0xafb2b9)
    for(let i=0;i<12;i++)for(let m=0;m<4;m++)box(j*3.89+(i-5.5)*.052,.006,-.48-m*.052,.028,.012,.028,steel,11)
  }
  for(let i=0;i<=8;i++){
    const x=door*(i/4-1)
    box(x,1.29,.127,.052,2.59,.087,black)
    if(i<8)glass.quad([x,.069,.127],[x+door/4,.069,.127],[x+door/4,2.55,.127],[x,2.55,.127],white,8)
    beam([x,2.574,-.005],[x,2.546,-.005],.051,0xffd594,4,10)
  }
  for(const y of [.052,2.53])box(0,y,.127,door*2,.099,.088,black)
  // 窓の近くの白い受付台と、奥のサービス台。
  // ta5・ta11。入口の木目台と上端の黒い端末、台上の立札。
  box(2.27,.48,.71,1.03,.96,.62,ash,1)
  box(2.26,1.036,.65,.34,.051,.20,black)
  beam([2.26,1.06,.62],[2.26,1.22,.54],.022,steel,11)
  quad([2.099,1.129,.621],[2.42,1.129,.621],[2.42,1.271,.464],[2.099,1.271,.464],black)
  box(2.563,1.11,.67,.132,.218,.017,0xde9838)
  box(2.27,.982,.71,1.10,.048,.68,white)
  for(const x of [1.868,1.90,1.932,1.964])box(x,1.044,.58,.024,.079,.21,blue)
  // tb9 のガラス側の縦二列の案内。
  for(const x of [-2.96,-2.707])for(const h of [1.18,1.54]){
    quad([x+.114,h-.162,.104],[x-.114,h-.162,.104],[x-.114,h+.162,.104],[x+.114,h+.162,.104],white,6,printAreas[1])
  }
  box(4.054,.475,3.302,1.22,.95,1.049,0xd8cfba)
  box(4.054,.977,3.302,1.29,.062,1.104,white)
  box(4.47,1.229,3.321,.347,.465,.798,0x484752)
  box(4.292,1.233,3.32,.02,.364,.699,steel,11)
  for(let i=0;i<4;i++)beam([3.779,1.012+i*.018,3.304],[3.779,1.028+i*.018,3.304],.129,white,0,14)
  // 星雲の発光面と背もたれが角で折り返す。窓側は開ける。
  function sky(a,b,len,seed){
    quad([a[0],.969,a[1]],[b[0],.969,b[1]],[b[0],2.36,b[1]],[a[0],2.36,a[1]],[len/1.39,seed,0],9)
  }
  sky([-4.667,.40],[-4.667,7.49],7.09,1.43)
  sky([-4.52,7.662],[2.88,7.662],7.4,2.41)
  sky([4.667,7.42],[4.667,3.83],3.59,3.83)
  box(4.36,.225,5.71,.59,.45,3.50,blue)
  box(4.59,.674,5.71,.138,.57,3.50,blue)
  box(-4.36,.225,4.49,.59,.45,6.16,blue)
  box(-4.59,.674,4.49,.138,.57,6.16,blue)
  box(-.74,.224,7.36,6.63,.447,.55,blue)
  box(-.74,.676,7.59,6.63,.56,.12,blue)
  function chair(u,v,turn,high=false){
    const height=high?.716:.454
    const cs=Math.cos(turn),sn=Math.sin(turn)
    // 取材写真ta7。壁側は木の板背。長机側は低い席の背だけが紺色。
    const at=(a,h,b)=>[u+a*cs-b*sn,h,v+a*sn+b*cs]
    const woodBack=high||Math.abs(u)>2||v>6.02
    for(const a of [-1,1]){
      for(const b of [-1,1])beam(at(.188*a,.005,.187*b),at(.164*a,height,.151*b),.022,ash,1,6)
      beam(at(.164*a,height-.056,.151),at(.178*a,height+.347,.22),.021,ash,1,6)
      beam(at(.178*a,height*.56,-.166),at(.178*a,height*.56,.166),.014,ash,1,5)
    }
    if(high)beam(at(-.178,.326,-.177),at(.178,.326,-.177),.024,ash,1,6)
    box(u,height,v,.401,.056,.404,0x22273a)
    const panel=(a,h,j)=>at(a,height+h,.169+h*.16+j)
    for(const sign of [-1,1]){
      const t=sign*.017
      quad(panel(-.199,.154,t),panel(.199,.154,t),panel(.199,.351,t),panel(-.199,.351,t),woodBack?ash:0x202a45,woodBack?1:0)
      const edge=sign*.199
      quad(panel(edge,.154,-.017),panel(edge,.351,-.017),panel(edge,.351,.017),panel(edge,.154,.017),ash,1)
    }
    for(const h of [.154,.351])quad(panel(-.199,h,-.017),panel(.199,h,-.017),panel(.199,h,.017),panel(-.199,h,.017),woodBack?ash:blue,woodBack?1:0)
  }
  function table(x,z,turn){
    beam([x,.03,z],[x,.724,z],.046,white,0,8)
    box(x,.021,z,.386,.042,.386,white)
    box(x,.732,z,.71,.055,.695,ash,1)
    chair(x-.595*Math.sin(turn),z+.595*Math.cos(turn),turn)
    shade(x,z,1.7,1.6,.006)
    shade(x-.595*Math.sin(turn),z+.595*Math.cos(turn),.94,.91,.0065)
    shade(x,z,.877,.768,.007)
  }
  for(const z of [4.46,5.69,6.92])table(3.704,z,Math.PI/2)
  for(const x of backSeats)table(x,6.712,Math.PI)
  for(const z of sideSeats)table(-3.704,z,-Math.PI/2)
  box(-.16,.01,3.76,3.08,.019,4.51,0x15283e)
  for(const [z,len,h] of [[2.64,1.34,.735],[4.345,2.07,1.029]]){
    shade(-.16,z,3.06,len*1.62,.0205)
    box(-.16,h,z,1.21,.067,len,ash,1)
    for(const j of [-1,1]){
      box(-.16,h*.49,z+j*(len/2-.034),1.208,h,.067,ash,1)
      const n=h>1?4:2
      for(let i=0;i<n;i++){
        const pos=z+len*((i+.5)/n-.5)
        chair(-.16+j*.896,pos,-j*Math.PI/2,h>1)
        box(-.16+j*.414,h+.037,pos,.254,.005,.105,white)
        for(const q of [-1,1])box(-.16+j*.415,h+.042,pos+q*.021,.191,.006,.014,steel,11)
      }
    }
  }
  // 吊り球・環・鏡の見切り、四方の吹出口。
  const x=-.14,z=3.80
  beam([x,2.575,z],[x,2.64,z],1.75,steel,16,48)
  for(let i=0;i<40;i++){
    const f=t=>[x+1.441*Math.sin(t*tau/40),2.256,z+1.441*Math.cos(t*tau/40)]
    beam(f(i),f(i+1),.014,steel,11)
    const led=t=>[x+1.713*Math.sin(t*tau/40),2.558,z+1.713*Math.cos(t*tau/40)]
    beam(led(i),led(i+1),.012,0xffeac8,4)
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8+.18,b=x+1.441*Math.sin(a),c=z+1.441*Math.cos(a),r=i%2?.20:.17
    beam([b,2.292,c],[b,2.636,c],.009,steel,11)
    beam([b,2.348,c],[b,2.419,c],.038,0x766855,11)
    beam([x,2.563,z],[x+1.72*Math.sin(a-.18),2.563,z+1.72*Math.cos(a-.18)],.017,0x2a2924,11)
    globe(b,2.209,c,r,i%2?0x789a45:0xffe6b6,i%2?12:4,20)
    if(i%2)for(let j=0;j<20;j++){
      const f=t=>[b+.254*Math.sin(t*tau/20),2.204+.08*Math.sin(t*tau/20),c+.254*Math.cos(t*tau/20)]
      beam(f(j),f(j+1),.008,steel,11,4)
    }
  }
  for(const [a,b] of [[-2.78,2.26],[-2.78,5.38],[2.48,2.26],[2.48,5.38]]){
    box(a,2.603,b,.858,.054,.858,0x575863)
    box(a,2.571,b,.728,.026,.728,black)
    for(let j=0;j<29;j++)box(a,2.551,b-.305+.0217*j,.631,.014,.0075,0x686774)
  }
  for(const [a,b] of [...backSeats.map(u=>[u,6.67]),...sideSeats.map(v=>[-3.71,v])]){
    beam([a,2.425,b],[a,2.63,b],.009,black)
    globe(a,2.395,b,.066,0xffda9b,4,8)
  }
}
function garden(p,rise,mobile){
  const {quad,box,beam,globe}=p
  let seed=147
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
  for(let d=37.92;d<79;d+=2.11){
    const half=d<55?1.52:.57
    box(0,rise(d)+.008,-d,2*half,.012,.057,0xffecd0,4)
  }
  for(const j of [-1,1]){
    for(let d=55.78;d<80;d++){
      const f=(x,t)=>[x*j,rise(t)+.06,-t]
      quad(f(.756,d),f(edge(d)-.031,d),f(edge(d+1)-.031,d+1),f(.756,d+1),0x41472b,12)
      for(let i=0;i<(mobile?10:16);i++){
        const t=d+rand(),x=j*(.89+rand()*(edge(t)-1.13)),r=.145+rand()*.153,y=rise(t)+r*.61
        const c=[0x63702a,0x374922,0x657f3a,0x384627,0x6a6740][i%5]
        globe(x,y,-t,r,c,12,4,.71)
        for(let k=0;k<3;k++){
          const a=rand()*tau,dx=.12*Math.cos(a),dz=.12*Math.sin(a)
          quad([x,y,-t],[x+dx-dz*.42,y+r,-t+dz+dx*.42],[x+dx*1.75,y+r*1.24,-t+dz*1.75],[x+dx+dz*.42,y+r,-t+dz-dx*.42],k?c:0x81769a,12)
        }
      }
      if(d<77&&Math.round(d)%2===0){
        const x=j*(edge(d)*.16+.84),y=rise(d)
        beam([x,y,-d],[x,y+.24,-d],.047,black)
        globe(x,y+.25,-d,.045,0xffdd88,4,6)
      }
    }
  }
  // 現地の右手の一本と、対面の木の支柱。奥の植込みには幹を足さない。
  const h=rise(58.8)
  for(const j of [-1,1])for(const m of [-1,1]){
    beam([-2.72+j*.77,h,-58.8+m*.76],[-2.72+j*.39,h+2.93,-58.8+m*.39],.079,ash,1,5)
    box(-2.72+j*.39,h+3.01,-58.8+m*.39,.088,1.39,.088,ash,1)
    for(const y of [.946,2.64,2.80]){
      box(-2.72,h+y,-58.8+m*(y<2?.67:.45),1.623,.063,.064,ash,1)
      box(-2.72+j*(y<2?.67:.45),h+y+.058,-58.8,.064,.061,1.62,ash,1)
    }
  }
  beam([2.62,h,-58.15],[2.55,h+6.88,-58.32],.112,0x5a462f,1,11)
  for(let i=0;i<37;i++){
    const a=i*2.398,y=1.28+i*.143,r=(.98+.88*rand())*Math.sin((i+8)*Math.PI/48)
    const x=2.56+r*Math.cos(a),z=-58.26+r*Math.sin(a)
    beam([2.58,h+y,-58.29],[x,h+y+1.21,z],.036,0x53442d,1,5)
    for(let k=0;k<5;k++){
      const tx=x+.51*rand()-.24,tz=z+rand()*.58-.27,ty=h+y+1+k*.165
      globe(tx,ty,tz,.176+rand()*.285,[0x5f762a,0x798d43,0x536027][k%3],12,6,1.09)
      for(let m=0;m<8;m++){
        const p=rand()*tau,dx=.29*Math.cos(p),dz=.29*Math.sin(p)
        const b=ty+.22-rand()*.41
        quad([tx,b,tz],[tx+dx-.32*dz,b+.14,tz+dz+.32*dx],[tx+dx*1.52,b+.09,tz+dz*1.52],[tx+dx+.32*dz,b-.06,tz+dz-.32*dx],0x60762d,12)
      }
    }
  }
}
export function arcade(root,light,mobile,rise){
  const uniforms={...light.uniforms,guide11:{value:null}}
  const mat=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide})
  const clear=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,transparent:true,depthWrite:false})
  clear.forceSinglePass=true
  mat.addEventListener('dispose',()=>uniforms.guide11.value?.dispose())
  const group=new T.Group()
  group.name='P11 キューブ奥の舞台・飲食店・庭'
  root.add(group)
  const zones=[]
  const signAt=new T.Vector3(...wall(-1,-8.88,1.39,0))
  let leaves,sign
  function build(){
    const printing=uniforms.guide11.value=usaPrint()
    within(mat,'guide11',printing.image);within(clear,'guide11',printing.image)
    const gardenPart=parts(group,mat,'庭と床の照明',(x,y,z)=>[x,y,z])
    garden(gardenPart,rise,mobile)
    leaves=gardenPart.end()
    for(const side of [-1,1]){
      const point=(u,h,v)=>wall(side,u,h,v)
      const part=parts(group,mat,side>0?'飲食店の客席・照明と案内':'舞台と客席側の机',point)
      const glass=parts(group,clear,side>0?'ガラス・机の影':'立席の影',point)
      const shade=(x,z,w,d,y)=>glass.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],black,15)
      if(side<0)music(part,shade)
      else restaurant(part,glass,shade)
      zones.push([part.end(),glass.end()])
    }
  }
  const view=new T.Vector3(),forward=new T.Vector3()
  const axis=root.quaternion.clone().invert()
  return camera=>{
    view.copy(camera.position).sub(root.position).applyQuaternion(axis)
    const r=Math.hypot(view.x,view.y-3,view.z+53)
    group.visible=r<(mobile?84:112)
    if(!group.visible)return
    if(!leaves)build()
    camera.getWorldDirection(forward).applyQuaternion(axis)
    const nearby=view.distanceTo(signAt)<8
    if(nearby&&!sign){
      const detail=tactilePrint()
      const printed=new T.ShaderMaterial({uniforms:{...uniforms,guide11:{value:detail}},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide})
      printed.addEventListener('dispose',()=>detail.dispose());within(printed,'guide11',detail.image)
      const plate=parts(group,printed,'入口の触知案内図',(u,y,v)=>wall(-1,u,y,v))
      plate.quad([-9.39,1.087,-.091],[-8.37,1.087,-.091],[-8.37,1.693,-.091],[-9.39,1.693,-.091],white,6)
      sign=plate.end()
    }
    if(sign)sign.visible=nearby
    const visible=(x,z,span)=>r<17||(x-view.x)*forward.x+(3-view.y)*forward.y+(z-view.z)*forward.z> -span
    leaves.visible=visible(0,-64,28)
    for(const [i,[mesh,glass]] of zones.entries()){
      mesh.visible=visible(i?7:-6,-50,16)
      glass.visible=mesh.visible&&r<(mobile?42:66)
    }
  }
}
