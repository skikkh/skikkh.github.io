// E08 協会団体向け資料 p.30 の長軸を u、待機列側を v とする。平面と高さの推定は調査/接続.md。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {attachDetail,releaseChildren} from './detail-assets.js'

const X=369.945,Z=-31.466,S=.431,C=Math.sqrt(1-S*S),F=.074,H=4.574,pi=Math.PI
const world=(u,y,v)=>[X+S*u-C*v,y,Z+C*u+S*v]
const local=(x,z)=>[S*(x-X)+C*(z-Z),-C*(x-X)+S*(z-Z)]
const garden=(x,y,z)=>{const [u,v]=local(x,z);return [u,y,v]}
const rise=[17.22,18.88,-3.1,6.5],down=[-13.33,-10.87,3.65,11.55]
// 往路の壁芯。受け取り通路から待機室の広がり、前方のプレショーへ。
const arrival=[[3.83,18.6],[6.88,18.6],[6.88,13.1],[7.81,12.1],[7.81,2.3],[10.82,2.3],[10.82,5.4],[8.04,5.4],[8.04,13.9],[12,12.96],[15.68,11.43],[19.44,8.2],[19.44,6.5],[18.88,6.5],[17.22,6.5],[17.22,5.4],[14.25,5.4],[14.25,-1.54],[5.26,-1.54],[5.26,11.68],[3.83,13.06]]
const returning=[[-13.33,3.65],[-10.87,3.65],[-10.87,1.13],[-9.2,1.13],[-9.2,5.1],[-5.84,5.1],[-5.84,12.55],[-9.98,12.55],[-9.98,14.77],[-5.88,15.42],[-.06,15.42],[-.06,18.6],[3.04,18.6],[3.04,12.06],[4.7,12.06],[4.7,7.14],[-3.53,7.14],[-3.53,-2.37],[-13.33,-2.37]]
const gallery=[[18.88,-3.1],[17.22,-3.1],[17.22,6.51],[15.25,8.2],[12.55,9.8],[8.4,11.86],[4,12.75],[-3.22,13.18],[-3.22,9.8],[-7.94,9.8],[-7.94,1.81],[-7.94,-1.81],[-7.94,-9.64],[-3.3,-9.64],[-3.3,-13.17],[4.15,-12.32],[9.8,-10.65],[14.62,-8.3],[17.58,-6.35],[18.88,-4.85]]
const luminous=[[-7.94,-1.81],[-7.94,1.81],[-7.94,12.76],[-10.87,12.76],[-11.17,12.76],[-12.97,12.76],[-13.33,12.76],[-15.73,11.39],[-19.39,8.68],[-22.42,4.5],[-22.42,-4.44],[-19.41,-8.32],[-15.3,-11.1],[-8,-13.28]]
const portals=[ [0,13],[0,11],[0,10],[0] ]
const rooms=[arrival,returning,gallery,luminous]
const columns=[[351.166,7.763],[356.04,7.238],[359.35,6.84],[362.63,6.7],[351.07,4.02],[350.98,.08],[350.79,-4.07],[350.665,-9.04],[350.42,-14],[350.26,-20.22]]
for(let i=0;i<4;i++)columns.push([354.91+.35*i,[-9.04,-4.07,.08,4.02][i]])
const pillars=columns.map(q=>local(...q)),braces=[-.57,3.15,7.13]
const displays=[[5.57,-8.46,2.74],[5.98,9.08,2.08],[11.67,6.56,2.05],[13.61,-2.08,1.94]]
const fences=[]
const apron=[[350.24,-13.13],[356.36,-13.78],[359.21,-12.2],[365.08,-8.52],[362.96,6.74],[351.2,7.68]].map(q=>local(...q))
const distance=(x,z,[a,b],[c,d])=>{
 const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
 return (x-a-u*t)**2+(z-b-v*t)**2
}
function inRoom(x,z,poly){
 let inside=false
 for(let j=0,i=poly.length-1;j<poly.length;i=j++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
 }
 return inside
}
function stair(u,v,[left,right,start,end],ascend){
 if(u<left||u>right||v<start||v>end)return
 if(u<left+.23||u>right-.23)return false
 return F+(H-F)*(ascend?end-v:v-start)/(end-start)
}
function level(u,v,y){
 const upper=y>(F+H)/2+1.67
 const slope=stair(u,v,rise,true)??stair(u,v,down,false)
 if(slope!==undefined)return slope
 if(!upper){
  if(pillars.some(([a,b])=>(a-u)**2+(b-v)**2<.107))return false
  if(signs.some(([x,z,m,n])=>{
   const [a,b]=local(x,z),r=S*m+C*n,t=-C*m+S*n
   return distance(u,v,[a-1.3*r,b-1.3*t],[a+1.27*r,b+1.27*t])<.137
  }))return false
  if(v>=16.5&&v<=21.9&&u>-.35&&u<9.92){
   if(v<18.95&&!(u>.16&&u<2.82||u>4.05&&u<6.66))return false
   if(braces.some(a=>distance(u,v,[a,19.51],[a+.77,18.965])<.22))return false
   return F*Math.min(1,(21.9-v)/3.2)
  }
  if(fences.some(([a,b])=>distance(u,v,a,b)<.063))return false
  if(inRoom(u,v,apron)&&v>16.95&&u>10.1)return 0
  if(v>18.78&&u>-.54&&u<11.13||v>17.44&&u>9.64&&u<12.27)return 0
  if(u> -1.2&&u<11.75&&v>16.5)return false
 }
 for(let i=upper?2:0;i<(upper?4:2);i++){
  const a=rooms[i]
  if(!inRoom(u,v,a))continue
  for(let j=0;j<a.length;j++)if(!portals[i].includes(j)&&distance(u,v,a[j],a[(j+1)%a.length])<.056)return false
  if(i===0&&u<8&&v>5.44&&v<11.6&&(u<5.9||u>7.46))return false
  if(i===0&&v>6.72&&v<12.18&&u>9.6&&u<14.4&&Math.abs((u-9)%2-1)<.35&&Math.abs(v-9.07)<.6)return false
  if(i===1){
   if(u> -5.15&&v<4.48||u> -8.96&&u< -6.4&&v>3.97&&v<5.6)return false
   if(v>11.97&&v<13.33&&u<-.25||v>13.8&&u< -1.3||v<8.14&&u> -3.52||u>3.74)return false
   if((u+.15)**2+(v-10.28)**2<1.23||u< -4.06&&v>8.24&&v<11.8)return false
  }
  if(i===2){
   if(u>.02&&u<8.44&&v< -10.73||u< -7.36&&v> -5.84&&v< -2.35)return false
   if(displays.some(([x,z,r])=>(u-x)**2+(v-z)**2<(r+.38)**2))return false
   if(u>1.33&&u<4.58&&Math.abs(v)<5.24||u>5.9&&u<7.9&&v>2.34&&v<4.32)return false
   if(u>14.21&&v>-.17&&v<5.3||u> -7.55&&u< -3.5&&Math.abs(v)>6.2)return false
  }
  if(i===3&&u> -13.58&&u< -10.62&&v>=3.42&&v<11.55)return false
  return upper?H:F
 }
 if(u*u/26**2+v*v/18.8**2<1)return false
}
export function electricityFloor(x,z,y){
 if(x<347||x>391||z< -57||z>9)return
 if(z>=-6.1&&z<8.64&&x>371.5&&x<southWall(z)+.42)return false
 const [u,v]=local(x,z)
 return level(u,v,y)
}

