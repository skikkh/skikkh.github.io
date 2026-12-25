import {eastLantern} from './east-lantern.js'
// フィリピン館の波形座面は既存の timber.dat 群102を保つ。布と籐を写真から転用しない。
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {contacts} from './contacts.js'

// P09。06OC95893Bの頭部と中間断面で中心を補正。
const x=197.69,z=-86.31,a=-1.706,c=Math.cos(a),s=Math.sin(a)
export function discAt(X,Z){
  const i=X-x,j=Z-z
  if(Math.abs(i)>.6||Math.abs(j)>.61)return false
  if(i*i+j*j<.297**2)return true
  const u=i*c+j*s,v=j*c-i*s
  return Math.max(0,Math.abs(u+.238)-.111)**2+Math.max(0,Math.abs(v-.028)-.139)**2<.19**2
}
function rattan(ring,light,batch,group){
  const m=ring.find(o=>o.userData.group===102)
  if(!m)return
  // 左右が反転する山形の編み目。局所座標と元の展開範囲の両方で分離する。
  m.material.fragmentShader=m.material.fragmentShader.replace('if(any(isnan(result))',`
    if(P.x>181.5&&P.x<198.78&&P.y<2.34&&P.z> -79.47&&P.z< -74.96
       &&U.x>.0617&&U.x<.10806&&U.y>.35705&&U.y<.36515){
      vec2 at=P.xz-vec2(190.13790,-77.20630);
      float u=dot(at,vec2(.97763725,-.21029838));
      float v=dot(at,vec2(.21029838,.97763725));
      if(abs(u)<8.68&&abs(v)<.39){
        vec3 localN=vec3(dot(n.xz,vec2(.97763725,-.21029838)),n.y,dot(n.xz,vec2(.21029838,.97763725)));
        float face=abs(localN.z);
        float lengthwise=u+.216*sin(u*2.01);
        float along=lengthwise+.048*P.y;
        float crosswise=face>.68?P.y+v*.24:v;
        float rib=abs(fract(crosswise*23.)-.5);
        float row=along*111.+rib*4.6;
        float joint=fract(crosswise*196.5);
        float weave=abs(fract(row)-.5);
        float aa=max(fwidth(row),fwidth(crosswise*196.5));
        float sharp=1.-smoothstep(.26,.83,aa);
        float glint=.15*cos(6.283*(row+.09))+.106*sin(joint*6.283);
        float seam=(1.-smoothstep(.012,.103,weave))*.33+.076*smoothstep(.86,.99,joint);
        float gain=1.+sharp*(glint-seam+.034);
        vec3 cane=vec3(.779,.657,.467)*gain;
        float side=smoothstep(-.38,.36,v);
        float relief=.89+.084*grainRough+.079*localN.y;
        vec3 daylight=cane*(vec3(.78,.8,.851)*relief+.48*direct*key);
        // 底辺の線照明で背面に近いほど暖かく。小口と手前の端部には光が回りにくい。
        float edge=.44+.56*(1.-face);
        vec3 evening=cane*(vec3(.38,.342,.298)+vec3(1.181,1.105,.956)*edge*(.37+.63*side)*(.77+.23*sat(abs(localN.y))));
        result=mix(result*.32,mix(daylight,evening,power),.89);
      }
    }
    if(any(isnan(result))`)
  const p=(u,v,y)=>[190.1379+u*.977637+v*.210298,y,-77.2063-u*.210298+v*.977637]
  // 座面の奥端 v=.374 と既設外壁の下端 v=.68 の隙間にある線光源。
  const strip=batch(group,incandescent(light,[1,.917,.77],1.55,.69))
  const base=batch(group,light.material(5,null,[1,1,1]))
  for(const center of [-6.405,-2.135,2.135,6.405]){
    const [X,,Z]=p(center,.517,.02)
    base(X,.013,Z,4.264,.026,.09,0x959086,.21188)
    strip(X,.029,Z,4.251,.008,.056,0xffffff,.21188)
    light.rig.line(p(center-2.13,.517,.046),p(center+2.13,.517,.046),[.922,.748,.547],2.34,.324,0,[0,1,0])
  }
  strip.add();base.add()
}
// 4月の会期写真の両方向を別々に照合。旗の縁の反りは点群の輪郭を使用。
function banner(group,light,y){
  const pts=[],uv=[],index=[]
  const profile=[[2.73,.751,.022],[2.9,.776,.023],[3.15,.786,.015],[3.43,.799,-.004],[3.76,.811,-.022],[4.02,.82,-.025],[4.255,.831,-.009]]
  for(const [i,[height,d,bend]] of profile.entries())for(let j=0;j<=8;j++){
    const t=j/8,u=.146+(d-.146)*t,v=bend*Math.sin(3.14159*t)
    const k=pts.length/3
    pts.push(x+u*c-v*s,y+height+.053*t*(1-i/6),z+u*s+v*c)
    uv.push(t,(height-2.73)/1.525)
    if(i&&j)index.push(k-10,k-9,k,k-10,k,k-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  const mat=light.material(5,null,[1,1,1])
  mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`
    // 幅を1とする見た目の座標。x は見る側の左から、y は下から。表は柱が左、裏は柱が右に来る。
    vec2 t=vec2(gl_FrontFacing?U.x:1.-U.x,U.y*2.34);
    float aa=clamp(.6*length(fwidth(t)),.0015,.066);
    vec3 base;
    if(gl_FrontFacing){
      // 2-08・動画038・0-01。左上の黄緑から右中段の淡い青緑へ、斜めに移る。
      float slant=t.x*.86-(t.y-1.45)*.5;
      base=mix(vec3(.80,.835,.31),vec3(.675,.868,.80),smoothstep(.15,.95,slant));
      float streak=(slant-.47)/.075;
      base=mix(base,vec3(.90,.945,.80),.42*exp(-streak*streak));
      // 下の青緑は、中央が高い緩い弧で立ち上がる。
      base=mix(vec3(.055,.64,.575),base,smoothstep(1.08-aa,1.08+aa,distance(t,vec2(.55,-.167))));
      // 右端から来た青帯が、左で太く丸く折り返す。
      float fold=distance(t,vec2(.32,2.04))-.225;
      float belt=distance(t,vec2(max(t.x,.32),1.985))-.118;
      float join=max(0.,.12-abs(fold-belt))/.12;
      base=mix(vec3(.07,.30,.66),base,smoothstep(-aa,aa,min(fold,belt)-.03*join*join));
      // 白い円の右上寄りに青い円が入り、左下の白が太く残る。
      base=mix(vec3(.97,.99,1.),base,smoothstep(.195-aa,.195+aa,distance(t,vec2(.59,.55))));
      base=mix(vec3(.07,.30,.66),base,smoothstep(.115-aa,.115+aa,distance(t,vec2(.62,.585))));
    }else{
      // 0-04 左端。約40×80画素の写りから読める配置だけ。輪の細部の寸法は近似。
      base=mix(vec3(.035,.645,.60),vec3(.045,.355,.68),smoothstep(.20,.95,t.x*.6+.55*abs(t.y-1.05)));
      // 太い白の波。上は左寄り、中段で右へ張り出し、下で左へ戻る。
      float phase=3.3*(t.y-.83),lean=.825*cos(phase);
      float wave=abs(t.x-.46-.25*sin(phase))/sqrt(1.+lean*lean)-.15;
      // 波の張り出しの内側に抱かれた、青緑と白の輪。
      wave=min(wave,distance(t,vec2(.40,1.30))-.36);
      base=mix(vec3(.98,.985,.94),base,smoothstep(-aa,aa,wave));
      base=mix(vec3(.035,.69,.62),base,smoothstep(.226-aa,.226+aa,distance(t,vec2(.44,1.36))));
      base=mix(vec3(.98,.985,.93),base,smoothstep(.089-aa,.089+aa,distance(t,vec2(.415,1.315))));
      // 右下の青地にある青緑の輪と、左下の淡い黄。
      float ring=abs(distance(t,vec2(.73,.52))-.155)-.065;
      base=mix(vec3(.035,.69,.62),base,smoothstep(-aa,aa,ring));
      base=mix(vec3(.945,.905,.62),base,smoothstep(.25-aa,.25+aa,distance(t,vec2(.03,.12))));
    }`)
  const mesh=new T.Mesh(geo,mat)
  mesh.name='旗の両面'
  group.add(mesh)
}
export function philippineWalk(scene,light,nav,batch,ring){
  const group=new T.Group()
  group.name='フィリピン館前の円盤灯'
  scene.add(group)
  rattan(ring,light,batch,group)
  // 群103。夜の正面左下にある THE PHILIPPINES の浮き文字と右の白い館名。
  const letters=ring.find(m=>m.userData.group===103&&m.userData.label==='signs')
  if(letters)letters.material.fragmentShader=letters.material.fragmentShader.replace('if(any(isnan(result))',`
    if(P.x>204.8&&P.x<209.1&&P.z< -59.3&&P.z> -77.2&&P.y>.38&&P.y<2.17){
      vec2 q09=P.xz-vec2(202.49118,-55.851433);
      float u09=dot(q09,vec2(-.210205354,-.977657256));
      float d09=dot(q09,vec2(.977657256,-.210205354));
      if(d09>7.07&&d09<7.11&&abs(dot(n.xz,vec2(.977657256,-.210205354)))>.9){
        if(u09<6.27&&P.y<.94)result+=vec3(.51,.94,1.22)*power;
        if(u09>14.08){
          // 85.07秒。上の英字は映像の反射、下の和文は足もとからの白い光。
          float high09=smoothstep(.88,2.07,P.y);
          vec3 glow09=mix(vec3(.751,.645,.57),vec3(.047,.027,.112),high09);
          result+=mix(vec3(.376,.353,.316),glow09,power);
        }
      }
    }
    if(any(isnan(result))`)
  const y=nav.ground(x,z)
  const matte=light.material(9,null,[1,1,1])
  const put=batch(group,matte),round=batch(group,matte,new T.CylinderGeometry(.5,.5,1,32))
  const lit=batch(group,incandescent(light,[1,.879,.676],2.04,.9),new T.CylinderGeometry(.5,.5,1,48))
  const metal=0x303334,ink=0x242527
  const shaft=(h,r,H,k=metal)=>round(x,y+h,z,r,H,r,k)
  shaft(.018,.36,.036,0x45474a)
  shaft(1.27,.209,2.49)
  shaft(3.354,.178,2.08)
  shaft(4.82,.14,1.18)
  shaft(5.6,.068,.4)
  for(const h of [1.11,1.73,2.59,4.331,4.533])shaft(h,h>4?.192:.226,.034,ink)
  // 下部箱、側面の平板、頭部片側の角箱。箱の内部・機能は未確認。
  const box=(u,h,v,L,H,D,k=metal)=>put(x+c*u-s*v,y+h,z+s*u+c*v,L,H,D,k,-a)
  box(-.238,1.401,.028,.222,.558,.278,ink)
  box(-.349,1.401,.028,.018,.512,.24,metal)
  box(.183,2.326,-.076,.264,.061,.055)
  box(.286,2.326,-.076,.094,.334,.244,ink)
  box(.142,5.048,-.136,.129,.094,.219)
  box(.196,5.066,-.218,.207,.326,.233,0x404346)
  box(.306,5.066,-.218,.016,.299,.205,0x232529)
  box(.014,4.626,-.044,.084,.072,.507,ink)
  box(.47,4.36,0,.842,.025,.028)
  for(const u of [.226,.725])box(u,4.305,0,.027,.115,.019,0x7e8486)
  shaft(5.931,.647,.102)
  shaft(5.974,.58,.046,0x393c3e)
  lit(x,y+5.856,z,.579,.049,.579,0xffffff)
  shaft(5.828,.157,.075)
  light.rig.line([x-.161,y+5.823,z],[x+.161,y+5.823,z],[16.2,13.02,8.63],11.56,.83,.983,[0,-1,0])
  const shade=contacts(group)
  shade(x,z,.22,.22,.371,0,y+.003,.272)
  banner(group,light,y)
  eastLantern(group,light,nav,put,round,lit,shade)
  put.add();round.add();lit.add();shade.add()
}
