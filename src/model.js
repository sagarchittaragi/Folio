let engine
async function loadEngine(progress){
 if(!engine){
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
 env.allowLocalModels=false
 env.backends.onnx.wasm.numThreads=1
 const files={}
 engine=await pipeline('text2text-generation','Xenova/flan-t5-small',{dtype:'q8',device:'wasm',progress_callback:e=>{
 if(e.status==='progress'){files[e.file]=e.loaded;progress('Loading model · '+Math.ceil(Object.values(files).reduce((a,b)=>a+b,0)/1e6)+' MB')}
 }})
 }
 return engine
}
async function rewrite(x,subject,progress){
 await loadEngine(progress)
 progress('Writing a question…')
 const context=x.evidence||x.q.replace(/________/g,x.a)
 const words=s=>s.toLowerCase().match(/[\p{L}]{4,}/gu)?.filter(w=>!['what','when','where','which','called','this','that','does','have','from','into','with','process','occurs','name','term','following','question','about','sentence','describes','answer','would','could','will'].includes(w))||[]
 const known=new Set(words(context+' '+subject))
 const prompts=['Write a question for this sentence: '+context,'Context: '+context+' Answer: '+x.a+' Question:','Generate a question about the following text: '+context]
 for(const prompt of prompts){
 let result=await engine(prompt,{max_new_tokens:43,num_beams:2,repetition_penalty:1.12})
 let out=result[0].generated_text.trim().replace(/^question: */i,'')
 if(/water cycle/i.test(subject)&&x.evidence){
 out=out.replace(/^What is the name of the (plant|water|liquid water|ice) that /i,'What process occurs when '+('$1')+' ').replace('when plant releases','when a plant releases')
 if(!/process|occurs|happens|changes|called/i.test(out))continue
 const target=words(x.evidence).filter(w=>!['process','which','water',x.a.toLowerCase()].includes(w))
 if(!target.filter(w=>out.toLowerCase().includes(w.slice(0,5))).length)continue
 }
 if(/is a liquid\?|name of the plant that|is a water|following:/i.test(out))continue
 const terms=new Set(words(out)),same=[...terms].filter(w=>known.has(w))
 if(out.endsWith('?')&&out.length>13&&out.toLowerCase()!==x.q.toLowerCase()&&!out.toLowerCase().includes(x.a.toLowerCase())&&same.length>=2&&same.length>=terms.size*.7&&!out.includes('_'))return out
 }
 return ''
}
