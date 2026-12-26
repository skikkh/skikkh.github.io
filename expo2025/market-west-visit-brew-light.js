// 隣棟（s<26.3）の光と、1階の店先の絵の見え方。式だけを置き、材質は market-west-visit-kit.js が組み立てる。
// 夜は営業中の店内の灯りが外廊下へ漏れる。灯具の数と位置は写真で見えた軒天の小さな丸い灯りだけ。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {world,F1,F2,HEAD,deck,kyo} from './market-west-visit-plan.js'
// 会場の night は19時15分に0から1へ切り替わる。店と外廊下の灯りは、日没から連続して上がる after を先に使い、切り替わりで跳ばないようにする。
// 空と霞の色は共通の night のまま。この行より後の式だけが対象。
const evening=`
float lampsOn(){return max(night,after);}
#define night lampsOn()
`
export const west=evening+`
// 建具の線は棟ごとに南へ折れる。戻り値は外側が負、内側が正の、ガラスからの距離。
float westDepth(vec2 q){
  if(q.x>23.5)return q.y+2.4;
  if(q.x>8.3)return q.y+8.;
  if(q.x>4.09)return q.y>-8.?q.y+8.:-min(q.x-4.09,-8.-q.y);
  if(q.x>-12.5)return q.y<-13.35?-min(q.x+12.5,-13.35-q.y):q.y<-8.?min(q.y+13.35,4.09-q.x):q.y+13.35;
  // 西の二棟は長いため、正面の軸のずれを足して窓の線に合わせる。
  float t=q.y+.00633*q.x;
  if(q.x>-21.46)return t<-18.5?-min(q.x+21.46,-18.5-t):t<-13.35?min(t+18.5,-12.5-q.x):t+18.5;
  if(q.x>-39.5)return t<-24.08?-min(q.x+39.5,-24.08-t):t<-18.5?min(t+24.08,-21.46-q.x):t+24.08;
  return min(t+28.57,dot(vec2(q.x+53.62,t+28.57),vec2(.7475,.6644)));
}
// C棟1階のうどん店。南と東の折返しの窓からの距離。
float udonDepth(vec2 q){float t=q.y+.00633*q.x;return t<-5.42?min(t+10.84,max(26.3-q.x,0.)):t+10.84;}
vec3 west(vec2 q,float h,vec3 n){
  float ns=dot(n.xz,ES),nt=dot(n.xz,ET),d=westDepth(q),deep=max(0.,d);
  float day=(1.-night)*(1.-.62*dusk)*(1.-.75*after);
  vec3 sky=mix(vec3(.93,.985,1.05),vec3(1.12,.86,.64),dusk);
  if(h<4.99&&q.x>8.55&&q.y+.00633*q.x>-10.86){
    // うどん店の客席。白い壁は暖かく、天井の配管の上は暗い。昼は南の窓の光が奥へ弱まる。
    float in1=max(0.,udonDepth(q));
    vec3 lit=vec3(1.,.955,.875)*(.79+.05*night)*(.80+.20*max(0.,n.y)+.05*abs(ns)+.05*max(0.,-nt)-.03*max(0.,-n.y))*(1.-.26*smoothstep(3.1,4.5,h));
    lit+=sky*day*exp(-in1*.24)*(.12+.20*max(0.,n.y)+.30*max(0.,-nt)+.12*abs(ns));
    return lit*mix(mix(.80,1.09,night),1.,max(within,1.-smoothstep(.1,.6,in1)));
  }
  if(h<5.2){
    // 1階の庇の下。店先から漏れる光と、昼の空の光。
    vec3 eve=vec3(1.,.93,.82)*(.34+.10*max(0.,n.y)+.16*max(0.,-n.y));
    return mix(eve*(.35+.65*night),sky*(.62+.22*max(0.,n.y)+.16*max(0.,-nt)),day);
  }
  if(d<0.&&h<8.68){
    float leak=exp(d*.42),up=max(0.,n.y),down=max(0.,-n.y);
    // 2025年8月22日の夜の写真では、床と軒天が店内とほぼ同じ明るさに写る。
    vec3 eve=vec3(1.,.94,.84)*(.50+.40*leak)*(.82+.16*up+.12*down+.10*max(0.,nt));
    vec3 noon=vec3(.90,.93,.98)*(.66+.16*up+.20*max(0.,-nt)+.12*max(0.,ns)+.10*down)*mix(vec3(1.),sky,.6);
    // 東の既存デッキ（s 26.3〜）の夜の式へ、C棟の端で連続してつなぐ。
    eve=mix(eve*(.30+.70*night),vec3(1.,.95,.88)*(.42*night+.10)*(.75+.3*n.y),smoothstep(19.,26.2,q.x));
    return mix(eve,noon,day)+vec3(1.,.95,.87)*.05*leak*day;
  }
  // 店内。白い灯りが天井全体に並び、奥まで暗くならない。
  vec3 lit=vec3(1.,.975,.925)*(.85+.05*night)*(.82+.20*max(0.,n.y)+.05*abs(ns)+.04*max(0.,-nt)-.02*max(0.,-n.y));
  lit+=sky*day*exp(-deep*.16)*(.12+.18*max(0.,n.y)+.26*max(0.,-nt)+.08*abs(ns));
  return lit*mix(mix(.88,1.08,night),1.,max(within,1.-smoothstep(.1,.6,deep)));
}
`
// 椅子の山形編み、樽、旗、うどん店の床の模様。solid() の材質種別 21〜26。
export const patterns=`
  else if(kind==21.){
    // 二色の樹脂の山形編み。amt は縞の位相。近くだけ編み目の段を見せる。
    float near=1.-smoothstep(1.2,3.6,far),e=fwidth(amt),u=amt+.10*near*(step(.5,fract(amt*4.))-.5);
    float band=mix(smoothstep(.5-e,.5+e,abs(fract(u)-.5)*2.),.5,smoothstep(.45,1.1,e));
    vec3 pale=col.g>col.r+.12?vec3(.93,.85,.58):vec3(.93,.93,.91);
    base=mix(col,pale,band);base*=1.-.10*near*step(.5,fract(amt*8.));shine=.10;
  }else if(kind==22.){
    // 積んだ樽。銀の胴、赤い帯、白い札の線。amt は下端0・上端1。
    float w=fwidth(amt)+.01,red=smoothstep(.27-w,.27+w,amt)*(1.-smoothstep(.66-w,.66+w,amt)),lineW=smoothstep(.43-w,.43+w,amt)*(1.-smoothstep(.50-w,.50+w,amt));
    vec3 ray=reflect(-eye,n);
    base=mix(vec3(.72,.73,.74)*(.62+.5*smoothstep(-.7,.9,ray.y+dot(ray.xz,ES)*.6)),vec3(.70,.10,.10),red);
    base=mix(base,vec3(.92,.90,.86),lineW*red);
    base*=1.-.55*(1.-smoothstep(.0,.07,amt))-.35*smoothstep(.94,1.,amt);shine=.16;
  }else if(kind==23.){
    // 卓の銀色の縁。天板の色を受けない。
    vec3 ray=reflect(-eye,n);base=vec3(.74,.75,.76)*(.74+.4*smoothstep(-.4,.8,ray.y));shine=.2;
  }else if(kind==24.){
    // 紐に下がる旗と札。col.rg は面の中の位置、col.b は種類（青い旗・グラスの旗・丸い札・グラス形・絵の札）。
    vec2 g=col.rg;float id=floor(col.b*255.+.5),e=max(fwidth(g.x),fwidth(g.y));vec2 c=(g-vec2(.5,.66))*vec2(1.,1.35);
    float r=length(id==2.?(g-.5):c);
    if(id<2.&&abs(g.x-.5)>.5*g.y+.01)discard;
    if(id==2.&&r>.5)discard;
    if(id==3.&&abs(g.x-.5)>mix(.18,.40,smoothstep(.25,.9,g.y))+.10*(1.-smoothstep(.0,.08,g.y)))discard;
    vec3 blue=vec3(.13,.20,.55),cream=vec3(.95,.90,.74),gold=vec3(.95,.66,.10);
    if(id==0.){base=mix(cream,blue,smoothstep(.25-e,.25+e,r));base=mix(base,blue*.8,(1.-smoothstep(.16-e,.16+e,r))*step(.05,abs(c.y)));}
    else if(id==1.)base=mix(blue,mix(gold,vec3(.97),step(.80,g.y)),step(abs(g.x-.5),.14)*step(.46,g.y)*step(g.y,.90));
    else if(id==2.){base=mix(cream,blue,smoothstep(.38,.38+e,r));base=mix(base,vec3(.80,.81,.82),smoothstep(.45,.45+e,r));base=mix(base,blue*.7,step(abs(g.y-.52),.055)*step(abs(g.x-.5),.33));base=mix(base,gold,step(length(g-vec2(.5,.32)),.07));}
    else if(id==3.)base=g.y>.80?vec3(.98,.97,.93):g.y<.10?vec3(.80,.76,.62):gold*(.86+.2*g.y);
    else{base=g.y>.62?vec3(.45,.68,.86):vec3(.28,.46,.25);base=mix(base,vec3(.93,.84,.62),step(abs(g.x-.5),.24)*step(.16,g.y)*step(g.y,.52));base=mix(base,vec3(.95),step(.90,max(abs(g.x-.5),abs(g.y-.5))*2.));}
    base*=.92+.10*soft(g*7.+q);
  }else if(kind==25.){
    // 水色の紙の飾り。蜂の巣状の切れ目を透かす。amt は長手の位置。
    float w=abs(sin(amt*38.))*abs(cos(h*52.));if(w<.20&&far<9.)discard;
    base*=.86+.24*soft(vec2(amt*21.,h*17.));
  }else if(kind==26.){
    // うどん店の床。1.2m角の石目の板、細い目地、角の丸い金具。
    vec2 g=q/1.2,c=abs(fract(g+.5)-.5)*1.2;float f=soft(q*21.)*.5+soft(q*67.)*.5;
    base*=.89+.13*f+.05*grain(floor(g));base*=1.-.24*max(seam(g.x+.5,.0014),seam(g.y+.5,.0014));
    base*=1.-.55*(1.-smoothstep(.021,.026,length(c)))*(1.-smoothstep(4.,9.,far));shine=.08;
  }
`
// 1階の店先。既存の絵をそのまま使い、営業中の店内の明るさで照らす。
export function frontage(light,tex){
  const m=new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms,sheet:{value:tex}},fragmentShader:varying+air+evening+`
uniform float captureFloor;
uniform sampler2D sheet;
void main(){
  if(P.y<captureFloor)discard;
  vec3 c=texture2D(sheet,U).rgb,n=normalize(toolNormal),eye=normalize(cameraPosition-P);if(dot(n,eye)<0.)n=-n;
  float lum=dot(c,vec3(.3,.59,.11)),day=(1.-night)*(1.-.5*dusk);
  // 夜は暗い硝子の奥を店内の灯りで起こし、明るい品書きは白飛びさせない。
  vec3 eve=pow(max(c,vec3(.02)),vec3(.62))*vec3(1.,.94,.84)*mix(1.02,.90,smoothstep(.35,.8,lum));
  eve+=vec3(.20,.165,.115)*(1.-smoothstep(.10,.42,lum))*smoothstep(.2,2.6,P.y);
  vec3 noon=pow(max(c,vec3(.02)),vec3(.86))*.92;
  float f=pow(1.-abs(dot(n,eye)),4.);vec3 ray=reflect(-eye,n);ray.y=abs(ray.y);
  vec3 sky=atmosphere(normalize(ray+vec3(0.,.02,0.)));
  c=mix(eve,noon,day);c=mix(c,sky,(.05+.5*f)*mix(.35,1.,day)*(1.-smoothstep(.45,.75,lum)));
  gl_FragColor=vec4(haze(c,P),1.);
}`,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  return m
}
// 店先から地面・庇へ漏れる光。加算の薄い面で、col.r が強さ。
export function leakage(light){
  return new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fragmentShader:varying+air+evening+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor||night<.02)discard;
  float a=(1.-smoothstep(0.,1.,U.y))*smoothstep(0.,.08,U.x)*(1.-smoothstep(.92,1.,U.x));
  gl_FragColor=vec4(vec3(1.,.86,.62)*a*a*col.r*night,1.);
}`})
}

// 遠くから見る窓の奥。近くで描く店内を正面から見た平均の色を、窓ごとに横約1m・縦6段で持つ。絵柄は加えない。
// [部屋,[左の s,t],[右の s,t],下端,上端,色表の区画]。左右は外から見た向き、面はガラスの30cm奥。
// 色表は区画ごとの列数で並ぶ。ビール店の面は D-203・D-204 の窓へ移し、同じ向きの窓の色を割り当てる。遊んでい館は店内を常に描くため、この面を持たない。
const COLS=[25,6,19,3,15,13,13,5,4,6,14,5,17,5],from=k=>COLS.slice(0,k).reduce((a,v)=>a+v,0)
export const rooms=['上','店','京','醸','伊','う']
export const panes=[
  ['上',[53.97,.3],[80.4,.3],5.4,8.7,0],['上',[46.4,.3],[53.1,.3],F2,HEAD,1],['上',[deck.west,deck.ramen+.3],[deck.turn,deck.ramen+.3],F2,HEAD,2],['上',[deck.turn-.3,deck.ramen+.1],[deck.turn-.3,0],F2,HEAD,3],
  ['店',[64.9,.3],[80.4,.3],.1,3.3,4],['京',[kyo.l,kyo.front+.3],[kyo.r,kyo.front+.3],.1,3,5],
  ['醸',[-39.4,-23.78],[-21.76,-23.78],5.35,8.48,6],['醸',[-21.76,-24.0],[-21.76,-21.2],5.35,8.48,7],['醸',[-21.4,-18.2],[-12.8,-18.2],5.35,8.48,9],['醸',[-12.8,-18.42],[-12.8,-13.05],5.35,8.48,7],['醸',[-12.7,-13.05],[-8.6,-13.05],5.35,8.48,8],
  ['伊',[8.56,-7.7],[23.4,-7.7],5.35,8.48,10],['伊',[23.2,-7.9],[23.2,-2.4],5.35,8.48,11],
  ['う',[8.64,-10.54],[26.2,-10.54],F1+.1,F1+2.98,12],['う',[26,-10.74],[26,-5.6],F1+.1,F1+2.98,13]
].map(([room,a,b,l,h,k])=>({room,a,b,l,h,x:from(k),n:COLS[k]}))
export const ROWS=6
// 夜の6段、昼の6段。段は下から上、列は左から右。1文字が1色分（64段階）。
const CODE='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',tones=/*色の表*/'kfeORPQTRNNMQTRNRPRUTZbZffeaaZddbfebcbYjhdUSRecZYSRbaVUSSdZWeZQigXXVQRQOaZWcdVeXPrjboomqldsohqmfieZaYUgZUdYUhZUfbWcZUqjakfZhZUibTcSOhcVbVPaWQdaVdVSkdYeUQidXjYUkgcmjetrpbjiekjonmpomgferqoqolsqmnnnegjpomkjjdaVgcWfbWeZUjhdjjinnlpgbcfcsohsnfphdomjrohjhasqiheapmfpmflkceihrpjpoflkcnkekdafdeeVTXRQWRQfbYjmkfiiillkihmhdkgburlvtmljdnlfimbccWjeYrpjfbXrojtrntrnsqlhhbnlfheZieYtbVtsputqpompompomjdWjcVlgZhaSlfXdYSleWhcVhdYhdXbWRmhahYTZQRVMLTRISNJRPLSMKfROSPMSPMrbUNQNSUMTRMTTMRUOSUPcdZgfcfdagebheZdYShcVUQNidNWPJSSPWTMbULhaFoiKZTFgaRigYhgUlfNogYkigkcTqiaspkedaVVTUOLXROUNKYWSMMNeaSgcXYROWSPSKIbXTQPOPROUUTTNKcWSVKIaYVfSOmlhpliusqdlkiljomlmkiYWUrqonmjsqmomjaaecadYZgigcaZWiaWieanljonkomjpgcbaZpniqlglfdonkijfhjjpohmohnkhonemldfjjmkckkZliZfedeYYaaehVUiWViWVphcfkibkoZgiYZalebkjispkwtonmjomiejXbjankerpiomgurnusoxuqvtolkhnkfhdapnhsXQvurwvsutqutqutqlhbcZTieYYWRhdXebVnhZebVeaWeaWWVRheZnjeUVYMPUPSRRPOWURbZSoicVSOTPMreXOOOjfRkhXkhWieUheVljbMMLSTTUTTdaXXSNbTNbWSkfKfdKXYOkeIkcKidHieIjdFlhTigWhfTjdPpgWZXWkaSoaTsqlnmhUWVVOMaTQVNLYXTJLNceZkicZSQWSOUKJZWRMMLNOMTUSULKcXSWLIXUQhVQoomqmkqnkmmlnmlomlnnmccaoonfechealjhXYcJNRKOTdZWcYTcVShaXkifpminifmjfcYSmjflpqhihmmknmkjnglnhonjiggsrlfkbqpkdgcfidghedhidZZffggXWgYXgYXplhPXfMYfOZiVbgngenpksqosrnurkmnhYiTbldoolsrnpppnqlsroutqttpommsrmeldmgcrTMvurwvswvswvswvsdaVbZUokfhfamicffbifZdbWgeajgbYXThfbokgVWYLPWOSQOQOaYVZaRgeYURNTPMiXSJJLigTheWifVecTdbTjhYLLKSSSUTTcZWUPLcVNbWQnhKhdKWUMohHleIhcGjeGohDhdMXVOjgRofOqaMPMOjZPjSMsqlsqlqpkokgplhZYUaaWZaWZbXsqlokghgefbaihehfdhgenminjfqjfZONXURkXVpqnqmkpjimkjomlolknnmccbllnjhehgdijlPSZMPVLPXVSPUROYSPVQObZWhheomikdbkgVnligkofijlljlnnaihaogcjkfhjccZejfZchdigZdfYcebbeeZahegiWVjXWjXWhddUagYdgUdjcfhnhftsqrqoppoppopolbmYiphnmgrrmpsoqrnppmprnqsprrnqropqomectXQvurwvswvswvswvsXWUdaVnkffdZifagfdjgcmhcheanjeWURfcYkhdgbUeaNdZMWTMZXUdbVifaWSOTPMOJIPPQjhXliXliXkhYhgfjgUZZWmljjhjfdcfaLjcLjcLohIkgIcdQrkFrjDeaHfbJqjDgcIlfGcZLqfPtfQZROXSRYPNsqlsqlsqlsqlsqlceadfbfgdZbYnlinlijigjifjjhnlilhfokgpkgqlioZWtfbscZvtrtqptqpuqqvuwxstsqoecblmniigigfmmmghmddiadjVSPUROTQMUROcaXnljnljojhmkipomdbbjhgmljlmmkigfihnnmehggggcegRckjigTbfWbfaZcgefUelagjcegjedefgYWcTemPdmhkmnjipooqpnpooqpnnmlXnZfofpojqqmkmiklimnkikhrsopqnkljjkjroltSNvurwvswvswvswvsZWUjfZmjdYWSmicjiddZVnkeebYjhcYWSvrknkgogTwoVrjQeZPcaWplegbXVSRURORVQXXWddcijihihhhibcjeedfferqollnfegjfYheXgbUhdOheRZaWlhOkgOZXOWVMjfMfcNjfLbZOWUKlaNhYQUXVSOJpnigfcTTUQQRUVVZXVUUUMNPRRSSTTUUURRSPPQUWXZURaPPcMMbLLcPOcaXgfcedbqpousqutrrmqsnoqkotrpjifqqonlimlinmleddeddeeeheaUROgdYieacaXnihqpnpomnmlponkmolkkjhgjjigjiefdfhghjiefffffcghghgcddeghfecWcgbkodnqbjlZikXgiZbfehjUdkhjksqnrqnnlinmlmlkkigTmXkoisrosrnqqmmojqplsrntrnrokpfchhbqnjsPLunlvpmvpmvpmvpmVRPTRPYVRSPNWUSYVSTQNTQNRPNSQNPNLaYXZYVWUOWSKYUMRPKYXUifbgdZbZWYWSdaZNRPPSQMNMPRQNRPQTSceddddWWWYYXYYWWVUbaYSQPXWUWQQVVRSQQXVSdYOaZTSROPOMccajldhcRtmciiisqerngebWZYWddbjbagaZiYWgecYWUeZTecYiaYkebgSRigdZVPZYUffdgVUkecjVTjhfdTQpmholhhhgVcbeji121000hhhrrqkjidcabbbabezzyttuVSQZXTUROTQNihfxyx232gbXhlkdbWeaVfZXoomqojhgZongfcZmjemkejjbdjmomhmlekjcmkeogekjklaZdWWcWWhecfigcfeehhhfekfchdZpmhpnihgbkkffiZZaUgcWmkfcZVljfominminlheeZkicfcXfcWpZUutsqqonnlkjihhfeaUdYSeaVdXQeZTZVRfaUcXSbYUbYUYUQeaVcURTMOTMLTSIVQLSRNQKKaPMWTQXTQiWROSOQSMUSOQRLRVQQUPhkgddcaZXaZXaYUWSOYWRRNLZWKUMINNLSPKVPJdWFdZISOEbVPlkessd0xUtnceccqlXqibedZYaagmpmedkcbhXVihfQTaVTNgfclcajfejVVnmlXacWecfloiZXjdceONmnocQNnmjlighgfWddilj211wvuUSRmmlggfbaXaYWSSVWUXUVcomjaZWbTRnigvutvuswusdYVjjjZYVaXUbWWoonijfcefihcfhcfebjjahhZbimfdXedUgdVaaYiZafflqbarccrcbngcbfdXehUacVVWicafeelienlhhgekjhZeUWdWgeZjicigbljglkhnmimlhfedhfbcZWigcnUOwvussqqqooomnmlebXWUQZWSUSPZWRZXTfbVXVRXVSXVRTSPYWTigcPRULOUPSSTSSWWTYWRhdYYVRXUQhYTLLMZXNbZSaYRaYQZXRlkfOPPWYZZZahdZbWQiYRTQNZWHXVIRRLZVGZUHYUFYVGZVEbZPkjduscvtWuocUTTpiWnbVedabdcZhllbclcbhUVfgeJMUSURgfclbbgdamVXjigMOSOVVbikkVWjebfOMgedeSOklkbZYcaYaaatutsrrtuueeeZZZUUSUTQXWVRSWMSZOTagdbSPNYRQgaZpomspmrlkbYWniaXWUZdeXYYlmlkkjcgadfagfcbaZihdadVqpmYaXZbXaaYXabhbbllnnedpffofemifMSYKTZLUbSWbjcbgiekjhkkgmjeijgUdQWeYggfjjghhhgiekjhlkikkhgffjjfYeYfaXmQLwvussqrrpqpoppnXVRUTPcaWYXTbYUYYVbZVWURYWUaYVSROaYVifdRSUKOVOTRRTScaYWYQbZVXUQXUQbSPHHJYXOXWQZXQWUPVUPgfZOPOXZZaZagcZaUPjZRVRNcYHaWIUSMcXFbWHYUFZVFcXCYVJaZTvtY3wUugQMKLpjUjWPedaddaddbgdbfcaXTSacaUVURSQedagcaZYYcXXZYYWWVWWWcbagbafZXkUVgfehVVklkaYXaWVXXWoonZXWttteeeXYZVUSUTRVWXKNSMQXMRaMLJLKIVPNOKIXVUiigspmaWVrlWXWUWadUXYhihjlmVbbVgbWddZbdWXUZdacfkYcaVYZTWYWWYibdnkmrccsddsddgcbQVaUXaQXcYacidckkijihihhihhlkjXhUbhbgeajjfhjgiifhifhigijhjjfijghigeYWoUOwvussqrrpqpoppnSRQVTPbZWWVSYWSXXVaYVbYUZXUdbXPOMXVSaYWZWQbYNdaMaXRaZXZYTdaWZVRXUQLHHMMNZZSbZSbZSbZTZYZZYQVVTggffefcaZaWLdXKYUIcYGZXGUULfaFeZCVSFVTHeZCWUGeaFecLvnRrgQTOMZUSWPOedaedaedaedaedaTVSWXVWXXSTSaaZaaZYYYYYYYZaecbcXWeZXfZXfaYkZXjYVhVSihgdbadbagddihiifgfedUTSYYZVVUVUTXXYUVYSTVSUZMLJLKILJHMKIUSRYWVYWVZWVhgfYYXSQQVUThgfjkkedbacdhihZccbccabdQdohgeRYcTYcXWZgdeXirdilfgjkffbcdUTYRagNYgcfhifehhhjihihiiihjjkUhVZgahgciiedecdecffdcdaijghifdfddedigeoPLwvussqrrpqpoppnVSRbYTebWRPNebWcbXVTQebXYWTbZWUSOliccaXgaPrkTphPhcScaXjgaaXUWTSWTQOSORSSWXWbbbabbabcVWcXXXXYYhhgddgYYaaYTYWRXUPYVKYXOTURbZLbYMSRLRQKaXKXVLdaJWVLSRJeVLZTNQTROLHcbYWWVSUYRTYTWbbbaQSVLNTOQVQSWUWZPRVPRWSXdcXUfOPjLNkMOjOQaZYYXWVVTdccdcbddchdgjfghdgccaWWUbaaYXVXXVYYXTSSTSSUUUZXTLKIZWTZXTTRQYVUZZYaZYpppYYXYZbXXXfedjjjdggcedbeeeghacdbcccjmdffabcdgheecXdgcmrbloZhjXfhUceWYbdghSZgefglkhkjhhfehgghhgggfQhUehclkhkjhiiffhdihfkifkjgjhehaXbbWhgdnNJvpnsmkqljpkipjhRNNONLTQNMLJRPOSQONLJOMKNMLONLMKJUTSTSQSQLTQJWSLUSOZYWecZbYWWUSTRP'/*終わり*/
export function distant(light){
  const n=from(COLS.length),data=new Uint8Array(n*ROWS*2*4).fill(255),P=[],N=[],U=[],J=[],lids=rooms.map(()=>0)
  for(let i=0;i<n*ROWS*2;i++)for(let k=0;k<3;k++)data[4*i+k]=Math.round(CODE.indexOf(tones[3*i+k])/63*255)
  for(const p of panes){
    const x=p.x,i=P.length/3,k=rooms.indexOf(p.room),d=[p.b[0]-p.a[0],p.b[1]-p.a[1]],m=Math.hypot(...d),o=world(0,0,0),q=world(d[1]/m,0,-d[0]/m)
    for(const [e,y,u,v] of [[p.a,p.l,x+.5,0],[p.b,p.l,x+p.n-.5,0],[p.b,p.h,x+p.n-.5,1],[p.a,p.h,x+.5,1]]){P.push(...world(e[0],y,e[1]));N.push(q[0]-o[0],0,q[2]-o[2]);U.push(k+u/n,v)}
    J.push(i,i+1,i+2,i,i+2,i+3)
  }
  const tone=new T.DataTexture(data,n,ROWS*2,T.RGBAFormat);tone.minFilter=tone.magFilter=T.LinearFilter;tone.needsUpdate=true
  const g=new T.BufferGeometry();for(const [k,v,w] of [['position',P,3],['normal',N,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,w));g.setIndex(J);g.computeBoundingSphere()
  const m=new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms,tone:{value:tone},lids:{value:lids}},fragmentShader:varying+air+evening+`
