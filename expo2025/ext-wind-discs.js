// 円形の広場の北西、鉄骨の上に浮かぶ、鏡の円い板を糸で吊った構造物（会場データの27-1）。灰色の無地の箱を置き換える。
// 立面は協会の360度実写 329-2・329-3・328-2・333-0（晴れの昼、向きと距離の違う4方向）、平面と白い屋根は大阪市の2025年の空中写真。
// 箱の上下端と柱の位置は会場データのまま。写真の比からも同じ高さになる（柱の足元と目の高さの比）。
// 板の向きは1枚ずつ違う。風での動きは入れていない。
const steel=0x9da09b,plate=0xa9aca2,dark=0x6c6f6d,sheet=0xe4e6e6
const low=2.24,high=4.76,left=-10.4,right=8.4,back=-2.609,face=2.36
const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
export const discTag='鏡の円い板'
export function windDiscs(kit,at,pos){
  const pipe=(a,b,r,color=steel,n=6)=>kit.pipe(pos(...a),pos(...b),r,color,'普通',n)
  const rows=[-2.118,2.048],posts=[...Array(7)].map((_,i)=>-10+3*i)
  for(const [i,u]of posts.entries()){
    for(const z of rows){
      pipe([u,-.02,z],[u,high-.08,z],.038,steel,8)
      kit.strip(at(u-.09,z),at(u+.09,z),null,.022,.18,steel)
      kit.collide(at(u-.04,z),at(u+.04,z),.08)
    }
    // 柱の列ごとの横つなぎ。床下は桁、上は屋根の受け。
    pipe([u,low+.05,rows[0]],[u,low+.05,rows[1]],.034,dark)
    pipe([u,high-.12,rows[0]],[u,high-.12,rows[1]],.034,dark)
    if(i===6)continue
    const v=u+3,odd=i%2
    for(const z of rows)pipe([odd?v:u,low+.1,z],[odd?u:v,high-.16,z],.034,dark)
    pipe([u,high-.13,rows[odd]],[v,high-.13,rows[1-odd]],.034,dark)
    // 広場から遠い側の列だけ、細い線が斜めに張られる。
    if(i>=1&&i<=4){pipe([u,.06,rows[1]],[v,low-.04,rows[1]],.009,plate,4);pipe([v,.06,rows[1]],[u,low-.04,rows[1]],.009,plate,4)}
  }
  pipe([posts[0],.06,rows[0]],[posts[1],low-.05,rows[1]],.012,plate,4)
  for(const z of rows)for(const y of [low+.05,high-.12])pipe([left+.1,y,z],[right-.1,y,z],.036,dark)
  for(let u=left+.5;u<right;u+=.97)pipe([u,low+.02,back+.08],[u,low+.02,face-.08],.014,plate,4)
  // 5段の薄い板が四周を回る。下端の段だけ、立ち上がりのある受け材。
  for(let k=0;k<5;k++){
    const y=low+(high-low)*k/4
    for(const z of [back,face])kit.strip(at(left-.06,z),at(right+.06,z),y-.007,y+.007,.13,plate)
    for(const u of [left,right])kit.strip(at(u,back-.06),at(u,face+.06),y-.007,y+.007,.13,plate)
  }
  for(const z of [back+.07,face-.07])kit.strip(at(left+.07,z),at(right-.07,z),low+.007,low+.10,.012,plate)
  for(const u of [left+.07,right-.07])kit.strip(at(u,back+.07),at(u,face-.07),low+.007,low+.10,.012,plate)
  kit.strip(at(left+.12,(back+face)/2),at(right-.12,(back+face)/2),high-.045,high-.02,face-back-.24,sheet)
  // 糸の間隔0.235m、1本に12枚。写真で数えた値。
  const r=random(2751),P=[],F=[]
  const string=(u,z,ax,az)=>{
    pipe([u,low-.06,z],[u,high-.01,z],.0035,plate,3)
    const lean=(r()+r()-1)*1.35
    for(let j=0;j<12;j++){
      const y=low+.13+j*.2065,a=lean+(r()+r()+r()-1.5)*.9,c=Math.cos(a),s=Math.sin(a),w=.097+.008*r(),h=.083+.006*r(),o=P.length
      const x=ax*c-az*s,q=ax*s+az*c
      for(let k=0;k<10;k++){const t=(k+.5)*Math.PI/5,m=w*Math.cos(t);P.push(pos(u+x*m,y+h*Math.sin(t),z+q*m))}
      for(let k=1;k<9;k++)F.push(o,o+k,o+k+1)
    }
  }
  const n=Math.round((right-left)/.235),m=Math.round((face-back)/.235)
  for(let i=0;i<=n;i++)for(const z of [back,face])string(left+(right-left)*i/n,z,1,0)
  for(let i=1;i<m;i++)for(const u of [left,right])string(u,back+(face-back)*i/m,0,1)
  kit.surface(P,F,0xc9cccd,discTag)
}
// しわのある鏡。見上げる角度が大きいほど空の青、水平に近いほど白、見下ろせば地面が映る。空の色はその時刻の計算を使う。
export function discFinish(item){
  const m=item.group.getObjectByName(discTag).material,hook='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  m.side=2
  if(!m.fragmentShader.includes(hook))throw Error('鏡の円い板の仕上げの挿入位置を確認してください')
  m.fragmentShader=m.fragmentShader.replace(hook,`
    float discNear=1.-smoothstep(.004,.03,length(fwidth(P)));
    vec3 discBump=vec3(noise2(P.xy*34.+P.z*21.),noise2(P.yz*37.+9.),noise2(P.zx*33.+P.y*24.));
    vec3 discN=normalize((dot(n,view)<0.?-n:n)+discBump*(.10+.26*discNear));
    vec3 discRay=reflect(-view,discN);
    vec3 discSky=atmosphere(normalize(vec3(discRay.x,max(discRay.y,.02),discRay.z)));
    // 実写の板は、上の段だけ青みが残り、ほかは銀色。細かなしわが広い範囲の明るさを混ぜるため。
    discSky=mix(discSky,vec3(dot(discSky,vec3(.30,.59,.11)))*1.12,.62);
    vec3 discGround=result*vec3(.92,.86,.80);
    result=mix(discGround,mix(result,discSky,.80),smoothstep(-.10,.06,discRay.y));
    `+hook)
}
