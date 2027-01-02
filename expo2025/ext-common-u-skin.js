// 写真を貼った面を、実物の素材の形へ置き換える共通部品（担当U）。
// skinMaterial: 画像を使わない外装の材質。種類は skin、寸法はすべてm。
// reskin: 既存の棟の写真の三角形の上に、同じ位置で寸法つきの面を張る。元の三角形は変えない。
import * as T from './lib/three.module.min.js'

// 値は頂点属性 skin.x に入る。a,b,c は種類ごとの寸法。
export const skin={
 paint:0,     // 平らな塗装、見切り
 gabion:1,    // 蛇籠。a=石の大きさ、b=網の目、c=段の高さ
 membrane:2,  // 張った膜。a=継ぎ目の間隔（uに直交）
 seam:3,      // 立てはぜ葺き。a=はぜの間隔
 wave:4,      // 縦の波板。a=山の間隔、b=透け具合0〜1、c=縦枠の間隔（0で無し）
 panel:5,     // 目地で割った板。a=幅、b=高さ、c=目地の幅（負なら、壁より淡い詰め物の目地）
 lace:6,      // 膜の縁の編み上げ紐。a=紐の間隔、b=帯の高さ
 concrete:7,  // 打ち放し。a=型枠の幅、b=高さ
 slat:8,      // 縦の格子、羽板。a=間隔、b=板の幅の割合。横はUを入れ替える
 glass:9,     // 枠つきの硝子。a=幅、b=高さ、c=枠の幅
 plaster:10,  // 塗り壁、吹き付け。a=粒の大きさ
 brick:11,    // 煉瓦、石張り。a=長さ、b=高さ、c=目地の幅
 window:12,   // 引き違いの窓1つ。a=幅、b=高さ、c=障子の枚数（負なら日よけを下ろした窓）。rects で壁に切り込んで使う
 door:13,     // 戸1つ。a=幅、b=高さ、c=枚数。rects で壁に切り込んで使う
 ivy:14,      // 蔦の這う壁。a=葉の大きさ、b=覆う割合0〜1。地の色はcolor
 wood:16,     // 木の材と板。木目は縦に流れる。a=板の幅（0なら1本の材）
 prefab:15,   // 仮設棟の壁。a=柱の間隔、b=壁の高さ、c=筋交いの割合0〜1。柱は濃い灰色
 rosette:17   // 円い硝子屋根の格子。uvは中心からの長さ(m)。a=硝子の半径、b=放射の数、c=輪の間隔。硝子の色はcolor、桟と縁は淡い灰
}

const head=`
varying vec4 vSkin;
float uh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 uh2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float un(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(uh(i),uh(i+vec2(1.,0.)),f.x),mix(uh(i+vec2(0.,1.)),uh(i+1.),f.x),f.y);}
// 周期1、幅wの線が画素に占める割合。遠くでは面積の平均に落ち着き、ちらつかない。
float uLine(float x,float w,float fw){
  fw=max(fw,.0005);x+=.5*w;
  float a=x-.5*fw,b=x+.5*fw;
  return clamp((floor(b)*w+min(fract(b),w)-floor(a)*w-min(fract(a),w))/fw,0.,1.);
}
// 0からwまでの帯が画素に占める割合
float uBox(float x,float w,float fw){fw=max(fw,.0005);return clamp((min(w,x+.5*fw)-max(0.,x-.5*fw))/fw,0.,1.);}
// 石の層。xy=石の面の傾き、z=すき間からの高さ、w=石の番号の乱数
vec4 uStone(vec2 q){
  vec2 c=floor(q),f=fract(q);float a=9.,b=9.;vec2 da=vec2(0.),id=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(float(x),float(y)),h=uh2(c+o);
    vec2 d=o+.12+.76*h-f;
    // 石ごとに向きの違う、角のある形にする。
    float t=h.x*6.283;vec2 e=vec2(cos(t),sin(t));
    vec2 g=vec2(dot(d,e)*.86,dot(d,vec2(-e.y,e.x))*1.16)*(.86+.34*h.y);
    float m=mix(length(g),max(abs(g.x)*1.02+abs(g.y)*.34,abs(g.y)*1.06+abs(g.x)*.3),.42);
    if(m<a){b=a;a=m;da=d;id=c+o;}else b=min(b,m);
  }
  vec2 k=uh2(id+17.3)-.5;
  return vec4(k*.9-da*1.25,b-a,uh(id+4.7));
}
void main(){`

