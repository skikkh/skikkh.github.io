import {attachDetail} from './detail-assets.js'
// いのちめぐる冒険 北側の積層セル。原版の面とUVを一度だけ使い、既存の投光と重ねない。
import * as T from './lib/three.module.min.js'
const spans=[[1408,1480],[1620,4538],[5146,5650]]
const label='第18便087 いのちめぐる冒険 北側の積層セル'
const coating=`

  // 設計者の写真1・23・24。北側の開いた鋼枠の隅金具と柱際の折返し。
  // 3-68-0 の面1700・1703・3181・3182を基準に正面からの距離をとる。
  vec2 cf=P.xz-vec2(-86.,84.);
  vec2 cell=vec2(dot(cf,vec2(-.98078,-.19510)),dot(cf,vec2(.19510,-.98078)));
  vec2 post=cell-vec2(1.324,15.173);
  vec2 axis=normalize(vec2(2.073,-1.539));
  float along=dot(post,axis);
  float front=dot(post,vec2(-axis.y,axis.x));
  float aa=max(.0006,.46*(fwidth(along)+fwidth(P.y)));
  if(abs(front)<.0045&&P.y>.062&&P.y<2.486&&along>-.001&&along<2.585){
   float edge=min(along,2.582-along);
   float slot=length(vec2(max(0.,abs(edge-.106)-.023),P.y-2.412));
   float plate=max(edge-.209,2.334-P.y);
   float cut=1.-smoothstep(.022-aa,.022+aa,slot);
   float joint=1.-smoothstep(.003,.003+aa,abs(plate));
   float lip=1.-smoothstep(.006,.006+aa,abs(edge-.213));
   float returnLine=1.-smoothstep(.004,.004+aa,abs(P.y-2.226));
   result*=1.-.46*joint-.21*lip-.15*returnLine;
   result=mix(result,vec3(.036,.034,.037),cut*.93);
  }

  // 設計者の写真1・12・23。開口左の面3743〜3746の菱形折板。
  vec2 panelAt=cell-vec2(-3.2512,13.1745);
  float widthAt=dot(panelAt,vec2(.99394,-.10998));
  float depthAt=dot(panelAt,vec2(.10998,.99394));
  vec2 unit=vec2(widthAt+P.y,widthAt-P.y)*4.13;
  float pixel=max(fwidth(unit.x),fwidth(unit.y));
  float folds=0.;
  if(abs(depthAt)<.004&&widthAt>=-.002&&widthAt<2.427&&P.y<2.486){
   vec2 slope=sin(6.2831853*unit);
   folds=(slope.x*.65+slope.y*.35)*(1.-smoothstep(.18,.56,pixel));
  }
  // 設計者の竣工写真 北側の夜景。下部の冷色と、白い鋼枠の内側からの暖色。
  if(power>.0001){
   vec2 q=P.xz-vec2(-86.,84.);
   float u=dot(q,vec2(-.98078,-.1951));
   float d=dot(q,vec2(.1951,-.98078));
   float height=P.y;
   float intensity=dot(base,vec3(.236,.636,.128));
   float panel=smoothstep(.17,.74,intensity);
   float inside=.62+.38*sat(-dot(n.xz,vec2(.1951,-.98078))+.54-.5*n.y);
   float low=1.-smoothstep(2.5,5.1,height);
   float amber=smoothstep(2.3,6.6,height);
   float shade=.22+.27*intensity+.131*panel;
   float warmCore=.31+.69*(1.-smoothstep(4.,13.,abs(u-1.)));
   float back=1.-smoothstep(8.8,14.5,d);
   float edge=smoothstep(-5.,2.,d);
   vec3 cold=mix(vec3(.083,.584,.732),vec3(.369,.39,.722),smoothstep(-13.,-.9,u));
   vec3 lightTone=cold*(.43+.57*low)+vec3(.831,.758,.714)*low*panel*.31;
   vec3 glow=vec3(1.39,.727,.315)*inside*warmCore*(.67+.78*back);
   // 087-B-4原 図22。上部の外壁は暗く、箱の内側と下面に暖色が回る。
   float face=smoothstep(.35,.86,dot(n.xz,vec2(.1951,-.98078)));
   float recess=back*(1.-face);
   glow*=1.-.62*face+.23*recess;
   vec3 lit=mix(lightTone,glow,amber)*shade;
   float groundHot=exp(-1.1*height)*(.23+.77*panel);
   lit+=vec3(.95,.684,.431)*.82*groundHot;
   result=mix(result,lit,power*edge*.90);
  }
  result*=1.+.34*folds;

`
export function cellCourt(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-68-0')
 if(!src||src.getObjectByName(label))return
 const {index,attributes:{position:p,uv}}=src.geometry,tex=src.material.uniforms?.tex?.value
 if(!index||!uv||!tex||!p.array||index.count<spans[spans.length-1][1]*3)return
 const I=index.array,ids=new Map(),pos=[],U=[],J=[]
 for(const [a,b] of spans)for(let j=a*3;j<b*3;j++){
  const i=I[j]
  if(!ids.has(i)){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(!(x> -98.2&&x< -69&&z>68.48&&z<95.94&&y>-.08&&y<12.54))return
   ids.set(i,pos.length/3);pos.push(x,y,z);U.push(uv.getX(i),uv.getY(i))
  }
  J.push(ids.get(i))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
 const mat=light.material(0,tex)
 const end='if(any(isnan(result))'
 if(!mat.fragmentShader.includes(end))return
 mat.fragmentShader=mat.fragmentShader.replace(end,coating+end)
 const m=new T.Mesh(g,mat);m.name=label
 for(const [a,b] of spans)for(let j=a*3;j<b*3;j+=3)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;attachDetail(src,m)
}
