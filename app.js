const API="https://yuejian-lab-1218.pages.dev"
const embed=html=>window.photos?html.replace(/img\/\d+\.jpg/g,p=>window.photos[p]||p):html
const root=document.querySelector('#app'),box=document.querySelector('dialog')
const offline=window.participant
const demo=false,key='yuejian-online-v1'

const orders=['A0B1','B0A1','A1B0','B1A0']
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(label,action,css='')=>'<button type="button" class="'+css+'" onclick="'+action+'">'+label+'</button>'
const footer=(label,action,extra='')=>'<footer>'+extra+btn(label,action,'primary')+'</footer>'
const select=(name,title,opts)=>'<label>'+title+'<select required name="'+name+'"><option value="">请选择</option>'+opts.split('|').map(x=>'<option>'+x+'</option>').join('')+'</select></label>'
let state,r,task,pref,page,cat,scrollYBefore=0,observer
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function init(group,id){
 state={version:4,id,group,started:new Date().toISOString(),rounds:[],page:'welcome'}
 r=null;pref={};show('welcome')
}
function begin(){
 const i=state.rounds.length,order=orders[state.group]
 r={mode:order[i*2],task:+order[i*2+1],logs:[],submissions:[],ratings:[],viewed:{},start:Date.now()}
 state.rounds.push(r);task=tasks[r.task];pref={};r.initial=recommend(r.task,pref).map(x=>x.id);show('feed')
}
function log(event,value){r.logs.push({ms:Date.now()-r.start,page,event,value});save()}
function modal(html){box.innerHTML=embed(html)+btn('关闭','box.close()','secondary wide');box.showModal()}
function help(){log("taskHelp");modal('<h2>'+task.title+'</h2><p>'+task.desc+'</p><p class="sub">请按情境操作，浏览调整后的推荐。可以再次修改，也可以直接评价。</p>')}
function menu(){
 modal('<h2>悦荐 · 试玩</h2><p>试玩数据仅保存在本机。切换情境将重置试玩进度。</p>'+orders.map((o,i)=>btn((o[0]==='A'?'自主选择':'引导追问')+' · '+tasks[+o[1]].title,'box.close();preview('+i+')','secondary wide')).join('')+btn('体验完整流程','box.close();init(0,0)','link wide'))
}

