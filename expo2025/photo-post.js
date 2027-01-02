// 投稿文はシャッターを押した時点の案内から作る。履歴や現在のURL、個人の位置情報は渡さない。
const home='https://skikkh.github.io/expo2025/'
const label=(ja,en)=>document.documentElement.lang==='en'?en:ja
const two=x=>String(x).padStart(2,'0')
const stamp=t=>two(Math.floor(t/60))+':'+two(Math.floor(t%60))

export function photoScene({nav,clock,show,chart,spots,cameras,flight,train}){
  const url=new URL(home),set=(key,value)=>url.searchParams.set(key,value)
  const {active,time,index}=show
  if(active==='day'||active==='night'||active==='blue'){
    const at=Number.isFinite(time)?Math.max(0,Math.floor(time*1000)/1000):0
    // 自由視点では建物に遮られない正面で再生する。
    set('show',active)
    set('at',at)
    set('view',['front','oblique','above'][index]||'front')
    return {link:url.href,act:active,stamp:stamp(at)}
  }
  const {spot:s,focus:v}=nav
  const h=Number.isFinite(clock.hour)?Math.min(21,Math.max(4,Math.round(clock.hour*4)/4)):12
  const scene={h,magic:!!clock.magic}
  if(flight||train)return {link:home,trip:flight?'flight':'train'}
  if(v?.mode==='camera'&&Number.isInteger(s?.cam)&&cameras[s.cam]===s){
    set('cam',s.cam+1)
    scene.name=s.name
    scene.kind='cam'
  }else if(v?.mode==='roof'){
    set('spot',3)
    scene.kind='roof'
  }else{
    // 行き先を離れた後まで前の館名を付けない。入口または館内案内の近くでだけ案内地点を共有する。
    const close=s?.p&&v?.base&&v.mode!=='air'&&Math.hypot(v.base.x-s.p[0],v.base.z-s.p[2])<=22
    // 俯瞰の基準点はカメラの位置 p ではなく、画面中央で見ている t にある。
    const overview=v?.mode==='air'&&s?.mode==='air'&&s.t&&v.base&&!nav.moved&&Math.hypot(v.base.x-s.t[0],v.base.z-s.t[2])<2
    const named=(close||overview)&&s.code&&chart?.all?.find(p=>p.code===s.code)
    const preset=Number.isInteger(s?.index)&&spots[s.index]
    if(named?.name&&/^[a-z0-9-]{1,48}$/i.test(s.code)){
      if([...named.name].length<=34)scene.name=named.name
      scene.kind='venue'
      set('venue',s.code)
    }else if(preset&&preset.name===s.name&&(close||overview)){
      scene.kind=s.index===0?'sky':'spot'
      scene.name=preset.name
      set('spot',s.index+1)
    }
  }
  if(clock.magic)set('sun','dream')
  else if(h!==12||s?.dusk||s?.dawnStart!=null)set('hour',h)
  if(clock.wet)set('rain','1')
  return {...scene,link:url.href}
}

// どの案も3Dで撮影した一枚だと分かる文にする。場所や時間の情報はゲーム内に限る。
export function postDrafts(scene,en){
  const {act,h,magic,trip,stamp,kind,name,link}=scene
  const night=act==='night',blue=act==='blue'
  const when=magic?'幻想の夜':h<8?'朝':h>=19.25?'夜':h>=16.5?'夕暮れ':'昼'
  const where=kind==='roof'?'大屋根リングの上':kind==='sky'?'夢洲の空':name||'万博会場'
  const point=trip==='flight'?'空飛ぶクルマ':trip==='train'?'夢洲とコスモスクエアを結ぶ中央線':when+'の'+where
  const time=stamp?Number(stamp.slice(0,2))+'分'+stamp.slice(-2)+'秒':''
  const title=blue?'ブルーインパルス':night?'アオと夜の虹のパレード':'水と空気のシンフォニー'
  const words=act?[
    '何度でも見たい、この一瞬。\n万博の「'+title+'」を3Dで。'+time+'から。',
    '万博のショー、どこから見てた？\n3Dで見返す「'+title+'」の'+time+'。',
    blue?'夢洲の空に、ブルーインパルス。\n7月13日の展示飛行を3Dで。'+time+'から再生できます。':
    'この続きを見に行こう。\n大阪・関西万博の'+(night?'夜の水上':'昼の噴水')+'ショー、3Dで'+time+'から再生できます。'
  ]:[
    point+'。\n大阪・関西万博を3Dで巡って撮った一枚。',
    '万博にもう一度行けたら、最初にどこへ行く？\n3Dで見つけた'+point+'。',
    '一緒にもう一度、夢洲へ。\n3Dで巡る大阪・関西万博。写真は'+point+'。'
  ]
  const sceneEn=act?(blue?'the Blue Impulse display':night?'the evening water show':'the fountain show')+' at '+stamp:
    trip==='flight'?'a flight over Yumeshima':trip==='train'?'the Chuo Line':
    kind==='roof'?'the Grand Ring':kind==='sky'?'Yumeshima from above':name||'the Expo grounds'
  const english=[
    'One moment from '+sceneEn+'.\nA snapshot of Expo 2025 in 3D.',
    (act?'Which moment do you remember best?':'One more day at the Expo. Where would you go first?')+'\nHere’s '+sceneEn+' in 3D.',
    (act?'Watch from here':'Meet me here')+' — '+sceneEn+'.\nExplore Expo 2025 in 3D.'
  ]
  return (en?english:words).map(v=>v+'\n'+(en?'#Expo2025 #Yumeshima3D':'#大阪関西万博 #夢洲回遊')+'\n'+link)
}

