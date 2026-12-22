// 設計断面の南口で約6.16m、全周5地点から北側で約5.1m。図3の斜路を距離で内挿する。
export function deckRise(x,z){
  const u=x-312.227273,v=z+281.183357
  const det=.19103339*.191657639+.057263608*.056551896
  const east=(.191657639*u+.057263608*v)/det
  const south=(-.056551896*u+.19103339*v)/det
  const shift=Math.max(0,Math.min(1,(east-274)/68))*53
  return 1.08*Math.max(0,Math.min(1,(south-201-shift)/(91-.57*shift)))
}
// 自由観覧の通路。フード・物販の1〜9は会期の館内図、区画線はGBRC図2。
import {counters} from './osaka-detail.js'
export function food(k){
  const {V,up,room,XY,center,along,faceTo,curve,white,lit,wood,tau,B,G,line,fence,block,disk,floor,box,plate,wall,slab,rod,drum,print,mobile}=k
  const field=XY([[207,299],[222,303],[236,307],[250,316],[257,327],[265,352],[265,396],[251,435],[233,462],[203,473],[181,468],[160,444],[151,417],[151,375],[160,341],[183,310]])
  floor(field,.015)
  const pass=XY([[218,324],[206,309],[223,292],[248,283],[263,295],[252,310],[236,321],[227,332]])
  plate(pass,.017,0xbeb8ae,4);floor(pass,.017,.04)
  plate(field,.015,0xdacfc0,4)
  plate(field,4.13,0xf7f0e1)
  plate(pass,4.132,0xd0a574,1)
  const lobby=XY([[202,310],[219,294],[234,291]])
  const corner=XY([[262,311],[248,320],[247,329]])
  for(const path of [lobby,corner]){
    wall(path,.012,4.39,0xd7a576,wood)
    fence(path)
  }
  const side=curve(XY([[247,329],[257,333],[263,344],[266,372],[264,397],[254,427],[236,454],[220,467],[199,473],[182,468],[166,461],[161.51,455.45]]))
  wall(side,.014,4.132,0xe1c097,wood)
  fence(side)
  const bridge=[room(166,426),V(316.77,0,-186.66),V(314.59,0,-187.69),V(314,0,-186.52),
    V(315.734,0,-185.656),V(317,0,-184.76),room(183,446)]
  floor(bridge,.021,.021)
  plate(bridge,.021,0xc8c2b9,4)
  // 図2の出口側。外殻の開口は [0,2]、幅は点群と出隅で補正。
  const a=room(157.67,446.67),b=room(161.51,455.45)
  const exit=along(b,a)
  const outside=along(a,b)
  // 店側からは出口、屋外からはフードエリアの入場掲示。
  box(outside,-.653,1.384,.178,.461,.366,.035,white)
  print('入口札',outside,-.653,1.384,.201,.448,.344)
  line(outside(-.655,0,.166),outside(-.89,0,.166),.239)
  for(const q of [[bridge[1],bridge[2]],[bridge[5],bridge[4]]]){
    wall(q,.021,3.43,white)
    fence(q)
  }
  plate(bridge.slice(1,6),3.435,white)
  box(exit,0,3.471,0,a.distanceTo(b)+.21,.25,.25,0x625645)
  for(const s of [-1,1])box(exit,s*a.distanceTo(b)/2,1.697,0,.079,3.39,.23,0xb2aba1,6)
  // 3126.023・3129.026秒。白い三幅の暖簾と内側から見て右の緑矢印。
  const span=a.distanceTo(b)
  rod(exit(-span*.485,3.28,.088),exit(span*.485,3.28,.088),.017,0x737472)
  for(let i=0;i<3;i++)for(let j=0;j<8;j++){
    const point=(u,t)=>{
      const x=span*((i+(u+.025)/8.05)/3-.5)
      return exit(x+.035*(i-1)*t,3.274-t*(1.084+.058*Math.sin(.79*u+i)),.096+.151*t+.044*Math.sin(u*2.065))
    }
    B.quad(point(j,0),point(j+1,0),point(j+1,1),point(j,1),0xf5f1e9)
  }
  const end=exit(1.08,0,1.667)
  const guide=k.basis(end.x,end.z,-exit.r.x,-exit.r.z)
  box(guide,0,1.726,.018,1.126,.486,.037,white)
  print('出口',guide,.154,1.826,.042,.481,.16)
  for(const [u,h]of [[.491,1.683],[-.263,1.496],[-.263,1.879]])rod(guide(-.511,1.683,.045),guide(u,h,.045),.014,0x37664f,0,5)
  for(let j=0;j<27;j++)box(guide,-1.125+j*.086,2.044,-.041,.045,4.085,.092,0xb28455,wood)
  line(guide(-1.16,0),guide(1.15,0),.225)
  box(exit,-.005,.024,.827,1.78,.006,1.176,0x605e5a,4)
  // 南東は外殻47〜79と館名の裏で折る。平面の間仕切りをそのまま延ばすと壁外に出る。
  const plan=[
    [[206,447],[219,427],[248,441],[235,458]],[[219,427],[225,411],[255,420],[248,441]],
    [[225,411],[230,394],[264,396],[255,420]],[[230,394],[231,374],[264,375],[264,396]],
    [[231,374],[230,357],[263,354],[264,375]],[[230,357],[229,339],[260,336],[263,354]],
    [[188,350],[181,404],[153,404],[158,342]],[[181,404],[181,416],[157,428],[153,404]],
    [[181,450],[206,447],[235,458],[219,470],[192,471],[173,460]]
  ]
  plan.splice(0,6,...plan.slice(0,6).reverse())
  // 表の1〜6が通路東、7・8が西。9は6の奥、背後に短い連絡路。
  const accent=[0x26aaba,0x265997,0xd1a764,0x2f393d,0xc43a38,0x834641,0xe8b75a,0x575157,0x239c91]
  for(const [i,coords] of plan.entries()){
    const poly=XY(coords),[a,b]=poly,front=along(b,a),w=a.distanceTo(b)
    block(poly,0,.174);wall(poly,.016,4.13,0xccc3b2,0,true)
    // 窓口を奥へ引き、通路からは木口・作業台・背面棚まで見える。
    const at=(x,h,z)=>front(x,h,z+1.015)
    at.r=front.r;at.n=front.n
    const counter=[0x9b7455,0xf5e5bd,0x223c32,0x664e38,0xf4e7ce,0xbebebd,0x9b6947,0x816049,0xf3eee8][i]
    box(at,0,.494,0,w,.944,.693,counter)
    // 天板の返し、下端の照明、会計側の細い縦羽目。
    box(at,0,.904,.36,w-.06,.033,.052,0xffe3ae,lit)
    for(let j=.129;j<w-.074;j+=mobile?.198:.112)
      box(at,j-w*.5,.555,.349,.027,.653,.038,counter,wood)
    box(at,0,.983,.035,w+.06,.071,.854,0xc6ad8e,6)
    box(at,0,.125,.354,w,.145,.049,0x595654)
    box(at,0,2.679,-.128,w,.538,1.084,0xe9e7e0)
    box(at,0,2.412,.426,w,.124,.053,accent[i])
    for(const u of [-w*.5+.059,w*.5-.059]){
      box(at,u,1.976,-.455,.127,2.114,1.06,0xe7e1d7)
      box(at,u,.969,.43,.117,1.905,.06,accent[i])
    }
    const left=at(-w/2,0,.493),right=at(w/2,0,.493)
    line(left,right,.248);line(left,b,.21);line(right,a,.21)
    box(at,0,1.21,-.851,w-.321,.13,.303,0xafb2b5,6)
    box(at,0,1.609,-.854,w-.321,.044,.32,0xe6e3df)
    box(at,0,1.944,-.858,w-.321,.035,.32,0xe7e2d4)
    // 3075〜3119秒。実際の軒下の灯具は棚の前。料理名と価格は店別の版に分ける。
    const lights=Math.max(3,Math.round(w/.806))
    for(let j=0;j<lights;j++){
      const f=(j+.5)/lights-.5
      drum(at(f*w,0,.242),2.387,.024,.075,0x8f8880,6,10)
      drum(at(f*w,0,.242),2.383,.008,.062,0xfff5d5,lit,10)
    }
    for(const h of [1.203,1.583,1.92])
      box(at,0,h,-.709,w-.314,.023,.027,0xffe4b4,lit)
    if(i!==8&&i!==1&&i!==2&&i!==3){
      for(let j=0;j<(mobile?5:9);j++){
        const x=(j-(mobile?2:4))*.121-w*.182
        const c=[0xdca86f,0xf1e2c1,0xe1b569,0xc46440,0xefe2c8][(i+j)%5]
        const p=at(x,0,-.793)
        drum(p,1.277,.147,.044,c,0,7,.053)
        drum(p,1.424,.023,.056,white,0,7)
      }
      const x=.262*w
      box(at,x,1.404,-.667,.586,.586,.341,0xacacaa,6)
      box(at,x,1.382,-.483,.488,.364,.041,0x453933)
      box(at,x,1.211,-.425,.516,.041,.166,0xb6aea1,6)
      for(const j of [-.145,0,.145]){
        box(at,x+j,1.522,-.455,.077,.077,.082,0xb6aea1,6)
        drum(at(x+j,0,-.387),1.246,.116,.041,0xffedcb,0,7,.056)
      }
    }
    if([1,2,3,5,7].includes(i)){
      const h=[0,.519,.268,.529,0,.415,0,.558][i],mw=Math.min(w*.851,3.014)*(i===2?.823:1)
      const top=i===2?2.086:2.366
      box(at,0,top-h/2,.125,mw+.052,h+.034,.091,0x2f2924)
      print('献立'+(i+1),at,0,top-h/2,.172,mw,h)
      for(const s of [-.322,.322])rod(at(s*mw,2.356,.135),at(s*mw,2.531,.135),.014,0x524a46)
    }
    if(i===0){
      box(at,0,1.934,.038,1.671,.87,.078,0x493733)
      print('飲物',at,0,1.934,.082,1.63,.856)
      for(const s of [-.658,.658])rod(at(s,2.651,.026),at(s,2.998,.026),.012,0x66554d)
    }
    if(i===2||i===3||i===6){
      for(let j=0;j<w-.214;j+=.134)box(at,j-w*.5+.128,3.562,.433,.065,.901,.038,0xb48e68,wood)
    }
    if(i===8){
      for(let j=0;j<4;j++){
        box(at,0,.952+j*.346,.523,w-.514,.042,.361,white)
        const n=Math.floor((w-.56)/.155)
        for(let l=0;l<n;l++){
          const x=(l+.5-n*.5)*.155
          box(at,x,1.08+j*.346,.54,.137,.219,.117,[0xd39a7a,0xf8e2b0,white,0x89bc9f,0xcc5669][Math.floor(l/5+j)%5])
        }
      }
      line(at(-w*.435,0,.711),at(w*.435,0,.711),.228)
    }
    if(i===4){
      // ほっかほっか。4月の写真に写った三列メニューと雲形の立体看板。
      for(const s of [-.74,.74])for(let j=0;j<15;j++){
        const t=j*tau/15
        rod(at(s+.52*Math.cos(t),2.693+.105*Math.sin(t),.427),at(s+.52*Math.cos(t),2.693+.105*Math.sin(t),.486),.148,white,lit,12)
      }
      print('ほっか',at,0,2.695,.491,2.513,.367)
      for(const u of [-.693,.693])rod(at(u,2.989,0),at(u,2.536,0),.014,0x6c635b,6)
      box(at,0,1.956,0,1.883,.819,.076,0x29282d)
      print('献立',at,0,1.956,.041,1.851,.802)
    }else if(i!==6)print('店'+(i+1),at,0,i>=1&&i<=3?2.61:2.68,.46,Math.min(w*.926,3.56),i>=1&&i<=3?.389:.444)
    if(i>=1&&i<=3)counters(k,at,w,i)
    const x=w*.27
    box(at,x,1.049,.246,.3,.066,.174,0x49494a)
    box(at,x,1.201,.246,.045,.295,.052,0x5c5c5d)
    box(at,x,1.279,.267,.381,.258,.053,0x29282c)
    box(at,x,1.28,.296,.333,.202,.013,0x72a1b5,lit)
    if(i===6){
      // 3089.987秒と正面写真の緑白のオーニング、入口側の黒板。
      for(let j=0;j<35;j++){
        const x=w*((j+.5)/35-.5),c=j%2?0xfff9f2:0x447648
        box(at,x,2.595,.461,w/35,.696,.067,c)
        rod(at(x,2.246,.427),at(x,2.246,.495),w/70,c,0,10)
      }
      box(at,0,2.612,.501,3.71,.488,.026,0x347342)
      print('店7',at,0,2.612,.516,3.592,.443)
      box(at,2.13,1.619,.389,.741,1.09,.194,0xc49e79,wood)
      print('献立7',at,2.13,1.619,.491,.678,1.026)
      for(let q=0;q<4;q++){
        const left=-w*.42+w*q*.216
        box(at,left,1.133,.113,1.85,.246,.443,0xaba7a4,2)
        for(let j=0;j<4;j++)drum(at(left-.572+j*.366,0,.111),1.26,.054,.134,0xdfb357,0,10)
        G.sheet(at(left-.917,0,.357),at(left+.917,0,.357),1.233,1.62,0xa0c4cd,0,.22)
      }
    }
  }
  const foodGate=faceTo(room(245,305),room(256,288))
  box(foodGate,0,3.132,0,3.61,.439,.09,0xcc9867,wood)
  print('店舗入口',foodGate,0,3.132,.047,3.59,.417)
  const kitchen=XY([[162,340],[191,350],[201,323],[215,308],[204,300],[182,311]])
  wall(kitchen,.018,.936,0xe5dac4,0,true);plate(kitchen,.936,0xeee3cd);block(kitchen)
  const sign=along(kitchen[0],kitchen[1])
  box(sign,.35,3.844,-.308,3.549,.511,.094,0x826442)
  print('店頭天井',sign,.35,3.844,-.257,3.518,.484)
  for(const h of [.936,1.294,1.685]){
    box(sign,.35,h+.031,-.35,3.62,.068,.55,0xccd2d5,2)
    for(let j=0;j<10;j++)for(let p=0;p<5;p++){
      const a=tau*p/5,l=.087+Math.cos(j*3+p)*.018
      const c=sign(-1.13+j*.323,h+.07,-.35)
      const f=(t,r,y)=>sign(-1.13+j*.323+Math.cos(a+t)*r,h+y,-.35+Math.sin(a+t)*r)
      B.quad(c,f(.49,l,.134),f(0,.16,.23),f(-.49,l,.157),p%2?0x7f9f51:0x4e8a3e)
    }
  }
  for(const x of [-1.458,2.161])box(sign,x,1.499,-.346,.054,1.116,.516,0xb8c2c5,6)
  box(sign,.341,2.858,-.329,4.005,1.532,.135,0xd2a775,wood)
  for(const [name,x,w]of [['店案内',-.094,3.016],['出展企業',1.894,.821]]){
    box(sign,x,2.851,-.243,w+.018,1.423,.034,white)
    print(name,sign,x,2.851,-.223,w,1.412)
    for(const s of name==='店案内'?[-1,0,1]:[-1,1])for(const y of [2.185,3.519]){
      const u=x+s*(w/2-.041)
      rod(sign(u,y,-.224),sign(u,y,-.204),.022,s===0?0x9ebdc7:0x344d78,2,8)
    }
  }
  // 3075.006〜3126.023秒。白い柱、曲線天井、上下に波打つ緑・灰・木地の縦格子。
  const spine=curve(XY([[218,320],[209,351],[204,390],[193,425],[172,436]]))
  for(const [u,v]of [[203,350],[204,403],[178,436]]){
    const p=room(u,v)
    drum(p,.016,4.095,.199,0xf2eeea,0,18)
    drum(p,4.013,.081,.461,white,0,22,.593)
    disk(p,.199)
  }
  for(const s of [-1,1]){
    const edge=spine.map((p,j)=>{
      const a=spine[Math.max(j-1,0)],b=spine[Math.min(j+1,spine.length-1)]
      return p.clone().addScaledVector(V(a.z-b.z,0,b.x-a.x).normalize(),s*(1.247+.391*Math.sin(.37*j)))
    })
    for(let j=1;j<edge.length;j++){
      B.quad(up(edge[j-1],4.099),up(edge[j],4.099),up(spine[j],4.099),up(spine[j-1],4.099),0xf8f0df)
      // 中央天井の曲線を追う間接照明と折り返し。
      B.sheet(edge[j-1],edge[j],4.047,4.099,0xf1e8da)
      B.beam(up(edge[j-1],4.051),up(edge[j],4.051),.012,.023,0xfff3d9,lit)
      if(j%2===1){
        drum(edge[j],4.032,.018,.052,0x9b9085,2,10)
        drum(edge[j],4.028,.008,.044,0xfff6d6,lit,10)
      }
    }
  }
  const fascia=[[[226,331],[225,355],[224,375],[222,394],[217,414],[212,426],[202,440],[181,441]],[[198,325],[194,348],[188,391],[188,415],[180,423]]]
  for(const [no,path]of fascia.entries()){
    const edge=curve(XY(path),false,10)
    let run=0,next=0
    for(let i=1;i<edge.length;i++){
      const a=edge[i-1],b=edge[i],len=a.distanceTo(b)
      const at=along(a,b)
      box(at,0,3.53,0,len+.018,1.186,.169,0xd8bb99)
      while(next<run+len){
        const x=next-run-len/2
        const green=(next>3.6&&next<8.26||no===1&&next>10)
        const drop=.589+.487*Math.cos(next*1.332+no)
        const sun=.5+.5*Math.cos(next*5.578)
        const lighter=sun>.702
        box(at,x,3.54,0,.072,1.157,.313,lighter?0xffdfac:sun>.31?0xecc394:0xd3a37a,lighter?lit:wood)
        box(at,x,green?2.961+drop*.5:4.126-drop*.5,0,.078,drop,.324,green?0x518362:0x8e919b)
        if(Math.floor(next/.146+.5)%8===0){
          const light=at(x,0,no===0?.465:-.465)
          drum(light,4.066,.052,.067,white,0,10)
          drum(light,4.062,.009,.056,0xfff1db,lit,10)
        }
        next+=.127
      }
      run+=len
    }
  }
  const green=XY([[211,369],[248,366],[246,407],[212,412],[207,397]])
  plate(green,.021,0x82c782)
  // 東窓口は黒い脚と帯、通路側は銀脚に赤帯。列の横断を止める。
  for(const [no,chain]of [[[213,371],[218,372],[218,379],[214,379],[213,388]],[[217,393],[216,402],[212,411]],[[196,355],[193,373],[191,390]],[[199,341],[206,342]]].entries()){
    const path=XY(chain)
    for(const p of path){
      drum(p,.021,.025,.167,no<2?0x373330:0xbcbeba,6,14,.09)
      drum(p,.045,.863,.023,no<2?0x393637:0xc1c3c3,6,9)
      drum(p,.867,.098,.042,no<2?0x363532:0xbdc1c1,6,10)
    }
    for(let j=1;j<path.length;j++)B.beam(up(path[j-1],.907),up(path[j],.907),.055,.012,no<2?0x342c2a:0x9d2434,0)
    fence(path,.244)
  }

}

