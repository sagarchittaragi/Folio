const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),v=>v.toString(16).padStart(2,'0')).join('')
let checks=[];let classroom=location.hash.startsWith('#work=')?location.hash.slice(6):'',attempt=randomKey(),teacher='',items=[],reportData=null,currentId='',results=null,original=null,extraBusy=false
try{teacher=sessionStorage.getItem('teacher')||''}catch{}
addEventListener('hashchange',()=>location.reload())
async function api(op,data={}){
 let r=await fetch('/api/classroom',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...data}),signal:AbortSignal.timeout(24000)})
 let x=await r.json();if(!r.ok)throw Error(x.error||'Please retry.');return x
}
async function startClass(){
 shared=true;tab='student';main.textContent='Opening assignment…'
 try{sheet=(await api('open',{id:classroom})).sheet;render()}catch(e){main.textContent=e.message}
}
function studentPage(){
 let tracked=classroom&&!original
 return `<div class=student>${tracked?'<div class=report>Tracked assignment · Submit once per attempt. Your answers go to the teacher. Leave out personal information. Your name stays on this page.</div>'+codeField() + '':''}${paper(sheet,'student')}<div class="row footer"><strong id=progress></strong>${btn('print','Print answers','print','outline end')}${!original&&(!shared||tracked)&&!results?btn('grade',tracked?'Submit answers':'Check answers','compare','primary'):''}${original?btn('return','Back to results','','primary'):''}</div>${results&&!original?scoreCard():original?'<p>Practice only. Use the clues above to try again. This copy is not submitted.</p>':''}</div>`
}
function summary(status){
 const n=v=>status.filter(x=>x===v).length,correct=n('correct'),marked=correct+n('retry')
 return '<div class="metrics">'+[['Auto-marked',marked?correct+' / '+marked:'—'],['Practise again',n('retry')],['Teacher review',n('review')]].map(([x,y])=>'<div>'+x+'<strong>'+y+'</strong></div>').join('')+'</div>'
}
function scoreCard(){
 return '<aside id=score class=card><h2>'+(results.ref?'Submitted · '+esc(results.ref):'Practice results')+'</h2>'+summary(results.status)+'<p>Multiple choice and short factual answers are checked against the key. Equivalent wording may need review.</p><div class="row run">'+(results.follow?btn('retry','Practise missed questions','refresh','primary'):'')+(!shared?btn('again','Start over','','outline'):'')+'</div></aside>'
}
function decorateStudent(){
 progress()
 if(results&&!original){
 document.querySelectorAll('.student section').forEach((el,i)=>{
 el.querySelectorAll('input,textarea').forEach(x=>x.disabled=true)
 el.insertAdjacentHTML('beforeend','<div class="'+(results.status[i]==='correct'?'answer':'hint')+'">'+({correct:'Correct',retry:'Try again',review:'For teacher review'})[results.status[i]]+'</div>')
 })
 }
}
async function mark(){
 const list=sheet.qs.map((_,i)=>String(answers[i]??'').trim())
 if(list.some(x=>!x)){toast('Answer every question before finishing.');return}
 if(classroom){
 const learner=($('#learner')?.value||'').trim().toUpperCase()
 if(learner&&!/^[A-F0-9]{8}$/.test(learner))return toast('Use eight characters from 0–9 and A–F, or leave the code blank.')
 toast('Submitting answers…');results=await api('submit',{id:classroom,answers:list,attempt,learner});results.learner=learner;$('[role=status]').hidden=true}
 else{
 const status=assess(sheet,list)
 results={status,follow:status.includes('retry')?practice(sheet,status):null}
 }
 render();$('#score').scrollIntoView()
}
function setLogin(v){groupData=[];teacher=v;try{sessionStorage.setItem('teacher',teacher)}catch{}}
function classes(){
 return '<aside class="card lab"><div class=kicker>Teacher access</div><h2>'+esc(sheet.title)+'</h2><p>'+(teacher?'Publish a fixed copy of this worksheet. Share only the assignment link. Use your private teacher key to reopen reports from another device.':'Create a private teacher key to publish and track anonymous assignments. Keep your key safe. Anyone with it can access your reports.')+'</p><div class="row run">'+(teacher?btn('publish','Create assignment','share','primary')+btn('history','Refresh reports','refresh','outline')+btn('mykey','My teacher key','key')+btn('logout','Sign out'):btn('newkey','Create teacher key','key','primary')+btn('login','Use existing key','student','outline')+(settings.google?btn('google','Sign in with Google','','outline'):''))+'</div></aside>'+
 (teacher?'<div class=lablist>'+items.map((s,i)=>'<aside class=card><div class=kicker>'+new Date(s.time).toLocaleString()+'</div><h2>'+esc(s.title)+'</h2><div class="row run">'+btn('report'+i,'View results','compare','primary')+btn('link'+i,'Student link','share','outline')+'</div></aside>').join('')+'</div>':'')+(reportData?report():'')
}
function report(){
 const {rows,sheet:s,more}=reportData
 let all=rows.flatMap(x=>x.status)
 return `<aside class="card lab" id=report><div class=kicker>Assignment results</div><h2>${esc(s.title)} · ${rows.length} submission${rows.length===1?'':'s'}</h2>${summary(all)}<div class="row run">${btn('refreshReport','Refresh','refresh','outline')}${btn('reopen','Open worksheet','build','outline')+(all.includes('retry')?btn('weak','AI lab for missed questions','stars','primary'):'')}</div>${more?'Showing the first 80 submissions.':''}
 ${rows.length?s.qs.map((x,i)=>{
 let missed=rows.filter(r=>r.status[i]==='retry').length,n=rows.filter(r=>r.status[i]!=='review').length
 return '<p>'+ (i+1)+'. '+esc(x.q)+'</p><progress max="'+(n||1)+'" value="'+(n-missed)+'"></progress> '+(n?(n-missed)+' / '+n+' correct':'Manual review')
 }).join(''):'<p>No submissions yet. Send the student link, then refresh.</p>'}
 ${rows.map((r,j)=>'<details><summary>Submission '+esc(r.ref)+(r.learner?' · Learner '+esc(r.learner):'')+' · '+new Date(r.time).toLocaleString()+'</summary>'+r.answers.map((v,i)=>'<p>'+ (i+1)+'. '+esc(s.qs[i].q)+'<br>Response · '+esc(s.qs[i].o.length?s.qs[i].o[Number(v)]:v)+'<br>Key · '+esc(s.qs[i].a)+' <b>('+r.status[i]+')</b></p>'+gradingControls(j,i,r)).join('')+'</details>').join('')}</aside>`
}
function showKey(){
 modal('<h2>Private teacher key</h2><p>Save this key before signing out. It cannot be recovered. Never share it with students.</p><input readonly id=url><div class=row>'+btn('copy','Copy key','key','primary')+btn('close','Close')+'</div>');$('#url').value=teacher
}
function showLink(id){
 modal('<h2>Student assignment</h2><p>Anyone with this link can submit answers. Track them in Class reports. Use anonymous practice data only.</p><input readonly id=url><div class=row>'+btn('copy','Copy link','share','primary')+btn('close','Close')+'</div>');$('#url').value=location.origin+location.pathname+'#work='+id
}
async function historyList(){items=(await api('history',{secret:teacher})).items;render()}
async function teamAction(id,i){
 if(id==='newkey'){setLogin(randomKey());render();showKey()}
 if(id==='mykey')showKey()
 if(id==='login')modal('<h2>Teacher sign in</h2><label>Private key<input type=password id=secret></label><div class=row>'+btn('signin','Open reports','key','primary')+btn('close','Cancel')+'</div><p id=keyError></p>')
 if(id==='signin'){
 let v=$('#secret').value.trim()
 if(!/^[a-f0-9]{40}$/.test(v))return $('#keyError').textContent='Enter the full 40-character key.'
 let temp=await api('history',{secret:v})
 if(!temp.items.length)return $('#keyError').textContent='No assignments found for that key.'
 setLogin(v);items=temp.items;dlg.close();render()
 }
 if(id==='logout'){setLogin('');items=[];reportData=null;currentId='';dlg.innerHTML='';render()}
 if(id==='history')await historyList()
 if(id==='publish'){
 const s={...sheet,c:{...sheet.c,topic:sheet.title}}
 const x=await api('create',{secret:teacher,s})
 items.unshift({id:x.id,title:s.title,time:Date.now()});render();showLink(x.id)
 }
 if(id.startsWith('link'))showLink(items[i].id)
 if(id.startsWith('report')||id==='refreshReport'){
 let code=id==='refreshReport'?currentId:items[i].id
 reportData=await api('report',{id:code,secret:teacher});currentId=code;render();$('#report').scrollIntoView()
 }
 if(id==='weak'){
 const {sheet:s,rows}=reportData
 let retry=s.qs.map((q,i)=>rows.some(x=>x.status[i]==='retry')?'retry':'correct')
 let next=practice(s,retry);tab='lab';draft={...next.c,count:[4,6,8,10].find(n=>n>=next.qs.length)};commit(next);scrollTo(0,0)
 }
 if(id==='reopen'){tab='build';draft={...reportData.sheet.c};commit(reportData.sheet);scrollTo(0,0)}
}
function review(){
 const seen=new Set()
 let entries=sheet.qs.map((x,i)=>{
 let flags=[],clean=x.q.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 if(seen.has(clean))flags.push('Duplicate question')
 else if(sheet.qs.slice(0,i).some(y=>similar(y.q,x.q)))flags.push('Very similar to an earlier question')
 if(x.evidence&&sheet.reading&&!sheet.reading.includes(x.evidence))flags.push('Source sentence is missing')
 if(x.evidence&&x.q.includes('________')&&!x.q.replace('________',x.a).toLowerCase().includes(x.evidence.toLowerCase()))flags.push('Check the completed sentence')
 if(x.evidence&&!x.q.includes('________')&&unrelated(x.q,x.evidence))flags.push('Weak overlap with the source')
 seen.add(clean)
 if(x.o.length&&(!x.o.includes(x.a)||new Set(x.o.map(v=>v.toLowerCase())).size!==x.o.length))flags.push('Check options and key')
 if(x.a.length>3&&x.h.toLowerCase().includes(x.a.toLowerCase()))flags.push('Hint may reveal answer')
 if(x.q.length<12||/\b(it|this)\b\??$/i.test(x.q))flags.push('Check for unclear wording')
 if(x.evidence&&!x.evidence.toLowerCase().includes(x.a.toLowerCase().split(' — ')[0]))flags.push('Answer not found in source')
 let math=x.q.match(/^(\d+) ([×÷+−]) (\d+) =/)
 if(math){let a=+math[1],b=+math[3],r={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[math[2]];if(Number(x.a)!==r)flags.push('Arithmetic mismatch')}
 return {x,i,flags}
 })
 return '<aside class="card lab"><div class=kicker>Worksheet checks</div><h2>'+esc(sheet.title)+'</h2>'+ '<p>'+entries.filter(e=>e.flags.length).length+' flagged · '+entries.filter(e=>e.x.evidence).length+' with source notes · '+entries.length+' total</p><p>Checks cover duplicates, ambiguous wording, hint leaks, key consistency and basic arithmetic. Source matches do not prove factual accuracy.</p><div class="row run">'+btn('levels','Create three levels','compare','primary')+btn('verify','AI source check','stars','outline')+btn('demo','Evaluator demo','stars','outline')+'</div><p id=verifyStatus>AI compares English questions with their source notes. First use downloads about 100 MB. Review any disagreements.</p></aside><div class=lablist>'+entries.map(({x,i,flags})=>'<aside class=card><h2>'+ (i+1)+'. '+esc(x.q)+'</h2><p>Key · '+esc(x.a)+'</p><p>'+esc(x.evidence?(sheet.reading?'Lesson sentence · ':'Practice note · ')+x.evidence:'Check against your lesson.')+'</p><div class="'+(flags.length?'hint':'answer')+'">'+(flags.join(' · ')||'No automatic flags')+'</div>'+(checks[i]?'<p>'+esc(checks[i])+'</p>':'')+btn('edit'+i,'Edit question','build')+'</aside>').join('')+'</div>'
}
let versions=[]
function levels(){
 versions=['Easy','Medium','Hard'].map((level,k)=>{
 const c={...sheet.c,level,hints:k===0}
 const s=sheet.mode==='Practice bank'?local(c):structuredClone(sheet)
 if(sheet.mode!=='Practice bank')s.qs.forEach(x=>{
 if(k===2){x.q+=' Explain your reasoning.';x.o=[];x.a+=' · Review reasoning.'}
 if(k===0&&x.a.length<25)x.h+=' Starts with '+x.a[0]+'.'
 })
 return {...s,c}
 })
 return '<div class=trio>'+versions.map((s,i)=>'<div>'+btn('uselevel'+i,'Use '+s.c.level,'build','primary wide')+paper(s,'compare')+'</div>').join('')+'</div>'
}
function demo(){
 return '<div class=grid>'+[['1 · Build','Open a ready-to-use Grade 5 science worksheet.','sample','Load water cycle'],['2 · Change one setting','Keep every question fixed and compare the hint setting.','demohint','Compare hints'],['3 · Inspect','Review the key and supporting facts question by question.','review','Check quality'],['4 · Differentiate','Create three versions from the same lesson.','levels','Show levels'],['5 · Generate','Review on-device AI alternatives before applying.','lab','Open AI lab'],['6 · Try it','Answer questions, check results and retry mistakes.','student','Try worksheet']].map(([h,p,d,b])=>'<aside class="card lab"><h2>'+h+'</h2><p>'+p+'</p><div class="row run">'+btn(d,b,'stars','outline')+'</div></aside>').join('')+'</div>'
}
async function extraAction(id,i){
 if(id==='makecode'){$('#learner').value=randomKey().slice(0,8).toUpperCase();return}
 if(id==='grade')return mark()
 if(id==='verify')return verifySource()
 if(id==='retry'){original={sheet,answers};sheet=results.follow;answers={};render();scrollTo(0,0);return}
 if(id==='return'){({sheet,answers}=original);original=null;render();$('#score').scrollIntoView();return}
 if(shared)return
 if(original){({sheet,answers}=original);original=null}
 if(await studioAction(id,i))return
 if(id==='again'){results=null;answers={};render();scrollTo(0,0)}
 if(['classes','review','levels','demo'].includes(id)){
 tab=id;render();scrollTo(0,0);if(tab==='classes'&&teacher){
 const owner=teacher
 const note=document.createElement('p');note.textContent='Refreshing reports…';main.querySelector('.card').append(note)
 api('history',{secret:owner}).then(x=>{
 if(teacher!==owner||!note.isConnected)return
 if(extraBusy){note.remove();return}
 items=x.items
 if(tab==='classes')render()
 }).catch(()=>{if(note.isConnected)note.textContent='Could not refresh. Use Refresh reports to retry.'})
 }
 }
 if(id.startsWith('uselevel')){tab='build';draft={...versions[i].c};commit(versions[i]);scrollTo(0,0)}
 if(id==='sample'){tab='build';draft={...base};commit({...local(base),c:{...base}});scrollTo(0,0)}
 if(id==='demohint'){tab='compare';hints();scrollTo(0,0)}
 if(tab==='classes'){
 const pending=['publish','refreshReport','history','signin'].includes(id)||id.startsWith('report')
 if(pending)toast('Connecting to classroom…')
 await teamAction(id,i)
 if(pending)$('[role=status]').hidden=true
 }
 if(id==='import')modal('<h2>Import a lesson</h2><p>Select a PDF, image or text file. Processing happens in this browser. Scanned pages use text recognition. Check the extracted text before generating.</p><label>Text language<select id=ocr><option value=eng>English</option><option value=hin>Hindi</option><option value=kan>Kannada</option></select></label><input type=file id=file accept=".pdf,.txt,image/png,image/jpeg,image/webp"><p id=importstatus>Up to 12 MB · first 5 pages · first 3,000 characters</p><div class=row>'+btn('extract','Read lesson','lib','primary')+btn('close','Close')+'</div>')
 if(id==='extract')await importFile()
}
async function importFile(){
 let f=$('#file').files[0],status=$('#importstatus'),say=t=>status.textContent=t,worker
 if(!f||f.size>12582912)return say('Choose a file up to 12 MB.')
 async function ocr(image){
 say('Recognising text…')
 if(!window.Tesseract)await new Promise((ok,bad)=>{const js=document.createElement('script');js.onload=ok;js.onerror=bad;js.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';document.head.append(js)})
 worker??=await Tesseract.createWorker($('#ocr').value)
 return (await worker.recognize(image)).data.text
 }
 try{
 say('Reading lesson…')
 let t=''
 if(f.name.toLowerCase().endsWith('.pdf')){
 const root='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf'
 const pdf=await import(root+'.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc=root+'.worker.min.mjs'
 let doc=await pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise
 for(let i=1;i<=Math.min(5,doc.numPages)&&t.length<3000;i++){
 let page=await doc.getPage(i),line=(await page.getTextContent()).items.map(x=>x.str).join(' ')
 if(line.trim().length<25){
 let canvas=document.createElement('canvas'),v=page.getViewport({scale:1}),viewport=page.getViewport({scale:1700/Math.max(v.width,v.height)})
 canvas.width=viewport.width;canvas.height=viewport.height
 await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;line=await ocr(canvas)
 }
 t+=line+'\n'
 }
 }else t=f.type.startsWith('image/')?await ocr(f):await f.text()
 if(!t.trim())return say('No text found. Try a clearer image or paste your text.')
 draft.topic=t.trim().slice(0,3000);dlg.close();render();toast('Imported '+draft.topic.length+' characters. Review before generating.')
 }catch{say('Could not read this file. Try a plain text file or paste the lesson.')}finally{if(worker)await worker.terminate()}
}
function indic(c){
 const kn=/[\u0C80-\u0CFF]/.test(c.topic),title=kn?'ಪಾಠದ ಅಭ್ಯಾಸ':'पाठ अभ्यास'
 let lines=c.topic.split(/[.!?।\n]+/u).map(x=>x.trim()).filter(x=>x.length>6),words=x=>x.match(/[\p{L}\p{M}]+/gu)||[],pool=[...new Set(words(c.topic).filter(x=>x.length>3))]
 if(!lines.length||pool.length<3)return
 let qs=[],used=new Set()
 for(let k=0;k<5;k++)for(let line of lines){
 let a=words(line).filter(w=>pool.includes(w)&&!used.has(w)).sort((a,b)=>b.length-a.length)[0]
 if(!a||qs.length>=c.count)continue
 used.add(a)
 let o=pool.filter(x=>x!==a).slice(0,3)
 if(c.type==='Short answer'||c.type==='Mixed'&&qs.length%2||o.length<3)o=[]
 else o.splice((qs.length+c.variant)%4,0,a)
 qs.push({a,q:(kn?'ಖಾಲಿ ಜಾಗ ತುಂಬಿರಿ · ':'रिक्त स्थान भरें · ')+line.replaceAll(a,'________'),h:(kn?'ವಾಕ್ಯ ಸಂಖ್ಯೆ ':'वाक्य संख्या ')+(lines.indexOf(line)+1),evidence:line,o})
 }
 return qs.length?{title,subject:kn?'ಕನ್ನಡ':'हिन्दी',reading:c.topic,mode:'Lesson practice',qs}:null
}
async function verifySource(){
 const out=$('#verifyStatus')
 if(!sheet.qs.some(x=>x.evidence)||/[\u0900-\u097F\u0C80-\u0CFF]/.test(sheet.title)){
 out.textContent='This check needs English source notes. Use a science set or paste an English passage.';return
 }
 try{
 checks=[];out.textContent='Loading the local model…'
 const generator=await loadEngine(m=>out.textContent=m)
 for(const [i,x] of sheet.qs.entries()){
 if(!x.evidence)continue
 out.textContent='Checking question '+(i+1)+' of '+sheet.qs.length+'…'
 const answer=(await generator('Read the passage and answer the question with a short phrase. Passage: '+x.evidence+' Question: '+x.q,{max_new_tokens:24}))[0].generated_text.trim()
 const norm=t=>t.trim().toLowerCase().replace(/[^a-z0-9]/g,'')
 checks[i]=(norm(answer)===norm(x.a.split(' — ')[0])?'AI agrees with key':'Check manually · AI response differs')+' · '+(answer||'No answer returned')
 }
 render();$('#verifyStatus').textContent='Source check complete. Agreement with the model does not guarantee correctness.'
 }catch{out.textContent='AI check unavailable. Compare the source notes and key below.'}
}
