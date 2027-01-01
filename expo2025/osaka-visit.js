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
  // 3138.002秒の西の水盤は白縁の内側が照らされる。器具のピッチは不明。
  const arch=west.slice(4).concat(west[0])
  const inner=arch.map((p,i)=>{
    const a=arch[Math.max(i-1,0)],b=arch[Math.min(arch.length-1,i+1)]
    return up(p,.046).addScaledVector(V(a.z-b.z,0,b.x-a.x).normalize(),.094)
  })
  for(let i=1;i<inner.length;i++)B.beam(inner[i-1],inner[i],.014,.025,0xffb356,lit)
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
// 予約展示の共通部品。座標は設計者図(1画素.105m)で、協会全周の床を逆投影して読んだ。
const sh=5.08,ink=0x25242b,grey=0xacabac,ice=0xa7e7fc
export function fittings(k){
  const {V,up,Y,center,toward,along,basis,curve,white,lit,wood,tau,XY,
    B,G,line,fence,block,disk,floor,box,plate,wall,rod,drum,hoop,print,put,mobile}=k
  const P=(x,y,h=0)=>V(252.96241+.100638*x-.03077936*y,h,-317.666265+.03040564*x+.1009695*y)
  // 北棟の殻は実物より小さい。中央はそのまま、外寄りだけスロープの内壁へ最大約1割詰める。
  const real=[176,157,137,136,152,186,182,139,137,129,139,170],kept=[162,140,126,132,145,172,180,141,125,114,126,149]
  function N(x,y,h=0){
    const u=x-1310,v=y-385,d=Math.hypot(u,v),t=(Math.atan2(u,-v)/tau*12+12)%12,i=Math.floor(t),f=t-i
    const r=a=>a[i%12]*(1-f)+a[(i+1)%12]*f
    const s=1-(1-r(kept)/r(real))*Math.max(0,Math.min(1,2*d/r(real)-1))
    return P(1310+u*s,385+v*s,h)
  }
  // 図の上を0度とする時計回りの方位。
  const look=(p,deg)=>{
    const s=Math.sin(deg*tau/360),c=-Math.cos(deg*tau/360)
    return basis(p.x,p.z,.100638*s-.03077936*c,.03040564*s+.1009695*c)
  }
  // 116.016 / 138.005 秒。自立トラスと乳白板の四隅は別材。
  function truss(at,h,y0){
    const n=Math.round(h/.267)
    for(const x of [-.428,.428]){
      box(at,x,y0+.042,.04,.123,.044,.894,0xbbbec1,6)
      rod(at(x,y0,.04),at(x,y0+h,.04),.027,white)
      rod(at(x,y0,-.19),at(x,y0+h,-.19),.027,white)
      for(let i=0;i<n;i++){
        const y=y0+.267*i
        rod(at(x,y,i%2?.04:-.19),at(x,y+.267,i%2?-.19:.04),.012,white,0,5)
      }
      for(const y of [y0+.76,y0+1.529,y0+2.328])rod(at(x,y,.041),at(x,y,.101),.017,0x79b8c2,6)
    }
    for(const y of [y0+.251,y0+.462,y0+2.393,y0+h-.003])rod(at(-.428,y,.039),at(.428,y,.039),.019,white)
    box(at,0,y0+1.824,.062,.844,2.059,.032,white)
    line(at(-.43,0),at(.43,0),.269,y0)
  }
  function placard(at,label){
    truss(at,2.94,sh)
    print(label,at,0,sh+1.824,.084,.84,2.057)
  }
  // 展示ごとの標識塔。球継ぎ手の三角柱に、上段の題名と下段の説明幕、脇に斜め切りの白い円柱。
  // 節の高さは協会168.001秒、幕の上下は同秒と188.021秒の足元距離から読んだ。
  function tower(at,face,title,y0=sh,side=1){
    const post=[[-.43,0,[.1,.49,1.18,1.89,2.6,3.27]],[.43,0,[.1,.83,1.53,2.23,2.93,3.27]],[0,-.62,[.1,.62,1.34,2.05,2.76,3.27]]]
    const q=(i,j)=>at(post[i][0],y0+post[i][2][j],post[i][1])
    for(let i=0;i<3;i++){
      const [x,z,h]=post[i],l=(i+1)%3
      box(at,x,y0+.02,z,.17,.036,.17,0xe9ebec);rod(at(x,y0+.03,z),q(i,5),.024,white,0,7)
      for(let j=0;j<6;j++)ball(q(i,j),.043,white,0,mobile?5:7)
      for(let j=0;j<5;j++){rod(q(i,j),q(l,j),.015,white,0,5);rod(q(l,j),q(i,j+1),.015,white,0,5)}
      rod(q(i,5),q(l,5),.015,white,0,5);disk(at(x,0,z),.03,y0)
    }
    box(at,0,y0+1.715,.036,.85,1.78,.014,white);put(face,at,0,y0+1.715,.046,.84,1.77)
    box(at,0,y0+2.95,.05,.87,.38,.018,white);put(title,at,0,y0+2.95,.062,.86,.37)
    for(const i of [-1,1])for(const y of [.87,1.72,2.56])rod(at(i*.41,y0+y,.02),at(i*.41,y0+y,.062),.019,0x5fa7a0,0,7)
    line(at(-.43,0),at(.43,0),.25,y0)
    if(!side)return
    const p=at(.78*side,y0,.32)
    drum(p,y0,1.04,.078,0xe4e6e6,0,14)
    rod(at(.78*side,y0+1.03,.32),at(.78*side,y0+1.09,.35),.078,0xcfd4d5,0,14)
    disk(p,.05,y0)
  }
  function island(path,h,c){plate(curve(path,true,4),h,c)}
  function ball(p,r,c,kind=0,n=mobile?8:14){
    const m=Math.max(4,Math.round(n*.58))
    const q=(i,j)=>V(p.x+r*Math.sin(j*Math.PI/m)*Math.cos(i*tau/n),p.y+r*Math.cos(j*Math.PI/m),p.z+r*Math.sin(j*Math.PI/m)*Math.sin(i*tau/n))
    const id=Array.from({length:m+1},(_,j)=>Array.from({length:j%m?n:1},(_,i)=>B.pt(q(i,j),c,kind)))
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const l=(i+1)%n,a=id[j][j?i:0],b=id[j][j?l:0],f=id[j+1][j<m-1?i:0],e=id[j+1][j<m-1?l:0]
      if(j)B.index.push(a,b,e)
      if(j<m-1)B.index.push(a,e,f)
    }
  }
  // 見る側の左から右へ並べた点に沿う厚い展示壁。背面・上面・両端を閉じる。
  function partition(path,lo,hi,c,thick=.16,kind=0,y0=sh){
    const n=path.map((p,i)=>{
      const d=toward(path[Math.max(0,i-1)],path[Math.min(path.length-1,i+1)])
      return p.clone().add(V(d.z,0,-d.x).multiplyScalar(thick))
    })
    wall(path,lo,hi,c,kind);wall(n,lo,hi,c,kind)
    for(let i=1;i<path.length;i++)B.quad(up(path[i-1],hi),up(path[i],hi),up(n[i],hi),up(n[i-1],hi),c,kind)
    for(const i of [0,path.length-1])B.quad(up(path[i],lo),up(n[i],lo),up(n[i],hi),up(path[i],hi),c,kind)
    fence(path,.245,y0)
  }
  // 弧の上で点に最も近い位置(0〜1)と、二点間を等分した部分弧。
  function near(path,p){
    let l=0,b=[1e9,0]
    for(let i=1;i<path.length;i++){
      const q=path[i-1],d=path[i].clone().sub(q),n=d.length()
      const t=Math.max(0,Math.min(1,p.clone().sub(q).dot(d)/n/n)),e=q.clone().addScaledVector(d,t).distanceTo(p)
      if(e<b[0])b=[e,l+t*n]
      l+=n
    }
    return b[1]/l
  }
  const arc=(path,p,q,n)=>{
    const s=near(path,p),t=near(path,q)
    return Array.from({length:n+1},(_,i)=>on(path,s+(t-s)*i/n)(0,0,0))
  }
  // 弧の途中(0〜1)に、見る側を正面とする取付面を置く。
  function on(path,s){
    let l=0
    for(let i=1;i<path.length;i++)l+=path[i].distanceTo(path[i-1])
    l*=s
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],d=b.distanceTo(a)
      if(l<=d||i===path.length-1){
        const p=center(a,b,l/d)
        return basis(p.x,p.z,a.z-b.z,b.x-a.x)
      }
      l-=d
    }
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
  return {P,N,look,truss,placard,tower,island,ball,partition,near,arc,on,parallel,corridor,track}
}
export function rebornRooms(k,station,area){
  const {V,up,room,XY,center,along,basis,faceTo,curve,white,lit,wood,tau,
    B,G,line,fence,block,disk,floor,box,plate,wall,rod,drum,hoop,print,mobile}=k
  const {parallel,corridor,track}=fittings(k)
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
    // 協会100.000秒。中央の円柱は南面だけ画面を確認。左右の縦長筐体4台は中央を向く。
    const {P,look,on,partition}=fittings(k)
    const word=(c,t,x,y,size,colour,weight=600)=>{
      c.font=weight+' '+size+'px "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=colour;c.fillText(t,x,y)
    }
    // 表示の人物は来場者ごとの生成像なので写さず、並びと色だけを記号で残す。
    const figure=(c,x,y,h,colour)=>{
      c.fillStyle=c.strokeStyle=colour;c.lineWidth=h*.1;c.lineCap='round'
      c.beginPath();c.arc(x,y-h*.41,h*.085,0,tau);c.fill()
      c.fillRect(x-h*.09,y-h*.3,h*.18,h*.36)
      c.beginPath()
      for(const s of [-1,1]){c.moveTo(x+s*h*.05,y);c.lineTo(x+s*h*.07,y+h*.45);c.moveTo(x+s*h*.12,y-h*.25);c.lineTo(x+s*h*.2,y+h*.06)}
      c.stroke()
    }
    const night=(c,w,h,n)=>{
      c.fillStyle='#16151d';c.fillRect(0,0,w,h);c.fillStyle='#c9cbe0'
      for(let i=0;i<n;i++)c.fillRect((i*73.7)%w,(i*i*31.3+i*17)%h,1.3,1.3)
    }
    const page=k.art({
      円柱:[480,760,(c,w,h)=>{
        night(c,w,h,40)
        word(c,'あなたには、どんなミライが待っているでしょう？',w/2,28,19,'#fff')
        word(c,"Let's find out what kind of future awaits you.",w/2,54,14,'#dfe2ef',500)
        for(let j=0;j<8;j++)for(let i=0;i<10;i++){
          const x=w*(i+.5)/10,y=128+j*81
          c.fillStyle='rgba(222,232,255,.32)';c.beginPath();c.ellipse(x,y+31,19,4,0,0,tau);c.fill()
          figure(c,x,y,58,'hsl('+(i*67+j*41)%360+' 72% 71%)')
        }
      }],
      題:[230,450,(c,w,h)=>{
        night(c,w,h,46)
        word(c,'ミライのじぶん',w/2,68,27,'#fff',700);word(c,'Meet Your Future Self',w/2,99,14,'#dfe2ef')
        /* 読めない行。文字に見せかけないため描かない（未確認） */
      }],
      像:[230,450,(c,w,h)=>{
        night(c,w,h,46);figure(c,w/2,238,270,'#dce9f3')
        c.strokeStyle='#58e28b';c.lineWidth=5;c.beginPath();c.ellipse(w/2,252,79,24,0,0,tau);c.stroke()
      }],
      右矢:[230,150,c=>{
        c.fillStyle='#b08f7b';c.fillRect(0,0,230,150);word(c,'Route',74,34,26,'#2d2932',500)
        c.strokeStyle='#2d2932';c.lineWidth=3;c.beginPath();c.moveTo(24,88);c.lineTo(206,88);c.moveTo(160,46);c.lineTo(206,88);c.lineTo(160,130);c.stroke()
      }],
      左矢:[230,150,c=>{
        c.fillStyle='#b08f7b';c.fillRect(0,0,230,150);word(c,'Route',156,34,26,'#2d2932',500)
        c.strokeStyle='#2d2932';c.lineWidth=3;c.beginPath();c.moveTo(206,88);c.lineTo(24,88);c.moveTo(70,46);c.lineTo(24,88);c.lineTo(70,130);c.stroke()
      }]
    })
    const middle=P(1348,946),south=look(middle,180)
    drum(middle,sh,4.03,1.12,0x15141b,2,mobile?28:44);disk(middle,1.12,sh)
    const face=Array.from({length:15},(_,i)=>{const a=(i-7)*.0873;return south(1.13*Math.sin(a),0,1.13*Math.cos(a))})
    k.mural(page.円柱,face,sh+.97,sh+3.07)
    for(const y of [.94,3.09])for(let i=1;i<15;i++)B.beam(up(face[i-1],sh+y),up(face[i],sh+y),.03,.02,0x35343d,2)
    for(const [x,y,deg,id]of [[1314,948,90,'題'],[1381,944,270,'像'],[1277,951,112,'題'],[1417,947,250,'題']]){
      const at=look(P(x,y),deg)
      box(at,0,sh+1.25,0,1.55,2.5,.52,0x17161d,2)
      k.put(page[id],at,0,sh+1.35,.267,1.05,2.05)
      rod(at(.65,sh+1.03,.26),at(.65,sh+1.03,.275),.055,0x6a56d8,lit,14)
      block([at(-.78,0,-.26),at(.78,0,-.26),at(.78,0,.26),at(-.78,0,.26)],sh,.21)
      for(const s of [-.083,.083])drum(at(s,sh,1.15),sh+.002,.003,.058,0xd6c69f,0,9)
    }
    // 直径約16mの円形壁。北側の開口が出口で、左右の壁に Route の矢印が向き合う。
    const round=(from,to)=>Array.from({length:mobile?9:15},(_,i,a)=>{
      const t=(from+(to-from)*i/(mobile?8:14))*tau/360
      return P(1348+76*Math.sin(t),946-76*Math.cos(t))
    })
    const left=round(209,329),right=round(17,86)
    for(const arc of [left,right])partition(arc,sh,sh+3.9,0x9c7f6d,.14)
    for(const [arc,s,id]of [[left,.965,'右矢'],[right,.22,'左矢']]){
      const at=on(arc,s);k.put(page[id],at,0,sh+1.62,.05,1.15,.75)
    }
    for(let i=0;i<14;i++){
      const a=i*tau/14+.2,p=P(1348+(i%2?54:36)*Math.sin(a),946-(i%2?54:36)*Math.cos(a))
      drum(p,9.096,.02,.055,0xffe6cf,lit,8)
    }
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
    // 104.004秒。二つの戸口から先はヘルスケア1の前室で、展示壁を回り込む。
    corridor([[320,376],[313,364],[295,358],[266,354]],1.56,sh+.008)
    corridor([[239,308],[246,298],[252,289]],1.21,sh+.005,false)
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
  }
}
// 図版の文字。書体は端末の和文ゴシック。小さく読めない説明文は行の長さだけを線で残す。
export const letter=(c,t,x,y,size,colour='#2b2c33',weight=600,align='center',max)=>{
  c.font=weight+' '+size+'px "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=colour;c.fillText(t,x,y,max)
}
export const lines=(c,x,y,w,n,gap=7,colour='#a3a5a8')=>{
  c.fillStyle=colour
  /* 読めない行。文字に見せかけないため描かない（未確認） */
}
export const flat=(c,w,h,colour)=>{c.fillStyle=colour;c.fillRect(0,0,w,h)}
export const round=(c,x,y,w,h,r,colour)=>{
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
  if(colour){c.fillStyle=colour;c.fill()}
}
// 標識塔の題名板と説明幕。題名と出展者は総括9・10頁と会場表示、所要時間は読めたものだけ。
// ミライのヘルスケア1・2の案内板。文は来場者の写真（2025年4月）で読めた。長い紹介文は書き写さず空ける。
const careItems=(c,x,y,pitch,items,size)=>items.forEach(([t,e,o,m],i)=>{const Y=y+i*pitch
  letter(c,m+'分',x-8,Y+(pitch>12?6.7:5.4),size*.8,'#2f7fb8',600,'center',9);letter(c,t,x,Y-1.6,size,'#3a3c42',600,'left',62);letter(c,e,x,Y+2.1,size*.6,'#4a4c52',500,'left',62);letter(c,'['+o+']',x-1,Y+5.4,size*.6,'#4a4c52',500,'left',62)})