// 編集時の目安。X側での最終判定を妨げない。
export function postWeight(text){
  const plain=text.normalize('NFC').replace(/https?:\/\/[^\s]+/gi,'x'.repeat(23))
    .replace(/\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*)*/gu,'◉')
  let n=0
  for(const char of plain){
    const x=char.codePointAt(0)
    n+=x<0x1100||x>=0x2000&&x<=0x200d||x>=0x2010&&x<=0x201f||x>=0x2032&&x<=0x2037?1:2
  }
  return n
}

const maxSize=5000000
// 閉じても開始済みのJPEG変換は止められない。完了まで次のJPEGだけを待たせる。
let jpegJob=null
function encodeJPEG(canvas,quality){
  const job=new Promise(done=>canvas.toBlob(done,'image/jpeg',quality))
  jpegJob=job
  const release=()=>{if(jpegJob===job)jpegJob=null}
  job.then(release,release)
  return job
}
// 「戻る」では待機を続ける。期限や閉じる操作では画面側だけ待機を終え、変換の重複を防ぐ。
async function waitForCopy(job,signal,timed=false){
  let stop,timer
  const closed=new Promise((resolve,reject)=>{
    stop=()=>resolve()
    if(timed)timer=setTimeout(()=>reject(Error('共有用の写真を準備できません')),15000)
  })
  signal.addEventListener('abort',stop)
  try{return await Promise.race([job,closed])}
  finally{clearTimeout(timer);signal.removeEventListener('abort',stop)}
}
async function copyForPost(blob,img,signal){
  if(blob.size<=maxSize)return blob
  // 投稿を開いた時に限ってプレビューの画像を再利用。保存用の原画と3D画面には触れない。
  while(jpegJob&&!signal.aborted)await waitForCopy(jpegJob,signal,true)
  if(signal.aborted)return
  if(!img.complete)await waitForCopy(img.decode(),signal)
  const w=img.naturalWidth,h=img.naturalHeight
  if(!w||!h||signal.aborted)return
  let canvas
  for(const [edge,quality] of [[2560,.93],[1920,.85]]){
    // 復号や再試行を待つ間に別の変換が始まった場合も、作業面を広げる前に待つ。
    while(jpegJob&&!signal.aborted)await waitForCopy(jpegJob,signal,true)
    if(signal.aborted)return
    canvas??=document.createElement('canvas')
    const scale=Math.min(1,edge/Math.max(w,h),Math.sqrt(3600000/w/h))
    let encoded
    try{
      canvas.width=Math.max(1,Math.round(w*scale))
      canvas.height=Math.max(1,Math.round(h*scale))
      const c=canvas.getContext('2d')
      c.imageSmoothingQuality='high'
      c.drawImage(img,0,0,canvas.width,canvas.height)
      encoded=encodeJPEG(canvas,quality)
    }finally{
      // toBlob は呼び出し時の画素を使う。再試行でも原画から描き直す。
      canvas.width=canvas.height=1
    }
    const compressed=await waitForCopy(encoded,signal,true)
    if(compressed?.size>0&&compressed.type==='image/jpeg'&&compressed.size<=maxSize)return compressed
  }
}