const body=`
  {
  float uK=floor(vSkin.x+.5);
  vec2 dU=dFdx(U),dV=dFdy(U);
  vec2 fw=max(abs(dU)+abs(dV),vec2(1e-5));
  float det=dU.x*dV.y-dV.x*dU.y;
  det=abs(det)<1e-12?1e-12:det;
  vec3 pX=dFdx(P),pY=dFdy(P);
  vec3 tu=(pX*dV.y-pY*dU.y)/det,tv=(pY*dU.x-pX*dV.x)/det;
  tu/=max(length(tu),1e-5);tv/=max(length(tv),1e-5);
  vec3 N=n;
  float dn=max(dot(view,N),.12);
  vec2 slant=vec2(dot(view,tu),dot(view,tv))/dn;
  float ls=dot(sun,N);
  vec2 shad=ls>.03?vec2(dot(sun,tu),dot(sun,tv))/max(ls,.18):vec2(0.);
  if(uK==1.){
    float s=vSkin.y,m=vSkin.z,tier=vSkin.w;
    // 網から石まで約3cm奥。目の位置で石がずれて見える。
    float px=max(fw.x,fw.y);
    float near=1.-smoothstep(.10,.55,px/s);
    vec2 q=(U-slant*.035)/s;
    vec3 stone=vec3(0.);float open=1.;
    if(near>0.){
      // 大小の石を混ぜる。小さい石は大きい石のすき間にだけのぞく。
      vec4 A=uStone(q*vec2(.82,1.)),B=uStone(q*2.1+31.7);
      float gapA=smoothstep(.06,.24,A.z);
      vec4 R=gapA>.35?A:vec4(B.xy,B.z*.6,B.w);
      float deep=gapA>.35?1.:.42;
      float ed=smoothstep(.02,.34,R.z);
      float grit=un(U*95.)*.6+un(U*240.)*.4;
      vec3 sn=normalize(N+(tu*R.x+tv*R.y)*.95+(tu*(un(U*70.)-.5)+tv*(un(U*70.+9.)-.5))*.35);
      N=normalize(mix(N,sn,near));
      // 溶融スラグの黒と、混じる灰色、わずかな赤茶。
      float w=R.w;
      vec3 c=mix(vec3(.082,.086,.097),vec3(.235,.243,.258),w*w);
      c=mix(c,vec3(.20,.178,.150),step(.94,fract(w*7.31))*.6);
      c*=.62+.76*grit;
      open=mix(.16,1.,ed)*deep;
      stone=c*open;
    }
    vec3 far=vec3(.092,.096,.104)*(.86+.28*un(U*2.3));
    base=mix(far,stone,near)*col/vec3(.5);
    occ*=mix(1.,.55+.45*open,near);
    // 網。細い線は両方向m間隔、段の境の太い鋼材、約1mの縦の継ぎ目。
    float thin=.0052/m;
    vec2 g=U/m;
    float wire=max(uLine(g.x,thin,fw.x/m),uLine(g.y,thin,fw.y/m));
    // 段の境は二重の線を巻き線で綴じる。縦の継ぎ目は暗いすき間の両脇に線が立つ。
    float coil=.0045*sin(U.x*6.2832/.042)*(1.-smoothstep(.2,.6,fw.x/.042));
    float bars=max(uLine((U.y+coil)/tier,.014/tier,fw.y/tier),max(uLine(U.x+.016,.007,fw.x),uLine(U.x-.016,.007,fw.x)));
    base*=1.-.75*uLine(U.x,.034,fw.x);
    // 網と段の影が石に落ちる。
    vec2 sU=U+shad*.03-slant*.035;
    float shadow=max(uLine(sU.x/m,thin*1.5,fw.x/m*1.5),uLine(sU.y/m,thin*1.5,fw.y/m*1.5));
    shadow=max(shadow,max(uLine(sU.y/tier,.02/tier,fw.y/tier*1.5),uLine(sU.x,.018,fw.x*1.5)));
    base*=1.-.55*shadow*step(.03,ls);
    float metal=max(wire,bars);
    vec3 zinc=vec3(.27,.282,.295)*(.8+.35*un(U*vec2(40.,40.)));
    base=mix(base,zinc,metal*.9);
    N=normalize(mix(N,n,metal));
    gloss=mix(.06,.3,metal);
  }else if(uK==2.){
    float w=vSkin.y;
    // 重ねて溶着した継ぎ目。帯の両端に細い影の線が出る。
    float band=uLine(U.x/w,.055/w,fw.x/w),lip=uLine((U.x+.031)/w,.006/w,fw.x/w)+uLine((U.x-.031)/w,.006/w,fw.x/w);
    base=col*(.985+.022*(uh(vec2(floor(U.x/w+.5),3.7))-.5)*(1.-smoothstep(.25,.8,fw.x/w))+.012*(un(U*7.)-.5));
    base*=1.+.035*band-.20*lip;
    // 継ぎ目の間で膜がわずかにたるむ。
    float x=fract(U.x/w)-.5;
    N=normalize(N+tu*x*.045);
    // 雨だれと埃。継ぎ目の際にたまる。
    base*=1.-.09*smoothstep(.42,.5,abs(x))*un(U*vec2(3.,1.1));
    // 大きなまだらは、ぼやけた写真に見える（本人の指摘、2026-12-31）。埃は継ぎ目に沿う細い筋だけにする。
    base*=1.-.075*smoothstep(.45,.5,abs(x))*un(vec2(U.x*34.,U.y*.55))*(1.-smoothstep(.012,.05,fw.x));
    gloss=.10;
  }else if(uK==3.){
    float p=vSkin.y,x=U.x/p,f=fw.x/p;
    float w=.016/p,rib=uLine(x,w,f);
    float lit=dot(sun,tu)>0.?1.:-1.;
    float sh=uLine(x+lit*w*1.15,w*(.7+1.1*min(length(shad),2.5)),f)*step(.03,ls);
    base=col*(.98+.04*uh(vec2(floor(x+.5),floor(U.y/5.4))))*(.98+.04*un(U*vec2(1.2,.35)));
    base*=1.-.46*sh*(1.-rib);
    base=mix(base,col*1.22,rib*.75);
    base*=1.-.22*uLine(U.y/5.4,.012/5.4,fw.y/5.4);
    // 平らな部分のゆるい波打ち。
    N=normalize(N+tu*(un(vec2(floor(x+.5)*3.1,U.y*.8))-.5)*.035);
    gloss=.24;
  }else if(uK==4.){
    float p=vSkin.y,x=U.x/p,f=fw.x/p,k=1.-smoothstep(.25,.75,f);
    float a=cos(x*6.2832)*k;
    N=normalize(N+tu*a*.62);
    base=col*(1.+.10*sin(x*6.2832)*k)*(.95+.08*un(U*vec2(1.6,.3)));
    float fix=uLine(U.y/.9,.010/.9,fw.y/.9)*step(.65,fract(x+.25));
    base*=1.-.16*fix;
    base+=base*vSkin.z*vec3(.22,.25,.27)*(1.-after);
    gloss=.30;
    // 枠。間隔cごとの縦の細い金物。
    if(vSkin.w>.01){float fr=uLine(U.x/vSkin.w,.045/vSkin.w,fw.x/vSkin.w);base=mix(base,vec3(.30,.315,.33),fr);N=normalize(mix(N,n,fr));}
  }else if(uK==5.){
    float a=vSkin.y,b=vSkin.z,j=abs(vSkin.w);
    vec2 g=U/vec2(a,b),f=fw/vec2(a,b),id=floor(g+.0);
    float joint=max(uLine(g.x,j/a,f.x),uLine(g.y,j/b,f.y));
    vec2 sU=U+shad*.006;
    float lip=max(uLine(sU.x/a,j/a,f.x),uLine(sU.y/b,j/b,f.y));
    base=col*(.965+.07*uh(id+3.1))*(.97+.06*un(U*vec2(2.1,.6)));
    vec2 e=fract(g)-.5;
    N=normalize(N+(tu*(uh(id)-.5)+tv*(uh(id+7.)-.5))*.02+(tu*e.x+tv*e.y)*.012);
    base*=1.-.16*max(0.,lip-joint);
    base=mix(base,col*(vSkin.w<0.?1.28:.20),joint*.9);
    gloss=.20;
  }else if(uK==6.){
    // 膜の縁。上は巻き込んだ膜、下の陰に鳩目と細い紐がのぞく。
    float p=vSkin.y,h=vSkin.z,y=U.y/h,x=U.x/p;
    float away=smoothstep(.12,.5,fw.x/p);
    float zig=abs(fract(x)-.5)*2.;
    float cord=1.-smoothstep(.0,1.2*fw.y/h+.03,abs(y-(.22+.30*zig))-.02);
    float roll=smoothstep(.50,.56,y);
    base=col*(.94+.08*un(U*5.))*mix(.50,1.,roll);
    base=mix(base,col*.86,mix(cord,.14,away)*(1.-roll));
    N=normalize(N+tv*(y-.78)*1.6*roll);
    gloss=.12;
  }else if(uK==7.){
    float a=vSkin.y,b=vSkin.z;
    vec2 g=U/vec2(a,b),f=fw/vec2(a,b),id=floor(g);
    float joint=max(uLine(g.x,.006/a,f.x),uLine(g.y,.006/b,f.y));
    vec2 h=abs(fract(U/vec2(a,b)*vec2(2.,2.))-.5)*vec2(a,b)*.5;
    float hole=1.-smoothstep(.013,.013+max(fw.x,fw.y),length(h));
    float cloud=un(U*4.1)*.35+un(U*17.)*.65;
    base=col*(.91+.16*cloud)*(.96+.08*uh(id));
    base*=1.-.35*joint;base=mix(base,col*.32,hole*.85);
    base*=1.-.12*smoothstep(.5,.9,un(vec2(U.x*6.,U.y*.35)));
    N=normalize(N+(tu*(un(U*28.)-.5)+tv*(un(U*28.+5.)-.5))*.05*(1.-smoothstep(.01,.05,fw.x)));
    gloss=.07;
  }else if(uK==8.){
    float p=vSkin.y,w=vSkin.z,d=max(vSkin.w,.001),x=U.x/p,f=fw.x/p;
    // 溝の底は目の向きと光の向きで隠れる。
    float s=abs(slant.x)*d/p,c=abs(shad.x)*d/p;
    float face=uLine(x,w,f);
    float side=clamp(uLine(x-.5*sign(slant.x)*min(s,1.-w),w+min(s,1.-w),f)-face,0.,1.);
    float floorLit=clamp(1.-w-min(s,1.-w)-min(c,1.),0.,1.)/max(.001,1.-w);
    vec3 wood=col*(.86+.26*uh(vec2(floor(x+.5),2.)))*(.88+.22*un(vec2(U.x*60.,U.y*2.4)));
    base=wood*face+wood*.62*side+col*mix(.10,.34,floorLit)*(1.-face-side);
    occ*=mix(.62,1.,face);
    gloss=.09;
  }else if(uK==9.){
    float a=vSkin.y,b=vSkin.z,j=vSkin.w;
    vec2 g=U/vec2(a,b),f=fw/vec2(a,b),id=floor(g);
    float frame=max(uLine(g.x,j/a,f.x),uLine(g.y,j/b,f.y));
    base=mix(vec3(.028,.034,.040),col,frame);
    vec3 gn=normalize(N+(tu*(uh(id)-.5)+tv*(uh(id+5.)-.5))*.012);
    N=mix(gn,n,frame);gloss=mix(.92,.2,frame);
  }else if(uK==10.){
    float s=max(vSkin.y,.0015),k=1.-smoothstep(.2,.9,max(fw.x,fw.y)/s);
    base=col*(.985+.03*un(U*6.3))*(1.+(un(U/s)-.5)*.22*k);
    N=normalize(N+(tu*(un(U/s+1.7)-.5)+tv*(un(U/s+8.1)-.5))*.30*k);
    gloss=.04;
  }else if(uK==11.){
    float a=vSkin.y,b=vSkin.z,j=vSkin.w;
    float row=floor(U.y/b);
    vec2 g=vec2(U.x/a+.5*mod(row,2.),U.y/b),f=fw/vec2(a,b),id=vec2(floor(g.x),row);
    float joint=max(uLine(g.x,j/a,f.x),uLine(g.y,j/b,f.y));
    base=col*(.76+.48*uh(id))*(.92+.16*un(U*60.));
    base=mix(base,vec3(dot(col,vec3(.333)))*1.02,joint);
    N=normalize(N+(tu*(uh(id+2.)-.5)+tv*(uh(id+9.)-.5))*.07);
    gloss=.06;
  }else if(uK==12.||uK==13.){
    // 壁から奥まった窓と戸。見込みの面と影は、目の向きと日の向きから出す。
    float w=vSkin.y,h=vSkin.z,c=max(abs(vSkin.w),1.),pane=w/c,d=uK==12.?.075:.05;
    vec2 q=U-slant*d,s=q+shad*d;
    float inside=uBox(q.x,w,fw.x)*uBox(q.y,h,fw.y),lit=mix(1.,uBox(s.x,w,fw.x+.01)*uBox(s.y,h,fw.y+.01),step(.03,ls));
    float edge=1.-uBox(q.x-.045,w-.09,fw.x)*uBox(q.y-.045,h-.09,fw.y);
    float x=q.x/pane,id=floor(x);
    if(uK==12.){
      // 障子は前後にずれるので、召し合わせの框は片側に影を持つ。
      float stile=uLine(x,.05/pane,fw.x/pane),frame=max(edge,stile);
      float drop=uLine((q.x-.04)/pane,.03/pane,fw.x/pane)*(1.-frame);
      vec3 pan=vSkin.w<0.?vec3(.42,.42,.40)*(.93+.07*step(.5,fract(q.y/.025))):mix(vec3(.022,.027,.031),vec3(.060,.068,.074),smoothstep(0.,h,q.y)*.6+.4*un(q*1.7+id));
      base=mix(pan*(1.-.45*drop),col,frame);
      N=normalize(N+(tu*(uh(vec2(id,3.))-.5)+tv*(uh(vec2(id,8.))-.5))*.014*(1.-frame));
      gloss=mix(vSkin.w<0.?.55:.9,.22,frame);
    }else{
      float seam=max(uLine(x,.012/pane,fw.x/pane),1.-uBox(q.x-.05,w-.1,fw.x)*uBox(q.y-.012,h-.062,fw.y));
      vec2 k=vec2(abs(fract(x)-(c>1.&&mod(id,2.)<.5?.88:.12))*pane,abs(q.y-1.02));
      float knob=(1.-smoothstep(.018,.018+max(fw.x,.003),k.x))*(1.-smoothstep(.10,.10+max(fw.y,.003),k.y));
      base=mix(col*(.95+.08*un(U*vec2(1.3,.6))),col*.30,seam*.8);
      base=mix(base,vec3(.34,.345,.35),knob);gloss=mix(.2,.5,knob);
    }
    base=mix(col*.55,base*mix(.55,1.,lit),inside);
    occ*=mix(.6,1.,inside);
  }else if(uK==14.){
    float s=vSkin.y,cover=vSkin.z,px=max(fw.x,fw.y)/s,near=1.-smoothstep(.25,.9,px);
    float body=un(U*vec2(.55,.8)+3.)*.55+un(U*vec2(1.7,2.1))*.30+un(U*5.1)*.15;
    float dense=smoothstep(1.-cover-.10,1.-cover+.16,body);
    vec3 wall=col*(.90+.14*un(U*1.7))*(.93+.1*un(vec2(U.x*7.,U.y*.6)));
    // 奥の葉は暗く、手前の葉は葉先が下を向く。
    vec3 leaf=vec3(.082,.125,.047)*(.75+.5*un(U*1.3));float hit=dense*.86;
    if(near>0.){
      float best=0.;vec3 pick=vec3(0.),tilt=vec3(0.);
      for(int k=0;k<3;k++){
        float dep=.02+.035*float(2-k);
        vec2 q=(U-slant*dep)/s+vec2(float(k)*.37,float(k)*.61),i=floor(q);
        for(int y=0;y<=1;y++)for(int x=-1;x<=1;x++){
          vec2 j=i+vec2(float(x),float(y)),h=uh2(j+float(k)*31.);
          vec2 d=q-j-vec2(.5,.1)-(h-.5)*.8;float t=(h.x-.5)*1.8,ct=cos(t),st=sin(t);d=vec2(d.x*ct-d.y*st,d.x*st+d.y*ct);
          float yy=d.y+.42,wd=.40*sqrt(clamp(yy*1.6,0.,1.))*(1.-smoothstep(.25,1.,yy))+.02;
          float in1=(1.-smoothstep(wd-.02,wd+max(px,.02),abs(d.x)))*step(0.,yy)*step(yy,.95);
          float grow=step(1.-dense*.93,uh(j+float(k)*7.3+2.));
          if(in1*grow>.5){best=1.;pick=mix(vec3(.060,.102,.034),vec3(.175,.245,.085),h.y)*(.45+.275*float(k))*(1.-.25*(1.-smoothstep(.0,.05,abs(d.x))));tilt=tu*(h.x-.5+d.x)*1.1+tv*(h.y*.5+.15);}
        }
      }
      leaf=mix(leaf,pick,near*best);hit=mix(hit,best,near);
      N=normalize(N+tilt*best*near);
      occ*=mix(1.,.72,near*dense*(1.-best));
    }
    base=mix(wall*(1.-.35*dense),leaf,hit);
    gloss=mix(.05,.16,hit);
  }else if(uK==15.){
    float a=vSkin.y,h=vSkin.z,x=U.x/a,f=fw.x/a;
    float post=uLine(x,.085/a,f),rail=max(uBox(U.y,.10,fw.y),uBox(U.y-h+.09,.09,fw.y));
    float mid=uLine((U.y-1.18)/9.,.006/9.,fw.y/9.);
    vec2 c=vec2(fract(x),U.y/h);float on=step(uh(vec2(floor(x),4.)),vSkin.w);
    float k=.011/a,d=max(1.-smoothstep(k,k+f*1.3,abs(c.x-c.y)),1.-smoothstep(k,k+f*1.3,abs(1.-c.x-c.y)))*on*(1.-smoothstep(.02,.12,f));
    base=col*(.965+.05*uh(vec2(floor(x),1.)))*(.97+.05*un(U*vec2(1.7,.5)));
    base*=1.-.5*mid;base*=1.-.30*uLine(x-(sign(dot(shad,vec2(1.,0.)))*.06)/a,.05/a,f)*step(.03,ls);
    base=mix(base,vec3(.30,.305,.31),d*.8);
    float dark=max(post,rail);
    base=mix(base,vec3(.052,.058,.068)*(1.+.3*uLine((U.x-.02)/a,.03/a,f)),dark);
    N=normalize(N+tu*(fract(x)-.5)*.02);gloss=mix(.16,.25,dark);
  }else if(uK==16.){
    // 木目は縦（U.y）に流れる。板幅が0なら1本の材として見る。
    float w=vSkin.y>0.?vSkin.y:.24,x=U.x/w,id=floor(x),far=smoothstep(.003,.03,fw.x);
    float g=un(vec2(U.x*150.,U.y*2.1)+id*17.)*.55+un(vec2(U.x*46.,U.y*.6)+id*9.)*.45;
    base=col*(.87+.26*uh(vec2(id,floor(U.y/3.6+uh(vec2(id,2.))))))*mix(.80+.40*g,1.,far);
    base*=1.-.5*uLine(x,.006/w,fw.x/w)*step(.001,vSkin.y);
    N=normalize(N+tu*(g-.5)*.12*(1.-far));gloss=.14;
  }else if(uK==17.){
    float r=length(U),n0=vSkin.z,t=atan(U.y,U.x)/6.2832*n0,f=max(fw.x,fw.y),R=vSkin.y;
    float w=.15,ring=uLine(r/vSkin.w,w/vSkin.w,f/vSkin.w);
    float ray=abs(fract(t+.5)-.5)/n0*6.2832*r;
    float bar=max(ring,1.-smoothstep(w*.5-f*.5,w*.5+f*.5,ray)),cap=1.-smoothstep(.72-f,.72+f,r),rim=smoothstep(R-f*.5,R+f*.5,r);
    bar=max(max(bar,cap),rim);
    base=mix(col*(.93+.14*uh(vec2(floor(t),floor(r/vSkin.w)))),vec3(.60,.585,.55),bar);
    gloss=mix(.5,.16,bar);
  }else{
    base=col*(.97+.06*un(U*2.));gloss=.18;
  }
  n=normalize(N);
  }
  float lambert=sat(dot(n,sun));`

