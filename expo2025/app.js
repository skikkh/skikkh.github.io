import {listeningRoom} from './soundscape.js?audio=15'
import {soundfield} from './soundfield.js?membrane=4'
import {handset} from './handset.js'
import {skyClock} from './clock.js'
import {stations,cameras} from './cameras.js'
import {icons,icon} from './icons.js'
import {modelSignal,stopModels} from './resources.js'
import {releaseStoppedGeometry} from './static-memory.js'
import {returnView} from './return-view.js'
import {createWorld} from './world.js'
import {controls,spots} from './tour.js'
import {atlas} from './map.js'
import {galleryTour} from './gallery.js'
import {shows} from './shows.js'
import {acts} from './performance.js'
import {player} from './player.js?audio=15'

const $=q=>document.querySelector(q)
const body=document.body,canvas=$('#scene'),music=player()
const resume=returnView()
const params=new URLSearchParams(location.search)
const startup=$('#tourLinks')
function construction(v){
  $('#loading').value=v
  if(stop)throw new Error('3D表示は停止済みです')
  const label=v<28?'地形を読み込んでいます':v<53?'会場の光と色を準備しています':
    v<84?'大屋根リングと建物を組み立てています':v<92?'通路と水辺を準備しています':'見学地点を準備しています'
  startup?.progress?.(v,label)
}
const lightweight=params.get('lite')==='1'||body.dataset.recovery==='lite'
const touched=matchMedia('(pointer:coarse)').matches
icons()
handset()
import {listener,musicHour} from './music-time.js'
const musicPoint=()=>listener(world,nav)
const musicTime=()=>musicHour(clock)
let gallery,room,field,world,nav,chart,show,cams,clock,loading=true,failed=false,stop=false
let mainClock=0,last=0,timeout,tooltip,openFilm=0,scale=1,frameCounter=0,frameStart=0
function message(msg,ms=2900){
  clearTimeout(timeout);$('#notify').textContent=msg
  if(msg&&ms)timeout=setTimeout(()=>$('#notify').textContent='',ms)
}
function engaged(){clearTimeout(tooltip);$('#hint').textContent=''}
function hint(text){
  engaged()
  $('#hint').textContent=text
  tooltip=setTimeout(engaged,9400)
}
const pad=n=>('0'+n).slice(-2)
function spot(s){
  const resizeCamera=(body.dataset.mode==='camera')!==(s.mode==='camera')
  body.dataset.mode=s.mode;engaged()
  gallery?.place(s)
  if(resizeCamera)resize()
  if(s.mode==='show'){cams?.mark(s);return}
  if(show?.active)show.placed()
  const hasRooms=['P11','P18','C15','C07','C14','C02','P09','C01','E12'].includes(s.code)&&s.mode==='walk'
  if(hasRooms)insideMenu(s.code)
  const seats=$('#usaStops')
  if(seats)seats.hidden=!hasRooms
  $('#title').textContent=s.name
  $('#title').classList.toggle('long',s.name.length>=10)
  $('#zone').textContent=s.zone
  $('#number').textContent=s.index>=0?pad(s.index+1)+' / '+pad(spots.length):s.code&&/^[CSPXWEL]\d/.test(s.code)?s.code:'会場マップ'
  cams?.mark(s)
  const walking=s.mode==='walk'||s.mode==='roof'
  $('#walk').setAttribute('aria-pressed',String(walking))
  $('#air').setAttribute('aria-pressed',String(s.mode==='air'))
  $('#walk').title=(walking?'自動歩行の開始・停止':'地上に降りる')+'（上にスライド、または長押しで速さを変更）'
  if(show?.active)return
  if(walking&&s.code==='P11'&&s.p?.[0]>207)hint('キューブの下を直進。左に舞台、右にレストラン。展示の入口は舞台左の国章の下です')
  else if(walking)hint(touched?'地面をタップして移動　ドラッグで見回す':'地面をクリック、または W A S D で移動　ドラッグで見回す')
  else if(s.mode==='air')hint(touched?'ドラッグで回転　ピンチで拡大・縮小':'ドラッグで回転　スクロールでズーム')
}
function fail(reason){
  if(failed)return
  stop=true;failed=true;loading=false
  // 同期的に再入しても停止は一度だけ。個々の解放に失敗しても再試行の案内を残す。
  const clean=fn=>{try{fn()}catch(e){console.warn('3D終了処理',e)}}
  clean(()=>resume.interrupted(nav,clock,!!show?.active||!!gallery?.active))
  clean(()=>show?.exit())
  clean(()=>gallery?.place(spots[0]))
  clean(stopModels)
  if(world){
    clean(()=>releaseStoppedGeometry(world.scene))
    clean(()=>world.scene.clear())
  }
  clean(()=>field?.halt())
  canvas.width=canvas.height=1
  delete body.dataset.act
  body.dataset.mode='air'
  body.classList.remove('loading','visiting','uncluttered');body.classList.add('failed')
  $('#fallback').hidden=false
  if(reason)$('#reason').textContent=reason
  message('')
}
const observed={"front":["P11",[218.514526,1.67,-44.05772],[186.71993,3.92,-33.826881],63],"stage":["P11",[165.722863,2.83,-28.574491],[166.709918,4.31,-20.156153],64],"restaurant":["P11",[160.448609,2.83,-32.501946],[161.917562,2.47,-36.475144],74],"garden":["P11",[146.803382,2.372636,-21.087994],[176.145379,4.4,-30.45214],63],"music":["P27",[85.834513,1.67,83.381532],[88.63259,3.04,76.927017],57],"cafe":["P27",[94.271181,1.71,77.679547],[96.897471,1.89,70.120275],63],"inside-br":["P26",[113.61382,1.78,80.02085],[115.28205,2.5,71.32274],69],"inside-bg":["S12",[-281.34467,1.94,17.641],[-280.89185,2.1,13.69545],69],"spray":["X02",[4.559733,1.65179,70.279643],[13.395606,1.519073,65.598859],60],"water":["X02",[2.50603,1.67,37.52491],[8.3778,3.93792,45.29529],80],"cradle":["E02",[349.62551,1.61492,-152.7686],[349.60948,1.49827,-154.42194],52],"west":["E10",[332.52372,1.56425,66.52642],[336.43187,1.56196,67.37866],77.56],"mural":["E01",[317.39779,1.14988,-209.64238],[316.80366,0.97703,-208.85681],60.07],"basin":["E02",[310.26685,1.23051,-184.14647],[310.0444,0.98445,-183.20309],59.79],"stage-june":["E02",[306.618,1.46,-173.058],[306.135,1.34,-171.738],42],"entry-us":["P11",[171.800403,2.83,-26.53574],[174.036647,2.71,-19.166798],62],"exhibit":["P11",[175.85805,2.83,-19.149753],[187.232837,2.63,-22.77988],65],"ideas":["P11",[155.7295,5.37,-11.340377],[149.318083,6.31,-9.294251],76],"travel":["P11",[144.01501,5.37,-8.840473],[137.416506,6.4,-6.755633],68],"space":["P11",[155.562552,6.221531569229348,-18.540456],[159.302017,6.33,-15.933983],69],"cube":["P11",[179.741369,6.72,-30.959446],[189.48265,10.41,-34.70857],73],"moon":["P11",[180.126994,6.72,-41.295997],[179.304092,6.3,-44.696796],67],"photos":["P11",[148.704425,4.2399067773224095,-39.6024],[162.796309,3.04,-42.283692],61],"exit-us":["P11",[167.67673,2.83,-39.128112],[172.332252,2.8,-24.606093],59],"notice-us":["P11",[180.031342,6.72,-43.207397],[182.522554,6.45,-44.002438],49],"entry-ae":["P18",[279,1.7,107.8],[275,2.3,103],70],"wood-ae":["P18",[257.8147458,1.69,103.0699014],[253.37280861600001,2.6,106.99046184],68],"objects-ae":["P18",[268.9610826,1.67,100.670073],[263.7215470356,1.35,99.795165486],65],"weave-ae":["P18",[264.86946432,1.67,102.250788],[263.85552408,1.35,100.20825888],70],"inside-au":["C15",[-107.9611,1.75,-245.2028],[-103.4201,3.35,-234.8554],67],"forest-au":["C15",[-126.6507,1.75,-250.2147],[-118.5595,2.25,-234.7638],75],"entrance-au":["C15",[-135.7203,1.75,-267.2955],[-132.1391,1.9,-258.9277],73],"koko":["C15",[-114.98826,1.67,-267.25335],[-109.55682,1.79,-268.52277],54],"australia-shop":["C15",[-109.69085,1.67,-276.99497],[-109.50132,1.31,-273.29444],61],"sunset-au":["C15",[-116.4965,1.75,-230.8095],[-110.9621,1.68,-233.1291],76],"stars-au":["C15",[-110.7253,1.75,-233.8336],[-113.0159,6.7,-239.0531],83],"exit-au":["C15",[-105.0728,1.75,-250.5657],[-109.1562,1.66,-253.2133],74],"lattice-az":["C07",[66.71612069,1.6412253,-238.56591126],[69.4303978,3.5191591,-234.3667804],74.1619484],"front-az":["C07",[78.87834,1.67,-245.27982],[76.94248,5.27,-233.437],58],"court-az":["C07",[75.525894,1.78,-231.155644],[72.282018,2.16,-226.497944],72],"entrance-az":["C07",[74.259038,1.78,-215.657012],[73.802214,1.68,-213.482222],75],"theatre-az":["C07",[73.024076,1.78,-209.96164],[74.6164,2.64,-205.445612],86],"hall-az":["C07",[71.676757,1.78,-202.339151],[73.316341,1.6,-200.591763],72],"shop-az":["C07",[68.780389,1.786,-202.224901],[66.593353,1.54,-198.701568],77],"exit-az":["C07",[67.107209,1.78,-201.039292],[62.299098,1.59,-201.379399],76],"cafe-az":["C07",[70.66755,8.894,-197.528953],[67.567072,8.756,-205.402253],62],"tree-az":["C07",[71.8934,8.894,-201.928827],[67.189008,8.921,-201.167779],55],"garden-sa":["C14",[-91.35375,1.69,-279.10075],[-86.65051,3.16,-271.17762],67],"street-sa":["C14",[-83.29159,1.69,-256.353],[-78.59949,3.68,-244.22749],70],"square-sa":["C14",[-80.6006,1.69,-247.13878],[-76.63046,3.12,-240.27799],69],"entrance-sa":["C14",[-80.29643,1.69,-241.86645],[-79.64844,2,-234.62925],66],"art-sa":["C14",[-78.21484,1.69,-233.86186],[-72.62982,3.38,-232.49071],76],"music-sa":["C14",[-73.26803,1.69,-217.09143],[-74.99403,1.42,-211.15743],74],"cities-sa":["C14",[-61.11428,1.69,-211.39204],[-56.44339,2.15,-213.17887],79],"sea-sa":["C14",[-64.38225,1.69,-218.96932],[-57.16638,2.18,-220.9468],77],"sports-sa":["C14",[-63.18967,1.69,-228.05387],[-58.8697,1.88,-228.68396],73],"future-sa":["C14",[-64.32127,1.69,-235.07331],[-63.10269,2.32,-238.42736],77],"alley-sa":["C14",[-68.8649,1.69,-251.03606],[-73.17772,2.34,-259.24706],69],"exit-sa":["C14",[-68.72391,1.69,-248.77309],[-71.24121,2.62,-255.11171],73],"souk-sa":["C14",[-69.904937,1.69,-251.445106],[-68.827458,1.49,-254.029683],70],"cloth-sa":["C14",[-71.783736,1.69,-256.316102],[-74.836177,1.47,-258.520348],70],"cafe-sa":["C14",[-74.373406,1.69,-264.934732],[-77.516764,1.35,-267.12368],70],"lift-sa":["C14",[-73.032574,1.69,-262.241209],[-71.958854,1.55,-264.835052],70],"dining-sa":["C14",[-74.371231,7.96,-253.410356],[-79.285434,7.64,-259.273076],70],"table-sa":["C14",[-80.062872,7.96,-259.409869],[-81.027022,7.069,-257.578105],55],"terrace-sa":["C14",[-79.404908,7.96,-262.839744],[-79.020132,7.45,-267.344779],70],"entry-lu":["C02",[211.291,1.67,-198.2293],[208.9876,1.59,-192.3058],66],"people-lu":["C02",[196.0446,1.8,-175.7522],[193.583,1.67,-169.2482],72],"landscape-lu":["C02",[190.2818,1.8,-185.738],[187.6817,2.56,-191.0582],72],"globe-lu":["C02",[186.4392,1.8,-174.3561],[181.9234,2.7,-177.0338],78],"net-lu":["C02",[189.3495,1.8,-184.6167],[187.2226,2.12,-190.284],73],"bowling-lu":["C02",[199.2917,1.67,-196.4624],[195.3577,1.24,-189.8083],70],"lux-retail":["C02",[194.38624,1.682,-201.52192],[198.82116,1.56,-202.53106],66],"terrace-lu":["C02",[195.60112,1.66,-203.708],[197.27111,1.61,-198.17204],74],"shop-lu":["C02",[199.48235,1.55,-207.3125],[199.21515,1.35,-211.21447],67],"front-ph":["P09",[212.01518,1.67,-68.69028],[203.80286,5.67,-66.92456],78],"entry-ph":["P09",[205.51376,1.67,-67.29242],[199.78258,1.92,-66.07039],64],"weave-ph":["P09",[195.74355,1.81,-64.06659],[198.56211,2.23,-61.47108],68],"projection-ph":["P09",[188.40701,1.81,-62.36643],[185.29293,1.96,-67.09754],65],"print-ph":["P09",[191.35492,1.81,-70.68189],[189.90742,2.49,-74.22682],61],"shop-ph":["P09",[189.46251,1.81,-71.2058],[182.75392,1.62,-70.43847],66],"hilot-ph":["P09",[183.21515,1.81,-69.0545],[182.42175,2.23,-65.98924],66],"stamp-ph":["P09",[182.41444,1.81,-69.49605],[180.20892,1.62,-71.33349],63],"exit-ph":["P09",[177.5421,1.67,-77.69505],[177.99285,1.51,-72.26856],58],"hain-ph":["P09",[179.00559,1.63,-74.26607],[177.07659,1.48,-72.15338],58],"entry-np":["C01",[245.51855,1.67,-181.96872],[238.54199,2.49,-176.93987],57],"inside-np":["C01",[237.69997,1.81,-176.34644],[234.6726,1.81,-173.70872],62],"temple-np":["C01",[233.09776,1.805,-169.84916],[229.4829,2.08,-171.93764],77],"arts-np":["C01",[223.69753,5.37,-178.39589],[221.15832,4.94,-178.29378],62],"mandala-np":["C01",[220.42215,5.37,-173.04758],[214.97422,5.16,-167.90822],62],"prayer-np":["C01",[225.23821,5.37,-163.70189],[233.69938,4.93,-162.67152],62],"food-np":["C01",[223.16817,1.79,-167.2253],[218.31961,1.58,-168.93043],62],"momo-np":["C01",[226.70874,1.79,-171.78457],[223.19454,1.8,-174.50989],62],"shop-np":["C01",[229.92095,1.805,-177.03983],[232.08715,1.834,-178.88957],69],"exit-np":["C01",[238.17739,1.79,-166.37804],[245.74023,1.88,-161.49914],62],"entry-ray":["E12",[303.24023,1.698,221.495558],[305.09197,3.6,243.867149],73],"hall-ray":["E12",[295.065453,1.698,232.018222],[308.729234,3.7,250.548101],67],"stage-ray":["E12",[311.040834,2.598,239.819896],[296.377232,3.8,233.561945],76],"rig-ray":["E12",[298.671371,1.698,237.760989],[304.691337,8.53,240.107012],74],"lounge-ray":["E12",[268.799935,6.256,265.300746],[269.613772,6.5,253.769333],72],"terrace-ray":["E12",[255.259585,6.256,253.884905],[265.217011,6.25,257.008154],69],"grill-ray":["E12",[281.555757,6.263,261.705003],[280.088528,5.82,265.482076],72],"sushi-ray":["E12",[275.509747,6.263,264.432134],[274.585319,5.93,268.338022],73],"bread-fr":["P12",[217.661005,1.67,-14.430961],[212.664777,1.45,-12.549418],42],"priority-fr":["P12",[237.590553,1.67,-19.510375],[233.794184,2.89,-17.427737],25],"statue-fr":["P12",[233.385515,1.704051,-21.276039],[230.348505,1.686037,-22.284128],64.735481],"sound-kw":["P27",[86.767316,1.67,81.580011],[87.361206,4.47,80.247572],28],"food-kw":["P27",[109.781274,8.4,28.664778],[110.521567,7.91,24.08262],70],"stage-au":["C15",[-114.5568,1.75,-267.2365],[-116.2069,4.45,-253.1119],48],"stage-north":["B4-4",[72.73856,1.57,-267.96527],[76.5286,3,-282.78976],43],"stage-west":["A16",[-326.15565,1.55,-176.56166],[-313.67291,3,-169.79254],42],"stage-in":["A8",[268.204914,1.43,-52.091551],[271.011,4.96,-61.287],52],"stage-out":["B0-0",[369.704159,1.67,-100.072745],[387.710891,1.67,-94.611821],41]}
function enterView(s,key){
  const camera=Object.hasOwn(observed,key)&&observed[key]
  if(camera&&camera[0]===s?.code){
    let [,p,t,fov]=camera
    const aspect=innerWidth/Math.max(1,innerHeight)
    if(aspect<.95&&(['P11','P18'].includes(camera[0])||['stage','restaurant','garden','front','music','cafe','inside-br','inside-bg','spray','water'].includes(key))){
      fov=Math.min(99,2*Math.atan(Math.tan(fov*Math.PI/360)*Math.pow(.95/aspect,.62))*180/Math.PI)
    }
    if(aspect<.93){
      const portrait={"lattice-az":74.1619484,"front-az":69,"court-az":89,"entrance-az":93,"theatre-az":96,"hall-az":89,"shop-az":95,"exit-az":94,"cafe-az":77,"tree-az":84,"garden-sa":83,"street-sa":86,"square-sa":85,"entrance-sa":82,"art-sa":92,"music-sa":90,"cities-sa":95,"sea-sa":93,"sports-sa":89,"future-sa":93,"alley-sa":86,"exit-sa":89,"souk-sa":88,"cloth-sa":88,"cafe-sa":88,"lift-sa":88,"dining-sa":88,"table-sa":91,"terrace-sa":88,"entry-lu":84,"people-lu":92,"landscape-lu":92,"globe-lu":98,"net-lu":93,"bowling-lu":90,"lux-retail":84,"terrace-lu":95,"shop-lu":90,"front-ph":92,"entry-ph":77,"weave-ph":81,"projection-ph":83,"print-ph":76,"shop-ph":83,"hilot-ph":83,"stamp-ph":76,"exit-ph":74,"hain-ph":76,"entry-np":86.43636257,"inside-np":80,"temple-np":80,"arts-np":80,"mandala-np":80,"prayer-np":80,"food-np":80,"momo-np":80,"shop-np":80,"exit-np":80,"entry-ray":93,"hall-ray":86,"stage-ray":97,"rig-ray":95,"lounge-ray":92,"terrace-ray":88,"grill-ray":92,"sushi-ray":93,"bread-fr":62,"priority-fr":33,"statue-fr":83,"sound-kw":45,"food-kw":90,"stage-au":67,"stage-north":73,"stage-west":73,"stage-in":77,"stage-out":68}
      if(Object.hasOwn(portrait,key))fov=portrait[key]
    }
    if(key.endsWith('-au')&&aspect<.8)fov=85
    if(key==='notice-us'&&aspect<.8)fov=Math.min(110,2*Math.atan(.484/aspect)*180/Math.PI)
    if(key==='cradle'){
      // 板を正面から見て、縦持ちでも左右の縁が入る位置から散策を開始する。
      const scale=Math.max(1,(1.28/aspect)**.58)
      const span=aspect*Math.min(Math.tan(48*Math.PI/180),Math.tan(fov*Math.PI/360)*scale)
      const d=Math.min(4.1,Math.max(1.72,1.304/span))
      p=[349.496-.056*d,1.67,-154.436+.99843*d]
      t=[349.496,1.53,-154.436]
    }else if(key==='mural'&&aspect<.8){
      // 縦長の画面では壁画と扉の境に視線を向ける。
      t=[316.646,1.044,-209.006]
    }
    const roomFloor=(key.endsWith('-az')||key.endsWith('-sa')||key.endsWith('-np'))&&p[1]>4?p[1]-1.67:0
    go({...s,mode:'walk',p,t,street:[p,t],rise:0,fov,roomFloor})
  }else go(s)
}

