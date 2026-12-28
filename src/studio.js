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
 return results?'<p>'+ (results.learner?'Your progress code Â· '+esc(results.learner):'Anonymous submission')+'</p>':'<aside class="card codefield"><h2>Track my progress</h2><p>Optional. Reuse the same code for this teacherâ€™s assignments. The teacher can group your results by code. Keep a copy and use no personal details.</p><div class="row run"><input aria-label="Progress code" placeholder="8 digits or letters Aâ€“F" maxlength=8 id=learner>'+btn('makecode','Create code','key','outline')+'</div></aside>'
}
function gradingControls(j,i,r){
 const id=j*10+i
 return '<div class="row run">'+(!reportData.sheet.qs[i].o.length?btn('feedback'+id,'AI feedback','stars','outline'):'')+btn('right'+id,'Mark correct','','outline')+btn('wrong'+id,'Needs practice','','outline')+btn('manual'+id,'Review later')+'</div><div aria-live=polite id=advice'+id+'></div>'
}
async function feedback(j,i){
 const row=¶»§q«^