const silver=[.375,.427,.483],steel=[.121,.142,.16],white=[.74,.755,.752],coal=[.009,.012,.021],dark=[.021,.024,.035],lit=[1.97,2.03,2.1],gold=[.94,.738,.091]
// 2025年7月31日掲載の棚の接写（531833…）から、青緑・珊瑚・藤・橙・黄。
const palette=[[.03,1.16,.94],[1.5,.31,.25],[.62,.5,1.5],[1.52,.68,.2],[1.32,1.24,.42]]
const mul=(rgb,t)=>rgb.map(c=>c*t)
// 同じ頂点形式で配光・刷り面・LEDの束をまとめる。写真や外部画像は配信しない。
function batch(parent,light,name,print){
 const pos=[],col=[],tex=[],idx=[]
 function face(c,v,uv){
  const n=pos.length/3
  v.forEach((p,i)=>{
   pos.push(...world(...p));col.push(...c);tex.push(...(uv?.[i]||[-1,0]))
   if(i>1)idx.push(n,n+i-1,n+i)
  })
 }
 function floor(c,poly,y){
  const ids=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const tri of ids)face(c,tri.map(i=>[poly[i][0],y,poly[i][1]]))
 }
 function wall(c,[a,b],[x,z],y,h,rect){
  let uv
  if(rect){
   const [l,d,r,t]=rect
   uv=[[l,d],[r,d],[r,t],[l,t]]
  }
  face(c,[[a,y,b],[x,y,z],[x,h,z],[a,h,b]],uv)
 }
 function box(c,x,y,z,w,h,d){
  const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
  wall(c,[a,r],[b,r],y,y+h);wall(c,[b,l],[a,l],y,y+h)
  wall(c,[a,l],[a,r],y,y+h);wall(c,[b,r],[b,l],y,y+h)
  for(const top of [y,y+h])face(c,[[a,top,l],[a,top,r],[b,top,r],[b,top,l]])
 }
 function rod(c,a,b,r,r2=r,n=8){
  const d=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const q=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const f=new T.Vector3().crossVectors(d,q)
  function disk(point,size){
   return Array.from({length:n},(_,i)=>{
    const t=i*2*pi/n
    return [0,1,2].map(j=>point[j]+size*(Math.cos(t)*q.getComponent(j)+Math.sin(t)*f.getComponent(j)))
   })
  }
  const l=disk(a,r),h=disk(b,r2)
  for(let i=0;i<n;i++){const j=(i+1)%n;face(c,[l[i],l[j],h[j],h[i]])}
  face(c,l);face(c,h)
 }
 const tube=(c,u,y,v,r,h,r2=r,n=16)=>rod(c,[u,y,v],[u,y+h,v],r,r2,n)
 function orb(c,u,y,v,r,h=r,n=10){
  let ring
  const steps=n>=10?8:6,egg=Math.max(...c)>=1
  for(let i=0;i<=steps;i++){
   const a=(i/steps-.5)*pi,rad=r*Math.cos(a)*(1-.124*Math.sin(a))
   const top=Array.from({length:n},(_,j)=>[u+rad*Math.cos(j*2*pi/n),y+h*Math.sin(a),v+rad*Math.sin(j*2*pi/n)])
   if(i)for(let j=0;j<n;j++){
    const k=(j+1)%n
    const color=egg?c:mul(c,.53+.65*i/steps)
    const t=(i-1)/steps,b=i/steps
    face(color,[ring[j],ring[k],top[k],top[j]],egg?[[-4,t],[-4,t],[-4,b],[-4,b]]:null)
   }
   ring=top
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [key,buffer,size] of [['position',pos,3],['color',col,3],['uv',tex,2]])g.setAttribute(key,new T.Float32BufferAttribute(buffer,size))
  g.setIndex(idx);g.computeBoundingSphere()
  // 1本につき1枚の帯を視線に正対させる。鏡像は目と上下反転した光源を結んで床上に投影する。
  const vertexShader=name!=='輝きエリア'?vert:vert.replace('P=world.xyz;',`
   if(uv.x< -1.5){
    vec2 side=normalize(cameraPosition.xz-world.xz+vec2(.00001));
    world.xz+=vec2(side.y,-side.x)*(fract(uv.x)-.5)*.151;
    if(uv.x< -3.){
     vec2 offset=cameraPosition.xz-vec2(369.945,-31.466);
     float u=dot(offset,vec2(.431,.90235)),v=dot(offset,vec2(-.90235,.431));
     // 入口より外と階段の開口からは、投影先の床そのものがない。四隅とも同じ位置へ退避。
     if(u> -8.03||cameraPosition.y<4.72||(u> -13.65&&u< -10.55&&v>3.13)){
      gl_Position=vec4(2.,2.,2.,1.);P=world.xyz;return;
     }
     float eyeHeight=cameraPosition.y-4.574;
     float t=eyeHeight/(eyeHeight+world.y-4.574);
     world.xz=mix(cameraPosition.xz,world.xz,t);
     world.y=4.577;
    }
   }
   P=world.xyz;`)
  const mat=new T.ShaderMaterial({vertexShader,uniforms:{...light.uniforms,ePrint:{value:print},eExterior:{value:name==='前庭と芝生'?1:0}},side:T.DoubleSide,vertexColors:true,
   fragmentShader:varying+air+`
    uniform sampler2D ePrint,grass;
    uniform float captureFloor,eExterior;
    float islandShade(vec2 p,float r){
     float d=length(p);
     if(d>r+.92)return 1.;
     float shadow=.27*(1.-smoothstep(.32*r,.97*r,d))+.12*(1.-smoothstep(.71*r,1.29*r,d));
     vec2 folded=abs(p);
     folded=vec2(max(folded.x,folded.y),min(folded.x,folded.y));
     float chair=min(distance(folded,vec2(r-.21,0.)),distance(folded,vec2(.7071*(r-.21))));
     return 1.-shadow-.28*(1.-smoothstep(.17,.42,chair));
    }
    float baseShade(vec2 p,vec2 halfSize){
     vec2 d=max(vec2(0.),abs(p)-halfSize);
     return .59+.41*smoothstep(.0,.51,length(d));
    }
    void main(){
     if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     vec3 eye=normalize(cameraPosition-P);
     vec2 q=P.xz-vec2(369.945,-31.466);
     vec2 local=vec2(dot(q,vec2(.431,.90235)),dot(q,vec2(-.90235,.431)));
     float exterior=eExterior;
     float lightDir=.56+.18*n.y+.105*n.x+.08*n.z;
     float sheen=pow(max(.0,dot(eye,reflect(normalize(vec3(.35,-1.,-.07)),n))),18.);
     vec3 c=col;
     if(U.x>=0.)c*=texture2D(ePrint,U).rgb;
     if(U.x< -11.){
       // 写真で見える円卓上の色点。演出の文字や参加者のスコアは固定しない。
       vec2 uv=vec2((fract(U.x)-.5)*2.5,U.y);
       float d=length(uv);
       c=mix(vec3(.57,.79,.851),vec3(.891,.929,.962),smoothstep(.13,.85,d));
       c+=.23*exp(-abs(d-.629)*112.);
       for(int i=0;i<4;i++){
        float a=float(i)*1.57+time*.26;
        vec2 p=uv-.419*vec2(sin(a),cos(a));
        float l=length(p);
        vec3 ink=i==0||i==2?vec3(.99,.525,.365):vec3(.26,.683,.99);
        c=mix(c,ink,.87*(1.-smoothstep(.057,.081,l)));
        c+=vec3(.22)*exp(-abs(l-.097)*110.);
       }
       lightDir=.95;
     }else if(eExterior>.5&&U.x< -7.5){
       // 庇下の長方形の舗装。目地は距離に合わせて弱め、入口までの足元をつなぐ。
       vec2 tile=vec2((P.x-349.84)*4.3,(P.z+22.97)*8.6);
       tile.x+=.5*mod(floor(tile.y),2.);
       vec2 pen=abs(fract(tile)-.5);
       float fw=max(.001,min(.8,length(fwidth(P.xz))*5.));
       float edge=smoothstep(.48-fw*.45,.499,max(pen.x,pen.y))*(1.-smoothstep(.02,.3,fw));
       float speck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       float paver=fract(37.117*fract(dot(floor(tile),vec2(.11913,.2537))));
       float wall=1.-smoothstep(18.7,20.2,local.y);
       float canopy=smoothstep(349.25,350.24,P.x)*(1.-smoothstep(7.11,8.11,P.z))*smoothstep(-23.8,-22.38,P.z);
       float pillars=distance(P.xz,vec2(350.45,-14.));
       float foot=1.-smoothstep(.16,.51,min(pillars,length(vec2(P.x-350.26,(P.z+20.22)))));
       float shade=.98-.46*canopy-.17*wall-.13*foot;
       c=vec3(.571,.557,.532)*(.925+.09*speck+.059*paver-.18*edge);
       c=mix(c,c*vec3(.95,1.,1.12),canopy*.63);
       lightDir=mix(shade,.067+canopy*.379,max(after,night));
     }else if(eExterior>.5&&P.y<.099&&col.g>1.1*col.r&&col.g>1.62*col.b){
       vec3 turf=texture2D(grass,P.xz*.49).rgb;
       float rim=smoothstep(.985,1.078,length(local/vec2(26.33,19.05)));
       vec2 signDelta=P.x>370.?P.xz-vec2(386.93,-54.92):P.xz-vec2(348.97,-28.83);
       vec2 along=normalize(P.x>370.?vec2(-.57,-.822):vec2(-.52,.854));
       vec2 normal=vec2(-along.y,along.x);
       float axis=dot(sun.xz,normal);
       float reach=-dot(signDelta,normal)/(axis<0.?min(axis,-.05):max(axis,.05));
       float shade=1.-smoothstep(.8,1.23,max(abs(dot(signDelta+sun.xz*reach,along)),abs(1.-reach*sun.y)));
       float pile=texture2D(grass,P.xz*3.27).g;
       float mowing=.025*cos(P.x*3.19+P.z*.156)+.019*cos(P.x*1.578+P.z*.064);
       float fibre=fract(97.14*fract(dot(floor(P.xz*130.),vec2(.111,.769))));
       c=col*(.537+.722*turf.g+.341*pile+mowing+.143*fibre)*(.5+.5*rim);
       lightDir=mix((.865+.222*sun.y)*(1.-.55*shade),.098+.18*(1.-rim),max(after,night));
     }else if(eExterior>.5&&U.x>.315&&U.x<.64&&U.y<.415&&U.y>.062&&P.y<2.21){
       float ink=smoothstep(.74,.88,c.r);
       float substrate=smoothstep(.545,.634,c.r)*(1.-ink);
       float brushed=.83+.23*cos(71.*U.x+U.y*2.3+eye.x*3.)+.14*cos(132.*U.x+eye.z*5.);
       vec3 panel=mix(c*brushed,vec3(.718,.694,.647),substrate);
       c=mix(panel,vec3(.098,.112,.158)*substrate+c*(.024+1.87*ink),max(after,night));
       lightDir=P.x>370.?.91:.86;
     }else if(U.x< -5.5){
       // 浅い箱の内側だけがタマゴの光を反射する。
       vec2 uv=vec2(fract(U.x)-.5,U.y-.5);
       float halo=exp(-dot(uv,uv)*11.);
       c=c*(.024+.43*halo)+vec3(.009,.016,.028);
       lightDir=.98;
     }else if(U.x< -4.5||abs(U.x+4.)<.05){
       float core=pow(abs(dot(eye,n)),1.27)*(1.-.28*U.y);
       c=mix(c*.79,min(c*1.1+.44,vec3(1.76)),core)+.07*sheen;
       c+=.22*exp(-abs(U.y-.56)*14.)*c;
       lightDir=.99;
     }else if(U.x< -1.5){
       bool reflected=U.x< -3.;
       if(reflected&&(local.x> -7.96||local.x< -22.36||abs(local.y)>10.4||
          (local.x> -13.5&&local.x< -10.7&&local.y>3.5)||eye.y<=0.))discard;
       float y=U.y-7.,radius=col.x,theta=col.y;
       float lateral=abs(fract(U.x)-.5)*2.5;
       float led=abs(fract(6.84*y+col.z)-.5)*2.;
       float attenuation=max(.006,fwidth(y));
       float motion=time*.52;
       float ribbon=sin(radius*2.16+1.89*y+1.32*sin(theta*2.+motion*.56)-motion);
       float spiral=cos(theta*2.-1.2*y+.44*radius+motion*.68);
       float peak=smoothstep(.52,.99,ribbon)*(.43+.57*smoothstep(-.8,.52,spiral));
       float spot=smoothstep(.945,1.,sin(col.z*101.+floor(y*6.84+col.z)*37.+motion*3.));
       float gain=.065+.135*sat(spiral)+peak*1.27+spot*.72;
       vec3 icy=mix(vec3(.018,.34,.69),vec3(.18,.96,1.09),sat(spiral));
       vec3 tint=mix(icy,vec3(.93,1.04,1.22),sat(.27+.68*ribbon+.44*spot));
       float bulb=exp(-lateral*lateral*24.-led*led*12.);
       bulb=mix(bulb,exp(-lateral*lateral*21.)*.26,smoothstep(.023,.105,attenuation));
       float halo=exp(-lateral*lateral*4.-led*led*2.1);
       float wire=.095*exp(-lateral*lateral*58.);
       c=vec3(.005,.012,.022)+tint*gain*(wire+bulb*2.62+.54*halo);
       if(reflected)c=c*vec3(.32,.55,.67)*(.73+.27*cos(local.x*68.3+local.y*98.));
       lightDir=1.;
     }else if(max(max(c.r,c.g),c.b)>1.18){
       lightDir=.88+.2*abs(n.y);
     }else{
       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       float zone=1.;
       if(eExterior>.5){
        // 待機列の屋根下。会期の写真（4e2896…）では、木毛板の天井と白い梁が床の照り返しで明るい。
        if(P.y>2.9&&n.y<-.5){
         vec2 v=P.xz*vec2(1.055,.527);
         float join=max(abs(fract(v.x)-.5),abs(fract(v.y)-.5));
         lightDir=(.78+.13*grain)*(1.-.17*smoothstep(.484,.498,join));
         c*=mix(vec3(1.),vec3(1.,.95,.81),.44*max(after,night));
        }
        float floorShadow=smoothstep(349.,353.,P.x)*(1.-smoothstep(7.5,8.3,P.z))*smoothstep(-22.,-9.,P.z)*(1.-smoothstep(361.,364.8,P.x));
        zone=1.27-.38*floorShadow+.11*n.y;
       }else if(P.y>=4.55&&local.x> -7.95&&local.y<15.){
        vec2 grid=mod(local+vec2(11.,10.)+1.35,2.7)-1.35;
        float pool=exp(-.75*dot(grid,grid));
        zone=.93+.136*pool+.053*cos(.44*local.x+.28*local.y);
        lightDir=.689+lightDir*.501;
        if(abs(n.y)>.94&&P.y<4.62){
         float seats=islandShade(local-vec2(5.57,-8.46),2.4)*islandShade(local-vec2(5.98,9.08),1.74);
         seats*=islandShade(local-vec2(11.67,6.56),1.71)*islandShade(local-vec2(13.61,-2.08),1.6);
         float plants=baseShade(local-vec2(6.96,3.28),vec2(.6,.47))*baseShade(local-vec2(-5.12,-7.82),vec2(.6,.47));
         zone*=seats*plants*baseShade(local-vec2(2.96,0.),vec2(1.28,4.5));
         vec2 floorGrid=abs(fract(local/.928)-.5);
         zone*=1.-.061*smoothstep(.493,.5,max(floorGrid.x,floorGrid.y));
         c+=vec3(.128,.119,.106)*(.27+.73*pool)*pow(abs(dot(n,eye)),.38);
        }else{
         zone*=.73+.27*smoothstep(4.57,5.12,P.y);
         if(P.y>8.64&&n.y<-.52)zone=1.12+.089*pool;
        }
       }else if(P.y<4.55&&local.x<4.85&&local.y>4.6&&local.y<17.9){
        vec2 grid=mod(local+vec2(11.,10.)+.9,1.8)-.9;
        float spot=exp(-1.56*dot(grid,grid));
        zone=.949+.212*spot;
        lightDir=.706+.42*lightDir;
        if(P.y<.17){
         zone*=.72+.28*smoothstep(.69,1.16,length(local-vec2(-.15,10.28)));
         zone*=.65+.35*smoothstep(7.63,8.19,local.y);
         zone*=baseShade(local-vec2(-4.91,10.03),vec2(.64,1.52));
        }else zone*=.73+.27*smoothstep(.08,.46,P.y);
       }else if(P.y<4.55&&local.x>3.6&&local.y<16.){
        zone=.91+.17*cos(3.7*local.y);
        float d=abs(local.x-6.64);
        if(P.y<.14&&d<1.13&&local.y>5.3&&local.y<11.2){
         float f=.64+.36*cos(local.y*11.17);
         c+=mix(vec3(.044,.15,.19),vec3(.196,.072,.12),f)*smoothstep(.13,1.1,d);
        }
        c+=vec3(.009,.025,.046)*(.5+.5*cos((local.y-5.58)*3.415));
       }
       else if(P.y<4.55&&local.x< -3.3&&local.y<4.6){
        zone=1.06+.24*exp(-abs(local.x+4.1));
        lightDir=.557+.64*lightDir;
       }else if(P.y>=4.55&&local.x< -7.95&&local.y<13.){
        vec2 d=local+vec2(15.34,0.);
        float falloff=1.-smoothstep(2.6,8.,length(d*vec2(1.,.78)));
        c+=vec3(.011,.054,.096)*falloff*(.28+.35*max(n.y,0.));
        if(P.y>4.571&&P.y<4.577&&n.y>.95){
         float ripple=.57+.32*cos(length(d)*1.88-time*.57)+.11*cos(37.*d.y);
         c+=vec3(.01,.087,.144)*falloff*ripple;
        }
       }
       c*=zone*(.975+.05*grain);
       lightDir+=sheen*.24;
       if(exterior>.5){
        float under=smoothstep(-24.,-20.,P.z)*(1.-smoothstep(7.72,9.1,P.z))*smoothstep(349.,350.6,P.x);
        lightDir*=mix(1.06+.32*sat(dot(n,sun)),.2+.56*under,max(after,night));
       }
     }
     gl_FragColor=vec4(haze(c*lightDir,P),1.);
    }`})
  if(name==='輝きエリア'){
   mat.transparent=true;mat.blending=T.AdditiveBlending;mat.depthWrite=false;mat.forceSinglePass=true
  }
  const mesh=new T.Mesh(g,mat);mesh.name='E08 '+name;mesh.userData.group=46;attachDetail(parent,mesh)
  return mesh
 }
 return {face,floor,wall,box,tube,rod,orb,finish,get length(){return idx.length}}
}

