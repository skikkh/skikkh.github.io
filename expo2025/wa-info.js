import {waCaps} from './wa-caps.js'
// 1-0 ドイツ館の案内所。中央の窓・赤黄の柱・腰板・円屋根は実測モデルを残す。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
const cache=new WeakMap()
const check='if(any(isnan(result))'
function counter(light){
 const group=new T.Group()
 const trim=light.material(10,null,[1,1,1])
 trim.fragmentShader=trim.fragmentShader.replace(check,`
  if(col.b>.82&&P.y>3.4){
    float nearLine=1.-smoothstep(13.,34.,distance(cameraPosition,P));
    result+=vec3(2.43,2.52,2.81)*power*nearLine;
  }
  `+check)
 const box=batch(group,trim)
 // 各面は等分円でなく張り出し端の折点。裏側の未確認区間に延長しない。
 const points=[[188.734,-218.002],[189.816,-218.518],[189.931,-218.552],[191.437,-218.611],[191.549,-218.577],[192.735,-217.993],[192.832,-217.929],[193.657,-216.397],[193.681,-216.276],[193.608,-214.886],[193.57,-214.755],[192.846,-213.438]]
 waCaps(box,points)
 for(let j=0;j<points.length-1;j++){
  const [x,z]=points[j],[u,v]=points[j+1]
  const a=Math.atan2(u-x,v-z),r=Math.hypot(u-x,v-z)
  function edge(y,w,h,d,k){
    box((x+u)/2+Math.cos(a)*d,y,(z+v)/2-Math.sin(a)*d,w,h,r+.017,k,a)
  }
  edge(3.458,.036,.058,.001,0x877664)
  edge(3.461,.017,.038,.024,0xebe5e1)
 }
 // 正面二枚だけ、ガラスに見える二条の暗い横桟。既設枠の見付け内に収める。
 for(const [x,z,u,v]of [[191.479,-217.744,192.345,-217.095],[192.45,-216.974,192.93,-216.057]]){
   const a=Math.atan2(u-x,v-z)
   // 写真の赤柱・黄柱の間。両面の上と下の押縁、縦の見付けをガラスの端に合わせる。
   const len=Math.hypot(u-x,v-z),nx=Math.cos(a),nz=-Math.sin(a)
   for(const y of [1.174,3.209]){
     box((x+u)/2+nx*.006,y,(z+v)/2+nz*.006,.025,.032,len,0x685c49,a)
   }
   for(const w of [.013,len-.013]){
     box(x+w*(u-x)/len+nx*.006,2.1915,z+w*(v-z)/len+nz*.006,.025,2.003,.026,0x584f42,a)
   }
   for(const y of [1.692,2.163]){
    box((x+u)/2+Math.cos(a)*.009,y,(z+v)/2-Math.sin(a)*.009,.036,.043,len-.052,0x413c38,a)
   }
 }
 box.add().name='第16便108 案内所の軒先と横桟'
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=86
 const ctx=canvas.getContext('2d')
 ctx.font='bold 78px sans-serif';ctx.fillStyle='#fff'
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Information',256,45,504)
 return {group,label:new T.CanvasTexture(canvas)}
}
export function waInfo(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-1-0')
 if(!m)return
 if(!cache.has(light))cache.set(light,counter(light))
 const {group,label}=cache.get(light)
 m.add(group)
 const mat=m.material
 if(mat.uniforms.waLetters)return
 mat.uniforms.waLetters={value:label}
 mat.fragmentShader='uniform sampler2D waLetters;\n'+mat.fragmentShader.replace(check,`
  if(P.x>188.8&&P.x<193.19&&P.z< -213.52&&P.z> -218.1){
   vec2 off=P.xz-vec2(190.230536,-215.211237);
   if(P.y<1.107&&P.y>.008&&abs(length(off)-2.806)<.079){
     float g=min(min(length(off-vec2(1.68,-2.22)),length(off-vec2(2.46,-1.3))),
                 min(length(off-vec2(2.78,-.05)),length(off-vec2(.51,-2.73))));
     float wash=exp(-3.27*g*g-3.34*(.68-P.y)*(.68-P.y));
     result+=vec3(.544,.383,.247)*wash*power;
   }
   // 二枚のガラスの平面内だけ。案内の文字、赤い柱、黄の柱には掛けない。
   if(P.x>191.47&&P.x<192.94&&P.y>1.158&&P.y<3.225){
     vec2 a=P.xz-vec2(191.479,-217.744),b=P.xz-vec2(192.450,-216.974);
     vec2 d=vec2(.866,.649),e=vec2(.480,.917);
     float u=dot(a,d)/dot(d,d),v=dot(b,e)/dot(e,e);
     if((u>.0&&u<1.&&abs(dot(a,vec2(d.y,-d.x)))<.002)||
        (v>.0&&v<1.&&abs(dot(b,vec2(e.y,-e.x)))<.002)){
       vec3 sky=reflect(-view,n);
       float sheen=pow(1.-sat(abs(dot(n,view))),4.);
       float edge=smoothstep(2.95,3.225,P.y)+1.-smoothstep(1.158,1.32,P.y);
       result=mix(result,atmosphere(sky)*mix(.52,.09,power),(.075+.35*sheen)*smoothstep(-.18,.35,sky.y));
       result*=1.-.19*edge;
     }
   }
   if(abs(P.x-193.007)<.022&&P.z> -215.731&&P.z< -215.515&&P.y>1.19&&P.y<2.53){
     float ink=texture2D(waLetters,vec2((P.y-1.19)/1.34,(P.z+215.731)/.216)).a;
     result=mix(result,vec3(.917,.922,.91)*mix(1.,.283,power),ink*(1.-smoothstep(10.,23.,distance(P,cameraPosition))));
   }
  }
  `+check)
 mat.needsUpdate=true
}
