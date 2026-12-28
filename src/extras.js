const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),v=>v.toString(16).padStart(2,'0')).join('')
let checks=[];let classroom=location.hash.startsWith('#work=')?location.hash.slice(6):'',attempt=randomKey(),teacher='',items=[],reportData=null,currentId='',results=null,original=null,extraBusy=false
try{teacher=sessionStorage.getItem('teacher')||''}catch{}
addEventListener('hashchange',()=>location.reload())
async function api(op,data={}){
 let r=await fetch('/api/classroom',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...data}),signal:AbortSignal.timeout(24000)})
 let x=await r.json();if(!r.ok)throw Error(x.error||'Please retry.');return x
}
async function startClass(){
 shared=true;tab='student';main.textContent='Opening assignmentâ€¦'
 try{sheet=(await api('open',{id:classroom})).sheet;render()}catch(e){main.textContent=e.message}
}
function studentPage(){
 let tracked=classroom&&!original
 return `<div class=student>${tracked?'<div class=report>Tracked assignment Â· Submit once per attempt. Your answers go to the teacher. Leave out personal information. Your name stays on this page.</div>'+codeField() + '':''}${paper(sheet,'student')}<div class="row footer"><strong id=progress></strong>${btn('print','Print answers','print','outline end')}${!original&&(!shared||tracked)&&!results?btn('grade',tracked?'Submit answers':'Check answers','compare','primary'):''}${original?btn('return','Back to results','','primary'):''}</di¶»§q«^