const made=new WeakMap()
// glow: 夜の照明など、光の計算の後に足す式（result へ加算）。省けば共用の1つを返す。
export function skinMaterial(light,glow=''){
 if(!glow&&made.has(light))return made.get(light)
 const mat=dress(light.material(10,null,[1,1,1],true),glow)
 if(!glow)made.set(light,mat)
 return mat
}
// 館の外壁と同じ夜の照明（facadeLight）を受ける塗り。上の共用の材質は館の番号を持たず、夜に照明が当たらない。
// 館の番号は面ごとの venue で渡す（reskin が元の面から写す）。区画の番号は付けず、式の種類を1つにとどめる。
const lit=new WeakMap()
export function litMaterial(light){
 if(!lit.has(light))lit.set(light,dress(light.material(0,null,[1,1,1],true,true),''))
 return lit.get(light)
}
function dress(mat,glow){
 mat.vertexShader=mat.vertexShader.replace('void main(){','attribute vec4 skin;\nvarying vec4 vSkin;\nvoid main(){\n  vSkin=skin;')
 const old=mat.fragmentShader
 mat.fragmentShader=old.replace('void main(){',()=>head).replace('  float lambert=sat(dot(n,sun));',()=>body)
 // 元の写真の面と同じ奥行きに重ねるので、わずかに手前へ寄せる。Factorを大きくすると、真上から見た壁の頂が屋根を突き抜けて線に見える。
 mat.side=T.DoubleSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-.1;mat.polygonOffsetUnits=-8
 if(glow)mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',()=>glow+'\n  if(any(isnan(result))')
 return mat
}

// 面を集めて1つのメッシュにする。p は [X,Y,Z]、uv はm、s は {kind,color,a,b,c}
export function sheet(){
 const pos=[],uv=[],col=[],sk=[],nor=[]
 const tri=(A,B,C,ua,ub,uc,s,n)=>{
  if(!n){const e=B.map((v,i)=>v-A[i]),f=C.map((v,i)=>v-A[i]);n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l)}
  const N=Array.isArray(n[0])?n:[n,n,n]
  ;[A,B,C].forEach((p,i)=>{pos.push(...p);uv.push(...[ua,ub,uc][i]);col.push(...s.color);sk.push(s.kind,s.a||0,s.b||0,s.c||0);nor.push(...N[i])})
 }
 return {tri,
  quad(A,B,C,D,ua,ub,uc,ud,s){tri(A,B,C,ua,ub,uc,s);tri(A,C,D,ua,uc,ud,s)},
  get count(){return pos.length/9},
  mesh(light,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setAttribute('skin',new T.Float32BufferAttribute(sk,4))
   g.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
   const m=new T.Mesh(g,skinMaterial(light));m.name=name
   return m
  }}
}

