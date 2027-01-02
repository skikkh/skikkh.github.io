// 金属板の外壁の共通部品（トイレ担当W）。縦の折り目の板、平らな塗装板、見切り、樋、灯具を1つの材質で描く。
// 折り目は画像を使わず、視線を溝の断面に当てて計算する。奥行き、溝の陰、空の映り込みが出て、遠くでは平均の濃さになじむ。
import * as T from './lib/three.module.min.js'
import {kinds,kindOf} from './ext-w-kinds.js'

export const finish={rib:1,paint:2,stone:3,lamp:4,film:5,metal:6,room:7}

const head=`
uniform vec4 wRib;uniform vec2 wEave,wPlace;uniform float wSheen,wKind,wFill;
float wDepth(float x){
  float a=abs(fract(x)-.5);
  return wRib.y*(1.-smoothstep(wRib.w,wRib.z,a));
}
float n0(vec3 nn){return nn.y<-.5?.22:1.;}
// つや消しの塗装に映る空。雲の形は映さず、高さと時刻の色だけを使う。
vec3 wSky(vec3 r){
  float h=sat(r.y);
  vec3 day=mix(vec3(.80,.87,.96),vec3(.31,.49,.76),smoothstep(0.,.75,h));
  vec3 eve=mix(vec3(.95,.68,.52),vec3(.34,.34,.52),smoothstep(0.,.6,h));
  vec3 c=mix(day,eve,dusk)*mix(1.,.30,after);
  if(night>.5)c=vec3(.012,.022,.058)+vec3(.122,.088,.075)*pow(1.-h,8.)+eventColor*.077*pow(1.-h,3.);
  return c;
}
vec3 wMirror(vec3 view,vec3 nn,vec3 face,vec3 P,float eave,float level){
  vec3 r=reflect(-view,nn);
  vec3 sky=wSky(r);
  vec3 land=mix(vec3(.15,.165,.19),vec3(.02,.024,.034),after)*level;
  sky*=1.+.75*smoothstep(.04,.45,r.y);
  vec3 seen=mix(land,sky,smoothstep(-.16,.20,r.y));
  if(eave>.5){
    vec3 q=reflect(-view,face);
    float reach=P.y+q.y*wEave.y/max(dot(q,face),.04);
    seen=mix(seen,vec3(.012,.013,.016),smoothstep(wEave.x-.95,wEave.x+.45,reach));
  }
  seen*=n0(nn);
  return seen*wSheen*(.115+.885*pow(1.-sat(dot(view,nn)*.95+.05),3.6));
}
void main(){`