function artwork(){
 const c=document.createElement('canvas')
 c.width=c.height=1536
 const a=c.getContext('2d',{alpha:false}),rect={}
 function tile(key,x,y,w,h,bg,draw){
  a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip()
  a.fillStyle=bg;a.fillRect(0,0,w,h)
  const text=(s,x,y,size,color='#36373d',weight=400)=>{
   a.font=weight+' '+size+'px "Hiragino Sans",sans-serif';a.fillStyle=color;a.fillText(s,x,y)
  }
  draw(text,w,h);a.restore()
  rect[key]=[(x+1)/1536,1-(y+h-1)/1536,(x+w-1)/1536,1-(y+1)/1536]
 }
 tile('技術',0,0,1024,512,'#f5f4f0',(text,w,h)=>{
  const parts=[[0,0,338,184,'宇宙太陽光発電'],[0,184,338,173,'ペロブスカイト','太陽電池'],[0,357,338,155,'マイクロ水力発電'],[338,0,330,350,'風力発電'],[338,350,330,162,'マグマ発電']]
  for(const [x,y,w,h,title,s] of parts){
   a.strokeStyle='#939595';a.lineWidth=1;a.strokeRect(x,y,w,h)
   text(title,x+14,y+46,22,'#313235',700);if(s)text(s,x+14,y+76,23)
   if(title==='宇宙太陽光発電')text('太陽のエネルギーを直接キャッチだ！',x+14,y+19,10)
   if(title==='風力発電')text('陸で、海で、回せ！回せ！',x+14,y+19,10)
   if(title==='ペロブスカイト')text('日本発！ 印刷できる太陽電池！',x+14,y+19,10)
   if(title==='マイクロ水力発電')text('小さな流れが発電所に!?',x+14,y+19,10)
   for(let j=0;j<7;j++)for(let k=0;k<37;k++){
    a.fillStyle='#787878';a.fillRect(x+13+4*k,y+(s?90:62)+j*7,k%5===0?1:3,2.7)
   }
   a.save();a.translate(x+w-83,y+h*.56)
   if(title==='風力発電'){
    a.fillStyle='#b6cbd8';a.fillRect(-68,85,129,66)
    a.fillStyle='#e2a246';a.fillRect(-43,105,84,9)
    for(let j=-1;j<2;j++)a.fillRect(j*39-4,81-11*j,10,28+11*j)
    a.strokeStyle='#666';a.lineWidth=4;a.beginPath();a.moveTo(0,-73);a.lineTo(0,103);a.stroke();a.translate(0,-73)
    for(let i=0;i<3;i++){a.rotate(2*pi/3);a.beginPath();a.ellipse(0,-42,6,42,.16,0,2*pi);a.stroke()}
   }else if(title==='マグマ発電'){
    for(let j=0;j<6;j++){
     a.fillStyle=['#5c5854','#8f8276','#d7431c'][j%3];a.beginPath();a.moveTo(0,-31);a.lineTo(-112+18*j,67);a.lineTo(72-12*j,67);a.fill()
    }
   }else if(title==='マイクロ水力発電'){
    a.transform(1,-.43,.47,.87,0,0)
    a.fillStyle='#aeb8b2';a.fillRect(-88,-37,120,12)
    a.fillStyle='#656c72';a.fillRect(-88,-25,120,3)
    for(const x of [-79,-22]){
     a.fillStyle='#a1a29c';a.fillRect(x,15,46,32)
     a.fillStyle='#dbdfe2';a.fillRect(x+5,19,36,20)
     a.fillStyle='#696f71';a.fillRect(x+23,15,3,17)
    }
   }else{
    if(title==='宇宙太陽光発電'){
     a.fillStyle='#a3c4d6';a.beginPath();a.arc(-66,-36,37,0,pi*2);a.fill()
     a.fillStyle='#efd653';a.beginPath();a.moveTo(-55,-31);a.lineTo(-24,22);a.lineTo(-12,-42);a.fill()
    }
    a.transform(.83,-.16,-.14,.84,0,0);a.fillStyle='#818b9e';a.fillRect(-50,-30,96,61)
    for(let i=0;i<7;i++)a.fillStyle='#cad5df',a.fillRect(-50+i*15,-30,1,60)
   }
   a.restore()
  }
  text('キミのタマゴを光らせていたのは、',688,45,17);text('エネルギーの可能性',688,73,22)
  a.beginPath();a.ellipse(844,204,155,95,0,0,2*pi);a.stroke()
  text('タマゴの',719,186,31,'#111',700);text('なかみを大公開！',719,225,29,'#111',700)
  text("Showing you what’s inside your Egg!",719,248,13)
  a.beginPath();a.moveTo(762,285);a.lineTo(795,389);a.lineTo(788,292);a.stroke()
  for(let i=0;i<6;i++)for(let j=0;j<36;j++){
   a.fillStyle='#858684';a.fillRect(827+j*4,313+i*7,2.7,2.3)
  }
  for(let k=0;k<2;k++){
   const x=766+k*138,y=427,g=a.createRadialGradient(x-19,y-28,3,x,y,74)
   g.addColorStop(0,'#eee');g.addColorStop(.51,'#a8aba9');g.addColorStop(1,'#54565a')
   a.fillStyle=g;a.beginPath();a.ellipse(x,y,k?23:52,k?68:52,k?.12:.9,0,pi*2);a.fill()
   for(const t of [-1,1]){
    a.fillStyle='#888980';a.beginPath();a.ellipse(x+t*(k?29:54),y+4,13,6,t*.4,0,pi*2);a.fill()
    a.fillStyle='#f0da50';a.beginPath();a.ellipse(957,398,22,8,-.15,0,pi*2);a.fill()
   }
  }
 })
 tile('出口',1024,0,512,512,'#eeeee9',(text,w,h)=>{
  text('人工光合成・CO₂資源化',15,53,16,'#272725',700)
  text('水素細菌',15,207,19,'#272725',700)
  text('波力発電',15,367,18,'#272725',700)
  for(let j=0;j<3;j++){
   const y=12+j*159
   a.strokeStyle='#b2b3b2';a.lineWidth=1;a.strokeRect(0,y,327,157)
   for(let i=0;i<10;i++)for(let k=0;k<35;k++){
    a.fillStyle='#90928a';a.fillRect(16+k*4,y+54+i*6,k%4?3:2,2.7)
   }
   for(let i=0;i<14;i++){
    const x=238+(i%3-1)*41+(i%2)*8
    a.fillStyle=['#84b7c0','#afb266','#ebc751','#838c94'][i%4]
    a.beginPath();a.ellipse(x,y+21+24*Math.floor(i/3),j===1?13:8,6,i*.68,0,pi*2);a.fill()
   }
  }
  for(let k=0;k<5;k++){
   const x=421+11*(k-2),h=435-35*(k%3),s=k%2?1:-1
   a.strokeStyle='#58593c';a.lineWidth=3
   a.beginPath();a.moveTo(x,508);a.quadraticCurveTo(x+s*22,228,x+s*18,508-h);a.stroke()
   a.fillStyle='#938151'
   a.beginPath();a.ellipse(x+s*18,499-h,4,33,s*.36,0,pi*2);a.fill()
   for(let i=0;i<8;i++){
    const px=x+s*(17-i),py=165+39*i,t=i%2?1:-1
    a.fillStyle=i%2?'#484b32':'#686d47';a.beginPath();a.moveTo(px,py)
    a.quadraticCurveTo(px+t*32,py-109,px+t*49,py+2)
    a.quadraticCurveTo(px+t*38,py-60,px,py);a.fill()
   }
  }
 })
 tile('街',0,512,768,384,'#8cafd5',(text,w,h)=>{
  for(let j=0;j<22;j++){
   const x=j*37,h=66+(j*67%155)
   a.fillStyle=['#bed2e4','#e4d6c3','#acaab4'][j%3];a.fillRect(x,316-h,37,h)
   for(let r=0;r<h-10;r+=17)for(let k=0;k<3;k++){
    a.fillStyle=(r+k+j)%7<3?'#ffe4a1':'#708fbc';a.fillRect(x+3+k*11,320-h+r,6,9)
   }
  }
  a.fillStyle='#dfdfdf';a.fillRect(0,308,w,76)
  for(let i=0;i<5;i++)a.fillStyle='#f6f6f6',a.fillRect(0,315+i*14,w,5)
  a.fillStyle='#45475f';a.beginPath();a.ellipse(376,154,74,92,0,0,pi*2);a.fill()
  a.strokeStyle='#db6d6e';a.lineWidth=7;a.stroke()
  a.beginPath();a.ellipse(376,167,71,21,.34,0,pi*2);a.stroke()
  for(let j=0;j<11;j++){
   a.fillStyle='#a9c8dd';a.beginPath();a.arc(68*j,31+(j*83)%36,21+j%4*6,0,pi*2);a.fill()
  }
 })
 tile('返却',768,512,512,384,'#fff',(text,w,h)=>{
  const grd=a.createLinearGradient(0,0,344,458)
  for(const [k,b] of [[0,'#c0f2ef'],[.4,'#d4b2e5'],[.83,'#ffe0aa'],[1,'#aee3bb']])grd.addColorStop(k,b)
  a.fillStyle=grd;a.fillRect(0,0,w,h)
  for(let j=0;j<2;j++){
   const x=j*256
   const g=a.createRadialGradient(x+120,53,3,x+135,70,43);g.addColorStop(0,'white');g.addColorStop(1,'#575e70')
   a.fillStyle=g;a.beginPath();a.ellipse(x+128,60,31,39,.1,0,pi*2);a.fill()
   text('「可能性」をさがし続ける',x+34,133,16);text('キミこそ',x+94,158,16)
   text('「可能性のタマゴ」',x+35,230,20);text('だから！',x+99,259,15)
  }
  for(let i=0;i<24;i++){
   const y=303+i*39%58
   a.fillStyle='#fff';a.fillRect(i*22,y,20,89)
   for(let j=0;j<8;j++)for(let k=0;k<3;k++){a.fillStyle='#c6cbce';a.fillRect(i*22+4+k*5,y+5+9*j,2.25,4)}
  }
 })
 tile('くじ',1280,512,256,384,'#f3f1ec',text=>{
  text('可能性のタマゴくじ賞品',11,33,18,'#303030',700)
  text('Egg of Possibility Lottery prize',12,52,9)
  text('¥1,000',188,59,13)
  a.strokeStyle='#43413e';a.beginPath();a.arc(211,52,27,0,pi*2);a.stroke()
  ;['クッションブランケット','アクリルLEDライト','丸形マグカップ','','エコバッグ'].forEach((s,j)=>{
   const y=113+57*j
   a.fillStyle=['#e2c167','#cacaca','#e69198','#85b6d3','#c7c1ac'][j];a.beginPath();a.ellipse(29,y,13,17,0,0,pi*2);a.fill()
   text(s,52,y+3,11)
   a.fillStyle='#d0cac0';a.fillRect(180,y-19,59,42)
   a.fillStyle='#848589';a.beginPath();a.ellipse(209,y+1,13,15,.34,0,pi*2);a.fill()
   a.fillStyle='#aea9a1';a.fillRect(12,y-27,226,1)
  })
 })
 const labels=['ぎゅっと太陽','エネルギーの飛ぶ先は','水から、水へ。','土の中のひみつ','届いた！']
 for(let j=0;j<labels.length;j++)tile('縦'+j,j*96,900,96,628,'#ececeb',text=>{
  Array.from(labels[j]).forEach((s,i)=>text(s,14,64+i*60,58))
 })
 tile('館名',484,900,496,536,'#b6b6b1',text=>{
  a.translate(123,16);a.scale(.696,.908)
  for(const [x,y,w,h] of [[332,119,51,28],[425,210,41,38],[414,281,40,33],[372,368,23,20],[290,216,57,39],[270,277,57,42],[179,309,51,29],[58,371,43,34],[109,496,37,19]]){
   a.fillStyle='#544f45';a.beginPath();a.ellipse(x,y,w,h,.09,0,pi*2);a.fill()
  }
  ;['電力館','可能性の','タマゴたち'].forEach((line,j)=>Array.from(line).forEach((s,i)=>{
   const x=375-j*131,y=83+i*89+j*32
   const brushed=a.createLinearGradient(x-54,y,x+54,y+2)
   for(const [t,c] of [[0,'#494638'],[.38,'#675e52'],[.52,'#817668'],[.56,'#6e6359'],[1,'#453e38']])brushed.addColorStop(t,c)
   a.fillStyle=brushed;a.beginPath();a.ellipse(x,y,55,55,.13,0,pi*2);a.fill()
   text(s,x-34,y+24,68,'#fff',200)
  }))
 })
 tile('景色',988,900,544,215,'#8caccb',(text,w,h)=>{
  const sky=a.createLinearGradient(0,0,0,h)
  for(const [t,c] of [[0,'#415c8c'],[.55,'#abaac3'],[.78,'#e1c78d'],[1,'#3d3f45']])sky.addColorStop(t,c)
  a.fillStyle=sky;a.fillRect(0,0,w,h)
  a.fillStyle='#374657';a.fillRect(0,171,w,44)
  for(let k=0;k<6;k++)for(let j=0;j<13;j++){
   const x=72+31*j+(k%2)*15,y=182-27*k
   if(((x-252)/186)**2+((y-190)/148)**2>1)continue
   a.fillStyle=['#8d98ad','#a4aec2','#9aa3b9','#73839d'][(j*37+k*11)%4]
   a.beginPath();for(let i=0;i<6;i++)a.lineTo(x+18*Math.sin(pi*i/3),y+18*Math.cos(pi*i/3));a.fill()
  }
  a.fillStyle='#454e62';a.fillRect(295,153,202,31)
  for(let j=0;j<16;j++){a.fillStyle='#f6d9a4';a.fillRect(298+12*j,159,6,13)}
 })
 tile('風景',988,1116,544,163,'#c5d7ec',(text,w,h)=>{
  a.fillStyle='#b5ddac';a.fillRect(0,93,w,70)
  for(let j=0;j<17;j++){
   const x=35*j
   a.fillStyle='#bdd2df';a.fillRect(x,79-(j*31)%39,33,38+(j*31)%39)
   for(let i=0;i<3;i++){a.fillStyle='#f7edc7';a.fillRect(x+5+8*i,86,4,12)}
  }
  for(let k=0;k<3;k++){
   const x=55+k*194
   a.save();a.translate(x,44)
   a.fillStyle='#fff';a.fillRect(-2,0,4,78)
   for(let j=0;j<3;j++){a.rotate(2*pi/3);a.beginPath();a.ellipse(0,-18,3,20,.111,0,2*pi);a.fill()}
   a.restore()
  }
 })
 for(const wide of [false,true])tile(wide?'球横':'球',wide?1064:988,1282,wide?466:72,247,'#f6f6f6',(text,w,h)=>{
  for(let j=1;j<=12;j++){
   const x=(j*179)%(w-4),y=(j*89)%244,r=wide?9+j*1.57:3+j*.69
   const g=a.createRadialGradient(x-r*.42,y-r*.32,r*.1,x,y,r)
   g.addColorStop(0,'#e5e6ef');g.addColorStop(.42,['#b9a0ff','#ffce51','#71cac5','#70bdf9'][j%4]);g.addColorStop(1,['#45238d','#ef5a56','#4087a2','#3543a6'][j%4])
   a.fillStyle=g;a.beginPath();a.arc(x,y,r,0,2*pi);a.fill()
   a.fillStyle='#ffffff88'
   for(let k=0;k<24;k++){
    const l=.17*r*(k%5),t=k*2.39996
    a.beginPath();a.arc(x+l*Math.cos(t),y+l*Math.sin(t),r*.032,0,2*pi);a.fill()
   }
  }
 })
 tile('流れ',488,1439,97,93,'#eeefed',text=>{
  for(const [k,line] of ['流れを','発見！'].entries())Array.from(line).forEach((l,i)=>text(l,56-31*k,25+28*i,25,'#43464a',300))
 })
 tile('表示',590,1439,155,93,'#1471c9',()=>{
  for(let j=0;j<24;j++){
   a.fillStyle='#deeffe';a.beginPath();a.arc(77+59*Math.sin(pi*j/12),46+33*Math.cos(pi*j/12),1.68,0,2*pi);a.fill()
  }
 })
 tile('記号',750,1439,227,93,'#9faaaa',()=>{
  for(let j=0;j<3;j++){
   a.fillStyle='#626467';a.fillRect(11+j*76,62,53,2)
   a.strokeStyle='#4b5258';a.lineWidth=2.5
   a.strokeRect(16+j*76,34,41,24)
   a.beginPath();a.ellipse(36+j*76,28,8,14,.02,0,2*pi);a.stroke()
   a.fillRect(9+j*76,75,51,2)
  }
 })
 const map=new T.CanvasTexture(c);map.anisotropy=4
 return {map,rect}
}