// 測量の壁は、同じ平らな面でも三角形ごとに向きが0.1度前後ずれる。会場の原点から数百m離れると、継ぎ目が1m以上食い違う。
// 同じ面（向きの差5度以内、面からの距離0.5m以内、横に30m以内）の三角形は、一番大きい三角形の向きにそろえる。
// shift で継ぎ目の位置を決めてある面と、測ったとおり平らな面は変わらない。
function level(faces){
 const list=faces.filter(f=>!f.u&&!(f.s.frame?.shift)&&Math.hypot(f.n[0],f.n[2])>.5).map(f=>{
  const l=Math.hypot(f.n[0],f.n[2]);return {f,x:f.n[0]/l,z:f.n[2]/l,cx:(f.P[0][0]+f.P[1][0]+f.P[2][0])/3,cz:(f.P[0][2]+f.P[1][2]+f.P[2][2])/3,a:f.area}
 }).sort((p,q)=>q.a-p.a)
 const lead=new Map(),size=12
 for(const t of list){
  const gx=Math.floor(t.cx/size),gz=Math.floor(t.cz/size);let hit=null
  for(const i of [0,-1,1,-2,2]){for(const j of [0,-1,1,-2,2]){
   for(const o of lead.get((gx+i)*10000+gz+j)||[]){
    if(o.x*t.x+o.z*t.z<.9962||Math.abs((t.cx-o.cx)*o.x+(t.cz-o.cz)*o.z)>.5)continue
    hit=o;break
   }
   if(hit)break
  }if(hit)break}
  if(hit)t.f.flat=[hit.x,0,hit.z]
  else{const k=gx*10000+gz;if(!lead.has(k))lead.set(k,[]);lead.get(k).push(t)}
 }
}
// 三角形の中の長さの取り方。
// cyl: 円い壁（中心x,z、半径r）。wall: 平らな壁。plan: 屋根（angle=継ぎ目に直交する向き）。
function coords(P,n,f){
 if(f?.type==='cyl'){
  const a=P.map(p=>Math.atan2(p[2]-f.z,p[0]-f.x))
  for(let i=1;i<3;i++){if(a[i]-a[0]>Math.PI)a[i]-=2*Math.PI;if(a[i]-a[0]<-Math.PI)a[i]+=2*Math.PI}
  return P.map((p,i)=>[a[i]*f.r,p[1]])
 }
 if(f?.type==='plan'){
  const c=Math.cos(f.angle),s=Math.sin(f.angle)
  // 流れの方向は勾配の分だけ伸ばす。
  const g=1/Math.max(.35,Math.abs(n[1]))
  return P.map(p=>[p[0]*c+p[2]*s+(f.shift||0),(-p[0]*s+p[2]*c)*g])
 }
 const l=Math.hypot(n[0],n[2])||1,t=[-n[2]/l,n[0]/l]
 return P.map(p=>[p[0]*t[0]+p[2]*t[1]+(f?.shift||0),p[1]-(f?.base||0)])
}

