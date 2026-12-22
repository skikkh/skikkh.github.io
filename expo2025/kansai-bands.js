// 関西館。008の正面はwindow-runsの前面と建具を残す。幕と黒の印刷を同じ面で処理。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {useKansai} from './kansai-ink.js'
import {kansaiHall} from './kansai-hall.js'

const wash='fixtures=facadeLight(P,n,view,base,sampleGrit);'
const ink='if(building==12.)base=ceramics(P,n,base,sampleGrit);'
const setup=`
        vec2 kansaiSkin=P.xz-vec2(285.241226,-205.538575);
        float ku=dot(kansaiSkin,vec2(.6857384,.7278481));
        float kd=dot(kansaiSkin,vec2(-.7278481,.6857384));`
const sideCoords=`
        vec2 alongWall=P.xz-vec2(308.64,-194.499);
        vec2 mural=vec2(dot(alongWall,vec2(.28670537,-.95801880)),dot(alongWall,vec2(.95801880,.28670537)));`

// 35秒の西側の白い膜と2扉の表示。昼は明るい舗装からの反射を、庇と巾木の遮りで減衰させる。
function paperLight(mat){
 const end='if(any(isnan(result))'
 if(!mat.fragmentShader.includes(end))throw Error('関西館 表示の照明を再確認してください')
 mat.fragmentShader=mat.fragmentShader.replace(end,`
  if(P.x>307.9&&P.x<314.5&&P.z> -210.8&&P.z< -194.16&&P.y<4.7){
    vec2 du=P.xz-vec2(308.64,-194.499);
    float offset=dot(du,vec2(.95801880,.28670537));
    float station=dot(du,vec2(.28670537,-.95801880));
    if(offset>=-.028&&offset<.745&&station>=-.039&&station<16.61){
      float block=min(abs(station-13.402),abs(station-15.466));
      float canopy=(1.-smoothstep(.63,.914,block))*exp(-2.7*abs(P.y-2.247));
      float foot=.44+.56*smoothstep(.075,.545,P.y);
      float side=1.-.69*canopy;
      float paint=.17+.83*abs(dot(n,vec3(.958,.0,.2867)));
      float bounce=(1.-max(power,after))*foot*side*paint;
      result+=base*vec3(.646,.583,.533)*bounce;
    }
  }
  `+end)
}
function mark(mat){
 paperLight(mat)
 mat.fragmentShader=mat.fragmentShader.replace(ink,ink+setup+sideCoords+`
        if(abs(kd)<.003&&abs(dot(n.xz,vec2(-.7278481,.6857384)))>.97){
          vec2 xy=vec2((ku+14.8273)*48.085+100.,618.-47.79*P.y);
          vec2 st=vec2(-1.);
          if(xy.y>=482.&&xy.y<596.){
            if(xy.x>=117.&&xy.x<512.)st=vec2(4.,4.)+3.*(xy-vec2(117.,482.));
            if(xy.x>=749.&&xy.x<1144.)st=vec2(4.,356.)+3.*(xy-vec2(749.,482.));
          }else if(xy.x>=499.&&xy.x<763.&&xy.y>=383.&&xy.y<463.)st=vec2(1226.,5.)+3.*(xy-vec2(499.,383.));
          // 正面と東通路は同じ十府県の図。版面の下端で日英の文字を共用する。
          vec2 gx=dFdx(vec2(ku,-P.y))*vec2(144.255,143.37),gy=dFdy(vec2(ku,-P.y))*vec2(144.255,143.37);
          if(st.x>=4.&&st.x<=236.&&st.y>=34.&&st.y<293.){
            gx=gx.yx*vec2(2.17,1.72);gy=gy.yx*vec2(2.17,1.72);
            st=vec2(1440.+(st.y-43.)*2.17,618.+(st.x-10.)*1.72);
          }
          vec2 px=vec2(1./2048.,1./1024.);
          float paint=textureGrad(tex,st*px,gx*px,gy*px).r;
          base=mix(vec3(.709,.676,.639),vec3(.013,.01,.014),paint);
        }else if(mural.x>0.&&mural.x<11.28&&abs(mural.y-.014)<.002){
          vec2 mt=vec2(5.,707.)+vec2(mural.x,2.85-P.y)*122.;
          // 版の切り替えを跨ぐ2×2画素でも、縮小段を面の実寸から選ぶ。
          vec2 gx=dFdx(vec2(mural.x,-P.y)),gy=dFdy(vec2(mural.x,-P.y));
          vec2 sx=gx*122.,sy=gy*122.;
          if(mural.x<2.366){
            sx=gx.yx*vec2(288.,240.);sy=gy.yx*vec2(288.,240.);
            vec2 q=vec2(mural.x+.08,2.96-P.y)*240.;
            mt=vec2(1369.2+clamp(q.y,39.,510.)*1.2,424.+clamp(q.x,178.,583.));
          }else if(P.y>2.074){
            float band=mural.x<3.895?0.:mural.x<5.733?1.:mural.x<8.82?2.:3.;
            vec2 loc=band==0.?vec2(3.172,2.178):band==1.?vec2(4.371,2.281):band==2.?vec2(7.228,2.421):vec2(10.353,2.279);
            vec2 q=vec2(mural.x,P.y)-loc;
            if(abs(q.x)<.212&&abs(q.y)<.075){
              sx=gx*vec2(540.,445.);sy=gy*vec2(540.,445.);
              mt=vec2(1895.6,285.+70.*band)+vec2(q.x,-q.y)*vec2(540.,445.);
            }
          }
          vec2 px=vec2(1./2048.,1./1024.);
          float paint=textureGrad(tex,mt*px,sx*px,sy*px).r;
          base=mix(vec3(.738,.72,.698),vec3(.014,.013,.015),paint);
        }else if(abs(mural.x-13.403)<.171&&abs(mural.y-.078)<.002){
          vec2 q=vec2((mural.x-13.403)/.33,(1.645-P.y)/.28);
          vec2 uv=vec2(1440.,405.)+q*vec2(420.,340.);
          float letter=texture2D(tex,uv/vec2(2048.,1024.)).r;
          vec2 a=(uv-vec2(1440.,342.))*vec2(1.,.956);
          float e=max(.6,fwidth(a.y)*.58);
          float red=1.-smoothstep(4.-e,4.+e,abs(length(a)-68.));
          red=max(red,(1.-smoothstep(5.-e,5.+e,abs(.7071*(a.x-a.y))))*(1.-smoothstep(65.-e,65.+e,length(a))));
          base=mix(mix(vec3(.79,.768,.737),vec3(.017),letter),vec3(.34,.009,.015),red);
        }else if(abs(mural.x-13.914)<.045&&abs(mural.y-.128)<.002){
          vec2 q=vec2((mural.x-13.914)/.063,(1.375-P.y)/.204);
          float letter=texture2D(tex,(vec2(1711.,397.)+q*vec2(85.,255.))/vec2(2048.,1024.)).r;
          base=mix(vec3(.79,.768,.737),vec3(.017),letter);
        }else if(P.y>12.87)base=vec3(.662,.667,.67);`).replace(wash,wash+setup+sideCoords+`
        if(abs(kd)<.003){
          float band=min(abs(P.y-.36),abs(P.y-2.938));
          float strength=.63+.98*exp(-2.1*band)+.8*exp(-3.06*abs(P.y-3.54));
          fixtures=base*vec3(1.,.948,.84)*strength;
        }else if(kd<-.124&&kd>-.139&&ku> -5.53&&ku< -1.88&&P.y<2.77){
          fixtures=vec3(.551,.812,1.29)*(.92+.34*smoothstep(.23,2.66,P.y));
        }else if(P.y>12.87){
          fixtures=vec3(.097,.152,.295)*1.09;
        }else if(mural.x>0.&&mural.x<11.28&&abs(mural.y-.014)<.002){
          fixtures=base*vec3(.55,.505,.445);
        }else if(kd>.01){
          fixtures=vec3(.121,.098,.067)*base;
        }`)
 mat.needsUpdate=true
}
function seams(root,light){
 const box=batch(root,light.material(10))
 const a=-14.826,b=7.341
 function strip(l,r,y,h,d,color){box((l+r)*.5,y,d*.5-.004,r-l,h,d,color)}
 for(const [l,r] of [[a,-5.524],[-1.885,b]]){
  strip(l,r,.079,.209,.109,0x8b857c)
  strip(l,r,.339,.047,.07,0xe1d9c9)
  strip(l,r,2.954,.043,.071,0xe8e3dd)
 }
 strip(a,b,5.39,.106,.075,0x988f8a)
 const m=box.add()
 m.name='第13便 008 幕の横縁と下端'
}
// 膜の頂部、点群と会期映像で位置を確認した通路の造作。
function passage(root,gate,light){
 const face=gate.material
 const top=new T.BufferGeometry()
 const rim=[[-5.824,-19.21],[-4.773,-17.383],[-2.662,-17.383],[-1.62,-19.192],[-2.661,-20.99],[-4.739,-20.988]]
 const xyz=[]
 for(let i=0;i<6;i++){
  const [x,z]=rim[i],[u,v]=rim[(i+1)%6]
  xyz.push(x,12.879,z,u,12.879,v,-3.711,13.496,-19.187)
 }
 top.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 top.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(36),2))
 top.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(18).fill(94),1))
 top.setIndex(Array.from({length:18},(_,i)=>i))
 top.computeVertexNormals()
 const tip=batch(root,face,top)
 tip(0,0,0,1,1,1,0xe0dedc)
 tip.add().name='関西館 六角の頂部'
 const group=new T.Group()
 group.name='関西館 通路の切り絵と扉'
 group.position.set(308.64,0,-194.499).sub(root.position).applyQuaternion(root.quaternion.clone().invert())
 group.rotation.y=Math.atan2(.95801880,.28670537)-root.rotation.y
 root.add(group)
 const panel=batch(group,face,gate.geometry)
 const daylight=light.material(10,null,[1,1,1],true)
 paperLight(daylight)
 const box=batch(group,daylight)
 // 35・39秒の側面。正面の切り絵と共通の府県は原版を使用。
 panel(5.64,1.615,.010,11.28,2.47,.008,0xe6e4e1)
 panel(13.403,1.645,.076,.33,.28,.004,0xf4f4f2)
 panel(13.914,1.375,.126,.063,.204,.004,0xeeeeea)
 panel.add().name='関西館 大阪を含む側面と扉の印刷'
 const edge=0xaaa9a6,al=0xb7b7b5,white=0xe9e8e4
 box(5.64,.074,.028,11.28,.15,.073,edge)
 box(5.64,.146,.037,11.28,.014,.08,0x918f89)
 box(5.64,3.929,.026,11.338,.056,.052,0xbebdb8,0,0,.10555)
 box(13.852,.045,.03,5.142,.123,.08,0x878681)
 box(12.132,.294,.014,1.701,.29,.028,0xd7d4ce)
 box(14.42,.295,.015,1.1,.29,.03,0xd4d1cb)
 // 通気フード、庇の折返し、建具の水切り、扉下部の換気ガラリ。
 box(9.403,3.346,.064,.636,.491,.103,edge)
 box(9.403,3.394,.22,.592,.282,.342,al,0,-.335)
 box(9.403,3.242,.211,.539,.054,.28,0x424543,0,-.32)
 for(const [mid,w]of [[13.402,1.526],[15.466,1.463]]){
   box(mid,2.273,.325,w,.045,.661,white,0,.037)
   box(mid,2.249,.65,w,.042,.026,al)
   box(mid,2.269,.044,w+.024,.13,.089,al)
   box(mid,2.202,.144,w-.29,.061,.195,edge)
   box(mid,2.203,.069,1.02,.035,.058,0x55565a)
   box(mid,1.134,.022,.964,2.081,.055,0x443f3d)
   box(mid,1.13,.055,.83,2.025,.022,white)
   for(const x of [mid-.448,mid+.448])box(x,1.134,.05,.057,2.126,.073,0xd4d3ce)
   box(mid,.098,.038,.953,.051,.082,edge)
   box(mid,2.164,.054,.941,.033,.081,0xd6d6d3)
   box(mid,.691,.071,.624,.744,.01,0x3e3d3b)
   for(let j=0;j<22;j++)box(mid,.34+.03342*j,.087,.608,.021,.027,0xd6d5d0,0,-.54)
   for(const x of [mid-.315,mid+.315])box(x,.69,.084,.019,.756,.03,0xb8b6b2)
   for(const y of [.306,1.075])box(mid,y,.083,.644,.022,.032,0xc5c4bf)
   box(mid-.354,1.127,.106,.043,.049,.092,0x757371)
   box(mid-.293,1.127,.151,.129,.026,.024,0xa4a39e)
   box(mid-.355,1.205,.079,.036,.037,.022,0x60605d)
 }
 box(13.87,1.375,.074,.145,.22,.091,0x878b86)
 box(13.856,1.375,.12,.045,.136,.006,0x212325)
 // 35秒の腰掛けとカラーコーン。点群端 10.29〜12.18m、奥行きは背の無い座面まで。
 for(let j=0;j<5;j++)box(11.237,.449,.355+.111*j,1.882,.062,.101,0xb08059)
 for(const x of [10.585,11.887]){
  box(x,.201,.575,.103,.404,.529,0x896547)
  box(x,.414,.575,.207,.038,.548,0x66482f)
 }
 box(12.728,.018,.274,.376,.048,.372,0x33302e,.06)
 const cone=batch(group,daylight,new T.CylinderGeometry(.042,.143,.63,12))
 cone(12.728,.353,.274,1,1,1,0xb53127)
 cone.add().name='関西館 通用口脇の赤いコーン'
 box(12.728,.638,.317,.126,.154,.012,0xf3f1e9,0,-.141)
 box.add().name='関西館 二つの庇と建具・腰掛け'
}
function envelope(mat){
 if(!mat?.defines?.FACADES||!mat.fragmentShader.includes(wash)||mat.fragmentShader.includes('kansaiSkin'))return
 paperLight(mat)
 mat.fragmentShader=mat.fragmentShader.replace(ink,ink+`
    if(building==94.){`+setup+sideCoords+`
      if(mural.x>=-.02&&mural.x<=16.56&&abs(mural.y)<.022&&abs(dot(n.xz,vec2(.95801880,.28670537)))>.97){
        base=vec3(.738,.720,.698);
        float h=min(abs(mural.x-13.402),abs(mural.x-15.466));
        float seam=max(1.-smoothstep(.003,.019,abs(P.y-.15)),1.-smoothstep(.003,.019,abs(P.y-2.89)));
        base*=1.-.19*seam-.33*(1.-smoothstep(.685,1.,h))*exp(-6.1*abs(P.y-2.158));
      }
      if(P.y>5.432&&n.y>.925&&n.y<.947&&length(vec2(ku+3.702,kd+19.19))<21.825){
        base=vec3(.694,.691,.661);
      }
    }`).replace(wash,wash+`
        if(building==94.){`+setup+sideCoords+`
          if(mural.x>=-.02&&mural.x<=16.56&&abs(mural.y)<.022&&abs(dot(n.xz,vec2(.95801880,.28670537)))>.97){
            fixtures=base*vec3(.55,.505,.445);
          }
          vec2 v=abs(vec2(ku+3.702,kd+19.19));
          if((length(v)<21.825&&P.y>5.432&&n.y>.925&&n.y<.947)||(length(v)<2.14&&P.y>11.74)){
            float side=max(v.y,dot(v,vec2(.8660254,.5)));
            float along=side==v.y?v.x:abs(.5*v.x-.8660254*v.y);
            float edge=abs(.5773503*side-along)*.8660254;
            float width=max(.012,.0014*dist);
            float bar=abs(fract(along/2.7135+.5)-.5)*2.7135;
            float hoop=abs(fract((side-1.813)/2.121+.5)-.5)*2.121;
            float mesh=min(bar,hoop);
            float lines=(1.-smoothstep(.005,width+.019,mesh))*min(1.,.045/width);
            float dark=(1.-smoothstep(.036,width+.047,edge))*min(1.,.106/width);
            float splice=(1.-smoothstep(.06,width+.153,abs(side-10.297)))*min(1.,.22/width);
            float blue=smoothstep(7.49,11.92,P.y);
            vec3 tone=mix(vec3(.157,.125,.097),vec3(.097,.152,.295),blue);
            float ribs=max(.71*dark,max(.455*lines,.414*splice))*smoothstep(1.80,1.96,side);
            fixtures=tone*(.166+1.56*base)*(1.-ribs);
          }
        }`)
 mat.needsUpdate=true
}
export function kansaiBands(meshes,light){
 const body=meshes.find(o=>o.userData.label==='3-1-0')
 const root=body?.children.find(o=>o.name==='外装008')
 const gate=root?.children.find(m=>m.isInstancedMesh&&m.material?.defines?.FACADES)
 if(gate&&useKansai(body,gate.material.uniforms.tex)&&!gate.material.fragmentShader.includes('kansaiSkin')){
  mark(gate.material)
  seams(root,light)
  passage(root,gate,light)
  kansaiHall(meshes,light)
 }
 envelope(Array.isArray(body?.material)?body.material[0]:body?.material)
}
