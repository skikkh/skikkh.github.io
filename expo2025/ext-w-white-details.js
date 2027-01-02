// トイレ8の外まわりの細部。実写236・237（昼の光）からカメラを解いて測った（ずれは1600画素幅で最大11画素）。
// 座標は棟ごとの [u,v]（m）。u=0 が戸口のある平らな面、-u が円い側。棟の番号は white-courts.js の units の順。
import * as T from './lib/three.module.min.js'
const S=1/.0388057
// 人の図記号。W08 で実写から取った輪郭と同じ物（寸法は高さ1の枠へ直す）。
export const man=[[402,1290],[410,1262],[430,1246],[537,1246],[557,1262],[565,1290],[565,1403],[538,1403],[538,1312],[534,1312],[534,1405],[537,1580],[497,1580],[485,1405],[473,1580],[434,1580],[433,1405],[433,1312],[429,1312],[429,1403],[402,1403]]
export const woman=[[606,1268],[622,1250],[645,1243],[707,1243],[730,1250],[744,1268],[763,1380],[737,1386],[718,1318],[712,1342],[746,1442],[705,1442],[697,1580],[660,1580],[652,1442],[608,1442],[641,1342],[634,1318],[617,1386],[590,1380]]
export const heads=[[483,1204],[676,1201]]
// 戸口の横の図記号。動画 oxSSeUH9O4Y（晴れた昼、木の芽吹き前）の接写から輪郭を起こし、傾きを戻した。高さ1の枠。
export const icons={
  nursery:{dots:[[-.247,.904,.072],[.142,.912,.082]],body:[[[-.307,.8],[-.149,.755],[-.133,.672],[-.206,.687],[-.223,.648],[-.127,.543],[-.107,.428],[-.181,.443],[-.209,.534],[-.332,.56],[-.348,.65]],[[-.441,.84],[-.38,.822],[-.36,.53],[-.216,.47],[-.219,.438],[-.342,.456],[-.311,.022],[-.417,.022]],[[.148,.79],[.275,.808],[.353,.652],[.383,.327],[.133,.328],[.116,.03],[.009,.03],[.019,.438],[.196,.463],[.13,.731]],[[.16,.285],[.442,.29],[.429,.03],[.29,.03],[.179,.162]]]},
  bed:{dots:[[-.071,.949,.068],[-.339,.44,.07]],body:[[[-.19,.859],[.034,.837],[.138,.713],[.153,.606],[.233,.569],[.198,.543],[.073,.58],[.072,.704],[.02,.569],[-.156,.549],[-.151,.727],[-.266,.553],[-.326,.594]],[[-.232,.439],[.193,.494],[.235,.59],[.425,.428],[.377,.404],[.257,.494],[.218,.427],[-.206,.376]],[[-.511,.36],[.473,.36],[.473,.308],[-.511,.308]],[[-.16,.325],[-.095,.325],[-.1,.01],[-.158,.01]],[[-.03,.325],[.047,.325],[.05,.01],[-.012,.01]]]},
  ostomate:{dots:[[0,.877,.12]],body:[[[-.295,.60],[-.19,.70],[.06,.70],[.227,.66],[.3,.566],[.288,0],[-.288,0]]],cut:[[[.074,.289],[.148,.289],[.148,.209],[.215,.209],[.215,.14],[.148,.14],[.148,.072],[.074,.072],[.074,.14],[0,.14],[0,.209],[.074,.209]]]}
}
export function whiteDetails(kit,units,local,div){
  const {surface,slab,pipe,collide}=kit
  const pos=(i,u,v)=>local(units[i],u*S,v*S)
  const at=(i,u,y,v)=>{const [x,z]=pos(i,u,v);return [x,y,z]}
  function fill(list,place,out,color){
    const tri=T.ShapeUtils.triangulateShape(list.map(p=>new T.Vector2(...p)),[]),v=list.map(place)
    const pts=[],faces=[]
    for(const t of tri){
      const [a,b,c]=t.map(i=>v[i]),e=b.map((q,i)=>q-a[i]),f=c.map((q,i)=>q-a[i])
      const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],j=pts.length
      pts.push(a,b,c);faces.push(...(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]>0?[j,j+1,j+2]:[j,j+2,j+1]))
    }
    surface(pts,faces,color)
  }
  const disc=(x,y,r,n=24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*Math.PI*2/n),y+r*Math.sin(i*Math.PI*2/n)])
  const bar=([a,b],[c,d],w)=>{const l=Math.hypot(c-a,d-b)||1,p=-(d-b)/l*w/2,q=(c-a)/l*w/2;return [[a+p,b+q],[c+p,d+q],[c-p,d-q],[a-p,b-q]]}
  const outU=i=>{const a=pos(i,0,0),b=pos(i,1,0);return [b[0]-a[0],0,b[1]-a[1]]}
  const outV=i=>{const a=pos(i,0,0),b=pos(i,0,1);return [b[0]-a[0],0,b[1]-a[1]]}
  // 円の側の木の段。上の板は少し張り出し、側面は横板が2段。
  function deck(i,u0,u1,v0,v1,h){
    const quad=(d,y,Y,c)=>slab([[u0-d,v0-d],[u1+d,v0-d],[u1+d,v1+d],[u0-d,v1+d]].map(p=>pos(i,...p)),y,Y,c)
    quad(-.02,0,h-.02,0x2a2220)
    quad(0,.015,h*.49,0x7a6862);quad(0,h*.49+.006,h-.026,0x7c6a64)
    quad(.012,h-.022,h,0x83716a)
    // 上の板の目地。長い向きに並ぶ。
    for(let v=v0+.145;v<v1-.05;v+=.145)fill([[u0,v-.002],[u1,v-.002],[u1,v+.002],[u0,v+.002]],([u,w])=>at(i,u,h+.0015,w),[0,1,0],0x5e4f49)
    const c=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(p=>pos(i,...p))
    for(let k=0;k<4;k++)collide(c[k],c[(k+1)%4],.05)
  }
  deck(11,-2.5,.07,-1.3,1.25,.45)
  deck(9,-2.05,-.02,-1.45,-.15,.43)
  // 男性側の入口の脇。長さは写真の外へ続くため、9番の台と同じと見た。
  deck(0,-2.03,-.02,-2.43,-1.5,.45)
  // 円い案内図。地は淡い緑の板、黒い円に、14棟の並びを白い線で描く。並びは平面図と一致し、赤い印は板ごとに実写の位置。
  // 字、間取り、図記号は ext-w-guide-maps.js が描く。
  const boards=[]
  function map(i,uc,yc,v,side=1){ // side=-1 は棟の反対側の平らな面
    const place=d=>([x,y])=>at(i,uc+x*side,yc+y,v+d*side)
    slab([[uc-.31,v],[uc+.31,v],[uc+.31,v+.006*side],[uc-.31,v+.006*side]].map(p=>pos(i,...p)),yc-.31,yc+.305,0xdfe4d6)
    boards.push([place(.0085)([-.31,-.31]),place(.0085)([.31,-.31]),place(.0085)([.31,.305]),place(.0085)([-.31,.305])])
  }
  map(11,-.36,1.505,1.2);map(13,-2.41,1.49,1.18);map(1,-.48,1.49,-1.475,-1) // 3枚目は動画 kIVOWfsmiRo から。高さは1、2枚目と同じと見た
  // 戸口の横の図記号。黒い切り抜きを壁へ直に貼る。横は向かって右が +x。
  const ink=0x2b2a2e
  function people(i,v,y,h){
    const k=h/415,out=outU(i),place=([x,q])=>at(i,.073,y+(1370-q)*k,v-(x-583)*k)
    for(const f of [man,woman])fill(f,place,out,ink)
    for(const p of heads)fill(disc(...p,36),place,out,ink)
  }
  // 男性側は青、女性側は赤の1人の印。TOTO（トートー）の納入事例2587の3枚からカメラを解いて測った（ずれ8〜10画素）。
  function person(i,v,y,who){
    const h=.168,k=h/415,out=outU(i),mid=who?676:483,place=([x,q])=>at(i,.073,y+(1390-q)*k,v-(x-mid)*k),c=who?0xd3525a:0x2f55a4
    fill(who?woman:man,place,out,c);fill(disc(...heads[who],36),place,out,c)
  }
  function wheelchair(i,v,y,h){
    const out=outU(i),place=([x,q])=>at(i,.073,y+(q-.5)*h,v-(x-.42)*h)
    const go=(...p)=>{for(let k=1;k<p.length;k++)fill(bar(p[k-1],p[k],.085),place,out,ink);for(const q of p.slice(1,-1))fill(disc(...q,.0425,12),place,out,ink)}
    fill(disc(.36,.925,.075),place,out,ink)
    go([.36,.80],[.39,.40],[.68,.40],[.80,.08],[.90,.11]);go([.375,.62],[.62,.62])
    go(...Array.from({length:15},(_,k)=>{const a=(128+k*218/14)*Math.PI/180;return [.39+.30*Math.cos(a),.305+.30*Math.sin(a)]}))
  }
  function icon(name,i,v,y,h){
    const out=outU(i),q=icons[name],place=d=>([x,g])=>at(i,.073+d,y+(g-.5)*h,v-x*h)
    for(const f of q.body)fill(f,place(0),out,ink)
    for(const [x,g,R] of q.dots)fill(disc(x,g,R),place(0),out,ink)
    for(const f of q.cut||[])fill(f,place(.002),out,0xefeded)
  }
  // 235番の並びは [棟,横の位置,高さ]。11番の下の印は、動画で子どもの椅子と座る人と分かった。
  wheelchair(11,-.90,1.675,.165);icon('nursery',11,-.90,1.485,.15)
  // 13番の戸口の左の4つ（動画の接写）。
  wheelchair(13,1.09,1.76,.165);icon('nursery',13,1.09,1.535,.165);icon('bed',13,1.09,1.31,.165);icon('ostomate',13,1.09,1.085,.165)
  people(7,-.758,1.70,.135);people(12,-.668,1.80,.135)
  person(8,.79,1.72,1);icon('nursery',8,.79,1.50,.155);person(8,-.80,1.72,1)
  person(10,.79,1.72,1);icon('nursery',10,.79,1.50,.155);person(10,-.80,1.72,1);person(5,.68,1.72,1)
  person(4,.79,1.70,0);icon('nursery',4,.79,1.49,.155);person(1,-.62,1.72,0);person(0,-.62,1.72,0)
  // 11番の戸口の押しボタン。
  slab([[.06,-1.025],[.06,-.945],[.082,-.945],[.082,-1.025]].map(p=>pos(11,...p)),.935,1.01,0xd9d8d6)
  slab([[.082,-1.0],[.082,-.97],[.087,-.97],[.087,-1.0]].map(p=>pos(11,...p)),.958,.988,0x8f9094)
  // 4番の脇の灰色の盤。台と屋根付き。上に白い箱と、横に2本の縦の管。
  const box=(i,u0,u1,v0,v1,y,Y,c)=>slab([[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(p=>pos(i,...p)),y,Y,c)
  box(4,-.89,-.04,1.38,1.77,0,.10,0xb9b7b5);box(4,-.86,-.07,1.38,1.74,.10,1.70,0xc3c5c9)
  box(4,-.84,-.09,1.74,1.748,.16,1.66,0xc9cbcf);box(4,-.89,-.04,1.38,1.78,1.715,1.75,0xb9bbbf)
  box(4,-.835,-.815,1.748,1.76,.86,.99,0x6f7176);box(4,-.86,-.07,1.38,1.60,1.86,2.14,0xe9e8e6)
  collide(pos(4,-.86,1.56),pos(4,-.07,1.56),.38)
  for(const u of [.03,.11])pipe(at(4,u-.06,0,1.47),at(4,u-.06,1.98,1.47),.028,0xaeb0b4,'鋼板')
  // 広場の円い茶色の床。骨材の細かい舗装。敷石との境は半径9.4m（236・237番の縁の10点の中央値）。
  const c0=[-72.275,159.152],ringF=Array.from({length:97},(_,i)=>[c0[0]+9.4*Math.cos(i*Math.PI/48),.003,c0[1]+9.4*Math.sin(i*Math.PI/48)])
  surface([[c0[0],.003,c0[1]],...ringF],Array.from({length:96},(_,i)=>[0,i+2,i+1]).flat(),0x74675f,'円い床')
  // 戸口の前の点字ブロック（線状、長さ90cm×幅30cm）。実写で見える所だけ。
  const guide=(i,u,v0,v1)=>{
    fill([[u,v0],[u+.3,v0],[u+.3,v1],[u,v1]],([a,b])=>at(i,a,.0075,b),[0,1,0],0xdca763)
    for(let v=v0;v<v1-.1;v+=.3)for(let k=0;k<4;k++)fill([[u+.045+k*.07-.011,v+.015],[u+.045+k*.07+.011,v+.015],[u+.045+k*.07+.011,v+.285],[u+.045+k*.07-.011,v+.285]],([a,b])=>at(i,a,.012,b),[0,1,0],0xe6b677)
  }
  // 戸口の前の細い溝。壁から10cm離れた、幅14cmの金属の格子蓋。写真に写る棟だけ。
  const drain=(i,v0,v1)=>{
    const lay=(a,b,c,d,y,col)=>fill([[a,c],[b,c],[b,d],[a,d]],([u,v])=>at(i,u,y,v),[0,1,0],col)
    lay(.10,.24,v0,v1,.0075,0x9fa6a8);lay(.118,.222,v0+.012,v1-.012,.0105,0x3c4042)
    for(let v=v0+.02;v<v1-.02;v+=.025)lay(.118,.222,v,v+.011,.0135,0xaab1b3)
    for(const u of [.150,.186])lay(u,u+.006,v0+.012,v1-.012,.0145,0xb4babb)
    for(let v=v0+.995;v<v1-.2;v+=.995)lay(.10,.24,v-.002,v+.002,.0155,0x4a4e50)
  }
  drain(8,-1.03,.95);drain(10,-.95,1.05);drain(4,-.95,1.05);drain(5,-.34,.62);drain(7,-.70,.26);drain(11,-.90,.17);drain(12,-.48,.48)
  drain(0,-.66,.74);drain(1,-.70,.70);drain(2,-.14,.84);drain(13,-.09,1.09)
  // 溝のすぐ外の点字ブロック（男性側の塔、女性側、男性側の2室）。
  guide(10,.24,-.84,.06);guide(8,.24,-1.06,-.16);guide(5,.24,-.31,.59);guide(4,.24,-.84,.06);guide(2,.24,-.10,.80)
  guide(10,-.42,1.82,2.72);guide(12,.32,-.68,.22);guide(12,-.163,1.522,2.422);guide(7,.42,-.66,.24)
  // 3・6・9番の戸口の前と、離れた2か所。会期中の空中写真の黄橙の点。1つ目の離れた帯は動画 oxSSeUH9O4Y にも写る。
  guide(3,.24,-.84,.06);guide(6,.24,-.76,.14);guide(9,.24,-.84,.06);guide(1,4.748,-.88,.02);guide(4,-5.363,.331,1.231)
  // 13番の北の面の白い箱。
  box(13,-.63,-.21,1.17,1.418,.90,1.31,0xe7e6e4);box(13,-.622,-.218,1.418,1.426,.908,1.302,0xefeeec)
  box(13,-.65,-.19,1.17,1.445,1.31,1.33,0xd2d1cf);box(13,-.595,-.577,1.426,1.442,.985,1.17,0x1c1d1f);box(13,-.503,-.327,1.426,1.430,1.117,1.208,0x17181a)
  collide(pos(13,-.6,1.28),pos(13,-.2,1.28),.2)
  // 白い箱の扉の「AED」の印（動画の接写）。赤い地に白い字、白いハート、赤い稲妻。
  {
    const white=0xf4f3f1,red=0xc6202c,[p0,p1]=[pos(13,0,0),pos(13,-1,0)],away=[p1[0]-p0[0],0,p1[1]-p0[1]]
    const heart=Array.from({length:40},(_,k)=>{const a=k*Math.PI/20;return [.29*Math.sin(a)**3,-.155+.0185*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))]})
    // 前の扉の札と、戸口の側の横の扉の札。横の札と蝶番は動画 oxSSeUH9O4Y の接写。
    for(const [out,put] of [[outV(13),d=>([x,y])=>at(13,-.415+x*.094,1.045+y*.094,1.4275+d)],[away.map(v=>-v),d=>([x,y])=>at(13,-.2085+d,1.215+y*.10,1.332-x*.10)]]){
    const show=(list,d,c)=>{for(const f of list)fill(f,put(d),out,c)}
    show([[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]],0,red)
    const y0=.17,y1=.42,m=(y0+y1)/2,w=.052
    show([bar([-.38,y0],[-.265,y1],w),bar([-.15,y0],[-.265,y1],w),bar([-.33,y0+.08],[-.20,y0+.08],.045),
      bar([-.075,y0],[-.075,y1],w),bar([-.1,y1-.023],[.09,y1-.023],.046),bar([-.1,m],[.075,m],.046),bar([-.1,y0+.023],[.09,y0+.023],.046),
      bar([.175,y0],[.175,y1],w)],.0012,white)
    const D=Array.from({length:9},(_,k)=>{const a=(90-k*22.5)*Math.PI/180;return [.21+.16*Math.cos(a),m+.102*Math.sin(a)]})
    for(let k=1;k<9;k++)show([bar(D[k-1],D[k],.046)],.0012,white)
    show([bar([.16,y1-.023],[.215,y1-.023],.046),bar([.16,y0+.023],[.215,y0+.023],.046)],.0012,white)
    show([heart],.0012,white)
    show([[[.045,.0],[-.075,-.165],[-.012,-.155],[-.06,-.31],[.075,-.125],[.012,-.135]]],.0024,red)
    }
    for(const y of [.97,1.18])box(13,-.212,-.202,1.411,1.425,y,y+.06,0xa9aba9)
    // 側面の小さい札。赤い地と白いハートまで読めた（字は読めない）。
    const side=d=>([x,y])=>at(13,-.6305-d,1.237+y*.09,1.315+x*.10)
    fill([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],side(0),away,red);fill(heart.map(([x,y])=>[x*1.15,(y+.15)*1.15]),side(.0012),away,white)
  }
  return boards
}
// 白い塗り壁の面。打ち継ぎの横の細い線、雨だれ、赤みのある細かな傷。影と日なたの色は入れない。
export const whiteWear=`
  if(P.y>.14&&P.y<12.&&abs(n.y)<.3&&base.r>.60&&abs(base.r-base.b)<.06){
    float faceW=P.x*n.z-P.z*n.x;
    float wY=fwidth(P.y),wU=fwidth(faceW),nearW=1.-smoothstep(.012,.05,max(wY,wU));
    float seamW=1.-smoothstep(.004,.010+wY,abs(fract(P.y/1.07+.5)-.5)*1.07);
    float soft=noise2(vec2(faceW*.9+n.x*3.,P.y*.55))-.5;
    float run=noise2(vec2(faceW*9.+n.x*7.,P.y*.45))-.5;
    // 共通の細かい粒の絵には、ひび割れの線が入っている。実物の白い壁には無いので、平均の明るさへ戻す。
    base*=mix(1.,(.9407+.1704*textureLod(grain,vec2(.5),12.).r)/(.89+tile.r*.237),.88);
    base*=1.+.035*soft+.03*run-.045*seamW*(.4+.6*noise2(vec2(faceW*2.,P.y*.3+4.)));
    float patchW=smoothstep(.40,.72,noise2(vec2(faceW*1.15+n.z*5.,P.y*.62+n.x*2.)));
    float fleck=smoothstep(.56,.74,noise2(vec2(faceW*21.,P.y*12.)))*(.35+.65*noise2(vec2(faceW*60.,P.y*37.)));
    base=mix(base,base*vec3(.70,.655,.665),nearW*patchW*fleck*.75);
  }
`
// 円い床。敷かれた点字ブロックの帯だけ、下の面を見せる。
export const floorWear=`
  {
    vec2 qF=P.xz;float hF=9.;
    vec2 sF[5];sF[0]=vec2(-68.6,149.32);sF[1]=vec2(-69.93,150.70);sF[2]=vec2(-70.21,151.20);sF[3]=vec2(-70.35,152.10);sF[4]=vec2(-70.35,152.25);
    for(int i=0;i<4;i++){vec2 a=sF[i],d=sF[i+1]-a;hF=min(hF,length(qF-a-d*clamp(dot(qF-a,d)/dot(d,d),0.,1.)));}
    vec2 bF=qF-vec2(-70.525,152.25);vec2 cF=abs(vec2(dot(bF,vec2(.987,.161)),dot(bF,vec2(-.161,.987))));
    if(hF<.135||cF.x<.585&&cF.y<.135)discard;
    float wF=max(fwidth(qF.x),fwidth(qF.y)),nF=1.-smoothstep(.004,.03,wF);
    float gF=noise2(qF*95.)*.55+noise2(qF*210.)*.45;
    base=vec3(.375,.352,.336)*(.95+.10*noise2(qF*.7)+.05*(noise2(qF*4.)-.5));
    base*=1.+nF*(gF-.5)*.62;
    base=mix(base,vec3(.62,.58,.55),nF*smoothstep(.70,.80,noise2(qF*130.+7.))*.55);
    // 会期中の空中写真と、昼の動画 oxSSeUH9O4Y。日なたの床は、周りの敷石の1〜2割の明るさ。
    base*=vec3(.585,.56,.525);
    gloss=.05;
  }
`