// 外の通路と上階の通路が重なるため、移動先の目高も指定する。
function insideMenu(code){
  const old=$('#usaStops')
  if(old?.dataset.code===code)return
  if(old){old.remove();$('#usaPlaces')?.remove()}
  const usa=code==='P11'
  const button=(label,style)=>{
    const b=document.createElement('button')
    b.type='button'
    b.textContent=label
    Object.assign(b.style,style)
    return b
  }
  const open=button(usa?'館内と庭':['C15','C07','C14','C02','P09','C01','E12'].includes(code)?'館内とお店':'館内へ',{padding:'0 12px',fontSize:'13px',height:'36px',borderRadius:'18px',whiteSpace:'nowrap'})
  open.className='glass'
  open.id='usaStops'
  open.dataset.code=code
  open.setAttribute('aria-haspopup','dialog')
  open.setAttribute('aria-controls','usaPlaces')
  $('#others').after(open)
  const panel=document.createElement('dialog')
  panel.className='paper'
  panel.id='usaPlaces'
  panel.setAttribute('aria-labelledby','usaHeading')
  const close=$('#notes form').cloneNode(true)
  const title=document.createElement('h2')
  title.id='usaHeading'
  title.textContent='アメリカ館を歩く'
  const intro=document.createElement('p')
  intro.textContent='正面右の通路からキューブの下を抜けると中庭です。展示は舞台左の国章の下から入り、上のキューブを渡ってレストランの前へ戻ります。'
  panel.append(close,title,intro)
  function choices(section,items){
    const h=document.createElement('h3')
    h.textContent=section
    const buttons=document.createElement('div')
    Object.assign(buttons.style,{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'8px',margin:'10px 0'})
    for(const [key,name]of items){
      const b=button(name,{fontSize:'14px',minHeight:'44px',padding:'9px 3px',borderRadius:'11px',color:'#f7fcff',background:'#103643',lineHeight:'1.4'})
      b.dataset.usa=key
      b.onclick=()=>{
        const venue=chart?.all.find(s=>s.code===code)
        if(!venue)return
        panel.close()
        field?.enable()
        enterView(venue,key)
      }
      buttons.append(b)
    }
    panel.append(h,buttons)
  }
  if(usa){
    choices('中庭と庭園',[['front','正面から歩く'],['stage','メインステージ'],['restaurant','レストラン'],['garden','庭の小径']])
    choices('展示の順路',[['entry-us','国章の下'],['exhibit','導入展示'],['ideas','交流と革新'],['travel','アメリカの旅'],['space','宇宙展示'],['cube','キューブの中'],['moon','月の石'],['notice-us','月の石の解説'],['photos','出口の回廊'],['exit-us','中庭に出る']])
    const note=document.createElement('p')
    note.textContent='会期中の順路を参考にしています。キューブは秒読みから地球へ戻る場面を約72秒で再構成しました。ほかの映像は代表場面の静止画です。'
    panel.append(note)
  }else if(code==='C15'){
    title.textContent='オーストラリア館を歩く'
    intro.textContent='前庭から木道を歩いて森と滝を抜け、空と海の展示へ。出口から舞台の脇を通るとカフェとショップに着きます。'
    choices('前庭と館内',[['entrance-au','前庭から入口へ'],['forest-au','ユーカリの森'],['sunset-au','夕暮れ'],['stars-au','星空'],['inside-au','海の展示'],['exit-au','舞台への出口']])
    choices('庭とお店',[['stage-au','屋外ステージ'],['koko','カフェ'],['australia-shop','ショップ']])
    const note=document.createElement('p')
    note.textContent='設計者と施工者の写真、会期映像をもとに再構成しました。室内の寸法には推定が含まれます。映像展示は光と色の移り変わりを再現しています。'
    panel.append(note)
  }else if(code==='C07'){
    title.textContent='アゼルバイジャン館を歩く'
    intro.textContent='２つの水盤の間を抜け、格子の向こうの展示棟へ。入口を入って左に進むと劇場があります。'
    choices("アーチと水盤",[["lattice-az","格子を見上げる"],["front-az","７つのアーチ"],["court-az","水盤と彫刻"],["entrance-az","展示棟の入口"]])
    choices("館内の順路",[["theatre-az","劇場"],["hall-az","展示室"],["shop-az","ショップ"],["exit-az","街路に出る"]])
    choices("３階のカフェ",[["cafe-az","カフェの窓辺"],["tree-az","友好の木"]])
    const note=document.createElement('p')
    note.textContent='外壁は設計者の資料と会期中の実測をもとに再構成しました。映像や作品の形には推定が含まれます。'
    panel.append(note)
  }else if(code==='C14'){
    title.textContent='サウジアラビア館を歩く'
    intro.textContent='庭と路地を抜けて中庭へ。６つの展示室と、店が並ぶスークを巡れます。'
    choices("庭から中庭へ",[["garden-sa","前庭"],["street-sa","路地"],["square-sa","中庭"],["entrance-sa","展示入口"]])
    choices("６つの展示室",[["art-sa","視覚芸術"],["music-sa","音楽"],["cities-sa","都市"],["sea-sa","海"],["sports-sa","スポーツ"],["future-sa","技術"]])
    choices("スークと店舗",[["alley-sa","スーク通り"],["exit-sa","中庭に戻る"],["souk-sa","サウジスーク"],["cloth-sa","衣料品"],["cafe-sa","IRTHカフェ"],["lift-sa","レストラン乗場"]])
    choices("レストラン",[["dining-sa","ダイニング"],["table-sa","テーブル席"],["terrace-sa","テラス"]])
  }else if(code==="C02"){
    title.textContent="ルクセンブルク館を歩く"
    intro.textContent="前庭から展示へ。球体の映像と網の床を巡り、飲食の窓口やショップへ出られます。"
    choices("入口と展示",[["entry-lu","入口"],["people-lu","五色の展示"],["landscape-lu","広場の映像"],["globe-lu","球体の映像"],["net-lu","網の床"]])
    choices("前庭とお店",[["bowling-lu","ボウリング"],["lux-retail","飲食の窓口"],["terrace-lu","テラス席"],["shop-lu","ショップ"]])
  }else if(code==="P09"){
    title.textContent="フィリピン館を歩く"
    intro.textContent="織物の外壁に沿って前庭から館内へ。展示の先には売店があり、北側に飲食の窓口があります。"
    choices("前庭から館内へ",[["front-ph","前庭"],["entry-ph","入口"],["weave-ph","吊り下げた織物"],["projection-ph","曲面の映像"],["print-ph","撮影端末"]])
    choices("売店と出口",[["shop-ph","売店"],["hilot-ph","ヒロット"],["stamp-ph","スタンプ"],["exit-ph","出口"],["hain-ph","HAINの窓口"]])
  }else if(code==="C01"){
    title.textContent="ネパール館を歩く"
    intro.textContent="金門から中庭へ。階段で２階の展示を巡り、１階の食堂と工芸品店へ下ります。"
    choices("門から２階へ",[["entry-np","金門の前"],["inside-np","入口の内側"],["temple-np","仏塔の前"],["arts-np","工芸の展示"],["mandala-np","曼荼羅"],["prayer-np","祈りの間"]])
    choices("１階のお店",[["food-np","食堂"],["momo-np","モモの店"],["shop-np","工芸品店"],["exit-np","出口"]])
  }else if(code==="E12"){
    title.textContent="レイガーデンを歩く"
    intro.textContent="客席や舞台の周りを歩けます。階段を上るとラウンジとテラスがあります。"
    choices("ホール",[["entry-ray","観客入口"],["hall-ray","中央通路"],["stage-ray","舞台から客席"],["rig-ray","吊り照明"]])
    choices("上階",[["lounge-ray","ラウンジ"],["terrace-ray","テラス"],["grill-ray","鉄板焼き"],["sushi-ray","鮓のカウンター"]])
  }else if(code==='P18'){
    title.textContent='UAE館を歩く'
    intro.textContent='柱の合間を進み、案内板やヤシを編んだ展示に近づけます。'
    choices('前庭から展示へ',[['entry-ae','前庭の庇'],['wood-ae','ヤシの柱'],['objects-ae','柱と展示'],['weave-ae','案内の近景']])
  }
  document.body.append(panel)
  open.onclick=()=>{nav?.stop();panel.showModal();panel.scrollTop=0}
}
function go(s){
  if(!nav||failed||!s)return
  if(show?.active){nav.place(s);return}
  if(s.crossing)world.crossings.visit(s.crossing,mainClock)
  if(s.index===12)world.parkMist.start(mainClock+1.35)
  if(s.dusk&&clock&&!clock.magic&&!clock.flowing)clock.change(17.75)
  nav.place(s)
}
// 観察用の視点を選んだ時だけ、その箇所の変化の直前から見られるようにする。
const mirrorViews={
  membrane:[[-35.3371,1.33,148.78756],[-15.16465,1.33,139.99715],18.0821,28.40,14],
  corner:[[-21.708,1.67,152.24],[-23.677,4.18,147.206],56,83.37,14],
  horn:[[-34.28,1.67,157.66],[-19.09,9.31,149.35],31,7.6,20],
  front:[[-42.0454,1.67,158.7693],[-22.97668,1.67,147.78828],48.5,6.8,20,.258],
  court:[[-36.68324,1.67,157.26403],[-16.72958,1.67,147.98769],76,30.87,14,.191],
  facade:[[-27.71283,1.67,168.10851],[-20.1008,1.67,147.46255],64.4,33.4,14,.204],
  tension:[[-43.047,1.67,136.8324],[-30.306,1.67,141.8603],45,150.52,17.75,.362],
  arcade:[[-24.209,1.67,151.825],[-17.61,2.75,153.77],68,25.16,20]
}
async function lookAtMirror(key){
  if(!Object.hasOwn(mirrorViews,key)||!world)return
  const [p,t,fov,at,hour,rise=0]=mirrorViews[key]
  const venue=chart.all.find(s=>s.code==='X04')
  if(!venue)return
  if(show.active)$('#back').click()
  if(music.visible)$('#closeAudio').click()
  mainClock=at
  go({...venue,p,t,street:[p,t],fov,rise})
  await clock.change(hour,clock.wet,false)
}
function next(d){
  if(nav?.spot.mode==='camera'){cams.move(d);return}
  if(nav?.spot.code){chart.step(nav.spot,d);return}
  const i=nav?.spot.index??0
  go(spots[(Math.max(0,i)+d+spots.length)%spots.length])
}
function events(){
  const notes=$('#notes'),sound=$('#soundtrack'),film=$('#film'),reel=$('#reel')
  $('#help').onclick=()=>{nav?.stop();notes.showModal()}
  room=listeningRoom(music,musicPoint,index=>{
    if(!nav||failed||!chart||!show)return
    const east=chart.all.find(s=>s.code==='B0-9')
    // 時報には専用の発音地点がない。屋根の上と下を試聴地点にする。
    const dest=[east,spots[2],spots[1],spots[16],spots[3],spots[9],spots[12],spots[1],spots[12],spots[2]][index]
    if(!dest)return
    if(show.active)$('#back').click()
    field?.enable()
    if(index===8){world.parkMist.quiet(mainClock);nav.place(dest)}
    else go(dest)
    message('')
    if(index===7||index===9)message('会場全域の時報を'+(index===7?'リングの下':'リングの上')+'で聴きます')
  },()=>({hour:musicTime(),deck:world?.terrainMap.height,show:world?.parkMist.performing}))
  for(const button of document.querySelectorAll('[data-statue]')){
    button.onclick=()=>{
      const point=chart?.all.find(s=>s.code===button.dataset.statue)
      if(!point)return
      notes.close()
      if(show.active)$('#back').click()
      if(music.visible&&!music.record)$('#closeAudio').click()
      field?.enable()
      go(point)
    }
  }
  for(const button of document.querySelectorAll('[data-mirror]')){
    button.onclick=()=>{
      notes.close()
      field?.enable()
      lookAtMirror(button.dataset.mirror)
    }
  }
  $('#tunes').onclick=$('#music').onclick=()=>{
    if(notes.open)notes.close()
    nav?.stop()
    $('#tunes').setAttribute('aria-expanded','true')
    room.update(true)
    sound.showModal()
    sound.scrollTop=0
  }
  $('#listen').onclick=()=>{sound.close();music.song()}
  $('#retry').onclick=()=>location.reload()
  $('#brand').onclick=()=>go(spots[0])
  $('#prev').onclick=()=>next(-1);$('#next').onclick=()=>next(1)
  $('#air').onclick=()=>nav.sky()
  $('#walk').onclick=()=>nav.walk()
  $('#home').onclick=()=>nav.home()
  $('#closer').onclick=()=>nav.zoom(-.24)
  $('#farther').onclick=()=>nav.zoom(.24)
  const full=$('#fullscreen')
  if(!document.fullscreenEnabled)full.hidden=true
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{message('この画面では全画面表示を利用できません。')}
  }
  document.addEventListener('fullscreenchange',()=>{
    const on=!!document.fullscreenElement
    full.querySelector('svg').replaceWith(icon(on?'shrink':'full'))
    full.querySelector('span').textContent=on?'元に戻す':'全画面'
    full.title=on?'全画面を終了':'全画面';full.setAttribute('aria-label',full.title)
  })
  for(const button of document.querySelectorAll('[data-act]')){
    button.onclick=()=>{
      const id=button.dataset.act
      if(failed){music.open(acts[id].video,acts[id].by);return}
      if(loading){message('会場の読み込み後にショーを開始します。');pending=id;return}
      show.start(id)
    }
  }
  const filmSource=reel.getAttribute('src')
  $('#movie').onclick=$('#flatFilm').onclick=()=>{
    if(notes.open)notes.close()
    nav?.stop();music.close();engaged()
    film.showModal()
    if(!reel.hasAttribute('src')&&filmSource)reel.setAttribute('src',filmSource)
    reel.currentTime=0
    reel.play().catch(()=>{})
  }
  function reveal(){
    clearTimeout(openFilm);film.classList.remove('idle')
    openFilm=setTimeout(()=>{if(!reel.paused)film.classList.add('idle')},2100)
  }
  film.onpointermove=reveal;film.onpointerdown=reveal
  reel.onplay=reveal
  reel.onpause=()=>{clearTimeout(openFilm);film.classList.remove('idle')}
  film.onclose=()=>{
    if(film.open)return
    reel.pause()
    // iPhone 等では閉じた映像の読み込みも止める。次の再生操作内で同じ映像を戻す。
    if(small&&filmSource){reel.removeAttribute('src');reel.load()}
    else reel.currentTime=0
  }
  for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  })
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&music.visible&&!show?.active&&!document.querySelector('dialog[open]'))music.close()
  })
}
let pending=params.has('show')&&Object.hasOwn(acts,params.get('show'))?params.get('show'):null
const small=innerWidth<800||navigator.maxTouchPoints>1
// 携帯で最初から高密度の描画先を何枚も確保しない。余裕が続くと段階的に戻す。
const applePhone=/iPhone|iPod/.test(navigator.userAgent)
const adaptive=applePhone&&!lightweight
if(adaptive)scale=.73
// canvas.width/height を変更すると直前のフレームは消える。イベントや描画後は
// 予約だけを行い、次に実際に描画するフレーム内で寸法を反映する。
let needsResize=true,settling=false,fastWindows=0,raiseBy=0,raiseBefore=0
let lastActive=-1,lastDraw=-1,nextStill=-1
const pose=new Float64Array(32)
function resize(){needsResize=true;lastActive=-1}
// 操作・音声・時刻は毎フレーム進める。静止時に間引くのは3Dの描き直しだけ。
// タイムラインや乗り物の動きを入力イベントだけで判断しない。
function stillView(t){
  const {matrixWorld,projectionMatrix,position}=world.camera
  let moved=false
  for(let i=0;i<16;i++){
    const value=matrixWorld.elements[i],lens=projectionMatrix.elements[i]
    if(Math.abs(pose[i]-value)>1e-7||Math.abs(pose[16+i]-lens)>1e-7)moved=true
    pose[i]=value;pose[16+i]=lens
  }
  if(moved||lastActive<0||show.active||gallery.active||clock.flowing||nav.focus.mode==='camera'||
    (position.y<40&&Math.hypot(position.x+15,position.z-149)<62)||
    (world.parkMist.performing&&Math.hypot(position.x+28.54,position.y,position.z-68.55)<80))lastActive=t
  return t-lastActive>900
}
function fitScene(){
  // 回転や寸法の縮小を妨げない。引上げだけを転送後へ移し、通信待ちが長い場合も上限を設ける。
  if(raiseBy&&world&&!stop&&!settling&&(!world.detailBusy()||performance.now()>=raiseBefore)){
    scale=Math.min(1,scale+raiseBy)
    raiseBy=0
    resize()
  }
  if(!needsResize||!world||stop||!innerWidth||!innerHeight||settling)return
  needsResize=false
  const cap=lightweight?520000:adaptive?940000:small?1160000:2640000
  const fixed=body.dataset.mode==='camera'
  const width=fixed?Math.min(innerWidth,innerHeight*16/9):innerWidth
  const height=fixed?width*9/16:innerHeight
  const density=Math.min(devicePixelRatio||1,Math.sqrt(cap/(width*height)))*scale
  const w=fixed?16*Math.max(1,Math.round(width*density/16)):Math.max(2,Math.floor(width*density))
  const h=fixed?w*9/16:Math.max(2,Math.floor(height*density))
  if(canvas.width!==w||canvas.height!==h)world.size(w,h)
  frameCounter=0;frameStart=0
}
function frame(t){
  if(stop)return
  try{drawFrame(t)}
  catch(error){
    console.error(error)
    fail('3D表示を続けられませんでした。表示方法を切り替えてお試しください。')
  }
}
function drawFrame(t,initial=false){
  if(stop)return
  // 初回は操作案内が開いていても、描画とメモリ不足の検査を終える。
  if(!initial&&(document.hidden||$('#broadcast').open||$('#film').open||$('#guide').open||$('#notes').open||$('#soundtrack').open)){field.update(mainClock);last=t;frameCounter=0;frameStart=0;requestAnimationFrame(frame);return}
  const seconds=Math.min(.32,Math.max(0,(t-(last||t-16.7))*.001))
  last=t;mainClock+=seconds
  fitScene()
  const elapsed=show.active?show.step(seconds):mainClock
  if(!gallery.active)nav.tick(Math.min(applePhone&&seconds>.15?.047:.095,Math.max(.001,seconds)),show.active?elapsed:0,mainClock)
  else gallery.frame(seconds,mainClock)
  clock.step(seconds)
  if(!show.active&&!gallery.active)cams.update(seconds)
  field.update(mainClock)
  resume.save(nav,clock,show.active||gallery.active)
  fitScene()
  const still=stillView(t)
  if(still){
    const interval=1000/(lightweight?15:world.camera.position.y>70?20:24)
    if(nextStill<0)nextStill=lastDraw+interval
    if(t<nextStill-1){requestAnimationFrame(frame);return}
    nextStill=Math.max(t,nextStill+interval)
  }else nextStill=-1
  lastDraw=t
  world.post.walkLight.value=!show.active&&!gallery.active&&(nav.focus.mode==='walk'||nav.focus.mode==='roof')?1:0
  gallery.walk(mainClock)
  const ready=world.render(elapsed,mainClock,initial)
  if(initial&&!stop)field.prepare()
  if(initial&&ready&&!stop){
    $('#loading').value=98
    startup?.progress?.(98,'建物の光と質感を仕上げています')
  }
  if(initial&&!stop&&world.renderer.isWebGLRenderer){
    return Promise.resolve(ready).then(()=>{
      if(stop)return
      startup?.progress?.(99,'最初の景色を表示しています')
      return firstSubmission(world.renderer.getContext(),modelSignal)
    }).then(()=>{if(!stop)endFrame(last=lastDraw=performance.now(),false)})
  }
  if(ready)return ready.then(()=>{if(!stop)endFrame(last=lastDraw=performance.now(),false)})
  endFrame(t,still)
}
function endFrame(t,still){
  chart.update(mainClock)
  room.update()
  if(still){frameCounter=0;frameStart=0;requestAnimationFrame(frame);return}
  if(!frameStart){frameStart=t;frameCounter=0}
  else if(++frameCounter>=(adaptive?3:5)&&t-frameStart>(adaptive?1150:2400)){
    const fps=frameCounter*1000/(t-frameStart)
    // iPhoneの省電力時など、30Hzでも余裕があれば細部を戻す。
    fastWindows=fps>(adaptive?28:45)&&scale<1?fastWindows+1:0
    const lower=adaptive?.53:.63
    const change=fps<21&&scale>lower?-.12:fastWindows>=(adaptive?3:2)?.08:0
    frameCounter=0;frameStart=t
    if(change>0&&adaptive&&world.detailBusy()){
      fastWindows=0
      raiseBy=change
      raiseBefore=performance.now()+620
    }else if(change){
      fastWindows=0;raiseBy=0
      scale=Math.min(1,Math.max(lower,scale+change))
      resize()
    }
  }
  requestAnimationFrame(frame)
}
// 最初の描画の完了を別フレームで受け取る。同期型のエラー取得はその直後に行う。
function firstSubmission(gl,signal){
  if(!gl?.fenceSync||!gl.clientWaitSync||gl.isContextLost()||signal.aborted)return
  const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  if(!sync)return
  gl.flush()
  return new Promise(resolve=>{
    let ticket=0,checks=0
    function finish(){
      signal.removeEventListener('abort',finish)
      cancelAnimationFrame(ticket)
      gl.deleteSync(sync)
      resolve()
    }
    function poll(){
      if(!gl.isContextLost()&&++checks<300&&gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED){
        ticket=requestAnimationFrame(poll)
      }else finish()
    }
    signal.addEventListener('abort',finish,{once:true})
    ticket=requestAnimationFrame(poll)
  })
}
async function start(){
  try{
    startup?.progress?.(1,'3D表示を準備しています')
    if(!window.WebGL2RenderingContext||!window.DecompressionStream){fail();return}
    body.dataset.renderer=lightweight?'WebGL 軽量':'WebGL'
    canvas.addEventListener('webglcontextlost',()=>{
      fail('3D表示が中断されました。再読み込みするか、表示方法を切り替えてください。')
    })
    field=soundfield(music)
    const built=await createWorld(canvas,v=>construction(Math.min(v,92)),false,lightweight)
    if(stop)return
    world=built
    resize()
    // 縦横切替やアドレスバーのアニメーション途中のサイズで描画先を作り直さない。
    let resizeTimer
    function viewportChanged(){
      clearTimeout(resizeTimer)
      // 同一の寸法変更をアドレスバーと画面回転の両方から受けることがある。
      // 変更中の自動調整も最後の実寸で一度だけ適用する。
      settling=small&&canvas.width>1&&!loading&&body.dataset.mode!=='camera'
      if(settling)world.changingSize(140)
      resizeTimer=setTimeout(()=>{settling=false;resize()},120)
    }
    addEventListener('resize',viewportChanged,{signal:modelSignal})
    addEventListener('pageshow',e=>{if(e.persisted)viewportChanged()},{signal:modelSignal})
    modelSignal.addEventListener('abort',()=>clearTimeout(resizeTimer),{once:true})
    const ui={spot,engaged,knob:$('#stick b'),message}
    field.attach(world,musicPoint,musicTime)
    nav=controls(world,canvas,ui)
    gallery=galleryTour(world,nav,canvas,message)
    chart=atlas(world,nav,go,ui)
    // 地図の舞台を広場の中心から客席側の歩行地点に合わせる。舞台自体の位置を示す印は視点と別にする。
    for(const key of ['stage-in','stage-out','stage-west','stage-north']){
      const [code,p,t,fov]=observed[key],s=chart.all.find(v=>v.code===code)
      if(!s)continue
      const eye=[p[0],1.67,p[2]]
      Object.assign(s,{p:eye,t,mark:[t[0],t[1]+1,t[2]],street:[eye,t],mode:'walk',fov:innerWidth<innerHeight?Math.max(fov,72):fov})
    }
    show=shows(world,nav,music,ui)
    cams=stations(nav,ui)
    clock=skyClock(world,nav,message)
    await clock.init(params)
    if(stop)return
    const restored=await resume.restore(nav,clock,chart,spots)
    if(stop)return
    if(restored){
      pending=null
      message('中断前の視点に戻りました')
    }else{
      if(params.has('inside')&&!params.has('venue')&&params.get('inside')==='P12')go(spots[4])
      if(params.has('spot')&&spots[+params.get('spot')-1])go(spots[+params.get('spot')-1])
      if(params.has('venue')){
        const code=params.get('venue'),s=chart.all.find(s=>s.code===code.toUpperCase()||s.code===code)
        enterView(s,params.get('view'))
      }
      if(nav.spot?.code==='X04'&&params.has('view'))await lookAtMirror(params.get('view'))
      if(stop)return
      if((params.has('hour')||params.has('sun'))&&(params.has('spot')||params.has('venue')))await clock.init(params)
      if(stop)return
      if(cameras[+params.get('cam')-1])cams.choose(+params.get('cam')-1)
    }
    // 視点と時刻が確定した。地点固有のデータ待ちを組立時間から分ける。
    if(pending||nav.focus.mode==='walk'||nav.focus.mode==='roof'){
      $('#loading').value=93
      startup?.progress?.(93,pending?'演目を読み込んでいます':nav.focus.mode==='roof'?'屋上を読み込んでいます':'周囲の建物を読み込んでいます')
    }
    if(pending)await show.start(pending,params.has('at')?Number(params.get('at')):undefined,params.get('view'))
    else if(nav.focus.mode==='roof'){
      await world.landscape.loadRoof().catch(e=>console.warn('屋上の草地の取得を延期',e))
    }else if(nav.focus.mode==='walk'){
      await world.detail(nav.focus.base,41,1).catch(e=>console.warn('入口の読み込み',e))
    }
    if(stop)return
    if(!restored&&!pending&&params.get('inside')==='P12')await gallery.enter(+params.get('stop')||1)
    if(stop)return
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&!stop)resume.save(nav,clock,show.active||gallery.active,true)
      if(!document.hidden&&!stop)viewportChanged()
    },{signal:modelSignal})
    $('#loading').value=94
    startup?.progress?.(94,'光と影を準備しています')
    await new Promise(requestAnimationFrame)
    if(stop)return
    $('#loading').value=97
    startup?.progress?.(97,'最初の景色を描いています')
    await drawFrame(performance.now(),true)
    $('#loading').value=100
    if(stop)return
    const gl=world.renderer.getContext()
    // 起動時だけ、先に別のエラーが立ったときもメモリ不足を確認する。
    if(gl.isContextLost()){fail('3D表示が中断されました。再読み込みするか、表示方法を切り替えてください。');return}
    for(let i=0;i<8;i++){
      const error=gl.getError()
      if(error===gl.NO_ERROR)break
      if(error!==gl.OUT_OF_MEMORY)continue
      fail('3D表示に必要なメモリが足りません。表示方法を切り替えてお試しください。')
      return
    }
    requestAnimationFrame(()=>{if(!stop){resume.displayed();body.classList.remove('loading');loading=false}})
  }catch(e){
    if(stop)return
    console.error(e)
    fail($('#loading').value>0?'会場のデータを読み込めませんでした。通信環境を確認して再読み込みしてください。':null)
  }
}
if(!startup?.timedOut){
  if(startup)startup.interrupt=reason=>fail(reason)
  events()
  start()
}
