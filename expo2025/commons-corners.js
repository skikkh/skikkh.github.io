// 045 COMMONS-C、Daichi18/19、06OC95883B/C。外壁は金属調の窯業系サイディング。
import {commonsCRest,commonsCRestBlocked} from './commons-c-rest.js'
import * as T from './lib/three.module.min.js'
export function commonsCorners(meshes,light,scene){
 const source=meshes.find(o=>o.userData.label===(scene?'2-1-0':'3-37-2'))
 if(!source||meshes.some(m=>m.name==='添付11 コモンズC側壁'))return
 const g=source.geometry,I=g.index.array,p=g.attributes.position
 if(scene?p.count!==204||I.length!==450:p.count!==6392||Math.abs(p.getX(12)+160)>4)return
 const P=[],C=[],U=[],J=[],cut=[]
 const V=(...a)=>new T.Vector3(...a)
 const W=[-157.363,-105.13,-.08285,.99656],E=[-102.862,-100.679,-.08285,.99656],B=[-160.204,-70.95,.99656,.08285]
 const iron=0x454549,gray=0x696868,stone=0x535962,steel=0xa6a5a5
 let ax=W
 function v(q,col,tag){
  const [x,z,u,r]=ax
  P.push(q.x,q.y,q.z);C.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255)
  U.push((q.x-x)*u+(q.z-z)*r,tag)
 }
 function face(t,col,k=0){
  const j=P.length/3
  for(const a of t)v(a,col,k)
  J.push(j,j+1,j+2)
  if(t.length===4)J.push(j,j+2,j+3)
 }
 const q=(u,y,d)=>V(ax[0]+u*ax[2]-(ax===E?-1:1)*d*ax[3],y,ax[1]+u*ax[3]+(ax===E?-1:1)*d*ax[2])
 function box(u,y,d,w,h,b,c,k=0){
  const t=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,l])=>q(u+w*.5*s,y+h*.5*l,d+b/2))
  const l=t.map(v=>v.clone().add(q(0,0,-b).sub(q(0,0,0))))
  face(t,c,k)
  for(let i=0;i<4;i++)face([t[i],l[i],l[(i+1)%4],t[(i+1)%4]],c)
 }
 // 原版の側壁だけを一対一で置換。小窓・開口は元の欠込みを残す。
 if(scene){
  // 携帯の遠景では側面が4枚一体になる。先に設置した正面の共有端を読んで継ぐ。
  for(let j=216;j<228;j+=3){
   const tri=[I[j],I[j+1],I[j+2]].map(i=>V().fromBufferAttribute(p,i))
   if(tri.some(t=>t.x> -157.1||t.x< -160.4))return
   for(const t of tri)if(t.y<.2)t.y=-.025
   cut.push(j);face(tri,stone,1)
  }
 }else for(let j=0;j<I.length;j+=3){
  const i=I[j],a=I[j+1],b=I[j+2],lo=Math.min(i,a,b),hi=Math.max(i,a,b)
  if(i===a||a===b||b===i)continue
  if(lo>=12&&hi<=27)ax=W
  else if(lo>=172&&hi<=187)ax=E
  else if(lo>=68&&hi<=83||lo>=4&&hi<=7)ax=B
  else if(lo>=28&&hi<=31||lo>=96&&hi<=99||lo>=132&&hi<=135||lo>=148&&hi<=151||lo>=8&&hi<=11||lo>=108&&hi<=111){
   // 開口部の元の面は室内側へ移す
   ax=lo===28||lo===96?W:lo===132||lo===148?E:B
   const offset=q(0,0,-.024).sub(q(0,0,0))
   face([i,a,b].map(h=>V().fromBufferAttribute(p,h).add(offset)),iron)
   cut.push(j);continue
  }else continue
  face([i,a,b].map(h=>V().fromBufferAttribute(p,h)),stone,1)
  cut.push(j)
 }
 if(cut.length!==(scene?4:58))return
 // 北端の折板に接続。3-37-2の面66・67のみ後退。低精細の軒先は既に下。
 if(!scene&&Math.abs(p.getX(104)+157.333)<.01&&Math.abs(p.getX(107)+102.832)<.01){
  p.setXYZ(104,-157.439925,7.5395,-104.178906)
  p.setXYZ(107,-102.939743,7.542,-99.729600)
  p.needsUpdate=true
 }
 function opening(u,w,h0,h,window=false){
  const y=h0+h/2
  for(const x of [u,u+w])box(x,y,.021,.062,h+.045,.117,window?steel:iron)
  for(const a of [h0,h0+h])box(u+w/2,a,.034,w,.067,.125,window?steel:iron)
  for(let j=0;j<2;j++){
   const x=u+w*(.25+.5*j)
   box(x,y,.002,w*.5-.053,h-.064,.026,window?0x939eaa:gray,window?2:0)
   if(!window){
    for(const y1 of [.25,h-.29])box(x+(j-.5)*(w/2-.116),y1,.04,.032,.169,.042,steel)
    const a=u+w*.5+(j-.5)*.272
    box(a,1.08,.099,.028,.336,.033,steel)
    for(const b of [.923,1.233])box(a,b,.057,.031,.026,.093,iron)
   }
  }
  box(u+w/2,y,.037,.045,h,.092,window?steel:iron)
 }
 for(const side of scene?[W]:[W,E]){
  ax=side
  box(17.12,7.418,.032,34.96,.245,.079,gray)
  box(.023,3.671,.032,.068,7.264,.084,gray)
  const [a,b]=side===W?[24.07,27.38]:[24.145,27.29]
  box(a/2,.074,.019,a,.107,.06,iron)
  box((34.3+b)/2,.074,.019,34.3-b,.107,.06,iron)
  opening(side===W?11.22:7.57,1.835,5.405,1.199,true)
  opening(a,b-a,0,side===W?3.491:3.609)
 }
 if(!scene){
 ax=B
 for(const [x,y]of [[0,8],[12.722,28],[30,51.45],[53.2,54.7]])box((x+y)/2,.073,.045,y-x,.106,.069,iron)
 box(27.36,7.418,.046,54.71,.246,.073,gray)
 opening(8,4.71,0,3.501)
 opening(51.45,1.68,0,3.607)
 // 背面中央は点群で暗部と上端を確認。開閉機構は不確定。
 opening(27.60,1.68,0,3.59)
 }
 ax=W
 if(scene){
 box(1.134,2.18,.112,.077,3.789,.103,iron)
 box(4.238,.426,.112,6.28,.081,.098,iron)
 for(const y of [.42,1.64,2.85,3.78])box(1.134,y,.102,.137,.038,.168,steel)
 for(const x of [1.55,3.48,5.46,7.17])box(x,.426,.121,.039,.122,.129,steel)
 box(4.288,1.25,.03,.221,.215,.038,0xd1cfc9)
 }else{
  // 会期の西面。二本の管が脚と重なる箇所は管の側にも色が続く。
  for(const sign of [-1,1]){
   const x=1.134+.047*sign,h=.426+.044*sign,R=.051
   let last=-1
   function ring(u,y,a,paint=0x14161d){
    const j=P.length/3
    for(let i=0;i<8;i++){
     const t=i*Math.PI/4,r=.023*Math.cos(t)
     v(q(u+r*Math.cos(a),y+r*Math.sin(a),.082+.023*Math.sin(t)),paint,0)
     if(last>=0){
      const k=(i+1)%8
      J.push(last+i,last+k,j+k,last+i,j+k,j+i)
     }
    }
    last=j
   }
   ring(x,4.074,0)
   for(let i=0;i<=3;i++){
    const a=i*Math.PI/6
    ring(x+R*(1-Math.cos(a)),h+R*(1-Math.sin(a)),a)
   }
   for(const [lo,hi,paint] of sign>0
    ?[[1.735,1.787,0xd8d6d7],[1.787,2.028,0xdf030f],[2.028,2.118,0xeeeef0],[3.586,3.773,0xd8d6d7]]
    :[[1.644,1.8,0xe6e4e4],[1.8,2.116,0xdf030f],[3.538,3.586,0xdf030f],[3.586,3.748,0x016faf]]){
    ring(lo,h,Math.PI/2)
    last=-1;ring(lo,h,Math.PI/2,paint);ring(hi,h,Math.PI/2,paint)
    last=-1;ring(hi,h,Math.PI/2)
   }
   ring(7.378,h,Math.PI/2)
  }
  for(const y of [.52,1.67,2.78,3.82])box(1.134,y,.056,.167,.023,.119,steel)
  for(const x of [1.302,2.38,3.454,4.528,5.482,7.17])box(x,.426,.056,.024,.155,.119,steel)
  // 作品脇の銘板。同形の正面70-0、70-1の白い板は字が確定するまで別に残す。
  box(4.288,1.25,.023,.218,.218,.032,0x929599)
  box(4.288,1.25,.041,.207,.207,.006,0xeeeeef)
  for(let h=0;h<4;h++){
   U[U.length-40+2*h]=(12+648*(h===1||h===2?1:0))/672
   U[U.length-39+2*h]=(282+648*(h>=2?1:0))/936-2
  }
  ax=[-102.8622,-100.67944,-.9966841,-.0813677]
  box(54.272,1.584,.014,.46,.352,.035,0xaeb2b5)
  box(54.272,1.584,.033,.446,.338,.006,0xe4e6e6)
  ax=W
 }
 // 西面《エキスポーズ》。赤・青・灰・白の境を共通辺にした面。座標は施工写真の画素上。
 const xy='1qun1lan1fqv1spj2rvf2b7v27iv36or3fyj3fyr36pv427v3p8v3lk34bh3536r4vs34h0r5alz5jvj5raz6zqr6xvr6bof6scn67zn5t675nlv58sj47s74zjz3ng33uur3yjf3agn2xhr2xh71p0n1y9z23tr5wv32gsf2q1z36qf3ag33llk3ng03agk3cc836sg29gk1dz40z5g0tkw0veg1fqs16ho1p0k1y9w2gsc23to2q1w2xh42xho29c21lam1qum2gqq4bh24h0q4vs2427u3p8u3ag23lk236qe36pu3fyq3fyi1spi27iu2b7u36oq2rve3i303cik2vuk3i4g38w03ltw2zno357o357k2izw2xt82bks2izg2mok2ixs2mms2mls22an2bkv2izj1wp31syz1szj1yiv29nf2miv2f5b2q872mkf2ml32qaj2xm32tx32vsj31bf31bn2zjb3akj36vb36vn3cg738s33cin3ec32vun2ixv2mmv2mlv2mon35332kfs2gqo4vs04xmg75844mhg4xlw78xc77247cmo7k0s7egk7pl07k287k2o7ly07ns47auw6sck6zqo6xvo6boc5wv05raw5jvg5alw536o4xm82rtu2kfu4xmi312y3na23e0u4bc63stm4d7e7pka6s8e6u3a7egm7k0u78xe7cmq77264mhi75864f2q4xma4mia4f3267ve4mib4xmb4xlz4f334f2r4mhj2tx12mit2q852vsh2qah2ml12mkd353136vl31bl2zj938w3357n38wz3v3n3v3f3ltz3jzr3aqz4hbp44cp3v3l4brp4bs942jl4859357l357p38wx3aqx3jzp38s13ec13g593cg53yjd3uup444147s54zjx5nlt58sh5t6567zl5lsd56z5554p42jn485b4j9v4bsb4brr4hbr4ub74uar4l2b4l434otr4xhk407k45ro5woo69og6ixw6qd06s8c6u3867vc4bc44d7c4l414otp4udx4l294ub54xzx4uap5az15m355ny166gx6spp6c1t66ih5x9h5x9x5xb15rrl4y3x4sjh516n4xhn5wor5g035caj6bif60df770z6u1f7pkb7nov6s8f6qd36ixz69oj5aex516l5cah5ael5e3t5lh55uo95qz565s16kjt69gp7jqh8dcl7utx845t8qad7nmd7jv178qp6zhx7jxl7i2h78sx7not770x6u1d6bid60dd5g016zix5xb25rrm6up65x9y62ty68de6y9y7ioe7o8e7b9i7me67kka75r6707m7mhy7gx6708i6m8f6cz76czb6kbv6kc76rrb6pvr74pj7jjz7ydr8xk38s038klr9ai794xz94yb9ngva5wza27z9yk79hs39p7ba0bj8xef96o381xn87hn8kfr74mf7n536tiz6x8b6tin7a5z7n4n8ikr81wz8tn78o3n8o4f7a2r7l6v7wa37fmb7ovf7ov37w9b8b278ifr8cw78x8v9jfn98bz8x6n8z1j9fpj7zur8giv8k7z81p78env8nwv8vbj92qj9n3vatqrao6ja3t7b8frb8grbfw3apvvapw3atl7b4pzbdzfbe0jbp5nbp5bblgfblhfbr23br1nbe47b4w7be53att7b327arxvaeyra3tr96i79lbf9spr8o0n90yz94q78vgb8m6r9e1bad8na7ob9lgbagyraodrakpn9nhva7szadbr8qaf96vf935v8dcn6kjv7jqj7utz5uob65s369gr5unn622367lj6xhf7yi37jov7qz7823r8obr6ke376m37ab76czr6rrz8ihz8f5j8tmjbfyb8q8v9jf3bc9b8vs78vqz9357a5vv9e8j8kbn65na5unm622265nm69cy6b7e6ruy6czq6cza67h26ke276m27qz67ab6823q8vqy8obq8vs68q8u8f5i7yi27jou6xhe67li6o525x9j5x9z62tz66ij6c1v6y9z6spr68df67h365nb65nn6o536b7f6ruz69cz6gmx6cz56m8d6kc56rr96rrx6nzc6kbs6pvo6tiw6x8874mc7n5081xk87hk8kfo8xec96o09hs09p78a0bga5vsa5wwa27w9yk49ai49ngs94xw8xk094y88s008klo7ydo7jjw74pg72ot6til7a5x78817a2p7l6t7wa18ihx8tmh8tn58o3l8ikp8o4d81wx7n4l7ub078807a2o7zuo8gis8k7w8x6k8z1g9jf09fpg9jfk98bw8x8s8ifo8cw47w988b247ov07fm87ovc7i2j7jxn7nmz6ziz78sz6zhz78qr7jv37nmf7bcb7bbv707n7f0z75r77kkb7o8f7iof7me781778183834384xj92af8t1b8jt38uwb92an8cf38pd78i038hzr8cfj7mhz7gx7708j7gwn7oab7s0j7rzv84zj88p39h3d9mmp8r4p92ad8t198jt188p184zh834184xh818181757zu181p58ent83il877h8awt90u99a358cqt8m098v998el18tdh8td996bl98619l4ha975apvtapw1b8fpbfy9bfw1b8gpbc99atqpao6ha3t59n3t92qh8vbh8nwt96d98cqv8awv90ub8m0b8v9b96db9a378hzo8i008lpo8cf08cfg8pd48uw892ak9h3c92acaaok9mmoarcoanngapicai48agawacmga3dka3ega59gaej8aatkacpca1lw9mt4a1ng9dig92e08uz48wu0935s96vc9ako93549e8g9nhsa1lza1njak7bagezaejbacpfaavbam13am0faaw3buhjbl87bfofby73cb4nc3q3c9abceufcpyvcgq7cgtbdg1nd17fcq3bes5vef7fe0ezflq7f52zf1eng9q3fr8ffpf3fyjzfwqzg9pngbhzgdcbg7q7g5vrgf5jgmjrgq9vgkq7gkrfgh27gh2vhapzh55nimrjih7vifdrisbjjcnnjrgvjyvzjyvrjk2rj8zjiw13iqjfiu83iomzioqziuabimxjios3ij7zij6zifhfimujhpk3hwybi0lrgxrfhaqrgs9jgs8vgiyvgfb3g9rfhehzh1jjgmr3i4fbidp3ibuni85jhej7gbovfi2bf6yneix7eoh7ebivf1hjeu2jeh3vf8wff8w7eu33es87edeneh57edfje2bjdymfdpc7frgvf58veqfzg6ajhm4vh7bngy2zhx7zhtini2tbhglfh1srgue7fk43ftdfg0rjf1mff5brfejzfk3zfpnnesazezpjf1jze2dnd1afdjubcmg3c7kfco97d4xnbujbbwejc3trc9avidk7giy7gbmze44rdr6ndhxjfpmzfk2natgbc5lri4avebjjdjrzdajbgl4jbbzrhwvvdjr7dg2fgdprbl9fhpirdg23hi4ne2d7dcejczend4ybc07wbycsbsssc7ncc7mwcbdkcodgckncczj4cxnccvskcvu4cmmkcvv4byn4cizkciy0bniwavpcaq48atusatt4b324be50b4w4br20be44blgcblhcbr1kbp5kbp58bdzcbe0gatl4b4pwa974apvsaz4sbqxoaas5aatlaej9ak0pai49agaxak09apidarcpannhb2gxardpapk5b4hpayvdbug9bug1bhh9c3q1c9a9c9atc5lpby71buhhbl85bfodatg9am11am0daaw1aav9agexak0bagazacmjak0raas7a59jaatna3eja3dnbjhxcmg1czelaprtak79ak7lbbzpbl9dbuj9bwehc3tpc7kdd4y9d4xlco95agyqaodqatuuad8ma7oa9lga9e1a94q68vga8m6q8kbm8o0m90yy96i69lbe9spqa3tqaeyqatt6arxuaq4acvdocvdcapk4d2ssd4mkbxzcbxz4c5ecck7oc780ardob2gwb80sbbowbw0gctbgddp0dj8sddpwd4h0d6ckd0swd0tcd4k0d6dsdbzsdbz8d0w4dc1cdc10d0wkdqv8dp00da7sd2u0da84cgmcd104c7ckbug0c3p0bhh8b4hoayvcd8coctg0d8c4cz08cx64e06qdss2dp2yegu6eba6egveed62e22udhpqd4rucviicpyucto6ceuecb4mbugac3q2bug2c3p2c7cmcgmed106dakuczfycd6mdwvmdwvye66ie80ee9wae9vydv42dpkydv4icqe6coj2cu2acu16d1f6d1dyd52ud37mcvsmcxnecs1uc7myc7nebycuc07yciznbyn7c627cmmnciy3cvv7czj7cvu7d37ncxnfd52vd1dzd1f7coj3cu2bcu17e9wbdv43dv4jel1bel1redo3e0q3dcnnd1jfd58zdpkzcqe7eoqwel1oedo0esggesgof1qkf3lsf1rgezx0e6awcmqod74cc624d58wd1jce0q0dcnkcodjcvsncs1vcknfcbdnc7nfd30od15ccgq4d8jgcpyscto4cvigd4rsdhpoe22sed60egvces00f19cfaicfurcfljcfhw0fygkg5vog7q4gdc8gf5ggbhwfyjwg9q0g9pkfwqwfr8cflq4fpf0f52wes5sf1ekef7ce0ewdg1kd17ccq38cgt8de54dp90dncsdwn4dsx0dju8d1acczfwfk2kf1jwezpgfpmwfpnkfk3wfejwf1mcescwekygesd4e80cedkcdwvwdwvkdakse2dkesawdoy5doxld4k1dy6ld6dtd0tdd0sxd6cld4h1ddpxddp1dj8tducpeeqdf2u9f8f1fc4hfhptg099fuotg251fyglfurdfljdfhw1faidf19des01egvdegu5eba5e06pdss1dp2xd105da85d2u1dqv9da7tdc11dc1ddp01d0wld0w5dbztdbz9dwd1eeuheevpepz9epytftddfk41f5bpgue5g0rhi2t9hgldh1spi8dhhvflic3tgy4pheslg88xgl75fx61g6epfprhfeo1f94tfeopfeodf3ltf95pf1qlesgpesgheoqxel19el1pe9vxe9w9e80de66hedkdekyhesd5f1mdescxedfheh55f8x5dr6le2bhdg2ddjrxdg21djr5e44pedeles85eu31g66xf8w5f8wdgsexgxypgsephgflh919hlzli2mlhpohhvaxhrllhpr9hendh5epgqldgfi5flw1frg1fyu9fcmpfk1qflw2fcmqgbtafwzyftayh79mgor2heneh5eqhprahvayhrlmhx7yhtimhm4uh7bmgy2ygl4igdpqg6aie2d6eqfyf58udceidajadpc6dhxidymef8x6eh56frguf3luf1rif7bif95qfeoqf94ufvbufeoeg8aag0veg4lig4mefroefpuafrpiftjmfcx6f7e2fb3egfpsftjkfrpggqtsgujch7i4hrvgi4usi4v8hzbohkioh7ksgwgwgjjcgaa4g11gg120g2wkfo40filsfo58fewgf7e0fb3cfcx4i2mki85ghej4hpoghlzkhgfkh918gxyogseog66wgsewf1hgf8w4eu2geh3sebjgebiseix4eoh4f6ykfi28gbosfeo3feoffvbvfprjfx63g6ergl77g88zhesngy4ric3vhvfnhvgfidz7h1uvhetbincniadbgwdbi8l7ine7hguvg2wnge07gle3g11jgaa7gjjfgwgzh7kvhzbrhkirgujfh7i7hrvjgqtvfpubftjngfpvfrofg4mfg4ljg8abg0vfi4vbgsm7goxrgqszi4uvfo5bfilvfq2zfo43fz8ng123fq03fq0zhmhjh0a7gr1vi34vhvq7i503iakfijtvihzvhmifh40ngnejh0c7hbhvh437gyjjhf7rgwpzicjnhu1rhf9rieevj2hvipivj9x3j69fjbsvk1rfjosnjj8zkcv7k5gjktirkk9fl6gjl2r7l2rjlwevlhlzlfszla9bl4pbk3p3krrrk3ork98fko1fkxa3kx9bjbuvk3mnkcvfj4ifjbwnj4hbiel3iekvintrint7itcrirfriwzfiwyvipjfipjrhqdji1hfief3h7wnhdgbhizbguxzg8orfxg3gc9fgnfbgr4vgwr3kpu3j6b7g8mrh2bbjbubj69zijz3h79nh5ergqlfgor3gbtbfk1rftazfwzzfrg3flw3gfi7fyubhmt5iel1iekthj3lh7zhgrapg6utfq2xftttfzedg8mpg8ophqdhhiz9hdg9i1hdijz1ief1ipjdipjpiwytiwzdirfpitcpint5intpguxxh7wlge05g2wlg121hgutgle1ine5i8l5initijtti501iakdi34th0a5hmhhhvq5gc9dgr1tfxg1fq0xfq01fz8lgxn1gmjpgq9theali7whhg51jcn1jrgtjcnlisbhimrhih7tifdphwvthpiphi4lhapxh55lgh2tgkrdgh25gkq5idp2ibumiucmi4fagbmygmr2h1jig9regfb2gs9igs8ugiy6giyugxrehaqqhpk2i4aui0lqhwyaidk6imuiifheij6yij7yiucaios2imxihehyicjmihzuhmiehu1qhf9qgwr2h2bagwpyhf7qgr4ugyjih436gnfagneih0c6h40mhbhuiadaincmilfqgwdagqsygoxqgsm6h1uuhetahvgeidz6ioqwios0iuc8iua8iu80iqjciw10iomwj8zgjk2ojyvwk2lcjywok2lwjnu4jx5ojx54jnusjprojps0koy0khjcjz1ckjegkbzwjx7ciuckjsesipisj2hskcskl6ggl2r4l2rgktiokk9ckcv4k5ggjoskk1rcjbu8jj8wj69wj69cjbssj9x0jbwlj4idk3p1j4h9j6b5jbutkpu1kcvdk3mlkx99kxa1ko1dk98dk3oplvdtm2rtlx7plo01lgl9lcw9lpvplm6llm7hlvhtlz6tlpx9lb59lb4tl1vhkdttkn35k4k1k2nxjx3hjx2pk2m9k2lxk2ldlro1l965l3n1l1rxkoy3lb5blb4vjps3jz1fkhjfjprrjx5rjx57jnu7jnuvk2lzjywrjx2rk2mbk4k3k2nzjx3jl1vjkn37kdtvl4p8krrom9hgla98lfswlhlwlwesm5owm7jcmq4kmq3gne7wnaicmvowng2wnea0nakwn1bkmzh4mod4mgwslpxblz6vm2w3lm7jlm6nl3n3lcwblglbl1rzl967lvdvma63m2rvmhknmc2vlz5flz6bm2vrlpvrlo03m2vom2w0mjjglz68lz5cmc2smhkkmoygmsnsn5lond0gngpgnd18n1xwmulsn5owmybwmumgnaifne7znai3mvozmq4nm7jfm5ozmq3jmq2rmttjmzdvmf7amdcymf82mkramu02mkqumodemofmmtzumq8ancgenlpao61enuxinpcenuwyo9q6njs6ne7yng2ynai2mttimzdumq2qnnfuo9paoj4eomtaofeao9v2npi6o9vinjyunwxinpiqnjy2mmn2mqcamqbeo9qiodj2mkswmmn0mf80m5zkm2a0m43om7ssmdcwmqc9mmn1mksxnjytnwxho9w1o9x1njs7ng2znea3npcfnuwzo9q7o61fo9qjnuxjncgfnlpbmodfmq8bmod7mzh7n1bnnakzmqbfmqcbnjyvnjy3mumjmybzn7lbmulvn5oznd1bn1xzngpjnd0jp7prp9j7p5tnp0bjourjouqrp09bnmcfnxfnnvivnme7nq3bp5sjop4ro8gvoe0fo2x3nq3anme6oag2nmcenxfmnviuo2x2o8guop4qp09aouqqourip0binpirnwxjo9w3npi7o9vjounloe0dp5shp07lp221p7m1p9ghpf0hpmetpkm1ps19ptwhpxldp7ppp9j5p5tlpvnbpmevpkm3qe4zqlj3qe4nqr3bqr3rq8mfq4yrq8nfpvpvqe7jq6tjq6tvqr4jqe6nr5wbr273rbffr7qbqsxjqyhvr7pfqndjqswvqnd3rf3nr3zjrmhzrisnrod3rknzrdazr7rfrs2vrodjriuvrs3frdbzrh27rh1rrdcfquwnqlnvpxlfps1bpxkvr7rvrberqjo5qlj1qr39qndhqsxhqyhtrbepr7pdr7q9rbfdr271r5w9qr4hqe6lq6thqe7hpxktq6ttpvptq4ypq8ndqr3pq8mdrdbxrdcdrh1prs3drtyprqa9rkr1rodhrs2trod1riutr7rdr7rtrdaxrknx7f0w7bbs7bc87oa87rzs7s0g7gwkc781bxz5bxzdctg1cz09cx65ck7pc5edd4mlcvddcvdpd8c5d8cpd2std8kjd8k3d15fdjnzd8jjdncvdsx3dwn7de57dp93d30rdca3djordndvdjnxd8k1d8khdndtdjopdca1dy6kdoxkdoy4eeugepysepz8eevodwd0'
 const idx='00000100200300000200400500600700400600800700600900800600a00900600b00c00d00e00b00d00f00g00h00i00f00h00j00i00h00k00j00h00l00m00n00o00l00n00p00o00n00q00p00n00r00q00n00s00r00n00t00u00s00v00w00x00y00v00x00z00y00x01000z00x01101201300201101300300201300600301300s00n01400601301500a00601500s01400k00a01501601700a01601801701600s00k00h00t00s00h00x00t00h01801601000x00h00e01801000x00d01800x00e00d00x01901a01b01c01901b01d01c01b01e01d01b01f01e01b01g01f01b01h01g01b01i01h01b01j01k01i01l01j01i01m01l01i01n01o01m01p01n01m01q01p01m01r01q01m01i01b01r01m01i01r01s01t01u01v01s01u01w01x01y01z01w01y02001z01y02102202002302102002402302002502402002602502002702802901u02702901v01u02902602001y02a02601y02b02a01y01v02902b01y01v02b02c02d02e02f02c02e02g02h02f02i02j02k02l02m02i02n02l02i02o02n02i02p02o02i02q02p02i02r02q02i02s02r02i02e02s02i02g02f02e02k02g02e02i02k02e02t02u02v02w02t02v02x02y02w02z02x02w03002z02w03103203003303103003403303003503403003603503003703803903a03703903b03a03903c03b03903d03e03f03g03d03f03h03g03f03i03j03h03k03i03h03l03m03n02v03o03l02w02v03l03002w03l03c03903603p03c03603h03f03p03k03h03p03n03k03p03003l03n03603003n03p03603n03q03r03s03t03q03s03u03v03w03x03y03u03z03x03u04004103z04204003z04304203z04404303z04504604404704504404804704404904804404a04904404b04a04404c04b04404d04c04404e04d04404f04e04404g04f04403t03s04g04h03t04g03w04h04g03u03w04g03z03u04g04403z04g04i04j04k04l04i04k04m04n04l04o04p04m04q04o04m04r04s04t04u04v04r04w04x04u04y04w04u04z05004y05104z04y04k05205304l04k05304m04l05304u04r04t04y04u04t05104y04t04m05305404q04m05405104t05504q05405105504q05105605705805905605805a05905805b05a05805c05d05e05f05c05e05g05f05e05h05g05e05i05h05e05j05k05l05m05j05l05n05o05p05q05r05s05t05q05s05u05t05s05n05p05u05s05n05u05v05w05x05y05v05x05z05y05x06005z05x06106005x06206306106406206106506406106606506105x06606106706806906a06706906b06c06d06e06b06d06f06e06d06g06h06f06i06g06f06j06i06f06k06j06f06l06k06f06m06l06f06d06m06f06n06o06p06q06n06p06r06q06p06s06r06p06t06u06s06v06t06s06w06v06s06p06x06w06s06p06w06y06z07007106y07007207107007307207007407307007507407007607507007707607007807907707007807707a07b07c07d07a07c07e07d07c07f07g07e07h07f07e07i07h07e07j07i07e07k07j07e07l07k07e07m07l07e07n07m07e07o07n07e07p07o07e07q07p07e07r07q07e07s07r07e07c07t07s07e07c07s07u07v07w07x07y07u07z08007x08108207z08308408108508308108608508108708608107w08808707x07u07w07z07x07w08107z07w08708107w08908a08b08c08908b08d08c08b08e08d08b08f08g08e08h08f08e08i08j08h08k08i08h08l08m08k08n08o08l08p08n08l08q08p08l08r08q08l08s08r08l08t08u08v08w08t08v08x08w08v08y08x08v08z08y08v09008z08v09109008v08b09108v08e08b08v08k08h08e08l08k08e08s08l08e09208s08e08v09208e09309409509609309509709609509809709509909809509a09b09c09d09a09c09e09d09c09f09e09c09g09f09c09h09i09j09509h09j09909509j09g09c09909j09g09909k09l09m09n09o09p09q09n09p09r09q09p09s09r09p09t09s09p09u09v09w09x09y09z0a009x09z0a10a20a30a40a50a60a70a80a40a90aa0ab0ac0ad0a90ae0af0ac0ag0ae0ac0ah0ag0ac0ai0ah0ac0aj0ak0ai0al0am0an0ao0ap0aq0ar0ao0aq0as0ar0aq0at0as0aq0au0at0aq0av0au0aq0aw0ax0av0ay0aw0av0az0b00ay0b10b20b30b40b50b60b70b40b60b80b70b60b90b80b60ba0b90b60bb0ba0b60bc0bb0b60bd0be0bf0bg0bh0bi0bj0bk0bg0bl0bj0bg0bm0bl0bg0bn0bm0bg0bo0bn0bg0bp0bq0bo0br0bp0bo0bs0br0bo0bt0bu0bs0bv0bt0bs0bw0bx0bv0by0bz0bw0c00by0bw0c10c00bw0c20c10bw0c30c40c50c60c70c30c80c90ca0cb0c80ca0cc0cd0ce0cf0cc0ce0cg0cf0ce0ch0cg0ce0ci0cj0ck0cl0cm0cn0co0cl0cn0cp0cq0cr0cs0ct0cu0cv0cs0cu0cw0cv0cu0cx0cw0cu0cy0cx0cu0cz0d00cy0d10d20d30d40d50d609m0d70d409k09m0d40d809k0d409t09p0d80a009z09u0ai0ac0a90aj0ai0a90av0aq0d90az0ay0av0bc0b60b10bo0bg0bi0bs0bo0bi0bw0bv0bs0ch0ce0cb0cy0cu0cp0cz0cy0cp0da0cz0cp0d80d40d609t0d80d609w09t0d60a009u09w0aj0a90ab0an0aj0ab0av0d90db0bc0b10b30bf0bc0b30bs0bi0dc0bw0bs0dc0da0cp0cr0dd0da0cr09w0d60d10an0ab0a70al0an0a70db0al0a70bf0b30de0bw0dc0df0c20bw0df0c50c20df0dd0cr0co0dg0dd0co09w0d10d30a009w0d30db0a70a40bf0de0az0c50df0bd0dg0co0cn0dh0dg0cn0d30dh0cn0db0a40a60av0db0a60c50bd0bf0c30c50bf0d30cn0di0a00d30di0a30a00di0av0a60dj0c30bf0az0c60c30az0a30di0dk0c60az0av0dl0c60av0ca0dl0av0cb0ca0av0a30dk0ci0cb0av0dj0ch0cb0dj0ck0ch0dj0a30ci0ck0a10a30ck0dj0a10ck0dm0dn0do0dp0dm0do0dq0dp0do0dr0dq0do0ds0dr0do0dt0du0dv0dw0dt0dv0dx0dw0dv0dy0dz0dx0e00dy0dx0e10e20e00e30e10e00e40e30e00e50e40e00e60e50e00e70e60e00e80e70e00e90e80e00ds0do0e90dx0dv0ea0e00dx0ea0ds0e90e00ea0ds0e00eb0ec0ed0ee0eb0ed0ef0ee0ed0eg0eh0ef0ei0eg0ef0ed0ei0ef0ej0ek0el0em0ej0el0en0eo0em0el0ep0en0em0el0en0eq0er0es0et0eq0es0eu0et0es0ev0eu0es0ew0ex0ey0ez0ew0ey0f00ez0ey0f10f00ey0f20f10ey0f30f20ey0f40f30ey0f50f40ey0f60f50ey0f70f60ey0f80f70ey0f90f80ey0fa0f90ey0fb0fa0ey0fc0fb0ey0fd0fc0ey0fe0fd0ey0ff0fg0fe0fh0ff0fe0fi0fj0fh0fk0fi0fh0fl0fk0fh0fm0fl0fh0fn0fm0fh0fo0fn0fh0ey0fo0fh0fe0ey0fh0fp0fq0fr0fs0fp0fr0ft0fs0fr0fu0ft0fr0fv0fu0fr0fw0fv0fr0fx0fw0fr0fy0fx0fr0fz0fy0fr0g00g10fz0g20g00fz0fr0g30g20fz0fr0g20g40g50g60g70g40g60g80g70g60g90g80g60ga0g90g60gb0ga0g60gc0gd0gb0ge0gc0gb0gf0ge0gb0gg0gf0gb0gh0gg0gb0gi0gh0gb0gj0gk0gi0gl0gj0gi0gm0gn0gl0gb0g60gm0gi0gb0gm0gl0gi0gm0go0gp0gq0gr0gs0go0gt0gr0go0gu0gt0go0gv0gu0go0gw0gv0go0gq0gw0go0gx0gy0gz0gz0gy0h00h10gz0h00h20h10h00h30h40h50h60h30h50h70h60h50h80h90h70ha0hb0hc0hd0he0ha0hf0hg0hd0hh0hi0hj0hk0hh0hj0hl0hk0hj0hm0hl0hj0gx0gz0hm0hn0gx0hm0h20h00ho0h50h20ho0h70h50ho0h80h70ho0hd0ha0hc0hf0hd0hc0hm0hj0hf0hn0hm0hf0hp0hn0hf0hq0hp0hf0h80ho0hq0hr0h80hq0hf0hc0hs0hr0hq0hf0hs0hr0hf0ht0hu0hv0hw0ht0hv0hx0hw0hv0hy0hx0hv0hz0hy0hv0i00hz0hv0i10i00hv0i20i10hv0i30i20hv0i40i30hv0i50i60i70i80i50i70i90i80i70ia0i90i70ib0ia0i70ic0ib0i70id0ie0if0ig0id0if0ih0ig0if0ii0ih0if0ij0ii0if0ik0ij0if0il0ik0if0im0il0if0in0im0if0io0in0if0ip0io0if0iq0ir0is0it0iq0is0iu0it0is0iv0iu0is0iw0iv0is0ix0iw0is0iy0ix0is0iz0iy0is0j00iz0is0ic0i70j00ip0if0j10is0ip0j10ic0j00is0j10ic0is0j20j30j40j50j20j40j60j50j40j70j60j40j80j70j40j90ja0jb0jc0jd0j90je0jc0j90jf0je0j90jg0jf0j90jh0ji0jg0jj0jk0jh0jl0jj0jh0jm0jl0jh0jn0jm0jh0jo0jn0jh0jp0jo0jh0jq0jp0jh0jr0jq0jh0js0jr0jh0jt0js0jh0ju0jv0jt0jw0ju0jt0jx0jw0jt0jy0jz0jx0k00jy0jx0k10k00jx0k20k30k10j90jb0k20jg0j90k20jh0jg0k20jt0jh0k20k10jx0jt0k20k10jt0k40k50k60k70k40k60k80k70k60k90k80k60ka0kb0kc0kd0ke0kf0kg0kd0kf0kh0ki0kj0kk0kl0km0kn0kk0km0ko0kp0kq0kr0ko0kq0ks0kr0kq0kt0ks0kq0ku0kt0kq0kv0kw0kx0ky0kz0l00l10l20l30l40l50l60l70l80l90la0l70l90lb0la0l90lc0ld0le0lf0lc0le0lg0lf0le0lh0lg0le0li0lh0le0lj0li0le0lk0lj0le0ll0lm0lk0ln0lo0lp0lq0ln0lp0lr0lq0lp0ls0lr0lp0lt0lu0ls0lv0lt0ls0lw0lv0ls0lx0lw0ls0ly0lz0m00m10m20ly0m30m40m10m50m30m10m60m50m10m70m60m10m80m70m10m90ma0mb0mc0md0m90me0mf0mg0mh0me0mg0mi0mh0mg0mj0mk0ml0mm0mj0ml0mn0mm0ml0mo0mn0ml0mp0mo0ml0mq0mp0ml0mr0mq0ml0ms0mr0ml0mt0ms0ml0mu0mv0mt0mw0mu0mt0mx0my0mz0n00n10mx0n20n00mx0n30n20mx0n40n30mx0n50n60n70n80n50n70n90n80n70na0nb0nc0nd0na0nc0ne0nf0ng0nh0ni0ne0nj0nh0ne0nk0nj0ne0nl0nk0ne0nm0nl0ne0nn0no0np0nq0nr0nn0ns0nq0nn0nt0ns0nn0nu0nt0nn0nv0nw0nx0ny0nv0nx0nz0o00ny0o10nz0ny0o20o30o40o50o60o70kg0kf0ka0kj0kg0ka0kh0kj0ka0ku0kq0o80l40l60l10lb0l90l40le0lb0l40lk0le0l40lx0ls0lp0m00lx0lp0ly0m00lp0m80m10ly0o90m80ly0mi0mg0oa0mt0ml0ob0mw0mt0ob0n40mx0mz0oc0n40mz0n90n70od0oe0n90od0nm0ne0ng0nu0nn0np0of0nu0np0og0of0np0kh0ka0kc0oh0kh0kc0km0oh0kc0kn0km0kc0oi0kn0kc0ku0o80oi0o90ly0lp0oj0o90lp0mb0oj0lp0oc0mz0ok0oe0od0ol0om0oe0ol0nm0ng0on0np0nm0on0oi0kc0oo0mb0lp0op0m90mb0op0oc0ok0mw0oq0oc0mw0om0ol0or0np0on0os0og0np0os0oi0oo0ot0m90op0ou0om0or0ov0og0os0nd0nx0og0nd0oi0ot0o50ku0oi0o50m90ou0ow0mc0m90ow0nx0nd0nc0ny0nx0nc0ku0o50o70kx0ku0o70mc0ow0ll0oa0mc0ll0ny0nc0ox0o10ny0ox0kx0o70o20kv0kx0o20oa0ll0lk0mi0oa0lk0o10ox0oy0oz0o10oy0p00oz0oy0kv0o20o40mi0lk0l40p00oy0om0o40p00om0kv0o40om0mi0l40l10ob0mi0l10kv0om0ov0ob0l10l30kv0ov0oq0l00kv0oq0ob0l30ky0mw0ob0ky0l00oq0mw0ky0l00mw0p10p20p30p40p50p10p60p40p10p70p80p60p90pa0pb0pc0p90pb0pd0pe0pc0pf0pg0ph0pi0pf0ph0pj0pi0ph0pk0pl0pj0pm0pk0pj0pn0pm0pj0po0pp0pn0pq0pr0po0ps0pt0pu0pv0ps0pu0pw0pv0pu0px0py0pw0pz0q00px0q10q20pz0q30q10pz0q40q30pz0p30q40pz0p10p30pz0pc0pb0p70pd0pc0p70ph0pd0p70pj0ph0p70pn0pj0p70po0pn0p70pq0po0p70pu0pq0p70pw0pu0p70px0pw0p70p10pz0px0p60p10px0p70p60px0q50q60q70q80q50q70q90qa0qb0qc0q90qb0qd0qe0qc0qf0qd0qc0qg0qf0qc0qh0qg0qc0qi0qj0qh0qk0ql0qm0qn0qk0qm0qo0qn0qm0qp0qo0qm0qq0qp0qm0qr0qq0qm0qs0qr0qm0qt0qs0qm0qu0qt0qm0qv0qu0qm0qw0qv0qm0qx0qw0qm0qy0qx0qm0qz0qy0qm0r00qz0qm0q70r00qm0qc0qb0q80qh0qc0q80qi0qh0q80q70qm0qi0q80q70qi0r10r20r30r40r10r30r50r40r30r60r70r50r80r60r50r90r80r50r30r90r50ra0rb0rc0rd0ra0rc0re0rf0rd0rg0re0rd0rh0rg0rd0ri0rh0rd0rj0ri0rd0rk0rj0rd0rl0rk0rd0rm0rn0ro0rc0rm0ro0rl0rd0rc0ro0rl0rc0rp0rq0rr0rs0rp0rr0rt0rs0rr0ru0rt0rr0rv0ru0rr0rw0rv0rr0rx0rw0rr0ry0rx0rr0rz0ry0rr0s00rz0rr0s10s00rr0s20s10rr0s30s20rr0s40s30rr0s50s40rr0s60s50rr0s70s80s60s90s70s60rr0s90s60sa0sb0sc0sd0sa0sc0sc0sb0se0sf0sg0sc0sh0sf0sc0si0sh0sc0sc0sg0sj0sk0sc0sj0sl0sk0sj0sm0sl0sj0sn0sm0sj0so0sn0sj0sp0so0sj0sq0sr0sp0ss0sq0sp0st0ss0sp0su0st0sp0sv0su0sp0sw0sv0sp0sx0sy0sw0sz0t00sx0t10sz0sx0t20t30t40t50t60t20t70t50t20t80t90t70ta0tb0t80tc0ta0t80td0te0tc0tf0td0tc0tg0tf0tc0th0tg0tc0sc0th0tc0sd0sc0tc0ti0sd0tc0si0sc0se0sp0sj0tj0sw0sp0tj0sx0sw0tj0t80t70t20ti0tc0t80si0se0tk0sx0tj0tl0t10sx0tl0t40t10tl0ti0t80t20tk0ti0t20si0tk0t20t40tl0tm0si0t20t40tm0si0t40tn0to0tp0tq0tr0tn0ts0tq0tn0tt0ts0tn0tu0tt0tn0tv0tu0tn0tw0tv0tn0tx0tw0tn0ty0tz0tx0u00ty0tx0u10u00tx0u20u30u10u40u20u10u50u40u10u60u50u10u70u60u10u80u70u10tp0u80u10tn0tp0u10tx0tn0u10u90ua0ub0uc0u90ub0ud0uc0ub0ue0uf0ud0ug0uh0ue0ui0ug0ue0uj0uk0ui0ul0uj0ui0um0ul0ui0un0um0ui0uo0un0ui0up0uo0ui0uq0up0ui0ur0uq0ui0us0ur0ui0ut0uu0us0uv0ut0us0uw0ux0uv0uy0uz0uw0ub0uy0uw0ue0ud0ub0us0ui0ue0uv0us0ue0ub0uw0uv0ue0ub0uv0v00v10v20v30v40v00v50v30v00v60v70v50v80v90v60va0v80v60vb0va0v60vc0vb0v60vd0ve0vf0vg0vh0vi0vj0vg0vi0vk0vj0vi0vl0vk0vi0vm0vl0vi0vn0vm0vi0vo0vp0vn0v00v20vo0vc0v60v50vf0vc0v50vd0vf0v50vn0vi0vq0vo0vn0vq0v00vo0vq0vd0v50v00vr0vd0v00vq0vr0v00vs0vt0vu0vv0vs0vu0vw0vv0vu0vx0vw0vu0vy0vx0vu0vz0vy0vu0w00vz0vu0w10w00vu0w20w30w10w40w20w10w50w60w40w10vu0w70w50w40w10w80w50w10w70w80w10w90wa0wb0wc0w90wb0wd0wc0wb0we0wd0wb0wf0wg0wh0wh0wg0wi0wj0wh0wi0wk0wj0wi0wl0wk0wi0wm0wl0wi0wn0wm0wi0wo0wn0wi0wp0wo0wi0wq0wp0wi0wr0wq0wi0ws0wr0wi0wt0ws0wi0wu0wv0ww0wx0wu0ww0wy0wz0wx0x00x10wy0x20x00wy0x30x20wy0x40x50x60x70x40x60x80x90x70xa0x80x70xb0xc0xa0xd0xb0xa0xe0xd0xa0xf0xe0xa0xg0xf0xa0xh0xg0xa0wh0xi0xh0wf0wh0xh0xj0wf0xh0xk0xj0xh0wt0wi0xl0wy0wx0ww0x30wy0ww0x60x30ww0x70x60ww0xa0x70ww0xk0xh0xa0xm0xk0xa0xn0xm0xa0xl0xn0xa0wt0xl0xa0ww0wt0xa0xo0xp0xq0xr0xs0xt0xu0xr0xt0xv0xu0xt0xw0xv0xt0xx0xw0xt0xy0xx0xt0xz0xy0xt0y00y10xz0y20y30y00y40y20y00y50y40y00y60y50y00xq0y60y00xo0xq0y00y70xo0y00y80y70y00xt0y80y00xz0xt0y00y90ya0yb0yb0ya0yc0yd0yb0yc0ye0yd0yc0yf0ye0yc0yg0yf0yc0yh0yg0yc0yi0yh0yc0yj0yi0yc0yk0yj0yc0yl0yk0yc0ym0yl0yc0yn0ym0yc0yo0yn0yc0yp0yo0yc0yq0yp0yc0yr0ys0yq0yt0yr0yq0yu0yt0yq0yv0yu0yq0yw0yv0yq0yx0yw0yq0yy0yx0yq0yz0yy0yq0z00yz0yq0z10z00yq0z20z10yq0z30z20yq0z40z30yq0z50z40yq0z60z50yq0z70z60yq0z80z90z70za0zb0z80zc0zd0ze0zf0zc0ze0zg0zf0ze0zh0zg0ze0zi0zh0ze0y90yb0zi0zj0y90zi0yq0yc0zk0za0z80z70zj0zi0ze0zl0zj0ze0zm0zl0ze0yq0zk0zn0za0z70yq0ze0za0yq0zm0ze0yq0zn0zm0yq0zo0zp0zq0zr0zs0zo0zt0zu0zv0zw0zt0zv0zx0zy0zw0zz1000zx1011020zz10310410110510310110610510110710810910a10b10710c10a10710d10c10710e10d10710f10e10710g10h10f10i10j10g10k10l10i10m10k10i10n10m10i10o10n10i10p10q10o0zq10p10o0zr0zo0zq0zv0zr0zq0zw0zv0zq0zx0zw0zq0zz0zx0zq1010zz0zq1061010zq1091060zq1071090zq10f1070zq10g10f0zq10i10g0zq10o10i0zq10r10s10t10u10v10r10w10x10u10y10w10u10z10y10u11010z10u11111010u11211110u11311210u11411511611711411611811911711a11b11811c11a11811d11e11c11f11d11c11g11f11c11h11g11c11i11h11c11j11i11c11k11j11c11l11k11c11m11n11o11p11m11o10t11p11o10r10t11o10u10r11o11310u11o11611311o11711611o11811711o11l11c11811o11l11811q11r11s11t11u11v11w11x11t11y11z11w12011y11w12112212012312112012412312012512412012612512012712612012812712012912812012a12912012b12c12d12e12b12d12f12e12d12g12h12f12i12g12f11s12j12k11q11s12k12a12011w12l12a11w12i12f12d12k12i12d11q12k12d11v11q12d11t11v12d12l11w11t12d12l11t12m12n12o12p12m12o12q12r12p12s12t12q12u12v12s12w12u12s12x12w12s12y12x12s12z12y12s13013112z13213012z13313413212o13313212p12o13212q12p13212s12q13212z12s13213513613713813513713913813713a13913713b13a13713c13b13713d13c13713e13d13713f13e13713g13f13713h13g13713i13h13713j13i13713k13j13713l13m13k13n13l13k13o13p13n13q13o13n13r13q13n13s13r13n13t13s13n13713t13n13k13713n13u13v13w13x13u13w13y13x13w13z13y13w14013z13w14114013w14214113w14314414214514614314714514314814714314914814314a14914314b14a14314c14b14314d14c14314e14d14314f14e14313w14f14314213w14314g14h14i14j14g14i14k14j14i14l14k14i14m14n14l14o14p14m14q14r14o14s14t14q14u14v14s14w14x14y14z15014w15114z14w15215315415515215415615515415715615415815715415915815415a15b15915c15d15e15f15c15e15g15h15i15j15g15i15k15j15i15l15k15i15m15l15i14l14i15n14m14l15n14o14m15n14s14q14o14u14s14o15915415115a15915115o15a15115m15i15f14u14o15n15p14u15n15q15p15n15r15q15n14y15r15n15o15114w15s15o14w15e15s14w15f15e14w14y15n15m15f14w14y15m15f14y15t15u15v15w15t15v15x15y15w15z15x15w16015z15w16116216316416516116616416116716616116816716116916816116a16916116b16a16116c16d16b16e16f16g16h16e16g16i16h16g16j16k16l16m16j16l16n16o16m16p16n16m16q16r16p16s16t16u16v16w16s16x16y16v16z17017117216z17117317217117417317117517417117617517117717817617917717617a17917617b17a17617c17b17617d17c17617e17f17g17h17i17j17k17h17j17l17k17j17m17l17j17n17m17j17o17n17j17p17o17j17q17p17j17r17q17j17s17t17r17u17v17w17x17y17z18017x17z18118017z16015w15v18216015v18318215v16318315v16116315v16b16115v16c16b15v18416c15v18518415v16i16g18518616i18517617116x17d17616x18717d16x17g18716x17e17g16x17r17j18818515v18918618518917e16x16v18618918118a18618117e16v16s18a18117z16l18a17z17e16s16u18817e16u16l17z17u16m16l17u18816u18b16m17u17w18818b18c17r18818c16m17w18d16p16m18d17r18c16q16p18d17s17r16q16p17s17r16p18e18f18g18h18e18g18i18h18g18j18k18l18m18n18j18o18p18m18i18g18o18l18i18o18m18j18l18o18m18l18q18r18s18t18q18s18u18t18s18v18u18s18w18v18s18x18y18z19018x18z19119018z19219319419519219419619719519819619519919819519a19919519b19a19519c19b19519d19c19519e19d19519f19e19518s19f19519118z18w19g19118w18s19519419g18w18s19h19g18s19419h18s19i19j19k19l19m19i19n19o19l19p19n19l19q19p19l19r19s19q19t19r19q19u19v19w19x19y19u19z19x19u1a019z19u1a11a019u1a21a119u19k1a219u19i19k19u19l19i19u19t19q19l19w19t19l19u19w19l1a31a41a51a61a31a51a71a81a61a91a71a61aa1a91a61ab1aa1a61ac1ab1a61ad1ac1a61ae1ad1a61af1ae1a61ag1af1a61ah1ag1a61ai1ah1a61aj1ai1a61ak1aj1a61al1ak1a61am1an1al1a51ao1am1a61a51am1al1a61am1ap1aq1ar1as1ap1ar1at1au1av1aw1at1av1ax1aw1av1ay1ax1av1az1ay1av1b01b11az1b21b01az1b31b21az1b41b31az1b51b61b71b81b51b71b91b81b71ba1b91b71bb1ba1b71bc1bb1b71bd1be1bf1ar1bd1bf1as1ar1bf1bg1as1bf1az1av1bg1b41az1bg1b71b41bg1bc1b71bg1bf1bc1bg1bh1bi1bj1bk1bh1bj1bl1bk1bj1bm1bn1bl1bo1bm1bl1bp1bo1bl1bq1br1bs1bt1bq1bs1bu1bt1bs1bv1bu1bs1bw1bv1bs1bj1bw1bs1bp1bl1bj1bx1bp1bj1bs1bx1bj1by1bz1c01c11by1c01c21c11c01c31c21c01c41c31c01c51c41c01c61c51c01c71c61c01c81c71c01c91ca1cb1cc1c91cb1cd1ce1cc1cf1cg1cd1ch1cf1cd1ci1ch1cd1cj1ci1cd1ck1cj1cd1cl1cm1ck1cn1cl1ck1co1cp1cq1cr1co1cq1cs1cr1cq1ct1cu1cv1cw1ct1cv1cx1cw1cv1cy1cx1cv1cz1cy1cv1cb1cz1cv1ck1cd1cc1cn1ck1cc1cq1cn1cc1cs1cq1cc1cb1cv1cs1cc1cb1cs1d01d11d21d31d01d21d41d31d21d51d41d21d61d51d21d71d61d21d81d71d21d91d81d21da1d91d21db1dc1da1dd1de1db1df1dd1db1dg1df1db1dh1dg1db1di1dh1db1da1d21di1db1da1di1dj1dk1dl1dm1dj1dl1dn1dm1dl1do1dn1dl1dp1dq1dr1ds1dp1dr1dt1ds1dr1du1dt1dr1dv1du1dr1dw1dv1dr1do1dl1dw1dr1do1dw1dx1dy1dz1e01e11e21e31e01e21e41e31e21e51e41e21e61e71e81e91e61e81ea1e91e81eb1ea1e81ec1ed1eb1ee1ec1eb1ef1ee1eb1eg1ef1eb1eh1eg1eb1ei1eh1eb1ej1ei1eb1ek1ej1eb1dx1dz1el1em1dx1el1e51e21en1e81e51en1eb1e81en1ek1eb1en1em1el1ek1eo1em1ek1en1eo1ek1ep1eq1er1es1et1eu1ev1es1eu1ew1ev1eu1ex1ew1eu1ey1ez1ex1f01f11ey1f21f31f01f41f51f61er1f71f81ep1er1f81eu1ep1f81f21f01ey1f61f21ey1f41f61ey1eu1f81f91ex1eu1f91f41ey1ex1f91f41ex1fa1fb1fc1fd1fa1fc1fe1fd1fc1ff1fe1fc1fg1ff1fc1fh1fi1fg1fj1fk1fh1fl1fm1fn1fo1fl1fn1fp1fo1fn1fq1fp1fn1fr1fq1fn1fs1fr1fn1ft1fs1fn1fu1ft1fn1fc1fu1fn1fh1fg1fc1fj1fh1fc1fn1fj1fc1fv1fw1fx1fy1fv1fx1fz1fy1fx1g01g11g21g31g01g21g41g31g21g51g41g21g61g71g51g81g61g51g91g81g51ga1g91g51gb1ga1g51fx1gc1gb1fz1fx1gb1gd1fz1gb1ge1gd1gb1g51g21ge1gb1g51ge1gf1gg1gh1gi1gf1gh1gj1gi1gh1gk1gj1gh1gl1gk1gh1gm1gl1gh1gn1gm1gh1go1gn1gh1gp1gq1go1gr1gp1go1gs1gr1go1gt1gu1gs1gh1gv1gw1gs1go1gh1gt1gs1gh1gw1gt1gh1gx1gy1gz1h01gx1gz1h11h01gz1h21h31h41h51h21h41h61h51h41h11gz1h71h61h41h11h71h61h11h81h91ha1hb1h81ha1hc1hd1hb1he1hf1hg1hh1he1hg1hi1hh1hg1hj1hi1hg1hk1hl1hj1hm1hn1ho1hp1hm1ho1hq1hr1hp1hs1hq1hp1ht1hu1hs1hv1ht1hs1hw1hv1hs1hx1hw1hs1hy1hz1i01i11hy1i01i21i31i11i41i51i61i71i41i61i81i91ia1ha1i81ia1hb1ha1ia1hc1hb1ia1hj1hg1hc1hk1hj1hc1ib1hk1hc1hs1hp1ho1hx1hs1ho1ic1hx1ho1i11i01ic1i21i11ic1i71i61i21hc1ia1i71ib1hc1i71ic1ho1ib1i21ic1ib1i71i21ib1id1ie1if1ig1id1if1ih1ig1if1ii1ih1if1ij1ii1if1ik1ij1if1il1im1in1io1il1in1ip1io1in1iq1ip1in1ir1iq1in1is1it1iu1iv1is1iu1iw1iv1iu1ix1iw1iu1iy1iz1ix1j01iy1ix1j11j21j01j31j41j11j51j31j11j61j51j11j71j61j11j81j71j11iu1j81j11j01ix1iu1j11j01iu1j91ja1jb1jc1j91jb1jd1je1jf1jg1jd1jf1jh1jg1jf1ji1jj1jh1jk1jl1ji1jm1jn1jo1jp1jm1jo1jq1jp1jo1jr1jq1jo1js1jr1jo1jt1ju1jv1jw1jx1jt1jf1jw1jt1jh1jf1jt1ji1jh1jt1jk1ji1jt1js1jo1jy1jz1js1jy1k01jz1jy1jk1jt1jv1k01jy1k11k21k01k11jk1jv1k21k11jk1k21k31k41k51k61k31k51k71k61k51k81k71k51k91k81k51ka1k91k51kb1ka1k51kc1kb1k51kd1kc1k51ke1kd1k51kf1ke1k51kg1kh1ki1kj1kg1ki1kk1kj1ki1kl1km1kn1ko1kl1kn1kp1ko1kn1kq1kp1kn1kr1kq1kn1ks1kr1kn1kt1ks1kn1ku1kt1kn1kv1ku1kn1kw1kx1kv1ky1kw1kv1kz1ky1kv1l01kz1kv1kn1l01kv1l11l21l31l41l11l31l51l61l41l71l51l41l81l71l41l91l81l41la1lb1l91lc1la1l91ld1le1lf1lg1lh1ld1li1lj1lg1lk1ll1li1lm1ln1lo1lp1lm1lo1lq1lr1lp1ls1lt1lq1lu1lv1ls1lw1lu1ls1lx1lw1ls1ly1lx1ls1lz1ly1ls1m01m11m21m31m01m21m41m31m21m51m61m71m81m51m71m91m81m71ma1m91m71l31mb1ma1l91l41l31lc1l91l31mc1lc1l31lg1ld1lf1li1lg1lf1lq1lp1lo1ls1lq1lo1m41m21md1m71m41md1ma1m71md1mc1l31ma1lf1mc1ma1ls1lo1me1lf1ma1md1li1lf1md1ls1me1lk1lz1ls1lk1li1md1lz1lk1li1lz1mf1mg1mh1mi1mf1mh1mj1mi1mh1mk1mj1mh1ml1mm1mk1mn1mo1ml1mp1mq1mn1mr1mp1mn1ms1mr1mn1mt1mu1ms1mv1mw1mt1mx1mv1mt1my1mx1mt1mz1my1mt1mk1mh1n01mn1ml1mk1ms1mn1mk1mz1mt1ms1n11mz1ms1n01n11ms1mk1n01ms1n21n31n41n51n21n41n61n51n41n71n61n41n81n71n41n91na1nb1nc1n91nb1nd1ne1nc1nf1nd1nc1ng1nf1nc1nb1ng1nc1nh1ni1nj1nk1nh1nj1nl1nk1nj1nm1nl1nj1nn1nm1nj1no1np1nq1nr1no1nq1ns1nr1nq1nt1ns1nq1nu1nt1nq1nv1nu1nq1nw1nx1ny1nz1nw1ny1o01nz1ny1o11o01ny1o21o31o41o41o31o51o61o41o51o71o61o51o81o71o51o91o81o51oa1ob1o91o41oc1oa1o21o41oa1od1o21oa1oe1od1oa1of1oe1oa1o91o51of1oa1o91of1og1oh1oi1oj1og1oi1ok1oj1oi1ol1ok1oi1om1on1oo1op1om1oo1oq1op1oo1or1oq1oo1os1or1oo1ot1os1oo'
 const start=P.length/3,inks=[0xe3020b,0x006db2,0xd8d6d7,0xf3f3f4]
 for(let i=0;i<xy.length;i+=4){
  const n=parseInt(xy.slice(i,i+4),36),s=n>>2
  v(q((270+Math.floor(s/600))/197.6,.14+(595-s%600)/197.6,.013),inks[n&3],0)
 }
 for(let i=0;i<idx.length;i+=3)J.push(start+parseInt(idx.slice(i,i+3),36))
 // 下端が少し手前に出る腰掛け禁止の札。小さな裏板と縁。
 if(!scene){
  box(5.06,.231,.076,.36,.308,.138,iron)
  for(let n=0;n<5;n++){
   const a=n/5,b=(n+1)/5,j=P.length/3
   for(const [s,t] of [[a,0],[b,0],[b,1],[a,1]]){
    v(q(4.848+s*.43,.079+t*.309,.233-.08*t+(1-(2*s-1)**2)*.021),0xffffff,0)
    U[U.length-2]=(144+384*s)/672;U[U.length-1]=t*276/936-2
   }
   J.push(j,j+1,j+2,j,j+2,j+3)
  }
 }
 ax=W
 commonsCRest((pts,paint)=>face(pts.map(q0=>q(...q0)),paint))
 const geo=new T.BufferGeometry()
 for(const [name,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])geo.setAttribute(name,new T.Float32BufferAttribute(list,n))
 geo.setIndex(J)
 const mat=light.material(0,null,[1,1,1],true)
 if(!scene){
  const paper=document.createElement('canvas');paper.width=672;paper.height=936
  const c=paper.getContext('2d')
  c.fillStyle='#edf1f7';c.fillRect(0,0,672,936)
  // 近接写真とEXPO WORLDsの日英欄。作品名と作者名が上下2段。下の升目は掲示にある33列。
  c.save();c.translate(12,6);c.scale(.81,.81);c.textBaseline='middle'
  const r='#d82724',b='#006dae',k='#100e15'
  const row=(text,y,size,span,ink=k)=>{
   c.fillStyle=ink;c.font='bold '+size+'px Arial,"Hiragino Sans",sans-serif'
   c.save();c.translate(59,y);c.scale(span/Math.max(1,c.measureText(text).width),1);c.fillText(text,0,0);c.restore()
  }
  row('エキスポーズ',89,37,218,r)
  row('アーティスト：牛木匡憲',138,21,211,b)
  row('1981年新潟県南魚沼生まれ。',187,16,209)
  row('ポージングとコスチュームに着目しキャラクターデザインという手法で作品を制作。',219,16,563)
  row('ポージングのもつテンションとテキスタイルの連続性が持つリズム、それらを大切にしている。',251,16,633)
  row('EXPOSE',395,44,174,r)
  row('Artist : Masanori Ushiki',446,23,242,b)
  row('Born in 1981 in Minamiuonuma, Niigata. Creates artwork using',494,17,488)
  row('character design as a method, focusing on posing and costumes.',524,17,492)
  row('Values the tension inherent in posing and the rhythm created by',554,17,487)
  row('the continuity of textiles.',584,17,191)
  c.restore()
  const dots='fe2f33bfc153e1106e834bcbb75d6a75dba41bdaec16c14107faaaaafe00e50e00fbd0c2d534978e91c1c9fb3f42a1a5e24136b4bcc6c20cf90c5de0392521256914b7304ad91607beb2e599cba34329a0cc43f2bd38948c00e92e2f6589b572e43e5cabd1cbf880570c477fa9e2ebd049b5d1fbacadafd5d603b6ceeae4a28905a70a6cfed15bb500'
  c.fillStyle='#0b0a10'
  for(let n=0;n<1089;n++)if(parseInt(dots[n>>2],16)&8>>(n&3))c.fillRect(476+4*(n%33),476+4*Math.floor(n/33),4,4)
  c.save();c.translate(144,660)
  c.fillStyle='#f9f8f5';c.fillRect(-6,-4,396,280)
  c.strokeStyle='#be3930';c.lineWidth=3;c.strokeRect(11,10,362,256)
  c.textBaseline='middle';c.textAlign='center'
  for(const [str,y,size]of [['危険です！',42,37],['座らないでください！',89,35],["IT'S DANGEROUS",145,40],["PLEASE DON'T",189,39],['SIT DOWN',233,41]]){
   c.fillStyle=y===42?'#201b1d':'#bd291b'
   c.font='bold '+size+'px Arial,"Hiragino Sans",sans-serif'
   c.fillText(str,192,y,345)
  }
  c.restore()
  const tx=new T.CanvasTexture(paper)
  tx.anisotropy=4;mat.uniforms.tex.value=tx
  mat.addEventListener('dispose',()=>{tx.dispose();paper.width=paper.height=1})
 }
 const hook='vec3 base=tint*col;'
 mat.fragmentShader=mat.fragmentShader.replace(hook,hook+`
   if(U.y<-.5)base=texture2D(tex,U+vec2(0.,2.)).rgb;\n   else if(U.y>.5&&U.y<1.5){
    vec2 q=vec2(U.x,P.y);
    vec2 pitch=vec2(3.03,.455);
    vec2 px=max(fwidth(q),vec2(.001));
    vec2 seam=abs(fract((q-vec2(0.,.121))/pitch+.5)-.5)*pitch;
    vec2 grooves=(1.-smoothstep(vec2(.001),vec2(.005)+px,seam))*min(vec2(1.),vec2(.013,.005)/px);
    vec3 gritC=texture2D(grain,q*vec2(.348,.908)).rgb;
    float fleckC=texture2D(grain,vec2(q.y+.079*q.x,-q.x+.126*q.y)*vec2(1.673,.849)+gritC.gb*vec2(.419,.351)).g;
    float cloudC=clamp((gritC.g-.548)*.107+(gritC.b-.715)*.811+(fleckC-.548)*.47,-.211,.23);
    base*=.983+cloudC*(1.-smoothstep(.076,.207,max(px.x,px.y)))-.243*max(grooves.x,grooves.y);
    gloss=.021;
   }else if(U.y>1.5){
    vec3 ray=reflect(-view,n);
    base=mix(vec3(.27,.306,.318),vec3(.61,.686,.747),smoothstep(-.16,.32,ray.y));
    gloss=.139;
   }`)
 // 奥の荒い影地図の格子が出る角度に限り、平板の直射項を面の向きから評価。
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 mat.fragmentShader=mat.fragmentShader.replace(end,`
  if(U.y>.5&&U.y<1.5){
   float farPanel=smoothstep(18.,41.,dist)*(1.-max(after,night));
   vec3 ambient=vec3(.49,.514,.558)-vec3(.04,.10,.05)*dusk;
   vec3 matte=base*(ambient+vec3(.482,.463,.422)*lambert)*( .77+.23*smoothstep(0.,1.3,P.y));
   result=mix(result,matte,farPanel);
  }
 `+end)
 const out=new T.Mesh(geo,mat);out.name='添付11 コモンズC側壁';out.userData.group=37
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true;meshes.push(out)
 if(scene)scene.add(out)
}
export function commonsSideBlocked(x,z){
 if(commonsCRestBlocked(x,z))return true
 if(x< -160.75||x> -102.45||z< -105.6||z> -65.92)return false
 const d=(z+105.13)*.99656-(x+157.363)*.08285,u=(z+105.13)*.08285+(x+157.363)*.99656
 if(d>-.1&&d<34.38&&(Math.abs(u)<.286||Math.abs(u-54.697+.00249*d)<.264))return true
 return u>-.08&&u<54.73&&Math.abs(d-34.296)<.252
}
