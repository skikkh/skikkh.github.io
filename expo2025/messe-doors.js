// W11・80-0。RL-out50～52と夜間1004.95秒。欄間の中央に細い固定部が通る両開き2組。
export function messeDoors({metal,pipe},glass,c,dz){
  const frame=0x252528,edge=0x111318,seal=0x424346,chrome=0xb1b1ae
  const center=.222,end=2.248
  metal(c,.035,dz,5.486,.023,.303,0x999189)
  for(const [x,w]of [[c,.438],[c-2.476,.462],[c+2.476,.462]]){
    // 戸の上下に横材があるのに対し、両脇と中間は縦通しの細いガラス。
    glass(x,1.498,dz-.033,w-.041,2.861,.014,0x9caaa9)
    metal(x,.106,dz-.023,w,.097,.068,frame)
    metal(x,2.933,dz-.023,w,.094,.068,frame)
  }
  for(const sign of [-1,1]){
    const x=c+sign*(center+end)*.5
    const w=end-center
    // 上部の欄間は両開きの上に各1枚。戸境の縦材を上のガラスまで伸ばさない。
    glass(x,2.648,dz-.024,w-.075,.481,.016,0x9ca8ab)
    metal(x,2.939,dz,w,.099,.155,frame)
    metal(x,2.314,dz,w,.196,.206,frame)
    metal(x,2.43,dz+.018,w,.027,.108,edge)
    for(const a of [center,end]){
      const q=c+sign*a
      metal(q,1.519,dz,.082,2.931,.134,frame)
      metal(q-sign*.043,1.495,dz+.064,.014,2.859,.032,seal)
    }
    for(const side of [-1,1]){
      const p=x+side*w*.25
      glass(p,1.169,dz,w*.5-.088,2.098,.016,0xb1b7bc)
      metal(p,.122,dz,w*.5-.021,.135,.109,frame)
      metal(p,2.172,dz,w*.5-.017,.095,.113,edge)
      const u=x+side*.031
      metal(u,1.165,dz,.055,2.191,.121,frame)
      metal(u+side*.026,1.17,dz+.046,.012,2.061,.044,seal)
      const y=x+side*.113
      pipe(y,1.062,dz+.143,.025,.389,.025,chrome)
      for(const b of [.911,1.215]){
        metal(y,b,dz+.077,.023,.022,.13,chrome)
        metal(y,b,dz+.012,.045,.045,.018,seal)
      }
    }
  }
}
export function speaker(S,x){
  // c244-5・6。壁付けスピーカーの薄い台座、円い網と下側の白い部材。
  S.metal(x,1.521,.134,.201,.155,.024,0x595857)
  S.box(x,1.513,.204,.268,.207,.148,0xb0aba1,0,.38)
  S.box(x,1.502,.271,.255,.192,.031,0xe4e0d4,0,.38)
  const a=.38,ca=Math.cos(a),sa=Math.sin(a)
  S.pipe(x,1.502-.019*sa,.271+.019*ca,.129,.01,.129,0xaaaba3,0,Math.PI*.5+a)
  S.pipe(x,1.502-.026*sa,.271+.026*ca,.108,.007,.108,0xb8b7ac,0,Math.PI*.5+a)
  S.metal(x,1.215,.139,.099,.212,.051,0x7e807c)
  S.pipe(x,1.221,.176,.087,.197,.087,0xd0d0c8)
}
