const researchPages=['welcome','consent','profile','intro','rest','effort','s1','s2','s3','feedback','debrief','done','pending','retry']
const fields=[
['age','年龄段','18–20岁|21–25岁|26–35岁|36岁及以上'],
['gender','性别','男|女|其他|不愿透露'],
['education','学历阶段','高中及以下|专科|本科|硕士|博士|其他'],
['platforms','常用的内容推荐平台（可多选）','抖音|小红书|B站|快手|视频号|其他'],
['usage','每天使用这些平台的总时长','不足30分钟|30分钟至不足1小时|1至不足2小时|2至不足3小时|3小时及以上'],
['experience','使用推荐平台的时间','不足3个月|3个月至不足1年|1年至不足3年|3年及以上'],
['used','是否用过内容偏好调节功能？','经常使用|偶尔使用|知道但没用过|不知道该功能']]
const compare=['哪种方式更能帮你完整表达需求？','哪种方式操作起来更轻松？','哪种方式让你更能掌控推荐内容？','如果只能保留一种，你更希望保留哪种？']
const comments=['你作出上述选择的主要原因是什么？','有没有难以表达的需求？','推荐结果哪些地方与预期不同？','你希望怎样改进偏好设置？']
const q=['完成本轮内容偏好设置时，你投入了多少脑力？','该推荐系统允许我表达自己喜欢和不喜欢的内容。','我觉得向该系统说明自己喜欢和不喜欢的内容很容易。','当我喜欢或不喜欢某条推荐内容时，我能够很容易地将这一偏好告诉系统。','我觉得自己能够掌控个人兴趣偏好的修改过程。','该推荐系统允许我修改自己的兴趣偏好。','我觉得在该推荐系统中修改个人兴趣偏好很容易。','我很快就熟悉了该推荐系统的使用方法。','我能够很容易地找到系统推荐给我的内容。','系统推荐给我的内容符合本轮任务中描述的兴趣偏好。','系统推荐给我的内容是多样化的。','总体而言，我对刚才使用的推荐系统感到满意。','我愿意再次使用该推荐系统。','我愿意经常使用该推荐系统。','我愿意向朋友介绍该推荐系统。']
const stages=['effort','s1','s2','s3']
function options(name,title,values,target='profile',multi=false){
 const val=state[target]?.[name]
 return '<fieldset id="field-'+name+'"><legend>'+title+'</legend>'+values.split('|').map(x=>'<label class="opt"><input name="'+name+'" type="'+(multi?'checkbox':'radio')+'" value="'+x+'" '+((multi?val?.includes(x):val===x)?'checked':'')+' onchange="recordField(this,\''+target+'\')">'+x+'</label>').join('')+'</fieldset>'
}
function recordField(el,t){
 const a=state[t]??={}
 a[el.name]=el.type==='checkbox'?[...document.getElementsByName(el.name)].filter(x=>x.checked).map(x=>x.value):el.value
 save()
}
function miss(el){el.scrollIntoView({block:'center'});el.classList.add('invalid');el.querySelector('input,textarea,button')?.focus({preventScroll:true})}
function validate(t,names,p){
 for(const name of names)if(!state[t]?.[name]?.length||!String(state[t][name]).trim())return miss(document.getElementById('field-'+name))
 show(p)
}
function renderStudy(p){
 const forward=(label,to,prev)=>footer(label,"show('"+to+"')",prev?btn('上一步',"show('"+prev+"')",'secondary'):'')
 const wrap=(title,body,foot,section='武汉大学 · 信息管理学院',progress=0)=>'<div class="paperwork"><div class="school">'+section+'</div>'+(progress?'<progress max="100" value="'+progress+'"></progress>':'')+'<h1>'+title+'</h1>'+body+'</div>'+foot
 if(p==='welcome')return wrap('短视频平台内容推荐<br>与交互体验研究','<div class="scene"><i></i><i></i><i></i></div><p>欢迎参加人机交互课程研究。我们想了解你平时怎样浏览推荐内容、调整兴趣偏好。</p><p>你将体验两种设置方式，并在每轮结束后分享感受。请在方便专心操作的环境中独立完成。</p><div class="facts">约 15 分钟　·　两轮体验　·　自愿参加</div><a class="staff" href="https://yuejian-lab-1218.pages.dev/admin">研究管理</a><div></div>'+(demo?btn('直接体验自主选择','preview(0)','link')+btn('直接体验引导追问','preview(1)','link'):''),forward('阅读参与须知','consent'))
 if(p==='consent')return wrap('研究参与须知','<h3>参与内容</h3><p>图文与互动数据由研究者预先编排。这里的操作不会影响真实平台账号。</p><h3>记录与使用</h3><p>仅为课程研究记录基本信息、页面停留与切换、点击、偏好、推荐列表和问卷回答。使用参与编号，请勿填写姓名、学号或联系方式。</p><h3>自愿参与</h3><p>提交前可随时退出并清除本机进度。'+(offline?'完成后请下载记录并发回研究者。':demo?'当前为试玩，数据不会上传。':'同意后系统自动分配实验顺序。答卷提交前仅保存在本机，提交后由研究者通过 Cloudflare 数据库接收，数据可能存储在境外。')+'</p><div id="consents"><label class="opt"><input type="checkbox" id="adult">我已年满18周岁</label><label class="opt"><input type="checkbox" id="agree">我已阅读并自愿参加本研究</label></div>',footer('同意并继续','consent()',btn('返回',"show('welcome')",'secondary')))
 if(p==='profile')return wrap('基本信息',fields.map(([name,title,v],i)=>options(name,(i+1)+'．'+title,v,'profile',i===3)).join(''),footer('下一步',"validate('profile',fields.map(x=>x[0]),'intro')"),'准备阶段 · 个人情况',10)
 if(p==='intro')return wrap('每轮需要做什么？','<ol>'+['阅读情境，记住想多看和少看的内容。','浏览至少 8 条推荐，点右上角「任务」可回顾情境。','按正常习惯调整偏好，不需要抢时间。','保存后再浏览至少 8 条，按需修改，也可以点开笔记反馈。','根据刚才的体验独立评分。'].map(x=>'<li>'+x+'</li>').join('')+'</ol><p>两轮互相独立。请保持网页打开，避免中途切换设备。</p>',footer('开始第一轮','begin()',btn('上一步',"show('profile')",'secondary')),'准备阶段 · 操作说明',16)
 if(p==='rest')return wrap('第一轮已完成','<p>接下来会换一个生活情境和一种设置方式，上一轮的偏好不会保留。</p><p>可以稍作休息，准备好后再继续。</p>',footer('开始第二轮','begin()'),'体验进度 · 1 / 2',52)
 if(stages.includes(p)){
 const j=stages.indexOf(p),ids=[[0],[1,2,3,4,5,6],[7,8,9,10],[11,12,13,14]][j]
 return wrap(j?'本轮体验评价 · '+j+'/3':'本轮心理努力',(j?'<p class="sub">请以任务中的兴趣为准，设想这个平台可供日常使用。</p><div class="anchors">1 非常不同意　 3 中立　 5 非常同意</div>':'')+ids.map(i=>'<section class="block" id="q'+i+'">'+(i?i+'．':'')+q[i]+'<div class="'+(i?'scale':'effort')+'">'+Array.from({length:i?5:9},(_,k)=>btn(i?k+1:k+1+'　'+['极少','很少','少','较少','中等','较多','多','很多','极多'][k],'rate('+i+','+(k+1)+')',r.ratings[i]===k+1?'pick':'')).join('')+'</div></section>').join(''),footer(j===3?'完成本轮评价':'下一页','advance('+j+')',j?btn('上一页',"show('"+stages[j-1]+"')",'secondary'):''),'第 '+state.rounds.length+' 轮 · 使用感受',28+(state.rounds.length-1)*37+j*6)
 }
 if(p==='feedback')return wrap('回顾两轮体验','<div class="thumbs">'+state.rounds.map((x,i)=>'<div><img src="img/'+((x.mode==='A'?900:901)+2*x.task)+'.jpg" alt="设置界面缩略图">第 '+(i+1)+' 轮 · '+tasks[x.task].title+'</div>').join('')+'</div>'+compare.map((x,i)=>options(i===3?'prefer':'f'+i,x,'第一轮|第二轮|没有明显差异','feedback')).join('')+comments.map((x,i)=>'<label id="field-comment'+i+'">'+x+(i?'（选填）':'（必填）')+'<textarea name="comment'+i+'" maxlength="800" oninput="recordField(this,\'feedback\')">'+esc(state.feedback?.['comment'+i])+'</textarea></label>').join(''),footer('下一步',"validate('feedback',['f0','f1','f2','prefer','comment0'],'debrief')"),'综合评价',90)
 if(p==='debrief')return wrap('感谢你的参与','<p>你体验了自主选择式和引导式两种内容偏好设置方式。我们将比较两者在表达准确性、操作负担和控制感方面的差异。</p><p>请确认已完成两轮体验和问卷。</p>',footer(offline||demo?'生成实验记录':'确认并提交数据','finish()',btn('返回',"show('feedback')",'secondary')),'研究说明',98)
 return wrap(p==='pending'?'正在提交…':p==='retry'?'尚未确认收到记录':demo?'试玩完成':offline?'最后一步，发回记录':'提交成功，感谢参与！',''+(offline?'<p>请下载 Yuejian-'+state.id+'.json，并原样发送给研究者。文件不会自动上传。</p>':p==='retry'?'<p>请保留当前页面并重试，答卷已暂存于本机。</p>':p==='done'&&!demo?'<p>数据已保存，现在可以关闭页面。</p>':'')+(p==='retry'?btn('重试','send()','primary wide'):'')+(offline||demo?btn('下载本次记录','download()','primary wide'):'')+(demo?btn('重新体验','init(0,0)','secondary wide'):''),'')
}
function preview(g){state.group=g;state.rounds=[];begin()}
function rate(i,v){r.ratings[i]=v;save();show(page,true)}
function advance(j){
 const missing=[[0],[1,2,3,4,5,6],[7,8,9,10],[11,12,13,14]][j].find(i=>!r.ratings[i])
 if(missing!==undefined)return miss(document.getElementById('q'+missing))
 if(j<3)return show(stages[j+1])
 r.end=Date.now();r.uniform=new Set(r.ratings.slice(1)).size===1;show(state.rounds.length===1?'rest':'feedback')
}
function finish(){state.finished=new Date().toISOString();send()}
let timers=new Map()
function viewed(){return r.submissions.length?new Set(Object.entries(r.viewed).filter(([n])=>+n>0).flatMap(([,a])=>a)).size:(r.viewed[0]?.length||0)}
function gate(action){
 if(viewed()<8)return modal('<h2>再逛一会儿</h2><p>已浏览 '+viewed()+' / 8 条。往下滑动看看其他内容，每张停留半秒即可。</p>')
 if(action==='edit')edit();else show('effort')
}
function watch(){
 const current=r,n=r.submissions.length
 observer=new IntersectionObserver(entries=>{for(const e of entries){
 clearTimeout(timers.get(e.target))
 if(e.intersectionRatio>=.5)timers.set(e.target,setTimeout(()=>{
 if(document.hidden||box.open||page!=='feed'||current!==r||r.submissions.length!==n)return
 const a=r.viewed[n]??=[],id=+e.target.dataset.post
 if(!a.includes(id)){a.push(id);log('view',id)}
 },500))
 }},{threshold:[0,.5],rootMargin:'-56px 0px -80px 0px'})
 document.querySelectorAll('.post').forEach(x=>observer.observe(x))
}
function quick(id,v){
 const k=pool[id].key,old=pref[k]||0
 r.t0=Date.now();r.logStart=r.logs.length;r.draft={...pref}
 if(v)r.draft[k]=v;else delete r.draft[k]
 log('choice',{k,old,v,id});box.close();commit('post')
 r.undo={id,old};show('feed')
}
function undoPost(){
 const {id,old}=r.undo;quick(id,old);delete r.undo;show('feed')
}
document.addEventListener('visibilitychange',()=>{
 if(!state||state.page==='done')return
 ;(state.visibility??=[]).push([Date.now(),document.hidden,page])
 if(page==='feed'&&r.confirmed&&!document.hidden){observer?.disconnect();watch()}
 save()
})
document.querySelector('dialog').addEventListener('close',()=>{if(page==='feed'&&r.confirmed&&!box.open){observer?.disconnect();watch()}})