function envelope(b){
 const {floor,wall,box,tube,rod,face}=b
 const roomCeil=[4.18,4.18,8.88,12.65]
 rooms.forEach((poly,i)=>{
  const y=i<2?F:H,h=roomCeil[i],c=[dark,[.62,.629,.621],[.77,.795,.794],[.011,.014,.026]][i]
  const fp=[coal,[.536,.52,.494],[.488,.479,.439],[.009,.017,.032]][i]
  if(i===3){
   // 降り口は開け、階段の両側と上下の踊り場だけを床にする。
   for(const outline of [
    [poly[0],poly[1],poly[2],poly[3],[-10.87,3.65],[-13.33,3.65],[-13.33,11.55],...poly.slice(6)],
    [[-13.33,11.55],[-10.87,11.55],[-10.87,12.76],[-13.33,12.76]]
   ])floor(fp,outline,y)
  }else floor(fp,poly,y)
  const cap=([x,z])=>{
   if(i===3)return Math.min(h,8.87+.026*(13-Math.abs(z)))
   if(i===2)return Math.min(h,7.46+Math.max(0,18.88-x)*.226)
   return z>16.75?2.98:h
  }
  if(i===3){
   for(let j=0;j<poly.length;j++){
    const a=poly[j],q=poly[(j+1)%poly.length]
    face(c,[[-14.16,h+.47,0],[a[0],cap(a),a[1]],[q[0],cap(q),q[1]]])
   }
  }else{
   for(const tri of T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]))
    face(i===1?white:c,tri.map(k=>[poly[k][0],cap(poly[k]),poly[k][1]]))
  }
  poly.forEach((p,j)=>{
   const q=poly[(j+1)%poly.length]
   const panel=(c,bottom)=>face(c,[[p[0],bottom,p[1]],[q[0],bottom,q[1]],[q[0],cap(q),q[1]],[p[0],cap(p),p[1]]])
   if(portals[i].includes(j)){
    if(j===10&&i===2||j===0&&i===3)panel(dark,y+3.51)
    else if(i<2)panel(c,y+2.75)
    return
   }

   if(i===2&&j===1)return
   const color=i===1&&Math.max(p[1],q[1])<=5.1?dark:c
   panel(color,y)
   rod(mul(color,.71),[p[0],y+.04,p[1]],[q[0],y+.04,q[1]],.043,.043,4)
  })
 })
 // 輝きエリアの床際。低い二段の帯と角穴。入口正面に別の壁を設けない。
 for(let i=6;i<13;i++){
  const [x,z]=luminous[i],[u,v]=luminous[i+1],d=Math.hypot(x-u,z-v)
  const p=(f,m)=>[x+(u-x)*f-(v-z)*m/d,z+(v-z)*f+(u-x)*m/d]
  for(const h of [.035,.661]){
   wall([.029,.076,.114],p(.001,.016),p(.999,.016),H+h,H+h+.601)
   for(let k=.5;k<d-.2;k+=1.27)wall(coal,p((k-.151)/d,.022),p((k+.151)/d,.022),H+h+.175,H+h+.404)
  }
 }
 // 等ピッチの踏面と両袖。目線の上下動を抑えるため移動面だけを勾配にする。
 for(const [a,z,lo,hi] of [rise,down]){
  const up=a>0,n=up?23:27,w=z-a,d=(hi-lo)/n,h=(H-F)/n
  for(let i=0;i<n;i++){
   const y=F+h*(i+1),v=up?hi-d*(i+.5):lo+d*(i+.5)
   box(up?steel:[.196,.192,.18],(a+z)/2,y-h-.01,v,w,h+.01,d)
   box(up?[.71,.53,.059]:silver,(a+z)/2,y+.002,v+(up?1:-1)*(d*.5-.022),w,.009,.037)
   if(up)for(let j=1;j<14;j++)box(dark,a+w*j/14,y+.003,v,.019,.008,d-.05)
  }
  const bottom=up?hi:lo,top=up?lo:hi
  for(const u of [a,z]){
   face(up?[.052,.075,.102]:steel,[[u,F-.07,bottom],[u,H-.07,top],[u,H+.89,top],[u,F+.89,bottom]])
   for(const s of [.075,.93])rod(s>.7?dark:silver,[u,F+s,bottom],[u,H+s,top],.052)
   for(let j=0;j<=6;j++)rod(silver,[u,F+(H-F)*j/6,bottom+(top-bottom)*j/6],[u,F+(H-F)*j/6+.95,bottom+(top-bottom)*j/6],.028)
   const ux=u+(u===a?.024:-.024)
   rod(up?[.449,.483,.49]:[.185,.237,.32],[ux,F+.155,bottom],[ux,H+.155,top],.019,.019,6)
   rod([.324,.347,.341],[ux,F+.86,bottom],[ux,H+.86,top],.024,.024,6)
   if(!up||u>18)wall(dark,[u,lo],[u,hi],F-.01,H+.04)
   if(!up){
    rod(steel,[u,H+.94,lo],[u,H+.94,hi],.047)
    for(let j=0;j<=14;j++)tube(steel,u,H,lo+j*(hi-lo)/14,.021,.94,.021,5)
   }
  }
  if(!up){
   rod(steel,[a,H+.94,lo],[z,H+.94,lo],.047)
   for(let j=0;j<=7;j++)tube(steel,a+j*w/7,H,lo,.025,.94)
   wall(dark,[a,hi],[z,hi],F,H)
  }else{
   wall(dark,[a,lo],[z,lo],F,H-.04)
   wall(dark,[a,lo],[a,hi],F,H+.94)
   rod(silver,[a,H+.98,lo],[a,H+.98,hi],.043)
  }
 }
 // 立ち上がり天井、2階西側開口、引戸を引き込んだ状態の映像壁。
 for(const i of [-1,1]){
  box([.53,.58,.625],-7.852,H,4.01*i,.126,3.5,4.38)
  box(steel,-7.79,H,1.82*i,.04,3.5,.048)
 }
 box(dark,-7.88,H+3.5,0,.19,.84,12.2)
 // 壁際の天井は外周へ向かって低くなる。
 const triangles=T.ShapeUtils.triangulateShape(gallery.map(([x,z])=>new T.Vector2(x,z)),[])
 function galleryHeight(u,v){
  for(const [a,b,c] of triangles){
   const [x,z]=gallery[a],[i,j]=gallery[b],[k,l]=gallery[c],d=(i-x)*(l-z)-(j-z)*(k-x)
   const t=((u-x)*(l-z)-(v-z)*(k-x))/d,f=((i-x)*(v-z)-(j-z)*(u-x))/d
   if(t<0||f<0||t+f>1)continue
   const h=x=>Math.min(8.88,7.46+Math.max(0,18.88-x)*.226)
   return (1-t-f)*h(x)+t*h(i)+f*h(k)
  }
  return 8.88
 }
 for(const [x,z] of [[-4.84,4.2],[.38,5.17],[9.51,1.91],[.29,-5.63]]){
  const y=galleryHeight(x,z)
  box(steel,x,y-.032,z,.241,.04,1.66)
  for(let j=0;j<6;j++)box(silver,x-.104+.041*j,y-.041,z,.009,.014,1.66)
 }
 // 低い位置の壁表示・誘導の光、白い展示室の天井スポット。
 for(const [poly,height,step] of [[gallery,8.88,2.7],[returning,4.18,1.8]]){
  for(let u=-11;u<=16;u+=step)for(let v=-10;v<15;v+=step){
   if(!inRoom(u,v,poly)||poly===gallery&&u>14.8||poly===returning&&(v<5||v>12))continue
   const y=poly===gallery?galleryHeight(u,v):height
   tube(steel,u,y-.043,v,.072,.041,.079,9)
   tube(lit,u,y-.048,v,.052,.012,.059,9)
   if((Math.round((u+11)/step)+2*Math.round((v+10)/step))%5===0){
    for(let i=0;i<5;i++)tube(i%2===0?white:steel,u+.31,y-.046-.007*i,v,.181-.032*i,.028,.181-.032*i,16)
   }
  }
 }
}