const careRoute=(c,x,step,y,now,k=1)=>[['ミライのライド','Ride in the Future'],['ミライのじぶん','Meet Your Future Self'],['ミライの|ヘルスケア1','Healthcare|in the Future 1'],['ミライの|ヘルスケア2','Healthcare|in the Future 2'],['ミライの都市','Cities in the Future'],['リボーンパレード','Reborn Parade']].forEach(([t,e],i)=>{
  const X=x+i*step,on=i===now,ink=on?'#fff':'#3a3c42',tall=i>1&&i<5,T=t.split('|'),N=e.split('|'),top=tall?y-13*k:y-2*k;let q=top;for(const s of T){letter(c,s,X,q,2.9*k,ink,600,'center',22*k);q+=3.4*k}for(const s of N){letter(c,s,X,q,1.9*k,ink,500,'center',22*k);q+=2.3*k}
  if(tall){letter(c,'体験時間目安',X,y-.5*k,2*k,ink,500,'center',20*k);letter(c,'10',X-2.4*k,y+6*k,8*k,ink,600,'center');letter(c,'分',X+4.6*k,y+7*k,3.6*k,ink,600,'center');letter(c,'展示を2つ体験',X,y+12.6*k,2*k,ink,500,'center',20*k)}
  if(on)letter(c,'現在地',X,y-23.4*k,2.6*k,'#2f7fb8',600,'center')})
