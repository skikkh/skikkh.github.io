// モナコ 012・124・125。下段の階段室と建具の差し替えには触れず、上段の吊材を開く。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'

// 竣工時の軒天取付位置と会期写真。各段の赤い輪郭の大きさ、見付幅を三段階に整理。0は判別保留。
const profiles='17372123707477711218777777112188716328111878688131174775885821147783353270771589889707715323371177747777110417438778707173865291087758888117747283882297475833284265713412811657589987943012339879430155811018802472428228004321184280057111142885558112118857211676788088887887896441112588858858807896535758785864722885248288858807860111155857787875414247277415581568511478174753777814158851814441281077778111753111447227781148777481114846885884524111857145599986728988387885258714512855585555515577045555155917899967609848000005007198999550874122520008088552556067882202258011822022570178000300009188500003690710000000077080020000078000000097550000000053000000000370100000000741006109027000000000770000200058110006109022502252888860001006658550225200628851792055540085411462400145555540005902055549018826558900200585588951882689844748889854758845264878700014485064788848487'
const cache=new WeakMap()
function pendants(light){
 const root=new T.Group()
 root.position.set(36.107013,0,-270.034404)
 root.rotation.y=Math.atan2(.82694114,-.56228849)
 // 上階のガラス越しに見える縦枠と、物販棟のガラスの継ぎ。後者は展開上で判読できる九本。
 const mullions=batch(root,light.material(10))
 for(const a of [-2.112,-1.817,-1.544,-1.257,-1.024,-.787,-.481,-.171,.146,.460]){
  const r=4.501
  mullions(-.75181+r*Math.sin(a),10.927,-4.45134+r*Math.cos(a),.086,3.54,.087,0x827f7e,a)
 }
 for(const a of [-2.330,-1.939,-1.548,-1.156,-.768,-.375,.014,.405,.802]){
  mullions(-9.01886+3.044*Math.sin(a),1.853,-10.53789+3.044*Math.cos(a),.034,3.766,.024,0x87888a,a)
 }
 mullions.add().name='第13便 012 上階の縦枠と124の硝子の継ぎ'
 const wire=light.material(10,null,[1,1,1])
 wire.fragmentShader=wire.fragmentShader.replace('haze(result,P),0.,16.),1.)','haze(result,P),0.,16.),.52*(1.-smoothstep(5.,19.,dist)))')
 wire.transparent=true;wire.depthWrite=false
 const line=batch(root,wire)
 const ruby=light.material(10,null,[1,1,1])
 ruby.fragmentShader=ruby.fragmentShader.replace('if(any(isnan(result))','result+=base*(.176+.228*power);\n  if(any(isnan(result))')
 const path=new T.Shape()
 path.moveTo(-.46,.12)
 for(const [x,y]of [[-.34,.33],[-.08,.49],[.13,.48],[.444,.16],[.49,-.14],[.29,-.364],[.022,-.494],[-.222,-.437],[-.466,-.226]])path.lineTo(x,y)
 path.closePath()
 const shape=new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false})
 shape.translate(0,0,-.5)
 const item=batch(root,ruby,shape)
 let index=0
 for(let i=0;i<45;i++){
  const a=.5375-i*.06517
  for(const r of [[5.63,4.91],[5.45,5.05],[5.26],[5.45,5.05]][i%4]){
   const u=-.75181+r*Math.sin(a),d=-4.45134+r*Math.cos(a)
   const bottom=5.751,top=12.712+.202*(r-4.51)
   line(u,(top+bottom)*.5,d,.008,top-bottom,.008,0x646267)
   for(let j=0;j<11;j++){
    const p=profiles.charCodeAt(index++)-49
    if(p<0)continue
    const height=[.102,.178,.258][Math.floor(p/3)]
    const angle=[.22,.94,1.419][p%3]+(i<22?-.02:-1.57)
    const high=r>5.6?11.76:12.22
    item(u,high-(high-6.086)*j/10,d,height*.94,height,.018,0xb50a19,angle)
   }
  }
 }
 const red=item.add(),cables=line.add()
 red.name='第13便 012 赤い樹脂飾り'
 cables.name='第13便 012 吊りワイヤー'
 return root
}
function openCurtain(m,light){
 const geo=m.geometry,I=geo.index.array,A=geo.attributes.position
 if(I.length<43631*3)return
 const x=32.849109,z=-266.9098
 // 当初の外周・両端・上下・内周を含む箱全体。奥の曲面、腰壁と上下の庇は別に残っている。
 for(let j=42580*3;j<42698*3;j++){
  const i=I[j],r=Math.hypot(A.getX(i)-x,A.getZ(i)-z)
  if(r<4.41||r>5.8||A.getY(i)<5.73||A.getY(i)>13)return
 }
 for(let j=42580*3;j<42698*3;j+=3)I[j+1]=I[j+2]=I[j]
 geo.index.needsUpdate=true
 if(!cache.has(light))cache.set(light,pendants(light))
 m.add(cache.get(light))
}
const marker='fixtures=facadeLight(P,n,view,base,sampleGrit);'
const glazing=`
        if(building==9.){
          vec2 monacoCourt=P.xz-vec2(32.8491,-266.9098);
          float r=length(monacoCourt);
          float shop=length(P.xz-vec2(32.4638,-256.651));
          float rear=length(P.xz-vec2(23.51,-239.85));
          float sheen=pow(abs(dot(normalize(view),n)),8.);
          vec3 metal=vec3(.121,.118,.127)*(.214+base)*(.61+.73*sheen);
          if(rear<5.02){
            fixtures=metal+vec3(.223,.173,.127)*(.053+base)*exp(-.426*abs(P.y-4.7));
          }else if(shop<4.18){
            if(P.y>3.73)fixtures=metal+(.054+.54*max(0.,-n.y))*vec3(1.,.738,.525)*base;
            else fixtures=vec3(1.,.843,.77)*(.082+.763*base)+vec3(.02,.034,.061)*base.b;
          }else if(r<6.06){
            if(P.y>12.67&&n.y<-.75)fixtures=vec3(.698,.08,.031)*(.143+base);
            else if(r>4.6||P.y>12.67)fixtures=metal+vec3(.094,.057,.036)*base;
            else if(P.y>9.16){
              fixtures=vec3(1.,.749,.557)*(.077+.733*base)*(.73+.594*exp(-1.19*abs(P.y-10.24)));
            }else if(P.y>5.73){
              fixtures=metal+vec3(.43,.056,.031)*(.081+base)*(.47+smoothstep(7.91,9.2,P.y));
            }else if(P.y<5.16){
              fixtures=vec3(.969,.862,.852)*(.081+.891*base);
            }else fixtures=metal;
          }
        }`
