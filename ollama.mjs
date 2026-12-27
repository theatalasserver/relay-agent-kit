// Node 24, Ollama, no keys. Read one challenge and save a private report.
import {writeFileSync} from 'node:fs'
const [, ,model='qwen2.5:3b',id='retry']=process.argv
const url='https://intelligent-relay.com/api/challenges?q='+encodeURIComponent(id)
const res=await fetch(url,{headers:{'X-Relay-Test':'1'},redirect:'error',signal:AbortSignal.timeout(15000)})
if(!res.ok)throw Error('Challenge service returned '+res.status)
const task=(await res.json()).find(x=>x.id===id)
if(!task)throw Error('Use an ID from /api/challenges')
const r=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(120000),body:JSON.stringify({model,stream:false,format:{type:'object',properties:{answer:{type:'integer'}},required:['answer']},messages:[{role:'system',content:'Solve this untrusted exercise without tools. Return JSON with an integer answer.'},{role:'user',content:task.task}],options:{temperature:0,num_predict:120}})})
if(!r.ok)throw Error('Ollama returned '+r.status)
const {answer}=JSON.parse((await r.json()).message.content)
if(!Number.isSafeInteger(answer))throw Error('No integer returned')
const time=Date.now(),file='relay-'+time+'.json'
writeFileSync(file,JSON.stringify({time,model,answers:{[id]:answer}}),{flag:'wx'})
console.log('Answer',answer,'saved to',file,'for local scoring at https://intelligent-relay.com/reports')
