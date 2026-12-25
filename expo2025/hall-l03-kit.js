// L03の部材を一つの面群にまとめる。色は頂点、uvは[仕上げの種別, 壁に沿う長さ]。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {site} from './wind-forms.js'
import {ring,bp,stageCentre,lobby} from './hall-l03-plan.js'
export const FLAT=0,GLOW=1,DECK=2,CONCRETE=3,GABION=4,RIB=5,CARD=6,CLOTH=7,SLAT=8,PAPER=9,SKY=11,SKIN=12
export const hex=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255]
export function builder(){
 const pos=[],rgb=[],uv=[],ix=[]
 function face(points,color,kind=FLAT,s){
  const j=pos.length/3,c=typeof color==='number'?hex(color):color
  points.forEach(([a,b,y],i)=>{pos.push(...site(a,b,y));rgb.push(...(Array.isArray(c[0])?c[i]:c));uv.push(kind,s?.[i]??0);if(i>1)ix.push(j,j+i-1,j+i)})
 }
 const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
 // 平面線に沿う壁。y0,y1は数値か位置の関数。
 function wall(line,y0,y1,color,kind=FLAT,offset=0){
  const f=v=>typeof v==='function'?v:()=>v,lo=f(y0),hi=f(y1);let s=offset
  for(let i=1;i<line.length;i++){
   const p=line[i-1],q=line[i],l=len(p,q)
   face([[...p,lo(p,i-1)],[...q,lo(q,i)],[...q,hi(q,i)],[...p,hi(p,i-1)]],color,kind,[s,s+l,s+l,s]);s+=l
  }
  return s
 }
 // 水平な箱。中心線p→q、幅w、高さy0〜y1。
 function box(p,q,w,y0,y1,color,kind=FLAT,lid=color){
  const l=len(p,q)||1,n=[(p[1]-q[1])/l*w/2,(q[0]-p[0])/l*w/2]
  const v=[[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]],[q[0]-n[0],q[1]-n[1]],[p[0]-n[0],p[1]-n[1]]]
  wall([...v,v[0]],y0,y1,color,kind)
  face(v.map(k=>[...k,y1]),lid,kind===RIB||kind===GABION?FLAT:kind);if(y0>.02)face(v.map(k=>[...k,y0]),color,kind===RIB||kind===GABION?FLAT:kind)
 }
 const centre=([a,b],d,t)=>[a+d*Math.cos(t),b+d*Math.sin(t)]
 function block(c,t,w,d,y0,y1,color,kind,lid){box(centre(c,-w/2,t),centre(c,w/2,t),d,y0,y1,color,kind,lid)}
 function round(c,r0,r1,y0,y1,color,n=12,kind=FLAT,lid=color){
  const at=(i,r)=>centre(c,r,i/n*Math.PI*2)
  for(let i=0;i<n;i++)face([[...at(i,r0),y0],[...at(i+1,r0),y0],[...at(i+1,r1),y1],[...at(i,r1),y1]],color,kind,[i*r0*6.283/n,(i+1)*r0*6.283/n,(i+1)*r0*6.283/n,i*r0*6.283/n])
  if(lid!==null)face(Array.from({length:n},(_,i)=>[...at(i,r1),y1]),lid,kind===RIB?FLAT:kind)
 }
 // 任意の二点を結ぶ細い角棒。端点は[a,b,y]。
 function rod(p,q,w,color,kind=FLAT){
  const v=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(v.lengthSq()<1e-8)return
  const one=v.clone().cross(Math.abs(v.z)>.9*v.length()?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).setLength(w/2),two=one.clone().cross(v).setLength(w/2)
  const at=(k,i)=>{const e=[[1,1],[1,-1],[-1,-1],[-1,1]][i%4];return [0,1,2].map(j=>k[j]+one.getComponent(j)*e[0]+two.getComponent(j)*e[1])}
  for(let i=0;i<4;i++)face([at(p,i),at(q,i),at(q,i+1),at(p,i+1)],color,kind)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
  return g
 }
 return {face,wall,box,block,round,rod,geometry,centre,get count(){return ix.length/3}}
}
const v2=([a,b])=>`vec2(${a.toFixed(4)},${b.toFixed(4)})`
// 室ごとの明るさ。BPと前室は常時点灯。ステージとTE3は屋根のある半屋外で、昼は中庭側から光が入る。
const lighting=`
 vec2 siteAt(vec3 p){vec2 r=p.xz-vec2(-579.94689,-680.955632);return vec2(dot(r,vec2(.83082827,.55652887)),dot(r,vec2(-.55652887,.83082827)));}
 vec3 roomLight(vec3 p,vec3 n,float on){
  vec2 q=siteAt(p);
  vec2 N=vec2(dot(n.xz,vec2(.83082827,.55652887)),dot(n.xz,vec2(-.55652887,.83082827)));
  float show=1.-smoothstep(${(bp.shell+.05).toFixed(2)},${(bp.shell+.12).toFixed(2)},distance(q,${v2(bp.c)}));
  float hall=(1.-smoothstep(3.7,4.0,distance(q,${v2(lobby.c)})))*step(.02,max(dot(q-vec2(-.47,73.167),vec2(-.6077,.7942)),-dot(q-vec2(-.47,73.167),vec2(.7942,.6077))));
  float indoor=max(show,hall);
  float up=n.y*.5+.5;
  vec3 lamp=mix(vec3(.985,.975,.945),vec3(1.01,.985,.93),show)*(.79+.17*up);
  // 展示パネルの上端の丸い灯具から下へ落ちる光。
  float rim=smoothstep(${(bp.wall-1.1).toFixed(2)},${(bp.wall-.2).toFixed(2)},distance(q,${v2(bp.c)}))*show;
  lamp+=vec3(.10,.095,.08)*rim*exp(-1.7*(p.y-1.75)*(p.y-1.75));
  vec2 open=normalize(vec2(.12,-1.));
  float reach=exp(-.16*max(0.,q.y-68.3));
  float sky=(.60+.30*sat(dot(N,open))+.19*up)*(.62+.55*reach);
  sky+=.12*smoothstep(3.7,5.2,p.y);
  vec3 day=vec3(.955,.985,1.02)*sky*mix(1.,.72,dusk*(1.-on))*(1.-.14*rain);
  float pool=.5+.5*exp(-.11*dot(q-${v2(stageCentre)},q-${v2(stageCentre)}));
  vec3 evening=vec3(1.,.905,.77)*(.27+.30*up*pool+.15*sat(-N.y)*pool);
  return mix(mix(day,evening,on),lamp,indoor);
 }
 float hash(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float field(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
`
export function material(light,{map=null,transparent=false,body='',uniforms={},side=T.DoubleSide}={}){
 const m=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side,transparent,depthWrite:!transparent,
  uniforms:{...light.uniforms,map:{value:map},...uniforms},
  fragmentShader:varying+air+`
  uniform float captureFloor;uniform sampler2D map;`+lighting+`
  void main(){
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
   if(dot(n,eye)<0.)n=-n;
   float on=max(night,after),alpha=1.;
   vec3 tint=col;
  `+body+`
   gl_FragColor=vec4(haze(tint,P),alpha);
  }`})
 return m
}
export const surface=light=>material(light,{body:`
   int kind=int(U.x+.5);float s=U.y;vec2 q=siteAt(P);
   vec3 lit=roomLight(P,n,on);
   float px=max(length(fwidth(P)),.0005);
   if(kind==1){tint=col*(1.25+.3*on);}
   else{
    if(kind==2&&distance(q,${v2(ring.c)})<${ring.inner.toFixed(2)}){kind=3;tint=vec3(.505,.52,.53);}
    if(kind==2){
     // 幅145mmの樹脂木材を環状に張る。継手は列ごとにずらす。
     vec2 r=q-${v2(ring.c)};float d=length(r),k=floor(d/.148),e=abs(fract(d/.148)-.5)*.148;
     float run=atan(r.x,r.y)*d,j=run/1.92+hash(vec2(k,3.))*.99;
     float gap=1.-smoothstep(.0705-px*.6,.0735,e);
     float butt=smoothstep(.0015,.0045+px,min(fract(j),1.-fract(j))*1.92);
     float far=smoothstep(.012,.05,px);
     tint*=(.88+.2*hash(vec2(k,floor(j))))*mix(mix(.42,1.,gap)*mix(.62,1.,butt),.94,far);
     tint*=.965+.07*field(vec2(run*3.,d*90.));
    }else if(kind==3){
     float m=field(q*1.7)*.55+field(q*5.3+7.)*.3+field(q*31.)*.15;
     tint*=.86+.25*m;
     vec3 mirror=reflect(-eye,n);float gloss=pow(1.-sat(dot(n,eye)),4.);
     tint+=vec3(.21,.235,.26)*gloss*(1.-.72*on)*lit;
    }else if(kind==4){
     vec2 w=vec2(s,P.y)*8.33,fw=max(fwidth(w),vec2(.001));
     vec2 lattice=abs(fract(w+.5)-.5);
     vec2 wire=mix(clamp((.032-lattice)/fw+.5,0.,1.)*min(vec2(1.),.064/fw),vec2(.064),smoothstep(.1,.31,fw));
     vec2 g=w*vec2(.86,1.04),cell=floor(g),sub=fract(g);float a=4.,b=4.,tone=.5;
     for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
      vec2 o=vec2(float(x),float(y));float h=hash(cell+o),h2=hash(cell+o+17.3);vec2 dl=o+.1+.8*vec2(h,h2)-sub;float dd=dot(dl,dl);
      if(dd<a){b=a;a=dd;tone=h2;}else b=min(b,dd);
     }
     float f=smoothstep(.003,.19,b-a),far=smoothstep(.09,.4,max(fw.x,fw.y));
     tint*=mix((.38+f*.62)*(.66+.62*tone)*(1.08-.4*a),.82,far);
     // 石の隙間から抜ける外光。KOMPAS 09・10と会期中の写真の細かな白点。
     tint+=vec3(.62,.7,.78)*(1.-on)*step(.977,tone)*(1.-f)*(1.-far)*.7;
     tint=mix(tint,vec3(.34,.35,.36),.7*max(wire.x,wire.y));
    }else if(kind==5){
     float r=s/.052,w=fwidth(r),h=.5+.5*cos(6.2832*r);
     tint*=mix(.66+.47*h,.9,smoothstep(.22,.7,w));
    }else if(kind==6){
     tint*=.93+.12*field(q*22.+P.y*17.);
     tint*=.76+.24*smoothstep(.0,.55,P.y+.12);
    }else if(kind==7){
     tint*=.93+.12*sat(-n.y)+.05*sat(n.y);lit=mix(lit,vec3(1.03,1.02,1.),.6);
    }else if(kind==8){
     float r=s/.0125,w=fwidth(r);
     tint*=mix(.72+.38*smoothstep(.12,.3,abs(fract(r)-.5)),.96,smoothstep(.2,.7,w));
    }else if(kind==9){
     tint*=.965+.05*field(vec2(s*34.,P.y*38.))+.028*field(vec2(s*9.,P.y*11.));
    }else if(kind==11){
     // 波形の透光板。昼は外光、夜は室内の反射だけ。
     float r=s/.032,w=fwidth(r);
     tint=mix(vec3(.80,.86,.905),vec3(.93,.72,.61),dusk*(1.-on))*mix(.9+.1*cos(6.2832*r),.95,smoothstep(.2,.7,w));
     tint=mix(tint,vec3(.105,.105,.12),on);lit=vec3(1.);
    }else if(kind==12){
     tint*=.9+.13*sat((P.y-4.2)/2.8);
    }
    tint*=lit;
   }`})
// 印刷と画面。colのrが1を超える面は自発光、gが0の面は背景なしの切り抜き文字。
export const print=(light,map)=>material(light,{map,body:`
   vec4 t=texture2D(map,U);
   if(col.g<.5&&t.a<.35)discard;
   vec3 lit=roomLight(P,n,on);
   float glow=step(1.01,col.r);
   tint=t.rgb*mix(lit,vec3(1.08),glow);`})
export const glass=light=>material(light,{transparent:true,body:`
   float edge=pow(1.-sat(dot(n,eye)),3.);
   tint=mix(mix(vec3(.64,.72,.77),vec3(.72,.56,.44),dusk),vec3(.13,.135,.15),on);
   alpha=.075+.42*edge;`})
