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
 ['命','いのちパーク','Inochi Park','INOCHI',2003656132,'inochi','#965aa0'],
 ['環','江戸時報','Edo time signals','EDO JIHO',2004169128,'edo-jiho','#496494'],
 ['命','いのちパークの霧','Inochi Park','evala',2076790600,'evala_inochi_stereo-mst','#904b85',true],
 ['環','時報型音響作品','TimeTone','evala + 土井樹',2076809540,'evaladoi-itsuki_timetone_stereo-mst','#4a677b',true]
]
const el=id=>document.getElementById(id)
// プレーヤーは利用者が再生を選んだときだけ開く。見どころの切替では配信を中断しない。
export function areaAt(point,current=-1){
 if(!point)return 1
 const weights=spatialMix(point.x,point.y,point.z)
 const next=weights.indexOf(Math.max(...weights))
 return current>=0&&weights[current]+.135>=weights[next]?current:next
}
export function listeningRoom(player,position,travel){
 const playHere=el('playHere'),switchTune=el('switchTune')
 const status=el('syncState'),panel=el('audio')
 let active=-1,current=-1,last=-1
 const play=index=>{
   const [,title,en,,id,path,hue,track]=albums[index]
   dialog.close()
   const href='https://soundcloud.com/expoworlds/'+(track?'':'sets/')+path
   player.share({
     title:document.documentElement.lang==='en'?en:title,
     src:'https://w.soundcloud.com/player/?'+new URLSearchParams({
       url:'https://api.soundcloud.com/'+(track?'tracks':'playlists')+'/'+id,
       color:hue,auto_play:'true',visual:'false',show_user:'true',
       show_comments:'false',show_artwork:'false',hide_related:'true'
     }).toString(),
     link:href
   })
   active=index
   update(true)
 }
 function update(force=false){
   const listen=!panel.hidden&&panel.classList.contains('library')
   if(!force&&(!listen||performance.now()-last<280))return
   last=performance.now()
   const next=areaAt(position(),current)
   if(!force&&next===current)return
   current=next
   const [mark,jp,en,,, ,hue]=albums[next]
   const english=document.documentElement.lang==='en'
   const title=english?en:jp
   el('areaTitle').textContent=title
   el('areaMark').textContent=mark
   playHere.style.setProperty('--accent',hue)
   playHere.dataset.area=next
   switchTune.hidden=!(listen&&active!==current&&!(active===8&&current===6)&&active!==7&&active!==9)
   switchTune.querySelector('span').textContent=english?'Play '+en:jp+'を聴く'
   status.hidden=!switchTune.hidden
 }
 playHere.onclick=switchTune.onclick=()=>{update(true);play(current)}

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
   pick.setAttribute('aria-label',title+'　'+target+'へ移動して聴く　'+credit)
   pick.title=target+'へ移動して聴く'
   pick.append(letter,desc,icon('right'))
   pick.onclick=()=>{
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
