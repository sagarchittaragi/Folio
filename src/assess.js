function assess(s,responses){
 return s.qs.map(({a,o,q},i)=>{
 let r=String(responses[i]??'').trim(),norm=t=>String(t).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
 if(o.length)return o[Number(r)]===a&&r!==''?'correct':'retry'
 if(/explain|justify|reasoning/i.test(q)||/^Accept |^Sample/i.test(a)||a.split(' ').length>5)return 'review'
 if(norm(a)===norm(r))return 'correct'
 return /________/.test(q)||s.subject==='Math'||s.mode==='Practice bank'?'retry':'review'
 })
}
function publicSheet(s){
 const {title,subject,reading,source,c,qs}=s
 return {title,subject,reading,source,c:{grade:c.grade,level:c.level,hints:c.hints},qs:qs.map(({q,o,h})=>({q,o,...c.hints?{h}:{}}))}
}
function practice(s,status){
 const qs=s.qs.flatMap((x,i)=>{
 if(status[i]!=='retry')return []
 let y={...x}
 if(x.o.length){y.o=[];y.q=x.q+' Write the answer from memory.'}
 else if(s.subject==='Math'&&/^\d+$/.test(x.a)){
 let n=Number(x.a);y.o=[n+2,n-1,n+1].map(String);y.o.splice(i%4,0,x.a)
 }else if(x.a.length>2&&!x.a.includes('/'))y.h+=' First letter: '+x.a[0].toUpperCase()+'.'
 return [y]
 })
 return {...s,title:'Practice Â· '+s.title,c:{...s.c,hints:true,count:qs.length},qs}
}
if(typeof module!=='undefined')module.exports={assess,practice,publicSheet}