const body=`
    float wMode=wKind>.5?wKind:floor(U.y+.01),wUnder=wKind>.5?0.:step(.1,fract(U.y+.01));
    occ*=mix(1.,.80,wUnder*smoothstep(wEave.x-1.5,wEave.x,P.y));
    if(wMode<1.5){
      vec3 t=normalize(vec3(n.z,0.,-n.x));
      float wide=fwidth(U.x),dn=max(dot(view,n),.07);
      float slant=dot(view,t)/dn/wRib.x,ls=dot(sun,n)>.02?dot(sun,t)/dot(sun,n)/wRib.x:0.;
      float fade=smoothstep(.30,.80,wide);
      vec4 w=vec4(0.);float deep=0.,shade=0.;
      if(fade<1.){
        for(int i=0;i<4;i++){
          float x=U.x+(float(i)-1.5)*.25*wide,s=0.;
          {
            // 溝に沿って進み、最初に当たる深さを求める。
            float step0=wRib.y/12.,q=0.;
            for(int j=0;j<12;j++){
              float next=q+step0;
              if(wDepth(x-slant*next)<=next){
                float a0=wDepth(x-slant*q)-q,a1=next-wDepth(x-slant*next);
                q+=step0*clamp(a0/max(a0+a1,1e-6),0.,1.);
                break;
              }
              q=next;
            }
            s=q;
          }
          float at=x-slant*s,h=.004;
          float slope=(wDepth(at+h)-wDepth(at-h))/(2.*h*wRib.x);
          w+=vec4(1.,clamp(slope,-3.,3.),0.,0.)*.25;
          deep+=s/wRib.y*.25;
          float lit=0.;
          for(int j=1;j<4;j++){
            float go=float(j)*.28;
            lit=max(lit,step(wDepth(at+ls*s*go)+.0008,s*(1.-go)));
          }
          shade+=lit*.25;
        }
      }
      float mean=2.*(wRib.z+wRib.w)*.5;
      deep=mix(deep,mean,fade);shade=mix(shade,mean*.6,fade);
      vec3 face=n;
      float tilt=w.y*(1.-fade);
      n=normalize(n+t*tilt*.62);
      // 板ごとのわずかな濃淡。継ぎ目は6山ごと。
      float board=noise2(vec2(floor(U.x/6.+.02),3.7));
      base*=(.95+.10*board)*(.965+.07*sampleGrit.g);
      occ*=1.-.40*deep;
      wShade=1.-.80*shade;
      wGlow=wMirror(view,normalize(mix(n,face,.55)),face,P,wUnder,1.-.5*after)*(1.-.55*deep)*(1.42+.18*board);
      gloss=.10;
    }else if(wMode<2.5){
      base*=.97+.06*sampleGrit.g;
      wGlow=wMirror(view,n,n,P,wUnder,1.-.5*after);
      gloss=.10;
    }else if(wMode<3.5){
      float pit=noise2(P.xz*61.+P.yy*47.);
      base*=.86+.17*sampleGrit.r+.11*pit;
      gloss=.03;
    }else if(wMode<4.5){
      base*=.98;gloss=.05;wLamp=1.;
    }else if(wMode<5.5){
      base*=.93+.10*texture2D(grain,vec2(P.y*.9,.3)).r;
      wGlow=wMirror(view,n,n,P,wUnder,1.)*1.6;gloss=.30;
    }else if(wMode>8.5){
      ${kinds}
    }else if(wMode>7.5){
      // 画素の差から求めた向きは遠くで粗れて映り込みに粒が出るため、頂点に持たせた面の向きを使う。
      n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
      vec3 side=normalize(vec3(n.z,0.,-n.x)+vec3(1e-5));
      vec2 q=vec2(dot(P,side),P.y);
      // 板のゆるい凹みと、めっきの淡いむら。画像の乱数は段が出るので、滑らかな波の重ね合わせで作る。
      vec2 g=vec2(sin(q.x*3.1+sin(q.y*.9)*.6),sin(q.x*11.7+.4*sin(q.y*1.3))+.6*sin(q.x*5.2+q.y*.7));
      vec3 m1=normalize(n+side*g.x*.012+vec3(0.,g.y*.020,0.));
      vec3 r=reflect(-view,m1);
      vec3 sky=wSky(vec3(r.x,max(r.y,0.),r.z))*1.08;
      sky=mix(sky,vec3(dot(sky,vec3(.3,.5,.2))),.66);
      vec3 land=mix(mix(vec3(.36,.38,.415),vec3(.31,.265,.25),dusk),vec3(.02,.024,.034),after);
      if(night>.5)land=vec3(.02,.024,.034);
      vec3 seen=mix(land,sky,smoothstep(-.24,.36,r.y));
      // 明るい空の側を向く板ほど白い。折り目の斜めの面に筋の光が出る。
      seen*=.74+.52*sat(.5+.5*dot(normalize(vec2(r.x,r.z)+1e-5),normalize(vec2(sun.x,sun.z)+1e-5)));
      float spangle=.5+.25*sin(q.x*17.+sin(q.y*7.)*2.)+.25*sin(q.y*13.+sin(q.x*11.)*2.);
      float stain=.5+.5*sin(q.x*6.1+sin(q.y*2.1)*1.7);
      float low=1.-smoothstep(0.,1.5,P.y);
      // 目の高さには、遠くの建物や木が暗い帯になって映る（TOTO 2580の外観、映像43秒）。
      float band=(r.y+.03)/.15;seen*=.98-.34*exp(-band*band)*(1.-night);
      seen*=(.985+.03*spangle)*(1.-.10*low*stain);
      occ*=.72+.28*smoothstep(0.,.35,P.y);
      wGlow=seen*base*1.06;
      base*=.30*(.97+.05*spangle);
      gloss=.16;
    }else if(wMode>6.5){
      // 扉の中。空の光は弱く、日中も灯りがついている。
      base*=.95+.07*sampleGrit.g;
      occ*=.40;gloss=.02;
      wGlow=base*vec3(.39,.387,.375)*mix(1.,.62,max(after,night));
    }else{
      base*=.93+.12*texture2D(grain,vec2(P.x+P.z,P.y*7.)).r;
      wGlow=wMirror(view,n,n,P,wUnder,1.)*3.;gloss=.30;
    }
    if(false){`