uniform float captureFloor;
uniform float lids[${rooms.length}];
uniform sampler2D tone;
void main(){
  float a=lids[int(U.x)];
  if(P.y<captureFloor||a<.004)discard;
  float u=fract(U.x),v=.5+U.y*${ROWS-1}.,day=(1.-night)*(1.-.62*dusk)*(1.-.75*after);
  vec3 c=mix(texture2D(tone,vec2(u,v/${ROWS*2}.)).rgb,texture2D(tone,vec2(u,(v+${ROWS}.)/${ROWS*2}.)).rgb,day);
  gl_FragColor=vec4(haze(c,P),a);
}`})
  // 部屋ごとの濃さ。溶け込む途中だけ半透明にし、それ以外は普通の面として描く。
  const set=(room,v)=>{lids[rooms.indexOf(room)]=v}
  const settle=mesh=>{mesh.visible=lids.some(v=>v>0);m.transparent=lids.some(v=>v>0&&v<1)}
  return {geometry:g,material:m,set,settle,lids,dispose:()=>tone.dispose()}
}
// 店内と灯りの面が入れ替わる帯。band m かけて溶かす。
export const veil=(d,limit,band=12)=>{const v=Math.max(0,Math.min(1,(d-limit+band)/band));return v*v*(3-2*v)}
