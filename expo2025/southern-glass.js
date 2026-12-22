// 55-1 E52。RL-out05のガラス面、2枚の引戸の見切り、奥の淡い面。
// 正面のuを左から右へ、dを屋内へ取る。近景の窓と室内は service-south-east.js が受け持ち、ここの窓は遠景用。
export const southFront={far:null}
export function southGlazing(kit,pos){
  const {collide,strip,surface}=kit,trim=0x302d2e
  const bar=(l,r,d,y,Y,b,color=trim,mat='普通')=>strip(pos(l,d),pos(r,d),y,Y,b,color,mat,false)
  const panel=(l,r,d,y,Y,col)=>{
    const p=(a,h)=>{const [x,z]=pos(a,d);return [x,h,z]}
    surface([p(l,y),p(r,y),p(r,Y),p(l,Y)],[0,1,2,0,2,3],col,'窓')
  }
  // 旧外装の当たりの4区間。出入口の深さと右奥に続く通路には広げない。
  for(const [l,r]of [[-4.74,.78]])collide(pos(l,.052),pos(r,.052),.108)
  for(const [l,r]of [[-9.03,-4.74],[.78,4.02]])collide(pos(l,0),pos(r,0),.104)
  const bases=[[-9.03,-7.93,-6.87,-5.77,-4.73,-3.53],[-1.45,-.36,.78,1.83,2.93,4.01]]
  for(const xs of bases){
    const l=xs[0],r=xs[xs.length-1]
    for(let i=0;i<xs.length;i++){
      const x=xs[i],w=x===-.36?.066:.034
      const edge=x===-3.53||x===-1.45
      bar(x-w,x+w,edge?-.059:-.009,-.019,2.27,edge?.058:.104)
      if(!i)continue
      const a=xs[i-1]
      panel(a+(a===-.36?.066:.034),x-w,.006,.097,2.27,x<=-.36?0x805f49:0x646464)
    }
    bar(l+.034,r-.034,-.008,-.019,.097,.101)
  }
  // 明るい面と暗い矩形は窓の奥。奥行きは各区画の点群にある面の中央値。
  bar(-.33,.78,.347+.04,.018,2.3,.08,0xc7bca8,'南東の見返し')
  bar(.78,1.83,.336+.04,.018,2.3,.08,0xc7bca8,'南東の見返し')
  bar(1.83,2.93,.272+.04,.018,2.3,.08,0xc7bca8,'南東の見返し')
  bar(2.93,4.01,.300+.04,.018,2.3,.08,0xc7bca8,'南東の見返し')
  bar(-.06,.512,.332,.54,1.91,.03,0x292729)
  // 入口の引戸2枚。RL-out05では下框・中央の継ぎ目とも外壁と同じ面にあり、閉じている。
  for(const [l,r]of [[-3.496,-2.523],[-2.457,-1.484]]){
    panel(l,r,.006,.13,2.205,0x805f49)
    bar(l,r,-.012,-.019,.13,.06)
  }
  bar(-2.523,-2.457,-.012,-.019,2.205,.06)
  bar(-3.496,-1.484,-.012,2.205,2.31,.06)
  // 673-0と673-4で確認した入口上の濃色の横枠。
  bar(-3.53,-1.45,-.049,2.349,2.50,.106)
}
export function finishSouthGlass(out){
  const group=out.group
  southFront.far=group.getObjectByName('窓')
  const pane=southFront.far.material
  const reveal=group.getObjectByName('南東の見返し').material
  const before='  if(any(isnan(result))'
  reveal.fragmentShader=reveal.fragmentShader.replace(before,`
  result+=base*vec3(.26,.22,.203)*(.33+.67*smoothstep(.52,1.79,P.y));
`+before)
  // 着色は建具自身だけ。暖色の帯の明るさは入口の観測位置から求めた相対値。
  const uv=`
  vec2 deltaE=P.xz-vec2(318.,195.);
  float uE=dot(deltaE,vec2(-.287193,.957873));
  float upperE=step(2.31,P.y);
  float sideE=pow(1.-abs(dot(n,view)),3.);
  float amberE=smoothstep(-8.65,-5.61,uE)*(1.-smoothstep(-.86,-.35,uE));
  float lineE=smoothstep(1.38,2.15,P.y)*(1.-smoothstep(2.206,2.31,P.y));
  vec3 glowE=mix(vec3(.435,.312,.211),vec3(1.005,.756,.217),lineE);
  vec3 backE=mix(vec3(.281,.231,.198),glowE,amberE);
  backE*=.65+.35*smoothstep(.0,1.33,P.y);
  backE=mix(backE,vec3(.342,.314,.286),.73*smoothstep(-3.8,-3.12,uE)*(1.-smoothstep(1.35,1.77,P.y)));
  backE=mix(backE,vec3(.43,.228,.164),upperE);
  float eastE=step(-.36,uE);
  vec3 topE=vec3(.681,.418,.217)*(1.-smoothstep(2.43,2.73,P.y));
  backE=mix(backE,vec3(.043,.038,.028)+upperE*topE,eastE);
  result=mix(result*.62,backE+result*.207,(.78-sideE*.43)*(1.-.56*after));
`
  pane.fragmentShader=pane.fragmentShader.replace(before,uv+before)
  // 右側の窓を透かして実測位置の壁を見せる。左の室内は形状未確認のため透過させない。
  pane.transparent=true
  pane.depthWrite=false
  pane.forceSinglePass=true
  pane.fragmentShader=pane.fragmentShader.replace('  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
  float passE=eastE*(1.-upperE);
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),mix(1.,.28+.49*sideE,passE));`)
}