export const signs=(name,rows,org,minutes)=>({
  [name+'題']:[170,74,(c,w,h)=>{
    flat(c,w,h,'#f7f8f8');rows.forEach((t,i)=>letter(c,t,w/2,h*(i+.5)/rows.length,rows.length>1?19:22,'#3f87c5',700,'center',w-8))
  }],
  [name+'幕']:[90,190,(c,w,h)=>{
    flat(c,w,h,'#f4f4f1');letter(c,org,w/2,26,10.5,'#33363c',700,'center',w-12)
    c.fillStyle='#4a4c50';c.fillRect(9,47,w-18,.8);lines(c,10,58,w-20,8,8);lines(c,10,124,w-20,6,6.4)
    if(minutes){letter(c,'体験時間目安',10,177,6.5,'#33363c',500,'left');letter(c,minutes+'分',w-9,175,14,'#33363c',600,'right')}
  }]
})
// 2階西。床の足元は116.016・208.008・204.004秒の三方向を逆投影し、公式館内図の壁に合わせた。
export function healthOne(k){
  const {V,up,center,along,curve,white,lit,wood,tau,B,G,line,block,disk,floor,box,plate,wall,rod,drum,hoop,print,put,mural,rail,mobile}=k
  k.elevation(p=>p.y>4.95?deckRise(p.x,p.z):0)
  const {P,look,truss,placard,tower,island,ball,partition,on,corridor,track}=fittings(k)
  const L=a=>a.map(q=>P(...q)),stone=0x8f8881,dim=0x39373a
  const a=k.art({
    ...signs('食',['パーソナル','フードスタンド'],'大阪ヘルスケアパビリオン'),
    ...signs('除菌',['地球とカラダに','親切な除菌'],'日本MA-T工業会'),
    ...signs('細胞',['細胞ケア研究所'],'江崎グリコ株式会社'),
    ...signs('拡張',['カラダ拡張スーツ'],'株式会社椿本チエイン'),
    食画面:[100,268,(c,w,h)=>{
      flat(c,w,h,'#dcebf7');c.fillStyle='#7d8a96';c.fillRect(0,0,w,58)
      for(let i=0;i<7;i++){c.fillStyle=['#e4d8c4','#b7c9b2','#d5b28d','#efeae0'][i%4];c.beginPath();c.ellipse(12+i*14,22+(i*37)%26,9,6,0,0,tau);c.fill()}
      c.fillStyle='#4f9ad6';c.fillRect(0,58,w,15);round(c,8,84,w-16,74,5,'#fff')
      c.fillStyle='#58b77b';c.fillRect(17,104,40,17);lines(c,63,103,24,4,7);lines(c,17,132,w-34,3,7);lines(c,18,182,w-36,5,9,'#9cb7cc')
    }],
    案内像:[210,120,(c,w,h)=>{flat(c,w,h,'#eef0f8');round(c,14,14,w-28,h-28,6,'#cbd9f0');round(c,60,32,90,56,8,'#8fcfb1');lines(c,70,46,70,5,8,'#eef7f1')}],
    翼図:[420,186,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#eceff4');g.addColorStop(.5,'#dfe8f2');g.addColorStop(1,'#8db4de');c.fillStyle=g;c.fillRect(0,0,w,h)
      letter(c,'Design of Wing',w-20,20,15,'#4681b4',700,'right')
      c.strokeStyle='rgba(76,106,146,.55)';c.lineWidth=.9
      for(const y of [48,58,140]){c.beginPath();c.moveTo(26,y);c.lineTo(w-34,y);c.stroke()}
      for(let i=0;i<9;i++){c.beginPath();c.moveTo(48+i*39,45);c.lineTo(48+i*39,62);c.stroke()}
      c.beginPath();c.moveTo(34,112);c.bezierCurveTo(130,60,260,66,w-46,84);c.bezierCurveTo(290,118,150,120,34,112);c.stroke()
    }],
    種類図:[230,186,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#eceff4');g.addColorStop(1,'#a3c0df');c.fillStyle=g;c.fillRect(0,0,w,h)
      letter(c,'Types of Wing',14,20,15,'#4681b4',700,'left')
      c.strokeStyle='rgba(133,146,166,.8)';c.lineWidth=3
      for(let i=0;i<4;i++){c.beginPath();c.moveTo(70,96+i*10);c.bezierCurveTo(105,52+i*20,164,42+i*22,212,62+i*19);c.stroke()}
    }],
    服画面:[150,92,(c,w,h)=>{
      flat(c,w,h,'#24205c');c.fillStyle='#bfe5f7';c.beginPath();c.moveTo(w/2,16);c.lineTo(w/2+13,23);c.lineTo(w/2+10,43);c.lineTo(w/2,50);c.lineTo(w/2-10,43);c.lineTo(w/2-13,23);c.fill()
      c.fillStyle='#4a43a8';c.fillRect(0,62,w,30);lines(c,26,68,110,3,7,'#dfe0f5')
    }],
    眺望:[190,110,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6fb4e6');g.addColorStop(.42,'#cfe9f6');g.addColorStop(.46,'#75c95a');g.addColorStop(1,'#4fae4b');c.fillStyle=g;c.fillRect(0,0,w,h)
      c.fillStyle='#cfeff5';c.beginPath();c.ellipse(w*.56,h*.68,44,14,0,0,tau);c.fill();c.fillStyle='#8adf63';c.fillRect(72,12,12,46)
    }],
    紅白:[380,186,(c,w,h)=>{
      // 布の紅葉柄は作品なので写さず、朱と生成りの境だけを残す。
      flat(c,w,h,'#eee6e2');c.fillStyle='#c3212c';c.beginPath();c.moveTo(0,0);c.lineTo(w*.46,0);c.bezierCurveTo(w*.6,h*.45,w*.7,h*.8,w,h);c.lineTo(0,h);c.fill()
      c.fillStyle='rgba(224,102,54,.55)';c.beginPath();c.moveTo(w*.3,0);c.lineTo(w*.46,0);c.bezierCurveTo(w*.6,h*.45,w*.7,h*.8,w,h);c.lineTo(w*.72,h);c.bezierCurveTo(w*.52,h*.8,w*.42,h*.4,w*.3,0);c.fill()
      c.fillStyle='#5b5558';for(const x of [.25,.5,.75])c.fillRect(w*x-1,0,2,h)
    }],
    卵図:[320,186,(c,w,h)=>{
      const g=c.createRadialGradient(w*.5,h*.5,20,w*.5,h*.5,w*.62);g.addColorStop(0,'#f5f1ec');g.addColorStop(1,'#dcd6e8');c.fillStyle=g;c.fillRect(0,0,w,h)
      letter(c,'Egg for Us',62,98,17,'#8a8790',500);c.fillStyle='#ed9b8d';c.beginPath();c.ellipse(w*.52,h*.51,35,46,0,0,tau);c.fill()
      ;[...'いのちのタマゴ'].forEach((t,i)=>letter(c,t,w*.79,44+i*15,13,'#77747e',500))
    }],
    除菌壁:[470,124,(c,w,h)=>{
      flat(c,w,h,'#e9eaec')
      for(const [x,y,l]of [[16,24,86],[18,44,34],[18,66,34],[300,24,58],[330,48,46],[392,26,66],[366,72,40]])round(c,x,y,l,8,4,'#4a7cc9')
      for(const [x,y]of [[62,46],[62,70],[300,42],[392,44],[366,88],[438,70]])lines(c,x,y,46,4,5)
    }],
    瓶:[90,160,(c,w,h)=>{
      flat(c,w,h,'#eaf3f8');c.fillStyle='#3f8fcb'
      for(let i=0;i<46;i++){c.beginPath();c.arc((i*41)%w,(i*67)%h,3+(i*13)%6,0,tau);c.fill()}
      c.fillStyle='#a5d4ee';for(let i=0;i<30;i++){c.beginPath();c.arc((i*59+20)%w,(i*83+11)%h,2+(i*7)%5,0,tau);c.fill()}
    }],
    除菌卓:[150,60,(c,w,h)=>{flat(c,w,h,'#57a0ce');c.fillStyle='#e58b3d';c.fillRect(8,8,38,44);lines(c,58,14,80,5,8,'#e9f4fa')}],
    問診:[74,190,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6386c0');g.addColorStop(1,'#345ea8');c.fillStyle=g;c.fillRect(0,0,w,h);lines(c,14,42,w-28,2,7,'#cddcf3');c.strokeStyle='#dbe7f8';c.beginPath();c.arc(w/2,158,9,0,tau);c.stroke()}],
    研究:[74,190,(c,w,h)=>{flat(c,w,h,'#f0f1ee');lines(c,10,14,w-20,3,6);for(let i=0;i<8;i++){c.fillStyle=i%3?'#6f9c58':'#3f5c55';c.fillRect(11+i%4*14,76+Math.floor(i/4)*14,11,11)}lines(c,10,118,w-20,4,6)}],
    若葉:[74,190,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bfe3df');g.addColorStop(.4,'#f3f4ef');c.fillStyle=g;c.fillRect(0,0,w,h);lines(c,12,48,w-24,3,8);lines(c,12,98,w-24,7,7)}],
    円窓:[96,96,(c,w,h)=>{flat(c,w,h,'#f3f3f1');round(c,12,28,72,42,3,'#aebfe4');lines(c,22,40,52,3,7,'#eef2fb')}],
    案内板:[330,147,(c,w,h)=>{
      flat(c,w,h,'#f6f6f4');letter(c,'ミライのヘルスケア1',13,20,12.6,'#2f6d9c',700,'left',116);letter(c,'Healthcare in the Future 1',13,34,7.4,'#2c2d33',500,'left',112);lines(c,13,47,117,12,7.6);c.fillStyle='#8a8d92';c.fillRect(140,12,.7,122)
      for(let i=0;i<5;i++){c.strokeStyle='#55575c';c.lineWidth=.6;c.beginPath();c.arc(151,16+i*14.6,4,0,tau);c.stroke();letter(c,String(i+1),151,16.4+i*14.6,5.2,'#55575c')}
      careItems(c,159,15.6,14.6,[['パーソナルフードスタンド','Personal Food Stand','大阪ヘルスケアパビリオン',2],['地球とカラダに親切な除菌','Sanitization Mindful of the Earth and Body','一般社団法人日本MA-T工業会',10],['細胞ケア研究所','Cellular-care Lab.','江崎グリコ株式会社',7],['カラダ拡張スーツ','Body Enhancement Suit','株式会社椿本チエイン',8],['ひとと地球にやさしい繊維','Earth-friendly Fibers','株式会社ファーマフーズ',5]],4.8)
      c.strokeStyle='#45474d';c.lineWidth=1;c.beginPath();c.ellipse(265,42,37,25,0,0,tau);c.moveTo(301,36);c.bezierCurveTo(310,24,318,20,328,17);c.moveTo(251,66);c.lineTo(251,79);c.moveTo(289,61);c.lineTo(289,79);c.stroke();c.fillStyle='#d2343b';c.fillRect(260,53,32,6);letter(c,'現在地 Current Location',276,56.2,3.1,'#fff',600,'center',30)
      ;[[234,46],[242,28],[262,22],[266,43],[286,31]].forEach(([x,y],i)=>letter(c,String(i+1),x,y,3.6,'#66686e',500))
      for(let i=0;i<6;i++){const m=i>1&&i<5;c.beginPath();c.strokeStyle='#777';c.ellipse(158+i*30,113,m?12:13,m?21:13,0,0,tau);if(i===2){c.fillStyle='#2f8bd4';c.fill()}c.stroke()}
      careRoute(c,158,30,113,2)
    }],
    出展:[72,118,(c,w,h)=>{flat(c,w,h,'#f6f6f4');letter(c,'出展企業',w/2,14,8,'#33363c',700);['江崎グリコ','椿本チエイン','ファーマフーズ','日本MA-T工業会'].forEach((t,i)=>letter(c,t,w/2,38+i*19,7.4,'#4c535c'))}],
    右へ:[108,288,(c,w,h)=>gradient(c,w,h,1)],左へ:[128,288,(c,w,h)=>gradient(c,w,h,-1)],
    立札:[44,72,(c,w,h)=>{flat(c,w,h,'#f4f4f2');lines(c,7,8,w-14,2,5);c.strokeStyle='#8b8e94';c.lineWidth=.8;c.beginPath();c.ellipse(w/2,36,8,12,.3,0,tau);c.stroke();lines(c,7,56,w-14,2,5)}]
  })
  // 上下と斜めの濃淡を重ねる。矢印は床から約1.4m。左向きの壁は左端が無地の壁へ溶ける。
  function gradient(c,w,h,s){
    const shade=(x,y,u,v,...t)=>{const g=c.createLinearGradient(x,y,u,v);t.forEach(([p,q])=>g.addColorStop(p,q));c.fillStyle=g;c.fillRect(0,0,w,h)}
    if(s>0){
      shade(0,0,0,h,[0,'#2d2542'],[.18,'#4a4a62'],[.38,'#7d9793'],[.52,'#4f8fae'],[.66,'#1c80c4'],[1,'#0f74b6'])
      shade(w,0,w*.3,h*.42,[0,'rgba(20,10,40,.95)'],[.5,'rgba(20,10,40,.6)'],[1,'rgba(20,10,40,0)']);shade(w*.78,0,w,0,[0,'rgba(92,92,90,0)'],[1,'rgba(92,92,90,.7)'])
    }else{
      shade(0,0,0,h,[0,'#1f4d25'],[.2,'#2c4a30'],[.36,'#5b5e59'],[.52,'#5f676b'],[.68,'#3f7698'],[1,'#1f70a8'])
      shade(w*.5,0,w,0,[0,'rgba(92,90,87,0)'],[1,'rgba(92,90,87,.35)']);shade(0,0,w*.2,0,[0,'rgba(119,113,107,1)'],[1,'rgba(119,113,107,0)'])
    }
    const y=169,x=s>0?88:20,a=s>0?10:68;letter(c,'ミライのヘルスケア1',a,y-5,4.4,'#fff',600,'left',44);lines(c,a,y,24,2,5,'#e8eef4')
    c.strokeStyle='#fff';c.lineWidth=1.6;c.beginPath();c.moveTo(x-s*(s>0?32:42),y);c.lineTo(x,y);c.moveTo(x-s*18,y-18);c.lineTo(x,y);c.lineTo(x-s*18,y+18);c.stroke()
  }
  // 床・天井・外周。外周は外殻より内側に取り、展示の外の壁は暗い。
  const shell=L([[1091,731],[1074,713],[1040,709],[1012,714],[995,725],[970,769],[947,797],[935,830],[928,860],[925,890],[925,921],[928,955],[939,991],[959,1031],[996,1055],[1040,1060],[1079,1040],[1110,1011],[1130,980],[1141,948],[1151,919],[1153,890],[1152,871]])
  const room1=[...shell,...L([[1149,821],[1139,784],[1121,768]])]
  floor(room1,sh);plate(room1,sh,0xd6d3cd);plate(room1,9.147,0x868485)
  wall(shell,sh,9.147,dim);k.fence(shell,.247,sh)
  for(const [p,q]of [[[930,850],[1106,700]],[[934,905],[1132,745]],[[944,960],[1100,834]],[[968,1012],[1150,866]],[[1030,1050],[1146,950]]])track(L([p,q]),9.092)
  // くさび形の展示壁。東面はヘルスケア1の案内、西面は椿本チエイン。
  const wedge=L([[1121,770],[1138,785],[1147.6,820.5],[1122,821.5],[1118,828],[1113,870],[1105,903],[1101,912],[1096,918.5],[1091,920.5],[1087,917],[1086,908],[1088,890],[1096,840],[1103,787]])
  wall([...wedge.slice(11),wedge[0]],sh,sh+3.45,0xbfc2c5);wall(wedge.slice(0,12),sh,sh+3.45,stone);wall(wedge,sh+3.45,9.147,dim,0,true);block(wedge,sh,.21)
  // 1 食の壁。黒枠の縦長画面8台は曲面壁の前にあり、色帯が台の間を結ぶ。
  const pantry=curve(L([[1139.8,873],[1135,899],[1128,925],[1123,950],[1113,967],[1101,978],[1092,988],[1083,998],[1072,1008],[1059,1018],[1044,1027],[1030,1030],[1016,1033],[1003,1034],[993,1046],[990,1054]]).reverse(),false,2).reverse()
  pantry.unshift(P(1152,871))
  for(const [x,y]of [[1047,804],[1036.5,895],[1025,984]]){const p=P(x,y);drum(p,sh,4.05,.31,0x9ba6ae,6,mobile?14:22);disk(p,.31,sh)}
  wall(pantry,sh,9.147,0xaaa6a1);k.fence(pantry,.245,sh)
  for(const [y,c]of [[2.63,0xd6803c],[2.59,0x4b9a55],[2.55,0xc63a37]])for(let i=8;i<pantry.length-7;i++)B.beam(up(pantry[i],sh+y),up(pantry[i+1],sh+y),.032,.03,c,0)
  for(const [x,y]of [[1095,983.5],[1087,993],[1078,1002.5],[1065,1012.5],[1052,1021.5],[1037.5,1027],[1023,1030.5],[1009,1032]]){
    const p=P(x,y),q=P(1042,965),at=look(p,Math.atan2(1042-x,y-965)*360/tau)
    box(at,0,sh+1.47,.09,1.05,2.94,.1,0x1b1b1f,2);put(a.食画面,at,0,sh+1.47,.146,.94,2.78);line(at(-.5,0,.1),at(.5,0,.1),.24,sh)
  }
  const tv=look(P(1118,954),286);box(tv,0,sh+1.62,.05,1.9,1.12,.07,ink,2);put(a.案内像,tv,0,sh+1.62,.09,1.82,1.04)
  const strip=look(P(1108,970),304);for(const [y,c]of [[1.95,0xd9853f],[1.6,0x49a054],[1.25,0xc93a36]])box(strip,0,sh+y,.06,.95,.35,.02,c)
  tower(look(P(989,997),52),a.食幕,a.食題,sh,-1)
  rail(L([[1066,966],[1076,977],[1087,948]]),0x263a75,sh)
  // 2 日本MA-T工業会。白い曲面壁、中央だけ前に出た黒い窓、傾いた台と瓶形の立体。
  island(L([[973,918],[994,930],[1014,942],[1022,957],[1023,972],[1016,984],[1006,993],[994,1000],[985,1001],[989,987],[992,972],[988,957],[980,946],[966,935],[955,926]]),sh+.006,0x2a2c86)
  const lab=curve(L([[965,1018],[955,994],[948,972],[942,948],[940,930]]),false,3)
  partition(lab,sh,sh+3.36,0xe7e8e9,.5);mural(a.除菌壁,lab,sh+.75,sh+3.1)
  const niche=look(P(953.5,965),88)
  box(niche,0,sh+1.68,-.2,2.05,3.36,.55,0xe7e8e9);box(niche,0,sh+1.52,.085,1.5,1.62,.02,0x2b3038)
  line(niche(-1,0,.05),niche(1,0,.05),.25,sh)
  // 瓶形の回転体。高さごとの半径だけを写し、水玉の柄は配色に留める。
  const bottle=(at,y,s,lift=0)=>{
    const n=mobile?10:18,rs=[[0,.16],[.12,.2],[.5,.215],[.85,.2],[1.1,.15],[1.3,.09],[1.42,.05]]
    for(let j=1;j<rs.length;j++)for(let i=0;i<n;i++){
      const q=(i,[h,r])=>at(r*s*Math.sin(i*tau/n),y+h*s,lift+r*s*Math.cos(i*tau/n))
      if(s>.9)k.put([a.瓶[0]+a.瓶[2]*i/n,a.瓶[1]+a.瓶[3]*(1-rs[j][0]/1.42),a.瓶[2]/n,a.瓶[3]*(rs[j][0]-rs[j-1][0])/1.42],(x,h,d)=>{
        const u=x+.5,v=h,lo=q(i,rs[j-1]).lerp(q(i+1,rs[j-1]),u),hi=q(i,rs[j]).lerp(q(i+1,rs[j]),u);return lo.lerp(hi,v)
      },0,.5,0,1,1)
      else B.quad(q(i,rs[j-1]),q(i+1,rs[j-1]),q(i+1,rs[j]),q(i,rs[j]),0x8dc3e6)
    }
  }
  bottle(niche,sh+.86,.78,.12)
  const vase=look(P(973,958.5),84);drum(vase(0,0),sh,.05,.42,white,0,20);bottle(vase,sh+.05,1.13);disk(vase(0,0),.24,sh)
  const desk=look(P(980.5,983),72)
  box(desk,0,sh+.42,-.1,1.24,.84,.46,0xe9e9e9);k.block([desk(-.63,0,-.34),desk(.63,0,-.34),desk(.63,0,.2),desk(-.63,0,.2)],sh,.21)
  B.quad(desk(-.62,sh+.84,.2),desk(.62,sh+.84,.2),desk(.62,sh+1.2,-.26),desk(-.62,sh+1.2,-.26),0xe9e9e9)
  put(a.除菌卓,desk,0,sh+1.03,-.022,1.14,.52,.91)
  for(let i=0;i<9;i++){const p=desk(-.52+i*.13,0,-.29);drum(p,sh+1.2,.13,.033,[0xe9e4d8,0xa36a3b,0x8a8f93][i%3],0,8);drum(p,sh+1.33,.04,.014,0x3a3a3c,0,6)}
  const cabinet=look(P(957,936.5),110);box(cabinet,0,sh+.76,0,1.12,1.52,.5,0xe4e4e3);line(cabinet(-.55,0),cabinet(.55,0),.36,sh)
  rail(L([[1006,989],[997.5,970],[995,956],[989,943]]),0x2b2c30,sh)
  // 3 江崎グリコ。凹んだ白い壁、角の丸い発光縁の棚、円形の窓、脚の太い白い卓。
  island(L([[971,917],[986,903],[993,884],[992,862],[986,843],[989,834],[1000,826],[1014,824],[1022,827],[1021,845],[1020,864],[1014,890],[1002,908],[987,915]]),sh+.006,0x1d7f43)
  const care=curve(L([[948,884],[939,868],[937,845],[944,825],[956,812]]),false,4)
  partition(care,sh,sh+3.41,0xeceae6,.34)
  // 円形の窓の壁だけは入口側を向き、棚の壁より前に出る。204.004秒。
  const front=L([[951,923],[971,894.5]]);partition(front,sh,sh+3.41,0xeceae6,.3);partition(L([[971,894.5],[948,883]]),sh,sh+3.41,0xeceae6,.1)
  const at=(s,x,y,z)=>on(care,s)(x,y,z)
  // 発光する縁は棚の幅(弧の後半)だけ。上下の帯と角を連続させる。
  const glow=[];for(let i=0;i<=20;i++)glow.push(.19+.773*i/20)
  for(const y of [.58,2.95])for(let i=1;i<glow.length;i++)B.beam(at(glow[i-1],0,sh+y,.05),at(glow[i],0,sh+y,.05),.042,.03,0xf1f8ff,lit)
  for(const s of [.183,.97])box(on(care,s),0,sh+1.765,.05,.042,2.41,.03,0xf1f8ff,lit)
  for(const [s,id]of [[.604,'問診'],[.746,'研究'],[.88,'若葉']])put(a[id],on(care,s),0,sh+1.76,.05,.78,2.02)
  const arch=on(care,.604);for(let i=0;i<12;i++){const q=i=>arch(.47*Math.cos(i*Math.PI/12),sh+2.58+.3*Math.sin(i*Math.PI/12),.07);B.beam(q(i),q(i+1),.05,.05,white,0)}
  for(const s of [-.47,.47])box(arch,s,sh+1.62,.07,.05,1.92,.05,white)
  for(let i=0;i<8;i++)B.sheet(at(.196+.039*i,0,0,.012),at(.235+.039*i,0,0,.012),sh+.66,sh+2.88,0xe9ecee,lit)
  for(let j=0;j<6;j++){
    for(let i=0;i<5;i++){
      const q=on(care,.216+.051*i);box(q,0,sh+.86+j*.34,.12,.36,.025,.2,white)
      for(let m=0;m<(mobile?1:2);m++)box(q,-.09+m*.18,sh+.93+j*.34,.13,.085,.1,.07,[0xe3b65b,0xcc6a4d,0x8bb067,0xe9e6de,0x7ea9c6][(i+j*2+m)%5])
    }
  }
  const rack=on(care,.492);for(const y of [1.05,1.62,2.18])rod(rack(-.3,sh+y,.14),rack(.3,sh+y,.14),.013,white,0,5)
  for(let i=0;i<(mobile?5:10);i++)box(rack,-.25+.5*i/(mobile?4:9),sh+1.36+(i%2)*.55,.14,.04,.3,.03,[0x26323a,0x3f73a8,0xd9c24a,0xf0efe9][i%4])
  const window1=on(front,.47);ring(window1,0,sh+1.7,.05,1.12,.075,white);put(a.円窓,window1,0,sh+1.7,.03,1.5,1.5)
  function ring(at,x,y,z,r,t,c,kind=0,n=mobile?18:32){for(let i=0;i<n;i++){const q=i=>at(x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n),z);rod(q(i),q(i+1),t,c,kind,5)}}
  const leg=P(973.8,832),far=P(967.5,866)
  for(const p of [leg,far]){drum(p,sh,.76,.5,0xc9ccd0,6);hoop(p,sh+.66,.505,.02,0xf2f8ff,lit);disk(p,.5,sh)}
  const top=curve(L([[968,826.5],[974,825],[980,828],[980.5,836],[976.5,850],[973,868],[968,872.5],[961.5,870],[961.5,860],[965.5,845],[966,833]]),true,2)
  k.slab(top,sh+.76,sh+.84,0xf0efec);k.fence([leg,P(970,849),far],.62,sh)
  box(look(P(973,838),80),0,sh+.95,0,.62,.2,.3,0xeeeeec)
  const pot=P(959,819.5);drum(pot,sh,.62,.024,0xd9dbda,6,8);box(look(pot,70),0,sh+.66,0,.34,.05,.34,white);drum(pot,sh+.69,.1,.06,0xe6dfd2,0,10);disk(pot,.12,sh)
  for(let i=0;i<9;i++){const t=i*2.4;ball(pot.clone().add(V(.09*Math.cos(t),sh+.86+(i%3)*.05,.09*Math.sin(t))),.05,0x4f8a45,0,6)}
  tower(look(P(986,911),122),a.細胞幕,a.細胞題,sh,0)
  // 4 椿本チエイン。発光する門2基、青い背景壁、体験台と白い椅子、床の案内矢印。
  island(L([[1052,863],[1047,867],[1046,878],[1050,893],[1056,909],[1058,927],[1068,938],[1085,940],[1100,932],[1109,916],[1112,898],[1105,905],[1097,919],[1088,918],[1086,900],[1075,881],[1062,869]]),sh+.006,0x1f74bd)
  const wing=L([[1096.4,840],[1102.6,787.5]]).reverse(),kinds=L([[1095.4,846],[1088.2,889]])
  const board=k.along(wing[0],wing[1]),types=k.along(kinds[0],kinds[1])
  const wl=wing[0].distanceTo(wing[1]),tl=kinds[0].distanceTo(kinds[1])
  put(a.翼図,board,-.35,sh+1.5,.02,wl-.8,2.35);put(a.種類図,types,.2,sh+1.5,.02,tl-.4,2.35)
  const monitor=k.along(P(1097.2,834),P(1095.2,847));box(monitor,0,sh+1.25,.03,1.45,2.5,.05,0xdfe6ee);box(monitor,0,sh+1.98,.07,1.16,.76,.05,ink,2);put(a.服画面,monitor,0,sh+1.98,.1,1.08,.68)
  letterFrame(monitor,0,sh+1.98,.1,1.27,.88)
  function letterFrame(at,x,y,z,w,h){for(const s of [-1,1]){box(at,x+s*w/2,y,z,.022,h,.022,ice,lit);box(at,x,y+s*h/2,z,w,.022,.022,ice,lit)}}
  for(let j=1;j<=8;j++){
    const p=i=>board(-wl*.4+i*wl*.082,sh+1.66+.16*Math.sin(Math.PI*i/8),.16)
    rod(p(j-1),p(j),.024,ink);rod(p(j),p(j).add(V(0,-.24-.03*(j%3),0)),.008,0x656565)
  }
  box(board,wl*.27,sh+1.68,.12,.1,.34,.1,ink)
  const gate=(p,q,title)=>{
    const g=k.along(p,q),l=p.distanceTo(q)/2
    for(const s of [-1,1]){
      box(g,s*l,sh+1.42,0,.13,2.84,.34,0xc9d0d6);line(g(s*l,0,-.1),g(s*l,0,.1),.27,sh)
      for(const z of [-.18,.18])for(const d of [-.045,.045])box(g,s*l+d,sh+1.42,z,.016,2.86,.014,ice,lit)
    }
    box(g,0,sh+2.86,0,2*l+.13,.14,.34,0xc9d0d6)
    for(const z of [-.18,.18])for(const y of [2.81,2.91])box(g,0,sh+y,z,2*l+.14,.016,.014,ice,lit)
    if(title){box(g,0,sh+2.55,.02,2*l-.2,.38,.05,0x232833);print('翼',g,0,sh+2.55,.05,Math.min(2*l-.3,2.5),.36)}
    return [g,l]
  }
  gate(P(1075.4,798.2),P(1056.4,822.6),true)
  const [g2]=gate(P(1068,853.6),P(1052.5,864),false)
  box(g2,0,sh+2.27,.06,1.32,.8,.06,ink,2);put(a.眺望,g2,0,sh+2.27,.095,1.25,.72);for(const s of [-.5,.5])rod(g2(s,sh+2.66,.04),g2(s,sh+2.8,.04),.02,grey)
  box(g2,0,sh+1.28,.02,2,.06,.06,0xd7dde0)
  const stool=(x,y,deg)=>{
    const p=P(x,y),s=look(p,deg);drum(p,sh,.03,.29,0xb9bcbe,6,18);rod(up(p,sh+.03),up(p,sh+.58),.033,0xc4c7c9,6,9)
    drum(p,sh+.58,.05,.215,0xf1f0ec,0,16,.235)
    B.quad(s(-.2,sh+.62,-.17),s(.2,sh+.62,-.17),s(.17,sh+.96,-.26),s(-.17,sh+.96,-.26),0xf1f0ec);disk(p,.2,sh)
  }
  stool(1088.7,806.5,250);stool(1071.4,820.6,255);stool(1065.4,873,240);stool(1078,891,250)
  const vest=(s,x,y,z)=>{
    box(s,x,y,z,.34,.4,.08,0x202226);box(s,x,y-.24,z,.24,.12,.08,0x202226)
    for(const j of [-1,1])rod(s(x+j*.11,y+.19,z),s(x+j*.07,y+.32,z-.05),.028,0x202226,0,6)
  }
  for(const [x,y,deg]of [[1093.5,819.5,262],[1085,833.5,258],[1083.5,861,262]]){
    const s=look(P(x,y),deg);box(s,0,sh+.5,0,.76,1,.56,0xe3ebf1);vest(s,.12,sh+.72,.33);box(s,-.12,sh+1.2,.02,.5,.33,.03,0xd9dcde);box(s,-.12,sh+1.04,-.04,.18,.09,.16,0xd9dcde)
    block([s(-.38,0,-.28),s(.38,0,-.28),s(.38,0,.28),s(-.38,0,.28)],sh,.2)
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const s=look(P(1060.5+i*3.6+j*1.5,829+j*5.2-i*1.4),j%2?152:332),y=sh+.009
    if(j%2===i%2){B.face(B.pt(s(-.045,y,-.14),0x1f6fb2),B.pt(s(.045,y,-.14),0x1f6fb2),B.pt(s(.045,y,.04),0x1f6fb2),B.pt(s(-.045,y,.04),0x1f6fb2));B.index.push(B.pt(s(-.1,y,.04),0x1f6fb2),B.pt(s(.1,y,.04),0x1f6fb2),B.pt(s(0,y,.15),0x1f6fb2))}
    else drum(s(0,0),sh+.006,.003,.062,0xf2f4f5,0,12)
  }
  tower(look(P(1081.5,906),248),a.拡張幕,a.拡張題,sh,0)
  // 5 ファーマフーズ。直径約3.7mの白い円卓、下から光を受けて舞う薄布、朱と生成りの布壁。
  island(L([[974,798],[977,815],[985,821.5],[997,815.5],[1010,805],[1030,802],[1043,803.5],[1053,799.5],[1059,787],[1061,775],[1055,773],[1048,785],[1036,791.5],[1018,797.5],[995,799.5],[980,797]]),sh+.007,0x242660)
  const cloth=curve(L([[971.5,788.7],[980,772],[990,757],[1002,746]]),false,4),shellWall=curve(L([[1002,746],[1016,739],[1032,735.5],[1049,735]]),false,3),last=L([[1049,735],[1060.5,736.5],[1075,729.5],[1088,719]])
  partition(cloth,sh,sh+3.3,0xb52a30,.09);mural(a.紅白,cloth,sh+.03,sh+3.28)
  partition(shellWall,sh,sh+3.3,0xe6dfe0,.09);mural(a.卵図,shellWall,sh+.03,sh+3.28)
  partition(last.slice(0,2),sh,sh+3.3,0xb52a30,.09);partition(last.slice(1),sh,sh+3.41,stone,.12)
  for(const [p,q]of [[[948,806],[956,812]],[[961.5,783.5],[971.5,788.7]]])partition(L(p[0]<950?[q,p].reverse():[p,q]),sh,sh+3.41,0x9ba1a4,.1)
  const exit=look(P(947,798),110);box(exit,0,sh+2.72,.1,.44,.22,.06,0x54c98d,lit)
  const egg=P(1009.5,778),f=look(egg,130)
  drum(egg,sh,.6,1.85,0xf1f0f1,0,mobile?30:52);disk(egg,1.68,sh);hoop(egg,sh+.6,1.8,.03,0xf5f3f3,0);hoop(egg,sh+.605,1.24,.014,0xc9c6cc,0);hoop(egg,sh+.605,.9,.014,0xc9c6cc,0)
  for(let i=0;i<6;i++){const t=i*tau/6;drum(f(.5*Math.cos(t),0,.5*Math.sin(t)),sh+.603,.006,.075,0xd8c6ff,lit,12)}
  // 薄布は一枚の弧。揺れる形は毎回変わるので、撮影時の立ち上がりを静止形で示す。
  for(let j=0;j<(mobile?14:22);j++)for(let i=0;i<6;i++){
    const m=mobile?14:22,silk=(u,v)=>{
      const t=u/m,q=v/6-.5,b=t*Math.PI
      return f(-.62*Math.cos(b)+q*.24*Math.sin(5*t),sh+.64+1.5*Math.sin(b)**.8+q*.3*Math.cos(4*t),.1*Math.sin(9*t)+q*(.62+.3*Math.sin(b)))
    }
    G.quad(silk(j,i),silk(j+1,i),silk(j+1,i+1),silk(j,i+1),0xffe9ec,0,.27)
  }
  const rock=P(1062.5,757);drum(rock,sh,.5,.4,0x9c7430,0,8,.36);drum(rock,sh+.5,.05,.36,0xc79f4e,0,8,.27);disk(rock,.36,sh)
  for(let i=0;i<8;i++){
    const r=i=>.35*Math.sin(Math.PI*Math.min(1,.12+.88*i/8))**.66,h=i=>sh+.52+.78*i/8
    rod(up(rock,h(i)),up(rock,h(i+1)),Math.max(.01,r(i)),0xf6f4ee,0,mobile?12:20,Math.max(.01,r(i+1)))
  }
  placard(look(P(1042.5,790.5),168),'繊維')
  const post=P(1035.8,793.6);drum(post,sh,1.04,.078,0xe4e6e6,0,14);disk(post,.05,sh)
  const caution=P(990,792.5);drum(caution,sh,.02,.15,grey,6,16);rod(up(caution,sh),up(caution,sh+1.02),.014,grey);box(look(caution,130),0,sh+1.13,0,.21,.29,.012,0xe9e9e6);disk(caution,.1,sh)
  // 前室の青い濃淡壁と、曲面に掛かる案内幕。104.004秒の位置と向き。
  {
  put(a.左へ,k.along(P(1122,821.5),P(1147.6,820.5)),.56,sh+1.7,.02,1.5,3.35)
  put(a.右へ,k.along(P(1152,871),P(1139.8,873)),0,sh+1.7,.02,1.26,3.35)
  const notice=k.along(P(1113.3,867.5),P(1116.4,846));put(a.案内板,notice,0,sh+1.41,.05,2.28,1.02);put(a.出展,k.along(P(1116.5,845),P(1117.2,839.5)),0,sh+1.41,.05,.56,1)
  for(const [x,y,c]of [[-1.1,.47,0x20285c],[0,.48,0x2f6bb0],[1.1,.47,0x3f8a2e],[-1.1,-.47,0x3f8a2e],[0,-.48,0x8fc3dc],[1.1,-.47,0x2f6bb0]])rod(notice(x,sh+1.41+y,.052),notice(x,sh+1.41+y,.068),.026,c,0,8)
  // 展示の説明を載せた立札2台。文は読めないので行の線だけ。
  for(const [x,y,w,h,t,c]of [[1117.9,870.6,.24,.42,1.02,0xe9e9e6],[1117.9,866.5,.19,.29,1.05,0x24262a]]){const p=P(x,y),s=look(p,68);drum(p,sh,.018,.14,c,6,16);rod(up(p,sh),up(p,sh+t-h/2),.013,c);box(s,0,sh+t,0,w+.02,h+.02,.012,c);put(a.立札,s,0,sh+t,.012,w,h);disk(p,.06,sh)}
  // 木の広間との境。設計者2階図の柱2本で3つに分かれる開口。上端は床から約2.7m、広間側と小口は木。
  const span=[P(1148.4,821),P(1152,871)],gate=k.along(...span),half=span[0].distanceTo(span[1])/2,mid=y=>(y-846)*.1051
  box(gate,0,sh+2.86,.02,half*2,.254,.44,0x2f2d2c);box(gate,0,sh+2.72,.0,half*2,.03,.5,0xc98f55,wood);box(gate,0,sh+2.86,-.235,half*2,.254,.03,0xc98f55,wood)
  for(const y of [835,854]){const m=mid(y);box(gate,m,sh+1.355,.02,.56,2.71,.44,0x5d5853);box(gate,m,sh+1.355,-.235,.63,2.71,.03,0xc98f55,wood);for(const e of [-.3,.3])box(gate,m+e,sh+1.355,-.02,.04,2.71,.46,0xc98f55,wood);k.fence([gate(m-.28,0,0),gate(m+.28,0,0)],.25,sh)}
  for(const e of [-half+.03,half-.03])box(gate,e,sh+1.355,-.17,.06,2.71,.16,0xc98f55,wood)
  }
}
// 2階北。136.003・138.005・144.011・148.015秒から足元を読み、公式館内図の7区画と対応させた。
export function healthTwo(k){
  const {V,up,center,along,curve,white,lit,tau,B,G,line,block,floor,box,plate,wall,rod,drum,hoop,print,put,mural,rail,disk,mobile}=k
  const {P,N,look,placard,tower,island,ball,partition,on,track}=fittings(k)
  const L=a=>a.map(q=>N(...q)),stone=0x9a9691,dim=0x343236
  // 協会の全周で題名が読めたものと総括10頁の名称。
  const a=k.art({
    ...signs('眼',['アイケア','ステーション'],'ロート製薬株式会社'),
    ...signs('水',['宇宙シャワー'],'株式会社サイエンス',10),
    ...signs('髪',['自分らしく美しく','生きる美容室'],'株式会社ミルボン',5),
    ...signs('美',['量子飛躍する','美の世界'],'タカラベルモント株式会社'),
    ...signs('医',['次世代を創る','医療技術'],'ニプロ株式会社'),
    二酸化炭素:[96,250,(c,w,h)=>{
      flat(c,w,h,'#908c88');letter(c,'ヒーローになる',w/2,12,11,'#4a94c8',700);letter(c,'二酸化炭素',w/2,27,11,'#4a94c8',700);lines(c,20,38,56,2,5,'#5b9b57')
      flat2(c,3,54,w-6,h-58,'#f3f4f3');letter(c,'SyncMOF株式会社',w/2,72,9,'#33363c',700);lines(c,12,94,w-24,10,8);lines(c,12,182,w-24,8,6.4)
    }],
    菌壁:[640,186,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c9e9ee');g.addColorStop(1,'#e8f6f4');c.fillStyle=g;c.fillRect(0,0,w,h)
      // ビフィズス菌の Y 字だけを写し、ヒーロー風の絵と装飾の文字は作らない。
      const tone=['#ec5a73','#f3a04a','#f1cf4c','#7ccf72','#4bb9c9','#e77aa6'];c.lineCap='round';c.lineWidth=17
      ;[[38,38,.2],[104,96,2.4],[70,150,1.2],[196,122,.7],[268,74,3.4],[318,144,1.9],[404,104,.1],[472,150,2.8],[520,74,1.1],[588,36,2.2],[606,128,.5],[148,30,4.2]].forEach(([x,y,t],i)=>{
        c.strokeStyle=tone[i%6];c.beginPath();for(let j=0;j<3;j++){c.moveTo(x,y);c.lineTo(x+27*Math.cos(t+j*2.1),y+27*Math.sin(t+j*2.1))}c.stroke()
      })
      flat2(c,176,18,288,44,'rgba(226,244,246,.86)');[...'ビフィズス菌Yでスーパーヒューマン'].forEach((t,i)=>letter(c,t,190+i*16.2,40,16.5,['#3b9ed0','#45b06a','#d85083','#e58a35'][i%4],700))
    }],
    眼壁:[300,190,(c,w,h)=>{
      flat(c,w,h,'#2450c4');round(c,9,12,w-22,h-20,20,'#f1f0ee');letter(c,'EYE SENSING STATION',150,38,10.5,'#5a6078',700)
      for(let i=0;i<4;i++){const x=44+i*66;c.fillStyle='#5236a8';c.beginPath();c.arc(x,104,29,0,tau);c.fill();const g=c.createRadialGradient(x,104,4,x,104,27);g.addColorStop(0,'#a8a4e6');g.addColorStop(1,'#6a4fc0');c.fillStyle=g;c.beginPath();c.arc(x,104,27,0,tau);c.fill();round(c,x-10,84,20,40,3,'#9fc3ea')}
    }],
    眼映像:[260,190,(c,w,h)=>{flat(c,w,h,'#2450c4');round(c,16,20,w-32,h*.6,18,'#eceff2');round(c,62,40,w-124,h*.39,3,'#a9d8f0')}],
    医左:[210,190,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1f6fe0');g.addColorStop(.6,'#3b93ee');g.addColorStop(1,'#5cc0f3');c.fillStyle=g;c.fillRect(0,0,w,h)
      c.strokeStyle='rgba(18,62,160,.5)';c.lineWidth=7;for(let i=0;i<3;i++){c.beginPath();c.moveTo(64+i*52,0);c.bezierCurveTo(22+i*58,60,24+i*58,130,72+i*50,h);c.stroke()}
    }],
    医右:[230,190,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#58b4ee');g.addColorStop(1,'#c9d7f3');c.fillStyle=g;c.fillRect(0,0,w,h);lines(c,24,16,150,2,8,'#e9f6fd')
      for(let i=0;i<4;i++){round(c,24+i*50,58,34,46,13,'#e7f4fb');round(c,29+i*50,63,24,36,9,'#234a78')}c.fillStyle='rgba(255,255,255,.55)';c.fillRect(0,132,w,58)
    }],
    偏光:[470,176,(c,w,h)=>{
      // 見る角度で変わる多角形の膜。色は148.015秒、並びは写さず近い大きさで敷き詰める。
      flat(c,w,h,'#cfd8cf');const tint=['#f0e58a','#e9f3c3','#9fe0c4','#5cc7b6','#f2b4cf','#c73b97','#8a2c86','#f4d9ec','#b8ecdf','#f7f2c9','#3f9f9a','#efc36b']
      for(let j=0;j<8;j++)for(let i=0;i<21;i++){
        const x=(i+.25+.5*(j%2)+.22*Math.sin(i*5+j))*w/21,y=(j+.5+.2*Math.cos(i*3+j*7))*h/8,n=5+(i*7+j*3)%3,r=11.5+((i*13+j*29)%7)*1.15;c.fillStyle=tint[(i*i*3+j*17+i*5)%12];c.beginPath()
        for(let m=0;m<n;m++){const t=m*tau/n+i+j*.7,q=r*(1+.16*Math.sin(m*9+i*3+j));m?c.lineTo(x+q*Math.cos(t),y+q*Math.sin(t)):c.moveTo(x+q*Math.cos(t),y+q*Math.sin(t))}
        c.closePath();c.fill();c.strokeStyle='#f6f6ec';c.lineWidth=.8;c.stroke()
      }
    }],
    髪壁:[430,150,(c,w,h)=>{
      flat(c,w,h,'#ecebe8');round(c,28,28,54,110,2,'#f7f6f3')
      for(let j=0;j<9;j++)for(let i=0;i<5;i++){c.fillStyle='hsl('+(318+j*17+i*9)%360+' 46% '+(84-j*3)+'%)';c.fillRect(32+i*9.7,32+j*11.4,7.8,9.6)}
      for(const x of [160,264,407]){c.fillStyle='#d9dcdf';c.beginPath();c.ellipse(x,80,31,38,0,0,tau);c.fill();c.fillStyle='#f8f9f9';c.beginPath();c.ellipse(x,80,27,34,0,0,tau);c.fill();round(c,x-11,57,22,42,2,'#8fb4dd')}
      round(c,298,46,82,56,15,'#cfe3ee');c.fillStyle='#21344b';c.beginPath();c.moveTo(318,46);c.lineTo(360,46);c.bezierCurveTo(362,76,350,96,338,96);c.bezierCurveTo(322,90,314,66,318,46);c.fill()
    }],
    水画面:[110,74,(c,w,h)=>{flat(c,w,h,'#8fb4c6');c.fillStyle='#dcebf0';c.fillRect(38,8,34,58);lines(c,6,12,26,5,8,'#e8f3f6')}],
    地球:[120,120,(c,w,h)=>{
      flat(c,w,h,'#141518');const g=c.createRadialGradient(50,46,6,60,60,56);g.addColorStop(0,'#c7dcea');g.addColorStop(.7,'#86aecb');g.addColorStop(1,'#41617f');c.fillStyle=g;c.beginPath();c.arc(60,60,56,0,tau);c.fill()
      c.strokeStyle='rgba(240,246,250,.7)';c.lineWidth=5;for(let i=0;i<6;i++){c.beginPath();c.arc(60,-6+i*14,46+i*3,.5+i*.12,1.3+i*.16);c.stroke()}
    }],
    投影:[230,120,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#3a5148');g.addColorStop(.5,'#6f8d7b');g.addColorStop(1,'#3d4a55');c.fillStyle=g;c.fillRect(0,0,w,h)}],
    黒卓:[150,86,(c,w,h)=>{flat(c,w,h,'#1c2326');for(let i=0;i<60;i++){c.fillStyle=['#5d7d86','#8a4a55','#43564e','#6f6a80'][i%4];c.fillRect((i*37)%(w-8)+3,(i*53)%(h-8)+3,4+i%4,3+i%3)}}],
    案内板:[330,118,(c,w,h)=>{
      flat(c,w,h,'#f6f6f4');letter(c,'ミライのヘルスケア2',8,16,9.4,'#2c2d33',700,'left',90);letter(c,'Healthcare in the Future 2',8,27,6.2,'#2c2d33',500,'left',88);lines(c,10,41,82,9,8)
      for(let i=0;i<7;i++){c.strokeStyle='#55575c';c.lineWidth=.6;c.beginPath();c.arc(108,14+i*10,3.4,0,tau);c.stroke();letter(c,String(i+1),108,14.4+i*10,4.4,'#55575c')}
      careItems(c,116,13.6,10,[['アイケア ステーション','Eye Care Station','ロート製薬株式会社',10],['ヒーローになる二酸化炭素','Carbon Dioxide Becomes a Hero','SyncMOF株式会社',5],['次世代を創る医療技術','Healthcare Technologies Defining a New Era','ニプロ株式会社',10],['ビフィズス菌で超人間','Become a Superhuman with Bifidobacteria','森永乳業株式会社',7],['自分らしく美しく生きる美容室','Salon for Beautiful Living','株式会社ミルボン',5],['宇宙シャワー','Space Shower','株式会社サイエンス',10],['量子飛躍する美の世界','Quantum Leap for Beauty World','タカラベルモント株式会社',3]],3.6)
      c.strokeStyle='#45474d';c.lineWidth=1;c.beginPath();c.ellipse(252,38,40,25,0,0,tau);c.stroke();c.fillStyle='#d2343b';c.fillRect(268,46,34,6);letter(c,'現在地 Current Location',285,49.2,3.1,'#fff',600,'center',32)
      ;[[266,24],[252,38],[250,20],[232,25],[220,36],[232,50],[253,56]].forEach(([x,y],i)=>letter(c,String(i+1),x,y,3.6,'#66686e',500))
      for(let i=0;i<6;i++){c.beginPath();c.strokeStyle='#777';c.arc(122+i*36,98,12.5,0,tau);if(i===3){c.fillStyle='#2f8bd4';c.fill()}c.stroke()}
      careRoute(c,122,36,98,3,.62)
    }]
  })
  function flat2(c,x,y,w,h,colour){c.fillStyle=colour;c.fillRect(x,y,w,h)}
  // 内周の壁。外側の下りスロープとは壁一枚で分け、南東の入口と南西の出口を開ける。
  const ring=curve(L([[1186,430],[1181,395],[1182,360],[1187,325],[1196,290],[1207,262],[1222,240],[1242,222],[1268,211],[1300,208],[1330,211],[1358,223],[1380,239],[1400,262],[1418,290],[1432,325],[1443,365],[1448,400],[1446,440],[1438,480],[1424,512],[1410,536]]),false,2);ring.unshift(P(1214,461))
  const field=[...ring,...L([[1400,545],[1387,550],[1345,547],[1342,556]]),...[[1303,568],[1289,553],[1276,541],[1238,511],[1204,486],[1196,472]].map(q=>P(...q))]
  floor(field,sh);plate(field,sh,0xd9d5ce);plate(field,9.188,0x8a8889)
  wall(ring,sh,9.188,dim);k.fence(ring,.24,sh)
  const south=L([[1410,536],[1402,545],[1394,549]]),south2=L([[1387,550],[1345,547],[1342,556]]).concat(P(1303,568))
  partition(L([[1394,549],[1387,550]]),sh,9.188,dim,.1);partition(south2,sh,sh+3.41,stone,.14);partition(south,sh,sh+3.41,stone,.12);wall([...south,...south2],sh+3.4,9.188,dim)
  const inner=curve([P(1214,461),P(1236,473),P(1262,489),P(1285,507.5)],false,3)
  partition(inner,sh,9.188,stone,.18)
  for(const [p,q]of [[[1196,300],[1412,264]],[[1186,350],[1432,310]],[[1184,400],[1446,357]],[[1190,448],[1446,404]],[[1345,488],[1440,452]],[[1352,528],[1420,500]]])track(L([p,q]),9.133)
  // 中央の自立間仕切り。北端は半円、南は斜めに折れて入口へ向く。
  const spine=L([[1303,366],[1303,360],[1306,355.5],[1310,354],[1314,356],[1316.5,361],[1322,410],[1328,456],[1333,490],[1337.5,522]]).concat([[1316,535],[1290,552],[1289,547],[1309,531],[1317,515],[1318,492]].map(q=>P(...q)))
  wall(spine,sh,sh+3.41,0xa3a8b0,6,true);wall(spine,sh+3.41,9.188,dim,0,true);block(spine,sh,.205)
  const pillar=N(1304.5,316);drum(pillar,sh,4.1,.32,0x9ba3ab,6,mobile?14:22);disk(pillar,.32,sh)
  put(a.案内板,along(P(1294,549.4),P(1329,527)),-.2,sh+1.68,.03,3.35,1.3)
  // 1 ロート製薬。青い縁の白壁に丸窓4つ、隣に傾いた白枠の映像、手前に眼と分子の円筒台。
  island(L([[1376,543],[1376,529],[1378,513],[1373,497],[1369,484],[1373,467],[1387,458],[1404,453],[1400,459],[1387,468],[1383,484],[1386,505],[1391,520],[1392,540]]),sh+.006,0x7fb9d6)
  const eye=curve(L([[1418,445],[1424,468],[1421,494]]),false,3),film=L([[1420.7,495],[1412.5,534]])
  partition(eye,sh,sh+3.22,0x2450c4,.3);mural(a.眼壁,eye,sh+.02,sh+3.2);partition(film,sh,sh+3.22,0x2450c4,.3);mural(a.眼映像,film,sh+.02,sh+3.2)
  const lens=N(1399.8,494);drum(lens,sh+.04,.6,.56,0xefedea,0,mobile?22:36);drum(lens,sh,.045,.62,0xc9efff,lit,mobile?22:36);disk(lens,.42,sh)
  rod(up(lens,sh+.64),up(lens,sh+2.3),.02,0xd9dcde,6,6)
  // 位置と高さは二枚の方位から個別に読んだ。(図の座標, 高さ, 半径, 色, 眼)
  for(const [x,y,h,r,c,o]of [[1404.8,502.7,3.27,.22,white,1],[1399.6,480.7,2.95,.16,white,1],[1399.5,493.5,2.36,.12,white,1],[1396.6,490.5,2.53,.1,0xc92b30],[1398,488.4,3.18,.12,0x2c58b8],[1398.4,498,2.62,.09,0xc92b30],[1401.7,502.2,2.58,.11,0x2c58b8],[1401.5,513.5,2.94,.1,0x2c58b8],[1397.4,491.6,2.09,.11,0x2c58b8],[1398.4,496,1.97,.08,0x2c58b8],[1397.6,493.2,1.84,.1,0xc92b30],[1399.8,491.2,1.62,.13,white],[1401,495.6,1.42,.15,0xe9e7e5],[1398.4,496.2,1.2,.12,0xc92b30],[1400.8,492.6,.98,.14,0x2c58b8],[1398.6,492.4,.82,.12,0xe9e7e5]]){
    const p=N(x,y,sh+h);ball(p,r,c)
    if(h>2.55)rod(up(p,sh+h+r),up(p,9.17),.005,0x8c8f92,0,3)
    if(o){const d=look(p,275);for(const [q,s,t]of [[.93,.62,0x3f8fae],[.985,.36,0x1c2c38]])rod(d(0,sh+h,r*(q-.12)),d(0,sh+h,r*(q+.05)),r*s,t,0,14)}
  }
  for(let i=0;i<8;i++){const t=i*tau/8,q=j=>up(lens,0).add(V(.31*Math.cos(t+j*tau/8),0,.31*Math.sin(t+j*tau/8)));G.quad(up(q(0),sh+.65),up(q(1),sh+.65),up(q(1),sh+1.72),up(q(0),sh+1.72),0xe6f5fb,0,.16)}
  tower(look(N(1387,527),296),a.眼幕,a.眼題,sh,-1)
  const crate=look(N(1394,523),296);box(crate,0,sh+.24,-.1,.9,.46,.5,0x262d44);k.line(crate(-.4,0,-.1),crate(.4,0,-.1),.38,sh)
  rail(L([[1378,445],[1375,463],[1373,481]]),0x9c1c27,sh);rail(L([[1386,467],[1382,481],[1392.5,488]]),0x9c1c27,sh)
  // 2 SyncMOF。間仕切り東面の白い格子と、画面・説明板。格子の目は約0.36m。
  island(L([[1340,520],[1348,505],[1350.5,490],[1347,472],[1351,456],[1358,444],[1356,436],[1348,439],[1342,452],[1334,461],[1333,488]]),sh+.006,0x232a78)
  const face=along(N(1330.8,472),N(1322.4,410)),run=N(1330.8,472).distanceTo(N(1322.4,410)),cell=mobile?.52:.36
  const lattice=(x0,x1,y0,y1,z0,z1)=>{
    const nx=Math.round((x1-x0)/cell),ny=Math.round((y1-y0)/cell),nz=Math.max(1,Math.round((z1-z0)/cell)),dx=(x1-x0)/nx,dy=(y1-y0)/ny,dz=(z1-z0)/nz,c=0xf0eee6
    for(let j=0;j<=ny;j++)for(let m=0;m<=nz;m++)box(face,(x0+x1)/2,sh+y0+j*dy,z0+m*dz,x1-x0+.09,.046,.046,c)
    for(let i=0;i<=nx;i++)for(let m=0;m<=nz;m++)box(face,x0+i*dx,sh+(y0+y1)/2,z0+m*dz,.046,y1-y0+.09,.046,c)
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)box(face,x0+i*dx,sh+y0+j*dy,(z0+z1)/2,.046,.046,z1-z0+.09,c)
    for(let i=0;i<nx;i+=3)for(let j=i%2;j<ny;j+=3)box(face,x0+(i+.5)*dx,sh+y0+(j+.5)*dy,z0+(nz-.5)*dz,dx*.62,dy*.62,dz*.62,0xfdf6dc,lit)
  }
  const e=run/2;lattice(e-1.05,e,.06,3.3,.1,1.2);lattice(e-2.9,e-1.05,2.32,3.3,.1,1.95);lattice(e-4.7,e-1.05,.06,.8,.12,.75)
  block([face(e-1.1,0,0),face(e+.06,0,0),face(e+.06,0,1.24),face(e-1.1,0,1.24)],sh,.21);block([face(e-4.75,0,0),face(e-1.1,0,0),face(e-1.1,0,.8),face(e-4.75,0,.8)],sh,.21)
  const black=along(N(1329.6,459),N(1326.6,436.5));box(black,0,sh+1.82,.05,2.36,1.45,.08,0x101114,2);k.line(black(-1.1,0),black(1.1,0),.2,sh)
  put(a.二酸化炭素,along(N(1332,476.5),N(1330.9,467.5)),0,sh+1.86,.03,.9,2.3)
  const stub=N(1336,475.4);drum(stub,sh,1.04,.078,0xe4e6e6,0,14);disk(stub,.05,sh)
  const door=along(N(1334.5,498.5),N(1333,489.5));for(const s of [-.47,.47])box(door,s,sh+1.2,.01,.016,2.4,.014,0x55524e);box(door,0,sh+2.4,.01,.95,.016,.014,0x55524e)
  // 間仕切りの箱形の展示窓2面。中の細かな標本は読めないので色の点に留める。
  for(const [p,q]of [[[1319.6,383],[1317.8,369]],[[1322,402],[1319.9,386]]]){const s=along(N(...p),N(...q)),w=N(...p).distanceTo(N(...q));box(s,0,sh+1.43,.12,w,1.2,.24,0x6d6257);put(a.黒卓,s,0,sh+1.43,.245,w-.12,1.08)}
  // 3 ニプロ。角度を付けた大画面2面、紺の体験台、緑の島。
  island(L([[1398,335],[1385,341.5],[1374,344],[1366,349.5],[1361,360],[1361,378],[1367,397],[1383,411],[1402,416],[1420,414],[1411,405],[1391,396],[1381,377],[1382,360],[1390,351],[1402,346]]),sh+.006,0x1f8a45)
  for(const [p,q,id]of [[[1425,328],[1433.5,362],'医左'],[[1434,363],[1436,403],'医右']]){const w=L([p,q]);partition(w,sh,sh+3.4,0xdfe3e6,.2);mural(a[id],w,sh+.1,sh+3.36)}
  tower(look(N(1377.5,348),282),a.医幕,a.医題,sh,1)
  const stand=look(N(1386.5,348.5),282);box(stand,0,sh+.6,0,.48,1.2,.42,0x243a72);box(stand,0,sh+1.32,0,.24,.24,.2,0xeef0f1);k.line(stand(-.1,0),stand(.1,0),.4,sh)
  const low=look(N(1392.5,367.5),300);box(low,0,sh+.23,0,1.25,.45,.45,0xe9e9e7);k.line(low(-.5,0),low(.5,0),.36,sh)
  // 4 森永乳業。弧の壁いっぱいの菌の図柄と、手前に一列に並ぶ体験機。
  island(L([[1330,262],[1323,280],[1322,295],[1327,311],[1342,322],[1361,329],[1377,338],[1391,333],[1406,318],[1414,300],[1400,296],[1390,304],[1376,309],[1362,308],[1346,295],[1336,287],[1332,277]]),sh+.006,0x1c78c8)
  const culture=curve(L([[1337,219],[1360,231],[1383,248],[1401,268],[1412,287]]),false,4)
  partition(culture,sh,sh+3.12,0xd5ecf0,.2);mural(a.菌壁,culture,sh+.02,sh+3.1)
  const row=look(N(1366.9,294.8),224),bay=(x,w,h,c,id)=>{
    box(row,x,sh+h/2,-.3,w,h,.62,c);for(const s of [-1,1])rod(row(x+s*(w/2-.09),sh+h-.02,-.6),row(x+s*(w/2-.09),sh+h-.02,.02),.1,c,0,9)
    box(row,x,sh+h*.5,.02,w*.72,h*.8,.03,0x1b1c22);print(id,row,x,sh+h*.5,.042,w*.69,h*.77);block([row(x-w/2,0,-.6),row(x+w/2,0,-.6),row(x+w/2,0,.02),row(x-w/2,0,.02)],sh,.21)
  }
  bay(-3.44,1.42,1.9,0x2fae70,'緑画面');bay(-2.07,1.16,1.84,0x1f7fc4,'青画面');bay(-.86,1,1.66,0xef9db8,'桃画面')
  // 4番目は黒い大画面の筐体。画面の絵は作らず消灯色に留める。
  box(row,.26,sh+.2,-.25,1.24,.4,.8,0xe58fa9);box(row,.26,sh+.72,-.36,1.12,.66,.5,0x2a2428);box(row,.26,sh+1.4,-.3,1.26,.7,.1,0x17151d,2);box(row,.26,sh+1.4,-.24,1.16,.6,.02,0x3b2f55)
  block([row(-.36,0,-.65),row(.88,0,-.65),row(.88,0,.15),row(-.36,0,.15)],sh,.21);bay(1.22,.62,1.6,0xef9db8,'桃画面')
  for(let i=0;i<8;i++)rod(row(1.58,sh+.16+.19*i,-.3),row(2.2,sh+.16+.19*i,-.3),.095,0xec92b4,2,9);k.line(row(1.6,0,-.3),row(2.15,0,-.3),.3,sh)
  for(const [x,y,r,h]of [[1334,262.5,.3,1.02],[1338,264.5,.27,.96],[1336,260,.28,1]]){const p=N(x,y);drum(p,sh,h,r,0xf0b71f,0,mobile?14:22);disk(p,r,sh)}
  const tablet=look(N(1336,262.5),200);box(tablet,0,sh+1.17,.04,.26,.3,.03,ink,2)
  placard(look(N(1373,312),232),'森永')
  const check=look(N(1338.9,303.2),205);drum(check(0,0),sh,.024,.17,white,0,18);rod(check(0,sh),check(0,sh+1.05),.014,white,0,6);box(check,0,sh+1.27,0,.66,.46,.018,white);print('腸内',check,0,sh+1.27,.012,.65,.455);disk(check(0,0),.1,sh)
  rail(L([[1349,307.4],[1353,319],[1361,327.5],[1374,322.4],[1388,312]]),0x991924,sh)
  // 5 ミルボン。弧の白壁、色見本と楕円鏡、折れた白黒の板が立つ円卓。
  island(L([[1241,262],[1254,274],[1268,284],[1278,292],[1290,299],[1300,293],[1312,277],[1320,262],[1323,240],[1314,238],[1309,258],[1300,272],[1286,276],[1270,272],[1258,262],[1250,252]]),sh+.006,0xa9d6d7)
  const salon=curve(L([[1233,263],[1246,244],[1264,230],[1288,221],[1318,217]]),false,4);partition(salon,sh,sh+3.05,0xecebe8,.2);mural(a.髪壁,salon,sh+.05,sh+3.02)
  const table=N(1282.5,253);drum(table,sh,.05,1.02,0xd8d8d6,0,mobile?24:36);drum(table,sh+.05,.72,.94,0xf1f0ee,0,mobile?24:36,1.12);drum(table,sh+.77,.06,1.2,0xf8f7f5,0,mobile?24:36);disk(table,1.12,sh)
  const plume=look(table,166)
  for(let i=0;i<11;i++){
    const t=i*2.39,r=.2+.055*i,x=r*Math.cos(t),z=r*Math.sin(t)*.6,y=sh+.88+i*.135,s=.33+.03*(i%5),lean=.38*Math.sin(i*1.9)
    const q=(u,v)=>plume(x+u*s*Math.cos(lean)-v*.55*Math.sin(lean),y+.34+v*.62*Math.cos(lean)+u*s*Math.sin(lean),z+u*.12*Math.cos(t)+v*.14)
    B.quad(q(-1,-.62),q(1,-.75),q(.86,.72),q(-.72,.9),i%4===2?0x2d3036:i%3?0xe9edf1:0xb9d3e4)
  }
  for(let i=0;i<14;i++){const p=plume(-.86+i*.132,0,.72-.3*Math.abs((i-6.5)/6.5));drum(p,sh+.83,.15,.03,[0xd64b5f,0xe9a43c,0x55a86f,0x3f8bc4,0x8c62b5,0x2f3036][i%6],0,7)}
  tower(look(N(1315,263.6),166),a.髪幕,a.髪題,sh,0)
  rail(L([[1276,293],[1295,293.7],[1313.5,306],[1311,295],[1309.7,282],[1312.3,270]]),0x27282c,sh)
  // 6 サイエンス。黒い弧の壁に白枠の画面と円い地球の画面、紺の島に宇宙服2着と白い半球。
  island(L([[1230,376],[1246,377],[1256,373],[1259,356],[1258.5,342],[1262,329],[1271,327],[1279.5,320],[1281,314],[1275,304],[1266,298],[1254,290],[1240,283],[1228,280],[1238,290],[1250,300],[1252.5,312],[1249.5,327],[1245,354],[1235,368]]),sh+.006,0x20256e)
  const orbit=curve(L([[1191,372],[1190,344],[1193,315],[1201,286],[1208,272]]),false,4);partition(orbit,sh,sh+3.05,0x17181b,.2)
  for(const s of [.2,.44,.77]){
    const m=on(orbit,s);for(const x of [-.66,.66])box(m,x,sh+1.5,.24,.05,3,.05,0xe9ebec);for(const y of [1.02,2.42,2.98])box(m,0,sh+y,.24,1.37,.05,.05,0xe9ebec)
    box(m,0,sh+1.82,.15,1.1,.76,.05,ink,2);put(a.水画面,m,0,sh+1.82,.19,1.02,.68);box(m,0,sh+.46,.3,1.32,.92,.44,0xe5e6e7);k.line(m(-.55,0,.25),m(.55,0,.25),.33,sh)
  }
  const globe=on(orbit,.61);for(let i=0;i<28;i++){const q=i=>globe(.72*Math.cos(i*tau/28),sh+1.86+.72*Math.sin(i*tau/28),.05);rod(q(i),q(i+1),.018,0xdfe3e6,0,4)}
  roundPut(a.地球,globe,sh+1.86,.06,.7)
  function roundPut(r,at,y,z,s){const n=mobile?14:22;for(let i=0;i<n;i++){const t0=Math.PI*i/n,t1=Math.PI*(i+1)/n,h0=Math.cos(t0),h1=Math.cos(t1),w0=Math.max(.02,Math.sin(t0)),w1=Math.max(.02,Math.sin(t1));put([r[0],r[1]+r[3]*(1-h0)/2,r[2],r[3]*(h0-h1)/2],(x,v,d)=>{const f=.5-v,w=w0+(w1-w0)*f;return at(x*2*s*w,y+s*(h0+(h1-h0)*f),d)},0,0,z,1,1)}}
  const plinth=L([[1246,352],[1250,327],[1252,311],[1246,300],[1236,296],[1226,300],[1222,325],[1222,350],[1232,360]]);k.slab(plinth,sh+.01,sh+.05,0xe7e6e3);k.fence(plinth,.12,sh,true)
  const suit=(x,y,c,helmet)=>{
    const p=N(x,y),s=look(p,86),b=sh+.09;drum(p,sh+.05,.04,.42,0x202226,2,22);disk(p,.4,sh)
    for(const j of [-1,1]){rod(s(j*.12,b+.06,.02),s(j*.11,b+.84,0),.098,c,0,9,.118);rod(s(j*.27,b+1.36,0),s(j*.33,b+.92,.05),.078,c,0,8,.066);rod(s(j*.33,b+.92,.05),s(j*.32,b+.8,.07),.058,0x2a2b2e,0,7);box(s,j*.12,b+.03,.06,.15,.12,.29,0x2a2b2e)}
    rod(s(0,b+.8,0),s(0,b+1.44,0),.2,c,0,12,.235);ball(s(0,b+1.62,0),.155,helmet?0xf1f0ed:0x24262b);if(helmet)ball(s(0,b+1.62,.06),.125,0x20242b,2);box(s,0,b+1.18,.215,.24,.2,.05,helmet?0xd0531d:0x18203c)
  }
  suit(1236,326.5,0xe25f1d,true);suit(1229.5,339,0x1f2a52,false)
  const tub=N(1236,346),t0=look(tub,60)
  for(let j=0;j<(mobile?5:8);j++)for(let i=0;i<(mobile?12:20);i++){
    const m=mobile?5:8,n=mobile?12:20,q=(i,j)=>{const t=i*tau/n,v=j/m*1.35;return t0(.78*Math.sin(v)*Math.cos(t),sh+.62+.78*Math.sin(v)*Math.sin(t)*.97-.1*Math.cos(v),-.78*Math.cos(v)+.1)};if(j)B.quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),0xf2f2f0);else B.index.push(...[q(0,0),q(i+1,1),q(i,1)].map(p=>B.pt(p,0xf2f2f0)))
  }
  drum(tub,sh+.05,.2,.34,0xe5e5e3,0,16);disk(tub,.7,sh)
  tower(look(N(1253,305.5),118),a.水幕,a.水題,sh,-1)
  rail(L([[1258,372],[1262,352],[1264,336],[1277,325]]),0x991924,sh)
  // 7 タカラベルモント。偏光する多角形の壁。休憩の青い段と緑の床は間仕切りの西側。
  const prism=L([[1255,454],[1203,389]]);partition(prism,sh,sh+2.98,0xd9dfd6,.22);mural(a.偏光,prism,sh+.02,sh+2.96)
  island(L([[1207,377],[1226,374],[1238,386],[1242,403],[1238,418],[1229,414],[1218,402]]),sh+.006,0x82c4dd)
  tower(look(N(1232.4,385),62),a.美幕,a.美題,sh,0)
  island(L([[1307,391],[1296,390],[1286,398],[1272,420],[1262,442],[1262,462],[1280,482],[1300,490],[1315,492],[1313,440]]),sh+.007,0x1f8a45)
  for(const [x,y,r,h,c]of [[1279,417.5,1.15,.48,0x1f6eb4],[1283,436,1.02,.72,0x1b559b],[1288,456,.86,.92,0x173f80]]){const p=N(x,y);drum(p,sh,h,r,c,0,mobile?24:36);disk(p,r-.06,sh)}
  const glowWall=along(N(1311.6,424),N(1317,489));put(a.投影,glowWall,0,sh+1.7,.02,N(1311.6,424).distanceTo(N(1317,489)),2.75)
  // 葉形の腰掛と透明筒の鉢。3Dプリントの細い筋は半径の異なる段で表す。
  const petal=(x,y,deg)=>{const p=N(x,y),s=look(p,deg),q=(r,h)=>curve([s(-.46*r,h),s(-.2*r,h,.26*r),s(.22*r,h,.25*r),s(.44*r,h,.05*r),s(.2*r,h,-.24*r),s(-.2*r,h,-.27*r)],true,3);const m=q(.8,sh+.02),n=q(1,sh+.41);for(let i=0;i<m.length;i++){const j=(i+1)%m.length;B.quad(m[i],m[j],n[j],n[i],i%2?0x3f5571:0x4d6480)}plate(n,sh+.41,0x44597a);plate(q(.74,0),sh+.43,0xd9cbb7);disk(p,.32,sh)}
  const pot=(x,y)=>{const p=N(x,y);drum(p,sh,.5,.19,0x47607c,0,mobile?12:20);drum(p,sh+.5,.02,.17,0x6b4a34,0,12);for(let i=0;i<10;i++){const q=i=>V(p.x+.185*Math.cos(i*tau/10),0,p.z+.185*Math.sin(i*tau/10));G.quad(up(q(i),sh+.5),up(q(i+1),sh+.5),up(q(i+1),sh+.95),up(q(i),sh+.95),0xd6e6ec,0,.14)}rod(up(p,sh+.52),up(p,sh+.84),.008,0x5b4a33,0,4);for(let i=0;i<6;i++)ball(V(p.x+.07*Math.cos(i*2.4),sh+.62+i*.045,p.z+.07*Math.sin(i*2.4)),.032,i%2?0x4d8743:0xb8352f,0,6);disk(p,.18,sh)}
  pot(1321.5,347.5);petal(1315.5,343,40);petal(1327,351,120);petal(1323,341,200);pot(1340,391);petal(1336.4,371,15);petal(1337,398,100)
}
