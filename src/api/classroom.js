const {put,get,list}=require('@vercel/blob')
const {randomBytes,createHash}=require('node:crypto')
const {assess,practice,publicSheet}=require('../assess')
const digest=x=>createHash('sha256').update(x).digest('hex')
const key=()=>randomBytes(20).toString('hex')
const ok=k=>typeof k==='string'&&/^[a-f0-9]{40}$/.test(k)
async function read(path){
 const item=await get(path,{access:'private',useCache:false})
 return item?new Response(item.stream).json():null
}
const save=(path,x)=>put(path,JSON.stringify(x),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:false})
const hits=new Map()
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 const fail=(error,status=400)=>res.status(status).json({error})
 if(req.method!=='POST'||req.headers['content-type']!=='application/json'||JSON.stringify(req.body||{}).length>45000)return fail('Invalid request')
 const {op,id,secret,s,answers,attempt,learner}=req.body||{}
 const ip=req.headers['x-real-ip']||'unknown'
 for(const [k,v] of hits)if(v.until<Date.now())hits.delete(k)
 if(!hits.has(ip))hits.set(ip,{until:Date.now()+60000,n:0})
 if(++hits.get(ip).n>50)return fail('Please wait a minute before retrying.',429)
 try{
 if(op==='settings')return res.json({google:process.env.GOOGLE_CLIENT_ID||'',cloud:!!process.env.AI_GATEWAY_API_KEY})
 if(op==='google'&&process.env.GOOGLE_CLIENT_ID){
 const {OAuth2Client}=require('google-auth-library')
 let ticket
 try{ticket=await new OAuth2Client().verifyIdToken({idToken:req.body.credential,audience:process.env.GOOGLE_CLIENT_ID})}catch{return fail('Sign in failed.',401)}
 let name='accounts/'+digest(ticket.getPayload().sub)+'.json',record=await read(name)
 if(!record){record={secret:key()};await save(name,record)}
 return res.json(record)
 }
 if(op==='create'){
 if(!ok(secret)||typeof s?.title!=='string'||!s.c||!Number.isInteger(s.c.grade)||typeof s.subject!=='string'||!Array.isArray(s?.qs)||!s.qs.length||s.qs.length>10||!s.qs.every(x=>typeof x.q==='string'&&typeof x.a==='string'&&typeof x.h==='string'&&Array.isArray(x.o)&&x.o.length<=4&&x.o.every(y=>typeof y==='string')))return fail('Check worksheet format.')
 const code=key(),owner=digest(secret),time=Date.now()
 await save('sheets/'+code+'.json',{s,owner,time})
 await save('teachers/'+owner+'/'+code+'.json',{id:code,title:s.title,time})
 return res.json({id:code})
 }
 if(op==='history'&&ok(secret)){
 const rows=await list({prefix:'teachers/'+digest(secret)+'/',limit:60})
 return res.json({items:(await Promise.all(rows.blobs.map(x=>read(x.pathname)))).filter(Boolean).sort((a,b)=>b.time-a.time)})
 }
 if(!ok(id))return fail('Invalid assignment link.')
 let doc=await read('sheets/'+id+'.json')
 if(!doc)return fail('Assignment unavailable.',404)
 const sheet=doc.s,prefix='work/'+id+'/'
 const owns=ok(secret)&&digest(secret)===doc.owner
 if(op==='manage'&&owns&&typeof req.body.closed==='boolean'){
 const closed=req.body.closed
 await put('sheets/'+id+'.json',JSON.stringify({...doc,closed}),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:true})
 return res.json({closed})
 }
 if(['open','submit'].includes(op)&&doc.closed)return fail('The teacher has closed this assignment.',403)
 if(op==='decision'&&owns&&ok(attempt)){
 const path=prefix+attempt+'.json',row=await read(path),{index,status}=req.body
 if(!row||!Number.isInteger(index)||!sheet.qs[index]||!['correct','retry','review'].includes(status))return fail('Check the question and grade.')
 row.status[index]=status
 await put(path,JSON.stringify(row),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:true})
 return res.json({status})
 }
 if(op==='open')return res.json({sheet:publicSheet(sheet)})
 if(op==='report'&&ok(secret)&&digest(secret)===doc.owner){
 let rows=await list({prefix,limit:80})
 return res.json({sheet,closed:!!doc.closed,rows:(await Promise.all(rows.blobs.map(async x=>{let r=await read(x.pathname);return r?{...r,attempt:x.pathname.split('/').pop().slice(0,-5)}:null}))).filter(Boolean).sort((a,b)=>b.time-a.time),more:rows.hasMore})
 }
 if(op==='submit'&&ok(attempt)){
 if(!Array.isArray(answers)||answers.length!==sheet.qs.length||answers.some((x,i)=>typeof x!=='string'||!x.trim()||x.length>1500||sheet.qs[i].o.length&&!sheet.qs[i].o.includes(sheet.qs[i].o[Number(x)])))return fail('Complete each question in 1,500 characters or less.')
 let path=prefix+attempt+'.json'
 let row=await read(path)
 if(!row){
 row={learner:typeof learner==='string'&&/^[A-F0-9]{8}$/.test(learner)?learner:'',answers,status:assess(sheet,answers),time:Date.now(),ref:attempt.slice(-6)}
 await save(path,row)
 }
 const follow=practice(sheet,row.status)
 return res.json({status:row.status,ref:row.ref,follow:follow.qs.length?publicSheet(follow):null})
 }
 return fail('Access denied.',403)
 }catch(e){console.error(e.name,e.code||'storage');return fail('Cloud storage unavailable. Please retry shortly.',503)}
}
