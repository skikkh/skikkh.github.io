// C19とC18。共用の描画プログラムには触れず、3-36-0の既設材だけに限定。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {panels,relief} from './living-wall.js'
const wash='fixtures=facadeLight(P,n,view,base,sampleGrit);'
const ink='if(building==12.)base=ceramics(P,n,base,sampleGrit);'
export function gardenFrames(meshes,light){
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
          }else if(P.y>3.2&&P.y<11.4){
            fixtures=mix(fixtures,vec3(.141,.142,.116)*(.32+base),smoothstep(.31,.68,base.g));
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
}