// 下の三分の一が白い受け皿、上が灯。両脇の紐を一点で吊る。
function lamp(b,c,u,y,v,s=1,hook){
 const {orb,rod}=b
 orb(c,u,y,v,.097*s,.138*s,10)
 const cup=mul([.62+.2*c[0],.6+.2*c[1],.6+.2*c[2]],hook?.92:.6)
 rod(mul(cup,.94),[u,y-.129*s,v],[u,y-.088*s,v],.063*s,.097*s,12)
 rod(cup,[u,y-.088*s,v],[u,y-.024*s,v],.097*s,.104*s,12)
 if(hook)for(const e of [-1,1]){
  const root=[u,y-.023,v+e*.096],mid=[u-.012,y+.147,v+e*.069],tip=[hook[0],hook[1],hook[2]+e*.014]
  rod(mul(c,.37),root,mid,.006,.005,4)
  rod(mul(c,.24),mid,tip,.005,.006,4)
 }
}
function introduction(b,r,stock){
 const {box,wall,rod,tube,face}=b
 for(const s of [-1,1]){
  const u=s<0?5.45:7.87
  for(let k=0;k<3;k++){
   const v=6.42+1.84*k
   box([.031,.035,.044],u,.09,v,.21,2.72,1.73)
   for(const h of [.407,2.256])box(coal,u-.2*s,h,v,.196,.051,1.55)
   box([.69,1.38,1.95],u-.13*s,.15,v-.84,.043,2.647,.031)
   // 棚板はなく、縦の仕切りで五列に分けた浅い箱の奥に鉤が並ぶ。箱の内側だけが灯の色に染まる。
   for(let j=0;j<=5;j++)box(coal,u-.182*s,.44,v+(j-2.5)*.283,.154,1.79,.014)
   for(const y of [.42,2.22])box(steel,u-.182*s,y,v,.16,.024,1.45)
   for(const e of [-1,1])box(steel,u-.182*s,.42,v+e*.719,.16,1.824,.012)
   for(let i=0;i<4;i++){
    const y=.62+i*.395
    for(let j=0;j<5;j++){
     const z=v+(j-2)*.283,a=u-.226*s,color=palette[(k*7+i*3+j+1)%5],back=u-.1075*s
     const p=y+.12,w=.14
     face(color,[[back,p-.194,z-w],[back,p-.194,z+w],[back,p+.2,z+w],[back,p+.2,z-w]],[[-6.945,0],[-6.055,0],[-6.055,1],[-6.945,1]])
     rod(steel,[back,y+.335,z],[a+.03*s,y+.342,z],.008,.008,6)
     const start=b.length
     lamp(b,color,a,y+.12,z,1,[a+.045*s,y+.342,z])
     stock.push({start,end:b.length,color})
    }
   }
  }
 }
 for(const u of [5.34,8.25,11.17]){
  box(steel,u+.84,2,-1.49,1.61,.94,.1)
  wall(white,[u+.085,-1.43],[u+1.594,-1.43],2.048,2.894,r['球横'])
 }
 for(const x of [10,12,14]){
  box(dark,x,.08,9.07,.585,3.9,.59)
  box(steel,x,.094,9.07,.614,.056,.633)
  for(const k of [.381,3.249])box(silver,x,k,9.07,.602,.018,.621)
  wall([.92,.96,.99],[x+.277,8.76],[x-.277,8.76],.45,3.24,r['球'])
  wall([.52,.58,.74],[x-.31,8.79],[x-.31,9.35],.45,3.24,r['球'])
  wall(white,[x-.277,9.38],[x+.277,9.38],.45,3.24,r['球'])
 }
 // 黒いカーテンは通路の表側だけ。柱状の映像面の背面を露出させない。
 for(let k=0;k<52;k++){
  const x=8.23+.071*k
  wall(k%2?dark:coal,[x,13.715-.229*(x-8.23)],[x+.071,13.7-.229*(x-8.23)+.013*(k%2)],.08,3.942)
 }
 wall([.93,.95,.98],[15.55,11.44],[12.17,12.8],.42,3.39,r['球横'])
}

function plant(b,x,y,z,h,n,scale=1){
 const {face,rod,tube}=b
 if(y<H+1)tube([.094,.068,.034],x,y,z,.24*scale,.016,.259*scale)
 for(let i=0;i<n;i++){
  const az=i*2.39996,s=Math.sin(az),c=Math.cos(az)
  const reach=(.19+.36*(i%7)/6)*scale,peak=h*(.48+.55*(i%5)/4),f=i%2
  const p=j=>[x+s*reach*j*(.37+.55*j),y+peak*(1.58*j-.71*j*j-.24*j*j*j*f),z+c*reach*j*(.37+.55*j)]
  rod([.092,.183,.023],p(0),p(.44),.009,.006,4)
  let old
  for(let k=0;k<7;k++){
   const j=.26+.74*k/6,w=.062*scale*Math.sin(pi*k/6),m=p(j)
   const l=[m[0]-w*c,m[1]-.51*w,m[2]+w*s],r=[m[0]+w*c,m[1]-.67*w,m[2]-w*s]
   if(old){
    face([.076+.039*f,.241+.021*k,.024],[old[0],old[1],m,l])
    face([.021,.114+.014*k,.012],[old[1],old[2],r,m])
   }
   old=[l,m,r]
  }
 }
}
function possibility(b,r){
 const {tube,box,wall,face,rod,orb}=b
 for(const [index,[x,z,radius]] of displays.entries()){
  const d=radius-.34
  tube([.658,.649,.573],x,H+.007,z,radius,.015,radius,48)
  tube(white,x,H+.02,z,d*.38,.677,d*.41,22)
  tube(silver,x,H+.68,z,d*.58,.083,d*.58,28)
  tube([.827,.934,1.23],x,H+.761,z,d*.58,.016,d*.58,40)
  const point=t=>[x+.576*d*Math.sin(t),H+.778,z+.576*d*Math.cos(t)]
  const pattern=t=>[-11.5+.4*Math.sin(t),Math.cos(t)]
  for(let k=0;k<40;k++){
   const a=k*pi/20,c=(k+1)*pi/20
   face(white,[[x,H+.778,z],point(a),point(c)],[[-11.5,0],pattern(a),pattern(c)])
  }
  for(let i=0;i<8;i++){
   const t=i*pi/4,u=x+(d-.21)*Math.sin(t),v=z+(d-.21)*Math.cos(t)
   tube(steel,u,H+.034,v,.226,.066)
   tube([.338,.351,.346],u,H+.096,v,.245,.388)
   tube([.504,.52,.501],u,H+.473,v,.251,.017,.247)
   tube([.56,.595,.612],u,H+.488,v,.25,.025)
   const xx=x+d*.5*Math.sin(t),zz=z+d*.5*Math.cos(t)
   tube([.924,.776,.218],xx,H+.779,zz,.128,.008)
   tube([.827,.733,.508],xx,H+.788,zz,.075,.004)
   if(i===2||i===4)orb(palette[(index+i)%5],xx,H+.912,zz,.088,.127)
  }
  // 吊り糸の切り上がりは円卓の上部から一側へ緩く下げる。
  tube(white,x,8.716,z,d,.154,d,40)
  const threads=Math.ceil(d*166)
  for(let j=0;j<threads;j++){
   const a=j*2*pi/threads,u=x+d*Math.sin(a),v=z+d*Math.cos(a)
   const low=H+.67+1.82*(.5+.5*Math.cos(a+index*1.7))+.019*Math.sin(27*j)
   const l=.021*Math.cos(a),g=.021*Math.sin(a)
   face(mul([.811,.797,.763],.91+.09*Math.sin(j*41.67)),[[u,low,v],[u+l,low,v-g],[u+l,8.78,v-g],[u,8.78,v]])
  }
  const t=[-.42,-2.05,-2.34,-1.38][index]
  const [l,lo,rt,hi]=r['縦'+index]
  const sheet=f=>[x+(d+.039)*Math.sin(t+(f-.5)*.56/d),z+(d+.039)*Math.cos(t+(f-.5)*.56/d)]
  for(let k=0;k<9;k++)wall(white,sheet(k/9),sheet((k+1)/9),H+1.87,H+4.11,[l+(rt-l)*k/9,lo,l+(rt-l)*(k+1)/9,hi])
 }
 // 5月掲載のエネフロの写真。個々のモニターを取りやめ、長い操作卓と連続する投影面を分離。
 // 中央での背合わせ配置と幅は、歩ける床を確保した推定。
 for(const side of [-1,1]){
  const x=2.96+side*.965
  box(white,2.96+.045*side,H,-.025,.087,3.58,8.937)
  for(let k=0;k<2;k++){
   const z=-4.466+4.46*k
   wall([1.01,1.12,1.19],[2.96+side*.093,z+(side>0?4.46:0)],[2.96+side*.093,z+(side<0?4.46:0)],H+.35,H+3.27,r[k?'街':'風景'])
  }
  for(let i=0;i<6;i++){
   const z=-3.75+1.49*i
   box(white,x,H+.48,z,.552,.417,1.483)
   box([.893,.872,.836],x,H+.891,z,.564,.046,1.485)
   box(white,x,H,z-.722,.514,.506,.036)
   box(steel,x+.286*side,H+.729,z-.674,.01,.013,.012)
   for(const t of [-.363,.363]){
    tube(gold,x,H+.939,z+t,.122,.012)
    tube([.733,.712,.552],x,H+.952,z+t,.073,.005)
    tube(steel,x+.197*side,H+.939,z+t+.153,.034,.021)
   }
   tube(silver,x+.652*side,H,z,.215,.418)
   tube([.671,.676,.644],x+.652*side,H+.418,z,.235,.049)
  }
  box(white,x,H,4.42,.514,.506,.036)
 }
 // 植物の根と土に関わる発電展示。独立した白い角鉢と黄のタマゴ受け。
 for(const [x,z,h] of [[6.96,3.28,1.36],[-5.12,-7.82,1.86]]){
  box(steel,x,H,z,1.137,.04,.881)
  box(white,x,H+.036,z,1.2,.814,.94);box([.067,.049,.033],x,H+.85,z,1.088,.02,.841)
  for(const k of [-.57,.57])box(white,x+k,H+.83,z,.07,.134,.97)
  for(const k of [-.44,.44])box(white,x,H+.83,z,1.2,.134,.074)
  for(let i=0;i<5;i++)box(silver,x-.604,H+.184+i*.026,z-.19,.012,.014,.257)
  box(silver,x-.108,H+.51,z-.474,.296,.247,.014)
  box([.279,.294,.302],x-.111,H+.537,z-.487,.254,.204,.016)
  box([.694,.727,.744],x+.127,H+.528,z-.479,.142,.229,.015)
  for(let k=0;k<9;k++)box(steel,x+.12,H+.573+k*.016,z-.489,.113-.017*(k%3),.004,.004)
  if(x>0){
   // 来場記の接写。透明カバーの内側の円盤と黄の受けが葉の間に見える。
   box(steel,x,H+.91,z-.047,.608,.267,.446)
   box(silver,x,H+1.177,z-.047,.641,.022,.466)
   tube(steel,x,H+1.20,z-.047,.218,.018,.219,32)
   for(let i=0;i<4;i++)tube(i%2?steel:silver,x,H+1.217+i*.002,z-.047,.195-i*.036,.003,.194-i*.036,32)
   tube(gold,x,H+1.225,z-.047,.074,.007)
   for(const side of [-1,1]){
    rod(silver,[x-.31,H+1.288,z-.047+.222*side],[x+.31,H+1.288,z-.047+.222*side],.005)
    rod(silver,[x+.31*side,H+1.288,z-.269],[x+.31*side,H+1.288,z+.175],.005)
    for(const v of [-.269,.175])tube(silver,x+.31*side,H+1.19,z+v,.005,.098,.005,4)
   }
   plant(b,x+.215,H+.877,z+.277,h,20)
   plant(b,x-.324,H+.877,z+.151,h*.83,22,.92)
   plant(b,x+.386,H+.877,z-.331,h*.39,14,.66)
   plant(b,x-.387,H+.877,z-.309,h*.287,13,.74)
   plant(b,x+.019,H+.877,z-.344,h*.21,10,.553)
   for(let k=0;k<3;k++){
    const a=[x+.144+k*.043,H+1.17+k*.063,z-.113]
    rod([.152,.248,.064],[x+.153,H+.874,z-.087],a,.009)
    face([.318,.046,.058],[a,[a[0]+.16,a[1]+.031,a[2]-.15],[a[0]+.27,a[1]-.026,a[2]-.18],[a[0]+.161,a[1]+.024,a[2]-.017]])
   }
   tube(white,x-.727,H,z+.24,.167,.912,.169)
  }else{
   // 別の実写で確認した土の縁と背の高い細葉。
   tube(white,x,H+.886,z,.446,.065,.459,24)
   tube([.091,.062,.036],x,H+.949,z,.431,.021,.438,24)
   for(let j=0;j<6;j++){
    const u=x+.29*Math.cos(j*1.153),v=z+.29*Math.sin(j*1.153)
    rod([.28,.381,.093],[u,H+.951,v],[u+.045,H+2.8,v+.042],.018,.008,5)
    plant(b,u,H+1.16,v,h*.94,7,.62)
   }
   box(white,x-.727,H,z+.24,.311,.912,.382)
  }
  tube(gold,x-.727,H+.912,z+.24,.151,.014)
  tube([.83,.776,.304],x-.727,H+.925,z+.24,.108,.009)
 }
 // 「流れを発見！」。4月の体験記と別方向の写真で交互の5台・4台を確認。
 // 上の画面の数字は参加中に変わるため固定表示せず、丸い軌跡だけを描く。
 box([.77,.775,.768],-7.726,H,-4.18,.138,2.736,2.983)
 wall(white,[-7.65,-5.245],[-7.65,-5.59],H+2.176,H+2.669,r['流れ'])
 box(coal,-7.637,H+1.941,-4.18,.048,.514,.797)
 wall([1.19,1.32,1.59],[-7.611,-3.806],[-7.611,-4.554],H+1.974,H+2.427,r['表示'])
 for(let k=0;k<9;k++){
  const z=-5.485+.326*k,y=H+(k%2?.682:1.162)
  box([.475,.49,.483],-7.647,H+.055,z,.026,y-H-.057,.031)
  box(white,-7.64,y+.193,z,.045,.441,.256)
  const [l,low,rgt,t]=r['記号'],w=(rgt-l)/3
  wall([.931,.932,.922],[-7.613,z+.111],[-7.613,z-.111],y+.231,y+.572,[l+k%3*w,low,l+(k%3+1)*w,t])
  rod(white,[-7.653,y,z],[-7.537,y,z],.084,.07,14)
  rod(steel,[-7.532,y,z],[-7.505,y,z],.067,.071,14)
  rod(white,[-7.501,y,z],[-7.486,y,z],.052,.053,14)
 }
 box(white,-7.632,H,-5.799,.29,1.084,.196)
 tube(gold,-7.63,H+1.084,-5.798,.092,.009)
 // 振動力発電の床と街の投影面。
 wall([1.19,1.24,1.41],[17.026,5.14],[17.026,-.64],H+.146,H+3.32,r['街'])
 box([.49,.516,.54],15.71,H+.01,2.6,2.74,.071,5.268)
 for(let j=0;j<5;j++){
  const z=.53+j*1.02
  tube([.133,.15,.164],15.4,H+.081,z,.336,.012)
  tube(gold,15.4,H+.095,z,.22,.009)
 }
 for(const z of [0,5.21]){tube(steel,14.38,H,z,.024,.92);tube(steel,14.38,H,z,.138,.018)}
 rod(steel,[14.38,H+.884,0],[14.38,H+.884,5.21],.016)
 // 体験端末の奥の発電映像、風車と三枚の翼。
 for(const x of [1.4,4.18,6.96]){
  box(white,x,H,-11.21,2.51,2.84,.364)
  wall([.54,.74,.954],[x-1.14,-11],[x+1.14,-11],H+.916,H+2.65,r['街'])
  rod(white,[x,H+.944,-10.975],[x,H+1.92,-10.975],.048,.032)
  for(let k=0;k<3;k++)rod(white,[x,H+1.92,-10.93],[x+.64*Math.cos(k*2*pi/3),H+1.92+.64*Math.sin(k*2*pi/3),-10.94],.057,.012)
 }
}