// pitch 折り目の間隔m、depth 溝の深さm、mouth・floor 溝の口と底の半幅（間隔に対する比）。eave [軒裏の高さ, 壁からの出]。
const plain={rib:[.1225,.015,.17,.085],eave:[2.83,1.48],sheen:1}
// 会場の材質（番号5）を、この1つの式に替える。
function dress(m,{rib,eave,sheen}=plain,kind=0,place=[1,0],fill=0){
  m.uniforms={...m.uniforms,wRib:{value:new T.Vector4(...rib)},wEave:{value:new T.Vector2(...eave)},wSheen:{value:sheen},
    wKind:{value:kind},wPlace:{value:new T.Vector2(...place)},wFill:{value:fill}}
  const put=(a,b)=>{
    if(m.fragmentShader.split(a).length!==2)throw Error('トイレ棟の面 '+a.slice(0,30))
    m.fragmentShader=m.fragmentShader.replace(a,()=>b)
  }
  put('void main(){',head)
  put('vec4 bounceLight=radiance(P+n*1.46);','vec4 bounceLight=radiance(P+n*1.46);vec3 wGlow=vec3(0.);float wShade=1.,wLamp=0.;')
  put('base*=.89+tile*.237;\n    if(U.x>8.){',body)
  // 影の地図は折り目の細かさを写せず日なたに粒が出るため、めっきの板は壁から少し離れた点で影を調べる。
  put('float vis=lightAt(P,n);','float vis=lightAt(P+n*(wKind<.5&&U.y>7.5?.11:0.),n);')
  put('vec3 key=mix(vec3(.596,.507,.411)','vis*=wShade;\n  vec3 key=mix(vec3(.596,.507,.411)')
  put('vec3 result=base*(light*occ+key*direct);','vec3 result=base*(light*occ+key*direct)+wGlow;')
  put('if(any(isnan(result))','result=mix(result,vec3(1.75,1.62,1.36),wLamp*max(after,night));\n  result+=base*wFill*(1.-after*.924);\n  if(any(isnan(result))')
  return m
}
export const metalMaterial=(light,{pitch=.1225,depth=.015,mouth=.17,floor=.085,eave=[2.83,1.48],sheen=1}={})=>
  dress(light.material(5,null,[1,1,1],true),{rib:[pitch,depth,mouth,floor],eave,sheen})
// workbench で作った面のうち、名前が kindOf にあり names に含まれる物へ質感を付ける。
export function surfaces(group,names,{place,fill}={}){
  const done=[]
  for(const o of group.children)if(names.includes(o.name)){if(!kindOf[o.name])throw Error('質感の名前 '+o.name);dress(o.material,plain,kindOf[o.name],place,fill);done.push(o.name)}
  for(const n of names)if(!done.includes(n))throw Error('質感を付ける面がありません '+n)
}

