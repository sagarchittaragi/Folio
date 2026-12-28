const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),paths={
lab:'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 1v7M15 5h8',build:'M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M10 14l-1 2 3-1L22 5l-3-3L9 12v4',
lib:'M4 4v16M9 4v16M14 5l5 15M3 8h2M8 16h2',
compare:'M3 4h7v16H3zM14 4h7v16h-7z',
student:'M2 8l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 8v8',
save:'M6 21V4q0-1 1-1h10q1 0 1 1v17l-6-4z',
print:'M6 9V3h12v6M6 18H2V9h20v9h-4M6 14h12v7H6zM18 12h1',
share:'M9 8l6-3M9 15l6 4M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
stars:'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 1v7M15.5 4.5h7M4 3v4M2 5h4',
settings:'M3 6h5m4 0h9M3 17h10m4 0h4M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
key:'M14 14a6 6 0 1 0-4-4L2 18v4h5v-3h3v-3zM16 8h.1',
eye:'M2 12Q12-4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
bulb:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
refresh:'M20 10a8 8 0 1 0-2 8M20 4v6h-6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.1'}
const icon=k=>paths[k]?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>':''
const btn=(id,label,k,cls='')=>'<button class="'+cls+'" data-do="'+id+'" title="'+esc(label)+'">'+icon(k)+(cls.includes('square')?'':esc(label))+'</button>'
let timer
function toast(msg){let e=$('[role=status]');e.hidden=false;e.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,4800)}
function modal(content){dlg.innerHTML=content;dlg.showModal()}
function read(k,d){try{return JSON.parse(localStorage.getItem('folio:'+k))||d}catch{return d}}
function write(k,d){try{localStorage.setItem('folio:'+k,JSON.stringify(d));return true}catch{toast('Browser storage unavailable. Print a copy before leaving.');return false}}
let suggestions={},running=false;let base={topic:'The Water Cycle',grade:5,count:6,type:'Mixed',level:'Medium',hints:false,variant:1}
let sheet=read('draft',{...local(base),c:base}),prev=read('prev',null),draft={...sheet.c},library=read('lib',[]),tab='build',key=false,busy=false,answers={},shared=location.hash.startsWith('#student='),error=false
if(shared)try{sheet=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(9)),s=>s.charCodeAt(0))));tab='student';if(!Array.isArray(sheet.qs)||!sheet.qs.length||!sheet.c||!sheet.qs.every(x=>typeof x.q==='string'&&Array.isArray(x.o)))throw Error()}catch{error=true}
const opts=(name,values,label,prefix='')=>'<label>'+label+'<select id="'+name+'">'+values.map(x=>'<option value="'+x+'" '+(x==draft[name]?'selected':'')+'>'+prefix+x+'</option>').join('')+'</select></label>'
function panel(){return `<aside class=card><h2>${icon('settings')}Worksheet settings</h2><div class="row importbar">${btn('import','Import lesson','lib')}${btn('levels','Three levels','compare')}</div>
<div class=topicrow><label for=topic>Topic or lesson</label><button type=button class=mic data-do=voice>Dictate</button></div><textarea id=topic maxlength=3000 placeholder="Enter a topic or paste your lesson…">${esc(draft.topic)}</textarea>
<div class="row examples">Try ${['Water cycle','Fractions','Photosynthesis'].map((x,i)=>btn('try'+i,x)).join('')}</div>
<div class=two>${opts('grade',Array.from({length:12},(_,i)=>i+1),'Grade level','Grade ')}${opts('count',[4,6,8,10],'Questions')}</div>
<label>Difficulty</label><div class="row levels">${['Easy','Medium','Hard'].map(x=>btn(x,x,'',draft.level===x?'on':'')).join('')}</div>
${opts('type',['Mixed','Multiple choice','Short answer'],'Question format')}
<label class="row toggle">${icon('bulb')}Show hints<input type=checkbox id=hints ${draft.hints?'checked':''}></label>
${btn('go',busy?'Creating worksheet…':'Generate worksheet','stars','primary wide')}
<small>Topics may be looked up on Wikipedia. Omit private details.</small></aside>`}
const art=`<svg class=art viewBox="0 0 205 104" fill="none" stroke="#453771" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<g stroke="#e8a134"><circle cx="139" cy="37" r="19" fill="#ffdb77"/><path d="M139 11V4m-18 15-6-6m44 8 5-6m2 22h8m-62-1h-7"/></g><path d="M9 83 62 25l29 32 16-16 42 42" fill="#c2b5ff"/><path d="m43 46 19-21 19 21-12-3-7 8-8-8z" fill="white"/><path d="M2 84q45-36 97-11 55-34 103 9v8H2Z" fill="#99dbb7"/><path d="M3 84h198l-8 11H10" fill="#a9dfff" stroke="none"/><path d="M2 84h200M17 93h31m18-3h20m43 5h29m9-4h20m-96 9h22"/><path d="M13 35q-5-10 7-10 4-16 17-6 8-2 11 7t-4 9zM152 57q-2-11 10-10 7-17 19-5 17-1 14 15z" fill="#fff"/><path d="M22 45l-3 6m15-6-3 6M168 63l-3 6m14-6-3 6" stroke="#629ceb"/></svg>`
function paper(s,mode='view'){
 const student=mode==='student',edit=mode==='view',show=edit&&key
 return `<article class=paper><div class=top>${/water cycle/i.test(s.title)?art:''}<div class=kicker>${esc(s.subject)} &nbsp; • &nbsp; GRADE ${esc(s.c.grade)}</div><h2>${esc(s.title)}</h2><div class=meta>${s.qs.length} ${s.qs.length===1?'question':'questions'} &nbsp; · &nbsp; ${esc(s.c.level)} ${show?' · Answer key':''}</div></div>
 <div class="row names">Name ${student?'<input aria-label="Your name">':'<i></i>'} Date <i></i></div>
 ${s.reading?'<p class=reading>'+esc(s.reading)+'</p>'+(/^https:\/\/(simple|en)\.wikipedia\.org\/wiki\//.test(s.source)?'<small>Adapted from <a target="_blank" rel="noreferrer" href="'+esc(s.source)+'">Wikipedia contributors</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small>':''):''}
 ${s.qs.map(({q,o,a,h},i)=>`<section><div class=row><b class=num>${i+1}</b><strong>${esc(q)}</strong>${edit?btn('edit'+i,'Edit question','build','square end'):''}</div>
 ${o.length?'<div class=choices>'+o.map((x,j)=>'<label>'+(student?'<input type=radio name=q'+i+' value="'+j+'" '+(answers[i]==j?'checked':'')+'>':'<span>'+('ABCD'[j])+'</span>')+esc(x)+'</label>').join('')+'</div>':student?'<textarea maxlength=1500 name=q'+i+' aria-label="Answer '+(i+1)+'" placeholder="Your answer…">'+esc(answers[i])+'</textarea>':'<div class=lines></div>'}
 ${s.c.hints?'<div class=hint>'+icon('bulb')+esc(h)+'</div>':''}${show?'<div class=answer>Answer · '+esc(a)+'</div>':''}</section>`).join('')}</article>`
}
function preview(){return `<div class=preview><div class="row toolbar"><h2><em></em>Live preview</h2><div class="row end">${btn('save','Save','save')}${btn('print','Print / PDF','print')}${btn('share','Share','share','primary')}</div></div>
<div class="row tabs">${btn('view','Worksheet','eye',!key?'selected':'')}${btn('key','Answer key','key',key?'selected':'')}<small class=end>${esc(sheet.mode)}</small></div>${paper(sheet)}<small>Review questions and answers before sharing.</small></div>`}
function render(){
 document.documentElement.dataset.theme=read('theme','light');document.documentElement.classList.toggle('large',read('large',false));if(error){main.textContent='This worksheet link is incomplete. Ask your teacher for a fresh link.';return}
 $('nav').innerHTML=shared?'':[['build','Builder'],['lib','My worksheets'],['compare','Compare'],['lab','AI lab'],['review','Review'],['classes','Class reports'],['admin','Admin'],['demo','Demo']].map(([k,t])=>btn(k,t,k,tab===k?'selected':'')).join('')
 $('#actions').innerHTML=shared?'Student worksheet':btn('tools','Tools','settings','toolbtn')+btn('help','How to use','help','square')+btn(tab==='student'?'build':'student',tab==='student'?'Back to builder':'Student view','student','outline')
 let [title,sub]={admin:['Class administration','Manage access, track learning gaps and prepare the next lesson.'],tools:['Teaching tools','Select a curriculum activity, translate a worksheet or change display settings.'],classes:['Class reports','Create assignments and track results with a private teacher key.'],review:['Quality review','Check answers and source notes before sharing.'],demo:['Evaluator demo','Walk through the teacher and student experience.'],levels:['One lesson, three levels','Choose the version that suits your students.'],lab:['AI question lab','Generate alternative questions on your device. Choose which ones students see.'],build:['Worksheet studio','Turn a topic or lesson into a ready-to-use worksheet.'],lib:['My worksheets','Saved on this browser. Open a copy to make a new version.'],compare:['Compare versions','See what changed for your students.'],student:['Student view','Complete your worksheet, then print your answers or save as PDF.']}[tab]
 main.innerHTML=`<div class=banner><h1>${title}</h1>${sub}</div>`+(tab==='tools'?toolsPage():tab==='admin'?adminPage():tab==='lab'?lab():tab==='build'?'<div class=layout>'+panel()+preview()+'</div>':tab==='lib'?`<div class=grid>${library.map((s,i)=>`<aside class=card><div class=kicker>Grade ${s.c.grade} · ${s.c.level}</div><h2>${esc(s.title)}</h2><p>${s.qs.length} questions · ${esc(s.date)}</p><div class=row>${btn('load'+i,'Open','build','primary')}${btn('delete'+i,'Remove')}</div></aside>`).join('')||'<aside class=card><h2>No saved worksheets yet</h2><p>Use Save above the preview to keep a copy here.</p>'+btn('build','Open builder','build','primary')+'</aside>'}</div>`:tab==='compare'?comparison():tab==='classes'?classes():tab==='demo'?demo():tab==='review'?review():tab==='levels'?levels():studentPage())
 if(tab==='student')decorateStudent()
 if(tab==='build'){
 const match=curriculumMatch(sheet.title,sheet.c.grade)
 if(match)document.querySelector('.preview .paper').insertAdjacentHTML('afterbegin',courseTag(match))
 }
 for(const b of document.querySelectorAll('nav button,.tabs button,.levels button'))b.setAttribute('aria-pressed',String(b.matches('.selected,.on')))
 if(tab==='build'&&busy)lock()
}
function progress(){$('#progress').textContent=Object.values(answers).filter(x=>String(x).trim()).length+' / '+sheet.qs.length+' completed'}
function comparison(){
 let old=prev||{...sheet,c:{...sheet.c,hints:!sheet.c.hints}},diff=['grade','count','level','type','hints'].filter(k=>old.c[k]!==sheet.c[k]).map(k=>({grade:'Grade',count:'Questions',level:'Difficulty',type:'Format',hints:'Hints'})[k]+' · '+[old,sheet].map(s=>typeof s.c[k]==='boolean'?s.c[k]?'On':'Off':s.c[k]).join(' → '))
 return '<div class="row report">'+(prev?'':'Example · ')+esc(diff.join('  /  ')||((n)=>n?n+' of '+sheet.qs.length+' questions changed':'Content updated')(sheet.qs.filter((x,i)=>x.q!==old.qs[i]?.q).length))+btn('flip','Toggle hints','bulb','end primary')+'</div><div class=two>'+[old,sheet].map((s,i)=>'<div><h2>'+(i?'Current':prev?'Previous':'Example')+'</h2>'+paper(s,'compare')+'</div>').join('')+'</div>'
}
function commit(s){checks=[];suggestions={};results=null;original=null;
 prev=sheet;sheet=s;answers={};key=false;write('draft',s);write('prev',prev);render()
}
function hints(){draft={...draft,hints:!sheet.c.hints};commit({...sheet,c:{...sheet.c,hints:draft.hints}});toast('Hints turned '+(draft.hints?'on':'off')+'. Compare versions to see the difference.')}
function lock(){document.querySelectorAll('button,select,textarea,input').forEach(e=>e.disabled=true)}
function valid(s,c){return typeof s?.title==='string'&&typeof s.subject==='string'&&Array.isArray(s.qs)&&s.qs.length===c.count&&new Set(s.qs.map(x=>x.q)).size===c.count&&s.qs.every(x=>[x.q,x.h,x.a].every(y=>typeof y==='string'&&y.trim())&&Array.isArray(x.o)&&(x.o.length===0&&c.type!=='Multiple choice'||x.o.length===4&&c.type!=='Short answer'&&x.o.every(y=>typeof y==='string')&&new Set(x.o).size===4&&x.o.includes(x.a)))}
async function generate(){
 let c={...draft,topic:draft.topic.trim(),variant:sheet.c.topic.toLowerCase()===draft.topic.trim().toLowerCase()?sheet.c.variant+1:1}
 if(/[\u0900-\u097F\u0C80-\u0CFF]/.test(c.topic)){
 let s=indic(c);if(!s)return toast('Paste several full lesson sentences in Kannada or Hindi.')
 draft={...c};commit({...s,c});toast('Created a reading worksheet from your lesson.');return
 }
 if(!c.topic){$('#topic').focus();toast('Enter a topic or paste a lesson.');return}
 busy=true;render();let s=local(c),msg='New version ready.'
 try{
 if(!read('cloud',false)||!settings.cloud)throw Error()
 let r=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(c),signal:AbortSignal.timeout(22500)})
 if(!r.ok)throw Error()
 let result=await r.json()
 if(!valid(result,c))throw Error()
 s={title:result.title,subject:result.subject,qs:result.qs,mode:'AI generated'}
 }catch{
 if(s.mode==='Lesson prompts'||c.topic.length>100){try{s=grounded(c)}catch{}}
 if(s.mode==='Open prompts'&&c.topic.length<=100&&c.topic.split(/\s+/).length<=7){
 try{
 let r=await fetch('/api/reference?topic='+encodeURIComponent(c.topic),{signal:AbortSignal.timeout(10000)})
 if(r.ok)s=grounded(c,await r.json())
 }catch{}
 }
 msg='Created with '+s.mode.toLowerCase()+'. '+(s.mode==='Open prompts'?'Paste a passage for fact-based questions.':s.qs.length<c.count?'Short lesson. Add more text for more questions.':'Open AI lab to generate alternatives.')
 }
 busy=false;draft={...c};commit({...s,c});toast(msg)
 if(innerWidth<820)$('.preview').scrollIntoView()
}
function share(){
 let {title,subject,qs,c,reading}=sheet
 let data={title,subject,reading,source:sheet.source,c:{grade:c.grade,level:c.level,hints:c.hints},qs:qs.map(({q,o,h})=>({q,o,...c.hints?{h}:{}}))}
 let url=location.origin+location.pathname+'#student='+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))))
 modal('<h2>Share student copy</h2><div class="row run">'+btn('tracked','Open tracked assignments','student','primary')+'</div><p>For automatic marking and results, use Class reports → Create assignment. This link is for untracked practice.</p><p>Anyone with this link can see these questions, the reading passage if shown, and enabled hints. Answers stay on the student’s device. No answer key is included.</p><input id=url readonly><div class=row>'+btn('copy','Copy link','share','primary')+btn('close','Close')+'</div>');$('#url').value=url
}
function edit(i){
 let x=sheet.qs[i]
 modal('<h2>Edit question '+(i+1)+'</h2><label>Question<textarea id=q>'+esc(x.q)+'</textarea></label>'+btn('ai'+i,'AI rewrite','stars','outline')+'<small id=note>Runs on your device. First use downloads a model (about 100 MB). Check suggestions before applying.</small><label>Answer'+(x.o.length?'<select id=a>'+x.o.map(y=>'<option '+(y===x.a?'selected':'')+'>'+esc(y)+'</option>').join('')+'</select>':'<textarea id=a>'+esc(x.a)+'</textarea>')+'</label><label>Hint<input id=h value="'+esc(x.h)+'"></label><div class=row>'+btn('apply'+i,'Apply changes','build','primary')+btn('close','Cancel')+'</div><p id=err></p>')
}
document.oninput=e=>{
 let x=e.target
 if(tab==='student'&&x.name){answers[x.name.slice(1)]=x.value;progress()}
 if(tab==='build'&&['topic','grade','type','count'].includes(x.id))draft[x.id]=['grade','count'].includes(x.id)?Number(x.value):x.value
}
document.onchange=e=>{if(e.target.id==='hints')hints()}
document.onclick=async e=>{
 let id=e.target.closest('button')?.dataset.do
 if(!id||busy||running)return
 if(extraBusy){toast('Please wait for the current task to finish.');return}
 let i=Number(id.match(/\d+$/)?.[0])
 if(id==='print')return window.print()
 if(id==='tracked'){dlg.close();id='classes'}
 if(id==='close'){dlg.close();return}
 if(!['build','lib','student','compare','lab','help','run','adopt','go','flip','Easy','Medium','Hard','save','share','copy','view','key'].includes(id)&&! /^(try|load|delete|edit|ai|apply)\d+$/.test(id)){
 extraBusy=true;let b=e.target.closest('button');b.disabled=true
 try{await extraAction(id,i)}catch(err){if(dlg.open){let p=document.createElement('p');p.textContent=err.message;dlg.append(p)}else toast(err.message)}finally{b.disabled=false;extraBusy=false}
 return
 }
 if(shared)return
 if(original){({sheet,answers}=original);original=null}
 if(['build','lib','student','compare','lab'].includes(id)){tab=id;render();scrollTo(0,0)}
 if(id==='help')modal('<h2>Make your first worksheet</h2><p>1. Enter a topic or paste a lesson. Choose a grade and select Generate worksheet.</p><p>2. Review the answer key. Use the pencil beside any question to edit it.</p><p>3. Switch on Show hints, then open Compare. The same questions now have clues.</p><p>4. Share a student link or print the selected view. Save keeps a copy in this browser.</p><p>AI may make mistakes. If unavailable, built-in practice sets cover water cycle, photosynthesis, solar system, fractions, arithmetic and algebra. Other topics use Wikipedia reading exercises or open prompts. Open AI lab to generate on-device suggestions. Review the answers before accepting any change.</p>'+btn('close','Got it','','primary'))
 if(id==='close')dlg.close()
 if(id==='run')runLab()
 if(id==='adopt'){
 const changes=[...document.querySelectorAll('.pick:checked')]
 if(!changes.length)return toast('Select a suggestion first.')
 let copy=structuredClone(sheet)
 for(let box of changes)copy.qs[Number(box.value)].q=suggestions[Number(box.value)]
 copy.mode='AI assisted';tab='compare';commit(copy);scrollTo(0,0)
 }
 if(id==='go')generate()
 if(id==='flip')hints()
 if(id.startsWith('try')){$('#topic').value=draft.topic=['The Water Cycle','Fractions','Photosynthesis'][i]}
 if(['Easy','Medium','Hard'].includes(id)){draft.level=id;render()}
 if(['view','key'].includes(id)){key=id==='key';render()}
 if(id==='save'){library.unshift({...sheet,date:new Date().toLocaleDateString()});if(write('lib',library))toast('Saved to My worksheets.')}
 if(id.startsWith('load')){tab='build';draft={...library[i].c};commit(library[i]);scrollTo(0,0)}
 if(id.startsWith('delete')&&confirm('Remove this saved copy?')){library.splice(i,1);write('lib',library);render()}
 if(id==='share')share()
 if(id==='copy'){try{await navigator.clipboard.writeText($('#url').value);toast('Copied to clipboard.');dlg.close()}catch{$('#url').select();e.target.textContent='Select and copy above'}}
 if(id.startsWith('edit'))edit(i)
 if(id.startsWith('ai')){
 const note=$('#note'),b=e.target.closest('button')
 b.disabled=true;note.textContent='Preparing on-device AI…'
 try{
 const out=await Promise.race([rewrite({...sheet.qs[i],q:$('#q').value,a:$('#a').value},sheet.title,m=>note.textContent=m),new Promise((_,reject)=>setTimeout(reject,100000))])
 if(!out){note.textContent='No distinct rewrite passed the topic check. Kept your original question.';b.disabled=false;return}
 note.textContent='AI suggestion · '+out+' '
 const use=document.createElement('button');use.textContent='Use suggestion';use.onclick=()=>{$('#q').value=out;note.textContent='Review your question and answer before applying.'};note.append(use)
 }catch(err){note.textContent='AI unavailable. '+'Check your connection and retry, or edit manually.'}
 b.disabled=false
 }
 if(id.startsWith('apply')){
 let x=structuredClone(sheet);Object.assign(x.qs[i],Object.fromEntries(['q','a','h'].map(k=>[k,$('#'+k).value.trim()])))
 if(!['q','a','h'].every(k=>x.qs[i][k]))return $('#err').textContent='Fill in all three fields.'
 x.mode='Teacher edited';dlg.close();commit(x)
 }
}
if(classroom)startClass();else render()
 if(!shared)api('settings').then(x=>{settings=x;if(tab==='tools')render()}).catch(()=>{})
