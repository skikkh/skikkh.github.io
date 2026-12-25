// ウォータープラザ店の棟だけで使う印刷面。公式VR Shinpo-30 で読めた文字だけを書き、読めない所は線の濃淡に留める。
import {fill,words,shape,dot,curve,latin} from './convenience-kit.js?v=171a'
import {css,upper} from './convenience-water-shell.js?v=191a'
const lines=(c,x,y,w,h,n,color)=>{for(let i=0;i<n;i++)fill(c,x,y+h*i/n,w*(i%3===2?.72:1),h/n*.42,color)}
const arrow=(c,x,y,s,color,width)=>{curve(c,[[x,y+s],[x+s,y]],color,width);curve(c,[[x+s*.3,y],[x+s,y],[x+s,y+s*.7]],color,width)}

// 2階の幕。上は淡い水色、裾は緑から黄緑の丘。白い細線は立体で重ねる。
const hill=[[.5,5.12],[2,5.1],[3.5,4.86],[5,4.76],[6.5,4.88],[7.5,4.76],[8.5,4.7],[10,4.72],[11.5,4.74],[12.5,4.86],[13.86,5]]
function curtain(c,w,h){
 const low=4.2,tall=2.36,at=u=>{let i=0;while(i<hill.length-2&&u>hill[i+1][0])i++;const [a,b]=[hill[i],hill[i+1]],t=(u-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t*t*(3-2*t)}
 for(let x=0;x<w;x+=4){
  const u=.52+13.34*x/w,m=at(u),r=Math.min(1,u/11),g=c.createLinearGradient(0,0,0,h),stop=(y,rgb)=>g.addColorStop(Math.min(1,Math.max(0,(low+tall-y)/tall)),css(rgb.map(v=>v*upper),.38))
  stop(6.56,[.5-.05*r,.57,.63]);stop(m+.55,[.55-.05*r,.605,.645]);stop(m+.2,[.5-.03*r,.605,.62]);stop(m,[.475,.59,.53]);stop(m-.3,[.545,.61,.52]);stop(4.2,[.55,.6,.52])
  c.fillStyle=g;c.fillRect(x,0,4.5,h)
 }
}
// 幕の前に浮く白い切文字。最初の漢字2字は読み取れないため、画数の濃さだけを置く。
function suikuu(c,w,h){
 // 透明な所も白にしておき、縮小したときに字の縁が黒ずまないようにする。この薄さの地は描かれない。
 c.clearRect(0,0,w,h);fill(c,0,0,w,h,'rgba(255,255,255,.012)')
 const X=u=>(u-9.2)/1.48*w,Y=y=>(6.1-y)/1.05*h,m=h/1.05,white='#f4f8fa',grey='rgba(112,128,142,.62)'
 const put=(s,l,r,b,size,weight=600,face)=>{const o={align:'center',weight,max:(r-l)*m,...(face?{face}:{})},x=X((l+r)/2);words(c,s,x-.012*m,Y(b)-.004*m,size*m,grey,o);words(c,s,x,Y(b),size*m,white,o)}
 for(const l of [9.4,9.555])for(const [a,b,e,z] of [[0,.085,.11,.012],[.02,.05,.075,.012],[0,.012,.11,.012],[.012,.004,.012,.092],[.09,.004,.012,.092]]){fill(c,X(l+a)-.008*m,Y(5.95+b+z),e*m,z*m,'rgba(112,128,142,.3)');fill(c,X(l+a),Y(5.95+b+z),e*m,z*m,'rgba(244,248,250,.62)')}
 ;['レ','ス','ト','ラ','ン'].forEach((s,i)=>put(s,9.74+.156*i,9.86+.156*i,5.957,.125))
 put('水',9.28,9.77,5.415,.49,500);put('空',10.1,10.59,5.415,.49,500)
 ;[...'SUIKUU'].forEach((s,i)=>put(s,9.43+.176*i,9.57+.176*i,5.103,.17,600,latin))
}
// 右の入口の左端に貼る青緑の案内。文字は「2F」と「水空」まで読める。
function up2f(c,w,h){
 // 上は灰青、中ほどは水色、右へ行くほど緑、裾は黄緑。左の下に濃い緑の丘が入る。
 for(let i=0;i<w;i+=4){
  const r=i/w,q=r*r,g=c.createLinearGradient(0,0,0,h),m=(a,b)=>a.map((v,k)=>v+(b[k]-v)*q),top=.74-.13*q
  for(const [t,a] of [[0,m([.32,.41,.455],[.33,.42,.44])],[.22,m([.355,.44,.49],[.36,.47,.46])],[top-.12,m([.3,.47,.53],[.37,.5,.47])],[top,m([.3,.48,.5],[.42,.53,.45])],[top+.09,m([.31,.5,.37],[.45,.55,.44])],[top+.2,[.445,.54,.41]],[1,[.45,.545,.415]]])g.addColorStop(t,css(a,.05))
  fill(c,i,0,4.5,h,g)
 }
 const ink='#5d6970',x=u=>(u-16.687)/.906*w,y=v=>(2.35-v)/2.28*h
 c.beginPath();c.roundRect(x(16.79),y(2.07),x(17.43)-x(16.79),y(1.01)-y(2.07),(x(17.43)-x(16.79))/2);c.fillStyle=css([.56,.565,.575],.05);c.fill()
 words(c,'2F',x(16.935),y(1.7),.14*h/2.28,ink,{weight:500,face:latin,max:.19*w/.906});arrow(c,x(17.2),y(1.8),.085*w/.906,ink,2.6)
 fill(c,x(16.95),y(1.6),.3*w/.906,2.4,'#a9b0b4');fill(c,x(16.95),y(1.29),.34*w/.906,2.4,'#a9b0b4')
 words(c,'水',x(16.97),y(1.378),.165*h/2.28,ink,{align:'center',weight:500});words(c,'空',x(17.25),y(1.378),.165*h/2.28,ink,{align:'center',weight:500})
 for(const u of [17.115,17.385])dot(c,x(u),y(1.39),2.6,2.6,ink)
}
// 右端の紺の掲示。上段は無目の上へ続く。白い図柄は形を読み取れないので、ぼかした明るみだけを置く。
function kindai(c,w,h){
 const y=v=>(2.76-v)/1.34*h,white='#c9cfdb'
 fill(c,0,0,w,h,css([.095,.115,.2],.05));fill(c,0,y(2.42),w,y(2.34)-y(2.42),'#14161d')
 words(c,'2F',w*.3,y(2.46),.13*h/1.34,white,{weight:500,face:latin});arrow(c,w*.62,y(2.56),.09*h/1.34,white,2.4)
 for(let i=7;i>0;i--)dot(c,w*.46,y(2.13),w*.016*i,h*.019*i,'rgba(201,207,219,.07)')
 fill(c,w*.16,y(1.9),w*.5,1.6,'#76809a')
 words(c,'近畿大学',w*.14,y(1.755),.105*h/1.34,white,{weight:700,max:w*.54});words(c,'水産研究所',w*.14,y(1.635),.105*h/1.34,white,{weight:700,max:w*.66})
 lines(c,w*.14,y(1.57),w*.64,h*.03,2,'#76809a');fill(c,w*.1,y(1.475),w*.8,2.4,white)
}
// エレベーターの案内札。黒地に白い正方形と、かごと人の図記号。
function ev(c,w,h){
 fill(c,0,0,w,h,'#17161a');fill(c,w*.19,h*.1,w*.62,h*.62,'#d9dade')
 const ink='#24242a',x=w*.5
 shape(c,[[x-w*.15,h*.27],[x-w*.02,h*.27],[x-w*.085,h*.16]],ink);shape(c,[[x+w*.02,h*.16],[x+w*.15,h*.16],[x+w*.085,h*.27]],ink)
 c.strokeStyle=ink;c.lineWidth=w*.028;c.strokeRect(x-w*.19,h*.34,w*.38,h*.31)
 for(const o of [-.11,0,.11]){dot(c,x+w*o,h*.42,w*.03,w*.03,ink);fill(c,x+w*(o-.034),h*.465,w*.068,h*.17,ink)}
 fill(c,w*.26,h*.81,w*.48,h*.03,'#8e8d94')
}
// 黒い棚の印刷物。写真では色の固まりまでしか分からない。
function rack(c,w,h){
 fill(c,0,0,w,h,'#1a1b1e');fill(c,0,0,w,h*.24,'#33363c');fill(c,w*.3,h*.1,w*.4,h*.025,'#6c7078')
 for(let j=0;j<3;j++){for(let i=0;i<4;i++){const x=w*(.04+.236*i),y=h*(.28+.24*j),a=['#6e5a55','#8a8583','#7a4a48','#5b5f68','#94796c','#4c4a50'][(i*2+j*3)%6];fill(c,x,y,w*.21,h*.19,a);fill(c,x+w*.02,y+h*.02,w*.17,h*.05,'rgba(226,222,218,.5)');fill(c,x+w*.02,y+h*.11,w*.11,h*.04,'rgba(30,28,32,.45)')}fill(c,0,h*(.475+.24*j),w,h*.014,'#0e0f11')}
}
// 縦リブの継ぎ目の影。26本分を描き、両端の1本ずつは縮小時のにじみ止め。
function rib(c,w,h){
 c.clearRect(0,0,w,h);const s=w/26
 for(let i=0;i<26;i++){const x=s*(i+.5);for(const [l,r,a] of [[-2.3,-.9,.12],[-.9,.9,.4],[.9,3.4,.1]])fill(c,x+l,-1.5,r-l,h+3,'rgba(12,13,16,'+a+')')}
}
export function waterCells(cell){
 cell('up2f',222,560,up2f);cell('kindai',210,336,kindai);cell('suikuu',360,256,suikuu);cell('rack',120,254,rack);cell('curtain',560,112,curtain);cell('ev',96,100,ev);cell('rib',780,40,rib)
}
