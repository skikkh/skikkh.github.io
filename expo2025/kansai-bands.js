// 関西館。008の正面はwindow-runsの前面と建具を残す。幕と黒の印刷を同じ面で処理。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {kansaiInk} from './kansai-ink.js'

const wash='fixtures=facadeLight(P,n,view,base,sampleGrit);'
const ink='if(building==12.)base=ceramics(P,n,base,sampleGrit);'
const setup=`
        vec2 kansaiSkin=P.xz-vec2(285.241226,-205.538575);
        float ku=dot(kansaiSkin,vec2(.6857384,.7278481));
        float kd=dot(kansaiSkin,vec2(-.7278481,.6857384));`
function mark(mat){
 const bits=atob(kansaiInk.replace(/!(\d+)!/g,(_,n)=>'A'.repeat(+n)))
 const pixels=new Uint8Array(1024*212)
 for(let i=0;i<pixels.length;i++)pixels[i]=(bits.charCodeAt(i>>3)>>(7-(i&7))&1)*255
 const mask=new T.DataTexture(pixels,1024,212,T.RedFormat)
 mask.generateMipmaps=true
 mask.magFilter=T.LinearFilter
 mask.minFilter=T.LinearMipmapLinearFilter
 mask.needsUpdate=true
 mat.uniforms.tex.value=mask
 mat.fragmentShader=mat.fragmentShader.replace(ink,ink+setup+`
        vec2 st=vec2(((ku+14.8273)*48.085-17.)/1024.,(234.-47.79*P.y)/212.);
        float paint=texture2D(tex,st).r;
        if(abs(kd)<.003&&abs(dot(n.xz,vec2(-.7278481,.6857384)))>.97){
          if(max(abs(st.x-.5),abs(st.y-.5))>.5)paint=0.;
          base=mix(vec3(.709,.676,.639),vec3(.013,.01,.014),paint);
        }`).replace(wash,wash+setup+`
        if(abs(kd)<.003){
          float band=min(abs(P.y-.36),abs(P.y-2.938));
          float strength=.63+.98*exp(-2.1*band)+.8*exp(-3.06*abs(P.y-3.54));
          fixtures=base*vec3(1.,.948,.84)*strength;
        }else if(kd<-.124&&kd>-.139&&ku> -5.53&&ku< -1.88&&P.y<2.77){
          fixtures=vec3(.551,.812,1.29)*(.92+.34*smoothstep(.23,2.66,P.y));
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
export function kansaiBands(meshes,light){
 const body=meshes.find(o=>o.userData.label==='3-1-0')
 const root=body?.children.find(o=>o.name==='外装008')
 const gate=root?.children.find(m=>m.isInstancedMesh&&m.material?.defines?.FACADES)
 if(gate&&!gate.material.uniforms.tex.value&&gate.material.fragmentShader.includes(ink)&&gate.material.fragmentShader.includes(wash)){
  mark(gate.material)
  seams(root,light)
 }
 // 本体の六角錐と頂部。軒高・勾配・中心からの距離で別棟を除外。
 const mat=Array.isArray(body?.material)?body.material[0]:body?.material
 if(!mat?.defines?.FACADES||!mat.fragmentShader.includes(wash)||mat.fragmentShader.includes('kansaiSkin'))return
 mat.fragmentShader=mat.fragmentShader.replace(wash,wash+`
        if(building==94.&&P.y>5.432){`+setup+`
          float r=length(vec2(ku+3.702,kd+19.19));
          if((r<21.825&&n.y>.925&&n.y<.947)||(r<2.14&&P.y>11.74)){
            float blue=smoothstep(7.49,11.92,P.y);
            vec3 tone=mix(vec3(.157,.125,.097),vec3(.097,.152,.295),blue);
            vec2 v=vec2(ku+3.702,kd+19.19);
            float side=max(abs(v.y),dot(abs(v),vec2(.8660254,.5)));
            float edge=min(abs(v.x),abs(.8660254*abs(v.y)-.5*abs(v.x)));
            float fold=abs(.8660254*abs(v.x)-.5*abs(v.y));
            float width=max(.043,.0017*dist);
            float edgeInk=(1.-smoothstep(.02,width+.03,min(fold,edge)))*min(1.,.065/width);
            fixtures=tone*(.166+1.56*base)*(1.-.65*edgeInk*smoothstep(1.87,2.08,side));
          }
        }`)
 mat.needsUpdate=true
}
