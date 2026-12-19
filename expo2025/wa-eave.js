import {batch} from './scenery.js'
// 3-17-0 東側テラス下。上面の対になる三角形の短辺を結ぶ。
export function waEave(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-17-0')
 if(!m||m.geometry.index.count!==37338*3)return
 const {index,attributes:{position:p}}=m.geometry
 // str.ucture図4。円形プランターの立上りとその下の木の羽板は材質を分ける。
 const mat=m.material,key='if(building==12.)base=ceramics(P,n,base,sampleGrit);'
 if(mat?.defines?.FACADES&&mat.fragmentShader.includes(key)&&!mat.fragmentShader.includes('waTerrace')){
  mat.fragmentShader=mat.fragmentShader.replace(key,key+`
    if(P.x>169.4&&P.x<177.51&&P.z> -239.42&&P.z< -221.63&&P.y>2.843&&P.y<3.667){
      vec2 waTerrace=P.xz-vec2(167.30325,-229.79810);
      float radiusWa=length(waTerrace);
      float blendWa=smoothstep(169.4,170.5,P.x);
      if(radiusWa>8.348&&radiusWa<8.45&&P.y>3.38&&abs(n.y)<.18){
        base=mix(base,vec3(.258,.277,.284)*(.82+.31*base),blendWa);
        gloss=.143;
      }else if(radiusWa>8.35&&radiusWa<10.22&&P.y<=3.384){
        float arcWa=atan(waTerrace.y,waTerrace.x)*radiusWa;
        vec2 uvWa=vec2(arcWa*.33,P.y*1.6+radiusWa);
        float fineWa=texture2D(grain,uvWa).r-.5;
        vec3 timberWa=base*vec3(.98,.811,.625)*(1.+.084*fineWa);
        if(P.y>3.012&&P.y<3.23&&n.y>.48){
          float boardWa=texture2D(grain,vec2(arcWa*.17,radiusWa*1.52)).r-.5;
          timberWa=mix(timberWa,vec3(.76,.537,.314)*(.83+.26*base),.56)*(1.+.11*boardWa);
        }
        base=mix(base,timberWa,blendWa);
        gloss=.048;
      }
    }`)
  // テラスの低層だけ。柱の奥の七つの窓は測量の折れ面の法線で空を反射する。
  mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
    if(P.y>.018&&P.y<2.85&&P.x>170.80&&P.x<175.42&&P.z> -237.12&&P.z< -229.15){
      vec2 offsetPane=P.xz-vec2(167.30325,-229.79810);
      float rPane=length(offsetPane);
      if(rPane>8.068&&rPane<8.138&&abs(dot(n.xz,offsetPane))>8.){
        float fresnelPane=pow(1.-sat(abs(dot(n,view))),4.);
        vec3 rayPane=reflect(-view,n);
        vec3 skyPane=atmosphere(rayPane)*mix(.52,.085,power);
        vec3 floorPane=vec3(.179,.146,.106)*mix(.7,.13,power);
        vec3 envPane=mix(floorPane,skyPane,smoothstep(-.18,.29,rayPane.y));
        result=mix(result,envPane,.16+.39*fresnelPane);
        result*=1.-.24*smoothstep(2.49,2.85,P.y);
      }
    }
    if(any(isnan(result))`)
  mat.needsUpdate=true
 }
 const box=batch(m,light.material(10,null,[1,1,1]))
 // テラス下の木柱の間の細い黒枠。掲示のある35448面に延ばさない。
 for(const face of [32231,32050,35474,33065,35318,33697,34090]){
  const i=index.getX(face*3+2),j=index.getX(face*3)
  const x=p.getX(i),z=p.getZ(i),u=p.getX(j),v=p.getZ(j),top=p.getY(i)
  const w=Math.hypot(u-x,v-z),a=Math.atan2(u-x,v-z)
  if(w<1.19||w>1.30||Math.abs(top-2.85)>.01)continue
  const dx=Math.cos(a)*.015,dz=-Math.sin(a)*.015
  for(const q of [.021,w-.021]){
   box(x+dx+(u-x)*q/w,(top+.01)*.5,z+dz+(v-z)*q/w,.039,top-.01,.042,0x302d29,a)
  }
  for(const y of [.041,top-.031]){
   box((x+u)*.5+dx,y,(z+v)*.5+dz,.039,.062,w-.084,0x38332c,a)
  }
 }
 function end(i){
  const v=[0,1,2].map(j=>index.getX(i*3+j))
  const dist=(a,b)=>Math.hypot(p.getX(a)-p.getX(b),p.getZ(a)-p.getZ(b))
  const [a,b]=v.map((a,j)=>[a,v[(j+1)%3]]).sort(([a,b],[c,d])=>dist(a,b)-dist(c,d))[0]
  return [(p.getX(a)+p.getX(b))/2,(p.getZ(a)+p.getZ(b))/2,dist(a,b)]
 }
 for(const [i,j] of [[13572,13587],[13573,13597],[13584,13598],[13585,13593],[13580,13594],[13581,13595],[13582,13596]]){
  const [x,z,w]=end(i),[u,v]=end(j)
  const a=Math.atan2(x-u,z-v),r=Math.hypot(x-u,z-v)
  // 内側は立上りの中へ入るため短くする
  box((x+u)/2+.11*Math.sin(a),3.394,(z+v)/2+.11*Math.cos(a),w,.022,r-.22,0xbdbbb2,a)
  box(x,3.36,z,w,.082,.016,0x918f89,a)
 }
 // 立上りの上端。折点は頂点のまま使い、裏面に回り込まない。
 for(const face of [33735,35493,33417,32994,31741,36295,33877,32998]){
  const i=index.getX(face*3),j=index.getX(face*3+1)
  const x=p.getX(i),z=p.getZ(i),u=p.getX(j),v=p.getZ(j)
  box((x+u)/2,3.664,(z+v)/2,.033,.018,Math.hypot(x-u,z-v)+.004,0xb3b6b3,Math.atan2(u-x,v-z))
 }
 // str.ucture 図4。外周の折れに沿う水切り。中央の羽板の間は塞がない。
 const rim=[[173.836,-237.411],[173.965,-237.307],[174.793,-236.56],[174.913,-236.439],
 [176.139,-234.79],[176.224,-234.648],[176.733,-233.628],[176.796,-233.465],
 [177.312,-231.454],[177.333,-231.286],[177.41,-230.126],[177.418,-229.951],
 [177.112,-227.874],[177.077,-227.71]]
 for(let i=1;i<rim.length;i++){
  const [x,z]=rim[i-1],[u,v]=rim[i],a=Math.atan2(u-x,v-z)
  const w=Math.hypot(u-x,v-z),c=Math.cos(a),s=Math.sin(a)
  box((x+u)/2-.059*c,3.394,(z+v)/2+.059*s,.131,.021,w-.003,0xbabbb6,a)
  box((x+u)/2+.005*c,3.359,(z+v)/2-.005*s,.012,.061,w-.003,0x969795,a)
 }
 box.add().name='021 テラス下の梁の覆い'
}