box.addEventListener('cancel',e=>{if(page==='feed'&&!r.confirmed)e.preventDefault()})
function ack(){box.close();r.confirmed=true;log('confirmTask',r.task);show('feed')}
const snippets={
1:'他说，拿到剧本的第一晚，只读了最后一页。',5:'剧迷集合！你还记得第一次看到他的那场戏吗？',41:'先看车票上的站名，再决定在哪儿住。',45:'日落后别急着走，再等十分钟。',171:'一张纸分三栏：概念、例子、容易混的点。',179:'做题的时候再翻，比从第一页开始抄快多了。',168:'我起身去倒水，它已经替我写了两行。',125:'从绿道跑到湖边，刚好等到一场橘子海。'}
function cover(x,i){
 const title=x.title, words=snippets[x.id]||title
 const type=[5,171,179,191].includes(x.id)?'note':x.id===160?'chat':x.c===0||x.c===1||i%4===0?'photo':'plain'
 const photo='<img alt="" src="img/'+x.img+'.jpg">'
 const tile=type==='chat'?'<span>你家猫睡哪儿？</span>'+photo+'<span>我睡边上。</span>':type==='route'?'<b>出行手记</b><em>'+title+'</em><small>出发地　→　换乘　→　目的地</small>':type==='note'||type==='paper'?'<b>“</b><em>'+words+'</em><small>'+x.author+'</small>':photo+(type==='photo'?'<em>'+title.split(/[，｜]/)[0]+'</em>':'')
 return '<div class="cover '+type+' tone'+(x.id%5)+'" style="--ratio:'+([1.24,1.33,1.17,1.29,1.12,1.3][i%6])+'">'+tile+'</div>'
}
function card(x,i){
 return '<button class="post" data-post="'+x.id+'" onclick="openPost('+x.id+','+x.img+')">'+cover(x,i)+'<strong>'+x.title+'</strong><div class="by"><span><img alt="" src="img/'+[63,104,65,130,64,137,100,124,66,128,169,173,62,125,63,107,71,73][handles.indexOf(x.author)]+'.jpg">'+x.author+'</span><span>♡ '+x.likes+'</span></div></button>'
}
function openPost(id,img){
 const x={...pool[id],img};log('detail',id)
 modal(cover(x,0)+'<h2>'+x.title+'</h2><p>'+x.author+'　♡ '+x.likes+'</p><p class="accent">#'+categories[x.c]+'　#'+tags[x.c][x.t]+'</p>'+(r.submissions.length?'<p class="sub">调整「'+tags[x.c][x.t]+'」的推荐频率</p><div class="row">'+btn('想多看这类','quick('+id+',1)','secondary')+btn('减少这类','quick('+id+',-1)','secondary')+'</div>':''))
}
function feed(){
 const n=r.submissions.length,list=recommend(r.task,pref)
 return '<header><div class="logo">悦荐</div><b class="tab">推荐</b><div>'+(demo?btn('试玩','menu()'):'')+btn('任务','help()')+'</div></header>'+(r.undo?'<div class="info">已调整「'+tags[pool[r.undo.id].c][pool[r.undo.id].t]+'」'+btn('撤销','undoPost()','link')+'</div>':'')+'<div class="feed">'+[0,1].map(col=>'<div>'+list.map((x,i)=>i%2===col?card(x,i):'').join('')+'</div>').join('')+'</div><center class="sub">已经到底啦</center>'+footer(n?'完成本轮':'调整内容偏好',n?"gate('rate')":"gate('edit')",n?btn('再次调整','edit()','secondary'):'')
}
function edit(){
 r.draft={...pref};r.t0=Date.now();r.logStart=r.logs.length;cat=r.task;log('start',r.submissions.length);show('cats')
}
function back(){
 log('back')
 if(page==='cats'){delete r.draft;show('feed')}
 else if(page==='confirm'){cat=r.returnCat;show(r.returnPage)}
 else if(page==='minus')show('plus')
 else show('cats')
}
function change(i,v,c=cat){
 const k=c+'-'+i,old=r.draft[k]||0
 if(old===v&&['plus','minus'].includes(page))v=0
 if(v)r.draft[k]=v;else delete r.draft[k]
 log('choice',{k,old,v});show(page,true)
}
function pick(c){cat=c;log('category',c);show(r.mode==='A'?'direct':'plus')}
function reviewDraft(){
 r.returnPage=page;r.returnCat=cat;r.expanded=null;show('confirm')
}
function nextGuide(skip=false){
 if(skip)log('skip',{cat,step:page})
 if(page==='plus'&&chosen(1).length<8)show('minus')
 else reviewDraft()
}
function chosen(v,c=cat){return tagOrder(c).filter(i=>(r.draft[c+'-'+i]||0)===v)}
function names(v,c=cat){return chosen(v,c).map(i=>tags[c][i]).join('、')}
function lines(c){
 return tagOrder(c).map(i=>'<div class="line" data-i="'+i+'"><span>'+tags[c][i]+'</span>'+[-1,0,1].map(v=>btn(['减少','默认','增加'][v+1],'change('+i+','+v+','+c+')',(r.draft[c+'-'+i]||0)===v?v<0?'less':'pick':'')).join('')+'</div>').join('')
}
function summaryRows(c,editable){
 return [1,-1,0].map(v=>{
 const title=v===1?'多看':v===-1?'少看':'默认'
 const items=chosen(v,c)
 if(editable&&!items.length)return ''
 return '<div class="prefrow"><b>'+title+'</b><div>'+(editable&&v?items.map(i=>btn(tags[c][i]+' ×','change('+i+',0,'+c+')',v===1?'moretag':'lesstag')).join(''):names(v,c)||'无')+'</div></div>'
 }).join('')
}
function progress(n){
 return '<div class="steps"><b>悦荐助手</b><span>第 '+n+' 步 / 4</span></div><div class="track"><i style="width:'+n*25+'%"></i></div>'
}
function settings(){
 const a=r.mode==='A',d=r.draft,any=Object.keys(d).length>0
 let title='',body='',foot='',step=1
 if(page==='cats'){
 title=a?'内容偏好管理':'想调整哪方面的推荐？'
 body=(a?'':'<p class="sub">先选一个类别，接下来可以分别设置多看和少看的内容。</p>')+'<div class="chips">'+categories.map((x,i)=>btn(x+(Object.keys(d).some(k=>k.startsWith(i+'-'))?' ✓':''),'pick('+i+')')).join('')+'</div>'
 if(any)foot=footer('核对设置','reviewDraft()')
 }else if(page==='direct'){
 title=categories[cat];body=lines(cat);foot=footer('核对设置','reviewDraft()')
 }else if(page==='plus'||page==='minus'){
 const more=page==='plus',v=more?1:-1,selected=chosen(v).length
 step=more?2:3
 title=more?'你想多看哪些内容？':'哪些内容想少看一些？'
 const intro=more?'可以多选，再点一次就能取消。':names(1)?'你想多看「'+names(1)+'」。从剩余内容里选出想少看的吧。':'已保留原有推荐量，可以只选择想少看的内容。'
 body='<p class="guidehint"><b>'+categories[cat]+'</b> · '+intro+'</p><div class="chips">'+tagOrder(cat).filter(i=>more||d[cat+'-'+i]!==1).map(i=>{
 const old=d[cat+'-'+i]
 return '<button data-i="'+i+'" aria-pressed="'+(old===v)+'" class="'+(old===v?more?'pick':'less':'')+'" onclick="change('+i+','+v+')">'+(old===v?'✓ ':'')+tags[cat][i]+(old===-1&&more?' · 少看':'')+'</button>'
 }).join('')+'</div><section class="draft"><strong>当前偏好</strong><small>点 × 恢复默认</small>'+summaryRows(cat,true)+'</section>'
 const last=!more||selected===8
 foot=footer(selected?(last?'核对设置':'下一步'):'跳过此步','nextGuide('+!selected+')',btn('上一步','back()','secondary')+(!last?btn('直接核对','reviewDraft()','shortcut'):''))
 }else{
 step=4;title='核对偏好设置'
 body=categories.map((x,c)=>{
 if(c!==cat&&c!==r.expanded&&!Object.keys(d).some(k=>k.startsWith(c+'-')))return ''
 const open=r.expanded===c
 return '<section class="draft"><div class="row"><b>'+x+'</b>'+btn(open?'收起':'编辑','r.expanded='+(open?'null':c)+';show(page,true)','accent')+'</div>'+summaryRows(c,false)+(open?lines(c):'')+'</section>'
 }).join('')+'<p class="sub">其余类别保持默认。保存后可以再次调整。</p>'+btn('调整其他类别',"show('cats')",'link')
 foot=footer('保存并查看推荐','commit()',btn(a?'返回修改':'上一步','back()','secondary'))
 }
 return '<header>'+btn('‹ 返回','back()')+'<b>内容偏好</b>'+btn('任务说明','help()')+'</header><div class="pad prefs">'+(a?'':progress(step))+'<h1>'+title+'</h1>'+body+'</div>'+foot
}
function commit(source='settings'){
 delete r.undo
 pref={...r.draft};delete r.draft
 const goal=task.goal.map((t,i)=>[r.task+'-'+t,i<2?1:-1])
 const tp=goal.filter(([k,v])=>pref[k]===v).length,fp=Object.keys(pref).length-tp,fn=4-tp
 const logs=r.logs.slice(r.logStart)
 r.submissions.push({source,pref,ms:Date.now()-r.t0,clicks:logs.filter(x=>x.event==='click').length,backs:logs.filter(x=>x.event==='back').length,changes:logs.filter(x=>x.event==='choice'&&x.value.old&&x.value.old!==x.value.v).length,tp,fp,fn,f1:2*tp/(2*tp+fp+fn),success:!fp&&!fn,feed:recommend(r.task,pref).map(x=>x.id)})
 log('saved',r.submissions.length);show('feed');const tip=document.createElement('div');tip.className='toast';tip.textContent='✓ 内容偏好已更新';root.append(tip);setTimeout(()=>tip.remove(),1600)
}
function reset(){if(confirm('确认退出并清除本机未提交的记录？')){localStorage.removeItem(key);if(offline)init(offline.group,offline.id);else location.reload()}}
function show(p,keep=false){
 page=state.page=p;state.cat=cat;save();observer?.disconnect()
 const y=window.scrollY
 for(const t of timers.values())clearTimeout(t);timers.clear()
 const study=researchPages.includes(p)
 root.className=study?'study':''
 if(!keep)(state.timeline??=[]).push([Date.now(),p,state.rounds?.length])
 save()
 root.innerHTML=embed(study?renderStudy(p):p==='feed'?feed():settings())
 if(!demo&&!['done','pending'].includes(p))root.innerHTML+='<center>'+btn('退出并清除本机进度','reset()','sub')+'</center>'
 scrollTo(0,keep?y:0)
 if(p==='feed'){
 if(!r.confirmed){
 box.innerHTML='<span class="accent">第 '+state.rounds.length+' 轮 · 共两轮</span><h2 class="block">'+task.title+'</h2><p style="font-size:17px">'+task.desc+'</p><p class="sub">先逛一逛推荐页，再从底部调整内容偏好。需要时点右上角「任务」回看。</p>'+btn('知道了，开始浏览','ack()','primary wide')
 box.showModal();return
 }
 watch()

 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&r&&['cats','plus','minus','direct','confirm'].includes(page)&&!box.open)log('click',b.textContent)},true)