// 面を集める。frame(u,v) は棟の座標を会場の [X,Z] へ直す関数。
// flip=true は、frame が左右を裏返す時に面の表裏を合わせる。色は [r,g,b] か、4つの角の色の配列。
export function metalSheet(frame,{pitch=.1225,flip=false}={}){
  const P=[],C=[],U=[],J=[]
  const O=frame(0,0)
  // 点は [u,y,v]。code は finish の値。軒の下は .2 を足す。
  function quad(col,code,a,b,c,d,phase=0){
    const q=(flip?[d,c,b,a]:[a,b,c,d]).map(([u,y,v])=>{const [x,z]=frame(u,v);return [x,y,z]})
    const e=[0,1,2].map(k=>q[1][k]-q[0][k]),f=[0,1,2].map(k=>q[3][k]-q[0][k])
    let nx=e[1]*f[2]-e[2]*f[1],nz=e[0]*f[1]-e[1]*f[0]
    const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l
    const i=P.length/3
    const tone=Array.isArray(col[0])?(flip?[...col].reverse():col):[col,col,col,col]
    q.forEach((p,h)=>{
      P.push(...p);C.push(...tone[h])
      U.push(code<2?((p[0]-O[0])*nz-(p[2]-O[1])*nx)/pitch+phase:0,code)
    })
    J.push(i,i+1,i+2,i,i+2,i+3)
  }
  // 直方体。u0..u1, y0..y1, v0..v1
  function box(col,code,u0,u1,y0,y1,v0,v1){
    quad(col,code,[u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0])
    quad(col,code,[u1,y0,v1],[u1,y0,v0],[u1,y1,v0],[u1,y1,v1])
    quad(col,code,[u1,y0,v0],[u0,y0,v0],[u0,y1,v0],[u1,y1,v0])
    quad(col,code,[u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1])
    quad(col,code,[u0,y1,v0],[u0,y1,v1],[u1,y1,v1],[u1,y1,v0])
    quad(col,code,[u0,y0,v1],[u0,y0,v0],[u1,y0,v0],[u1,y0,v1])
  }
  // 円筒。axis は 'u','y','v'
  function tube(col,code,[u,y,v],r,len,axis='y',n=10,cap=true){
    const at=(a,t)=>{const p=Math.cos(a)*r,q=Math.sin(a)*r;return axis==='y'?[u+p,y+t,v+q]:axis==='u'?[u+t,y+p,v+q]:[u+p,y+q,v+t]}
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2
      quad(col,code,at(a,0),at(b,0),at(b,len),at(a,len))
      if(cap)for(const t of [0,len]){const o=axis==='y'?[u,y+t,v]:axis==='u'?[u+t,y,v]:[u,y,v+t];quad(col,code,o,at(a,t),at(b,t),o)}
    }
  }
  // 壁に付く釣鐘形の換気フード。side は壁の外向き（uの符号）、y は下端の高さ。
  function hood(col,code,[u,y,v],r,side=-1){
    const at=(k,j)=>{
      const a=Math.PI*k/10-Math.PI/2,e=j<1?0:(j-1)/4*Math.PI/2,q=Math.cos(e)*r
      return [u+side*Math.cos(a)*q*1.15,y+(j<1?0:r*1.1+Math.sin(e)*r),v+Math.sin(a)*q]
    }
    for(let j=0;j<5;j++)for(let k=0;k<10;k++){const q=[at(k,j),at(k+1,j),at(k+1,j+1),at(k,j+1)];quad(col,code,...(side<0?q:q.reverse()))}
    for(let k=0;k<10;k++)quad([.012,.012,.014],3,[u,y+.01,v],at(k,0),at(k+1,0),[u,y+.01,v])
  }
  function mesh(material,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
    g.setIndex(J);g.computeVertexNormals()
    const m=new T.Mesh(g,material);m.name=name
    return m
  }
  return {quad,box,tube,hood,mesh,count:()=>J.length/3}
}
