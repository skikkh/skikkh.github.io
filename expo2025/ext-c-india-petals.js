// インド館（32群）の近景と軽い形から、作り直した花びらと側面の幕を抜き、側面の残りと屋上を描き直す。
// 側面の布の質感は、花びらの布と同じ2mごとの継ぎ目にそろえた（推定）。
// 側面の布と黒い壁は近くの実写が無い。形と濃さは元の画像、布の質感は正面の花びらにそろえた。黒い壁の継ぎ目は推定。
import {register,coat,coated,coatable} from './ext-c-one.js'
const petal=`
    if(mapped&&P.x> -192.&&P.x< -138.&&P.z> -246.&&P.z< -189.&&U.x>.241&&U.x<.622&&U.y>.151&&!(U.x<.41&&U.y>.42)){
      discard;// 花びらは ext-c-india-lotus.js の透ける布と骨に替えた。
    }else if(mapped&&P.y>4.15&&P.y<9.2&&P.x> -188.&&P.x< -138.&&P.z> -246.&&P.z< -188.&&dot(base,vec3(.333))<=.90&&(dot(P.xz-vec2(-161.69935,-216.75861),vec2(.47026643,.8825245))<-24.93||dot(P.xz-vec2(-161.69935,-216.75861),vec2(.8825245,-.47026643))<-12.31)){
      discard;// 内側の花びらの元の布。色で選ぶと、写真の影の所だけが黒い三角で残っていた。
    }else if(mapped&&P.x> -188.&&P.x< -138.&&P.z> -246.&&P.z< -188.&&base.r<base.b*1.10){
      // 側面。白い鋼の枠、張った薄布、奥の黒い壁を、元の画像の三つの濃さで見分けて描き直す。茶色い浮き彫りの写真は残す。
      float sideTone=dot(base,vec3(.333));vec2 sideOut=normalize(n.xz+vec2(.00001,0.));
      vec2 sideAt=vec2(dot(P.xz-vec2(-162.,-218.),vec2(-sideOut.y,sideOut.x)),abs(n.y)>.7?P.x+P.z:P.y),sidePx=max(fwidth(sideAt),vec2(.0003));
      float sideFine=1.-smoothstep(.0012,.0035,max(sidePx.x,sidePx.y)),sideGrain=.97+.06*texture2D(grain,sideAt*vec2(.13,.09)).r;
      // インドネシア館側の側面の布は ext-c-india-drape.js の形に替えた。元の布だけを抜く。
      vec2 drapeCut=P.xz-vec2(-161.69935,-216.75861);drapeCut=vec2(dot(drapeCut,vec2(.8825245,-.47026643)),dot(drapeCut,vec2(.47026643,.8825245)));
      if(drapeCut.x>10.9&&drapeCut.x<11.6&&P.y>3.4&&P.y<8.37&&drapeCut.y>-24.86&&drapeCut.y<21.6&&abs(n.y)<.3&&sideTone>.52&&sideTone<=.90)discard;
      // 内側の花びらの布も ext-c-india-lotus.js に替えた。柱と管（白）は残す。
      if((drapeCut.y<-24.93||drapeCut.x<-12.31)&&P.y>3.4&&sideTone<=.90&&sideTone>.45)discard;
      if(sideTone>.90)base=vec3(.985,.985,.985)*sideGrain;
      else if(sideTone>.52&&P.y<9.4){
        vec2 sideMesh=abs(fract(sideAt/.006)-.5);float sideSeam=(.5-abs(fract(sideAt.y/2.+.17)-.5))*2.;
        base=vec3(.753,.761,.776)*sideGrain*(1.-sideFine*.16*smoothstep(.30,.44,max(sideMesh.x,sideMesh.y)))*(1.-.07*(1.-smoothstep(.018,.018+sidePx.y,sideSeam))*(1.-smoothstep(.02,.12,sidePx.y)));
      }else if(sideTone<.34){
        vec2 sideCell=vec2(.91,2.73),sideGap=(.5-abs(fract(sideAt/sideCell)-.5))*sideCell,sideLine=clamp((vec2(.004)+.5*sidePx-sideGap)/sidePx,0.,1.);
        base=vec3(.063,.086,.125)*sideGrain*(1.-.4*max(sideLine.x,sideLine.y));
      }
    }`
