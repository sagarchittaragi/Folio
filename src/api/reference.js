const headers={'User-Agent':'FolioWorksheet/1.0 (https://folio-classroom-039.vercel.app; educational worksheet maker)'}
module.exports=async(req,res)=>{
 const topic=req.query.topic
 if(typeof topic!=='string'||topic.length>100||!topic.trim())return res.status(400).end()
 let slug=topic.trim().replace(/\s+/g,'_')
 const signal=AbortSignal.timeout(6700)
 try{
 for(const sub of ['simple','en']){
 const r=await fetch('https://'+sub+'.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',generator:'search',gsrsearch:topic,gsrlimit:1,prop:'extracts',explaintext:1,exintro:1,exchars:2600,redirects:1}),{headers,signal})
 if(!r.ok)continue
 const first=Object.values((await r.json()).query?.pages||{})[0]
 if(first?.extract?.length>190){res.setHeader('Cache-Control','public, s-maxage=86400');return res.json({title:first.title,text:first.extract,url:'https://'+sub+'.wikipedia.org/wiki/'+encodeURIComponent(first.title.replaceAll(' ','_'))})}
 }
 }catch{}
 try{
 const r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(slug),{headers,signal:AbortSignal.timeout(2400)})
 let x=await r.json()
 if(x.extract&&x.type!=='disambiguation')return res.json({title:x.title,text:x.extract,url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(x.title.replaceAll(' ','_'))})
 }catch{}
 res.status(404).end()
}
