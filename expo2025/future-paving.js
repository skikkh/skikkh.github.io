// フューチャーライフゾーン（L01〜L08）の路面。協会360°実写 246〜341 と、会場座標に合わせた会期の航空写真から。
// 海岸線と平行な軸 (u:海側, d:南西) に 1m 格子の境界距離を置き、照明の表の末尾へ詰める。読み取る画像の枚数は増やさない。
// 建物・椅子・草木は別の担当。既存の測量済み舗装がある所はその仕上げを残し、間の未整備だけを埋める。
const wide=1024,grid={u0:-146,d0:-4,nu:218,nd:414}
// 格子の後の1行に、線（2画素ずつ）と蓋（1画素ずつ）の寸法。件数は表の最後の画素と照合する。
const gridRows=Math.ceil(grid.nu*grid.nd/wide),markRows=1,lines=32,covers=44
const lineAt=gridRows*wide,coverAt=lineAt+2*lines
const rows=gridRows+markRows
import {pile} from './ext-arena-lawn.js'
export function futurePavingRows(bytes){
  if(bytes.length!==rows*wide*12)throw Error('未来区画の舗装の表のサイズが違います')
  if(bytes[bytes.length-12]!==lines||bytes[bytes.length-9]!==covers)throw Error('未来区画の線と蓋の件数が違います')
  // 配信表の寸法・照明の行数はそのまま。読込み時に該当する格子だけを補正する。
  const at=(u,d)=>12*((d-grid.d0)*grid.nu+u-grid.u0)
  const pack=m=>Math.max(0,Math.min(255,Math.round(128+25*m)))
  // 246、253〜255、262〜264。06OC95673A・06OC95674A・06OC95770Aの断面 [d,歩道側u,白膜側u]。
  // 黄帯と白い縁の間。入口側の見切り、白膜沿いのくびれ、都市館戸口の南の1島。
  function bed(rows){
    const first=rows[0][0],last=rows.at(-1)[0]
    for(let i=1;i<rows.length;i++){
      const [a,l,r]=rows[i-1],[b,L,R]=rows[i]
      for(let d=a;d<b;d++){
        const f=(d-a)/(b-a),lo=l+(L-l)*f,hi=r+(R-r)*f
        for(let u=9;u<=19;u++){
          bytes[at(u,d)+2]=pack(Math.min(u-lo,hi-u,d-first,last-d))
        }
      }
    }
  }
  bed([[10,14.1,14.1],[11,13.5,14.6],[12,12.9,15],[15,10.6,15.9],[19,10.5,16.6],
       [23,11,16.9],[26,12,17.2],[29,14,16.9],[32,13.5,17.1],[34,12.6,17.2],
       [38,10.4,16.2],[39,10.3,16],[42,11.6,16.8],[45,11.1,16.7]])
  bed([[96,14.7,14.7],[97,14,15.4],[99,12.1,16.6],[101,12.3,17.1],[105,12.6,17],
       [108,12.5,15.8],[109,13.4,14.7],[110,14,14]])
  // 未来の都市の角の楕円は、実物の輪郭の植え床（ext-common-s-city-bed.js）に替えたので、表の印を外す。
  for(let d=112;d<=127;d++)for(let u=7;u<=20;u++)bytes[at(u,d)+2]=pack(-3)
  // 10cm点群で平らな灰色が続く側だけ植込みの距離を縮める。敷材・目地・排水は既存のまま。
  // d方向に1mごとの断面 [補正を始める格子u, 舗装との推定境界u]。stopまでの片側だけを補正。
  function trim(d0,stop,sections){
    for(const [k,[start,edge]] of sections.entries()){
      const side=start<=stop?1:-1
      for(let u=Math.min(start,stop);u<=Math.max(start,stop);u++){
        const i=at(u,d0+k)+2
        bytes[i]=Math.min(bytes[i],pack(side*(edge-u)))
      }
    }
  }
  // 256-3・258-0、06OC95674A。白い膜の裾とベンチ列の間。植床1の内側と黄帯は残す。
  trim(75,19,[[18,17],[17,17.2],[17,17.3],[17,17.39],[17,17.15],
              [17,16.72],[17,16.4],[17,16.54],[17,16.07],[17,15.32]])
  // 300-0・301-0、06OC95772A。風の広場の案内板と飲食店の間。植床24・28の通路側。
  trim(224,-63,[...Array(21).fill([-72,-70.5]),[-72,-71],[-72,-71.5]])
  // 298-1・297-0、06OC95773A。アリーナへ向かう灰色通路。木の根元と小割は残す。
  // 断面の始点と終点の外でも補間が1m効くので、砂利の見切りが尖らないように続ける。
  trim(292,-82,[[-84,-83.36],[-84,-83.48],[-84,-83.64],[-85,-83.84],[-85,-84.04],[-85,-84.24],
                [-85,-84.44],[-85,-84.64],[-85,-84.84],[-86,-84.98],[-86,-85.12],[-86,-85.28],[-86,-85.48],[-86,-85.68]])
  // 296-1・297-1、06OC95773A。南側のパラソル下から小割まで。植床60の縁はベンチ側に残す。
  trim(304,-103,[[-105,-106.75],[-107,-107.32],[-107,-107.95],[-107,-108.04],[-108,-108.13],
                 [-108,-108.65],[-108,-109],[-109,-109.7],[-110,-111.25],[-111,-111.3],[-114,-114.65]])
  // 281-2・3、06OC95761D/E。団体休憩所西A前は小さい植込みの反対側へ向けて切る。
  trim(264,41,[[47,46.3],[47,46.6],[47,46.9],[47,47.02],[47,47.18],
               [46,46.94],[46,47.05],[46,47.22],[47,47.58],[47,47.95]])
  // 331-3と06OC95762D/E。北門の舗装両端は棟172と同じ傾き。築山・淡い帯も同じ線で切る。
  for(let d=255;d<=295;d++)for(let u=6;u<=44;u++){
    const x=-579.94689-.83082827*u-.55652887*d,z=-680.955632-.55652887*u+.83082827*d
    if(x< -764.5||x> -743||z< -479||z> -452)continue
    const i=at(u,d),side=7.5-Math.abs(x+753.63-.02274*(z+476))
    const end=-454.7-z-.02274*(x+753.15),gate=Math.min(side,z+476.4,end)
    bytes[i+5]=pack(gate)
    // 弧状の園路は門の正面まで。西端に残っていた洗い出しの帯を隣接する芝までつなぐ。
    if(z> -459)bytes[i+4]=Math.max(bytes[i+4],pack(Math.min(side,-end)))
    if(z> -472&&z< -453)bytes[i+3]=pack(Math.min(-side,Math.hypot(x+752.03,z+401.86)-52.6))
    else bytes[i+3]=Math.min(bytes[i+3],pack(-side))
    bytes[i+6]=Math.min(bytes[i+6],pack(-gate))
    bytes[i+8]=Math.min(bytes[i+8],pack(-gate))
  }
  // 331-1,2・06OC95762D/E。西の築山の裾まで敷石が続く。既設の園路に重なる芝だけを引く。
  for(let d=288;d<=316;d++)for(let u=23;u<=40;u++){
    const x=-579.94689-.83082827*u-.55652887*d,z=-680.955632-.55652887*u+.83082827*d
    if(x< -788.25||x> -760.2)continue
    const i=at(u,d)+3,r=Math.hypot(x+752.03,z+401.86)
    if(r>51.8&&r<54)bytes[i]=Math.min(bytes[i],pack(r-52.94))
  }
  // 309-0〜3・310-0〜3の床を真上へ起こした図と空中写真。北の門の前の敷石は、黒いトイレ棟の前の点字ブロックの手前まで。前の境は棟の前で最大2m足りなかった。
  {
    const px=[[250,985],[180,920],[95,820],[75,700],[30,590],[25,490],[90,380],[130,310],[230,265],[345,235],[430,270],[500,315],[600,360],[720,395],[820,440],[900,462],[1010,468],[1100,468],[1150,455],[1400,270],[2200,-300],[2200,3000],[250,3000]]
    const shape=px.map(([a,b])=>[-753.25+(a-700)/58.3,-486.15+(b-700)/58.3])
    const away=(x,z)=>{
      let near=9,odd=false
      for(let i=0,j=shape.length-1;i<shape.length;j=i++){
        const [a,b]=shape[j],[c,d]=shape[i],s=c-a,t=d-b,k=Math.max(0,Math.min(1,((x-a)*s+(z-b)*t)/(s*s+t*t)))
        near=Math.min(near,Math.hypot(x-a-k*s,z-b-k*t))
        if((b>z)!==(d>z)&&x<a+(z-b)*s/t)odd=!odd
      }
      return odd?near:-near
    }
    for(let d=240;d<=300;d++)for(let u=-20;u<=50;u++){
      const x=-579.94689-.83082827*u-.55652887*d,z=-680.955632-.55652887*u+.83082827*d
      if(x<-767||x>-740||z<-499||z>-479.5||u<grid.u0||d<grid.d0||u>=grid.u0+grid.nu||d>=grid.d0+grid.nd)continue
      bytes[at(u,d)+1]=pack(away(x,z))
    }
  }
  // 276-1,2・277-3、06OC95760E。西B対面。ブロックの内側で灰色から土に変わる2辺だけ。
  // 既設の黒い見切り d=179.781 と反対側の斜めの植込み境界、目地・蓋の各表は残す。
  for(let d=174;d<=180;d++)for(let u=31;u<=52;u++){
    const i=at(u,d)+2
    bytes[i]=Math.min(bytes[i],pack(Math.min(178.52-d,(u-33.50-.35*(d-178))*.944)))
  }
  // その三角は、株と木のある植え床（ext-common-s-two-plots.js）に替えたので、表の印を外す。
  for(let d=172;d<=182;d++)for(let u=29;u<=56;u++)bytes[at(u,d)+2]=Math.min(bytes[at(u,d)+2],pack(-3))
  // 表の蓋44枚と線29本は描かない。実写269〜323番の真上図と照らすと、同じ物が ext-common-q-lid-spots.js の測った位置にもあり、
  // 1〜4m離れて二重に見えていた。線32は板の案内の細い柱を溝と読み違えた物。
  // 残すのは店の前の幅の広い溝3本（13〜15）だけ。
  const drawn=k=>k&&(k<13||k>15)
  for(let k=0;k<grid.nu*grid.nd;k++){bytes[12*k+10]=0;if(drawn(bytes[12*k+9]))bytes[12*k+9]=0}

  return bytes
}
// 天空光・照り返しの補正。表の範囲外にかかる床だけ。
export const futureFlags='  float futureZone=0.,futureSky=1.;\n'
export const futureAmbient=`
  ambientLight=mix(ambientLight,futureSky,futureZone);
  // 天空光の表は z=-474 で終わり、その北では端の値が帯になって伸びる。トイレ3棟の前などに茶色い影がにじむので、開けた床では空の光を戻す。
  if(abs(P.y)<.3&&P.x> -677.&&P.x< -556.&&P.z> -690.&&P.z< -478.)ambientLight=max(ambientLight,.93*smoothstep(-478.,-490.,P.z));
`
export const futureBounce=`
  // 照り返しの表は x=-684、z=-456 で終わる。手前40mで範囲外の一定値へなだらかにつなぐ。
  float futureRange=mix(1.,smoothstep(0.,40.,min(P.x+684.,P.z+456.)),futureZone);
  bounceLight=mix(vec4(.056),bounceLight,futureRange);
`
export const futureNight=`
    reflected=mix(base*vec3(.093,.075,.048)*occ*vec3(.815,.832,.865),reflected,futureRange);
`
// 末尾4行（NTT・いのちの未来）の直前に置く。1格子12バイト: 敷地・小割・植込み／土手の芝・園路・門の濃灰／芝の縁・天空の見え方・柵内の淡色／線・蓋・茶色。
export const futureGround=`
const vec3 futurePale=walkFine;
ivec4 futureTexel(int k){
  int top=textureSize(lightList,0).y-${4+rows};
  // 24ビット整数は正確に入っている。0.5を足すと2^23以上で偶数への丸めが桁上がりするため足さない。
  return ivec4(texelFetch(lightList,ivec2(k&1023,top+(k>>10)),0));
}
void futureCell(ivec2 c,float w,inout vec4 low,inout vec4 mid,inout vec4 high){
  ivec4 t=futureTexel(c.y*${grid.nu}+c.x);
  low+=w*vec4(t&255);
  mid+=w*vec4((t>>8)&255);
  high+=w*vec4(t>>16);
}
// 長方形の敷石の目地。size は辺長、half は目地の半幅、w は投影幅。段ごとに半枚ずらす。
float futureJoint(vec2 p,vec2 size,float halfGap,vec2 w,out vec2 id){
  vec2 r=p/size;
  r.x+=.5*mod(floor(r.y),2.);
  id=floor(r);
  vec2 g=(.5-abs(fract(r)-.5))*size;
  vec2 s=(1.-smoothstep(max(vec2(0.),halfGap-w),halfGap+w,g))*min(vec2(1.),halfGap/w);
  return max(s.x,s.y);
}
// 幅 2*halfWidth の線が投影幅 2*w の中に占める割合。
float futureBand(float offset,float halfWidth,float w){
  return max(0.,min(offset+w,halfWidth)-max(offset-w,-halfWidth))/(2.*w);
}
`
export const futurePaving=`
    // フューチャーライフゾーンの床。246〜341。輪郭は表、敷石と粒は式で描く。
    {
    vec2 futureX=dFdx(P.xz),futureY=dFdy(P.xz);
    // 格納庫の南の黒い舗装の庭と、広場から裏へ抜ける黒い車路。間に白い板石の帯、トイレ側に細い白線。
    // 位置は大阪市の2025年の空中写真（離着陸場と同じ平行移動）、並びは254-4と動画5cysqVELsW8の25秒。黒は離着陸場と同じ値。
    if(!mapped&&!measuredWest&&abs(P.y)<.02&&P.x> -606.&&P.x< -556.&&P.z> -690.&&P.z< -650.){
      vec2 loc=P.xz+vec2(579.94689,680.955632);
      vec2 q=vec2(dot(loc,vec2(-.83082827,-.55652887)),dot(loc,vec2(-.55652887,.83082827)));
      float aa=clamp(.67*max(dp.x,dp.y),.0011,.19);
      float lane=min(5.72-.014*(q.y-3.4)-q.x,min(q.y-(q.x<2.5?3.3:2.45),min(22.5,22.5-.6*(q.x-2.9))-q.y));
      float cover=smoothstep(-aa,aa,lane)*smoothstep(-24.5,-23.,q.x);
      if(cover>0.){
        float grit=noise2(loc*174.3)+.414*noise2(loc*61.4),fine=1.-smoothstep(.005,.024,aa);
        float dust=.897+.124*sampleGrit.r+.056*sampleGrit.b;
        vec3 yard=vec3(.268,.262,.262)*(dust+.64*grit*fine);
        float across=q.y-17.95-.035*(q.x-5.5);
        float joint=(1.-smoothstep(.002,.005+aa,abs(fract(q.x/1.99)-.5)*1.99))*min(1.,.006/aa);
        yard=mix(yard,walkFine*(dust*1.04+.12*grit*fine)*(.94+.1*woodSeed(vec2(floor(q.x/1.99+.5),3.)))*(1.-.4*joint),1.-smoothstep(.45-aa,.45+aa,abs(across)));
        yard=mix(yard,vec3(.728,.735,.735)*dust,(1.-smoothstep(.05-aa,.05+aa,abs(q.y-22.42)))*min(1.,.1/aa)*step(q.x,2.9));
        base=mix(base,yard,cover);
        n=normalize(mix(n,vec3(0.,1.,0.),cover*.929));
        vitrified=mix(vitrified,.128,cover);
        futureSmooth=max(futureSmooth,cover);
      }
    }
    if(!mapped&&!measuredWest&&P.y<.26&&P.y> -.08&&P.x> -874.&&P.x< -580.&&P.z> -734.&&P.z< -262.){
      vec2 loc=P.xz+vec2(579.94689,680.955632);
      const vec2 axisU=vec2(-.83082827,-.55652887),axisD=vec2(-.55652887,.83082827);
      vec2 q=vec2(dot(loc,axisU),dot(loc,axisD));
      vec2 cell=q-vec2(${grid.u0}.,${grid.d0}.);
      float before=clamp(max(futureSmooth,max(chowa,kaze)),0.,1.);
      // 289-0〜4・290-3、06OC95860E。L07南は距離表より先まで洗い出しが続く。
      // 西門座標で設備柵と塀の内側、車道手前の白線まで。出入口の小割は残す。
      float camp=-6.,campBed=-6.;
      if(P.x< -710.&&P.z> -300.&&abs(P.y)<.012){
        vec2 m=gateUV(P.xz,false)*vec2(1.,-1.);
        float edge=73.6+max(0.,.55*(m.x+109.));
        camp=min(min(m.x+134.6,-104.6-m.x),min(m.y-edge,93.35-m.y));
        // ベンチ横。点群で砂利と草が連続する範囲だけを除く。
        vec2 v=m-vec2(-117.7,76.95);
        campBed=min(2.25-length(vec2(.44*v.x,v.y+.12*v.x)),v.y+1.91+.27*v.x);
      }
      bool inGrid=min(cell.x,cell.y)>0.&&cell.x<${grid.nu-1}.&&cell.y<${grid.nd-1}.;
      if(inGrid||camp>0.){
        vec4 low=vec4(0.),mid=vec4(0.),high=vec4(0.);
        if(inGrid){
          ivec2 c=ivec2(cell);
          vec2 f=cell-vec2(c);
          futureCell(c,(1.-f.x)*(1.-f.y),low,mid,high);
          futureCell(c+ivec2(1,0),f.x*(1.-f.y),low,mid,high);
          futureCell(c+ivec2(0,1),(1.-f.x)*f.y,low,mid,high);
          futureCell(c+ivec2(1,1),f.x*f.y,low,mid,high);
        }
        float open=mid.z/255.;
        low=(low-128.)*.04;mid=(mid-128.)*.04;high=(high-128.)*.04;
        // 投影幅。区画の軸ごとに分け、斜めから見た目地だけが先に消えないようにする。
        vec2 w=.54*vec2(abs(dot(futureX,axisU))+abs(dot(futureY,axisU)),abs(dot(futureX,axisD))+abs(dot(futureY,axisD)));
        w=clamp(w,vec2(.0004),vec2(.6));
        float px=clamp(.62*max(dp.x,dp.y),.0009,.6);
        // 場外側には路面色も反射光も足さない。海側の柵は距離表の量子化より手前で止める。
        float edgeDistance=min(low.x,69.9-q.x);
        high.x=max(high.x,campBed);
        // 306-3・307-4。卓に沿う通路は格子補間後に丸くつなぐ。
        if(q.x> -5.&&q.x<7.&&q.y>205.&&q.y<217.){
          vec2 v=q-vec2(.25,209.5);
          float t=clamp(.4*v.x+.8*v.y,0.,3.5);
          float edge=length(v-vec2(.5,1.)*t)-1.3;
          float h=max(0.,1.8-abs(high.x-edge));
          high.x=min(high.x,edge)-h*h/7.2;
        }
        float inside1=smoothstep(0.,2.*px,edgeDistance),plot=smoothstep(-px,px,high.x);
        // 測量済み区画は残す。ただし実在する植込みの上まで舗装していた所は植込みを優先する。
        float own=max(inside1*max(1.-before,plot),smoothstep(0.,2.*px,camp));
        // 都市館とL04の周りの測量済み区画は、目地・溝・砂利の描き込みを残し、灰色の敷材の明るさだけを隣とそろえる。
        float tuned=inside1*before*(1.-plot)*smoothstep(-8.6,-7.,q.x)*smoothstep(3.4,4.6,q.y)*(1.-smoothstep(181.,196.,q.y));
        tuned*=smoothstep(.02,.09,base.b-base.r)*(1.-smoothstep(.62,.86,base.g));
        base=mix(base,base*(futurePale/walkFine),tuned);
        // 294-0・295-4。西ゲートから続く既存の小割も、この区画に入る所では濃淡が穏やかで青みが弱い。割付と目地は残す。
        float southern=(1.-westLay)*chowa*(1.-kaze)*(1.-plot)*inside1*step(-362.2,P.z)*(1.-smoothstep(-342.,-306.,P.z));
        vec3 calm=walkBlock*vec3(1.072,1.05,1.033);
        base=mix(base,calm+(base*vec3(.99,1.,1.04)-calm)*.5,southern);
        // 天空光と照り返しの立体データはこの区画の途中で終わる。範囲外の端の値を使わず、建物と日除けから求めた値を渡す。
        futureZone=smoothstep(0.,.5,edgeDistance)*(1.-smoothstep(-342.,-306.,P.z));
        futureSky=open;
        // 中央の人工芝（arena-verge.js）も同じ模様を読む。芝の上に亀裂状の筋を残さない。
        if(length(P.xz-vec2(-752.03,-401.86))<48.6)sampleGrit=vec3(.4656,.548,.715)*(1.+.13*noise2(q*.83)+.10*noise2(q*2.9));
        // 296-3・297-2・298-1。西の広場の床に敷き直した所にも、測量済みの断続する溝の蓋と丸い蓋を残す。
        if(own>.003||westLay>.003){
          float westMark=0.;
          float fine=1.-smoothstep(.005,.028,px);
          float grit=noise2(q*153.)+.37*noise2(q*54.7);
          // 共通の汚れ模様はひび割れの筋を含むため使わない。会期の床に無い筋を出さず、濃淡だけを置く。
          float stain=noise2(q*1.7)+.6*noise2(q*4.3);
          float dust=.995+.046*stain+.10*noise2(q*17.)*(1.-smoothstep(.02,.10,px));
          // 細粒の洗い出し。くら寿司の前後、海側の通り、店舗の前まで同じ明るい灰色。
          // 281-3・311-3・315。小割より明るい。航空写真の両者の比 1.7 に合わせる。
          // 粒と明るさは隣の床（ext-west-floor.js のなめらかな床）と同じ式。大きな骨材を重ねると、実写278〜280・316〜323に無い茶色い斑と境の線が出る。
          vec3 face=futurePale*1.066*(1.+.12*(texture2D(grain,gateUV(P.xz,false)*vec2(1.,-1.)*.93).r-.466)+.30*(noise2(P.xz*213.)-.5)*fine);
          float polish=.128,pebble=.0;
          float brick=smoothstep(-px,px,mid.x);
          if(brick>0.){
            // 西ゲート前から続く 74.6×299.7mm。原点と段を既存の割と共有する。
            vec2 m=gateUV(P.xz,false)*vec2(1.,-1.)+vec2(5.,-20.5);
            const vec2 across=vec2(.83236,.55424),along=vec2(-.55424,.83236);
            vec2 wm=clamp(.54*vec2(abs(dot(futureX,across))+abs(dot(futureY,across)),abs(dot(futureX,along))+abs(dot(futureY,along))),vec2(.0003),vec2(.33));
            const vec2 size=vec2(.0746,.2997);
            vec2 row=m/size;
            row.y+=.5*mod(floor(row.x),2.);
            vec2 gap=abs(fract(row+.5)-.5)*size;
            vec2 seam=(1.-smoothstep(max(vec2(0.),.0013-wm),.0023+wm,gap))*min(vec2(1.),.0021/wm);
            float wear=textureGrad(grain,m*.93,futureX*.93,futureY*.93).r;
            float near=1.-smoothstep(.012,.063,wm.x);
            float join=smoothstep(-396.,-363.,P.z);
            float tone=.19*(woodSeed(floor(row))-.5)*near;
            // 西ゲート側の既存区画との境（z=-362）では淡い石の割合と肌理を既存の式へ寄せる。
            vec3 stoneTint=vec3(1.021,1.0,.983)*(1.+vec3(.030,-.010,.012)*(woodSeed(floor(row)+vec2(61.,3.))-.5)*near);
            vec3 block=walkBlock*stoneTint*(1.+tone)*mix(.995+.055*stain+.13*noise2(m*61.)*fine,.79+.14*sampleGrit.r+.30*wear,join)*(1.-.46*max(seam.x,seam.y));
            // 遠くでも石の群れの濃淡が残る（298-1・312-1）。
            block*=1.+.10*noise2(m*vec2(1.9,.52))+.07*noise2(m*vec2(.61,.23));
            // 298-1・306-1・308-0。洗い出しへ向かう数mで淡い石の割合が増える。境は石の単位で崩す。
            float ratio=mix(.09+.70*(1.-smoothstep(.2,4.2,mid.x+1.3*noise2(q*.31))),1.,join);
            float pale=mix(step(woodSeed(floor(row)+vec2(17.,7.)),ratio),ratio,smoothstep(.014,.056,wm.x));
            block*=1.+vec3(.138,.127,.112)*pale;
            // 309-2・310-1と空中写真。北の門の前は、東へ続く道（ext-west-floor.js）と同じ石で、色も石ごとの差も同じ式。
            // なめらかな床の際と門の前が淡く、1.5mで中間、2.6mで濃くなる3段。境は石1〜2個の幅。
            if(P.x< -731.&&P.z< -460.){
              float share=woodSeed(floor(row)+vec2(5.,41.)),keep=1.-smoothstep(.022,.082,wm.x);
              float rim=min(mid.x,.8*(-477.-P.z))+.5*(share-.5)*keep,soft=.05+px+.25*(1.-keep);
              float light=.92-.44*smoothstep(-soft,soft,rim-1.5)-.36*smoothstep(-soft,soft,rim-2.6);
              block=walkBlock*(.825+.2*light)*(1.+keep*((share<light*.7?.085:share<light*.7+(1.-light)*.36?-.075:0.)+.07*(woodSeed(floor(row)+vec2(31.,7.))-.5)));
              block*=(1.+.20*(noise2(m*310.)+.5*noise2(m*690.)-.75)*(1.-smoothstep(.0012,.0065,wm.x)))*(1.+.13*(sampleGrit.r-.466)+.16*(wear-.466))*(1.-.40*max(seam.x,seam.y));
            }
            face=mix(face,block,brick);
            polish=mix(polish,.13,brick);
            pebble*=1.-brick;
          }
          // アリーナの園路。10×20cmの馬踏み。横断路と両端は薄紅、縦の通路と外周は灰色。
          // 339-2・340-1。芝の土手の端、黒い塀、黒い棟に囲まれた門前も同じ敷石で、園路よりわずかに明るい。
          vec2 yardAt=P.xz-vec2(-690.4,-375.1);
          float yard=min(min(dot(yardAt,vec2(-.8197,-.5728)),dot(yardAt,vec2(-.542,.8404))),min(dot(P.xz-vec2(-700.3,-361.1),vec2(.5532,-.8330)),dot(P.xz-vec2(-711.4,-368.6),vec2(.837,.547))));
          float court=smoothstep(-px,px,max(mid.y,yard));
          if(court>0.){
            bool north=P.z< -448.9&&P.x> -763.&&P.x< -745.1;
            vec2 id;
            vec2 ww=north?clamp(.54*(abs(futureX)+abs(futureY)),vec2(.0004),vec2(.6)):w;
            float joint=futureJoint(north?P.xz:q,vec2(.2,.1),.0042,ww,id);
            float near=1.-smoothstep(.016,.075,ww.y);
            vec2 stage=P.xz-vec2(-797.72516712,-368.59151510);
            float beam=2.54-abs(dot(stage,vec2(.55595099,-.83121507))-53.08);
            // 南東の外周は339-4・340-1で灰色。薄紅は北西の端だけに残す。
            float ends=min(-799.4-P.x,P.z+428.);
            // 横断路の薄紅は環の内側で終わる。外周と門前は同じ灰色（339-2・340-1）。
            beam=min(beam,49.5-length(P.xz-vec2(-752.03,-401.9)));
            // 横断路より舞台側の縦の道4本、門側の横の道の西寄り、黒い棟へ向かう短い帯も薄紅。ほかは灰色。
            // 協会の実写337・339・340と、大阪市の2025年の空中写真の両方で同じ分かれ方。
            vec2 lane=vec2(dot(stage,vec2(.83121507,.55595099)),dot(stage,vec2(.55595099,-.83121507)));
            float tan1=min(1.7-abs(mod(lane.x+2.75,22.5)-11.25),min(50.6-lane.y,lane.y-(abs(lane.x-19.75)>30.?18.3:26.9)));
            tan1=max(tan1,min(1.7-abs(lane.y-75.9),min(lane.x+27.,44.-lane.x)));
            tan1=max(tan1,min(.95-abs(lane.y-24.35),min(lane.x-58.2,69.-lane.x)));
            float rose=smoothstep(-px,px,max(max(beam,ends),tan1));
            // 日なたの写真では無彩色に近い。日光で暖色へ寄る分を引いておく。
            vec3 paver=mix(mix(vec3(.603,.606,.615),vec3(.618,.621,.640),smoothstep(-px,px,-mid.y)),vec3(.603,.592,.586),rose);
            paver*=(1.+.115*(woodSeed(id+vec2(3.,29.))-.5)*near)*(.993+.05*stain+.17*grit*fine)*(1.-.44*joint);
            // 324-1・324-4。中央の園路の北東の端だけ、大きな板石2列と細い金物の溝2本が通る（幅約0.9m、実写の目の高さから計算）。
            float slabAt=dot(stage,vec2(.55595099,-.83121507))-53.08;
            float slabBand=beam>0.?smoothstep(-px,px,slabAt-1.66):0.;
            if(slabBand>0.){
              float outer=step(2.17,slabAt),run=dot(stage,vec2(.83121507,.55595099))/.6+outer*.37;
              float cut=1.-smoothstep(.004,.004+px,abs(fract(run+.5)-.5)*.6);
              float slot=1.-smoothstep(.009,.009+px,min(abs(slabAt-1.67),abs(slabAt-2.17)));
              vec3 slabTone=vec3(.592,.612,.662)*(1.+.05*(woodSeed(vec2(floor(run),outer+53.))-.5))*(.993+.05*stain+.10*grit*fine);
              slabTone*=1.-.42*cut*.008/(.008+px);
              slabTone=mix(slabTone,vec3(.335,.36,.39),slot*.018/(.018+px));
              paver=mix(paver,slabTone,slabBand);
            }
            face=mix(face,paver,court);
            polish=mix(polish,.09,court);
            pebble*=1.-court;
          }
          // 331-3。門の通路は濃い灰色で、目地が通路の長手に通る。
          float passage=smoothstep(-px,px,high.y);
          if(passage>0.){
            bool north=P.z< -445.;
            vec2 side=north?vec2(.99974142,-.02273975):vec2(.3353,.9421);
            vec2 alongGate=north?vec2(-side.y,side.x):vec2(side.y,-side.x);
            vec2 span=vec2(dot(P.xz,alongGate),dot(P.xz,side));
            float ws=clamp(.54*(abs(dot(futureX,side))+abs(dot(futureY,side))),.0004,.6);
            vec2 id;
            float joint=futureJoint(span,vec2(.298,.0985),.0036,vec2(max(ws,px),ws),id);
            float near=1.-smoothstep(.016,.075,ws);
            vec3 slab=vec3(.625,.622,.638)*(1.+.10*(woodSeed(id+vec2(41.,5.))-.5)*near)*(.993+.05*stain+.15*grit*fine)*(1.-.5*joint);
            face=mix(face,slab,passage);
            polish=mix(polish,.09,passage);
            pebble*=1.-passage;
          }
          // 線状排水・破線・壁際の側溝・蓋。格子が指す1件だけを読む。
          ivec4 near4=inGrid?futureTexel(int(floor(cell.y+.5))*${grid.nu}+int(floor(cell.x+.5))):ivec4(0);
          int lineId=near4.w&255,coverId=(near4.w>>8)&255;
          if(lineId>0){
            vec4 ends=vec4(futureTexel(${lineAt-2}+2*lineId))/20000.-200.;
            ivec4 kind=futureTexel(${lineAt-1}+2*lineId);
            vec2 way=ends.zw-ends.xy;
            float reach=length(way);
            way/=reach;
            vec2 rel=q-ends.xy,cross2=vec2(-way.y,way.x);
            vec2 wayXZ=way.x*axisU+way.y*axisD,crossXZ=cross2.x*axisU+cross2.y*axisD;
            float wl=max(.0006,.5*(abs(dot(futureX,wayXZ))+abs(dot(futureY,wayXZ))));
            float wc=max(.0006,.5*(abs(dot(futureX,crossXZ))+abs(dot(futureY,crossXZ))));
            float along=dot(rel,way),halfWidth=float(kind.x)*.00005;
            float cut=futureBand(dot(rel,cross2),halfWidth,wc);
            cut*=smoothstep(-wl-.004,wl+.004,along)*(1.-smoothstep(reach-wl-.004,reach+wl+.004,along));
            if(kind.y==1)cut*=1.-smoothstep(-wl-.002,wl+.002,abs(mod(along+float(kind.w)*.0001+1.,2.)-1.)-.5);
            vec3 ink=vec3(.135,.138,.152);
            if(kind.y==2){
              // 細い開口が並ぶ溝。近くでは2cmごとの桟、遠くでは平均。
              float slit=smoothstep(.0042,.0066,abs(fract(along/.021)-.5)*.021);
              ink=mix(vec3(.150,.153,.166),vec3(.44,.45,.475),mix(slit,.42,smoothstep(.0012,.0052,wl)));
            }
            if(kind.y==3){
              float bar=smoothstep(.0055,.0085,abs(fract(along/.03)-.5)*.03);
              float rim2=step(halfWidth-.018,abs(dot(rel,cross2)));
              ink=mix(vec3(.46,.475,.505),vec3(.205,.21,.225),max(0.,mix(bar,.5,smoothstep(.004,.016,wl))-rim2));
            }
            face=mix(face,ink,cut);
            westMark=cut;
            pebble*=1.-cut;
          }
          if(coverId>0){
            ivec4 plate=futureTexel(${coverAt-1}+coverId);
            vec2 rel=q-(vec2(plate.xy)/20000.-200.);
            int type=plate.z/100000;
            float size=float(plate.z-type*100000)*.0001;
            bool round2=type!=2&&type!=4;
            float away=round2?length(rel):max(abs(rel.x),abs(rel.y));
            float inside2=1.-smoothstep(size-px,size+px,away);
            if(inside2>0.){
              float lip=1.-smoothstep(.006,.012+px,abs(away-size+.012));
              if(type==1){
                // 白い枠の丸い人孔。内側は周囲と同じ敷材を詰めた蓋。
                float ring=smoothstep(size-.095-px,size-.095+px,away);
                face=mix(face,vec3(.735,.745,.765)*(dust+.12*grit*fine),inside2*ring);
                face*=1.-.45*(1.-smoothstep(.003,.006+px,abs(away-size+.095)))*min(1.,.005/px)*inside2;
              }else{
                vec3 metal=type==0?vec3(.292,.302,.328):type==2?vec3(.468,.482,.512):type==3?vec3(.20,.205,.218):vec3(.335,.345,.365);
                if(type==0||type==2){
                  vec2 knob=abs(fract(rel/.046)-.5);
                  metal*=1.+.20*(smoothstep(.23,.31,max(knob.x,knob.y))-.5)*(1.-smoothstep(.006,.02,px));
                }
                if(type==4)metal*=1.-.50*mix(smoothstep(.0055,.0085,abs(fract(rel.x/.03)-.5)*.03),.5,smoothstep(.004,.016,px));
                metal*=(dust+.10*grit*fine)*(1.-.42*lip*min(1.,.012/px));
                face=mix(face,metal,inside2);
              }
              pebble*=1.-inside2;
              westMark=max(westMark,type==1?inside2*smoothstep(size-.095-px,size-.095+px,away):inside2);
            }
          }
          vec3 westFace=face;
          // 柵の内側の淡い帯と、足場の下の茶色。
          float pale=smoothstep(-px,px,high.z),tan1=smoothstep(-px,px,high.w);
          face=mix(face,vec3(.617,.620,.627)*(dust+.29*grit*fine),pale);
          face=mix(face,vec3(.545,.437,.352)*(dust+.12*noise2(q*7.3)+.52*grit*fine),tan1);
          // 土手の人工芝は中央の芝と同じ材。柵の外は刈った芝の縁と低木の地面。
          float turf=smoothstep(-px,px,low.y),verge=smoothstep(-px,px,low.z+.03*noise2(q*9.7)*(1.-smoothstep(.03,.2,px)));
          float planted=plot;
          float green=max(turf,max(verge,planted));
          if(green>0.){
            float strand=textureGrad(grass,q*.63,futureX*.63,futureY*.63).g-.379;
            float blade=textureGrad(grass,q.yx*.41,futureX*.41,futureY*.41).g-.379;
            vec3 lawn=vec3(.355,.432,.198)*${pile('q','px')}*(1.+.35*strand);
            vec3 rough=vec3(.302,.352,.158)*(1.+1.18*blade+.23*noise2(q*2.1)+.21*noise2(q*.53));
            // 生垣の根元に土が見える側。柵へ近いほど陰る。
            float root=smoothstep(.55,1.5,low.z);
            vec3 soil=vec3(.415,.385,.360)*(1.+.42*grit*fine+.30*noise2(q*3.7));
            rough=mix(rough,soil,.52*root*smoothstep(-.18,.34,noise2(q*1.7)));
            face=mix(face,rough,verge);
            face=mix(face,lawn,turf);
            // 植込み。外周の約35cmは砂利の見切り、内側は草と腐葉土。
            float inner=smoothstep(.31,.43,high.x+.06*noise2(q*6.1));
            vec3 bark=vec3(.468,.402,.386)*(1.+.24*noise2(q*31.)*(1.-smoothstep(.01,.06,px))+.44*grit*fine);
            vec3 thicket=mix(soil,vec3(.369,.432,.156)*(1.+1.24*blade+.26*noise2(q*1.9)),smoothstep(-.32,.10,noise2(q*1.3)+.42*(blade+.05)));
            face=mix(face,mix(bark,thicket,inner),planted);
            polish*=1.-green;
            pebble*=1.-green;
          }
          base=mix(base,face,own);
          base=mix(base,westFace,westMark*westLay*(1.-plot));
          n=normalize(mix(n,vec3(0.,1.,0.),own*.94));
          vitrified=mix(vitrified,polish,own);
          futureSmooth=max(futureSmooth,own);
          if(pebble>.02&&P.y<.08)washAggregate(base,n,P.xz,pebble*own,max(dp.x,dp.y),rain);
        }
      }
    }
    }
`
