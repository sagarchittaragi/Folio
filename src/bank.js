const sets=[
['The Water Cycle','Science',/^(the )?water cycle$|^hydrologic(al)? cycle$/i,`Evaporation|liquid water changes into water vapour|A puddle shrinks on a warm day without draining. Which process explains this?|Think of wet clothes drying.
Condensation|water vapour cools and forms liquid droplets|Drops appear outside a cold glass. Which process forms them?|Consider what happens when moist air cools.
Precipitation|water falls from clouds as rain, snow or hail|What process returns water from clouds to the ground during a snowstorm?|Rain and snow belong to the same category.
Collection|water gathers in lakes, rivers or oceans|A lake fills after a storm. Which stage describes water gathering there?|Think about where water is stored.
Transpiration|plants release water vapour through their leaves|A bag around a leafy branch traps moisture. How did the vapour leave the plant?|Focus on tiny pores in leaves.
Infiltration|water enters soil from the surface|Which process would decrease if a field were paved over?|Compare soil with concrete.
Runoff|water flows over the land surface|Which flow carries loose soil downhill after heavy rain?|Look at the direction of the slope.
Freezing|liquid water turns into ice|A thin solid layer forms on a pond overnight. What change occurred?|Consider the temperature overnight.
Melting|solid ice turns into liquid water|Which process feeds streams from snow as spring warms up?|Track the change in state.
Sublimation|ice changes directly into water vapour|Snow disappears in dry air without leaving liquid. What process explains it?|One state is skipped.`],
['Photosynthesis','Science',/^photosynthesis$/i,`Chlorophyll|the green pigment that absorbs light|Which pigment is scarce in pale regions of a variegated leaf?
Carbon dioxide|the gas plants take from air to make sugars|Which gas supplies the carbon atoms in glucose?
Oxygen|the gas released when water splits during photosynthesis|Which gas collects in bubbles from pondweed under light?
Glucose|a simple sugar made using energy from light|Which six-carbon sugar can a plant use for respiration?
Stomata|tiny adjustable pores in the leaf surface|Which structures close in dry weather and reduce gas exchange?
Chloroplast|the cell structure where photosynthesis occurs|Which organelle would you expect in large numbers in leaf cells exposed to light?
Roots|organs that absorb water from soil|Damage to which underground organs reduces the water supply to leaves?
Sunlight|the natural energy source for photosynthesis|What energy source is blocked when a leaf is covered with foil?
Xylem|the tissue carrying water up a plant|Which tissue carries dyed water up a celery stalk?
Starch|a storage carbohydrate made from glucose|Which substance turns blue-black with iodine in a leaf test?`],
['The Solar System','Science',/^(the )?solar system$|^planets$/i,`Mercury|the planet closest to the Sun|Which planet completes the shortest orbit around the Sun?
Venus|the hottest planet on average|Which planet is hotter than Mercury due to its thick atmosphere?
Earth|the planet that humans live on|Which planet has oceans and a single natural satellite called the Moon?
Mars|the planet known as the red planet|Which planet has a rusty surface and moons called Phobos and Deimos?
Jupiter|the largest planet|Which giant planet has the Great Red Spot?
Saturn|the planet famous for its wide bright rings|Which planet has a moon called Titan and prominent icy rings?
Uranus|the seventh planet from the Sun|Which planet between Saturn and Neptune spins nearly on its side?
Neptune|the eighth planet from the Sun|Which planet has the longest orbital period of the eight?
Sun|the star at the centre of our solar system|Which body supplies most of the energy reaching Earth?
Moon|Earth’s natural satellite|Which body blocks direct sunlight during a solar eclipse?`]
]
function local(c){
 let {topic:t,count:n,level:l,variant:v,type,grade:g}=c,hard=l==='Hard',easy=l==='Easy',set=sets.find(s=>s[2].test(t)),math=/^(fractions?|addition|subtraction|multiplication|division|algebra|linear equations?)$/i.test(t),title=set?.[0]||(t.length<60?t[0].toUpperCase()+t.slice(1):'Lesson review'),subject=set?.[1]||(math?'Math':'Practice')
 let facts=set?.[3].split('\n').map(f=>f.split('|')),lines=t.split(/[.!?\n]+/).map(x=>x.trim()).filter(x=>x.length>15),passage=lines.length&&t.split(/\s+/).length>6
 let prompts=['Define @ in your own words.','Give a real-life example connected to @.','Draw and label a diagram that helps explain @.','What is one common misunderstanding about @? Correct it.','How would you explain @ to a younger student?','Write a question about @ and answer it.','Name two ideas related to @. How are they connected?','Where could you find reliable evidence about @? Explain your choice.','Compare @ with another topic from your lessons.','Summarise the most important idea about @ in one sentence.']
 let qs=Array.from({length:n},(_,i)=>{
 let j=(i+(v-1)*3)%10,mc=type==='Multiple choice'||type==='Mixed'&&i%2===0,q,a,h,o=[]
 if(facts){
 let [ans,d,caseQ,clue]=facts[j]
 a=ans;q=hard?caseQ:easy?'Which term starts with “'+ans[0]+'” and fits this description: '+d+'?':j===0?'What is the process called when '+d+'?':'Which term describes this: '+d+'?'
 h=clue||'Look for a term with '+ans.replaceAll(' ','').length+' letters, starting with '+ans[0]+'.'
 o=[0,1,3,5].map(k=>facts[(j+k)%10][0])
 if(hard&&!mc){q+=' Explain your reasoning.';a+=' — '+d+'.'}
 }else if(math){
 let x=2+((i*3+v+g)%11)+(hard?12:easy?0:4),y=2+(i+v)%5,z=hard?y:0,b=x+y+z+(/^f/i.test(t)?1+(i+v)%6:0)
 let r=/^f/i.test(t)?['What is '+y+'/'+b+' + '+x+'/'+b+'? Give the result with denominator '+b+'.',x+y,'Add the numerators. Keep the denominator.']:
 /^a[d]/i.test(t)?[x+' + '+y+(z?' + '+z:'')+' = ?',b,'Add the numbers in order.']:
 /^s/i.test(t)?[b+' − '+y+' = ?',b-y,'Count backwards.']:
 /^m/i.test(t)?[x+' × '+y+' = ?',x*y,'Use repeated addition.']:
 /^d/i.test(t)?[x*y+' ÷ '+y+' = ?',x,'Use multiplication to check.']:['Solve for x: '+y+'x + '+b+' = '+(x*y+b),x,'Subtract '+b+' from both sides, then divide by '+y+'.']
 q=r[0];h=r[2];o=[0,1,-1,2].map(k=>String(r[1]+k)+(/^f/i.test(t)?'/'+b:''));a=o[0]
 }else{
 let line=lines[j%lines.length]||'',words=[...new Set((line.match(/[\p{L}\p{N}-]{3,}/gu)||[]).filter(w=>!/^the|and$|^with$|^from$|^that$/i.test(w)))].sort((a,b)=>b.length-a.length)
 if(passage&&words.length&&i<lines.length){
 a=words[0];q='Complete the lesson sentence: “'+line.replaceAll(a,'_____')+'.”';h='The missing word begins with '+a[0]+'.';o=[...new Set([a,...words.slice(1),...t.split(/\s+/).filter(w=>w.length>4)])].slice(0,4)
 }else{
 q=prompts[j].replace('@',title)+(hard?' Support your answer with two pieces of evidence.':easy?' Use simple words.':'');h='Use a key term and an example from your lesson.';a='Accept an accurate response about '+title+' that addresses the prompt'+(hard?' with two supporting details.':'.');mc=false
 }}
 if(!mc||o.length!==4)o=[]
 else o.splice((i*7+v+g)%4,0,o.shift())
 return {q,a,h,o,...(facts?{evidence:(set===sets[0]?"The process in which "+facts[j][1]+" is called "+facts[j][0]:facts[j][0]+" is "+facts[j][1])+"."}:{})}
 })
 return {title,subject,qs,mode:set||math?'Practice bank':passage?'Lesson prompts':'Open prompts',reading:!set&&!math&&passage?t:''}
}
function grounded(c,ref){
 const reading=(ref?.text||c.topic).replace(/\s+/g,' ').trim()
 const title=ref?.title||'Lesson review'
 const parts=Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(reading),x=>x.segment.trim()).filter(x=>x.length>19&&x.length<460)
 const words=s=>s.match(/[\p{L}]{4,}/gu)||[]
 const stop=new Set('they them their when with that from other which have were there most many this some been into known these than also only each often will more very such used much those between called what after where both about while form under first through because like over around being within could usually before made during found another same'.split(' '))
 const freq=new Map()
 for(let word of words(reading.toLowerCase()))if(!stop.has(word))freq.set(word,(freq.get(word)||0)+1)
 const ranked=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a)||b.length-a.length)
 let used=new Set(),qs=[]
 for(let k=0;k<5&&qs.length<c.count;k++)for(let j=0;j<parts.length&&qs.length<c.count;j++){
 let line=parts[(j+c.variant-1)%parts.length],pool=words(line).filter(w=>freq.has(w.toLowerCase())&&!used.has(w.toLowerCase()))
 pool.sort((a,b)=>ranked.indexOf(a.toLowerCase())-ranked.indexOf(b.toLowerCase()))
 let a=pool[c.level==='Hard'?pool.length-1:0];if(!a)continue
 let lower=a.toLowerCase();used.add(lower)
 let q=line.replace(new RegExp('(?<![\\p{L}])'+a+'(?![\\p{L}])','giu'),'________')
 let options=ranked.filter(x=>x!==lower&&!words(line.toLowerCase()).includes(x))
 let o=[]
 if(c.type==='Multiple choice'||c.type==='Mixed'&&qs.length%2===0){
 let list=[...new Set([...options,...ranked.filter(x=>x!==lower)])]
 o=list.slice(0,3);if(o.length===3)o.splice((c.variant+qs.length*3)%4,0,lower);else o=[]
 }
 qs.push({q:'Complete the sentence: '+q,a:lower,o,h:'Look in sentence '+(parts.indexOf(line)+1)+'. The word starts with “'+a[0].toUpperCase()+'” and has '+a.length+' letters.',evidence:line})
 }
 if(!qs.length)return local(c)
 return {title,qs,subject:'Reading',reading,source:ref?.url,mode:ref?'Reference practice':'Lesson practice'}
}