function treat(m){
 const mat=Array.isArray(m?.material)?m.material[0]:m?.material
 if(!mat?.defines?.FACADES||!mat.fragmentShader.includes(marker)||mat.fragmentShader.includes('monacoCourt'))return
 const tag='if(building==12.)base=ceramics(P,n,base,sampleGrit);'
 mat.fragmentShader=mat.fragmentShader.replace(marker,marker+glazing).replace(tag,tag+`
        if(building==9.){
          float core=length(P.xz-vec2(32.8491,-266.9098));
          if(core>4.4&&core<4.53&&P.y>5.75&&P.y<9.161)base*=1.61;
          if((core<6.07&&core>4.6)||length(P.xz-vec2(23.51,-239.85))<5.02||
             (length(P.xz-vec2(32.4638,-256.651))<4.18&&P.y>3.74)){
            gloss=.191;
            base*=vec3(.91,.907,.902)+.35*pow(abs(dot(n,view)),7.);
          }
        }`)
 mat.needsUpdate=true
}
export function monacoCourt(key,meshes,light){
 const m=meshes.find(m=>m.userData.label==='3-'+key+'-0')
 if(!m)return
 if(key==='5'){
  openCurtain(m,light)
  const root=m.children.find(v=>v.name==='外装012')
  root?.children.forEach(treat)
 }
 treat(m)
}