function lab(){
 const count=Object.keys(suggestions).length
 return `<aside class="card lab"><div class=kicker>FLAN-T5 Small · On-device AI</div><h2>${esc(sheet.title)}</h2><p>Folio uses the current worksheet to draft new questions. It filters out direct answer leaks, identical rewrites and weak topic matches. Check that each suggestion still fits the answer.</p>
 <div class="row run">${btn('run','Generate AI drafts','stars','primary')}${count?btn('adopt','Apply selected & compare','compare','outline'):''}</div>
 <p id=labstatus aria-live=polite>${count?count+' drafts passed the checks. Select the ones you want to use.':'First use downloads about 100 MB from Hugging Face. Your worksheet stays on this device during rewriting.'}</p></aside>
 <div class=lablist>${sheet.qs.map((x,i)=>`<aside class="card"><div class=kicker>Question ${i+1}</div><h2>${esc(x.q)}</h2><p>Answer · ${esc(x.a)}</p>${x.evidence?'<p>Source · '+esc(x.evidence)+'</p>':''}<div id="suggest${i}">${suggestions[i]?pick(i):''}</div></aside>`).join('')}</div>`
}
function pick(i){return '<label class="row choice"><input class=pick type=checkbox value="'+i+'">Use AI draft · '+esc(suggestions[i])+'</label>'}
async function runLab(){
 running=true;suggestions={};render();document.querySelectorAll('button').forEach(b=>b.disabled=true)
 let msg='',report=m=>$('#labstatus').textContent=m
 try{
 for(let [i,x] of sheet.qs.entries()){
 report('Preparing question '+(i+1)+' of '+sheet.qs.length+'…')
 const out=await Promise.race([rewrite(x,sheet.title,m=>report('Question '+(i+1)+' of '+sheet.qs.length+' · '+m)),new Promise((_,reject)=>setTimeout(reject,110000))])
 if(out&&!Object.values(suggestions).includes(out)&&!sheet.qs.some(y=>y.q===out)){suggestions[i]=out;$('#suggest'+i).textContent='Draft ready for review.'}
 }
 if(!Object.keys(suggestions).length)msg='No new drafts passed the checks. Try a science topic or a longer lesson passage.'
 }catch{msg='The model could not finish. Check your connection and try again. Your worksheet is intact.'}
 running=false;render();if(msg)report(msg)
}
