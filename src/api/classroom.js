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
 try{ticket=await new OAuth¶»§q«^