// 06OC95891C、92C。灰色の舞台床と開口の方を優先し、3月ガイドラインの貸出予定と区別。
export function rebornStage(k,bank,west){
  const {V,up,room,XY,center,along,basis,curve,white,lit,wood,tau,B,G,line,fence,block,disk,floor,box,plate,wall,slab,rod,drum,hoop,print,rail,mobile}=k
  // 南の水盤の白い見切りは既存の水面輪郭を共有。幅は22.022秒の清掃札と比較。
  const trim=bank.slice(11).concat(bank[0])
  const crown=trim.map((p,i)=>{
    const a=trim[Math.max(0,i-1)],b=trim[Math.min(trim.length-1,i+1)]
    const side=V(a.z-b.z,0,b.x-a.x).normalize()
    return [[-.071,.004],[-.071,.045],[-.062,.062],[-.041,.073],[.041,.073],[.062,.062],[.071,.045],[.071,.004]]
      .map(([w,h])=>up(p,h).addScaledVector(side,w))
  })
  for(let i=1;i<trim.length;i++){
    const a=crown[i-1],b=crown[i]
    for(let j=1;j<a.length;j++)B.quad(a[j-1],a[j],b[j],b[j-1],0xe2e0db,0)
    line(trim[i-1],trim[i],.253)
  }
  // 水が当たる円形の盤、周囲の長短の板目と灯具。
  // 3138.002秒の西の水盤は白縁の内側が照らされる。器具のピッチは不明。
  const arch=west.slice(4).concat(west[0])
  const inner=arch.map((p,i)=>{
    const a=arch[Math.max(i-1,0)],b=arch[Math.min(arch.length-1,i+1)]
    return up(p,.046).addScaledVector(V(a.z-b.z,0,b.x-a.x).normalize(),.094)
  })
  for(let i=1;i<inner.length;i++)B.beam(inner[i-1],inner[i],.014,.025,0xffb356,lit)
  for(const pit of [V(340.073,0,-166.048),V(310.94,0,-178.19)]){
    drum(pit,.031,.0086,1.099,0x78766e,6,48)
    hoop(pit,.04,1.111,.009,0xaaa49c,6,48)
    for(let i=0;i<4;i++){
      const a=i*tau/4+.39,c=V(pit.x+.65*Math.cos(a),0,pit.z+.65*Math.sin(a))
      drum(c,.037,.012,.091,0x514d48,6,12)
      drum(c,.049,.005,.062,0xffcb79,lit,12)
    }
    for(let i=0;i<48;i++){
      const a=i*tau/48,tip=r=>V(pit.x+Math.cos(a)*r,.041,pit.z+Math.sin(a)*r)
      rod(tip(1.122),tip(1.948),.0028,0x55423b,0,4)
    }
  }
  // 進入防止用の白い丸頭標識。撮影フレームに確認できる2枚。
  for(const [x,z,nx,nz]of [[340.634,-163.885,-.48,.88],[344.247,-174.459,-.79,.61]]){
    const at=basis(x,z,nx,nz)
    box(at,0,.061,0,.184,.054,.253,0x333336)
    box(at,0,.192,0,.305,.242,.031,white)
    rod(at(0,.313,-.016),at(0,.313,.016),.152,white,0,22)
    print('立入札',at,0,.267,.019,.211,.26)
    disk(at(0,0),.15)
  }
  const path=a=>a.map(([x,z])=>V(x,0,z))
  const body=0xe1dfdb,iron=0x49494e,dark=0x16151a
  const back=path([[315.28,-179.94],[316.875,-180.961],[318.1,-179.17],[323.81,-174.927],[326.335,-174.76],[326.29,-173.742]])
  const front=path([[323.416,-173.298],[320.583,-168.367],[320.228,-168.22],[312.66,-173.862],[312.538,-174.235],[316.038,-179.019]])
  const outline=[...back,...front]
  slab(outline,.009,.384,0x999285)
  slab(outline,.384,.42,0xe4e0d7)
  block(outline)
  // 灰白の舞台奥。中央の映像面 4.8 × 2.7m、消灯時。躯体との間にバックヤードがある。
  // 点群で壁の手前にある白い仕上げ面に取付。奥の壁芯からは0.42〜0.49m離れる。
  const axis=along(back[2],back[3]),face=axis(0,0,.52)
  const proscenium=basis(face.x,face.z,axis.n.x,axis.n.z)
  wall(back,.244,4.287,body)
  box(proscenium,0,2.364,.137,4.917,2.821,.197,iron)
  box(proscenium,0,2.364,.243,4.8,2.7,.034,dark)
  for(let i=1;i<8;i++)box(proscenium,-2.4+.6*i,2.365,.261,.006,2.69,.003,0x25252a)
  for(let i=1;i<5;i++)box(proscenium,0,1.014+i*.54,.261,4.796,.006,.003,0x26242a)
  for(const s of [-1,1]){
    box(proscenium,s*3.13,2.322,.042,.06,3.986,.107,0xcacac9,2)
    box(proscenium,s*3.312,.345,.106,.326,.072,.193,0x929798,2)
  }
  const roof=path([[316.827,-186.68],[317.17,-184.76],[318.45,-182.38],[320.34,-180.01],[322.28,-178.54],[325.09,-177.74],[328.31,-178.19],[329.36,-173.889],[326.312,-173.62],[323.7,-174.51],[317.64,-178.88],[315.07,-179.885],[313.74,-183.621]])
  wall(roof.slice(6),.26,4.279,body)
  plate(roof,4.294,0xd4d0c9);plate(roof,4.35,0xdedcda)
  wall(roof,4.293,4.35,0x9b9da0,6,true)
  // 舞台上の吊り材は壁面直上に沿わせる。照明柱の器具と混同しない。
  for(const x of [-2.98,-1.442,0,1.442,2.98]){
    rod(proscenium(x,4.32,-.18),proscenium(x,4.13,-.18),.012,iron)
    rod(proscenium(x,4.13,-.33),proscenium(x,4.13,.051),.014,iron)
  }
  rod(proscenium(-3.07,4.13,-.056),proscenium(3.07,4.13,-.056),.028,0xa3a29d,6)
  // 奥からの細い連絡床と水際の見切り。
  const bridge=path([[323.05,-173.453],[326.5,-173.441],[329.4,-173.76],[329.359,-172.454],[326.5,-172.134],[322.971,-172.208]])
  slab(bridge,.009,.42,0xd9d5cc);block(bridge)
  for(const q of [bridge.slice(0,3),bridge.slice(3)]){
    for(let i=1;i<q.length;i++){
      const a=q[i-1],b=q[i]
      for(const y of [.43,.864,1.283])rod(up(a,y),up(b,y),.018,0xbdb9ad,6)
      for(let j=0;j<=3;j++){
        const p=center(a,b,j/3)
        rod(up(p,.305),up(p,1.29),.014,0xa09e96,6)
      }
    }
  }
  // 2基。西の既設柱体は本体側を使う。East-052に写る二列三段、背面金具と配線。
  for(const [x,z,other] of [[311.9,-174.05,false],[320.85,-167.33,true]]){
    const target=proscenium(0,1.46,2.462)
    const at=basis(x,z,target.x-x,target.z-z)
    if(other){
      disk(at(0,0),.355)
      box(at,0,.062,0,.626,.051,.626,0xb8b7b2,6)
      for(const s of [-1,1])for(const d of [-1,1]){
        const q=(i,h)=>at(i?.191*s:-.191*s,h,d*.191)
        rod(q(1,.081),q(1,5.29),.027,white,6,8)
        for(let i=0;i<13;i++){
          const y=.088+.399*i
          const p=(j,h)=>s>0?q(j,h):at(d*.191,h,j?.191:-.191)
          rod(p(0,y),p(1,y),.016,body,6,5)
          rod(p(i%2,y),p((i+1)%2,y+.399),.017,white,6,5)
        }
      }
    }
    for(const y of [3.91,4.473,5.023]){
      rod(at(-.716,y,-.076),at(.716,y,-.076),.023,0xacb4b4,6,8)
      for(const p of [-.183,.183]){
        box(at,p,y,-.077,.069,.106,.126,iron,6)
        rod(at(p,y,-.074),at(p,y,.198),.016,iron)
      }
      for(const s of [-1,1]){
        const u=s*.521
        const pin=at(u,y,.155),lens=center(pin,target,.034)
        for(const d of [-.139,.139]){
          rod(at(u+d,y,-.077),at(u+d,y,.176),.014,0xa6a5a1)
          rod(at(u+d,y,.151),at(u+d*.75,y,.151),.032,0x717372)
        }
        rod(at(u,y,-.097),pin,.114,0xc7c9c6,6,12)
        rod(pin,lens,.131,0xb5b6b3,6,14,.139)
        const last=center(lens,target,.005)
        rod(lens,last,.137,iron,6,14)
        rod(last,center(last,target,.0012),.106,0x363b40,2,14)
        rod(at(u,y,-.18),at(u,y,-.069),.081,0x42454a,6,8)
        rod(at(u,y,-.18),at(.157*s,y-.091,-.212),.008,0x33333a,0,4)
      }
    }
    rod(at(-.154,.113,-.211),at(-.154,5.022,-.211),.012,0x383537,0,5)
  }
  // East-052の右袖の白い2台。府の貸出予定の外形を採用。器具型番は未確定。
  // 脚の広がりは点群の占有幅に寄せた。西袖の3台は既存の stageSetting が担当する。
  for(const [x,z,nx,nz] of [[321.33,-168.467,-.825,.566],[323.255,-171.565,-.39,.92]]){
    const at=basis(x,z,nx,nz),height=1.445
    disk(at(0,0),.491)
    for(let i=0;i<3;i++){
      const a=i*tau/3+.305,u=Math.cos(a),v=Math.sin(a)
      rod(at(0,.511,0),at(.469*u,.067,.469*v),.017,iron,2,7)
      rod(at(.469*u,.056,.469*v),at(.469*u,.089,.469*v),.028,dark,2,7)
      for(const d of [-.018,.018])rod(at(d*v,.173,-d*u),at(.316*u+d*v,.217,.316*v-d*u),.007,iron,2,5)
    }
    rod(at(0,.153,0),at(0,.982,0),.021,iron,2,9)
    rod(at(0,.936,0),at(0,height,0),.0175,dark,2,9)
    for(const h of [.16,.494,.948,1.403])drum(at(0,0),h,.049,.034,iron,2,9)
    rod(at(0,.965,0),at(.057,.965,0),.012,dark,2,7)
    const edges=[[-.205,.156],[.205,.156],[.215,.145],[.215,.039],[.152,-.14],[.135,-.156],[-.135,-.156],[-.152,-.14],[-.215,.039],[-.215,.145]]
    slab(edges.map(([u,v])=>at(u,0,v)),height,height+.586,0xebeae5)
    box(at,0,height+.294,.157,.396,.551,.008,0xd6d8d6,6)
    // 背面のハンドルと端子、脚に沿わせる黒いケーブル。
    box(at,0,height+.242,-.159,.128,.135,.012,0x292b2f)
    box(at,0,height+.479,-.159,.154,.049,.013,0x454443)
    rod(at(0,height+.242,-.163),at(.037,1.301,-.082),.005,dark,0,4)
    rod(at(.037,1.301,-.082),at(.026,.12,-.065),.005,dark,0,4)
  }
  // 4K 14.081、22.022、24.992秒の4連。斜視による短縮を考慮し緑の幅を長く取る。
  // 動画14.081秒の4枚の基準位置。西端がステージ袖の内側に入らないよう吊位置も変更。
  const bay=basis(333.153,-171.031,-.421,.910)
  const widths=[2.181,3.322,2.133,2.014],wide=widths.reduce((q,w)=>q+w)
  let offset=-wide*.5
  box(bay,0,4.202,0,wide+.127,.953,.082,0xefede7)
  for(let i=0;i<4;i++){
    const w=widths[i]
    print('案内'+i,bay,offset+w*.5,4.2,.045,w-.059,.847)
    offset+=w
  }
  for(const x of [-4.16,0,4.16]){
    rod(bay(x,4.674,0),bay(x,5.836,0),.014,0x9c9d9a,6,6)
    rod(bay(x,5.836,0),bay(x,6.147,-.29),.012,0xbabbb8)
  }
  const frame=(x,z,nx,nz,id,eng,w,h)=>{
    const at=basis(x,z,nx,nz)
    print(id,at,0,h,.021,w,.214)
    print(eng,at,0,h-.306,.021,w*.697,.186)
  }
  frame(343.008,-180.976,-.999,.047,'扉右','扉右英',1.485,4.436)
  frame(337.038,-184.517,.72,.696,'扉左','扉左英',1.049,4.462)
  const board=basis(337.018,-169.987,-.592,.806)
  box(board,0,.697,0,.782,1.324,.065,0xdadbd9,6)
  print('立看板',board,0,.693,.041,.736,1.244)
  box(board,.245,1.426,0,.268,.149,.019,0xf7e24a)
  print('十五分',board,.245,1.426,.012,.264,.144)
  for(const s of [-.389,.389]){
    rod(board(s,.009,.061),board(s,1.351,.008),.018,0xdadce0,6,6)
    rod(board(s,.009,-.573),board(s,1.351,-.021),.018,0xc1c4c2,6,6)
    rod(board(s,.057,.018),board(s,.057,-.562),.015,0xd4d3cf,6,6)
  }
  block([board(-.391,0,.061),board(.391,0,.061),board(.391,0,-.576),board(-.391,0,-.576)])

}