function lights(b){
 const {face}=b
 // 会期155〜171秒と来場者の見上げ写真。段ごとに上下する楕円状の吊り列。
 // 位置・数・波形は写真からの近似。筐体間の暗い隙間と明るい点を分離。
 for(let k=0;k<=18;k++){
  const d=.148+k*.344,count=3+6*k
  for(let j=0;j<count;j++){
   const a=pi*2*(j+(k%2)*.5)/count,x=-15.34+d*Math.sin(a),z=d*1.238*Math.cos(a)
   if(z>3.16&&x>-14.2)continue
   const h=H+2.08+1.6*(1-Math.exp(-d*.76))+.36*Math.sin(2.52*d+a*2)+.08*d
   const top=12.86-.55*d
   const color=[d,a,(k*29+j*17)%73/73]
   for(const side of [-3,-4]){
    if(side===-4&&d>5.82)continue
    face(color,[[x,h,z],[x,h,z],[x,top,z],[x,top,z]],[[side+.1,h],[side+.9,h],[side+.9,top],[side+.1,top]])
   }
  }
 }
}

function shop(b,r){
 const {wall,box,tube,orb,rod,face}=b
 // 返却台は端末と回収部を分ける。会期記録の表示は一場面、獲得数は固定しない。
 box([.349,.362,.396],-4.24,F,1.16,1.06,.88,5.81)
 for(let k=0;k<4;k++){
  const z=-1.68+1.36*k
  wall([.885,.88,.908],[-4.114,z],[-4.114,z+1.36],.944,2.634,r['返却'])
  for(const d of [.34,1.02]){
   tube(gold,-4.474,.954,z+d,.137,.01)
   if(k===1&&d<.4)orb(palette[4],-4.474,1.076,z+d,.084,.114)
  }
 }
 box(white,-7.362,.08,4.674,2.52,.832,.53)
 for(let j=0;j<6;j++){
  const x=-8.39+j*.409
  tube(silver,x,.91,4.62,.13,.025);orb(white,x,1.051,4.62,.093,.116)
 }
 wall(white,[-3.59,4.61],[-3.59,6.87],.864,2.391,r['技術'])
 wall(white,[4.67,7.22],[4.67,11.91],.183,3.28,r['技術'])
 wall(white,[2.99,12.08],[2.99,15.91],.24,3.19,r['出口'])
 for(let i=0;i<3;i++){
  const x=-2.48+2.28*i
  box([.262,.251,.233],x,.079,7.45,2.269,.489,.567)
  box([.5,.485,.438],x,.158,7.735,2.266,.431,.024)
  box([.587,.577,.541],x,.58,7.292,2.27,2.23,.097)
  box(silver,x,.095,7.747,.009,.485,.012)
  box([.612,.602,.562],x,2.74,7.383,2.272,.214,.537)
  box([1.635,1.48,1.195],x,2.721,7.592,2.206,.018,.021)
  for(const u of [x-1.123,x+1.123]){
   box(steel,u,.614,7.365,.021,2.101,.023)
   for(let k=0;k<14;k++)box(silver,u,.694+.147*k,7.38,.011,.018,.005)
  }
  for(const h of [.602,.986,1.37,...(i===0?[1.769]:[])]){
   box([.603,.63,.611],x,h,7.491,2.252,.019,.458)
   box([.838,.889,.889],x,h+.011,7.725,2.254,.012,.025)
   for(let j=0;j<6;j++){
    const u=x-.936+j*.369
    if(i===0&&h>1.7){
     const n=h+.296
     orb([.66,.647,.62],u,n,7.502,.195,.261)
     for(const side of [-1,1])orb(white,u+side*.133,h+.099,7.607,.064,.053,6)
     for(let k=0;k<6;k++){
      const point=t=>[u+.176*Math.sin(t),n+.052*Math.cos(t*3.),7.508+.127*Math.cos(t)]
      rod([.433,.42,.39],point(k*pi/6-pi*.5),point((k+1)*pi/6-pi*.5),.003,.003,3)
     }
    }else if(i===0&&h>1.1){
     tube(white,u,h+.021,7.54,.091,.172,.097)
     for(let k=0;k<7;k++){
      const pt=t=>[u+.079+.071*Math.sin(t*pi/7),h+.116+.056*Math.cos(t*pi/7),7.54]
      rod(white,pt(k),pt(k+1),.013,.013,5)
     }
    }else if(i===0||i===2&&j>=3){
     const n=3+(i*2+j)%3
     for(let k=0;k<n;k++){
      box(k%2?white:[.612,.611,.606],u,h+.021+.039*k,7.538,.319,.036,.348)
     }
     const y=h+.022+.039*n
     face(white,[[u-.144,y,7.69],[u+.144,y,7.69],[u+.144,y,7.393],[u-.144,y,7.393]],[[.316,.066],[.637,.066],[.637,.411],[.316,.411]])
    }else{
     const n=2+(i+j)%3,print=(i+j)%2?steel:white
     for(let k=0;k<n;k++){
      const y=h+.031+.054*k,w=.158-.004*k
      const fabric=mul((i+j)%2?white:dark,.84+.046*k)
      box(fabric,u,y,7.525,w*2,.049,.302)
      rod(fabric,[u-w,y+.024,7.675],[u+w,y+.024,7.675],.024,.024,6)
     }
     const top=h+.027+.054*n
     for(let row=0;row<3;row++){
      const start=u-.061+.053*row
      for(let k=0;k<4-row;k++)tube(print,start,top,7.49+.045*k,.023,.003,.022,8)
     }
    }
    // 札は位置と印字の行のみ。読めない単価は入れない。
    box(white,u,h-.038,7.747,.108,.054,.005)
    for(let k=0;k<3;k++)box(steel,u-.008,h-.027+.011*k,7.752,.076-.019*(k%2),.003,.002)
   }
  }
  if(i===0)continue
  rod(silver,[x-1.091,2.484,7.525],[x+1.091,2.484,7.525],.011,.011,6)
  for(let j=0;j<4;j++){
   const u=x-.808+.537*j,c=j%2===0&&i===1?dark:white
   const y=2.375-.019*(j%3),z=7.536
   for(const d of [-1,1]){
    rod(silver,[u+d*.166,y,z],[u+d*.166,2.49,z],.007,.007,4)
    box(steel,u+d*.166,y-.019,z+.013,.025,.047,.019)
   }
   for(let k=0;k<8;k++){
    const b=(t,h)=>[u-.217+.05425*t,h,z+.009*Math.cos(t*1.58)]
    face(mul(c,.93+.07*Math.sin(k*1.58)),[b(k,y-.544),b(k+1,y-.544),b(k+1,y),b(k,y)])
   }
   if(j===3){
    orb(silver,u,y-.281,z+.012,.118,.162,12)
   }else{
    wall([.84,.863,.885],[u-.187,z+.017],[u+.187,z+.017],y-.464,y-.232,r[j===1?'館名':'景色'])
   }
  }
 }
 // 会計、銀のタマゴ、透明球と下部のカプセル排出筒。
 box([.37,.36,.325],-4.91,.08,10.03,1.23,1.05,3)
 box(white,-4.9,1.13,10.03,1.31,.086,3.06)
 box(dark,-4.93,1.21,10.1,.15,.357,.474)
 const x=-.15,z=10.28
 tube(steel,x,.08,z,.794,.087)
 tube(white,x,.166,z,.729,.091)
 for(let j=0;j<6;j++){
  const a=j*pi/3,dx=Math.sin(a),dz=Math.cos(a)
  rod(white,[x+.69*dx,.226,z+.69*dz],[x+.24*dx,1.26,z+.24*dz],.059,.102)
  for(let k=0;k<15;k++){
   const distance=.474-.0095*k
   tube(k%2?steel:silver,x+distance*dx,.612+.042*k,z+distance*dz,.057,.042,.063,8)
  }
  const pivot=[x+.421*dx,.914,z+.421*dz]
  rod(steel,pivot,[x+.535*dx,.914,z+.535*dz],.113,.109)
  rod(silver,[x+.527*dx,.914,z+.527*dz],[x+.541*dx,.914,z+.541*dz],.089)
  rod(white,[x+.543*dx,.862,z+.543*dz],[x+.543*dx,.967,z+.543*dz],.013)
 }
 tube(silver,x,1.231,z,.542,.13,.58,28)
 for(let j=0;j<25;j++){
  const a=2.39996*j
  orb([.857,.84,.808],x+Math.sin(a)*.093*Math.sqrt(j),1.434+.021*(j%4),z+Math.cos(a)*.093*Math.sqrt(j),.069,.069,7)
 }
 for(let k=0;k<2;k++){
  const long=k===0
  const point=j=>{
   const a=pi*j/24
   return long?[x+.701*Math.sin(2*a),1.972+.122*Math.sin(2*a),z+.7*Math.cos(2*a)]:
    [x+.7*Math.cos(k*.25*pi)*Math.sin(a),1.959+.7*Math.cos(a),z+.7*Math.sin(k*.25*pi)*Math.sin(a)]
  }
  for(let j=0;j<24;j++)rod(silver,point(j),point(j+1),.009,.009,4)
 }
 const item=[x+.66,z+.382]
 box(steel,item[0],.091,item[1],.036,1.023,.036)
 wall(white,[x+.422,z+.414],[x+.9,z+.414],.706,1.399,r['くじ'])
 // 柱面の発電技術のパネルと出口脇の縦長の植物図。
 wall(white,[2.99,15.92],[2.99,16.92],.29,2.61,r['出口'].map((a,i)=>i===0?a+.214:a))
}

