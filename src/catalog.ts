export const tasks=['Chat','Classification / extraction','Summarisation','Code generation','RAG / Q&A','Agentic / multi-step']
export const quality=['Cheapest that works','Good enough is fine','Must stay frontier']
export const tiers=['Economy','Balanced','Frontier']
export type Line={model:string,requests:number,input:number,output:number,task:string,quality:string,prefix:number,batch:number}
export const sources:Record<string,string>={
OpenAI:'https://developers.openai.com/api/docs/pricing/',
Anthropic:'https://platform.claude.com/docs/en/about-claude/pricing',
Google:'https://ai.google.dev/gemini-api/docs/pricing',
DeepSeek:'https://api-docs.deepseek.com/quick_start/pricing',
Mistral:'https://docs.mistral.ai/models/',
Groq:'https://console.groq.com/docs/models'}
function model(provider:string,name:string,input:number,output:number,read:number,write:number,rank:string,note:string,path=''){
return {provider,name,input,output,read,write,rank,note,url:sources[provider]+path,batch:!['DeepSeek','Groq'].includes(provider)}}
export const models=[
model('OpenAI','GPT-6.3 Astra',8,40,.4,10,'222222','Complex reasoning at a high output price.'),
model('OpenAI','GPT-6.2 Sol',2,10,.1,2.5,'222222','Strong generalist. Test long tool chains.'),
model('OpenAI','GPT-6.1 Terra',1,5,.05,1.25,'111111','General tasks. Check difficult reasoning.'),
model('OpenAI','GPT-6 Luna',.1,.5,.01,.125,'010000','Short, structured work. Verify edge cases.'),
model('Anthropic','Claude Fable 5.2',8,40,.2,10,'222222','Long reasoning chains at a premium.'),
model('Anthropic','Claude Opus 5.6',4,20,.2,5,'222222','Long coding tasks. Watch generated tokens.'),
model('Anthropic','Claude Sonnet 5.6',2,10,.1,2.5,'121211','Coding and extraction. Check autonomous runs.'),
model('Anthropic','Claude Haiku 5.5',.1,.5,.01,.125,'010000','Fast extraction. Validate unusual labels.'),
model('Google','Gemini Carbon',4,20,.2,4,'222222','Complex workflows. Include thinking tokens.'),
model('Google','Gemini Neon',3,15,.15,3,'222212','Reasoning and code. Check citation recall.'),
model('Google','Gemini Hydrogen',1.5,7.5,.075,1.5,'121111','General chat. Check multi-hop answers.'),
model('Mistral','Mistral Large 4',.7,2.1,.07,.7,'121212','Agentic coding. Validate domain language.','mistral-large-4-0'),
model('Mistral','Mistral Small 4',.15,.6,.15,.15,'111110','Compact generalist. Check tool sequences.','mistral-small-4-0-26-03'),
model('Mistral','Ministral 3B',.1,.1,.1,.1,'000000','Low output cost. Test accuracy on ambiguous inputs.','ministral-3-3b-25-12'),
...['peak','off-peak'].flatMap((slot,i)=>{
const f=i?0.5:1
return [model('DeepSeek','DeepSeek V4 Pro · '+slot,1.32*f,3.96*f,.044*f,1.32*f,'121111','Reasoning model. Rate depends on UTC schedule.'),
model('DeepSeek','DeepSeek Flash · '+slot,.3*f,1.2*f,.006*f,.3*f,'111010','Fast chat. Rate depends on UTC schedule.')]
}),
model('Groq','GPT-OSS 120B',.33,.71,.165,.33,'111111','Open weights. Check reasoning token usage.'),
model('Groq','Qwen 3.8 27B',.8,4,.8,.8,'111110','Preview model. Availability may change.'),
model('Groq','GPT-OSS 20B',.17,.36,.085,.17,'010000','Compact open weights. Test complex requests.')
]
export type Model=typeof models[number]
export const lookup=(name:string)=>models.find(m=>m.name===name)!
export const sample:Line={model:models[1].name,requests:120000,input:8000,output:500,task:tasks[0],quality:quality[1],prefix:60,batch:20}
