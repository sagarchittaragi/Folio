let settings={},groupData=[],pathways=[],listening=null
const partsOf=s=>new Set(s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\d]+/gu)||[])
function similar(a,b){
 const x=partsOf(a),y=partsOf(b)
 if(/\d/.test(a+b)&&a.match(/\d+/g)?.join()!==b.match(/\d+/g)?.join())return false
 const n=[...x].filter(w=>y.has(w)).length
 return n>3&&n/new Set([...x,...y]).size>=.8
}
function unrelated(a,b){
 const x=partsOf(a),y=partsOf(b)
 return ![...x].some(w=>w.length>=4&&y.has(w)&&!['what','when','which','this','that','from','term','with','process','called'].includes(w))
}
function codeField(){
 return results?'<p>'+ (results.learner?'Your progress code · '+esc(results.learner):'Anonymous submission')+'</p>':'<aside class="card codefield"><h2>Track my progress</h2><p>Optional. Reuse the same code for this teacher’s assignments. The teacher can group your results by code. Keep a copy and use no personal details.</p><div class="row run"><input aria-label="Progress code" placeholder="8 digits or letters A–F" maxlength=8 id=learner>'+btn('makecode','Create code','key','outline')+'</div></aside>'
}
function gradingControls(j,i,r){
 const id=j*10+i
 return '<div class="row run">'+(!reportData.sheet.qs[i].o.length?btn('feedback'+id,'AI feedback','stars','outline'):'')+btn('right'+id,'Mark correct','','outline')+btn('wrong'+id,'Needs practice','','outline')+btn('manual'+id,'Review later')+'</div><div aria-live=polite id=advice'+id+'></div>'
}
async function feedback(j,i){
 const row=reportData.rows[j],x=reportData.sheet.qs[i],node=$('#advice'+(10*j+i))
 node.textContent='Preparing AI feedback. First use downloads about 100 MB…'
 const model=await loadEngine(m=>node.textContent=m)
 node.textContent='Comparing the response with the reference…'
 const text=row.answers[i].slice(0,650),ref=(x.evidence||x.a).slice(0,450)
 const out=await model('Question: '+x.q+' Reference answer: '+ref+' Student response: '+text+' Does the student response agree with the reference answer? Answer yes or no.',{max_new_tokens:8})
 const verdict=out[0].generated_text.trim().toLowerCase()
 const terms=[...partsOf(ref)].filter(w=>w.length>4&&!['which','about','their','would','following','called','process','answer','accept','question'].includes(w))
 const missed=terms.filter(w=>!partsOf(text).has(w)).slice(0,5)
 const match=partsOf(text),overlap=terms.filter(w=>match.has(w)).length
 const keyWords=[...partsOf(x.a.split(' — ')[0])].filter(w=>w.length>2)
 const exact=x.a.trim().toLowerCase()===text.trim().toLowerCase()
 const plausible=exact||(overlap>=Math.min(2,terms.length)&&overlap>0&&(!keyWords.length||keyWords.some(w=>match.has(w)))&&!/\b(not|never|false|no)\b/i.test(text))
 const assessment=exact?'Exact key match':!overlap?'Review needed · No supporting terms found':/^yes/.test(verdict)&&plausible?'Possible agreement':/^no/.test(verdict)?'Possible mismatch':'Review needed · Evidence is inconclusive'
 node.innerHTML='<div class=hint>'+assessment+' · '+(!exact&&missed.length?'Check these reference terms or synonyms: '+esc(missed.join(', ')):'Check reasoning and context.')+'<br>Teacher decision required. This suggestion does not change the grade.</div>'
}
function analyse(data){
 const pupils=new Map()
 for(const d of data){
 const done=new Set()
 for(const row of [...d.rows].sort((a,b)=>b.time-a.time)){
 if(!row.learner||done.has(row.learner))continue
 done.add(row.learner)
 const u=pupils.get(row.learner)||{code:row.learner,tests:[],skills:new Map()}
 u.tests.push({title:d.sheet.title,time:row.time,marks:row.status})
 d.sheet.qs.forEach((x,i)=>{
 const skill=d.sheet.subject==='Math'?d.sheet.title:x.evidence&&x.a.length<30?x.a:d.sheet.title
 const name=skill.toLowerCase().replace(/^practice · /,'').trim()
 const a=u.skills.get(name)||{skill,results:[]}
 a.results.push({x,s:d.sheet,status:row.status[i],time:row.time})
 u.skills.set(name,a)
 })
 pupils.set(row.learner,u)
 }
 }
 return [...pupils.values()].map(u=>{
 const skills=[...u.skills.values()].map(a=>{
 const sorted=a.results.sort((a,b)=>b.time-a.time),scored=sorted.filter(x=>x.status!=='review')
 return {...a,misses:scored.filter(x=>x.status==='retry').length,total:scored.length,last:scored[0],open:scored[0]?.status==='retry'}
 }).sort((a,b)=>Number(b.open)-Number(a.open)||b.misses-a.misses)
 return {...u,skills,tests:u.tests.sort((a,b)=>a.time-b.time)}
 })
}
function adminPage(){
 if(!teacher)return '<aside class="card lab"><h2>Teacher access required</h2><p>Use your private key in Class reports. You can manage only assignments created under that key.</p><div class="row run">'+btn('classes','Open class reports','student','primary')+'</div></aside>'
 pathways=analyse(groupData)
 let count=groupData.reduce((n,d)=>n+d.rows.length,0)
 return `<aside class="card lab"><div class=kicker>Teacher workspace</div><h2>Assignment access</h2><p>Closing an assignment stops new responses and leaves existing reports available. Load up to eight recent assignments to compare progress.</p>
 <div class="row run">${btn('loadprogress','Load progress','refresh','primary')}${btn('classes','Class reports','student','outline')}</div><div id=adminstatus role=note></div>
 <div class=metrics>${[['Reports loaded',groupData.length],['Responses',count],['Learner codes',pathways.length]].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('')}</div>
 ${items.map((s,i)=>'<div class="row manage"><div><b>'+esc(s.title)+'</b><br>'+new Date(s.time).toLocaleString()+'</div>'+btn('manage'+i,'Manage','settings','end outline')+'</div>').join('')||'<p>Publish a worksheet in Class reports to get started.</p>'}</aside>
 <div class=lablist>${groupData.length?'<aside class="card lab"><h2>Learning pathways</h2><p>Only submissions with a progress code are grouped. The latest submission per assignment counts. A missed skill stays a priority until a later correct answer. Pending reviews are excluded.</p>'+(groupData.some(d=>d.more)?'<p>Some reports are limited to 80 submissions.</p>':'')+'</aside>':''}
 ${pathways.map((u,i)=>'<aside class="card lab"><div class=kicker>Learner '+esc(u.code)+'</div><h2>'+u.tests.length+' assignment'+(u.tests.length===1?'':'s')+'</h2>'+u.tests.map(t=>{
 const n=t.marks.filter(x=>x!=='review').length,v=t.marks.filter(x=>x==='correct').length
 return '<p>'+new Date(t.time).toLocaleDateString()+' · '+esc(t.title)+' · '+(n?v+' / '+n:'Pending')+'</p><progress max="'+(n||1)+'" value="'+v+'"></progress>'
 }).join('')+u.skills.map(a=>'<div class="'+(a.open?'hint':'answer')+'">'+esc(a.skill)+' · '+(a.open?'Revisit':!a.total?'Review pending':a.misses?'Improved':'Keep practising')+' · '+a.misses+' missed of '+a.total+' marked</div>').join('')+(u.skills.some(a=>a.open)?'<div class="row run">'+btn('plan'+i,'Build targeted practice','build','primary')+'</div>':'<p>No current gaps in marked questions.</p>')+'</aside>').join('')}</div>`
}
function plan(u){
 const selected=u.skills.filter(a=>a.open).map(a=>a.last),first=selected[0]
 let pool=selected.filter(y=>y.s.reading===first.s.reading&&y.s.subject===first.s.subject&&y.s.c.grade===first.s.c.grade)
 const s=structuredClone(first.s)
 s.qs=pool.slice(0,10).map(y=>y.x)
 const next=practice(s,s.qs.map(()=>'retry'))
 next.title='Targeted practice';next.mode='Personalised';next.c.topic=first.s.title
 tab='build';draft={...next.c,count:[4,6,8,10].find(x=>x>=next.qs.length)};commit(next);scrollTo(0,0)
 toast('Review this practice set before assigning. Each set covers one grade, subject and passage.')
}
const courses=[
 ['NCERT','Water cycle',6,'Explain evaporation and condensation','https://www.ncert.nic.in/textbook/pdf/fmncu108.pdf'],
 ['CBSE','Fractions',6,'Calculate sums with like denominators','https://cbseacademic.nic.in/web_material/term/6Math.pdf'],
 ['CISCE · ICSE pathway','Fractions',5,'Add fractions with a common denominator','https://cisce.org/wp-content/uploads/2022/10/PrimaryCurriculum.pdf#page=138']
]
function curriculumMatch(title,g){return courses.find(c=>title.toLowerCase().replace(/^the /,'')===c[1].toLowerCase()&&g===c[2])}
function courseTag(c){return '<div class=course>'+c[0]+' · Grade '+c[2]+' · '+c[3]+' <a target="_blank" rel="noopener noreferrer" href="'+c[4]+'">Reference ↗</a></div>'}
function toolsPage(){
 return `<div class=grid><aside class="card lab"><div class=kicker>Curriculum</div><h2>Choose a learning goal</h2><p>These sample activities match selected topics. The builder labels matches by grade and topic. Confirm coverage with your school.</p>${courses.map((c,i)=>courseTag(c)+btn('course'+i,'Build '+c[1],'build','outline')).join('')}</aside>
 <aside class="card lab"><div class=kicker>Languages</div><h2>Translate the current worksheet</h2><p>Translate English questions, answers, options and clues. The standard water cycle set includes Hindi and Kannada. Other combinations need browser translation support.</p>
 <label>Language<select id=language><option value=hi>Hindi</option><option value=kn>Kannada</option><option value=ta>Tamil</option><option value=te>Telugu</option><option value=es>Spanish</option><option value=fr>French</option></select></label>
 <div class="row run">${btn('translate','Translate copy','lib','primary')}</div><p id=transstatus aria-live=polite></p></aside>
 <aside class="card lab"><div class=kicker>Preferences</div><h2>Reading & display</h2><div class="row run">${btn('theme',read('theme','light')==='light'?'Dark mode':'Light mode','eye','outline')}${btn('large',read('large',false)?'Standard text':'Large text','lib','outline')}</div><p>Use Dictate in the builder for voice input. Your browser may send speech to its recognition provider.</p>
 <h2>Services</h2><p>Google login · ${settings.google?'Configured':'Client ID required'}</p><p>Cloud generation · ${settings.cloud?'Available':'API key required'}</p>${settings.cloud?btn('cloud',read('cloud',false)?'Stop cloud generation':'Use cloud AI for new lessons','stars','outline'):''}<p>AI lab uses the on-device model. Review all generated text.</p></aside></div>`
}
const waterText={
hi:['जल चक्र','विज्ञान',`वाष्पीकरण|द्रव जल के भाप बनने की प्रक्रिया क्या कहलाती है?|धूप में गीले कपड़े सूखते हैं।
संघनन|जलवाष्प ठंडी होकर बूँदें बनाती है। इस प्रक्रिया का नाम क्या है?|ठंडे गिलास की बाहरी सतह को याद करें।
वर्षण|बादलों से पानी, बर्फ या ओले गिरने की प्रक्रिया क्या है?|बारिश और हिमपात इसी के रूप हैं।
संग्रहण|झीलों और समुद्रों में पानी जमा होने का चरण क्या है?|सोचें कि वर्षा के बाद पानी कहाँ रुकता है।
वाष्पोत्सर्जन|पत्तियों से जलवाष्प निकलने को क्या कहते हैं?|पत्तियों के छोटे छिद्रों पर ध्यान दें।
अंतःस्यंदन|सतह से पानी मिट्टी में जाने की प्रक्रिया क्या है?|मिट्टी और सीमेंट की तुलना करें।
सतही बहाव|जमीन की सतह पर पानी के बहने को क्या कहते हैं?|पहाड़ी ढलान की कल्पना करें।
जमना|तरल पानी के बर्फ बनने को क्या कहते हैं?|तापमान घटता है।
पिघलना|बर्फ के तरल पानी बनने को क्या कहते हैं?|बर्फ को गर्म करने पर क्या होता है?
ऊर्ध्वपातन|बर्फ के सीधे जलवाष्प बनने की प्रक्रिया क्या है?|इसमें तरल अवस्था नहीं आती।`],
kn:['ಜಲಚಕ್ರ','ವಿಜ್ಞಾನ',`ಆವೀಕರಣ|ದ್ರವ ನೀರು ನೀರಾವಿಯಾಗುವ ಪ್ರಕ್ರಿಯೆಗೆ ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?|ಬಿಸಿಲಿನಲ್ಲಿ ಒದ್ದೆ ಬಟ್ಟೆ ಒಣಗುತ್ತದೆ.
ಸಾಂದ್ರೀಕರಣ|ನೀರಾವಿ ತಣ್ಣಗಾಗಿ ಹನಿಗಳಾಗುವ ಪ್ರಕ್ರಿಯೆ ಯಾವುದು?|ತಣ್ಣನೆಯ ಲೋಟದ ಹೊರಭಾಗವನ್ನು ನೆನಪಿಸಿಕೊಳ್ಳಿ.
ವರ್ಷಣ|ಮೋಡಗಳಿಂದ ಮಳೆ, ಹಿಮ ಅಥವಾ ಆಲಿಕಲ್ಲು ಬೀಳುವುದನ್ನು ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?|ಮಳೆ ಮತ್ತು ಹಿಮಪಾತ ಇದರ ರೂಪಗಳು.
ಸಂಗ್ರಹಣೆ|ನೀರು ಕೆರೆ ಮತ್ತು ಸಮುದ್ರಗಳಲ್ಲಿ ಸೇರುವ ಹಂತ ಯಾವುದು?|ಮಳೆಯ ನಂತರ ನೀರು ಎಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ?
ಬಾಷ್ಪವಿಸರ್ಜನೆ|ಎಲೆಗಳ ಮೂಲಕ ನೀರಾವಿ ಹೊರಬರುವ ಪ್ರಕ್ರಿಯೆ ಯಾವುದು?|ಎಲೆಗಳ ಮೇಲಿನ ಸೂಕ್ಷ್ಮ ರಂಧ್ರಗಳನ್ನು ಗಮನಿಸಿ.
ಒಳನುಸುಳುವಿಕೆ|ಮೇಲ್ಮೈಯಿಂದ ನೀರು ಮಣ್ಣಿನೊಳಗೆ ಸೇರುವ ಪ್ರಕ್ರಿಯೆ ಯಾವುದು?|ಮಣ್ಣು ಮತ್ತು ಸಿಮೆಂಟ್ ಹೋಲಿಸಿ.
ಮೇಲ್ಮೈ ಹರಿವು|ನೆಲದ ಮೇಲೆ ನೀರು ಹರಿಯುವುದನ್ನು ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?|ಇಳಿಜಾರಿನಲ್ಲಿ ನೀರು ಹೇಗೆ ಚಲಿಸುತ್ತದೆ?
ಘನೀಭವನ|ನೀರು ಮಂಜುಗಡ್ಡೆಯಾಗುವ ಪ್ರಕ್ರಿಯೆ ಯಾವುದು?|ತಾಪಮಾನ ಕಡಿಮೆಯಾಗುತ್ತದೆ.
ಕರಗುವಿಕೆ|ಮಂಜುಗಡ್ಡೆ ದ್ರವ ನೀರಾಗುವ ಪ್ರಕ್ರಿಯೆ ಯಾವುದು?|ಮಂಜುಗಡ್ಡೆಯನ್ನು ಬಿಸಿ ಮಾಡಿದಾಗ ಏನಾಗುತ್ತದೆ?
ಉತ್ಪತನ|ಮಂಜುಗಡ್ಡೆ ನೇರವಾಗಿ ನೀರಾವಿಯಾಗುವುದನ್ನು ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?|ಇಲ್ಲಿ ದ್ರವ ಸ್ಥಿತಿ ಬರುವುದಿಲ್ಲ.`]}
async function translateSheet(){
 const lang=$('#language').value,status=$('#transstatus'),next=structuredClone(sheet)
 if(waterText[lang]&&/water cycle/i.test(sheet.title)&&sheet.c.level==='Medium'&&sheet.mode==='Practice bank'){
 const [title,subject,lines]=waterText[lang],data=Object.fromEntries(sets[0][3].split('\n').map((s,i)=>[s.split('|')[0],lines.split('\n')[i].split('|')]))
 next.title=title;next.subject=subject
 next.qs=sheet.qs.map(x=>{let [a,q,h]=data[x.a];return {a,q,h,o:x.o.map(w=>data[w][0])}})
 }else{
 if(!window.Translator||await Translator.availability({sourceLanguage:'en',targetLanguage:lang})==='unavailable'){
 status.textContent='This browser does not support this pair. Try the medium Water Cycle set in Hindi or Kannada, or import a lesson in your language.';return
 }
 status.textContent='Preparing translation. Your browser may download a language pack.'
 let tr=await Translator.create({sourceLanguage:'en',targetLanguage:lang})
 const tx=async s=>!s||!/[a-z]/i.test(s)?s:await tr.translate(s)
 try{
 next.title=await tx(next.title);next.subject=await tx(next.subject);next.reading=await tx(next.reading)
 for(const x of next.qs){
 let correct=x.o.indexOf(x.a)
 x.q=await tx(x.q);x.h=await tx(x.h);x.evidence=await tx(x.evidence)
 for(let i=0;i<x.o.length;i++)x.o[i]=await tx(x.o[i])
 if(new Set(x.o).size!==x.o.length)throw Error('Options became identical. Keep the original or edit first.')
 x.a=correct<0?await tx(x.a):x.o[correct]
 }
 }finally{tr.destroy()}
 }
 next.mode='Translated · '+lang;tab='compare';commit(next);scrollTo(0,0)
}
function dictate(){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R)return toast('Voice input is unavailable in this browser. Type or paste the lesson.')
 if(listening){listening.stop();return}
 const r=new R(),el=$('.mic');listening=r;r.lang='en-IN';el.textContent='Stop'
 r.onresult=e=>{draft.topic=e.results[0][0].transcript.slice(0,3000);if($('#topic'))$('#topic').value=draft.topic}
 r.onend=()=>{listening=null;el.textContent='Dictate'}
 r.onerror=()=>toast('Voice input failed. Check microphone access or type the lesson.')
 r.start()
}
async function googleLogin(){
 modal('<h2>Teacher sign in</h2><p>Google opens a separate teacher workspace. Keep your existing private key for earlier reports.</p><div id=gbtn></div>'+btn('close','Close'))
 if(!window.google)await new Promise((resolve,reject)=>{const e=document.createElement('script');e.src='https://accounts.google.com/gsi/client';e.onload=resolve;e.onerror=reject;document.head.append(e)})
 google.accounts.id.initialize({client_id:settings.google,callback:async({credential})=>{
 if(!dlg.open||!$('#gbtn'))return
 try{let x=await api('google',{credential});setLogin(x.secret);dlg.close();await historyList()}catch{dlg.close();toast('Google sign-in failed. Use your teacher key.')}
 }})
 google.accounts.id.renderButton($('#gbtn'),{type:'standard',size:'large'})
}
let managing=''
async function studioAction(id,i){
 if(id==='tools'||id==='admin'){
 tab=id;render();scrollTo(0,0)
 if(id==='admin'&&teacher){$('#adminstatus').textContent='Reading assignment list…';await historyList()}
 }else if(id==='theme'||id==='large'||id==='cloud'){
 write(id,id==='theme'?(read('theme','light')==='dark'?'light':'dark'):!read(id,false));render()
 }else if(id==='translate')await translateSheet()
 else if(id==='google')await googleLogin()
 else if(id==='voice')dictate()
 else if(id.startsWith('course')){
 const [,topic,grade]=courses[i],c={...base,topic,grade}
 draft={...c};tab='build';commit({...local(c),c});scrollTo(0,0)
 }else if(id==='loadprogress'){
 groupData=[]
 try{
 for(const item of items.slice(0,8)){
 $('#adminstatus').textContent='Reading report '+(groupData.length+1)+' of '+Math.min(items.length,8)+'…'
 groupData.push(await api('report',{secret:teacher,id:item.id}))
 }
 render()
 if(!pathways.length)$('#adminstatus').textContent='No linked progress codes yet. Students can add one before submitting.'
 }catch{render();throw Error('Some reports were unavailable. Try loading again.')}
 }else if(id.startsWith('plan'))plan(pathways[i])
 else if(id.startsWith('manage')){
 managing=items[i].id
 const d=await api('report',{secret:teacher,id:managing})
 modal('<h2>'+esc(d.sheet.title)+'</h2><p>'+(d.closed?'Closed':'Accepting responses')+' · '+d.rows.length+(d.rows.length===1?' submission':' submissions')+' shown</p><div class="row run">'+btn(d.closed?'resume':'pause',d.closed?'Reopen assignment':'Close assignment','settings','primary')+btn('close','Cancel')+'</div>')
 }else if(id==='pause'||id==='resume'){
 await api('manage',{secret:teacher,id:managing,closed:id==='pause'});dlg.close();toast(id==='pause'?'Assignment closed.':'Assignment reopened.')
 }else if(/^(right|wrong|manual|feedback)\d+$/.test(id)){
 const j=Math.floor(i/10),k=i%10
 if(id.startsWith('feedback'))await feedback(j,k)
 else{
 const row=reportData.rows[j],status=id.startsWith('right')?'correct':id.startsWith('wrong')?'retry':'review'
 await api('decision',{secret:teacher,id:currentId,attempt:row.attempt,index:k,status})
 row.status[k]=status;groupData=[];render();const el=document.querySelectorAll('#report details')[j];el.open=true;el.scrollIntoView();toast('Teacher decision saved.')
 }
 }else return false
 return true
}