const queueLines=[[[355.08,-10.58],[356.41,5.98]],[[357.29,-9.03],[358.49,5.82]],[[359.53,-8.11],[360.62,5.41]],[[361.64,-7.9],[362.41,5.48]]]
for(const [a,b] of queueLines)fences.push([local(...a),local(...b)])
const signs=[[348.97,-28.83,-.52,.854],[386.93,-54.92,-.57,-.822]]
const lawns=[
 [[348.60,-25.65],[347.78,-50.26],[351.07,-53.98],[355.27,-56.68],[361.8,-58.07],[388.65,-58.53],[390.95,-43.03],[384.52,-40.39],[380,-47],[372,-53],[363,-55],[357,-52],[352,-46],[350.64,-39],[352.63,-28.25]],
 [[365.72,-9.06],[377.52,-7.26],[376.11,-5.31],[371.74,-5.32],[371.78,8.21],[362.98,8.21]]]

// 20cm格子の誤った土の隆起・下草は芝張りの内部のみ抑える。葉を発生させる判定を最後に外し、
// 乱数列を保ったまま同じ格子区画の隣地の株を動かさない。樹木・床下の地形データは編集しない。
export function electricityTurf(cells,key){
 for(let z=-8;z<=1;z++)for(let x=43;x<=48;x++){
  const cell=cells.get(key(x,z))
  if(!cell?.interior)continue
  for(let i=0;i<1600;i++){
   if(!cell.data[4*i]&&!cell.data[4*i+2])continue
   const a=cell.x+i%40*.2,b=cell.z+Math.floor(i/40)*.2
   if(!lawns.some(poly=>inRoom(a,b,poly)))continue
   cell.interior[i]=0
   cell.data[i*4+2]=0
  }
 }
}
// 南の設備基壇は写真5と既存点群で輪郭が取れる部分。外周壁の頂部は点群で4.35m。
const southWall=z=>381.24-.041*(z-2.67)**2
function service(b){
 const {face,wall,floor,rod}=b
 const cement=[.441,.46,.464],metal=[.382,.435,.498],foot=[[371.8,-5.17],[377.57,-5.17]]
 for(let j=0;j<=24;j++){
  const z=-5.18+j*.56
  foot.push([southWall(z)-.18,z])
 }
 foot.push([371.8,8.26])
 const base=foot.map(q=>local(...q))
 floor(cement,base,.584)
 for(let j=0;j<base.length;j++)wall(mul(cement,.8),base[j],base[(j+1)%base.length],-.012,.584)
 const end=z=>garden(southWall(z),4.562,z)
 for(let j=0;j<28;j++){
  const z=-6.05+j*.511
  const v=end(z),u=end(z+.511)
  face(metal,[v,u,[u[0],0,u[2]],[v[0],0,v[2]]])
  rod(silver,v,u,.074,.074,5)
  for(let k=0;k<5;k++){
   const a=end(z+.102*k)
   rod([.294,.34,.382],a,[a[0],.041,a[2]],.021,.021,4)
  }
  if(!(j%2)){
   const post=(z,y)=>garden(southWall(z)-.45,y,z)
   rod(silver,post(z,.56),post(z,1.54),.031)
   for(const y of [1.081,1.54])rod(silver,post(z,y),post(z+1.022,y),.022)
  }
 }
 for(let j=0;j<7;j++){
  const a=garden(371.803,.581,-5.13+j*1.91)
  rod(steel,a,[a[0],-.002,a[2]],.009,.009,4)
 }
 // 点群の展開で暗部として連続する桁と斜材。躯体裏側の非公開範囲には通路を設けない。
 const section=(theta,y,f=0)=>{
  const angle=theta*pi/180,r=.988-(.023-.000192*(-theta-33))*y-.00067*y*y+f
  return [26.32*r*Math.cos(angle),y,18.78*r*Math.sin(angle)]
 }
 const iron=[.044,.057,.072],rib=[.086,.107,.142]
 for(const [a,d,l,h] of [[-84,-76,3.83,5.16],[-76,-68,4.03,5.48],[-68,-60,4.16,5.5],[-60,-52.6,3.54,5.59],[-52.6,-44.3,.028,5.03],[-44.3,-36.01,.028,4.68],[-36.01,-32.9,.028,4.39]]){
  const low=section(a,l),near=section(d,l),top=section(a,h),far=section(d,h)
  rod(iron,low,near,.087,.09,4);rod(iron,top,far,.087,.09,4)
  rod(rib,low,far,.107,.107,4);rod(iron,top,near,.133,.135,4)
  rod(iron,low,top,.094,.112,4)
  if(l<1){
   const leaf=z=>[z[0]*.972,z[1],z[2]*.972]
   rod(iron,section(a,2.69,-.02),section(d,2.69,-.02),.064,.064,4)
   for(let i=0;i<3;i++){
    const angle=a+(d-a)*i/3
    rod(iron,leaf(section(angle,.04)),leaf(section(angle,2.75)),.043,.043,4)
   }
   rod(iron,low,leaf(low),.108,.121,4)
  }
 }
 for(const t of [-93.76,-91.68,-89.63])rod(iron,section(t,.03),section(t,2.591),.048,.048,4)
 rod(iron,section(-93.76,2.58),section(-89.63,2.58),.061,.061,4)
}
function porch(b,r){
 service(b)
 const {face,box,tube,wall,rod,floor}=b
 const entryPaving=[[347.86,-25.59],[352.56,-28.23],[353.31,-23.65],[359.09,-15.81],[365.49,-9.04],[362.82,7.04],[351.02,8.01],[347.87,8.01]].map(q=>local(...q))
 const paving=v=>face(white,v,v.map(()=>[-8,0]))
 for(const tri of T.ShapeUtils.triangulateShape(entryPaving.map(p=>new T.Vector2(...p)),[]))
  paving(tri.map(i=>[entryPaving[i][0],.005,entryPaving[i][1]]))
 const landing=(u,v)=>[u,F-(v-18.599)*.066/3.291,v]
 for(let j=0;j<13;j++){
  const a=-1.3+j*.75
  for(let k=0;k<5;k++){
   const v=18.599+.6582*k,h=v+.6582
   paving([landing(a,v),landing(a+.75,v),landing(a+.75,h),landing(a,h)])
  }
 }
 for(let k=0;k<4;k++){
  const z=-17.99+k*.064
  for(let i=0;i<31;i++){
   const x=341.21+i*.385
   rod([.707,.523,.134],garden(x,.009,z),garden(x+.373,.009,z-.012),.011,.011,5)
  }
 }
 for(const [i,j] of [[-.06,3.04],[3.83,6.88]]){
  wall(steel,[i,18.623],[j,18.623],2.7,3.162)
  for(const x of [i,j]){
   box(silver,x,.026,18.597,.088,2.683,.133)
   box(dark,x,.026,18.53,.125,2.58,.074)
   const edge=x===i?x+.051:x-.051
   box([.43,.459,.48],edge,.07,18.51,.018,2.51,.135)
   box(steel,edge,.11,18.48,.034,.082,.22)
  }
  for(const y of [.081,.088])box(steel,(i+j)/2,y,18.63,j-i,.005,.053)
  box(silver,(i+j)/2,2.61,18.714,j-i+.09,.126,.21)
  box(lit,(i+j)/2,2.597,18.711,j-i-.088,.017,.048)
 }
 for(const [i,j] of [[-1.5,-.06],[3.04,3.83],[6.88,10.91]]){
  wall([.034,.048,.059],[i,18.578],[j,18.578],.02,3.18)
  const n=Math.ceil((j-i)/1.17)
  for(let k=0;k<n;k++){
   const left=i+(j-i)*k/n,right=i+(j-i)*(k+1)/n
   wall([.067,.088,.103],[left,18.609],[right,18.609],.13,2.71)
   wall([.12,.148,.155],[left,18.611],[right,18.611],1.74,2.46)
   face([.082,.109,.118],[[left,.24,18.614],[right,.99,18.614],[right,1.35,18.614],[left,.68,18.614]])
   box(steel,left,.081,18.636,.049,2.645,.055)
  }
  rod(silver,[i,.142,18.64],[j,.142,18.64],.035)
 }
 // 斜柱は屋内の通路側へ張り出さず、出入口の見切りより手前で桁を受ける。
 for(const x of braces){
  const a=[x,.057,19.51],d=[x+.77,3.192,18.965]
  rod([.315,.32,.332],a,d,.234,.228,20)
  tube(steel,x,.062,19.51,.263,.035,.25,20)
  rod(silver,[x+.727,3.025,18.992],d,.245,.245,20)
 }
 // 斜柱の手前を横切る一本の白い灯（957bbd…、6d91f0…）。長さは柱の間隔3.7mとの比。
 box([1.41,1.33,1.19],3.25,2.912,19.36,9.4,.075,.075)
 box(steel,4.61,3.097,18.336,11.82,.159,1.91)
 // 外皮の実測点から開口の見付けを折り下ろす。
 const lip=[[-1.77,.075,18.665],[-1.13,2.31,18.18],[1.829,3.184,18.147],[6.69,3.19,17.25],[10.444,2.41,17.06],[11.63,.24,17.08]]
 const jamb=[[-1.51,.056,18.66],[-1.51,3.18,18.66],[1.829,3.18,18.66],[6.69,3.18,18.66],[10.91,3.18,18.66],[10.91,.056,18.66]]
 for(let i=0;i<lip.length-1;i++){
  face(mul(silver,.8),[lip[i],lip[i+1],jamb[i+1],jamb[i]])
  const back=p=>[p[0],p[1]-.032,p[2]-.083]
  face(steel,[jamb[i],jamb[i+1],back(jamb[i+1]),back(jamb[i])])
  rod(silver,lip[i],lip[i+1],.046,.046,5)
 }
 // 庇上端の実測勾配。梁・振れ止め・斜め照明は会期の写真から。
 const roof=(x,z,dy=0)=>garden(x,4.102-.059*(x-349.835)-.007*(z+22.97)+dy,z)
 const grid=[[-20.22,350.26,353.08],[-14,350.42,358.1],[-9.04,350.665,365.31],[-4.07,350.79,364.54],[.08,350.98,363.91],[4.02,351.07,363.39],[7.76,351.166,362.63]]
 // 天井の板、軒先の折板、白い角柱。外形は実測モデルの上端に一致させ、内側へ重ねる。
 const eaves=[[350.99,8.09],[349.84,-22.97],[352.06,-23.97],[354.58,-20.28],[357.26,-16.58],[359.84,-13.59],[362.71,-10.72],[365.9,-8.87],[363.04,6.87]]
 for(const tri of T.ShapeUtils.triangulateShape(eaves.map(([x,z])=>new T.Vector2(x,z)),[]))face([.505,.5,.485],tri.map(i=>roof(...eaves[i],-.03)))
 eaves.forEach((p,i)=>{
  const q=eaves[(i+1)%eaves.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/d*.02,nz=-(q[0]-p[0])/d*.02
  const out=([x,z],h)=>roof(x+nx,z+nz,h),inn=([x,z],h)=>roof(x-nx,z-nz,h)
  for(const side of [out,inn])face([.69,.695,.7],[side(p,-.06),side(q,-.06),side(q,.17),side(p,.17)])
 })
 for(const [x,z] of columns.slice(0,10)){
  const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,d])=>local(x+a*.105,z+d*.105)),top=roof(x,z,-.03)[1]
  c.forEach((p,i)=>wall([1.06,1.07,1.06],p,c[(i+1)%4],0,top))
 }
 for(let j=0;j<grid.length;j++){
  const [z,l,h]=grid[j]
  rod(white,roof(l,z,-.12),roof(h,z,-.12),.109,.109,4)
  if(j){
   const [d,x,w]=grid[j-1]
   rod(white,roof(x,d,-.1),roof(l,z,-.1),.096,.096,4)
   for(const s of [0,1]){
    const a=roof(s?x:w,d,-.217),q=roof(s?h:l,z,-.217)
    rod(white,a,q,.025,.025,4)
    rod([2.47,2.02,1.44],[a[0],a[1]-.033,a[2]],[q[0],q[1]-.033,q[2]],.017,.017,4)
   }
   for(let i=1;i<6;i++){
    const f=i/6
    rod(white,roof(l+(h-l)*f,z,-.06),roof(x+(w-x)*f,d,-.06),.045,.045,4)
   }
  }
  if(j>=2&&j<6){
   rod(white,garden(354.91+.35*(j-2),0,z),roof(354.91+.35*(j-2),z,-.05),.083,.083,6)
   const u=local(354.91+.35*(j-2),z)
   // 庇下の案内モニターの裏と柱の送風機。外周リムと放射状のガードを分離。
   const [a,d]=u
   const fp=(angle,r,t=0)=>[a+.45*Math.cos(angle)*r-.89*(t+.23),2.98+r*Math.sin(angle),d+.89*Math.cos(angle)*r+.45*(t+.23)]
   rod(white,fp(0,0,-.21),fp(0,0,.048),.073,.061,10)
   for(let i=0;i<16;i++){
    const f=i*pi/8
    rod(silver,fp(f,.232),fp(f+pi/8,.232),.009,.009,4)
    rod(silver,fp(0,0,.058),fp(f,.232),.003,.003,3)
    if(i%4===0)face(white,[fp(f,.024),fp(f,.201),fp(f+.49,.213),fp(f+.67,.071)])
   }
   {
    const a=[u[0]-.44,u[1]+.217],d=[u[0]+.44,u[1]-.217]
    wall(coal,a,d,2.19,2.741)
    for(let i=0;i<5;i++)rod(steel,[a[0]+i*.17-.019,2.26,a[1]-i*.084-.036],[a[0]+i*.17-.019,2.67,a[1]-i*.084-.036],.008,.008,4)
    wall([.723,.83,.994],[a[0]+.014,a[1]+.024],[d[0]+.014,d[1]+.024],2.224,2.702,r['球横'])
   }
  }
 }
 for(const [a,d] of fences){
  rod(dark,[a[0],.87,a[1]],[d[0],.87,d[1]],.024)
  for(let j=0;j<=6;j++){
   const u=a[0]+(d[0]-a[0])*j/6,v=a[1]+(d[1]-a[1])*j/6
   tube(silver,u,.004,v,.14,.033);tube(silver,u,.037,v,.021,.884)
  }
 }
 for(const [x,z,m,n] of signs){
  const [u,v]=local(x,z),a=S*m+C*n,d=-C*m+S*n
  const p=(t,y,r)=>[u+a*t-d*r,y,v+d*t+a*r]
  const shape=[[-1.48,.77],[-1.07,1.69],[.4,2.16],[1.37,1.85],[1.16,.018],[-.83,.018]]
  const f=shape.map(([t,h])=>p(t,h,.115))
  const [l,lo,rt,hi]=r['館名']
  face([1,1,1],f,shape.map(([t,h])=>[l+(rt-l)*(t+1.48)/2.85,lo+(hi-lo)*(h-.018)/2.142]))
  for(let j=0;j<f.length;j++){
   const k=(j+1)%f.length
   face(white,[f[j],f[k],p(...shape[k],-.115),p(...shape[j],-.115)])
  }
  face(white,shape.map(([t,h])=>p(t,h,-.115)))
 }
 // 点群で判別できる芝端・建物際をなぞり、列の足下は覆わない。
 for(const lawn of lawns){
  const rim=lawn.map(q=>local(...q))
  floor([.357,.429,.227],rim,.021)
  for(let i=0;i<rim.length;i++){
   const a=rim[i],d=rim[(i+1)%rim.length]
   wall([.087,.127,.026],a,d,-.015,.022)
   const count=Math.floor(Math.hypot(d[0]-a[0],d[1]-a[1])*9)
   for(let j=0;j<count;j++){
    const u=a[0]+(d[0]-a[0])*j/count,v=a[1]+(d[1]-a[1])*j/count
    face([.142,.283,.052],[[u,.02,v],[u+.055,.02,v+.03],[u+.017,.04+.016*Math.sin(j*17),v]])
   }
  }
 }
}

