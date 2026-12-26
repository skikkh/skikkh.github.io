import {sceneAt,trackAt} from './music-time.js'
export {trackAt}
import {icon} from './icons.js'
import {spatialMix} from './surroundings.js?audio=15'
// EXPO WORLDs が自ら公開している SoundCloud のシェア用プレーヤー。音源の取り込み、抽出、映像との同期は行わない。
export const albums=[
 ['祭','ゲート前後','Around the gates','KEIZOmachine!',2003642840,'keizomachine','#ce4a39'],
 ['空','リング上','On the Ring','Koshi Miura',2003653052,'koshi-miura','#277ab3'],
 ['地','リング下','Under the Ring','Kuniyuki Takahashi',2003652388,'kuniyuki-takahashi','#9e6646'],
 ['街','各広場','Plazas','Midori Hirano',2003667872,'midori-hirano','#b35b79'],
 ['森','静けさの森周辺','Forest of Tranquility','Masayoshi Fujita',2003647840,'masayoshi-fujita','#30795d'],
 ['水','ウォータープラザ','Water Plaza','HIROSHI WATANABE aka KAITO',2003688708,'78b875c9-c4ba-445a-8e4c-345c3b1e8ecc','#147d94'],
 ['命','いのちパークの霧','Inochi Park mist show','INOCHI',2003656132,'inochi','#965aa0'],
 ['環','江戸時報','Edo time signals','EDO JIHO',2004169128,'edo-jiho','#496494'],
 ['命','いのちパーク','Inochi Park','evala',2076790600,'evala_inochi_stereo-mst','#904b85',true],
 ['環','時報型音響作品','TimeTone','evala + 土井樹',2076809540,'evaladoi-itsuki_timetone_stereo-mst','#4a677b',true]
]
const el=id=>document.getElementById(id)
// 公式プレイヤーの getSounds で確認した時間帯別の公開曲（変換/収録名.mjs）。
// 一覧の後半の曲名は遅延読み込みされるため、時刻指定は曲のIDを直接使う。
export const recordingIds=[
  [2076165132,2076165128,2076165124,2076165116,2076165120,2076165136,2076165140],
  [2076176892,2076176876,2076176884,2076176880,2076176896,2076176900,2076176888],
  [2076175636,2076175628,2076175612,2076175640,2076175616,2076175632,2076175624],
  [2076192828,2076192848,2076192844,2076192824,2076192836,2076192840,2076192832],
  [2076170228,2076170248,2076170252,2076170232,2076170244,2076170236,2076170240,2076170224],
  [2076211464,2076211476,2076211460,2076211448,2076211452,2076211456,2076211468,2076211472]
]
export function areaAt(point,current=-1,deck){
 if(!point)return 1
 const weights=spatialMix(point.x,point.y,point.z,deck)
 const next=weights.indexOf(Math.max(...weights))
 return current>=0&&weights[current]+.135>=weights[next]?current:next
}
export function listeningRoom(player,position,travel,settings){
 const playHere=el('playHere'),switchTune=el('switchTune'),follow=el('followTune')
 const status=el('syncState'),panel=el('audio'),slider=el('recordLevel')
 let active=-1,current=-1,last=-Infinity,startedAt='',candidate='',since=0,requested=-1
 try{
   follow.checked=localStorage.getItem('expo.follow')!=='0'
   const volume=localStorage.getItem('expo.recordLevel')
   if(volume!=null&&Number.isFinite(+volume))slider.value=volume
 }catch{}
 slider.nextElementSibling.value=slider.value+'%'
 slider.oninput=()=>{
   slider.nextElementSibling.value=slider.value+'%'
   try{localStorage.setItem('expo.recordLevel',slider.value)}catch{}
   player.record?.setLevel()
 }
 const play=(index,automatic=false)=>{
   const [,title,en,,id,path,hue,track]=albums[index]
   const {hour}=settings(),{slot,label}=trackAt(index,hour)
   const english=document.documentElement.lang==='en'
   const key=recordingIds[index]?.[slot]
   if(!automatic)dialog.close()
   const href='https://soundcloud.com/expoworlds/'+(track?'':'sets/')+path
   active=index
   startedAt=index+':'+slot
   candidate=''
   player.share({
     title:english?en:title,
     src:'https://w.soundcloud.com/player/?'+new URLSearchParams({
       url:'https://api.soundcloud.com/'+(key||track?'tracks':'playlists')+'/'+(key||id),
       color:hue,auto_play:'true',visual:'false',show_user:'true',
       show_comments:'false',show_artwork:'false',hide_related:'true'
     }).toString(),
     link:href,single:!!key||!!track
   },automatic)
   status.textContent=label?'EXPO WORLDs · '+label:'EXPO WORLDs'
   update(true)
 }
 function update(force=false,manual=false){
   const listen=!panel.hidden&&panel.classList.contains('library')
   const now=performance.now()
   if(!force&&(!listen||now-last<150))return
   last=now
   const {deck,hour,show}=settings()
   current=areaAt(position(),current,deck)
   requested=sceneAt(current,show)
   const [mark,jp,en,,,,hue]=albums[requested]
   const english=document.documentElement.lang==='en'
   const {slot,label}=trackAt(requested,hour)
   const id=requested+':'+slot
   const mayChange=listen&&active!==7&&active!==9&&startedAt!==id
   if(force||candidate!==id){
     const local=hour<9?'早朝':label||'終日'
     el('soundRegion').textContent=(english?en:jp)+(current===6?'':'　'+local)
     el('soundRegion').style.setProperty('--accent',hue)
     for(const item of el('soundTrips').children)item.setAttribute('aria-current',String(+item.dataset.trip===requested))
     el('areaTitle').textContent=english?en:jp
     playHere.querySelector('small').textContent=(english?'Play recording here':'現在地の録音を聴く')+(label?'　'+label:'')
     el('areaMark').textContent=mark
     playHere.style.setProperty('--accent',hue)
     playHere.dataset.area=current
     switchTune.querySelector('span').textContent=english?'Play '+en:(active===requested?label:jp)+'を聴く'
     if(candidate!==id){candidate=id;since=now}
   }
   // 一時停止、時報、プレーヤーを閉じた後には自動で再生しない。
   // 霧の演出の予約から開始までに通常曲へ戻さない。演出開始後、終了に合わせて通常曲へ戻す。
   if(manualPark&&((current===6&&requested===active)||(!force&&current!==6&&now-picked>1900)))manualPark=false
   const locked=manualPark&&now-picked<2600
   const auto=mayChange&&!locked&&player.record?.ready&&follow.checked&&player.record?.playing&&!document.hidden&&!dialog.open
   switchTune.hidden=!mayChange||locked||auto
   status.hidden=!switchTune.hidden
   if(!manual&&auto&&now-since>=710&&now-picked>=1100)play(requested,true)
 }
 let manualPark=false,picked=-Infinity
 follow.onchange=()=>{
   try{localStorage.setItem('expo.follow',follow.checked?'1':'0')}catch{}
   manualPark=false
   update(true)
 }
 playHere.onclick=switchTune.onclick=()=>{manualPark=false;update(true,true);play(requested)}

 const shelf=el('collections'),dialog=el('soundtrack')
 const opener=el('tunes')
 for(const [index,album] of albums.entries()){
   const [area,title,en,credit,id,path,hue,track]=album
   const pick=document.createElement('button')
   pick.dataset.collection=index
   pick.style.setProperty('--accent',hue)
   const letter=document.createElement('span'),desc=document.createElement('span')
   const name=document.createElement('strong'),artist=document.createElement('small')
   letter.textContent=area
   letter.setAttribute('aria-hidden','true')
   name.textContent=title
   name.dataset.en=en
   artist.textContent=credit
   desc.append(name,artist)
   const target=['東ゲート','スカイウォーク','リングの木組み','光のひろば','静けさの森','ウォータープラザ','いのちパーク','リング下','いのちパーク','リング上'][index]
   // 散策の入口では常に端末内の演奏を使う。会場全域の時報には固有の移動先がない。
   if(index!==7&&index!==9){
     const trip=document.createElement('button')
     trip.type='button'
     trip.dataset.trip=index
     trip.style.setProperty('--accent',hue)
     const text=document.createElement('span')
     text.textContent=index===6?'いのちパークの霧':index===8?'いのちパーク':target
     text.dataset.en=en
     trip.append(letter.cloneNode(true),text,icon('right'))
     trip.onclick=()=>{
       dialog.close()
       if(player.visible)player.close()
       manualPark=false
       travel(index)
     }
     el('soundTrips').append(trip)
   }
   pick.setAttribute('aria-label',title+'　'+target+'へ移動して聴く　'+credit)
   pick.title=target+'へ移動して聴く'
   pick.append(letter,desc,icon('right'))
   pick.onclick=()=>{
     picked=performance.now()
     manualPark=index===6||index===8
     travel(index)
     play(index)
     try{
       if(el('rememberTune').checked)localStorage.setItem('expo.shelf',String(index))
       else localStorage.removeItem('expo.shelf')
     }catch{}
   }
   shelf.append(pick)
 }
 const remember=el('rememberTune')
 let saved
 try{saved=localStorage.getItem('expo.shelf')}catch{}
 if(saved!=null&&albums[saved]){
   remember.checked=true
   const selected=shelf.children[+saved]
   selected.dataset.favourite='1'
   shelf.prepend(selected)
 }
 remember.addEventListener('change',()=>{
    if(!remember.checked){
      try{localStorage.removeItem('expo.shelf')}catch{}
      const pin=shelf.querySelector('[data-favourite]')
      if(pin)delete pin.dataset.favourite
    }
 })
 update(true)
 dialog.addEventListener('close',()=>opener.setAttribute('aria-expanded','false'))
 dialog.addEventListener('click',e=>{if(e.target===dialog){
   const b=dialog.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
 }})
 return {update}
}
