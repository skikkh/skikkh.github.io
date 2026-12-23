import * as T from './lib/three.module.min.js'
const chrome=0xcdd0d3,black=0x191c1f
function rounded(path,x,y,w,h,r){
 const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2
 path.moveTo(a+r,l);path.lineTo(b-r,l);path.quadraticCurveTo(b,l,b,l+r)
 path.lineTo(b,u-r);path.quadraticCurveTo(b,u,b-r,u)
 path.lineTo(a+r,u);path.quadraticCurveTo(a,u,a,u-r)
 path.lineTo(a,l+r);path.quadraticCurveTo(a,l,a+r,l)
 return path
}
function flange(width,height,r,lip){
 const outline=rounded(new T.Shape(),0,0,width,height,r)
 outline.holes.push(rounded(new T.Path(),0,0,width-2*lip,height-2*lip,r-lip))
 const g=new T.ExtrudeGeometry(outline,{depth:.012,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:5})
 g.translate(0,0,-.006)
 return g
}
function floorFinish(material){
 const w=512,h=256,pixels=new Uint8Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=i/w,v=j/h
   const edge=Math.abs(v-.5)*2
   const tile=Math.floor(u*10)+Math.floor(v*6)*3
   const joint=6*Math.max(0,1-Math.abs((u*10)%1-.5)*3)
   const grain=2*Math.sin(i*13+j*25)+3*Math.sin(i*21-j*15)
   const lux=32*Math.exp(-((edge-.243)**2)*36)
   const k=145+grain+joint+[14,2,-12,4][tile%4]+lux+7*Math.exp(-edge*edge*5)-93*Math.max(0,edge-.42)
   const o=4*(j*w+i)
   pixels[o]=k;pixels[o+1]=k-2;pixels[o+2]=k;pixels[o+3]=255
 }
 const map=new T.DataTexture(pixels,w,h)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping
 map.repeat.x=4;map.needsUpdate=true;map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 return material({map,roughness:.375,metalness:.12})
}
export function cabinFinish(b,glazing){
 const {box,bar,detail,material}=b,lining=0xeeeae6
 const floor=floorFinish(material)
 const surround=flange(1.493,.807,.091,.036),seal=flange(1.438,.752,.063,.017)
 const doorRim=flange(.446,.864,.081,.026),doorLip=flange(.412,.83,.065,.012)
 const opacity=new Uint8Array(128*64*4)
 for(let j=0;j<64;j++)for(let i=0;i<128;i++){
   const k=4*(j*128+i)
   const u=Math.max(0,Math.abs(i-63.5)-43)/19,v=Math.max(0,Math.abs(j-31.5)-6)/23
   opacity[k+1]=Math.round(255*Math.exp(-3.9*u*u-3.9*v*v))
   opacity[k+3]=255
 }
 const ao=new T.DataTexture(opacity,128,64)
 ao.minFilter=T.LinearFilter;ao.magFilter=T.LinearFilter;ao.needsUpdate=true
 const shadow=material({alphaMap:ao,transparent:true,opacity:.69,depthWrite:false,roughness:1})
 function ceiling(c){
   box(c,.003,0,17.99,.009,2.61,0xffffff,floor)
   for(let k=-6;k<=6;k++){
     const px=c+k*1.374
     box(px,2.16,0,1.36,.073,.369,0x47484c)
     for(const side of [-1,1]){
       box(px,2.167,side*.474,1.366,.036,.535,0x989899,'金属')
       box(px,2.136,side*.859,1.36,.083,.202,0x606267)
       box(px,2.084,side*.859,1.327,.036,.14,0xfffcee,'灯')
       box(px,2.09,side*1.051,1.364,.045,.169,0x929394,'金属',0,side*.265)
       box(px,2.106,side*1.176,1.366,.067,.118,0x49484c)
       for(const i of [-1,1])box(px,2.098,side*(.859+i*.096),1.364,.035,.015,0xc7cacc,'金属')
     }
     if(k%2===0)bar([px,2.044,-1.085],[px,2.044,1.085],.02,chrome,'金属')
   }
   for(let i=-5;i<=5;i++)box(c,2.104,i*.032,17.94,.034,.018,0x1b1f21)
   for(let i=-30;i<=30;i++)box(c+i*.294,2.076,0,.015,.015,.37,0x767476)
 }
 function window(x,s){
   detail(surround,'金属',x,1.328,s*1.29,chrome)
   detail(seal,'',x,1.328,s*1.28,black)
   detail(seal,'',x,1.328,s*1.402,black)
   box(x,1.328,s*1.347,1.43,.76,.008,0xffffff,glazing)
   box(x,1.778,s*1.286,1.652,.029,.049,0xbab7b1)
   box(x,1.874,s*1.256,3.159,.241,.14,0x68696d,'金属',0,s*.15)
 }
 function leaf(g,x,s,t,tint){
   const cover=(a,y,w,h)=>{
     g.box(a,y,s*1.366,w,h,.029,tint)
     g.box(a,y,s*1.332,w,h,.038,lining)
   }
   cover(x,.415,.649,.815);cover(x,1.782,.649,.233)
   for(const k of [-1,1])cover(x+k*.266,1.244,.119,.85)
   for(const z of [1.304,1.386]){
     g.detail(doorRim,'',x,1.244,s*z,black)
     g.detail(doorLip,'金属',x,1.244,s*(z-.002),chrome)
   }
   g.box(x,1.245,s*1.351,.408,.834,.006,0xffffff,glazing)
   g.box(x-t*.311,.954,s*1.347,.021,1.9,.084,black)
   g.box(x,.038,s*1.309,.644,.062,.012,chrome,'金属')
   g.box(x+t*.25,.254,s*1.308,.029,.106,.013,0x808588,'金属')
   g.box(x+t*.256,1.026,s*1.308,.058,.103,.006,0xeeeeee)
   g.box(x+t*.256,1.061,s*1.303,.056,.014,.006,0xd94b2a)
   for(const k of [-1,1])g.box(x+t*.256,1.017,s*1.303,.008,.053,.006,0xd23924,'',k*.72)
   g.box(x+t*.256,.981,s*1.303,.055,.008,.006,0x1c64bc)
   for(const k of [-1,1]){
     g.bar([x+.263*k,.035,s*1.301],[x+.263*k,.035,s*1.299],.007,0x89898a,'金属')
   }
 }
 function header(px,s,tint){
   box(px,2.039,s*1.352,1.301,.283,.093,tint)
   box(px,2.035,s*1.236,1.456,.32,.113,0x424345)
   box(px,1.869,s*1.223,1.464,.013,.146,chrome,'金属')
   for(const t of [-1,1]){
     box(px+t*.261,2.037,s*1.174,.506,.288,.019,black)
     box(px+t*.657,.932,s*1.295,.032,1.86,.032,chrome,'金属')
     bar([px+t*.71,.751,s*1.231],[px+t*.71,1.387,s*1.231],.026,chrome,'金属')
     for(const y of [.751,1.387])bar([px+t*.71,y,s*1.231],[px+t*.71,y,s*1.299],.026,chrome,'金属')
   }
   box(px,.016,s*1.125,1.293,.012,.405,0x008d56)
   box(px,.023,s*1.263,1.294,.014,.055,0xf7c938)
   box(px,.012,s*1.345,1.302,.02,.106,chrome,'金属')
   for(let j=0;j<4;j++)box(px,.024,s*(1.307+.019*j),1.293,.005,.007,0x575a5d)
 }
 function contact(x,s,w){
   box(x,.009,s*1.006,w+.668,.0008,1.013,0x212228,shadow)
 }
 return {ceiling,window,leaf,header,contact}
}