// くじの透明球は独立した曲面。奥の棚・白いカプセルを先に描き、照明の細い映り込みだけを重ねる。
function globe(shell,light){
 const geometry=new T.SphereGeometry(.7,32,18)
 geometry.translate(...world(-.15,1.959,10.28))
 const material=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,
  fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal);
   vec3 eye=normalize(cameraPosition-P);
   vec3 reflected=reflect(-eye,n);
   float edge=pow(1.-sat(dot(eye,n)),2.77);
   float slots=smoothstep(.968,.998,cos(11.*reflected.z+5.*reflected.x));
   float lamp=pow(sat(dot(reflected,normalize(vec3(.5,.82,.15)))),72.);
   float highlight=slots*smoothstep(.73,.83,reflected.y);
   gl_FragColor=vec4(haze(vec3(.73,.796,.854)+lamp+.71*highlight,P),min(.92,.046+.58*edge+.73*lamp+.44*highlight));
  }`})
 const glass=new T.Mesh(geometry,material)
 glass.name='E08 くじの透明球';glass.userData.group=46
 attachDetail(shell,glass)
 return glass
}

// 受け渡し通路で棚の実体を指したときだけ1個を取り出す。壁越し・別フロアからの選択を防ぐ。
function handset(shell,light,shelf,stock){
 const b=batch(shell,light,'手元のタマゴ',null)
 b.orb([1,1,1],0,0,0,.073,.096,20)
 b.rod([.47,.455,.445],[0,-.099,0],[0,-.068,0],.047,.073,20)
 b.rod([.49,.475,.465],[0,-.068,0],[0,-.018,0],.073,.079,20)
 for(const side of [-1,1])b.rod(silver,[side*.059,-.073,0],[side*.093,-.03,.058],.007)
 const hand=b.finish()
 hand.geometry.translate(-X,0,-Z);hand.visible=false
 const colors=hand.geometry.attributes.color,original=colors.array.slice(),index=shelf.geometry.index
 const ray=new T.Raycaster(),direction=new T.Vector3()
 let picked,copy,camera
 function giveBack(){
  if(!picked)return
  index.array.set(copy,picked.start);index.needsUpdate=true
  picked=copy=camera=null;hand.visible=false
 }
 function take(cam,pointer){
  const p=cam.position,[u,v]=local(p.x,p.z)
  if(p.y>2.23||u<5.82||u>7.54||v<5.35||v>11.77||picked||!shelf.visible)return false
  ray.setFromCamera(pointer,cam);ray.far=1.92
  const hit=ray.intersectObject(shelf,false)[0]
  if(!hit)return false
  const item=stock.find(o=>hit.faceIndex*3>=o.start&&hit.faceIndex*3<o.end)
  if(!item)return false
  picked=item;camera=cam
  copy=index.array.slice(item.start,item.end)
  index.array.fill(copy[0],item.start,item.end);index.needsUpdate=true
  for(let i=0;i<colors.count;i++){
   if(original[i*3]>.5)colors.setXYZ(i,...mul(item.color,original[i*3]))
  }
  colors.needsUpdate=true
  return true
 }
 function move(u,v,y){
  if(!picked)return
  if(y>7.01||y<1.34||u< -3&&y<2.3&&v>=4.8||v>13.72||!Number.isFinite(level(u,v,y))){
   giveBack();return
  }
  camera.getWorldDirection(direction)
  const length=Math.hypot(direction.x,direction.z)||1
  const dx=direction.x/length,dz=direction.z/length,p=camera.position
  const x=p.x+.358*dx-.128*dz,z=p.z+.358*dz+.128*dx
  hand.visible=Number.isFinite(electricityFloor(x,z,p.y))
  hand.position.set(x,y-.356,z)
  hand.rotation.y=Math.atan2(-dx,-dz)
 }
 return {take,move}
}

export function electricityVisit(meshes,light,shell,renderer){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 const bare=meshes.find(m=>m.userData.label===''&&m.userData.group===46&&m.geometry.index?.count>=8*3)
 if(!bare||!base)return
 const i=bare.geometry.index.count/3,j=base.geometry.index.count/3
 // 既存の柱と実測屋根は残し、待機列を塞ぐ仮の立ち上がりと低い天井だけを開放。
 // 入口の前に浮いて残る計測面（29029と29035〜29040）も、実写には無いので同じ条件で外す。
 const cut=[[bare,i-8,i-7],[bare,i-4,i-1],[base,j-609,j-599],[base,j-18,j-1],[base,j-31,j-31],[base,j-25,j-20]]
 for(const [m,a,b] of cut){
  const {index,attributes:{position:p}}=m.geometry
  for(let j=a*3;j<=b*3+2;j++){
   const i=index.getX(j),x=p.getX(i),z=p.getZ(i)
   if(m.geometry.attributes.venue.getX(i)!==100||x<351.4||x>365.4||z< -24.12||z>3.84||p.getY(i)>3.2)return
  }
 }
 for(const [m,a,b] of cut){
  const i=m.geometry.index
  for(let k=3*a;k<=3*b;k+=3)i.array[k+1]=i.array[k+2]=i.array[k]
  i.needsUpdate=true
 }
 let parts,device
 meshes.electricityView=p=>{
  const [u,v]=local(p.x,p.z),distance=Math.hypot(u,v,p.y-3)
  if(distance>(parts?63:56)){
   if(parts){releaseChildren(shell,renderer);parts=device=meshes.electricityTake=null}
   return
  }
  if(!parts){
   const {map,rect}=artwork(),stock=[]
   const build=(name,fn)=>{
    const b=batch(shell,light,name,map)
    fn(b,rect,stock)
    return b.finish()
   }
   parts=[build('前庭と芝生',porch),build('展示室と階段',envelope),build('受け取りとプレショー',introduction),build('可能性エリア',possibility),build('輝きエリア',lights),build('返却・技術展示・売店',shop),globe(shell,light)]
   device=handset(shell,light,parts[2],stock)
   meshes.electricityTake=device.take
   parts[0].material.addEventListener('dispose',()=>{map.dispose();map.image.width=map.image.height=1})
  }
  device.move(u,v,p.y)
  const inside=u*u/27.8**2+v*v/20.3**2<1&&p.y<15,front=v>9&&Math.abs(u)<25&&p.y<7
  parts[1].visible=inside||front||v>9
  parts[2].visible=parts[5].visible=(inside||front||v>9)&&p.y<5.12
  parts[6].visible=parts[5].visible
  parts[3].visible=inside&&(p.y>2.01||u>13||u< -9)
  // 白い展示室からは引戸を見通す範囲だけ。下り口の踊り場では床への投影を行わない。
  parts[4].visible=parts[3].visible&&(u< -7.55||u< -2.3&&Math.abs(v)<2.3)&&
   !(u> -13.65&&u< -10.55&&v>3.13)
 }
}