export function photoPost({dialog,scene,img,blob,save,signal,saveURL,shareSheet,apple}){
  const editor=document.createElement('section')
  const get=s=>dialog.querySelector(s)||editor.querySelector(s)
  const actions=get('.photoActions'),bar=get('.photoBar'),status=get('p')
  const trigger=document.createElement('button'),back=document.createElement('button')
  trigger.type=back.type='button'
  trigger.className='postStart'
  trigger.setAttribute('aria-expanded','false')
  back.className='postBack'
  back.hidden=true
  actions.append(trigger)
  editor.id='postEditor'
  editor.hidden=true
  editor.innerHTML='<div class="postLocation"><span></span><button type="button" class="postLink"></button></div>'+
    '<div class="postWords" role="group"><button type="button"></button><button type="button"></button><button type="button"></button></div>'+
    '<div class="postField"><label for="postCaption"></label><span id="postCount"></span></div>'+
    '<textarea rows="5" id="postCaption" dir="auto" aria-describedby="postCount" spellcheck="false"></textarea>'+
    '<div class="postButtons"><button type="button" class="postNative" hidden></button><button type="button" class="postCopy"></button><a class="postSave" target="_blank" rel="noopener noreferrer"></a><button type="button" class="postX"></button></div>'+
    '<p class="postNote"></p><p class="postStatus" role="status"></p>'
  // パソコンでは画像を貼り付ける方法も用意する。原寸PNGがそのまま収まる時だけ。
  const pic=document.createElement('button')
  pic.type='button'
  pic.className='postClipboard'
  const pictureCopy=blob.type==='image/png'&&blob.size<=maxSize&&
    !apple&&!navigator.maxTouchPoints&&!!globalThis.ClipboardItem&&typeof navigator.clipboard?.write==='function'
  const input=get('#postCaption'),count=get('#postCount'),copy=get('.postCopy'),native=get('.postNative'),link=get('.postLink')
  const fileLink=get('.postSave'),web=get('.postX'),result=get('.postStatus')
  const styles=[...editor.querySelectorAll('.postWords button')]
  let tab=0,drafts,language,busy=false,prepared,photo,attachment,postURL,notice=0
  const alive=()=>dialog.open&&!signal.aborted
  const on=(el,key,fn)=>el.addEventListener(key,fn,{signal})
  function report(ja,en){
    if(!alive())return
    result.textContent=label(ja,en)
    ++notice
  }
  function paint(){
    const n=postWeight(input.value),empty=!input.value.trim()
    count.textContent=label('目安 ','Approx. ')+n+' / 280'
    count.classList.toggle('over',n>280)
    copy.disabled=web.disabled=empty
    native.disabled=busy||empty
    fileLink.hidden=!attachment
    native.hidden=!photo
    styles.forEach((el,i)=>el.setAttribute('aria-pressed',String(tab===i)))
  }
  function describe(){
    const {kind,stamp}=scene
    get('.postLocation span').textContent=stamp?label('ショーの'+stamp+'から再生','Replay from '+stamp):
      kind==='roof'?label('大屋根リングの屋上へ','Grand Ring rooftop'):
      kind==='cam'?label('この定点カメラへ','This camera'):
      kind==='venue'||kind==='spot'?label('案内地点へ移動','Map destination'):
      label('3D会場を開く','Open the 3D tour')
    trigger.textContent=label('Xでシェア','Share on X')
    trigger.setAttribute('aria-label',label('Xでシェアする投稿文を作る','Share on X — prepare a post'))
    back.textContent=label('戻る','Back')
    if(!editor.hidden)get('#photoTitle').textContent=label('Xの投稿を作る','Create an X post')
    link.textContent=label('リンクをコピー','Copy link')
    get('.postWords').setAttribute('aria-label',label('投稿文の候補','Caption style'))
    for(const [i,b] of styles.entries())b.textContent=label(['ひとこと','質問','お誘い'][i],['Snapshot','Question','Invite'][i])
    get('.postField label').textContent=label('投稿文を編集','Edit caption')
    copy.textContent=label('投稿文をコピー','Copy text')
    pic.textContent=label('写真をコピー','Copy photo')
    web.textContent=label('Xを開く ↗','Open X ↗')
    native.textContent=label('写真と投稿文を共有','Share photo and text')
    fileLink.textContent=postURL?label('共有用の写真を保存','Save smaller photo'):label('写真を保存','Save photo')
    get('.postNote').textContent=(photo?label('共有先でXを選び、写真と文を確認してください。','Choose X and check the photo and text. '):'')+
      (pictureCopy&&pic.offsetWidth?label('「Xを開く」は文のみ。写真はコピーして貼り付けるか、保存して添付します。','Open X fills in text only. Copy and paste the photo, or save and attach it.'):
        label('「Xを開く」は文のみ。写真は保存して添付してください。','Open X fills in text only. Save the photo and attach it there.'))
    const en=document.documentElement.lang==='en'
    if(language!==en){
      const prev=language==null?null:postDrafts(scene,language)
      drafts=postDrafts(scene,en).map((v,i)=>prev&&drafts[i]!==prev[i]?drafts[i]:v)
      language=en
      input.value=drafts[tab]
    }
    paint()
  }
  async function prepare(){
    const ticket=notice
    const large=blob.size>maxSize
    if(large)report('共有用の写真を準備しています…','Preparing a smaller copy…')
    const b=await copyForPost(blob,img,signal).catch(()=>null)
    if(!alive())return
    if(!b){
      prepared=null
      report('共有用の写真を作れませんでした。「戻る」から原画を保存できます。','Could not prepare a smaller copy. Go back to save the original.')
      return
    }
    attachment=b
    if(b!==blob)postURL=URL.createObjectURL(b)
    fileLink.href=postURL||save.href
    fileLink.download=postURL?save.download.replace(/\.png$/,'.jpg'):save.download
    try{
      if(navigator.share&&navigator.canShare){
        const file=new File([b],fileLink.download,{type:b.type})
        if(navigator.canShare({files:[file],text:drafts[tab]}))photo=file
      }
    }catch{}
    if(large&&notice===ticket+1)report('共有用に5MB以内のJPEGを用意しました。原画は「戻る」から保存できます。','A JPEG under 5 MB is ready. Go back to save the original.')
    describe()
  }
  function toggle(active){
    dialog.classList.toggle('composing',active)
    trigger.setAttribute('aria-expanded',String(active))
    actions.hidden=status.hidden=active
    editor.hidden=back.hidden=!active
    dialog.scrollTop=0
    if(active){
      dialog.append(editor)
      bar.prepend(back)
      if(pictureCopy)bar.lastElementChild.before(pic)
      if(!prepared)prepared=prepare()
      describe()
      styles[tab].focus({preventScroll:true})
    }else{
      editor.remove()
      back.remove()
      pic.remove()
      get('#photoTitle').textContent=label('撮った写真','Your photo')
      trigger.focus({preventScroll:true})
    }
  }
  on(trigger,'click',()=>toggle(true))
  on(back,'click',()=>toggle(false))
  on(fileLink,'click',e=>{
    if(e.isTrusted&&attachment)saveURL(fileLink.href)
    else e.preventDefault()
  })
  on(input,'input',()=>{
    drafts[tab]=input.value
    report('','')
    paint()
  })
  styles.forEach((el,i)=>on(el,'click',()=>{
    if(tab===i)return
    tab=i
    input.value=drafts[tab]
    input.scrollTop=0
    report('','')
    paint()
  }))
  async function copyText(e,onlyLink){
    if(!e.isTrusted||!alive())return
    const text=onlyLink?scene.link:input.value
    const version=notice
    try{
      await navigator.clipboard.writeText(text)
      if(notice===version)report(onlyLink?'リンクをコピーしました。':'投稿文をコピーしました。',onlyLink?'Link copied.':'Caption copied.')
    }catch{
      if(!alive()||editor.hidden||notice!==version)return
      const i=onlyLink?input.value.indexOf(text):0
      if(i<0){
        report('リンクをコピーできませんでした。 '+text,'Could not copy the link. '+text)
        return
      }
      input.focus()
      input.setSelectionRange(i,i+text.length)
      report('選択した部分をコピーしてください。','Copy the selected text.')
    }
  }
  on(copy,'click',e=>copyText(e,false))
  on(link,'click',e=>copyText(e,true))
  on(pic,'click',async e=>{
    if(!e.isTrusted||!alive()||!pictureCopy||pic.disabled)return
    pic.disabled=true
    const ticket=notice
    try{
      await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
      if(notice===ticket)report('写真をコピーしました。Xの投稿画面で貼り付けてください。','Photo copied. Paste it in the X composer.')
    }catch{
      if(notice===ticket)report('写真のコピーができません。保存してから添付してください。','Could not copy the photo. Save it first, then attach it.')
    }finally{pic.disabled=false}
  })
  on(native,'click',async e=>{
    if(!e.isTrusted||busy||!photo||!alive()||!input.value.trim())return
    busy=true
    paint()
    const payload={files:[photo],text:input.value}
    const state=await shareSheet(payload)
    if(!alive())return
    busy=false
    paint()
    if(state==='failed')report('共有できませんでした。写真を保存し、投稿文をコピーしてお使いください。','Sharing failed. Save your photo and copy the caption.')
  })
  // 編集中には外部サイトに接続しない。確定と画像添付は本人がXの画面で行う。
  on(web,'click',e=>{
    if(!e.isTrusted||!alive()||!input.value.trim())return
    const target=new URL('https://x.com/intent/tweet')
    target.searchParams.set('text',input.value)
    if(target.href.length>4000){
      report('投稿文が長いため、コピーしてXに貼り付けてください。','The caption is long. Copy it and paste it into X.')
      return
    }
    window.open(target.href,'_blank','noopener,noreferrer')
  })
  signal.addEventListener('abort',()=>{
    if(postURL)saveURL(postURL,true)
    fileLink.removeAttribute('href')
    photo=attachment=null
  },{once:true})
  describe()
  return {describe,back:()=>{if(editor.hidden)return false;toggle(false);return true}}
}
