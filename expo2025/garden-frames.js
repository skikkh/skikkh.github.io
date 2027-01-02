// C19とC18。共用の描画プログラムには触れず、3-36-0の既設材だけに限定。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {panels,relief} from './living-wall.js'
const wash='fixtures=facadeLight(P,n,view,base,sampleGrit);'
const ink='if(building==12.)base=ceramics(P,n,base,sampleGrit);'
export function gardenFrames(meshes,light,mobile=false,low=[]){
 const m=meshes.find(o=>o.userData.label==='3-36-0')
 const mat=m?.material,geo=m?.geometry
 if(!mat?.defines?.FACADES||geo?.index.count!==45886*3||geo.attributes.onShell||!mat.fragmentShader.includes(wash)||!mat.fragmentShader.includes(ink))return
 const {position,uv,venue}=geo.attributes,n=position.count,index=geo.index.array
 const total=n+panels.length*407
 const xyz=new Float32Array(total*3),tex=new Float32Array(total*2)
 const met=new Uint8Array(total),flower=new Uint8Array(total)
 xyz.set(position.array);tex.set(uv.array);met.set(venue.array)
 const inds=new (total>65535?Uint32Array:Uint16Array)(index.length+panels.length*(720-2)*3)
 const levels=atob(relief)
 let b=n,c=0,rel=0
 const bars=[]
 const at=v=>new T.Vector3().fromBufferAttribute(position,v)
 // living-wall.jsの面番号は昇順。各面で15区画を探索し直さない。
 let cursor=0
 for(let k=0;k<index.length;k+=3){
  if(panels[cursor]!==k/3){
   inds[c++]=index[k];inds[c++]=index[k+1];inds[c++]=index[k+2];continue
  }
  cursor++
  const ids=Array.from(index.subarray(k,k+6))
  if(ids.some(q=>venue.array[q]!==18))return
  const byX=(i,j)=>position.getZ(i)-position.getZ(j)
  ids.sort((i,j)=>position.getY(i)-position.getY(j))
  const low=ids.filter(i=>position.getY(i)-position.getY(ids[0])<.02).sort(byX)
  const high=ids.filter(i=>position.getY(i)-position.getY(ids[0])>6.9).sort(byX)
  if(low.length<2||high.length<2)return
  const L=low[0],R=low.at(-1),U=high[0],V=high.at(-1)
  const l=at(L),r=at(R),s=at(U),t=at(V)
  const normal=r.clone().sub(l).cross(s.clone().sub(l)).normalize()
  if(normal.x>-.75||normal.z<.63)return
  bars.push({mid:l.clone().lerp(r,.5),normal})
  const interpolate=(q,z,x,y)=>q+(z-q)*x+y
  for(let j=0;j<=36;j++)for(let i=0;i<=10;i++){
   const x=i*.1,y=j/36,d=i>0&&i<10&&j>0&&j<36?levels.charCodeAt(rel++)*.01:0
   for(let a=0;a<3;a++){
    const bot=l.getComponent(a)*(1-x)+r.getComponent(a)*x
    const top=s.getComponent(a)*(1-x)+t.getComponent(a)*x
    xyz[b*3+a]=interpolate(bot,top,y,d*normal.getComponent(a))
   }
   for(let a=0;a<2;a++){
    const p=uv.array
    const bot=p[2*L+a]*(1-x)+p[2*R+a]*x
    const top=p[2*U+a]*(1-x)+p[2*V+a]*x
    tex[b*2+a]=bot*(1-y)+top*y
   }
   met[b]=18;flower[b]=1
   if(i&&j){
    inds[c++]=b-12;inds[c++]=b-11;inds[c++]=b
    inds[c++]=b-12;inds[c++]=b;inds[c++]=b-1
   }
   b++
  }
  k+=3
 }
 if(c!==inds.length||rel!==levels.length||b!==total)return
 geo.setIndex(new T.BufferAttribute(inds,1))
 geo.setAttribute('position',new T.BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.BufferAttribute(tex,2))
 geo.setAttribute('venue',new T.BufferAttribute(met,1))
 geo.setAttribute('onShell',new T.BufferAttribute(flower,1))
 geo.computeBoundingSphere()
 mat.uniforms.shellMode.value=1
 const local=`
        vec2 uz=P.xz-vec2(-209.40152,-210.07834);
        float uzD=dot(uz,vec2(-.7075223,-.706691));
        float uzX=dot(uz,vec2(-.706691,.7075223));`
 mat.fragmentShader=mat.fragmentShader.replace(ink,ink+local+`
        if(building==18.){
          if(emitter>.5){
            // 白枠の内側の暗い面に濃淡を残す。照明や距離で色を切り替えない。
            float c19Green=(1.-smoothstep(.32,.56,max(base.r,base.b)))*smoothstep(.025,.115,base.g);
            float c19Shade=smoothstep(-.024,.071,base.g-base.r);
            // 壁の横軸と高さをほぼ直交させ、遠景の葉と同じ位置の濃淡を使う。
            vec3 c19Grain=texture2D(grain,P.xz*.70+P.yy*vec2(-.54,.45)).rgb;
            float c19Tone=c19Grain.g>0.?dot(c19Grain-vec3(.466,.548,.715),vec3(1.12,1.36,.52)):0.;
            vec3 c19Leaf=base*mix(vec3(.97,1.07,.84),vec3(.87,1.23,.74),c19Shade);
            base=mix(base,c19Leaf*(1.+clamp(c19Tone,-.57,.70)),c19Green);
          }else if(n.y>.99&&(abs(P.y-8.605)<.003||abs(P.y-9.59)<.002)){
            // 主面と北西の上段の赤・青の帯。淡色地と吹抜けを塗りつぶさない。
            float c19Red=smoothstep(.064,.21,base.r-max(base.g,base.b));
            float c19Blue=smoothstep(.045,.17,base.b-base.r)*smoothstep(.017,.085,base.b-base.g);
            base*=vec3(1.01,.61,.63)*c19Red+vec3(.72,.88,1.)*c19Blue+vec3(1.-c19Red-c19Blue);
          }
        }
        // 前列の杉丸柱9本。下端と梁の取合いに接触陰、柱の木口方向に沿う反射。
        if(building==17.&&P.y>=4.736&&P.y<=11.18&&uzD>-.33&&uzD<.01&&uzX> -12.59&&uzX<3.01){
          float i=floor((uzX+13.38)/1.91);
          vec2 ctr=i<.5?vec2(-12.43,-.171):i<1.5?vec2(-10.55,-.160):
            i<2.5?vec2(-8.599,-.158):i<3.5?vec2(-6.712,-.153):
            i<4.5?vec2(-4.788,-.161):i<5.5?vec2(-2.888,-.145):
            i<6.5?vec2(-.984,-.145):i<7.5?vec2(.933,-.145):vec2(2.847,-.144);
          vec2 localPost=vec2(uzX,uzD)-ctr;
          if(abs(length(localPost)-.1455)<.006&&abs(n.y)<.2){
            float endGap=min(P.y-4.737,11.179-P.y);
            float glancing=pow(1.-clamp(abs(dot(n,view)),0.,1.),3.);
            // ルフトの柱近景。まっすぐな木目は柱の長手に、隣り合う丸柱で位相をずらす。
            vec2 tangentPost=normalize(localPost);
            vec2 fibre=vec2(dot(tangentPost,vec2(.142,.063))*5.7+i*.33,P.y*.177+i*.71);
            float streak=texture2D(grain,fibre).r-.5;
            base*=vec3(1.027,1.,.956)*(1.+.19*streak);
            base*=1.-.19*(1.-smoothstep(.0,.136,endGap))+.037*glancing;
          }
        }
        if(building==17.&&abs(uzD)<.008&&P.y<4.74&&P.y>.15&&uzX> -13.43&&uzX<3.63){
          vec2 unit=vec2(uzX/.205,(P.y-.15)/.04);
          float width=max(.008,dist*.00188/max(.19,abs(dot(n,view))));
          unit.x+=.5*mod(floor(unit.y),2.);
          vec2 gap=abs(fract(unit+.5)-.5)*vec2(.205,.04);
          float edge=1.-smoothstep(.0003,width,min(gap.x,gap.y));
          base*=1.-edge*.48*min(1.,.006/width)*(1.-smoothstep(.011,.029,width));
        }`).replace(wash,wash+local+`
        if(building==18.){
          if(emitter>.5){
            // 両端に向かって高くなっている横照明の取付高を15区画の下辺から近似。
            float along=dot(P.xz-vec2(-226.49,-162.245),vec2(.657609,.753357));
            float sill=3.26+max(0.,max((along-7.75)*.0905,(-along-6.56)*.061));
            float washUp=.202+.568*exp(-.285*max(0.,P.y-sill-.237));
            washUp*=.80+.20*abs(dot(n.xz,vec2(-.753357,.657609)));
            float leaf=smoothstep(.036,.316,base.g+.136*base.r);
            float blur=smoothstep(8.,31.,dist);
            leaf=mix(leaf,.183+.291*leaf,blur*.86);
            fixtures=vec3(1.28,1.04,.32)*washUp*(.034+.923*leaf);
          }else if(P.y>3.2&&P.y<11.4||P.y<=3.2&&n.z<-.25&&abs(n.y)<.35&&P.x<-221.6&&P.z<-168.){ // 裏の壁は床まで同じ板。1階だけ正面の店の灯りを受けて光っていた
            fixtures=mix(fixtures,vec3(.141,.142,.116)*(.32+base),max(smoothstep(.31,.68,base.g),P.z<-168.&&n.z<-.25||P.z<-176.&&P.x>-224.5?1.:0.));
          }else if(P.y<3.3){
            vec2 rel=P.xz-vec2(-236.74,-149.19);
            float u=dot(rel,vec2(.657609,.753357));
            float d=dot(rel,vec2(-.753357,.657609));
            if(d< -15.58&&d> -20.48&&u< -2.735&&u> -4.89){
              float strip=exp(-8.*abs(u+2.89));
              fixtures=base*vec3(.319,.119,.084)+vec3(.44,.398,.338)*strip;
            }
          }
        }else if(building==17.&&P.y<4.74&&P.y>.13&&abs(uzD)<.01){
          fixtures=base*vec3(.617,.465,.322)*(.43+1.3*exp(-.94*(P.y-.15)));
        }`)
 mat.needsUpdate=true
 const pieces=[]
 function part(mid,n,w,h,d,r,g,b){
  const matrix=new T.Matrix4().makeRotationY(Math.atan2(n.x,n.z))
  matrix.scale(new T.Vector3(w,h,d)).setPosition(mid)
  pieces.push([matrix,r,g,b])
 }
 // 昼の竣工写真の下端の横材。発光部は植栽側のみ、歩道には向けない。
 for(const {mid,normal}of bars){
  mid.y+=.237
  part(mid.clone().addScaledVector(normal,.131),normal,1.43,.055,.071,.29,.32,.34)
  part(mid.clone().addScaledVector(normal,.097),normal,1.34,.037,.011,1.16,.843,.326)
  mid.y-=.044
  // 中央受けは旧位置の外端162mmを保ち、52mm空いていた奥を測量面まで延長。
  part(mid.clone().addScaledVector(normal,.080),normal,.049,.108,.164,.252,.264,.248)
 }
 const s=new T.Vector3(.657609,0,.753357),d=new T.Vector3(-.753357,0,.657609)
 for(let j=0;j<16;j++){
  const q=new T.Vector3(-236.74,.56+j*.15,-149.19).addScaledVector(s,-2.899).addScaledVector(d,-15.899-.3*j)
  part(q,s,.026,.079,.055,1.76,1.64,1.55)
 }
 const uzN=new T.Vector3(-.7075223,0,-.706691)
 const foot=new T.Vector3(-209.40152,.171,-210.07834).addScaledVector(new T.Vector3(-.706691,0,.7075223),-4.90)
 part(foot.clone().addScaledVector(uzN,.054),uzN,17.02,.044,.076,.256,.221,.18)
 part(foot.clone().addScaledVector(uzN,.045).setY(.194),uzN,16.99,.006,.021,1.57,1.19,.71)
 const material=new T.ShaderMaterial({uniforms:{...light.uniforms},vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
   if(P.y<captureFloor)discard;
   float lit=step(1.,col.r);
   float edge=.68+.32*max(0.,dot(normalize(toolNormal),sun));
   vec3 day=mix(col,vec3(.61,.618,.627),lit)*edge;
   gl_FragColor=vec4(haze(mix(day,mix(col*.23,col,lit),max(after,night)),P),1.);
 }`})
 const item=new T.InstancedMesh(new T.BoxGeometry(),material,pieces.length)
 pieces.forEach(([m,r,g,b],i)=>{item.setMatrixAt(i,m);item.setColorAt(i,new T.Color(r,g,b))})
 item.name='第14便 044 042 植栽の横照明・階段灯・壁際'
 item.userData.group=36
 meshes.push(item)
 c19Exterior(meshes,light,mobile,low,bars,xyz,n,levels,position,index)
}

// C19。高詳細面、遠景面、下端と上端の実高、白い枠の内縁（各区画の左下原点、cm）。
// 区画は北西から並ぶ。奥行きの元表は面番号順なので並べ替えない。
const c19Windows=[
 [5458,0,3.508,10.604,[[[189,334],[189,15],[91,15],[120,310]],[[189,350],[122,327],[159,695],[189,694]],[[144,695],[129,548],[15,572],[15,695]],[[127,533],[87,131],[15,152],[15,557]],[[15,136],[86,116],[76,15],[15,15]]]],
 [5251,580,3.382,10.815,[[[86,728],[189,728],[189,403],[120,419]],[[164,15],[122,403],[189,387],[189,15]],[[130,184],[149,15],[15,15],[15,155]],[[86,592],[129,199],[15,170],[15,568]],[[15,728],[71,728],[84,608],[15,584]]]],
 [5409,596,3.256,11.054,[[[62,765],[189,765],[189,614],[80,580]],[[82,564],[189,598],[189,198],[121,177]],[[137,15],[122,161],[189,182],[189,15]],[[122,15],[15,15],[15,376],[87,366]],[[85,382],[15,391],[15,765],[47,765]]]],
 [5795,767,3.256,11.305,[[[83,790],[189,790],[189,413],[119,432]],[[161,15],[121,416],[189,397],[189,15]],[[15,15],[15,163],[128,191],[146,15]],[[87,597],[127,206],[15,178],[15,577]],[[68,790],[86,612],[15,593],[15,790]]]],
 [5450,771,3.257,11.305,[[[189,389],[189,15],[88,15],[118,370]],[[120,386],[154,790],[189,790],[189,405]],[[139,790],[124,609],[15,639],[15,790]],[[122,594],[89,198],[15,222],[15,623]],[[15,206],[87,182],[73,15],[15,15]]]],
 [6687,775,3.257,11.305,[[[116,433],[77,790],[189,790],[189,415]],[[163,15],[118,417],[189,399],[189,15]],[[128,192],[148,15],[15,15],[15,159]],[[82,600],[126,207],[15,175],[15,572]],[[61,790],[81,616],[15,588],[15,790]]]],
 [5267,779,3.257,11.305,[[[117,368],[189,389],[189,15],[82,15]],[[189,405],[118,384],[159,790],[189,790]],[[143,790],[126,613],[15,641],[15,790]],[[124,597],[85,200],[15,221],[15,625]],[[15,205],[84,185],[67,15],[15,15]]]],
 [5833,783,3.257,11.305,[[[81,195],[189,164],[189,15],[67,15]],[[113,603],[189,580],[189,180],[82,211]],[[115,619],[128,790],[189,790],[189,596]],[[113,790],[85,434],[15,414],[15,790]],[[15,15],[15,398],[84,418],[52,15]]]],
 [5636,787,3.257,11.305,[[[77,790],[189,790],[189,413],[117,434]],[[163,15],[118,418],[189,397],[189,15]],[[15,15],[15,166],[128,192],[148,15]],[[83,598],[127,207],[15,181],[15,581]],[[15,790],[62,790],[82,613],[15,597]]]],
 [6622,791,3.257,11.306,[[[84,790],[189,790],[189,411],[119,432]],[[159,15],[120,416],[189,395],[189,15]],[[15,15],[15,151],[126,195],[144,15]],[[90,571],[125,211],[15,167],[15,538]],[[69,790],[89,587],[15,555],[15,790]]]],
 [6480,765,3.437,11.306,[[[87,15],[119,392],[189,410],[189,15]],[[189,425],[121,409],[152,772],[189,772]],[[15,772],[136,772],[122,603],[15,635]],[[121,588],[88,200],[15,222],[15,619]],[[15,206],[86,184],[72,15],[15,15]]]],
 [6758,747,3.626,11.306,[[[82,753],[189,753],[189,373],[117,400]],[[155,15],[119,383],[189,356],[189,15]],[[15,15],[15,124],[126,159],[140,15]],[[85,568],[124,174],[15,140],[15,541]],[[15,753],[67,753],[83,583],[15,557]]]],
 [5966,751,3.815,11.306,[[[189,389],[189,15],[78,15],[117,367]],[[189,734],[189,405],[119,383],[158,734]],[[142,734],[129,609],[15,633],[15,734]],[[127,594],[81,173],[15,196],[15,618]],[[15,180],[79,157],[63,15],[15,15]]]],
 [6494,755,3.996,11.306,[[[84,716],[189,716],[189,345],[114,364]],[[143,15],[115,347],[189,330],[189,15]],[[15,15],[15,114],[117,140],[128,15]],[[84,527],[116,155],[15,129],[15,505]],[[15,716],[69,716],[83,542],[15,521]]]],
 [5970,759,4.189,11.306,[[[80,696],[189,697],[189,319],[116,343]],[[189,303],[189,15],[150,15],[118,327]],[[126,104],[135,15],[15,15],[15,76]],[[85,496],[124,119],[15,92],[15,472]],[[15,696],[65,697],[83,512],[15,488]]]]
]

// 近景と遠景で共通の色・照明。各段階とも追加分全体を一組にまとめる。
// uv は下端灯が当たる部位と照度の係数。画像を追加しない。
function c19Batch(){
 const xyz=[],rgb=[],uv=[],idx=[]
 function vertex(x,y,z,tone,scale=1,side=0,height=0){
  const k=xyz.length/3
  xyz.push(x,y,z)
  for(let j=0;j<3;j++)rgb.push(Math.min(255,Math.round(tone[j]*scale)))
  uv.push(side,side?Math.round(255*(.202+.568*Math.exp(-.285*Math.max(0,height-.237)))):0)
  return k
 }
 function finish(meshes,light,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Uint8BufferAttribute(uv,2,true))
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
  g.setIndex(idx)
  g.computeBoundingSphere()
  const mat=new T.ShaderMaterial({uniforms:{...light.uniforms},side:T.DoubleSide,vertexColors:true,vertexShader:vert,fragmentShader:varying+air+`
   uniform float captureFloor;
   uniform sampler2D grain;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 face=normalize(cross(dFdx(P),dFdy(P)));
    float incidence=max(0.,dot(face,sun));
    vec3 albedo=col;
    bool leafSurface=U.x>.75||(U.x<.2&&col.g>max(col.r+.034,col.b+.01));
    if(leafSurface){
     // 既に常駐する表面の濃淡を近・遠の共通座標で読む。画像の複製なし。
     vec2 coord=U.x>.75?P.xz*.70+P.yy*vec2(-.54,.45):P.xz*1.18+P.yy*vec2(.64,-.97);
     vec3 c19Grain=texture2D(grain,coord).rgb;
     float tone=c19Grain.g>0.?dot(c19Grain-vec3(.466,.548,.715),vec3(1.12,1.36,.52)):0.;
     albedo*=1.+clamp(tone,-.57,.70);
    }
    vec3 day=albedo*(.73+.35*incidence+.10*max(0.,face.y));
    vec3 lit=albedo*vec3(.29,.28,.27);
    if(leafSurface&&U.x<.05)lit+=albedo*vec3(.48,.39,.22)*(.75+.25*abs(face.y));
    // 夜の植え床は腰掛け・背壁にも黄白色の反射が出る。
    if(U.x>.05&&U.x<.2){
     // 竣工夜景に見える5か所の照り返し。位置は両縁の折点からの逆投影。
     vec2 q=P.xz-vec2(-217.254,-148.734);
     float u=dot(q,vec2(.8674,.4975)),v=dot(q,vec2(-.4975,.8674));
     float du=min(min(abs(u+4.20),abs(u+2.15)),min(abs(u-.27),min(abs(u-2.42),abs(u-3.98))));
     float wash=exp(-5.5*du*du-2.8*v*v-3.*abs(P.y-.53));
     lit+=col*vec3(.22,.176,.08)+vec3(1.15,.82,.19)*wash*(.44+.63*col.g);
    }
    if(U.x>.2){
     float leaf=smoothstep(.036,.316,albedo.g+.136*albedo.r);
     float density=mix(leaf,.183+.291*leaf,.86*smoothstep(8.,31.,length(cameraPosition-P)));
     lit+=vec3(1.28,1.04,.32)*U.y*(.034+.923*density)*mix(.21,.92,step(.75,U.x));
    }
    gl_FragColor=vec4(haze(mix(day,lit,max(after,night)),P),1.);
   }`})
  const m=new T.Mesh(g,mat)
  m.name=name
  m.userData.group=36
  meshes.push(m)
 }
 return {vertex,idx,finish}
}

function c19Source(low){
 return low.find(m=>m.userData.group===36&&m.userData.label==='2-1-0'&&
  m.geometry.index?.count===957*3&&m.geometry.attributes.position.count===(m.geometry.userData.c19Sills?1141:1111)&&m.geometry.attributes.venue)?.geometry
}

// 遠景は元の15面のうち下端より下だけを元画像に残す。白枠と植栽が同じ平面を二度覆わない。
export function c19Distant(low,light){
 const g=c19Source(low)
 if(!g||g.userData.c19Sills)return
 const {position:p,uv,venue}=g.attributes,ix=g.index.array.slice(),n=p.count
 const pos=new Float32Array(3*(n+30)),tex=new Float32Array(2*(n+30)),ids=new Uint8Array(n+30)
 pos.set(p.array);tex.set(uv.array);ids.set(venue.array)
 const {vertex,idx,finish}=c19Batch()
 let next=n
 for(const [,face,y0,y1,holes] of c19Windows){
  const a=face*3,quad=[...new Set(ix.subarray(a,a+6))]
  if(quad.length!==4||quad.some(i=>venue.getX(i)!==18))return
  quad.sort((i,j)=>p.getZ(i)-p.getZ(j))
  const floor=quad.filter(i=>p.getY(i)<0),top=quad.filter(i=>p.getY(i)>10)
  if(floor.length!==2||top.length!==2)return
  const sill=[]
  for(let side=0;side<2;side++){
   const i=floor[side],j=top[side],v=next++,f=(y0-p.getY(i))/(p.getY(j)-p.getY(i))
   for(let k=0;k<3;k++)pos[3*v+k]=T.MathUtils.lerp(pos[3*i+k],pos[3*j+k],f)
   for(let k=0;k<2;k++)tex[2*v+k]=T.MathUtils.lerp(tex[2*i+k],tex[2*j+k],f)
   ids[v]=18;sill.push(v)
   for(let k=a;k<a+6;k++)if(ix[k]===j)ix[k]=v
  }
  const h=(y1-y0)*100,W=204.3
  const vector=([x,y])=>new T.Vector2(x,y)
  const frame=[[0,0],[W,0],[W,h],[0,h]].map(vector),inner=holes.map(q=>q.map(vector))
  const put=({x,y},tone,side)=>{
   const lerp=(a,b,t)=>a+(b-a)*t
   const edge=(list,k)=>lerp(pos[3*list[0]+k],pos[3*list[1]+k],x/W)
   const at=k=>lerp(edge(sill,k),edge(top,k),y/h)
   return vertex(at(0),at(1),at(2),tone,1,side,at(1)-y0)
  }
  const tris=T.ShapeUtils.triangulateShape(frame,inner)
  if(tris.length!==30&&tris.length!==32)return
  const rim=frame.concat(...inner).map(t=>put(t,[222,224,216],128))
  for(const [a,b,c] of tris)idx.push(rim[a],rim[b],rim[c])
  for(const q of inner){
   const v=q.map(t=>put(t,[53,61,33],255))
   idx.push(v[0],v[1],v[2],v[0],v[2],v[3])
  }
 }
 g.setIndex(new T.BufferAttribute(ix,1))
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('uv',new T.BufferAttribute(tex,2))
 g.setAttribute('venue',new T.BufferAttribute(ids,1))
 g.userData.c19Sills=true
 c19South({vertex,idx})
 finish(low,light,'C19 遠景・緑壁と白枠・南の植え床')
}

// G06。06OC95881・82の段差。長手 u と広場向き v は seedbed.js と共通。
// 腰掛けと背面の縁は植え床の境界。手前の舗装を基準に座面0.45m、奥の天端1.20m。
function c19South({vertex,idx}){
 const cast=[194,192,185],edge=[174,173,169],dark=[37,49,21],olive=[67,91,39],tips=[107,132,40]
 const put=(u,v,y,color,f)=>vertex(-217.254+.8674*u-.4975*v,y,-148.734+.4975*u+.8674*v,color,f,32)
 function strip(profiles,green){
  let last
  for(const row of profiles){
   const [u,a,b,h]=row
   const top=row[6],sunlit=row[7]
   const section=green?
    [[a,-.008,dark,.68],[a,row[4]*.79,dark,1],[b,row[5]*.91,olive,1],
     [b+(h-b)*.56,top,tips,.45+.55*sunlit],[b+(h-b)*.89,top*.915,tips,.39+.53*sunlit],
     [h,top*.757,olive,.53+.35*sunlit],[h,-.008,dark,.63]]:
    [[a,-.012,edge,.67],[a,h,cast,.95],[b,h,cast,1],[b,-.012,edge,.72]]
   const q=section.map(([v,y,color,f])=>put(u,v,y,color,f))
   if(last)for(let i=1;i<q.length;i++)idx.push(last[i-1],q[i-1],last[i],last[i],q[i-1],q[i])
   // 両端を閉じる。下面は既設の舗装に接する。
   if(!last||row===profiles.at(-1))for(let j=2;j<q.length;j++)idx.push(q[0],q[j-1],q[j])
   last=q
  }
 }
 strip([[-4.53,1.04,1.08,.45],[-4.1,.83,1.14,.45],[-3.55,.57,1.16,.45],[-2.75,.26,1.22,.45],
  [-1,.25,1.29,.45],[3.45,.22,1.29,.45],[3.95,.315,1.11,.45],[4.65,.53,1.08,.45],[5.28,.99,1.07,.45]])
 strip([[-5.53,-.61,-.435,.085],[-4.7,-.61,-.435,1.12],[-4.46,-.61,-.435,1.2],
  [5.18,-.61,-.435,1.2],[5.43,-.61,-.435,1.11],[6.25,-.61,-.435,.08]])
 // 約50cmごとの有色点の横断分布（u中央値、vの5・50・95百分位、比高25・50百分位）。
 const measured=[
  [-4.62,-0.01,0.08,0.17,0.45,0.52],
  [-4.17,-0.27,-0.03,0.14,0.6,0.6],
  [-3.78,-0.33,-0.15,0.15,0.6,0.75],
  [-3.21,-0.36,-0.17,0.12,0.6,0.6],
  [-2.76,-0.34,-0.18,0.09,0.6,0.75],
  [-2.27,-0.34,-0.19,0.1,0.45,0.6],
  [-1.77,-0.36,-0.19,0.09,0.45,0.6],
  [-1.24,-0.31,-0.14,0.1,0.6,0.75],
  [-0.78,-0.33,-0.11,0.12,0.6,0.75],
  [-0.23,-0.35,-0.13,0.11,0.6,0.75],
  [0.25,-0.35,-0.1,0.13,0.6,0.75],
  [0.75,-0.36,-0.13,0.08,0.6,0.75],
  [1.23,-0.35,-0.16,0.1,0.6,0.6],
  [1.76,-0.36,-0.17,0.12,0.6,0.6],
  [2.24,-0.34,-0.12,0.14,0.6,0.75],
  [2.79,-0.35,-0.14,0.1,0.6,0.75],
  [3.25,-0.36,-0.15,0.12,0.6,0.75],
  [3.77,-0.35,-0.17,0.13,0.6,0.75],
  [4.27,-0.34,-0.11,0.12,0.6,0.75],
  [4.73,-0.34,-0.14,0.12,0.6,0.75],
  [5.26,-0.36,-0.11,0.13,0.6,0.75],
  [5.65,-0.29,-0.03,0.15,0.49,0.75]
 ]
 // 竣工夜景と昼の来場写真で見える手前の丸い刈込み。長手位置、頂部、半幅の近似。
 // 同じ下葉の手前だけを起伏に沿わせる。床の幅・端・奥の高さは測量断面から補間。
 const crests=[[-3.49,0.58,0.225],[-2.78,0.58,0.205],[-2.26,0.59,0.193],[-1.67,0.64,0.215],[-1.1,0.63,0.204],[-0.53,0.63,0.191],[0.05,0.64,0.2],[0.66,0.68,0.213],[1.19,0.65,0.196],[1.76,0.64,0.18],[2.29,0.63,0.177],[3,0.65,0.19],[3.54,0.58,0.19]]
 const steps=measured.map(r=>r[0])
 for(const [u,,w] of crests)for(const k of [-1,-.67,0,.67,1]){
  const x=u+k*w
  if(!steps.some(s=>Math.abs(s-x)<.009))steps.push(x)
 }
 let i=1
 const rows=[]
 for(const u of steps.sort((a,b)=>a-b)){
  while(measured[i][0]<u)i++
  const lo=measured[i-1],hi=measured[i],t=(u-lo[0])/(hi[0]-lo[0])
  const row=lo.map((v,j)=>v+t*(hi[j]-v))
  const base=row[4]*.77
  let top=base,sunlit=0
  for(const [x,y,w] of crests){
   const d=(u-x)/w
   if(Math.abs(d)>=1)continue
   sunlit=Math.sqrt(1-d*d)
   top=base+(y-base)*sunlit
   break
  }
  rows.push([...row,top,sunlit])
 }
 strip(rows,true)
}

// 白枠の各辺からの最小距離。穴の内側は時計回り、cm単位。
function c19Clear(poly,x,y){
 let d=Infinity
 for(let i=0;i<4;i++){
  const [a,b]=poly[i],[u,v]=poly[(i+1)%4],dx=u-a,dy=v-b
  d=Math.min(d,((x-a)*dy-(y-b)*dx)/Math.hypot(dx,dy))
 }
 return d
}

function c19Foliage(batch,mobile,bars,xyz,n,levels){
 const {vertex,idx}=batch
 for(const [face,,y0,y1,holes] of c19Windows){
  const j=panels.indexOf(face),{normal:v}=bars[j],start=n+407*j
  const level=(x,y)=>x>0&&x<10&&y>0&&y<36?levels.charCodeAt(315*j+(y-1)*9+x-1):0
  for(let row=2;row<36;row++)for(let col=1;col<=9;col++){
   const depth=level(col,row)
   if(depth<(mobile?17:8))continue
   const rise=(y1-y0)*row/36
   if(rise<.37)continue
   // 陽性格子から周囲の低い方へ。支持部と白枠の近くは葉先を縮める。
   let room=0
   for(const hole of holes)room=Math.max(room,c19Clear(hole,20.43*col,100*rise))
   if(room<5.5)continue
   const off=3*(start+11*row+col)
   const across=level(col-1,row)-level(col+1,row)
   const slope=level(col,row-1)-level(col,row+1)
   const cross=level(col-1,row-1)-level(col+1,row+1)
   const sign=Math.sign(across||cross||slope||1)
   const len=Math.min(rise-.328,.01*room-.030,.063+.0035*depth)
   const tilt=Math.atan2(slope-.36*cross-5,sign*(7+.44*Math.abs(across)))
   const a=Math.cos(tilt)*len,b=Math.sin(tilt)*len
   // 起伏の疎密で葉裏と葉先を分ける。白い斜材や地板は暗く塗らない。
   const crowd=(level(col-1,row)+level(col+1,row)+level(col,row-1)+level(col,row+1))/80
   const tone=[33+1.82*depth+13*(1-crowd),48+1.92*depth+17*crowd,21+1.07*depth]
   const put=(s,h,d,f)=>vertex(xyz[off]+s*v.z+d*v.x,xyz[off+1]+h,xyz[off+2]-s*v.x+d*v.z,tone,f,255,rise+h)
   const root=put(0,0,-.009,.65)
   const tip=put(a,b,.014,1.06)
   const left=put(.49*a-.31*b,.49*b+.31*a,.022,.95)
   idx.push(root,left,tip)
   const right=put(.52*a+.25*b,.52*b-.25*a,.011,.79)
   idx.push(root,tip,right)
   if(!mobile){
    // 由来が同じ格子に収まる折り返し。単純な板葉の輪郭を分ける。
    const side=put(.11*a-.8*b,.11*b+.8*a,.028,1.12)
    idx.push(root,side,left)
   }
  }
 }
}

// 主屋根の折返しと立上り。遠景と近景で同時に表示せず、元の遠景形状の頂点を近景の床に合わせる。
// 白い折返し、赤い上部、淡色の筐体を近景の航空画像とリング上の実写で区別。
function c19Roof(batch,low){
 const g=c19Source(low)
 if(!g)return
 const {position:p,venue}=g.attributes,index=g.index.array
 const {vertex,idx}=batch
 const red=[213,41,45],white=[236,239,239],pale=[171,182,189]
 for(let j=75*3;j<388*3;j++)if(venue.getX(index[j])!==18||p.getY(index[j])<8.33)return
 for(let j=75;j<388;j++){
  const tone=(j>=116&&j<=125)||(j>=136&&j<=145)||j>=318?red:j<=115||(j>=221&&j<=302)?white:pale
  for(let k=0;k<3;k++){
   const i=index[3*j+k],h=p.getY(i)
   idx.push(vertex(p.getX(i)-.11,h+.263,p.getZ(i)+.111,tone,h<8.4?.61:1))
  }
 }
}

// G01～05。支柱と斜材の高さ別の投影を避ける。各群は点群で支持された領域の表現。X,Z,縁までの余裕を除いた半径,相対高（m）。
const c19Beds=[
 [[-228.62,-169.51,0.5,1.5],[-229.32,-169.81,0.34,1.05],[-230.22,-169.4,0.33,1.43],[-228.82,-170.41,0.5,1.35],[-229.23,-171.31,0.5,1.65],[-230.02,-170.31,0.37,1.35],[-230.32,-169.9,0.17,1.35],[-228.71,-168.91,0.13,1.09],[-229.91,-168.61,0.35,0.6],[-229.11,-168.71,0.14,0.6],[-230.41,-168.6,0.14,0.6],[-230.31,-168.1,0.13,0.75],[-230.41,-168.9,0.16,0.45],[-229.41,-168.61,0.19,0.75]],
 [[-228.18,-164.22,0.35,1.5],[-228.38,-163.82,0.18,0.6],[-228.08,-163.72,0.13,0.6],[-228.29,-164.72,0.14,1.8],[-228.89,-164.51,0.23,0.3],[-228.58,-164.02,0.15,1.05]],
 [[-216.02,-153.79,0.15,1.65],[-215.32,-153,0.17,1.2],[-217.22,-154.48,0.24,1.35],[-217.12,-153.58,0.25,1.5],[-216.62,-154.29,0.12,1.35],[-217.22,-154.08,0.12,1.2],[-215.62,-153.39,0.2,1.05],[-216.12,-153.19,0.16,1.09],[-216.72,-153.39,0.2,1.5],[-217.53,-154.88,0.25,1.2],[-215.82,-153.09,0.14,1.2],[-214.72,-152.9,0.15,1.5],[-216.42,-153.29,0.18,1.2],[-215.02,-152.9,0.15,1.35],[-214.31,-152.7,0.12,1.65],[-217.73,-155.18,0.13,0.78]],
 [[-223.55,-159.15,0.16,0.43],[-225.27,-161.34,0.31,0.88],[-224.77,-161.64,0.31,0.88],[-224.16,-160.74,0.43,0.88],[-224.87,-162.04,0.12,1.18],[-223.56,-160.05,0.39,0.73],[-225.57,-161.93,0.38,1.03],[-222.55,-159.35,0.35,0.58],[-223.96,-159.64,0.19,0.43],[-222.85,-159.05,0.15,0.58],[-224.86,-160.84,0.28,0.43],[-223.16,-159.45,0.29,0.38],[-223.75,-159.34,0.14,0.43],[-222.15,-158.85,0.27,0.43],[-223.15,-158.85,0.13,0.54],[-224.56,-160.34,0.19,0.13],[-224.16,-160.04,0.28,0.36]],
 [[-224.27,-162.14,0.19,0.19],[-224.07,-161.84,0.14,0.34]]
]
// 北西の白い縁。面番号、区間内の位置、斜面からの比高（m）。
const c19Arc=[[6695,[[0.12,0.29],[0.34,0.36],[0.64,0.26],[0.82,0.24]]],[5288,[[0.18,0.32],[0.44,0.24],[0.6,0.24],[0.84,0.25]]],[6595,[[0.16,0.27],[0.4,0.12],[0.64,0.15]]],[6005,[[0.12,0.11]]],[5844,[[0.34,0.31]]],[6066,[[0.38,0.4]]],[5780,[[0.59,0.18]]],[6691,[[0.65,0.36],[0.88,0.4]]],[6209,[[0.15,0.26],[0.3,0.31],[0.64,0.17],[0.88,0.29]]],[5281,[[0.47,0.32],[0.56,0.26]]]]

function c19BedsAndArc(batch,mobile,position,index){
 const {vertex,idx}=batch
 function clump(x,y,z,r,height,arc=false){
  const h=Math.min(height,4.2*r),branches=arc?(mobile?3:5):(mobile?5:8)
  const phase=Math.atan2(z+164,x+222)+height
  const root=vertex(x,y-.009,z,[33,45,17])
  // 植え床の上面全体を塗らず、測量した株の内側だけ地際の暗い下葉をつなぐ。
  if(!arc){
   const center=vertex(x,y+Math.min(.092,.21*h),z,[31,54,15])
   for(let k=0;k<branches;k++){
    // 赤い上段は根元のすぐ脇に柱があるため、元の幅を保つ。
    const a=phase+Math.PI*2*k/branches,w=r*((y>.7 ? .72 : .88)+.06*Math.cos(3*a))
    vertex(x+Math.cos(a)*w,y+.008,z+Math.sin(a)*w,[50,66,26])
    idx.push(center,center+1+k,center+1+(k+1)%branches)
   }
  }
  for(let k=0;k<branches;k++){
   const t=(k+.5)/branches,angle=phase+k*2.39996
   const dx=Math.cos(angle),dz=Math.sin(angle)
   const shape=.09+.54*t,top=h*(1-.47*t*t)
   const tone=[44+39*t,75+22*t,24+11*t]
   // 主枝と両側の葉。枝幅、側枝、葉先を合わせても半径 r の内側。
   const put=(u,v,f,l)=>vertex(x+r*(dx*u-dz*v),y+top*f,z+r*(dz*u+dx*v),tone,l)
   const left=put(.34*shape,-.078,.36,.53),right=put(.34*shape,.078,.36,.64)
   const tip=put(shape,0,1,1.11)
   idx.push(root,left,right,left,tip,right)
   // 実写で株の下半分を隠す葉群。ひとつの頂部に集めず、枝の途中から左右へ張る。
   // 上の葉先へ長い三角形を伸ばさず、株元と中段の葉を別々に折る。
   const low=put(.75,.13,.14,.48),side=put(.58,-.39,.25,.87)
   const wing=put(.37,.63,.28,.84),fold=put(.63,.35,.32,1.06)
   const crest=put(.51,-.33,.48+.09*t,.98),base=put(.63,-.29,.019,.47)
   idx.push(root,low,side,root,base,side,base,side,low,left,side,right,side,low,right,
    low,wing,right,right,wing,fold,left,crest,side,right,left,crest)
   for(let j=0;j<(mobile?3:5);j++){
    const f=1-(mobile ? .19 : .132)*j,dir=j%2?1:-1
    const u=shape*f,v=(.22+.26*f)*dir
    const a=j?put(u,0,f,.77):tip
    const b=put(u+.33,v,f-.091,1.04)
    const c=put(u+.014,.88*v,f-.015,.82)
    idx.push(a,b,c)
    if(!mobile)idx.push(a,put(u+.25,.23*v,f-.138,.68),b)
   }
  }
 }
 const heights=[.452,.452,.453,.772,1.76]
 c19Beds.forEach((bed,i)=>{for(const [x,z,r,h] of bed)clump(x,heights[i],z,r,h)})
 let last
 for(const [face,parts] of c19Arc){
  const q=[...new Set(index.subarray(face*3,face*3+6))].map(i=>new T.Vector3().fromBufferAttribute(position,i))
  q.sort((a,b)=>a.x-b.x)
  const a=q[1].lerp(q[0],.56),b=q[3].lerp(q[2],.56)
  // 497-3・4の斜面は株の隙間にも低い葉が続く。各折点を斜面上に取り、外の白い縁を残す。
  const band=(t,h)=>{
   const p=a.clone().lerp(b,t)
   const q=[vertex(p.x+.009,p.y-.006,p.z-.109,[35,49,23]),
    vertex(p.x,p.y+.58*h,p.z,[66,92,38]),
    vertex(p.x-.009,p.y-.006,p.z+.109,[31,51,19])]
   if(last)for(let i=0;i<2;i++)idx.push(last[i],q[i],q[i+1],last[i],q[i+1],last[i+1])
   last=q
  }
  if(!last)band(.035,parts[0][1]*.6)
  for(const [t,h] of parts){
   band(t,h)
   const center=a.clone().lerp(b,t)
   clump(center.x,center.y,center.z,.14,h,true)
  }
  band(face===5281?.965:1,parts.at(-1)[1]*.74)
 }
}

function c19Exterior(meshes,light,mobile,low,bars,xyz,n,levels,position,index){
 const batch=c19Batch()
 c19Foliage(batch,mobile,bars,xyz,n,levels)
 c19Roof(batch,low)
 c19BedsAndArc(batch,mobile,position,index)
 c19South(batch)
 batch.finish(meshes,light,'C19 緑壁・屋根立上り・段の植栽・南の植え床')
}
