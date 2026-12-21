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
  const hasRooms=['P11','P18','C15','C07','C14','C02','P09','C01','E12','C16','E07','S09','S11','S13','E08','P35','P34','E10','E02'].includes(s.code)&&s.mode==='walk'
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
const observed={"front":["P11",[218.514526,1.67,-44.05772],[186.71993,3.92,-33.826881],63],"stage":["P11",[165.722863,2.83,-28.574491],[166.709918,4.31,-20.156153],64],"restaurant":["P11",[160.448609,2.83,-32.501946],[161.917562,2.47,-36.475144],74],"garden":["P11",[146.803382,2.372636,-21.087994],[176.145379,4.4,-30.45214],63],"music":["P27",[85.834513,1.67,83.381532],[88.63259,3.04,76.927017],57],"cafe":["P27",[94.271181,1.71,77.679547],[96.897471,1.89,70.120275],63],"inside-br":["P26",[113.61382,1.78,80.02085],[115.28205,2.5,71.32274],69],"inside-bg":["S12",[-281.34467,1.94,17.641],[-280.89185,2.1,13.69545],69],"spray":["X02",[4.559733,1.65179,70.279643],[13.395606,1.519073,65.598859],60],"water":["X02",[2.50603,1.67,37.52491],[8.3778,3.93792,45.29529],80],"cradle":["E02",[349.62551,1.61492,-152.7686],[349.60948,1.49827,-154.42194],52],"west":["E10",[332.52372,1.56425,66.52642],[336.43187,1.56196,67.37866],77.56],"mural":["E01",[317.39779,1.14988,-209.64238],[316.80366,0.97703,-208.85681],60.07],"basin":["E02",[310.26685,1.23051,-184.14647],[310.0444,0.98445,-183.20309],59.79],"stage-june":["E02",[306.618,1.46,-173.058],[306.135,1.34,-171.738],42],"entry-us":["P11",[171.800403,2.83,-26.53574],[174.036647,2.71,-19.166798],62],"exhibit":["P11",[175.85805,2.83,-19.149753],[187.232837,2.63,-22.77988],65],"ideas":["P11",[155.7295,5.37,-11.340377],[149.318083,6.31,-9.294251],76],"travel":["P11",[144.01501,5.37,-8.840473],[137.416506,6.4,-6.755633],68],"space":["P11",[155.562552,6.221531569229348,-18.540456],[159.302017,6.33,-15.933983],69],"cube":["P11",[179.741369,6.72,-30.959446],[189.48265,10.41,-34.70857],73],"moon":["P11",[180.126994,6.72,-41.295997],[179.304092,6.3,-44.696796],67],"photos":["P11",[148.704425,4.2399067773224095,-39.6024],[162.796309,3.04,-42.283692],61],"exit-us":["P11",[167.67673,2.83,-39.128112],[172.332252,2.8,-24.606093],59],"notice-us":["P11",[180.031342,6.72,-43.207397],[182.522554,6.45,-44.002438],49],"entry-ae":["P18",[279,1.7,107.8],[275,2.3,103],70],"wood-ae":["P18",[257.8147458,1.69,103.0699014],[253.37280861600001,2.6,106.99046184],68],"objects-ae":["P18",[268.9610826,1.67,100.670073],[263.7215470356,1.35,99.795165486],65],"weave-ae":["P18",[264.86946432,1.67,102.250788],[263.85552408,1.35,100.20825888],70],"inside-au":["C15",[-107.9611,1.75,-245.2028],[-103.4201,3.35,-234.8554],67],"forest-au":["C15",[-126.6507,1.75,-250.2147],[-118.5595,2.25,-234.7638],75],"entrance-au":["C15",[-135.7203,1.75,-267.2955],[-132.1391,1.9,-258.9277],73],"koko":["C15",[-114.98826,1.67,-267.25335],[-109.55682,1.79,-268.52277],54],"australia-shop":["C15",[-109.69085,1.67,-276.99497],[-109.50132,1.31,-273.29444],61],"sunset-au":["C15",[-116.4965,1.75,-230.8095],[-110.9621,1.68,-233.1291],76],"stars-au":["C15",[-110.7253,1.75,-233.8336],[-113.0159,6.7,-239.0531],83],"exit-au":["C15",[-105.0728,1.75,-250.5657],[-109.1562,1.66,-253.2133],74],"lattice-az":["C07",[66.71612069,1.6412253,-238.56591126],[69.4303978,3.5191591,-234.3667804],74.1619484],"front-az":["C07",[78.87834,1.67,-245.27982],[76.94248,5.27,-233.437],58],"court-az":["C07",[75.525894,1.78,-231.155644],[72.282018,2.16,-226.497944],72],"entrance-az":["C07",[74.259038,1.78,-215.657012],[73.802214,1.68,-213.482222],75],"theatre-az":["C07",[73.024076,1.78,-209.96164],[74.6164,2.64,-205.445612],86],"hall-az":["C07",[71.676757,1.78,-202.339151],[73.316341,1.6,-200.591763],72],"shop-az":["C07",[68.780389,1.786,-202.224901],[66.593353,1.54,-198.701568],77],"exit-az":["C07",[67.107209,1.78,-201.039292],[62.299098,1.59,-201.379399],76],"cafe-az":["C07",[70.66755,8.894,-197.528953],[67.567072,8.756,-205.402253],62],"tree-az":["C07",[71.8934,8.894,-201.928827],[67.189008,8.921,-201.167779],55],"garden-sa":["C14",[-91.35375,1.69,-279.10075],[-86.65051,3.16,-271.17762],67],"street-sa":["C14",[-83.29159,1.69,-256.353],[-78.59949,3.68,-244.22749],70],"square-sa":["C14",[-80.6006,1.69,-247.13878],[-76.63046,3.12,-240.27799],69],"entrance-sa":["C14",[-80.29643,1.69,-241.86645],[-79.64844,2,-234.62925],66],"art-sa":["C14",[-78.21484,1.69,-233.86186],[-72.62982,3.38,-232.49071],76],"music-sa":["C14",[-73.26803,1.69,-217.09143],[-74.99403,1.42,-211.15743],74],"cities-sa":["C14",[-61.11428,1.69,-211.39204],[-56.44339,2.15,-213.17887],79],"sea-sa":["C14",[-64.38225,1.69,-218.96932],[-57.16638,2.18,-220.9468],77],"sports-sa":["C14",[-63.18967,1.69,-228.05387],[-58.8697,1.88,-228.68396],73],"future-sa":["C14",[-64.32127,1.69,-235.07331],[-63.10269,2.32,-238.42736],77],"alley-sa":["C14",[-68.8649,1.69,-251.03606],[-73.17772,2.34,-259.24706],69],"exit-sa":["C14",[-68.72391,1.69,-248.77309],[-71.24121,2.62,-255.11171],73],"souk-sa":["C14",[-69.904937,1.69,-251.445106],[-68.827458,1.49,-254.029683],70],"cloth-sa":["C14",[-71.783736,1.69,-256.316102],[-74.836177,1.47,-258.520348],70],"cafe-sa":["C14",[-74.373406,1.69,-264.934732],[-77.516764,1.35,-267.12368],70],"lift-sa":["C14",[-73.032574,1.69,-262.241209],[-71.958854,1.55,-264.835052],70],"dining-sa":["C14",[-74.371231,7.96,-253.410356],[-79.285434,7.64,-259.273076],70],"table-sa":["C14",[-80.062872,7.96,-259.409869],[-81.027022,7.069,-257.578105],55],"terrace-sa":["C14",[-79.404908,7.96,-262.839744],[-79.020132,7.45,-267.344779],70],"entry-lu":["C02",[211.291,1.67,-198.2293],[208.9876,1.59,-192.3058],66],"people-lu":["C02",[196.0446,1.8,-175.7522],[193.583,1.67,-169.2482],72],"landscape-lu":["C02",[190.2818,1.8,-185.738],[187.6817,2.56,-191.0582],72],"globe-lu":["C02",[186.4392,1.8,-174.3561],[181.9234,2.7,-177.0338],78],"net-lu":["C02",[189.3495,1.8,-184.6167],[187.2226,2.12,-190.284],73],"bowling-lu":["C02",[199.2917,1.67,-196.4624],[195.3577,1.24,-189.8083],70],"lux-retail":["C02",[194.38624,1.682,-201.52192],[198.82116,1.56,-202.53106],66],"terrace-lu":["C02",[195.60112,1.66,-203.708],[197.27111,1.61,-198.17204],74],"shop-lu":["C02",[199.48235,1.55,-207.3125],[199.21515,1.35,-211.21447],67],"front-ph":["P09",[212.01518,1.67,-68.69028],[203.80286,5.67,-66.92456],78],"entry-ph":["P09",[205.51376,1.67,-67.29242],[199.78258,1.92,-66.07039],64],"weave-ph":["P09",[195.74355,1.81,-64.06659],[198.56211,2.23,-61.47108],68],"projection-ph":["P09",[188.40701,1.81,-62.36643],[185.29293,1.96,-67.09754],65],"print-ph":["P09",[191.35492,1.81,-70.68189],[189.90742,2.49,-74.22682],61],"shop-ph":["P09",[189.46251,1.81,-71.2058],[182.75392,1.62,-70.43847],66],"hilot-ph":["P09",[183.21515,1.81,-69.0545],[182.42175,2.23,-65.98924],66],"stamp-ph":["P09",[182.41444,1.81,-69.49605],[180.20892,1.62,-71.33349],63],"exit-ph":["P09",[177.5421,1.67,-77.69505],[177.99285,1.51,-72.26856],58],"hain-ph":["P09",[179.00559,1.63,-74.26607],[177.07659,1.48,-72.15338],58],"entry-np":["C01",[245.51855,1.67,-181.96872],[238.54199,2.49,-176.93987],57],"inside-np":["C01",[237.69997,1.81,-176.34644],[234.6726,1.81,-173.70872],62],"temple-np":["C01",[233.09776,1.805,-169.84916],[229.4829,2.08,-171.93764],77],"arts-np":["C01",[223.69753,5.37,-178.39589],[221.15832,4.94,-178.29378],62],"mandala-np":["C01",[220.42215,5.37,-173.04758],[214.97422,5.16,-167.90822],62],"prayer-np":["C01",[225.23821,5.37,-163.70189],[233.69938,4.93,-162.67152],62],"food-np":["C01",[223.16817,1.79,-167.2253],[218.31961,1.58,-168.93043],62],"momo-np":["C01",[226.70874,1.79,-171.78457],[223.19454,1.8,-174.50989],62],"shop-np":["C01",[229.92095,1.805,-177.03983],[232.08715,1.834,-178.88957],69],"exit-np":["C01",[238.17739,1.79,-166.37804],[245.74023,1.88,-161.49914],62],"entry-ray":["E12",[303.24023,1.698,221.495558],[305.09197,3.6,243.867149],73],"hall-ray":["E12",[295.065453,1.698,232.018222],[308.729234,3.7,250.548101],67],"stage-ray":["E12",[311.040834,2.598,239.819896],[296.377232,3.8,233.561945],76],"rig-ray":["E12",[298.671371,1.698,237.760989],[304.691337,8.53,240.107012],74],"lounge-ray":["E12",[268.799935,6.256,265.300746],[269.613772,6.5,253.769333],72],"terrace-ray":["E12",[255.259585,6.256,253.884905],[265.217011,6.25,257.008154],69],"grill-ray":["E12",[281.555757,6.263,261.705003],[280.088528,5.82,265.482076],72],"sushi-ray":["E12",[275.509747,6.263,264.432134],[274.585319,5.93,268.338022],73],"bread-fr":["P12",[217.661005,1.67,-14.430961],[212.664777,1.45,-12.549418],42],"priority-fr":["P12",[237.590553,1.67,-19.510375],[233.794184,2.89,-17.427737],25],"statue-fr":["P12",[233.385515,1.704051,-21.276039],[230.348505,1.686037,-22.284128],64.735481],"sound-kw":["P27",[86.767316,1.67,81.580011],[87.361206,4.47,80.247572],28],"food-kw":["P27",[109.781274,8.4,28.664778],[110.521567,7.91,24.08262],70],"stage-au":["C15",[-114.5568,1.75,-267.2365],[-116.2069,4.45,-253.1119],48],"stage-north":["B4-4",[72.73856,1.57,-267.96527],[76.5286,3,-282.78976],43],"stage-west":["A16",[-326.15565,1.55,-176.56166],[-313.67291,3,-169.79254],42],"stage-in":["A8",[268.204914,1.843945,-52.091551],[271.011,4.96,-61.287],52],"stage-out":["B0-0",[369.704159,1.67,-100.072745],[387.710891,1.67,-94.611821],41],"entry-id":["C16",[-164.1511,1.68,-260.1478],[-152.0333,5.7,-243.0119],68],"forest-id":["C16",[-145.2394,1.78,-238.3262],[-145.4285,2.6,-233.9393],76],"falls-id":["C16",[-147.8864,1.78,-233.5684],[-142.2522,2.58,-233.9072],67],"future-id":["C16",[-134.4692,5.96,-226.4663],[-140.4954,5.28,-223.3159],82],"textile-id":["C16",[-131.9673,5.96,-216.7158],[-133.4253,6.25,-210.7629],76],"shop-id":["C16",[-135.7721,1.77,-210.4388],[-138.9099,1.59,-211.8],67],"food-id":["C16",[-128.6182,1.77,-213.8063],[-134.1488,2.17,-212.6866],67],"exit-id":["C16",[-128.5067,1.77,-216.5502],[-126.1729,1.42,-221.0652],67],"entry-sm":["E07",[429.8707792,1.67,-65.7418369],[431.3690213,1.86,-57.3502595],61],"path-sm":["E07",[421.6906836,1.381,-51.8743482],[421.821318,1.028,-47.8307904],69],"light-sm":["E07",[423.5688774,1.5,-36.1608339],[418.4560217,2.23,-35.3940179],69],"stage-sm":["E07",[417.5136575,6.2,-28.3519534],[419.3440876,7.1,-15.8168925],56],"model-sm":["E07",[402.0414615,0.811,-22.5373188],[402.5830943,-0.09,-24.364758],64],"shop-sm":["E07",[436.1694292,0.811,-28.0059401],[435.0511807,0.61,-30.6117068],68],"plant-sm":["E07",[438.9014454,0.852,-38.5715724],[437.7040314,0.017,-38.1137508],44],"garden-sm":["E07",[441.4221425,0.945,-20.6173811],[442.541055,0.048,-23.2668594],67],"entry-it":["S09",[-296.64172,1.67,-70.74885],[-279.38681,4.65,-65.6236],45],"atlas-it":["S09",[-251.26673,1.84,-57.14587],[-248.02123,1.92,-56.30703],49],"vatican-it":["S09",[-237.8156,1.84,-47.53814],[-241.81754,2,-45.12787],65],"codex-it":["S09",[-236.32547,1.84,-56.06689],[-235.32889,1.6,-59.42201],60],"garden-it":["S09",[-264.67554,10.88,-58.95889],[-271.1523,10.32,-57.52365],61],"shop-it":["S09",[-249.20688,1.84,-44.30794],[-241.53804,1.71,-42.03005],63],"lift-it":["S09",[-238.69355,1.67,-35.80233],[-236.2733,1.6,-38.68242],56],"table-it":["S09",[-223.4944,10.88,-46.93543],[-230.49791,11,-51.10206],68],"terrace-it":["S09",[-234.79741,10.88,-47.16324],[-242.28592,10.45,-53.56029],64],"entry-sg":["S11",[-303.5311,1.67,-4.0416],[-300.5844,2.79,-5.1458],72],"walk-sg":["S11",[-297.2875,2.92,-5.3274],[-296.8591,3.46,-10.938],73],"paper-sg":["S11",[-267.2466,4.37,-10.6804],[-266.1123,5.23,-4.5035],78],"sphere-sg":["S11",[-291.1303,9.16,-5.0609],[-284.1319,12.68,-5.2128],83],"shop-sg":["S11",[-276.1338,9.67,-5.3863],[-273.1779,9.5,-7.451],72],"garden-sg":["S11",[-266.1579,9.67,-6.6031],[-272.2215,9.52,-9.4722],71],"bar-sg":["S11",[-267.1316,9.67,-5.3816],[-263.0501,9.5,-1.6693],67],"cafe-sg":["S11",[-286.7325,1.71,-2.9058],[-288.7526,1.5,-6.1127],76],"entry-nl":["S13",[-272.9827,1.67,64.1256],[-275.3369,5,33.2152],50],"court-nl":["S13",[-274.8964,1.7,38.9984],[-275.6406,2.08,29.2267],75],"charge-nl":["S13",[-271.5229,1.7,36.4148],[-269.3238,1.29,33.1584],69],"sphere-nl":["S13",[-277.9792,5.99,33.4164],[-273.9409,6.54,33.1088],85],"exhibit-nl":["S13",[-267.4618,5.99,36.4063],[-261.0432,5.9,36.5393],70],"cafe-nl":["S13",[-258.5795,1.71,36.3617],[-258.9382,1.43,34.0222],68],"shop-nl":["S13",[-265.0535,1.71,36.4235],[-263.1357,1.5,33.8203],63],"pool-nl":["S13",[-273.9118,1.7,35.2027],[-275.3369,0.66,33.2152],63],"entry-ee":["E08",[351.346,1.72,-17.041],[359.244,1.55,-20.924],70],"egg-ee":["E08",[362,1.74,-20.722],[365.502,1.35,-21.974],68],"power-ee":["E08",[380.577,6.24,-20.808],[362.726,6.52,-28.018],64],"glow-ee":["E08",[364.756,6.24,-38.85],[361.629,9.37,-46.555],74],"return-ee":["E08",[366.156,1.74,-40.095],[366.944,1.62,-37.192],65],"tech-ee":["E08",[362.887,1.744,-33.204],[363.331,1.57,-32.274],76],"shop-ee":["E08",[358.563,1.74,-28.8],[362.13,1.44,-27.179],69],"garden-ee":["E08",[340.4,1.68,-13.3],[356.6,2.34,-18],57],"entry-tm":["P35",[96.32995,1.67,209.31794],[89.15751,7.4,184.85253],50],"horse-tm":["P35",[83.67044,1.67,199.80653],[89.24806,3.93,189.63686],66],"film-tm":["P35",[89.4698,1.789,180.08295],[84.91262,2.49,176.57743],77],"hall-tm":["P35",[89.20408,7.625,173.36962],[88.74597,7.83,180.36055],70],"cloth-tm":["P35",[97.18927,12.56,181.45764],[90.86667,12.54,169.2812],68],"shop-tm":["P35",[83.41473,1.789,183.93245],[79.85438,1.6,188.42804],70],"table-tm":["P35",[90.86715,12.56,184.6681],[96.47916,12.5,185.53251],72],"terrace-tm":["P35",[84.65459,12.56,185.86813],[80.2171,12.12,187.74129],74],"entry-bh":["P34",[118.64417,1.67,177.44742],[113.59454,1.752,171.80773],60],"hall-bh":["P34",[108.31977,1.75,167.29579],[98.9884,3.45,156.85904],61],"boat-bh":["P34",[97.51222,4.61,156.27475],[95.784,3.92,152.81548],57],"pearl-bh":["P34",[97.21654,7.49,155.34487],[95.48669,6.94,152.81323],63],"drum-bh":["P34",[103.92874,7.49,158.44897],[106.22408,7.39,158.43404],70],"shop-bh":["P34",[110.93943,1.75,166.02403],[106.09432,1.61,159.75826],69],"cafe-bh":["P34",[96.69145,1.75,158.95595],[103.29021,1.41,166.29581],69],"stand-bh":["P34",[116.78092,1.67,175.92112],[117.87207,1.27,173.60186],68],"pool-bh":["P34",[119.54,1.67,174.23],[117.54816,1.98,167.08451],68],"entry-jp":["E10",[346.45,1.715,101.17],[348.91,1.31,98.18],54],"path-jp":["E10",[345.83,2.491,63.05],[344,2.12,79.5],69],"water-jp":["E10",[405.3,3.755,81],[390,4.9,80.5],49],"plant-jp":["E10",[423.28,4.412,86.55],[424.667,5.01,94.433],96],"farm-jp":["E10",[364.091,4.162,72.009],[366.54,3.31,65.25],65],"algae-jp":["E10",[373.589,4.584,61.838],[382.667,4.85,69.1],71],"soup-jp":["E10",[385.46,4.835,56.46],[385.08,4.147,55.41],39],"factory-jp":["E10",[396.7,5,57.6],[405,4.74,60],70],"disk-jp":["E10",[417.47,4.99,73.74],[414.14,3.64,75.5],69],"line-jp":["E10",[407.038,4.727,56.931],[409.188,1.31,52.887],64],"front-jp":["E10",[337.7,1.68,99],[336.3,1.5,108.1],55],"shop-jp":["E10",[338.089,2.553,109.835],[334.842,2.26,112.22],74],"entry-os":["E02",[330.391,1.67,-163.21],[332.91,3.756,-172.13],57],"tickets-os":["E02",[353.295988344,1.6829999999999998,-198.724333521],[355.243879196,1.62,-201.06822909099998],77],"stage-os":["E02",[311,1.67,-165.5],[322,2,-178.4],57],"heart-os":["E02",[349.7651421413735,1.6829999999999998,-216.6606614381367],[347.28827245183425,0.8080777983773187,-212.31726224613953],65.8123763626075],"factors-os":["E02",[348.72416654232194,1.6829999999999998,-219.1815287570137],[346.0797189549717,1.0744788236716176,-223.4249821805542],70.53280043291677],"wash-os":["E02",[351.71976287631423,1.6829999999999998,-227.62220113421932],[348.04904945915376,1.250365940282448,-224.2272249915818],70.53280043291677],"guide-os":["E02",[356.520635821835,1.688,-193.87603072582772],[357.68646258070805,1.383,-192.86921570364325],69],"measure-os":["E02",[365.5348262624635,1.7309999999999999,-191.44142057975878],[366.269097285459,1.29,-191.0076442271928],81],"ride-os":["E02",[356.35530712400003,1.6889999999999998,-185.302110717],[356.2811214,2,-175.310817501],66],"self-os":["E02",[361.43670248,7.83,-184.215076699],[362.48576181000004,8.18,-191.205853544],65],"arc-os":["E02",[342.95908635800004,7.835,-210.75458902999998],[360.32016956200005,7.08,-222.929747931],80],"city-os":["E02",[368.417293576,1.686,-232.632093593],[371.910837754,2,-242.236977494],65],"food-os":["E02",[332.32126466600005,1.6849999999999998,-201.595760377],[329.706381264,1.9,-192.14798417000003],70],"counter-os":["E02",[329.285365262,1.6849999999999998,-195.61036966600003],[333.98469383800006,1.683,-194.63643944000003],68],"exit-os":["E02",[320.78693190200005,1.6909999999999998,-186.65265260900003],[316.882,1.873,-185.71],70]}
function enterView(s,key){
  const camera=Object.hasOwn(observed,key)&&observed[key]
  if(camera&&camera[0]===s?.code){
    let [,p,t,fov]=camera
    const aspect=innerWidth/Math.max(1,innerHeight)
    if(aspect<.95&&(['P11','P18'].includes(camera[0])||['stage','restaurant','garden','front','music','cafe','inside-br','inside-bg','spray','water'].includes(key))){
      fov=Math.min(99,2*Math.atan(Math.tan(fov*Math.PI/360)*Math.pow(.95/aspect,.62))*180/Math.PI)
    }
    if(aspect<.93){
      const portrait={"lattice-az":74.1619484,"front-az":69,"court-az":89,"entrance-az":93,"theatre-az":96,"hall-az":89,"shop-az":95,"exit-az":94,"cafe-az":77,"tree-az":84,"garden-sa":83,"street-sa":86,"square-sa":85,"entrance-sa":82,"art-sa":92,"music-sa":90,"cities-sa":95,"sea-sa":93,"sports-sa":89,"future-sa":93,"alley-sa":86,"exit-sa":89,"souk-sa":88,"cloth-sa":88,"cafe-sa":88,"lift-sa":88,"dining-sa":88,"table-sa":91,"terrace-sa":88,"entry-lu":84,"people-lu":92,"landscape-lu":92,"globe-lu":98,"net-lu":93,"bowling-lu":90,"lux-retail":84,"terrace-lu":95,"shop-lu":90,"front-ph":92,"entry-ph":77,"weave-ph":81,"projection-ph":83,"print-ph":76,"shop-ph":83,"hilot-ph":83,"stamp-ph":76,"exit-ph":74,"hain-ph":76,"entry-np":86.43636257,"inside-np":80,"temple-np":80,"arts-np":80,"mandala-np":80,"prayer-np":80,"food-np":80,"momo-np":80,"shop-np":80,"exit-np":80,"entry-ray":93,"hall-ray":86,"stage-ray":97,"rig-ray":95,"lounge-ray":92,"terrace-ray":88,"grill-ray":92,"sushi-ray":93,"bread-fr":62,"priority-fr":33,"statue-fr":83,"sound-kw":45,"food-kw":90,"stage-au":67,"stage-north":73,"stage-west":73,"stage-in":77,"stage-out":68,"entry-id":102,"forest-id":91,"falls-id":84,"future-id":84,"textile-id":84,"shop-id":84,"food-id":84,"exit-id":84,"entry-sm":78,"path-sm":88,"light-sm":88,"stage-sm":72,"model-sm":82,"shop-sm":87,"plant-sm":66,"garden-sm":86,"entry-it":66,"atlas-it":66,"vatican-it":83,"codex-it":77,"garden-it":78,"shop-it":81,"lift-it":72,"table-it":87,"terrace-it":82,"entry-sg":93,"walk-sg":85,"paper-sg":85,"sphere-sg":85,"shop-sg":85,"garden-sg":85,"bar-sg":85,"cafe-sg":85,"entry-nl":92,"court-nl":92,"charge-nl":92,"sphere-nl":92,"exhibit-nl":92,"cafe-nl":92,"shop-nl":92,"pool-nl":92,"entry-ee":83,"egg-ee":83,"power-ee":83,"glow-ee":83,"return-ee":83,"tech-ee":83,"shop-ee":83,"garden-ee":83,"entry-tm":74,"horse-tm":90,"film-tm":99,"hall-tm":94,"cloth-tm":92,"shop-tm":94,"table-tm":96,"terrace-tm":98,"entry-bh":90,"hall-bh":84,"boat-bh":84,"pearl-bh":84,"drum-bh":84,"shop-bh":84,"cafe-bh":84,"stand-bh":91,"pool-bh":84,"entry-jp":69,"path-jp":88,"water-jp":66,"plant-jp":98,"farm-jp":83,"algae-jp":91,"soup-jp":66,"factory-jp":90,"disk-jp":88,"line-jp":82,"front-jp":70,"shop-jp":95,"entry-os":73,"tickets-os":98,"stage-os":73,"heart-os":84,"factors-os":90,"wash-os":90,"guide-os":88,"measure-os":98,"ride-os":84,"self-os":83,"arc-os":98,"city-os":83,"food-os":90,"counter-os":87,"exit-os":90}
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
    const roomFloor=s.code==='E10'?p[1]-1.67:(key.endsWith('-az')||key.endsWith('-sa')||key.endsWith('-np')||["C16","E07","S09","S11","S13","E08","P35","P34"].includes(s.code))&&p[1]>4?p[1]-1.67:0
    go({...s,mode:'walk',p,t,street:[p,t],rise:0,fov,roomFloor,italiaReceipt:key==='table-it'||key==='terrace-it'})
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
  const open=button(usa?'館内と庭':['C15','C07','C14','C02','P09','C01','E12','C16','E07','S09','S11','S13','E08','P35','P34','E10','E02'].includes(code)?'館内とお店':'館内へ',{padding:'0 12px',fontSize:'13px',height:'36px',borderRadius:'18px',whiteSpace:'nowrap'})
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
  }else if(code==="C16"){
    title.textContent="インドネシア館を歩く"
    intro.textContent="前庭から熱帯林へ入り、滝の脇を抜けて上階へ。展示から下ると売店と飲食スペースがあります。"
    choices("熱帯林と展示",[["entry-id","前庭"],["forest-id","熱帯林"],["falls-id","滝"],["future-id","未来の展示"],["textile-id","織物"]])
    choices("地上のお店",[["shop-id","売店"],["food-id","飲食スペース"],["exit-id","出口"]])
  }else if(code==="E07"){
    title.textContent="住友館を歩く"
    intro.textContent="木々を抜け、森の中の小径をたどってシアターへ。出口側に模型の展示、ショップ、芝庭があります。"
    choices("森とシアター",[["entry-sm","前庭"],["path-sm","根と小径"],["light-sm","木漏れ日"],["stage-sm","シアター"]])
    choices("出口と庭",[["model-sm","模型室"],["shop-sm","ショップ"],["plant-sm","苗木と札"],["garden-sm","芝庭"]])
  }else if(code==="S09"){
    title.textContent="イタリア館・バチカン館を歩く"
    intro.textContent="列柱から展示室を巡り、屋上庭園へ上れます。レストランへは専用のエレベーターも使えます。"
    choices("館内と庭園",[["entry-it","正面"],["atlas-it","アトラス"],["vatican-it","バチカン館"],["codex-it","手稿"],["garden-it","屋上庭園"]])
    choices("お店とレストラン",[["shop-it","ショップ"],["lift-it","食堂入口"],["table-it","EATALY"],["terrace-it","テラス"]])
  }else if(code==="S11"){
    title.textContent="シンガポール館を歩く"
    intro.textContent="外周を回る坂を上り、球体の中へ。上階の庭とバー、地上のカフェにも立ち寄れます。"
    choices("外周と館内",[["entry-sg","正面"],["walk-sg","外周の坂"],["paper-sg","切り絵"],["sphere-sg","天球"]])
    choices("庭とお店",[["shop-sg","ショップ"],["garden-sg","庭"],["bar-sg","バー"],["cafe-sg","カフェ"]])
  }else if(code==="S13"){
    title.textContent="オランダ館を歩く"
    intro.textContent="中庭からスロープを上って球体の中へ。展示を巡って地上に戻り、カフェとショップへ進めます。"
    choices("中庭と球体",[["entry-nl","正面"],["court-nl","中庭"],["charge-nl","充電"],["sphere-nl","球体の中"],["exhibit-nl","展示"]])
    choices("お店と水辺",[["cafe-nl","カフェ"],["shop-nl","ショップ"],["pool-nl","水盤"]])
  }else if(code==="E08"){
    title.textContent="電力館を歩く"
    intro.textContent="タマゴを受け取る場所から２階の展示へ。階段を下り、技術展示を抜けて売店へ進めます。"
    choices("体験の順路",[["entry-ee","入口"],["egg-ee","タマゴの受取"],["power-ee","可能性"],["glow-ee","輝き"]])
    choices("地上の展示と庭",[["return-ee","返却"],["tech-ee","技術展示"],["shop-ee","売店"],["garden-ee","前庭"]])
  }else if(code==="P35"){
    title.textContent="トルクメニスタン館を歩く"
    intro.textContent="白馬の足元から展示を巡り、上階の衣装と織物、レストラン、屋上テラスへ進めます。"
    choices("正面と展示",[["entry-tm","正面"],["horse-tm","白馬"],["film-tm","映像の部屋"],["hall-tm","中央展示"],["cloth-tm","民族衣装"]])
    choices("お店とテラス",[["shop-tm","売店"],["table-tm","レストラン"],["terrace-tm","屋上テラス"]])
  }else if(code==="P34"){
    title.textContent="バーレーン館を歩く"
    intro.textContent="前庭から吹き抜けに入り、階段で上階の展示へ。地上に戻ると売店とカフェがあります。"
    choices("木組みと展示",[["entry-bh","前庭"],["hall-bh","吹き抜け"],["boat-bh","舟"],["pearl-bh","真珠"],["drum-bh","楽器"]])
    choices("お店と水辺",[["shop-bh","売店"],["cafe-bh","カフェ"],["stand-bh","ジュース屋台"],["pool-bh","水際"]])
  }else if(code==="E10"){
    title.textContent="日本館を歩く"
    intro.textContent="西の折り返しから水盤を囲む木の回廊へ。プラント、ファーム、ファクトリーを巡り、館外の公式ショップへ出ます。"
    choices("前庭と回廊",[["entry-jp","一般入口"],["path-jp","西の折り返し"],["water-jp","水盤"]])
    choices("プラントとファーム",[["plant-jp","プラント"],["farm-jp","ファーム"],["algae-jp","藻類のカーテン"],["soup-jp","藻類みそ汁"]])
    choices("ファクトリー",[["factory-jp","ギャラリー"],["disk-jp","水の円盤"],["line-jp","製造ライン"]])
    choices("公式ショップ",[["front-jp","店頭"],["shop-jp","売り場"]])
  }else if(code==="E02"){
    title.textContent="大阪ヘルスケアパビリオンを歩く"
    intro.textContent="吊り案内の先で自由観覧と予約の通路に分かれます。予約側の測定を終えたら、ライドで２階へ。回廊を下ると未来の都市へ続きます。"
    choices("前庭と入場",[["entry-os","吊り案内"],["tickets-os","発行機"],["stage-os","ステージ"]])
    choices("自由観覧",[["heart-os","心筋シート"],["factors-os","山中因子"],["wash-os","人間洗濯機"]])
    choices("予約の展示",[["guide-os","空室案内"],["measure-os","測定"],["ride-os","ライド"],["self-os","じぶん"],["arc-os","回廊"],["city-os","未来の都市"]])
    choices("飲食と出口",[["food-os","飲食"],["counter-os","窓口"],["exit-os","出口"]])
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
