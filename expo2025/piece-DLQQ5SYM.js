import{record,sheet}from"./piece-BGZQROOH.js";import{buildVenueNormals}from"./piece-42O5ET72.js";var slateGLSL=`
float slateDot(vec2 p){return fract(sin(dot(p,vec2(12.7,78.23)))*4375.85);}
float slateMist(vec2 p){
  vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
  return mix(mix(slateDot(i),slateDot(i+vec2(1.,0.)),f.x),mix(slateDot(i+vec2(0.,1.)),slateDot(i+1.),f.x),f.y);
}
vec3 slateWall(vec2 m){
  vec2 px=max(fwidth(m),vec2(.0002));
  float near=1.-smoothstep(.012,.045,px.y),mid=1.-smoothstep(.05,.22,px.y);
  float row=floor(m.y/.045),y=fract(m.y/.045);
  // 段ごとに石の長さとずれを変える。所々で二段分の厚い石にする。
  float pair=step(.72,slateDot(vec2(floor(row*.5),3.)+floor(m.x/1.82)));
  float band=mix(row,floor(row*.5)+.37,pair);
  float len=mix(.15,.35,slateDot(vec2(band,11.))),x=m.x/len+slateDot(vec2(band,5.))*9.;
  float n=slateDot(vec2(floor(x),band)),k=slateDot(vec2(floor(x)*1.7,band+4.));
  float h=mix(y,(mod(row,2.)+y)*.5,pair),high=mix(.045,.09,pair);
  float below=1.-smoothstep(0.,.0045+px.y,h*high),above=1.-smoothstep(0.,.0045+px.y,(1.-h)*high);
  float side=1.-smoothstep(0.,.002+px.x,min(fract(x),1.-fract(x))*len);
  float rough=slateDot(floor(m*vec2(90.,260.)))-.5;
  float cloud=sin(m.x*2.3+3.*sin(m.y*1.7))*sin(m.y*5.1+1.3*sin(m.x*1.1));
  float tone=1.+(.17*(n-.5)+.07*(rough)*(1.-smoothstep(.002,.007,px.y)))*near+(.10*slateDot(vec2(floor(m.x/.55),floor(m.y/.09)))-.05)*mid+.035*cloud;
  // 元の細かさの実写では、段の線より、横に伸びた不ぞろいな濃淡が目立つ。
  float mist=.46*slateMist(m*vec2(7.,24.))*mid+.34*slateMist(m*vec2(19.,68.))*near+.20*slateMist(m*vec2(55.,150.))*(1.-smoothstep(.003,.012,px.y));
  tone+=.62*(mist-.23*mid-.17*near-.10*(1.-smoothstep(.003,.012,px.y)));
  tone*=1.-near*(.085*below+.045*side)+near*.045*above;
  float joint=abs(fract(m.x/.91+.5)-.5)*.91;
  tone*=1.-.30*(1.-smoothstep(.002,.004+px.x,joint))*min(1.,.006/px.x);
  return mix(vec3(.425,.390,.377),vec3(.408,.398,.408),k*near+.5*(1.-near))*tone;
}
`;function waveSheet(T2,world,length,inner,outer,y,{pitch=.13,rise=.019,steps=8}={}){const n=Math.round(length/pitch*steps),P=[],J=[];for(let i=0;i<=n;i++){const u=i*pitch/steps,h=y+rise*Math.sin(i/steps*2*Math.PI);P.push(...world(u,h,inner),...world(u,h,outer));if(i)J.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1)}const g=new T2.BufferGeometry;g.setAttribute("position",new T2.Float32BufferAttribute(P,3));g.setIndex(J);buildVenueNormals(g);return g}import*as T from"./lib/three.module.min.js";var hinges=[18.544,21.812,36.197];function commonsCLeaf(x,z){if(x<-140||x>-120||z<-107||z>-100)return false;const u=-(x+102.8622)*.9966841-(z+100.67944)*.0813677;const d=(x+102.8622)*.0813677-(z+100.67944)*.9966841;if(d<-.08||d>1.858)return false;for(const h of hinges)if((u-h-(h<19?.043:-.043))**2+Math.max(0,d-1.63)**2<.226**2)return true;return false}function commonsCOpen(scene,light){const group=scene.getObjectByName("コモンズ-C　正面");if(!group||group.getObjectByName("添付11 正面の開口と見込み"))return;const changes=[],back=[];for(const[kind,name,count,limit]of[[0,"鉄骨・立体文字・国旗",7387,108],[1,"戸金物・案内文字",3082,72],[2,"ガラス",104,12]]){const g2=group.children.find(m2=>m2.name===name)?.geometry;if(!g2||g2.attributes.position.count!==count)return;const p=g2.attributes.position,c=g2.attributes.color.array;const ids=new Set;for(let i=0;i<count;i++){const u=p.getX(i),d=p.getZ(i),y=p.getY(i);if(y>3.28||!(u>18.545&&u<21.811||u>34.565&&u<36.18))continue;const tint=c[3*i]<<16|c[3*i+1]<<8|c[3*i+2];if(kind===0&&!(tint===1383460||tint===4936028||tint===3554372&&(u>18.59&&u<21.76||u>34.6&&u<36.15)))continue;if(kind===1&&!(u>20.05&&u<20.31||u>34.62&&u<34.71))continue;const h=hinges[u<20.178?0:u<30?1:2],sign=h<19?1:-1;changes.push([p,i,h-sign*d,y,sign*(u-h)+.013]);ids.add(i)}if(ids.size!==limit)return;const I2=g2.index.array;for(let i=0;i<I2.length;i+=3){const a=ids.has(I2[i]);if(a!==ids.has(I2[i+1])||a!==ids.has(I2[i+2]))return}if(kind===0){for(const i of[1860,1864,2600,2605,5027,5031,5563,5567]){if(Math.abs(p.getZ(i)+.132)>.001)return;back.push([p,i,-5.97])}for(const i of[2838,2846,4838,4846]){if(Math.abs(p.getZ(i)+.355)>.001)return;back.push([p,i,-5.97])}}}for(const[p,i,x,y,z]of changes)p.setXYZ(i,x,y,z);for(const[p,i,z]of back)p.setZ(i,z);for(const m2 of group.children){if(!m2.geometry)continue;m2.geometry.attributes.position.needsUpdate=true;m2.geometry.computeBoundingSphere()}const P=[],C=[],U=[],I=[];function face(q,c,k=0){const s=P.length/3;for(let i=0;i<4;i++){P.push(...q[i]);C.push((c>>16)/255,(c>>8&255)/255,(c&255)/255);U.push(k+(i===1||i===2?.75:0),i<2?0:1)}I.push(s,s+1,s+2,s,s+2,s+3)}function box(x,y,z,w,h,t,c,k=0){const a=[],b=[];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){a.push([x+i*w*.5,y+j*h*.5,z+t*.5]);b.push([x+i*w*.5,y+j*h*.5,z-t*.5])}face(a,c,k);face(b,c,k);for(let i=0;i<4;i++)face([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],c,k)}const shell=group.getObjectByName("鉄骨・立体文字・国旗");const steel=shell.geometry,pos=steel.attributes.position,rgb=steel.attributes.color.array;const top=7.542,width=54.6815,rise=.15,join=-.953;for(const i of[83,7377])pos.setY(i,pos.getY(i)-rise);const topY=x=>top-.0025*x/width;const flange=(x,z)=>[x,topY(x)-rise,z];face([flange(0,.367),flange(width,.367),flange(width,.2),flange(0,.2)],4738386);let prev=-1;function fold(x,height){const j=P.length/3,y=topY(x);P.push(x,y-rise+height,.2,x,y,join);C.push(.235,.254,.275,.282,.293,.31);U.push(0,0,0,1);if(prev>=0)I.push(prev,j,j+1,prev,j+1,prev+1);prev=j;return j}fold(0,0);for(let k=0;k<122;k++){const x=.126+.45*k;const a=fold(x-.119,0),b=fold(x-.049,rise),c=fold(x+.049,rise),e=fold(Math.min(width,x+.119),0);I.push(a,b,c,a,c,e)}const uv=new Float32Array(pos.count*2);for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);const tint=rgb[3*i]<<16|rgb[3*i+1]<<8|rgb[3*i+2];const flag=z>1.023&&z<1.065&&y>3.729&&y<6.735&&(x<16.01||x>38.8)&&tint!==4278097&&tint!==5791592;if(flag&&x>53.21){if(tint===16308025){rgb[3*i]=32;rgb[3*i+1]=129;rgb[3*i+2]=207}if(tint===1594286){rgb[3*i]=248;rgb[3*i+1]=220;rgb[3*i+2]=84}}uv[2*i]=flag?14:tint===4737616?12:tint===4936028?16:(tint===13093579||tint===15856108)&&x<36&&y>4.2?18:10;uv[2*i+1]=x}steel.setAttribute("uv",new T.BufferAttribute(uv,2));steel.attributes.color.needsUpdate=true;for(const[a,b]of[[0,11.312],[43.53,54.681]]){box((a+b)*.5,.075,.0145,b-a,.105,.029,1646117);box((a+b)*.5,.132,.02,b-a,.009,.04,4738387)}for(const end2 of[15.86,38.85])box(end2,1.91,-3.22,.047,3.836,6.29,7763832,2);box(27.355,.013,-3.051,22.97,.022,6.13,8947850,2);box(27.355,3.854,-3.22,22.97,.035,6.36,2632239,2);box(27.355,1.892,-5.818,22.97,3.816,.036,4342601,2);box(27.355,3.519,-.19,22.97,.68,.054,3355705,2);for(const x of[20.178,34.563]){box(x,3.145,-.098,3.268,.07,.139,5658718)}for(const x of[20.76,27.01,33.12]){box(x,3.587,-3.013,.428,.257,5.46,7631721,2);for(const z of[-1.81,-3.9]){box(x,3.453,z,.329,.028,.48,4737354,2);box(x-.48,3.26,z+.38,.916,.056,.085,3685184,2);box(x-.48,3.22,z+.38,.914,.024,.067,16380894,4)}}for(const x of[24.12,28.74,33.54]){box(x,1.553,-5.503,4.57,3.1,.084,13948364,2);box(x,1.481,-5.421,3.74,2.75,.051,x<25?6519686:x<30?8553346:10063995,2)}for(const x of[24.48,26.73,29.29,32.62]){box(x,1.61,-5.36,.69,2.63,.065,x<26?4687508:7964822,2)}for(let i=0;i<9;i++){const t=i*.58,dx=.43*Math.cos(t),dz=.43*Math.sin(t),x=18.56+.416*i,z=-3.43+.14*Math.cos(i*1.32),y=2.684+.041*(i%4);const a=x-dx,b=z-dz,c=x+dx,e=z+dz;face([[a,y,b],[c,y,e],[c,y+.024,e],[a,y+.024,b]],16773586,4);box(x,(3.8+y)*.5,z,.006,3.8-y,.006,2698034,2)}for(const x of hinges){const s=x<19?1:-1;box(x+s*.05,3.099,.18,.071,.065,.231,8816777);box(x+s*.091,3.14,.08,.153,.019,.029,9343897)}function link(a,b,r,color){const start=new T.Vector3(...a),end2=new T.Vector3(...b),axis=end2.clone().sub(start).normalize();const x=axis.clone().cross(new T.Vector3(Math.abs(axis.x)<.83?1:0,Math.abs(axis.x)<.83?0:1,0)).normalize();const at=(p,i)=>x.clone().applyAxisAngle(axis,i*Math.PI*.4).multiplyScalar(r).add(p).toArray();for(let i=0;i<5;i++)face([at(start,i),at(start,i+1),at(end2,i+1),at(end2,i)],color)}for(const u of[18.391,21.972,32.776,36.364]){for(const s of[-1,1]){const pts=[[u,3.473,1.862],[u+.021*s,3.407,1.857],[u+.06*s,3.32,1.829],[u+.101*s,3.28,1.771],[u+.146*s,3.264,1.728]];for(let j=1;j<pts.length;j++)link(pts[j-1],pts[j],.009,2434602);box(u+s*.146,3.261,1.732,.034,.029,.039,3487545)}}for(const x of hinges){const s=x<19?1:-1;link([x+s*.146,3.14,.081],[x+s*.05,3.106,.274],.012,7172214);box(x+s*.05,3.105,.275,.079,.024,.055,11645616);box(x+s*.052,3.118,.276,.025,.011,.026,4934993);const u=x+s*.044;box(u,2.919,1.643,.039,.122,.009,10198431);box(u,2.921,1.649,.014,.049,.005,5527905);if(x<22){box(u,1.08,1.644,.042,.167,.009,10264737);box(u,1.08,1.65,.021,.086,.004,4606027);box(x+s*.045,.286,.037,.063,.156,.036,10133153);box(x+s*.045,2.876,.037,.063,.168,.036,10593445);for(const y of[.286,2.876])link([x+s*.073,y-.071,.046],[x+s*.073,y+.071,.046],.015,12632512)}}for(const u of[20.178,34.563]){box(u,3.151,.012,.077,.066,.038,6842732);box(u,3.152,.036,.033,.039,.013,2237739);box(u,3.176,.017,.154,.014,.034,10921894)}box(19.874,1.436,-4.213,4.622,2.81,.073,10066583,8);box(20.46,1.376,-4.156,1.172,1.09,.042,3750461,2);box(20.46,1.376,-4.128,1.107,1.042,.02,8689818,2);box(35.834,1.45,-4.98,2.982,2.87,.07,11843254,2);box(35.74,1.628,-4.935,.806,2.34,.067,4420978,2);const exitLetters={"出":[126,116,[[[16,106,16,63,54,63,55,62,55,22,54,21,25,21,24,22,25,52,11,52,11,1,24,1,25,8,99,8,101,1,114,1,113,9,114,52,100,52,100,22,99,21,69,21,68,22,68,62,69,63,110,63,109,64,109,103,110,106,96,106,96,76,95,75,69,75,68,76,69,116,55,116,54,115,55,114,55,76,54,75,30,75,29,76,29,105,30,106]]]],"口":[126,104,[[[14,104,14,4,13,2,28,2,29,11,96,11,97,2,112,2,111,6,111,100,112,103,111,104,110,103,15,103],[28,89,29,90,96,90,97,89,97,25,96,24,29,24,28,25]]]],"EXIT":[319,103,[[[233,103,233,85,263,85,264,84,264,1,285,1,285,84,286,85,316,85,316,103]],[[199,103,199,1,221,1,221,103]],[[95,103,128,54,93,1,117,1,140,36,163,1,189,1,153,54,186,103,162,103,141,71,136,77,121,103]],[[10,103,10,1,87,1,87,19,33,19,32,20,32,44,33,45,81,45,81,62,33,62,32,63,32,84,33,85,86,85,86,103]]]]};function notice(x,y,z,w,h,side=false){function poly(color,rings,layer=1){const pts=rings.map(src=>{const line=[];for(let i=0;i<src.length;i+=2)line.push(new T.Vector2(Math.fround(w*(src[i]/1e3-.5)),Math.fround(h*(.5-src[i+1]/1e3))));return line});const start=P.length/3,tris=T.ShapeUtils.triangulateShape(pts[0],pts.slice(1));for(const line of pts)for(const p of line){const offset=.0015*layer;P.push(side?x-offset:x+p.x,y+p.y,side?z+p.x:z+offset);C.push((color>>16)/255,(color>>8&255)/255,(color&255)/255);U.push(0,0)}for(const tri of tris)I.push(start+tri[0],start+tri[1],start+tri[2])}function rect(c,u,v,b,q,level=1){poly(c,[[u,v,u+b,v,u+b,v+q,u,v+q]],level)}function glyph(t,u,v,b,q){const[l,h2,loops]=exitLetters[t];for(const rings of loops)poly(2370874,rings.map(line=>line.map((e,i)=>i%2?v+(h2-e)*q/h2:u+e*b/l)))}rect(13947593,0,0,1e3,1e3,0);if(side)return;poly(2707315,[[43,55,81,99,113,196,126,300,103,425,55,497]]);poly(2115182,[[895,40,943,40,941,319,912,266,895,171]]);poly(11935800,[[773,948,792,848,825,780,870,724,932,675,931,948]]);return{glyph,rect}}const exit=notice(33.725,1.842,-.017,.432,.307);exit.glyph("出",220,232,209,274);exit.glyph("口",545,223,202,282);exit.glyph("EXIT",374,653,235,104);const sheet2=notice(18.058,1.463,-.017,.404,.326);for(const y of[-65,974])sheet2.rect(12237751,259,y,556,95);notice(36.125,1.839,.8,.421,.3,true);for(const[x,w,h,col]of[[24.12,3.72,.77,3246785],[28.74,3.72,.68,13032423],[33.54,3.72,.71,7646399]]){box(x,2.872-h*.5,-5.304,w,h,.031,col,9);box(x,3.1,-5.147,w*.64,.052,.114,12706283,4)}box(35.74,2.47,-4.889,.717,.307,.018,10148828,9);const canvas=document.createElement("canvas");canvas.width=768;canvas.height=72;const ctx=record(canvas);ctx.fillStyle="#fff";ctx.textBaseline="middle";ctx.textAlign="center";ctx.font='600 47px "Hiragino Sans",sans-serif';ctx.fillText("モンテネグロ",122,36,225);ctx.font="600 42px Arial,sans-serif";ctx.fillText("MONTENEGRO",636,36,247);face([[18.749,2.047,-4.164],[21.583,2.047,-4.164],[21.583,2.313,-4.164],[18.749,2.313,-4.164]],16777215,6);ctx.save();ctx.translate(334,36);ctx.lineCap="round";function stroke(c,w,line){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<line.length;i+=2)ctx.lineTo(line[i],line[i+1]);ctx.stroke()}function wreath(){for(const d of[-1,1]){stroke("#64704c",2.6,[3*d,21,14*d,16,22*d,6,23*d,-7]);for(let j=0;j<5;j++){const x=[22,22,20,17,13][j]*d,y=-5+5*j;stroke("#849157",3.2,[x,y,x+5*d,y-4]);stroke("#728453",3,[x,y,x-3*d,y-5])}}}wreath();ctx.beginPath();ctx.ellipse(0,2,16,17,0,0,Math.PI*2);ctx.fillStyle="#96b9d8";ctx.fill();ctx.lineWidth=3;ctx.strokeStyle="#c09d42";ctx.stroke();stroke("#719451",6,[-9,9,0,13,9,9]);for(const x of[-8,0,8])stroke("#f6f5df",5,[x,6,x,-3]);stroke("#b68e36",3,[0,-29,0,-24]);stroke("#be9439",2,[-2,-27,2,-27]);stroke("#d3ab45",6,[-11,-20,0,-22,11,-20,7,-14,-7,-14,-11,-20]);stroke("#e7cd70",3,[-7,-19,0,-20,7,-19]);stroke("#f6f3de",4,[-17,21,-3,24,4,24,17,21]);ctx.translate(100,0);wreath();ctx.restore();const g=new T.BufferGeometry;for(const[tag,pts,count]of[["position",P,3],["color",C,3],["uv",U,2]])g.setAttribute(tag,new T.Float32BufferAttribute(pts,count));g.setIndex(I);const m=light.material(10,null,[1,1,1],true),tex=new T.CanvasTexture(canvas);tex.anisotropy=4;m.uniforms.cDoorSign={value:tex};m.addEventListener("dispose",()=>tex.dispose());const end="gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);";m.fragmentShader="uniform sampler2D cDoorSign;\n"+m.fragmentShader.replace(end,`
   if(U.x>9.875){
    float frontX=U.y;
    float onC=max(night,smoothstep(.18,1.,after));
    float upperC=smoothstep(3.18,3.73,P.y);
    // 690〜692秒。上向きの光と庇下の戸の反射。光源の個数と地面の照度は変えない。
    float pitchC=.94+.06*cos(1.747*(frontX-18.391));
    float underC=.734+.266*smoothstep(.05,2.6,P.y);
    float rimC=1.-smoothstep(6.36,7.08,P.y);
    float beamC=mix(underC,1.02-.303*smoothstep(4.1,6.7,P.y),upperC)*pitchC*rimC;
    vec3 washC=vec3(1.121,1.02,.713)*onC*beamC;
    if(U.x>13.5&&U.x<14.5){
     // 旗の見付け内だけ。白地の小さな三角形に縮んでいた図形を同じ座標で差し替える。
     float delta=frontX-39.342;
     bool sm=abs(delta)<.513;
     bool gt=abs(frontX-47.972)<.512;
     if(sm||gt){
      vec2 rC=vec2(sm?delta:frontX-47.972,P.y-5.23)/(sm?.80:.42);
      vec3 cleanC=sm?(P.y>5.23?vec3(.96,.957,.937):vec3(.408,.78,.929)):
                    (abs(frontX-47.972)<.169?vec3(.96,.957,.937):vec3(.408,.78,.929));
      vec4 crest=texture2D(cDoorSign,vec2((sm?334.:434.)/768.,.5)+vec2(72./768.,1.)*rC);
      float inside=1.-step(.5,max(abs(rC.x),abs(rC.y)));
      vec3 dye=mix(cleanC,crest.rgb,inside*crest.a);
      result*=dye/max(base,vec3(.1));base=dye;
     }
     result=result*(1.-.21*onC)+base*(vec3(.034)+washC*.73);
    }else if(U.x>17.5){
     result+=base*(vec3(.157,.174,.197)*(1.-onC)+vec3(.586,.391,.243)*onC);
    }else if(U.x>15.5){
     result+=base*(vec3(.264,.246,.20)*(1.-onC)+vec3(1.62,1.42,1.27)*washC);
    }else if(U.x>11.5){
     result+=base*(vec3(.147,.158,.224)*(1.-onC)+washC*vec3(1.575,1.365,1.267));
    }else{
     float behind=dot(P.xz-vec2(-102.8622,-100.67944),vec2(.0813677,-.9966841));
     float broad=smoothstep(.96,1.,behind)*(1.-smoothstep(1.02,1.12,behind))*upperC;
     float bay=1.-smoothstep(1.,1.35,abs(behind));
     result+=base*(vec3(.39,.372,.358)*broad*(1.-onC)+washC*bay*vec3(1.,.854,.706)*(.72+.54*broad));
    }
    // 690・692秒で館名の直下に残る暖白と、文字側面の陰を分ける。
    if(U.x>17.5){
     vec3 over=max(vec3(0.),result-vec3(.80,.717,.656));
     result-=onC*over*(.88*over/(over+.29));
    }
   }else if(U.x>8.875)result=base*mix(.47,1.39,max(night,after));
   else if(U.x>7.5)result=base*mix(.53,.72,max(night,after));
   else if(U.x>5.5){
    float tx=(U.x-6.)/.75;
    if((tx>.34&&tx<.66)||texture2D(cDoorSign,vec2(tx,U.y)).a<.34)discard;
    result=vec3(1.91,1.39,.64);
   }else if(U.x>3.5)result=vec3(1.37,1.18,.89);
   else if(U.x>1.5){
    float litC=max(night,after);
    float heightC=smoothstep(.35,2.36,P.y);
    result=base*mix(.41,.88,litC)*(.82+.18*heightC);
   }

  if(U.x>1.5&&U.x<9.875&&(U.x<3.5||U.x>7.5)){
   float uHall=dot(P.xz-vec2(-102.8622,-100.67944),vec2(-.9966841,-.0813677));
   float upHall=smoothstep(1.24,2.49,P.y)*(1.-smoothstep(3.3,3.91,P.y));
   vec3 coolHall=mix(vec3(.22,.432,.58),vec3(.364,.458,.538),smoothstep(20.,24.,uHall));
   result+=coolHall*max(night,after)*upHall;
  }
 `+end);m.fragmentShader=m.fragmentShader.replace("void main(){",()=>slateGLSL+"void main(){");m.fragmentShader=m.fragmentShader.replace("vec3 base=tint*col;",`vec3 base=tint*col;
  if(U.x>11.5&&U.x<12.5){
    vec2 q=vec2(U.y,P.y);
    // 実写68では3m ごとの継ぎ目は無く、ほかのコモンズと同じ細い割石の柄。明るさと色は前のまま、柄だけ共通部品にそろえる。
    base*=.983*dot(slateWall(q),vec3(.3333))/.40;
    base*=vec3(1.043,1.019,1.039);
   }`).replace("gloss=kind==10?.153:.077;","gloss=(U.x>11.5&&U.x<12.5)?.027:.153;").replace("if((kind==9||kind==10)&&dist<31.)","if((U.x<11.5||U.x>15.5)&&dist<31.)");shell.material=m;const aperture=new T.Mesh(g,m);aperture.name="添付11 正面の開口と見込み";group.add(aperture);sheet(aperture,canvas,light,{uv:(u,v)=>u>=5.99&&u<=6.76?[(u-6)/.75,v]:null,tail:"result=vec3(1.91,1.39,.64);",name:"添付11 モンテネグロの館名の字"})}export{slateGLSL,waveSheet,commonsCLeaf,commonsCOpen};