// ライドホール 1・2。図2の外形と図3の重なる室を同一の基準で取る。
export function rebornRooms(k,station,area){
  const {V,up,Y,room,XY,center,toward,along,basis,faceTo,curve,white,lit,wood,tau,
    B,G,line,fence,block,disk,floor,box,plate,wall,slab,rod,drum,hoop,print,rail,mobile}=k
  const sh=5.08,ink=0x25242b,grey=0xacabac,ice=0xa7e7fc
  // 116.016 / 138.005 秒。自立トラスと乳白板の四隅は別材。
  function placard(at,label){
    for(const x of [-.428,.428]){
      box(at,x,sh+.042,.04,.123,.044,.894,0xbbbec1,6)
      rod(at(x,sh,.04),at(x,sh+2.94,.04),.027,white)
      rod(at(x,sh,-.19),at(x,sh+2.94,-.19),.027,white)
      for(let i=0;i<11;i++){
        const y=sh+.267*i
        rod(at(x,y,i%2?.04:-.19),at(x,y+.267,i%2?-.19:.04),.012,white,0,5)
      }
      for(const y of [sh+.76,sh+1.529,sh+2.328])rod(at(x,y,.041),at(x,y,.101),.017,0x79b8c2,6)
    }
    for(const y of [sh+.251,sh+.462,sh+2.393,sh+2.937])rod(at(-.428,y,.039),at(.428,y,.039),.019,white)
    box(at,0,sh+1.824,.062,.844,2.059,.032,white)
    print(label,at,0,sh+1.824,.084,.84,2.057)
    line(at(-.43,0),at(.43,0),.269,sh)
  }
  function parallel(path,w){
    const sides=path.map((p,i)=>{
      const u=toward(path[Math.max(i-1,0)],path[Math.min(i+1,path.length-1)])
      const n=V(-u.z,0,u.x)
      return [p.clone().addScaledVector(n,w),p.clone().addScaledVector(n,-w)]
    })
    return [sides.map(q=>q[0]),sides.map(q=>q[1])]
  }
  function corridor(points,w,h,edge=true){
    const [a,b]=parallel(XY(points),w),loop=[...a,...b.slice().reverse()]
    floor(loop,h,.03)
    plate(loop,h,0xcfc8ba,4)
    if(edge){
      plate(loop,h+3.556,0xe2ccaa)
      for(const side of [a,b]){
        wall(side,h,h+3.556,0xd7a570,wood);fence(side,.228,h)
        for(let i=1;i<side.length;i++)B.beam(up(side[i-1],h+3.478),up(side[i],h+3.478),.036,.071,0xffedd5,lit)
      }
    }
  }
  function track(path,h){
    for(let i=1;i<path.length;i++){
      const a=up(path[i-1],h),b=up(path[i],h),l=Math.ceil(a.distanceTo(b)/2.11)
      B.beam(a,b,.052,.131,ink)
      for(let j=0;j<l;j++){
        const p=center(a,b,(j+.4)/l)
        const end=p.clone().add(V(.044,-.211,.046))
        rod(p,up(p,h-.073),.014,ink,0,4)
        rod(up(p,h-.073),end,.041,ink,0,7)
        rod(end,up(end,h-.22),.032,0xfff5db,lit)
      }
    }
  }
  function pod(at,id,w){
    const metallic=0xbbb9b0
    for(const s of [-1,1]){
      box(at,s*(w-.038),1.274,-.814,.077,2.508,1.727,0xe0dfdf)
      box(at,s*(w-.11),1.267,.029,.214,2.531,.132,metallic,6)
      line(at(s*w,0,-1.677),at(s*w,0,.037),.215)
    }
    box(at,0,1.274,-1.657,w*2,2.508,.121,white)
    line(at(-w,0,-1.608),at(w,0,-1.608),.223)
    box(at,0,2.389,.025,2*w,.307,.15,metallic,6)
    const plateX=at(w-.118,0,.046)
    const label=basis(plateX.x,plateX.z,at.n.x,at.n.z)
    box(label,0,2.678,0,.399,.283,.015,0xe2e0d8)
    print('番号'+id,label,0,2.681,.01,.371,.264)
    print('定員',at,-w+.11,1.125,.099,.196,.135)
    // 弧状の角と上部の梁。灰色カーテンは入れる幅を残して脇へ寄せる。
    for(let i=0;i<7;i++)for(const s of [-1,1]){
      const corner=j=>at(s*(w-.354+.14*Math.cos(j*Math.PI/14)),2.097+.14*Math.sin(j*Math.PI/14),.074)
      const a=corner(i),b=corner(i+1)
      B.quad(a,b,up(b,2.273),up(a,2.273),metallic,6)
    }
    for(const d of [-.182,-1.402]){
      box(at,0,2.29,d,w*2,.074,.114,white)
      box(at,0,2.249,d,1.144,.022,.065,0xf3f7fa,lit)
    }
    const fold=(j,h)=>at(w-.234-j*.0087+(h>1?.023:0),h,-.127+.038*Math.cos(j*1.13))
    for(let j=0;j<22;j++)B.quad(fold(j,.084),fold(j+1,.086),fold(j+1,2.251),fold(j,2.251),[0x969794,0xb5b6b3,0xc6c4bc,0xa0a29d][j%4])
    box(at,0,.039,-.804,w*2-.097,.042,1.646,0xb4b2b0)
    floor([at(-w,0),at(w,0),at(w,0,-1.61),at(-w,0,-1.61)],.061,.102)
    for(const [s,y,id]of [[-.378,1.308,'立つ1'],[.121,1.308,'立つ2']]){
      print(id,at,s,y,-1.587,.184,.184)
      print(id,at,s,.063,-.745,.392,.392,Math.PI/2)
      box(at,s,.637,-1.589,.013,1.153,.011,ink)
      box(at,s,.062,-1.26,.013,.004,.69,ink)
    }
    // 実物は入って右手に縦画面と測定器。カメラと液晶、スキャナー、脇の発光帯。
    const point=at(w-.081,0,-.794)
    const side=basis(point.x,point.z,-at.r.x,-at.r.z)
    box(side,0,1.443,.02,.529,.771,.07,ink)
    print('番号'+id,side,0,2.129,.009,.286,.209)
    const display=print('待機',side,0,1.443,.057,.516,.755)
    k.monitor(display,at(-.125,1.731,-.882))
    const check=at(-w+.081,0,-.864)
    const patch=basis(check.x,check.z,at.r.x,at.r.z)
    box(patch,0,1.571,0,.312,.217,.013,ink)
    for(let i=0;i<(mobile?0:24);i++){
      const row=Math.floor(i/6)
      const colours=[0x755747,0xcd997f,0x637796,0x516746,0x8980af,0x6dbdb2,0xdb7c20,0x4e559e,0xc25461,0x65436f,0x97bd48,0xe59c2a,0x263c99,0x4b9447,0xb72937,0xecd530,0xb24da2,0x2083a2,0xf2efef,0xcecece,0xa4a4a4,0x828282,0x626262,0x333333]
      if(!mobile)box(patch,((i%6)-2.5)*.049,1.571+(1.5-row)*.049,.009,.043,.043,.003,colours[i])
    }
    for(const x of [-.463,.463])box(side,x,1.421,.016,.173,1.076,.034,0xf2f9ff,lit)
    for(const h of [1.967,.978])rod(side(0,h,.013),side(0,h,.041),.038,ink,6,10)
    box(side,0,.763,.157,1.151,.141,.352,white)
    line(side(-.58,0,.18),side(.58,0,.18),.31)
    // 395.028秒。白い天板、タッチ端末、円形のリーダー、両手の接点。
    print('操作台',side,0,.835,.157,1.131,.33,Math.PI/2)
    box(side,-.013,.844,.103,.226,.018,.175,0x1e2748)
    box(side,-.013,.855,.103,.202,.007,.148,0xa1ddff,lit)
    for(const x of [-.227,.206]){
      for(const s of [-.056,.056])box(side,x+s,.854,.138,.014,.037,.117,white)
      for(const z of [.091,.175])rod(side(x-.053,.864,z),side(x+.053,.864,z),.011,grey,6,9)
    }
    box(side,.187,.872,.064,.028,.019,.059,0x1a232d,2)
    const band=side(.409,0,.107)
    drum(band,.836,.023,.105,0x172653,2,21)
    drum(band,.859,.005,.091,white,0,21)
    hoop(band,.865,.061,.0022,0xa1b6fa,lit,16)
    box(side,0,.839,.285,.211,.008,.009,grey,6)
    print('番号'+id,at,0,.025,.355,.361,.25,Math.PI/2)
  }
  if(area==='測定'){
    // 公式総括の1F図を柱心で合わせる。247.013秒の盤の左から41〜31、30〜22、21〜19。
    // 対岸の1〜18は全41台との差と図の弧長で割り戻した推定。絶対位置は室内座標系。
    const origin=room(371,412)
    const at=(a,r)=>room(371+5*r*Math.cos(a*tau/360),412+5*r*Math.sin(a*tau/360))
    for(const [start,count,r,angle,pitch,out]of [
      [31,11,14.92,-112,6.55,false],[22,9,10.96,-110,8.5,false],[19,3,8.555,-90,14,true],
      [10,9,14.395,-182,6.59,false],[4,6,10.49,-184,8.93,false],[1,3,8.085,-187,14.65,true]
    ]){
      let last
      for(let j=0;j<count;j++){
        const id=start+j,t=angle+j*pitch,p=at(t,r)
        const f=faceTo(p,out?at(t,r+2):origin)
        const w=Math.min(.834,(out?r-1.614:r)*Math.tan(pitch*tau/720)-.013)
        pod(f,id,w)
        // 両端の背面を繋ぎ、扇形の隙間を透かさない。
        const rear=out?0:-1.702
        const join=f(-w,0,rear),other=f(w,0,rear)
        const from=out?other:join
        if(last){
          B.sheet(last,from,.021,2.529,0xe0dfdf)
          line(last,from,.197)
        }
        last=out?join:other
        // 青い矢印と空調吹出し。252.019秒の22前から23以降へ。
        if(!out&&j%2===0){
          const point=f(0,0,.966)
          drum(point,.023,.004,.138,0x757675,6,12)
          for(let d=-.08;d<.09;d+=.04)box(f,d,.027,.966,.011,.003,.172,0x3f4343)
          const arrow=(x,z)=>f(x,.027,z)
          for(const [x,z]of [[.375,0],[.513,.103],[.513,-.103]])
            B.beam(arrow(x,.96+z),arrow(.696,.96),.003,.022,0x3c64ab,0)
        }
      }
    }
    const mark=faceTo(at(-115.6,11.79),at(-123.3,11.79))
    box(mark,0,1.274,0,1.24,2.509,.41,0xbcbdbb,6)
    for(const s of [-1,1])drum(mark(s*.618,0),.019,2.508,.205,0xb7baba,6,14)
    box(mark,0,1.344,.214,.768,1.474,.04,ink)
    print('室表示',mark,0,1.344,.238,.743,1.441)
    line(mark(-.627,0),mark(.627,0),.431)
    const label=faceTo(at(-101.9,7.621),at(-112,7.621))
    box(label,0,1.278,0,1.639,2.517,.097,0xdad8cf,6)
    print('測定行先',label,0,1.557,.051,1.196,.406)
    line(label(-.818,0),label(.818,0),.27)
    return
  }
  if(area==='南'){
    const lift=p=>p.y>4.95?deckRise(p.x,p.z):0
    k.elevation(lift)
    const hall=XY([[296,371],[308,352],[328,338],[358,327],[378,326],[404,332],[427,346],[442,366],[416,401],[411,432],[374,454],[346,447],[291,428],[288,412],[290,390]])
    floor(hall,.019);plate(hall,.019,0xd1ccc0,4)
    plate(hall,4.214,0xd4b490,wood)
    wall(hall.slice(3,8),.019,4.217,0xe1bd8e,wood)
    fence(hall.slice(3,8));wall([...hall.slice(12),hall[0]],.019,4.215,0xddba8a,wood)
    fence([...hall.slice(12),hall[0]])
    corridor([[319,336],[326,346],[337,361]],1.535,.018,false)
    for(const v of [357,386,405,424])track(XY(v===357?[[338,v],[404,v]]:[[309,v],[404,v]]),4.159)
    // 天井の2列の細い線灯と中央柱。ガラス面側には上部の木の横材。
    for(const [a,b] of [[371,412]]){
      if(b===372||b===378)continue
      const p=room(a,b),r=b===412?1.841:.319
      drum(p,.023,4.21,r,b===412?0x686568:0xbbb5af,6,22)
      disk(p,r)
    }
    for(const v of [398,415])B.beam(room(305,v,4.177),room(404,v,4.177),.031,.126,0xfff2cf,lit)
    // 上階は図3に合わせて三つのライドと暗室を分ける。
    const dark=XY([[315,367],[338,348],[362,340],[375,338],[382,368],[407,375],[432,384],[415,403],[410,432],[375,453],[344,444],[301,432],[299,406]])
    floor(dark,sh);plate(dark,sh,0x343038,4);plate(dark,9.12,0x27212d)
    const boundary=[...dark.slice(1,7)]
    wall(boundary,sh,9.121,0x252333);fence(boundary,.231,sh)
    const screen=curve(XY([[319,388],[346,371],[375,365],[397,379],[405,395]]),false,3)
    for(let i=1;i<screen.length;i++){
      const a=screen[i-1],b=screen[i]
      B.sheet(a,b,5.148,8.995,0x181620)
      const at=along(a,b),len=a.distanceTo(b)
      // 88.021秒の水色の帯と下端の折れ線。上映内容の連続再生はしない。
      box(at,0,6.972,.03,len+.017,1.643,.047,0x6596b4,lit)
      for(let m=0;m<6;m++){
        const x=len*(m/6-.425),h=.325+.266*Math.cos(1.412*(i*6+m))
        box(at,x,6.228+h/2,.073,len*.142,h+.115,.048,0x507398,lit)
        if(h>.24)box(at,x,6.21+h,.106,.041,.17,.02,0xffe1af,lit)
      }
      B.beam(up(a,5.098),up(b,5.098),.009,.032,0xb3e2ff,lit)
      line(a,b,.296,sh)
    }
    // 暗室の直後。協会100.000秒。左右に表示のある角柱と前に出た円形の読取部。
    for(const [u,v,theta] of [[389,409,-.79],[373,415,.21],[341,395,1.17]]){
      const p=room(u,v),at=basis(p.x,p.z,Math.sin(theta),Math.cos(theta))
      box(at,0,sh+1.446,0,1.642,2.89,.942,0x171620,2)
      block([at(-.82,0,-.472),at(.82,0,-.472),at(.82,0,.472),at(-.82,0,.472)],sh,.221)
      for(const s of [-1,1]){
        const a=basis(p.x,p.z,at.n.x*s,at.n.z*s)
        box(a,0,sh+1.407,.482,1.151,2.127,.037,0x11121d)
        print('未来像',a,0,sh+1.417,.505,1.105,2.103)
        rod(a(.684,sh+1.025,.473),a(.684,sh+1.025,.494),.081,0x344dc2,lit,14)
        rod(a(.684,sh+1.025,.495),a(.684,sh+1.025,.498),.068,0x201947,2,14)
        for(const x of [-.083,.083]){
          const f=a(x,sh,1.692)
          drum(f,sh+.002,.003,.06,0xd6c69f,0,9)
          drum(a(x,sh,1.797),sh+.002,.003,.045,0xd6c69f,0,9)
        }
        drum(a(0,sh,2.125),sh+.003,.003,.147,0xe6cca3,0,16)
      }
      drum(p,9.085,.033,.051,0xffe6cf,lit,10)
    }
    const arrow=faceTo(room(320,418),room(347,402))
    box(arrow,0,6.583,0,3.334,3.014,.117,0xac9586)
    print('進路',arrow,0,6.649,.068,.812,.534)
    line(arrow(-1.63,0),arrow(1.63,0),.23,sh)
    for(const p of station){
      const at=faceTo(p,room(373,408))
      for(const y of [.019,sh]){
        for(const s of [-1,1]){
          box(at,s*1.563,y+1.659,.374,.338,3.326,2.11,0x7b7877,6)
          line(at(s*1.559,0,-.546),at(s*1.559,0,1.425),.357,y)
          box(at,s*1.342,y+1.615,1.407,.036,3.1,.029,0xb1e2ff,lit)
        }
        box(at,0,y+3.268,1.366,3.363,.207,.191,grey,6)
        box(at,0,y+1.596,-.525,3.166,3.141,.081,0x232031)
        box(at,0,y+1.577,-.472,2.923,1.374,.042,0x172433)
        print('ライド',at,0,y+1.577,-.448,2.91,1.342)
        for(const s of [-1,1]){
          const b=at(s*1.386,0,.44)
          const side=basis(b.x,b.z,-s*at.r.x,-s*at.r.z)
          box(side,0,y+1.577,.01,1.631,1.379,.052,ink)
          print('ライド',side,0,y+1.577,.04,1.617,1.352,0,s<0?0:.5,s<0?.5:1)
        }
        box(at,0,y-.03,1.273,3.014,.067,3.577,0x4b4549)
        line(at(-1.6,0,-.504),at(1.6,0,-.504),.239,y)
        floor([at(-1.45,0,-.517),at(1.45,0,-.517),at(1.45,0,3.4),at(-1.45,0,3.4)],y)
      }
    }
    corridor([[320,376],[313,364],[295,358],[266,354],[244,349],[226,344]],1.56,sh+.008)
    // ミライのヘルスケア1。協会116.016秒、白い円形の壇と対面の外骨格。
    const west=XY([[204,312],[218,306],[235,310],[248,325],[253,344],[254,391],[241,433],[223,457],[196,466],[174,451],[158,424],[159,373],[174,336]])
    floor(west,sh);plate(west,sh,0xd3d0cc,4);plate(west,9.147,0x73696a)
    wall([...west.slice(5),west[0]],sh,9.147,0x998c82);fence([...west.slice(5),west[0]],.247,sh)
    for(const v of [331,353,375,397,419,441])track(XY([[v<340?185:170,v],[v>420?224:241,v]]),9.092)
    const egg=room(211,397),f=faceTo(egg,room(210,332))
    drum(egg,sh+.004,.012,3.23,0x282746)
    drum(egg,sh+.018,.591,1.698,white);disk(egg,1.69,sh)
    hoop(egg,sh+.612,1.347,.05,0xf6d8ed,lit)
    for(let j=0;j<12;j++){
      const p=i=>{
        const v=i/16,a=j*tau/12+v*.431,r=.91*Math.sin(v*Math.PI)**.63*(1.118-.401*v)
        return f(r*Math.cos(a),sh+.591+2.125*v,r*Math.sin(a))
      }
      for(let i=0;i<16;i++)rod(p(i),p(i+1),.015,0xffe1ed,0,4)
    }
    // 透けた布は曲率に合わせ、各段の節点を共有する。
    for(let j=0;j<20;j++)for(let i=0;i<7;i++){
      const silk=(u,v)=>{
        const t=u/20,q=v/7-.5,a=t*6.42+q*.842,r=.72*Math.sin(t*Math.PI)+.069
        return f(r*Math.sin(a)+q*.88,sh+.65+t*1.955+.23*q*Math.sin(9*t),r*Math.cos(a)+q*.38)
      }
      G.quad(silk(j,i),silk(j+1,i),silk(j+1,i+1),silk(j,i+1),0xffe5e5,0,.246)
    }
    for(let i=0;i<8;i++){
      const a=i*tau/8
      drum(f(.692*Math.cos(a),0,.692*Math.sin(a)),sh+.613,.006,.079,0xeccfff,lit,10)
    }
    placard(faceTo(room(196,379),room(208,353)),'繊維')
    const board=faceTo(room(191,405),room(224,367))
    box(board,0,6.638,0,4.032,3.104,.09,0xb12736)
    print('卵',board,0,6.641,.049,4.019,3.096)
    line(board(-2.02,0),board(2.02,0),.31,sh)
    const wing=faceTo(room(184,347),room(229,354))
    box(wing,0,6.759,0,5.387,3.314,.118,0xc8d1d9)
    line(wing(-2.71,0),wing(2.71,0),.29,sh)
    for(const x of [-2.657,2.657])box(wing,x,6.786,2.322,.046,3.412,.055,ice,lit)
    box(wing,0,8.18,2.322,5.356,.604,.064,ink)
    print('翼',wing,0,8.18,2.363,5.213,.54)
    for(let j=1;j<=8;j++){
      const p=i=>wing(2.2-i*.528,7.136+.191*Math.sin(Math.PI*i/8),.148)
      rod(p(j-1),p(j),.027,ink)
      rod(p(j),p(j).clone().add(V(.04,-.21,.053)),.011,0x656565)
    }
    for(const [x,z]of [[0,1.416],[-1.68,1.074],[1.661,1.112]]){
      drum(wing(x,0,z),sh,.039,.386,0x80878b,6,14)
      drum(wing(x,0,z),sh,.448,.052,grey,6,7)
      box(wing,x,5.573,z,.532,.098,.453,white)
      box(wing,x,5.821,z-.199,.528,.537,.062,white)
      disk(wing(x,0,z),.358,sh)
    }
    corridor([[222,329],[237,314],[246,298],[252,289]],1.21,sh+.005,false)
    // 2階のアトリウム北西を通り、3本の柱の外側へ回る。手すりの内側は通さない。
    const gallery=XY([[252,297],[249,294],[239,283],[231,255],[231,223],[243,198],[267,185],[289,185],[309,192],[329,202],[341,210],[355,201]])
    const [a,b]=parallel(gallery,1.056)
    floor([...a,...b.slice().reverse()],sh)
    for(const p of [room(246,234),room(314,217),room(290,311)])disk(p,2.01,sh)
  }else{
    // 北立面の細い開口と osaka.dat 外殻の窓割。側面2組を含め、上から3枚のガラス。
    // 各行は上の左右の端点X,Z、最下段から順に下端と上端。既存面は室内側の裏板として残す。
    const sashes=[
      [359.19,-243.07,359.59,-244.13,6.76,7.48,7.65,8.42,8.53,9.30],
      [361.65,-248.84,362.23,-249.81,6.81,7.53,7.70,8.47,8.58,9.35],
      [368.39,-256.20,369.13,-256.72,6.20,7.40,7.57,8.34,8.44,9.22],
      [382.38,-254.75,383.12,-253.84,5.40,7.33,7.50,8.27,8.38,9.15],
      [386.98,-245.55,387.26,-244.41,5.18,7.66,7.83,8.60,8.71,9.48],
      [387.21,-235.43,387.11,-234.54,4.64,7.54,7.71,8.48,8.59,9.36]
    ]
    for(const [x,z,u,v,...cuts] of sashes){
      const q=along(V(u,0,v),V(x,0,z)),r=.5*Math.hypot(u-x,v-z),l=cuts[0],h=cuts[5]
      box(q,0,(l+h)*.5,.028,2*r+.103,h-l+.114,.065,0x6b6967,6)
      for(const a of [-r,r])box(q,a,(l+h)*.5,.076,.058,h-l+.097,.084,0xacaeab,6)
      for(const y of cuts)box(q,0,y,.075,2*r+.012,.054,.086,0x969993,6)
      for(let j=0;j<6;j+=2){
        const lo=cuts[j],hi=cuts[j+1]
        box(q,0,(lo+hi)*.5,.064,2*r-.037,hi-lo,.026,0x2c4046)
        G.quad(q(-r,lo,.081),q(r,lo,.081),q(r,hi,.081),q(-r,hi,.081),0x8ba6b5,0,.31)
      }
      box(q,0,l-.045,.096,2*r+.146,.043,.161,0xc3c0b8,6)
    }
    const path=curve(XY([[295,153],[289,126],[290,103],[298,78],[314,51],[335,32],[356,30],[378,40],[398,64],[411,95],[416,128],[405,167],[390,191],[366,206],[357,204]]))
    const north=[...path,room(333,198),room(313,182),room(295,168)]
    for(const y of [.016,sh]){
      floor(north,y);plate(north,y,y>1?0xe1dcd0:0x8b7a6b,4)
      wall(path,y,y+4.108,y>1?0x696066:0x342d3a)
      plate(north,y+4.108,0x554e52)
      fence(path,.248,y)
      for(const v of [63,88,113,138,163])track(XY([[304,v],[391,v]]),y+4.021)
    }
    corridor([[305,191],[314,179],[324,166]],1.474,.021,false)
    corridor([[335,203],[350,203],[358,191]],1.056,sh+.013,false)
    const band=curve(XY([[296,161],[287,148],[285,110],[292,64],[315,36],[339,23],[370,27],[399,51],[424,93],[431,128],[425,161],[407,197],[380,214],[368,218],[360,215]]),false,4)
    const [a,b]=parallel(band,1.319)
    const run=[0]
    for(let i=1;i<band.length;i++)run[i]=run[i-1]+band[i].distanceTo(band[i-1])
    const y=i=>sh-(sh-.018)*run[i]/run.at(-1)
    for(let i=1;i<band.length;i++){
      const f=band[i-1],g=band[i],v=g.clone().sub(f),h=y(i-1),t=y(i)
      const pts=[a[i-1],a[i],b[i],b[i-1]]
      const bands=[[0,0xffd196],[.095,0xffdfb9],[.251,0xe4cfba],[.523,0xc4bdbe],[.903,0x95a8c3],[1,0x839cba]]
      let pair
      for(const [s,c]of bands){
        const l=B.pt(up(center(pts[0],pts[3],s),h),c,4)
        const r=B.pt(up(center(pts[1],pts[2],s),t),c,4)
        if(pair)B.face(pair[0],pair[1],r,l)
        pair=[l,r]
      }
      B.quad(up(pts[0],h-.145),up(pts[1],t-.145),up(pts[2],t-.145),up(pts[3],h-.145),0x8f725d)
      floor(pts,(x,z)=>h+(t-h)*((x-f.x)*v.x+(z-f.z)*v.z)/v.lengthSq(),.15)
      // 1389.789〜1420.019秒。外は連続ガラス、内は白い壁と暖色の足元灯。
      const ca=up(a[i-1],h+2.561),cb=up(a[i],t+2.561),cc=up(b[i],t+2.561),cd=up(b[i-1],h+2.561)
      B.quad(ca,cb,cc,cd,0xe2e4e6)
      const inner=a,outer=b
      for(const q of [inner,outer]){
        const p=q[i-1],r=q[i]
        const at=(j,y,d=0)=>up(q[j],y).lerp(up((q===inner?outer:inner)[j],y),d/2.638)
        B.quad(up(p,h-.146),up(r,t-.146),up(r,t+.05),up(p,h+.05),0xcecbc3)
        if(q===inner||i>52||i<5){
          B.quad(up(p,h+.05),up(r,t+.05),up(r,t+2.567),up(p,h+2.567),0xe4e7e6)
          rod(at(i-1,h+.426,.024),at(i,t+.426,.024),.018,0xffe6c9,lit,5)
          const baseL=at(i-1,h+.046,.012),baseR=at(i,t+.046,.012)
          const top=at(i-1,h+.419,.012),end=at(i,t+.419,.012)
          B.face(B.pt(baseL,0xffc17f,lit),B.pt(baseR,0xffc17f,lit),B.pt(end,0xf9e3cf,lit),B.pt(top,0xf9e3cf,lit))
        }else{
          G.quad(up(p,h+.05),up(r,t+.05),up(r,t+2.568),up(p,h+2.568),0x87c7df,0,.164)
          rod(up(p,h),up(p,h+2.564),.019,0x6b7374,6,5)
        }
        for(const dy of [.665,.867])rod(at(i-1,h+dy,.091),at(i,t+dy,.091),.029,0xd1a46f,0,7)
        for(const dy of [.665,.867]){
          rod(at(i-1,h+dy-.023,.087),at(i-1,h+dy-.023,.003),.01,0xbcbab5,2,5)
        }
        rod(at(i-1,h+.037,.084),at(i-1,h+.868,.084),.014,0xc1c5c4,6,6)
        line(p,r,.231,h)
      }
    }
    corridor([[361,218],[355,208],[350,196],[345,188]],1.185,.021,false)
    // ヘルスケア2の青い床帯と展示フレーム。協会 138.005 秒。
    const station=faceTo(room(375,105),room(321,114))
    drum(station(0,0,1.369),sh+.005,.014,3.529,0x2861aa)
    box(station,0,6.719,0,6.91,3.28,.082,white)
    print('菌',station,0,6.719,.044,6.88,3.252)
    line(station(-3.46,0),station(3.46,0),.315,sh)
    drum(station(0,0,1.093),sh+.023,.009,2.335,white,0,36)
    for(const [j,x] of [-2.126,-.817,.422,2.382].entries()){
      const c=[0x38b37c,0x228fac,0xe996b6,0xe75e92][j]
      box(station,x,5.946,1.012,1.108,1.66,.671,c)
      box(station,x,6.709,1.009,.919,.249,.67,c)
      for(const side of [-1,1])rod(station(x+.432*side,6.7,.674),station(x+.432*side,6.7,1.341),.126,c,0,10)
      rod(station(x,6.823,.982),station(x,6.997,1.078),.037,ink,2)
      rod(station(x,6.997,1.058),station(x,6.997,1.171),.049,ink,2)
      box(station,x,5.94,1.361,.869,1.393,.04,ink)
      print(['緑画面','青画面','青画面','桃画面'][j],station,x,5.94,1.389,.85,1.37)
      line(station(x-.56,0,1.051),station(x+.56,0,1.051),.568,sh)
    }
    const sign=faceTo(station(-1.927,0,3.586),station(-1.927,0,4.586))
    drum(sign(0,0),sh,.027,.148,grey,6,17);rod(sign(0,sh),sign(0,6.572),.019,grey)
    box(sign,0,6.499,.06,.794,.503,.019,white)
    print('腸内',sign,0,6.499,.072,.779,.492)
    disk(sign(0,0),.154,sh)
    placard(faceTo(station(3.482,0,2.664),room(330,120)),'森永')
    for(let i=0;i<8;i++)rod(station(2.43,sh+.128+.186*i,.405),station(3.402,sh+.128+.186*i,.405),.101,0xec92b4,2,9)
    rail([station(-3.453,0,1),station(-3.453,0,3.041),station(-1.17,0,3.041),station(1.16,0,3.041),station(3.458,0,3.041)],0x991924,sh)
    // 1階ミライの都市、湾曲画面と床の円弧。上映は終盤の静止した配色のみ。
    const screen=faceTo(room(350,111),room(350,183))
    const q=i=>screen(Math.sin((i-20)*.049)*8.041,0,8.041*(1-Math.cos((i-20)*.049)))
    for(let j=0;j<40;j++){
      const a=q(j),b=q(j+1),at=along(a,b)
      B.sheet(a,b,.021,4.062,0x1a1c2b)
      line(a,b,.259)
      // 1437.003 秒の投影壁。採色して別に描いた市街の輪郭を円弧に展開する。
      if(j>=8&&j<32)print('都市',at,0,2.029,.008,a.distanceTo(b)+.001,3.959,0,(j-8)/24,(j-7)/24)
    }
    const arc=Array.from({length:31},(_,i)=>q(i+5))
    plate([...arc,screen(6.64,0,7.613),screen(-6.64,0,7.613)],.023,0x292933)
    const fire=along(q(33),q(36))
    box(fire,0,.922,.042,.752,1.807,.098,0x797878,6)
    rod(fire(0,1.436,.079),fire(0,1.436,.14),.077,0xa71e2d,lit,12)
    rod(fire(0,1.436,.141),fire(0,1.436,.146),.064,0x4f1c1e,0,12)
    const target=screen(0,0,7.4)
    box(screen,0,3.862,7.426,.492,.171,.431,ink)
    rod(up(target,3.896),up(target,4.1),.042,grey,6)
    rod(screen(0,3.852,7.221),screen(0,3.852,7.148),.074,0xb9e5ff,lit,9)
    for(let i=0;i<9;i++){
      const a=(i-4)*.203
      const p=screen(7.151*Math.sin(a),0,8.71-7.151*Math.cos(a))
      drum(p,.024,1.11,.078,0xa2a5a5,6,9)
      drum(p,1.11,.083,.104,0x304555,0,9);disk(p,.092)
    }
  }
}