async function api(path,data){
 const res=await fetch(API+'/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(20000)})
 if(!res.ok)throw Error(res.status===423?'本次招募已暂停。':'连接失败，请检查网络后重试。')
 return res.json()
}
function applyForm(){
 const v=state.form.map(esc)
 fields.forEach((f,i)=>f[1]=v[i])
 q.splice(0,15,...v.slice(7,22));compare.splice(0,4,...v.slice(22,26));comments.splice(0,4,...v.slice(26))
}
let busy=false
async function consent(){
 if(busy)return
 if(!document.querySelector('#adult').checked||!document.querySelector('#agree').checked)return miss(document.querySelector('#consents'))
 busy=true
 state.ticket??=crypto.randomUUID();save()
 const button=root.querySelector('footer .primary')
 button.disabled=true;button.textContent='正在连接…'
 try{
 const info=await api('join',{ticket:state.ticket})
 if(info.done)return complete()
 Object.assign(state,info,{consent:new Date().toISOString()})
 applyForm();show('profile')
 }catch(e){modal('<p>'+esc(e.message)+'</p>')}
 finally{busy=false;button.disabled=false;button.textContent='同意并继续'}
}
function complete(){state={page:'done',rounds:[]};show('done')}
async function send(){
 show('pending')
 try{
 const {ticket,...answer}=state
 await api('submit',{ticket,answer});complete()
 }catch{show('retry')}
}
function boot(){
 try{state=JSON.parse(localStorage.getItem(key))}catch{}
 if(!state)return init(0,0)
 if(state.form)applyForm()
 r=state.rounds.at(-1);cat=state.cat
 if(r){task=tasks[r.task];pref=r.submissions.at(-1)?.pref||{};log('reload',state.page)}
 show(state.page==='pending'?'retry':state.page)
}
boot()