// 1つの面を高さで切り分ける。cut:[高さ, 上側の仕上げ]。上側の仕上げにもcutを書ける
function clip(P,u,s){
 const [h,over]=s.cut,parts=[]
 for(const [sign,spec] of [[1,over],[-1,s]]){
  const q=[]
  for(let i=0;i<3;i++){
   const a=P[i],b=P[(i+1)%3],c=u[i],d=u[(i+1)%3],x=sign*(a[1]-h),y=sign*(b[1]-h)
   if(x>=0)q.push([a,c])
   if(x*y<0){const t=x/(x-y),m=(e,f)=>e.map((v,k)=>v+(f[k]-v)*t);q.push([m(a,b),m(c,d)])}
  }
  for(let i=2;i<q.length;i++){
   const T=[q[0],q[i-1],q[i]]
   if(spec.cut&&spec!==s)parts.push(...clip(T.map(v=>v[0]),T.map(v=>v[1]),spec))
   else parts.push([{...spec,cut:null},T])
  }
 }
 return parts
}

const half=(q,k,h,sign)=>{
 const o=[]
 q.forEach((a,i)=>{
  const b=q[(i+1)%q.length],x=sign*(a[1][k]-h),y=sign*(b[1][k]-h)
  if(x>=0)o.push(a)
  if(x*y<0){const t=x/(x-y);o.push([a[0].map((v,j)=>v+(b[0][j]-v)*t),a[1].map((v,j)=>v+(b[1][j]-v)*t)])}
 })
 return o
}
// 壁へ窓や戸を切り込む。rects:[[左,下,右,上,仕上げ],...]（面の座標、m）。切り込んだ面の座標は左下が0になる。
function carve(P,u,s){
 const parts=[],plain={...s,rects:null};let rest=[P.map((a,i)=>[a,u[i]])]
 for(const [l,b,r,t,spec] of s.rects)rest=rest.flatMap(q=>{
  const out=[]
  for(const [k,h,sign] of [[0,l,1],[0,r,-1],[1,b,1],[1,t,-1]]){if(q.length<3)break;out.push(half(q,k,h,-sign));q=half(q,k,h,sign)}
  if(q.length>2&&spec)parts.push([{a:r-l,b:t-b,...spec},q.map(([a,c])=>[a,[c[0]-l,c[1]-b]])])
  return out.filter(v=>v.length>2)
 })
 for(const q of rest)for(let i=2;i<q.length;i++){
  const T=[q[0],q[i-1],q[i]]
  if(plain.cut)parts.push(...clip(T.map(v=>v[0]),T.map(v=>v[1]),plain));else parts.push([plain,T])
 }
 return parts
}