// 離れて見る軽い形の屋上。近景の表示面（india.js）と同じく、真上からは淡く、リングの上のような浅い角度では濃い灰色に見せる。
// 軽い形は布の面が粗く傾いているので、側面の元の布を抜く範囲を広げる。
const drapeWide=`
    if(mapped&&P.y>.02&&P.y<9.7){
      vec2 drapeFar=P.xz-vec2(-161.69935,-216.75861);drapeFar=vec2(dot(drapeFar,vec2(.8825245,-.47026643)),dot(drapeFar,vec2(.47026643,.8825245)));float farTone=dot(base,vec3(.333));
      if(abs(drapeFar.x)<17.&&abs(drapeFar.y)<29.){
        if(P.y>3.2&&P.y<8.5&&farTone>.45&&farTone<=.90&&drapeFar.x>10.25&&drapeFar.x<12.6&&drapeFar.y>-24.86&&drapeFar.y<21.6)discard;
        // 花びら、縁の管、後ろの幕は ext-c-india-lotus.js の形を見せる。
        if((drapeFar.y<-23.2||drapeFar.x<-11.2&&drapeFar.y<21.6)&&(P.y<8.75||abs(n.y)<.75))discard;
      }
    }
    // 屋上の縁は白い鋼。元の写真の濃淡で白と灰に分かれ、まだらになっていた。
    if(mapped&&P.y>7.2&&P.y<10.6&&P.x> -192.&&P.x< -136.&&P.z> -248.&&P.z< -187.){
      vec2 rimAt=P.xz-vec2(-161.69935,-216.75861);rimAt=vec2(dot(rimAt,vec2(.8825245,-.47026643)),dot(rimAt,vec2(.47026643,.8825245)));
      if(n.y>.45&&(P.y>8.3||max(abs(rimAt.x)-10.4,abs(rimAt.y+1.2)-21.)<0.))base=vec3(.985);
      else if(P.y>8.3&&abs(n.y)<=.6&&abs(rimAt.x)<9.6&&rimAt.y>-21.&&rimAt.y<18.6)base=vec3(.345,.361,.388);
      // 縁の外向きの斜めの面。ここだけ元の写真の明るさが残っていた。
      else if(P.y>8.3&&abs(n.y)<=.6)base=vec3(.985);
    }`
const deck=`
    if(mapped&&P.y>7.5&&abs(n.y)>.9){
      vec2 deckAt=P.xz-vec2(-161.69935,-216.75861);deckAt=vec2(dot(deckAt,vec2(.8825245,-.47026643)),dot(deckAt,vec2(.47026643,.8825245)));
      if(abs(deckAt.x)<8.&&deckAt.y>-19.2&&deckAt.y<16.8){
        float deckPixel=max(fwidth(deckAt.x)+fwidth(deckAt.y),.01);
        float deckSeam=1.-smoothstep(.03,.03+deckPixel,(.5-abs(fract(deckAt.y/.9)-.5))*.9);
        float deckRidge=(1.-smoothstep(.10,.10+deckPixel,abs(deckAt.x)))*min(1.,.2/deckPixel);
        base=mix(vec3(.335,.338,.352),vec3(.60,.615,.625),smoothstep(.12,.85,abs(normalize(cameraPosition-P).y)))*(1.-.13*mix(deckSeam,.07,smoothstep(.2,.7,deckPixel))+.20*deckRidge);
      }
    }`
register('petal',petal);register('drapeWide',drapeWide);register('petalDeck',deck)
export function indiaPetals(meshes,light){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!coatable(old)||coated(old,'petal'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,32)
   mat.uniforms=old.uniforms
   mat.vertexShader=old.vertexShader
   mat.fragmentShader=old.fragmentShader
   coat(mat,'petal',...(/^2-/.test(m.userData.label||'')?['drapeWide','petalDeck']:[]))
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===32)m.traverse(visit)
}