const kept=new WeakMap()
// 切り分けた面は奥行きが元の面と僅かにずれ、下の写真が三角に覗くので、4mm浮かせる
function lay(k,owner,t,{P,u,s,n,N}){
 for(const [part,w] of s.rects?carve(P,u,s):s.cut?clip(P,u,s):[[s,P.map((a,i)=>[a,u[i]])]])
  if(!(part.kind<0))for(let i=2;i<w.length;i++){const o=part.lie?v=>[v[1],v[0]]:v=>v,up=part.lift||(s.cut||s.rects?.004:0),z=up?p=>p.map((v,j)=>v+n[j]*up):p=>p;k.tri(z(w[0][0]),z(w[i-1][0]),z(w[i][0]),o(w[0][1]),o(w[i-1][1]),o(w[i][1]),part,s.cut||s.rects?n:N);owner.push(t)}
}
// 切り抜かれた後の面へ、元の面の仕上げと長さを引き継ぐ。無くなった面の内側にある新しい三角形は、位置の割合で長さを求める。
// 一色の面。元の材質の写真だけを、面ごとの色の升（table）に差し替えて重ねる。館の式（板の割り、夜の照明など）は元のまま働く。
// colors は [[赤,緑,青]...]（写真の画素の値のまま0〜1）、pick は色の番号か null を返す。式は元と同じなので、種類は増えない。
const tables=new WeakMap(),flats=new WeakMap()
function flatMaterial(from,colors){
 const tex=from.uniforms.tex.value
 let by=tables.get(colors);if(!by)tables.set(colors,by=new Map())
 const space=tex?.colorSpace||''
 if(!by.has(space)){
  const h=Math.ceil(colors.length/64),d=new Uint8Array(128*h*4).fill(255)
  colors.forEach((c,i)=>{const o=((i>>6)*128+(i&63))*4;for(let k=0;k<3;k++)d[o+k]=Math.round(c[k]*255)})
  const t=new T.DataTexture(d,128,h);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=space;t.needsUpdate=true;by.set(space,t)
 }
 let own=flats.get(from);if(!own)flats.set(from,own=new Map())
 const map=by.get(space)
 if(own.has(map))return own.get(map)
 const m=new T.ShaderMaterial({defines:{...from.defines},vertexShader:from.vertexShader,fragmentShader:from.fragmentShader,side:from.side,vertexColors:from.vertexColors,transparent:from.transparent,forceSinglePass:from.forceSinglePass,polygonOffset:true,polygonOffsetFactor:-.1,polygonOffsetUnits:-8})
 m.uniforms={...from.uniforms,tex:{value:map}}
 m.defaultAttributeValues={...from.defaultAttributeValues}
 m.onBeforeCompile=from.onBeforeCompile;m.customProgramCacheKey=from.customProgramCacheKey
 own.set(map,m)
 return m
}
export function flatOver(src,light,name,colors,pick){
 const from=src.material,rows=Math.ceil(colors.length/64)
 if(Array.isArray(from)||!from?.uniforms?.tex)return null
 const mat=flatMaterial(from,colors)
 const skin=reskin(src,light,name,f=>{
  const i=pick(f);if(i==null)return null
  const u=[1+((i&63)+.5)/128,((i>>6)+.5)/rows]
  return {kind:0,color:[1,1,1],uv:[u,u,u]}
 },mat)
 if(!skin)return null
 skin.material=mat // 館を読み直したときは、前に作ったメッシュが返る
 const before=skin.onBeforeRender
 skin.onBeforeRender=function(...a){
  // 館の部品が後から元の式を書き足したら、同じ式にする
  if(mat.fragmentShader!==from.fragmentShader||mat.vertexShader!==from.vertexShader){mat.fragmentShader=from.fragmentShader;mat.vertexShader=from.vertexShader;mat.needsUpdate=true}
  before.apply(this,a)
 }
 return skin
}
// 面ごとの館の番号と、発光する殻の印。夜の照明が読む。WebGLは面の最後の頂点の値を使うので、元の面の最後の頂点から取る
function number(G,faces,owner){
 for(const k of ['venue','onShell'])if(faces[0]?.[k]>=0)G.setAttribute(k,new T.BufferAttribute(Uint8Array.from({length:owner.length*3},(_,i)=>faces[owner[i/3|0]][k]),1))
}
function recut(g,count,old,light,name){
 const J=g.index.array,p=g.attributes.position,key=(a,b,c)=>a+','+b+','+c,by=new Map(old.map(f=>[key(...f.q),f])),fresh=[],faces=[],owner=[],k=sheet()
 const at=i=>[p.getX(i),p.getY(i),p.getZ(i)],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 for(let j=0;j<J.length;j+=3){
  const q=[J[j],J[j+1],J[j+2]]
  if(q[0]===q[1]||q[1]===q[2])continue
  const f=by.get(key(...q))
  if(f){by.delete(key(...q));faces.push({...f,j,P:q.map(at)})}
  else if(Math.max(...q)>=count)fresh.push([j,q])
 }
 const gone=[...by.values()].map(f=>{
  const a=sub(f.P[1],f.P[0]),b=sub(f.P[2],f.P[0]),aa=dot(a,a),ab=dot(a,b),bb=dot(b,b),d=aa*bb-ab*ab
  return {f,share:v=>{const w=sub(v,f.P[0]),x=dot(w,a),y=dot(w,b),s=(bb*x-ab*y)/d,t=(aa*y-ab*x)/d;return [1-s-t,s,t]}}
 })
 for(const [j,q] of fresh){
  const P=q.map(at),c=[0,1,2].map(i=>(P[0][i]+P[1][i]+P[2][i])/3)
  const e=sub(P[1],P[0]),h=sub(P[2],P[0]),z=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]],l=Math.hypot(...z)
  if(l<1e-9)continue
  const hit=gone.find(({f,share})=>dot(z,f.n)>.99*l&&Math.abs(dot(sub(c,f.P[0]),f.n))<.01&&Math.min(...share(c))>-.001)
  if(!hit)continue
  const w=P.map(hit.share),mix=(l,i)=>l[0].map((_,x)=>w[i][0]*l[0][x]+w[i][1]*l[1][x]+w[i][2]*l[2][x]),{f}=hit
  faces.push({...f,j,q,P,u:[0,1,2].map(i=>mix(f.u,i)),N:Array.isArray(f.N[0])?[0,1,2].map(i=>mix(f.N,i)):f.N})
 }
 faces.forEach((f,t)=>lay(k,owner,t,f))
 const G=k.mesh(light,name).geometry
 number(G,faces,owner)
 return {faces,owner,G}
}
// src: 写真のメッシュ。pick({i,P,n,area,c,venue,uv}) が {kind,color,a,b,c,frame} を返した三角形の上に、同じ位置の面を重ねる。
// 元の面は消さない。館内の部品（hall-*.js）が、元の壁や屋根の番号、座標、傾きを頼りに開口を作るため。
// 同じ頂点と同じ式なので奥行きは一致し、後から描く面が写真を隠す。元の面が抜かれたり動いたりしたら、次の描画で追従する。
// frame:cyl の normal:true は、円い壁の丸みを法線に入れる（折れ目が見えなくなる）。
export function reskin(src,light,name,pick,material){
 if(!src||src.getObjectByName(name))return null
 const g=src.geometry,p=g.attributes.position,I=g.index.array,v=g.attributes.venue,es=g.attributes.onShell,tx=g.attributes.uv
 let own=kept.get(light);if(!own)kept.set(light,own=new Map())
 let done=own.get(name)
 if(!done){
  const k=sheet(),faces=[],owner=[]
  for(let j=0;j<I.length;j+=3){
   const q=[I[j],I[j+1],I[j+2]]
   if(q[1]===q[2]||q[0]===q[1])continue
   const P=q.map(i=>[p.getX(i),p.getY(i),p.getZ(i)])
   const e=P[1].map((x,i)=>x-P[0][i]),f=P[2].map((x,i)=>x-P[0][i])
   const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
   if(l<1e-9)continue
   n.forEach((x,i)=>n[i]=x/l)
   const c=[0,1,2].map(i=>(P[0][i]+P[1][i]+P[2][i])/3)
   const s=pick({i:j/3,P,n,area:l/2,c,venue:v?Math.round(v.getX(q[0])):0,uv:tx?q.map(i=>[tx.getX(i),tx.getY(i)]):null})
   if(!s)continue
   const F=s.frame,u=s.uv||(F&&F.type!=='wall'?coords(P,n,F):null)
   let N=n
   if(F?.type==='cyl'&&F.normal){
    const o=n[0]*(c[0]-F.x)+n[2]*(c[2]-F.z)<0?-1:1
    N=P.map(a=>{const x=a[0]-F.x,z=a[2]-F.z,r=Math.hypot(x,z)||1;return [o*x/r,0,o*z/r]})
   }
   if(s.ball)N=P.map(a=>{const d=a.map((v,k)=>v-s.ball[k]),l=Math.hypot(...d)||1;return d.map(v=>v/l)})
   faces.push({j,q,P,u,s,n,N,area:l/2,venue:v?v.getX(q[2]):-1,onShell:es?es.getX(q[2]):-1})
  }
  level(faces)
  faces.forEach((f,i)=>{f.u||=coords(f.P,f.flat||f.n,f.s.frame);lay(k,owner,i,f)})
  if(!faces.length)return null
  own.set(name,done={mesh:k.mesh(light,name),faces,owner});Object.assign(done,{first:done.mesh.geometry,length:I.length,count:p.count})
  if(material)done.mesh.material=material
  number(done.mesh.geometry,faces,owner)
  // 離れた形では、先に張った面を控える。写真面の表（ext-u-lodabs.js）は、ほかの塗りがある面を二重に塗らない
  if(src.userData.label?.startsWith('2-'))done.mesh.userData.covers=new Set(faces.map(f=>f.q.join()))
 }
 const m=done.mesh
 if(m.geometry!==done.first){m.geometry.dispose();m.geometry=done.first}
 let {faces,owner}=done,from=I.length===done.length?I:null,G=m.geometry,X=G.index,pos=G.attributes.position
 m.renderOrder=src.renderOrder
 let was=-1,at=p.version
 m.onBeforeRender=()=>{
  if(!I||!g.index.array)return
  // 館内の部品が壁を切り抜いて、面の並びごと差し替えたとき。残った面だけに張り直す。
  if(g.index.array!==from&&g.attributes.position.array){
   const next=recut(g,done.count,done.faces,light,name)
   from=g.index.array;was=-1;at=g.attributes.position.version
   if(G!==done.first)G.dispose()
   ;({faces,owner,G}=next);m.geometry=G;X=G.index;pos=G.attributes.position
   return
  }
  const J=from,now=g.attributes.position
  if(!J||g.index.version===was&&now.version===at)return
  const moved=now.version!==at
  was=g.index.version;at=now.version
  let change=false
  owner.forEach((o,t)=>{
   const {j}=faces[o],off=J[j]===J[j+1]||J[j+1]===J[j+2],k=3*t
   if((X.array[k+1]===k)!==off){X.array[k+1]=off?k:k+1;X.array[k+2]=off?k:k+2;change=true}
  })
  if(change)X.needsUpdate=true
  if(moved&&now.array){
   owner.forEach((o,t)=>{const {q,s}=faces[o];if(!s.cut&&!s.rects)q.forEach((i,k)=>pos.setXYZ(3*t+k,now.getX(i),now.getY(i),now.getZ(i)))})
   pos.needsUpdate=true
  }
 }
 src.add(m)
 return m
}
