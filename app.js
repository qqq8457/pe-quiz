  function __fromB64(s){var bin=atob(s),bytes=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new TextDecoder("utf-8").decode(bytes);}
(function(){
"use strict";
var META = {"title":"电力电子技术·期末考","key":"power-electronics-final-2026","fileBase":"电力电子技术期末刷题","source":"课堂投屏照片整理（含单选10、判断22、填空/计算24、简答6，共62题）"};
var BANK = JSON.parse(__fromB64(window.BANK_B64||""));
BANK.forEach(function(q){q.topic=q.topic||"其他";});
var TYPE_NAME={single:"单选",multi:"多选",blank:"填空",calc:"计算",short:"简答"};
function isJudgeQ(q){return q.type==="single"&&q.opts&&q.opts.length===2&&/^正确/.test(q.opts[0]);}
function typeLabel(q){return isJudgeQ(q)?"判断":TYPE_NAME[q.type];}
function cramLabel(q){return isJudgeQ(q)?"判断":(q.q.indexOf("【计算")===0?"计算":(q.q.indexOf("【填空")===0?"填空":TYPE_NAME[q.type]));}
var LETTERS="ABCDEFGH";
var KEY="quizbank_v1:"+(META.key||"default");
function byId(id){for(var i=0;i<BANK.length;i++) if(BANK[i].id===id) return BANK[i];return null;}
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function norm(s){return String(s==null?"":s).trim().toLowerCase().replace(/\s+/g,"").replace(/[，。；：、,.;:!?！？"'“”‘’（）()\[\]【】]/g,"").replace(/＋/g,"+").replace(/－/g,"-");}
function clone(o){return JSON.parse(JSON.stringify(o));}
function toast(msg){var t=$("toast");t.textContent=msg;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("on");},2200);}
var DIAGRAMS = {}; (function(){var m=window.DIAGRAMS_B64||{};for(var k in m)DIAGRAMS[k]=__fromB64(m[k]);})();
var S=load();
var drillHist=[], drillIdx=-1, currentDrill=null, drillAnswered=false;
function validPaper(p){
if(!p||typeof p.no!=="number"||!Array.isArray(p.ids)||!p.ids.length) return false;
if(!p.orders||!p.answers||!p.results||p.submitted==null) return false;
for(var i=0;i<p.ids.length;i++){
var id=p.ids[i];
if(!byId(id)||!p.orders[id]||!p.answers[id]) return false;
}
return true;
}
function defaultState(){
return {v:3,view:"drill",rec:{},paperNo:0,paper:null,onlyWrong:false,
favorites:{},notes:{},topicFilter:"",
prefs:{expanded:true,font:"m",timer:true},
lastAnswers:{},stats:{answered:0,scoreSum:0,timeMs:0,timed:0}};
}
function load(){
try{
var raw=localStorage.getItem(KEY); if(!raw) return defaultState();
var d=JSON.parse(raw); if(!d||(d.v!==1&&d.v!==2&&d.v!==3)) return defaultState();
var legacy=d.v<3;
var s=defaultState();
s.view=(d.view==="drill"||d.view==="cram")?d.view:"paper";
s.rec=d.rec||{};
s.paperNo=d.paperNo||0;
s.paper=(d.v>=2&&validPaper(d.paper))?d.paper:null;
s.onlyWrong=!!d.onlyWrong;
s.favorites=d.favorites||{};
s.notes=d.notes||{};
s.topicFilter=d.topicFilter||"";
s.prefs=Object.assign({expanded:true,font:"m",timer:true},d.prefs||{});
if(legacy) s.prefs.expanded=true;
s.lastAnswers=d.lastAnswers||{};
s.stats=Object.assign({answered:0,scoreSum:0,timeMs:0,timed:0},d.stats||{});
return s;
}catch(e){return defaultState();}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function rec(id){
if(!S.rec[id]) S.rec[id]={seen:0,right:0,wrong:0,streak:0,mastered:false,timeMs:0,attempts:0,lastScore:null};
var r=S.rec[id];
if(r.mastered==null) r.mastered=false;
if(r.timeMs==null) r.timeMs=0;
if(r.attempts==null) r.attempts=0;
return r;
}
function applyResult(id, score){
var r=rec(id); r.seen++; r.attempts++; r.lastScore=score;
if(score>=0.999){ r.right++; r.streak++; if(r.streak>=2) r.mastered=true; }
else { r.wrong++; r.streak=0; r.mastered=false; }
}
function isFav(id){return !!S.favorites[id];}
function toggleFav(id){ if(isFav(id)) delete S.favorites[id]; else S.favorites[id]=true; save(); }
function favIds(){var out=[];BANK.forEach(function(q){if(isFav(q.id))out.push(q.id);});return out;}
function noteOf(id){return S.notes[id]||"";}
function setNote(id,v){if(String(v||"").trim())S.notes[id]=v;else delete S.notes[id];save();}
function fmtClock(ms){var s=Math.max(0,Math.round(ms/1000));var m=Math.floor(s/60);var r=s%60;return (m<10?"0":"")+m+":"+(r<10?"0":"")+r;}
function currentTimerMs(){
if(S.view==="paper"&&S.paper){
return S.paper.submitted?(S.paper.durationMs||0):(Date.now()-(S.paper.startedAt||Date.now()));
}
if(S.view==="drill"){
var e=drillEntry();
if(e) return e.result?(e.elapsed||0):(Date.now()-(e.startedAt||Date.now()));
}
return 0;
}
function paintSideTimer(){
var el=$("sideTimer"); if(!el) return;
el.textContent=S.prefs.timer?fmtClock(currentTimerMs()):"—";
}
function avgTime(){var total=0,n=0;BANK.forEach(function(q){var r=rec(q.id);if(r.attempts){total+=r.timeMs;n+=r.attempts;}});return n?Math.round(total/n/1000):0;}
function applyPrefs(){
document.body.classList.remove("fs-s","fs-l");
if(S.prefs.font==="s") document.body.classList.add("fs-s");
if(S.prefs.font==="l") document.body.classList.add("fs-l");
$("expToggle").textContent=S.prefs.expanded?"展开":"收起";
$("fontSel").value=S.prefs.font;
$("timerToggle").textContent=S.prefs.timer?"开启":"关闭";
paintSideTimer();
}
function orderFor(q){
if(!q.opts) return null;
var base=[]; for(var i=0;i<q.opts.length;i++) base.push(i);
var out;
do{ out=shuffle(base.slice()); }while(q.opts.length>1 && out.every(function(v,i){return v===i;}));
return out;
}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function correctSet(q,order){
if(q.type==="multi") return q.ans.map(function(i){return order.indexOf(i);});
return [order.indexOf(q.ans)];
}
function emptyAnswer(q){
if(q.type==="multi") return [];
if(q.type==="blank") return q.blanks.map(function(){return "";}); 
if(q.type==="calc") return {value:"",steps:""};
if(q.type==="short") return {text:"",self:[]};
return null;
}
function isAnswered(q,a){
if(a==null) return false;
if(q.type==="single") return typeof a==="number";
if(q.type==="multi") return a.length>0;
if(q.type==="blank") return a.some(function(v){return String(v||"").trim();});
if(q.type==="calc") return String(a.value||"").trim()||String(a.steps||"").trim();
if(q.type==="short") return String(a.text||"").trim().length>0;
return false;
}
function partHits(q,a){
var hits=[];
if(q.type==="blank"){
q.blanks.forEach(function(b,i){ hits.push(acceptHit(a[i],b.accept)); });
}else if(q.type==="calc"){
q.steps.forEach(function(st){ hits.push(textHit(a.steps,st.accept)); });
}else if(q.type==="short"){
q.points.forEach(function(pt){ hits.push(textHit(a.text,pt.accept)); });
}
return hits;
}
function acceptHit(value,list){
var v=norm(value); if(!v) return false;
for(var i=0;i<list.length;i++){ var x=norm(list[i]); if(!x) continue;
if(v===x || v.indexOf(x)>=0 || x.indexOf(v)>=0 && v.length>=2) return true; }
return false;
}
function textHit(text,list){
var t=norm(text); if(!t) return false;
for(var i=0;i<list.length;i++){ if(t.indexOf(norm(list[i]))>=0) return true; }
return false;
}
function grade(q,order,a){
if(!isAnswered(q,a)) return {score:0,empty:true};
if(q.type==="single"){
var cd=order.indexOf(q.ans), ok=a===cd;
return {score:ok?1:0, ok:ok, correct:cd, chosen:a};
}
if(q.type==="multi"){
var corr=correctSet(q,order);
var picked=a.slice(), hit=0, wrong=0;
picked.forEach(function(p){ if(corr.indexOf(p)>=0) hit++; else wrong++; });
var score=Math.max(0,(hit-wrong)/corr.length);
score=Math.min(1,score);
return {score:score,ok:score===1,correct:corr,chosen:picked,missed:corr.filter(function(p){return picked.indexOf(p)<0;}),extra:picked.filter(function(p){return corr.indexOf(p)<0;})};
}
if(q.type==="blank"){
var hits=partHits(q,a), n=hits.length, m=hits.filter(Boolean).length;
return {score:m/n,ok:m===n,hits:hits,correct:q.blanks.map(function(b){return b.accept[0];})};
}
if(q.type==="calc"){
var raw=String(a.value||"").replace(/[^0-9eE+\-.]/g,"");
var val=raw?Number(raw):NaN;
var tol=q.tolerance&&q.tolerance.abs!=null?q.tolerance.abs:Math.max(0.01,Math.abs(q.answer)*0.01);
var valueOk=isFinite(val)&&Math.abs(val-q.answer)<=tol;
var hits=partHits(q,a), totalW=0, gotW=0;
q.steps.forEach(function(st,i){ var w=st.weight||1; totalW+=w; if(hits[i]) gotW+=w; });
var stepScore=totalW?gotW/totalW:0;
var score=q.steps.length?0.6*(valueOk?1:0)+0.4*stepScore:(valueOk?1:0);
return {score:score,ok:valueOk&&stepScore===1,valueOk:valueOk,value:val,tol:tol,hits:hits,stepScore:stepScore,correct:q.answer};
}
if(q.type==="short"){
var hits=partHits(q,a), total=0, auto=0, selfW=0;
q.points.forEach(function(pt,i){ var w=pt.weight||1; total+=w; if(hits[i]) auto+=w; if((a.self||[]).indexOf(i)>=0) selfW+=w; });
var got=Math.min(total,auto+ (selfW?Math.min(selfW,total-auto):0));
var score=total?got/total:0;
return {score:score,ok:score>=0.8,auto:auto,selfW:selfW,total:total,hits:hits,missing:q.points.map(function(pt,i){return hits[i]?null:i;}).filter(function(x){return x!=null;})};
}
return {score:0};
}
function newPaper(ids){
S.paper={
no:(S.paperNo||0)+1,
ids:ids||BANK.map(function(q){return q.id;}),
orders:{},answers:{},results:{},submitted:false,total:0,
filterFull:false,startedAt:Date.now(),durationMs:0
};
S.paperNo=S.paper.no;
S.paper.ids.forEach(function(id){S.paper.orders[id]=orderFor(byId(id));S.paper.answers[id]=emptyAnswer(byId(id));});
save();
renderPaper();
}
function ensurePaper(){
if(!validPaper(S.paper)){ S.paper=null; newPaper(); }
}
function paperDone(){var p=S.paper,c=0;p.ids.forEach(function(id){if(isAnswered(byId(id),p.answers[id]))c++;});return c;}
function paperScore(){var p=S.paper,total=0;p.ids.forEach(function(id){var r=p.results[id];if(r) total+=r.score;});return p.ids.length?Math.round(total*100/p.ids.length):0;}
function renderPaper(){
var p=S.paper;
$("paperTitle").textContent="第 "+p.no+" 套 · 混合题型 · "+p.ids.length+" 题"+(p.filterFull?" · 只看未满分":"");
var list=[];
p.ids.forEach(function(id,k){
var q=byId(id), order=p.orders[id], a=p.answers[id], res=p.results[id];
if(p.filterFull && res && res.score>=0.999) return;
list.push(paperCard(q,order,a,res,p.submitted,k));
});
$("paperList").innerHTML=list.join("") || '<p class="empty">这一套没有需要再看的部分，关掉筛选或重新开一套。</p>';
bindPaperEvents();
updatePaperStats();
renderNav();
$("submitPaper").disabled=p.submitted;
$("submitPaper").textContent=p.submitted?"已提交":"提交试卷";
$("filterFull").textContent=p.filterFull?"显示全部":"只看错题/部分分";
}
function paperCard(q,order,a,res,submitted,k){
var h=[];
h.push('<article class="q" data-id="'+q.id+'" id="pq-'+q.id+'">');
h.push('<div class="qhead"><span class="no">第 '+(k+1)+' 题</span><span class="tag">编号 '+q.id+'</span><span class="tag type">'+typeLabel(q)+'</span><span class="tag">'+esc(q.topic||"")+'</span>');
if(res) h.push('<span class="tag">'+Math.round(res.score*100)+'%</span>');
h.push('<button class="star'+(isFav(q.id)?"":" off")+'" type="button" data-fav="'+q.id+'" title="收藏">'+(isFav(q.id)?"★":"☆")+'</button>');
h.push('</div>');
if(q.type!=="blank") h.push('<p class="qtext">'+formatQText(q)+'</p>');
h.push(questionInputs(q,order,a,submitted));
if(res) h.push(resultHtml(q,order,a,res));
h.push('<textarea class="note" data-note="'+q.id+'" placeholder="这题笔记（可选，随导出保存）">'+esc(noteOf(q.id))+'</textarea>');
h.push('</article>');
return h.join("");
}
function formatQText(q){
if(q.type!=="blank") return esc(q.q);
var parts=q.q.split(/\{\{\d+\}\}/);
return esc(parts[0]||"")+" …";
}
function questionInputs(q,order,a,disabled){
var h=[], d=disabled?" disabled":"";
if(q.type==="single"||q.type==="multi"){
var corr=order?correctSet(q,order):[];
order.forEach(function(orig,pos){
var cls="opt";
if(a!=null&&(q.type==="single"?a===pos:a.indexOf(pos)>=0)) cls+=" sel";
if(disabled&&corr.indexOf(pos)>=0) cls+=" correct";
else if(disabled&&a&&(q.type==="single"?a===pos:a.indexOf(pos)>=0)&&corr.indexOf(pos)<0) cls+=" wrong";
h.push('<button type="button" class="'+cls+'" data-pos="'+pos+'"'+d+'><span class="l">'+LETTERS[pos]+'</span><span>'+esc(q.opts[orig])+'</span></button>');
});
return '<div class="opts" data-id="'+q.id+'">'+h.join("")+'</div>';
}
if(q.type==="blank"){
var parts=q.q.split(/\{\{\d+\}\}/), out="";
for(var i=0;i<parts.length;i++){
out+=esc(parts[i]);
if(i<q.blanks.length){
var v=a&&a[i]?a[i]:"";
out+='<input type="text" data-blank="'+i+'" value="'+esc(v)+'"'+(disabled?" disabled":"")+' placeholder="填这里">';
}
}
return '<div class="blankline" data-id="'+q.id+'">'+out+'</div>';
}
if(q.type==="calc"){
var av=a&&a.value?a.value:"", as=a&&a.steps?a.steps:"";
return '<div data-id="'+q.id+'"><div class="calcrow"><input type="text" inputmode="decimal" data-calc="value" value="'+esc(av)+'" placeholder="数值"'+(disabled?" disabled":"")+'><span class="unit">'+esc(q.unit||"")+'</span><span class="hint" style="margin:0">容差 ±'+(q.tolerance&&q.tolerance.abs!=null?q.tolerance.abs:"1%")+'</span></div>'+
'<div class="hint">步骤（写公式或关键中间量，便于判断完整性）</div><textarea class="steps" data-calc="steps"'+(disabled?" disabled":"")+'>'+esc(as)+'</textarea></div>';
}
if(q.type==="short"){
var t=a&&a.text?a.text:"";
return '<div data-id="'+q.id+'"><textarea class="short" data-short="text" placeholder="可打字写关键词；不会就点下方「看答案背题」直接看答案"'+(disabled?" disabled":"")+'>'+esc(t)+'</textarea><div class="hint">提交后按采分点给覆盖度，可自评补点，也可导出给 AI 复核。</div></div>';
}
return "";
}
function resultHtml(q,order,a,res,idAttr){
if(!res) return "";
var empty=!!res.empty;
var score=empty?0:res.score;
var pct=Math.round(score*100), cls=empty?" bad":(score>=0.8?"":(score>=0.4?" warn":" bad"));
var h=['<div class="fb'+cls+'"'+(idAttr?' id="'+idAttr+'"':'')+'>'];
h.push('<div><span class="scorebig">'+pct+'%</span>'+(empty?"未作答":(score>=0.999?"完整/正确":(score>=0.8?"基本完整":(score>0?"部分完成":"未完成"))))+'</div>');
if(empty) h.push('<div class="line note">这题没有填写，按 0 分计。</div>');
if(q.type==="single"){
var cd=res.correct!=null?res.correct:order.indexOf(q.ans);
h.push('<div class="line">正确答案：<b>'+LETTERS[cd]+". "+esc(q.opts[order[cd]])+'</b></div>');
if(!empty&&!res.ok&&typeof res.chosen==="number") h.push('<div class="line note">你选了 '+LETTERS[res.chosen]+". "+esc(q.opts[order[res.chosen]])+'</div>');
}
if(q.type==="multi"){
var corr=res.correct||correctSet(q,order), chosen=res.chosen||[];
h.push('<div class="line">正确项：<b>'+corr.map(function(p){return LETTERS[p];}).join(" ")+'</b>'+(empty?"":"；你选了：'+chosen.map(function(p){return LETTERS[p];}).join(" "))+'</div>');
if(!empty&&res.missed&&res.missed.length) h.push('<div class="line note">漏选：'+res.missed.map(function(p){return LETTERS[p];}).join(" ")+'</div>');
if(!empty&&res.extra&&res.extra.length) h.push('<div class="line note">错选：'+res.extra.map(function(p){return LETTERS[p];}).join(" ")+'（已扣分）</div>');
}
if(q.type==="blank"){
h.push('<div class="line">标准答案：<b>'+q.blanks.map(function(b,i){return (i+1)+". "+esc(b.accept[0]);}).join("；")+'</b></div>');
if(!empty) h.push('<div class="line note">逐空：'+res.hits.map(function(ok,i){return (i+1)+" "+(ok?"✓":"✗");}).join(" · ")+'</div>');
}
if(q.type==="calc"){
if(empty) h.push('<div class="line">标准答案：<b>'+q.answer+' '+esc(q.unit||"")+'</b></div>');
else{
h.push('<div class="line">数值：'+(res.valueOk?"✓":"✗")+'（你填 '+esc(a.value||"—")+'，标准 <b>'+q.answer+' '+esc(q.unit||"")+'</b>，容差 ±'+res.tol+'）</div>');
if(q.steps&&q.steps.length){
h.push('<div class="line">步骤覆盖：'+Math.round(res.stepScore*100)+'%</div>');
h.push('<ul class="points">'+q.steps.map(function(st,i){return '<li class="'+(res.hits[i]?"hit":"miss")+'"><span class="dot">'+(res.hits[i]?"✓":"·")+'</span><span>'+esc(st.label)+'</span></li>';}).join("")+'</ul>');
}
}
}
if(q.type==="short"){
var pts=q.points||[];
var hits=res.hits||pts.map(function(){return false;});
var selfArr=a&&a.self?a.self:[];
var total=0,auto=0;
pts.forEach(function(pt,i){var w=pt.weight||1;total+=w;if(hits[i])auto+=w;});
var autoPct=total?Math.round(auto/total*100):0;
h.push('<div class="line">采分点覆盖：自动 '+autoPct+'% · 计自评后 <b>'+pct+'%</b></div>');
h.push('<ul class="points">'+pts.map(function(pt,i){var hit=hits[i],self=selfArr.indexOf(i)>=0;return '<li class="'+(hit?"hit":(self?"hit":"miss"))+'"><span class="dot">'+(hit?"✓":(self?"✓":"·"))+'</span><span>'+esc(pt.text)+(self&&!hit?' <em style="color:var(--blue);font-style:normal">（自评）</em>':'')+'</span></li>';}).join("")+'</ul>');
var missing=res.missing!=null?res.missing:pts.map(function(_,i){return i;}).filter(function(i){return !hits[i]&&selfArr.indexOf(i)<0;});
if(missing&&missing.length) h.push('<div class="line note">未覆盖：'+missing.map(function(i){return "第"+(i+1)+"点";}).join("、")+'</div>');
if(!empty){
var openIdx=[];
pts.forEach(function(pt,i){ if(!hits[i] && selfArr.indexOf(i)<0) openIdx.push(i); });
if(openIdx.length) h.push('<div class="selfcheck"><div class="hint">补点：你实际写了、但关键词没命中的要点，勾上后重新计分。</div>'+openIdx.map(function(i){return '<label><input type="checkbox" data-self="'+i+'"> '+esc(pts[i].text)+'</label>';}).join("")+'</div>');
}
}
if(q.ref) h.push('<details class="ref" open><summary>参考答案</summary><div>'+esc(q.ref)+'</div></details>');
if(q.exp) h.push('<details class="exp"'+(S.prefs.expanded?" open":"")+'><summary>解析</summary><div class="expbody">'+esc(q.exp)+'</div></details>');
if(typeof DIAGRAMS!=="undefined"&&DIAGRAMS[String(q.id)]) h.push('<div class="diagram-outer"><div class="line" style="font-weight:700;margin-top:8px">电路图参考（照着画）：</div>'+DIAGRAMS[String(q.id)]+'</div>');
h.push('</div>');
return h.join("");
}
function bindPaperEvents(){
var p=S.paper;
document.querySelectorAll("#paperList [data-fav]").forEach(function(btn){
btn.addEventListener("click",function(){ toggleFav(Number(btn.dataset.fav)); renderPaper(); });
});
document.querySelectorAll("#paperList textarea[data-note]").forEach(function(tx){
tx.addEventListener("input",function(){ setNote(Number(tx.dataset.note),tx.value); });
});
document.querySelectorAll("#paperList .opt").forEach(function(btn){
btn.addEventListener("click",function(){
if(p.submitted) return;
var card=btn.closest(".q"), id=Number(card.dataset.id), q=byId(id);
var pos=Number(btn.dataset.pos), a=p.answers[id];
if(q.type==="single"){ p.answers[id]=pos; }
else { var arr=a.slice(); var k=arr.indexOf(pos); if(k>=0) arr.splice(k,1); else arr.push(pos); p.answers[id]=arr; }
save(); renderPaper();
});
});
document.querySelectorAll("#paperList input[data-blank]").forEach(function(inp){
inp.addEventListener("input",function(){
var card=inp.closest(".q"), id=Number(card.dataset.id), i=Number(inp.dataset.blank);
p.answers[id][i]=inp.value; save(); updatePaperStats();
});
});
document.querySelectorAll("#paperList input[data-calc],#paperList textarea[data-calc]").forEach(function(inp){
inp.addEventListener("input",function(){
var card=inp.closest(".q"), id=Number(card.dataset.id);
var key=inp.dataset.calc; if(!p.answers[id]||typeof p.answers[id]!=="object"||Array.isArray(p.answers[id])) p.answers[id]={value:"",steps:""};
p.answers[id][key]=inp.value; save(); updatePaperStats();
});
});
document.querySelectorAll("#paperList textarea[data-short]").forEach(function(tx){
tx.addEventListener("input",function(){
var card=tx.closest(".q"), id=Number(card.dataset.id);
if(typeof p.answers[id]!=="object"||Array.isArray(p.answers[id])) p.answers[id]={text:"",self:[]};
p.answers[id].text=tx.value; save(); updatePaperStats();
});
});
document.querySelectorAll("#paperList input[data-self]").forEach(function(cb){
cb.addEventListener("change",function(){
if(!p.submitted) return;
var card=cb.closest(".q"), id=Number(card.dataset.id), q=byId(id);
var i=Number(cb.dataset.self), a=p.answers[id]; a.self=a.self||[];
var k=a.self.indexOf(i); if(k>=0) a.self.splice(k,1); else a.self.push(i);
p.results[id]=grade(q,p.orders[id],a);
save(); renderPaper();
});
});
}
function updatePaperStats(){
var p=S.paper, done=paperDone(), full=0, part=0;
p.ids.forEach(function(id){var r=p.results[id];if(r){if(r.score>=0.999)full++;else if(r.score>0)part++;}});
$("pDone").textContent=done+"/"+p.ids.length;
$("pFull").textContent=full; $("pPart").textContent=part;
$("pScore").textContent=p.submitted?paperScore():"—";
$("barInfo").innerHTML="已答 <b>"+done+"</b> / "+p.ids.length+(p.submitted?" · 得分 <b>"+paperScore()+"</b>":"");
$("favCount").textContent=favIds().length;
paintSideTimer();
renderNav();
}
function renderNav(){
var p=S.paper, h=[], badge=0;
p.ids.forEach(function(id,k){
var a=p.answers[id], res=p.results[id], cls="";
if(isAnswered(byId(id),a)) cls+=" done";
if(res){ if(res.score>=0.999) cls+=" ok"; else { if(res.score>=0.4) cls+=" part"; else cls+=" bad"; badge++; } }
h.push('<button type="button" class="'+cls.trim()+'" data-nav="'+id+'">'+(k+1)+'</button>');
});
$("nav").innerHTML=h.join("");
$("navBadge").textContent=badge;
document.querySelectorAll("#nav button").forEach(function(b){
b.addEventListener("click",function(){
var el=document.querySelector('.q[data-id="'+b.dataset.nav+'"]'); if(el) el.scrollIntoView({behavior:"smooth",block:"start"});
});
});
}
function submitPaper(){
var p=S.paper; if(p.submitted) return;
var empty=0;
p.ids.forEach(function(id){ if(!isAnswered(byId(id),p.answers[id])) empty++; });
p.submitted=true;
p.durationMs=Date.now()-(p.startedAt||Date.now());
p.ids.forEach(function(id){
p.results[id]=grade(byId(id),p.orders[id],p.answers[id]);
S.lastAnswers[id]={answer:JSON.parse(JSON.stringify(p.answers[id])),order:p.orders[id],score:p.results[id].score};
});
S.stats.answered+=p.ids.length;
var perQ=p.ids.length?Math.round(p.durationMs/p.ids.length):0;
p.ids.forEach(function(id){
var res=p.results[id], r=rec(id);
applyResult(id,res.score);
r.timeMs+=perQ;
});
S.stats.scoreSum+=paperScore();
S.stats.timeMs+=p.durationMs; S.stats.timed+=p.ids.length;
save(); renderPaper(); renderWrongPanel(); updateHeader();
toast("已提交：总分 "+paperScore()+"/100 · 用时 "+fmtClock(p.durationMs)+(empty?"（"+empty+" 题未作答按 0 分）":""))
}
function drillPool(){
var pool=BANK.map(function(q){return q.id;});
if(S.topicFilter) pool=pool.filter(function(id){return byId(id).topic===S.topicFilter;});
if(S.onlyWrong){
var w=pool.filter(function(id){var r=rec(id);return r.wrong>0&&!r.mastered;});
if(w.length) pool=w;
}
return pool;
}
function drillStart(){
drillHist=[];drillIdx=-1;currentDrill=null;drillAnswered=false;
drillNew();
}
function drillNew(){
var pool=drillPool(); if(!pool.length){renderDrillEmpty();return;}
var id=pool[Math.floor(Math.random()*pool.length)];
var q=byId(id);
drillHist.push({id:id,order:orderFor(q),answer:emptyAnswer(q),result:null,startedAt:Date.now(),elapsed:0});
drillIdx=drillHist.length-1;
renderDrill();
}
function drillEntry(){return drillIdx>=0?drillHist[drillIdx]:null;}
function renderDrill(){
var e=drillEntry(); if(!e){renderDrillEmpty();return;}
var q=byId(e.id), r=rec(e.id);
currentDrill=q; drillAnswered=!!e.result;
$("dNo").textContent="编号 "+String(q.id).padStart(2,"0");
$("dType").textContent=typeLabel(q);
$("dSeen").textContent=r.seen===0?"首次出现":"第 "+(r.seen+1)+" 次出现";
$("dRetry").hidden=!(r.wrong>0);
$("dFav").textContent=isFav(q.id)?"★":"☆";
$("dFav").className="star"+(isFav(q.id)?"":" off");
$("dTopic").hidden=!S.topicFilter;
$("dTopic").textContent=S.topicFilter?("只练："+S.topicFilter):"";
$("dClearTopic").hidden=!S.topicFilter;
var body=(q.type==="blank"?"":'<p class="qtext">'+formatQText(q)+'</p>')+questionInputs(q,e.order,e.answer,drillAnswered);
body+='<textarea class="note" data-note="'+q.id+'" placeholder="这题笔记（可选，随导出保存）">'+esc(noteOf(q.id))+'</textarea>';
$("dBody").innerHTML=body;
bindDrillInputs(q,e);
var fb=$("dFb");
if(e.result){ fb.outerHTML=resultHtml(q,e.order,e.answer,e.result,"dFb"); bindDrillSelfCheck(q,e); }
else{ fb.hidden=true;fb.className="fb";fb.innerHTML=""; }
$("dSubmit").hidden=drillAnswered; $("dPeek").hidden=drillAnswered;
$("dNext").disabled=!drillAnswered;
$("dPrev").hidden=drillIdx<=0;
$("dHint").textContent=drillAnswered?"可以「下一题」，也可以「上一题」回看；Enter 下一题，← 上一题。":"A–D / 1–4 选项，Enter 提交；什么都没写也能提交，按 0 分。";
paintSideTimer();
}
function bindDrillSelfCheck(q,e){
if(q.type!=="short"||!e.result) return;
document.querySelectorAll("#dFb input[data-self]").forEach(function(cb){
cb.addEventListener("change",function(){
var i=Number(cb.dataset.self);
e.answer.self=e.answer.self||[];
var k=e.answer.self.indexOf(i);
if(k>=0) e.answer.self.splice(k,1); else e.answer.self.push(i);
e.result=grade(q,e.order,e.answer);
S.lastAnswers[q.id]={answer:JSON.parse(JSON.stringify(e.answer)),order:e.order,score:e.result.score};
save(); renderDrill();
});
});
}
function bindDrillInputs(q,e){
var root=$("dBody");
var note=root.querySelector("textarea.note");
if(note) note.addEventListener("input",function(){ setNote(q.id,note.value); });
root.querySelectorAll(".opt").forEach(function(btn){
btn.addEventListener("click",function(){
if(drillAnswered) return;
var pos=Number(btn.dataset.pos);
if(q.type==="single") e.answer=pos;
else {var arr=e.answer.slice();var k=arr.indexOf(pos);if(k>=0)arr.splice(k,1);else arr.push(pos);e.answer=arr;}
var body=questionInputs(q,e.order,e.answer,false);
root.innerHTML=(q.type==="blank"?"":'<p class="qtext">'+formatQText(q)+'</p>')+body;
bindDrillInputs(q,e);
});
});
root.querySelectorAll("input[data-blank]").forEach(function(inp){inp.addEventListener("input",function(){e.answer[Number(inp.dataset.blank)]=inp.value;});});
root.querySelectorAll("input[data-calc],textarea[data-calc]").forEach(function(inp){inp.addEventListener("input",function(){if(typeof e.answer!=="object"||Array.isArray(e.answer))e.answer={value:"",steps:""};e.answer[inp.dataset.calc]=inp.value;});});
root.querySelectorAll("textarea[data-short]").forEach(function(tx){tx.addEventListener("input",function(){if(typeof e.answer!=="object"||Array.isArray(e.answer))e.answer={text:"",self:[]};e.answer.text=tx.value;});});
root.querySelectorAll("textarea[data-note]").forEach(function(tx){tx.addEventListener("input",function(){setNote(Number(tx.dataset.note),tx.value);});});
}
function drillSubmit(){
var e=drillEntry(); if(!e||e.result) return;
var q=byId(e.id);
e.result=grade(q,e.order,e.answer);
e.elapsed=Date.now()-(e.startedAt||Date.now());
var r=rec(q.id);
applyResult(q.id,e.result.score);
r.timeMs+=e.elapsed;
S.stats.timeMs+=e.elapsed; S.stats.timed+=1;
S.lastAnswers[q.id]={answer:JSON.parse(JSON.stringify(e.answer)),order:e.order,score:e.result.score};
save(); renderDrill(); renderWrongPanel(); updateHeader();
}
function drillNext(){
if(drillIdx<drillHist.length-1){drillIdx++;renderDrill();}
else drillNew();
}
function drillPrev(){if(drillIdx>0){drillIdx--;renderDrill();}}
function renderDrillEmpty(){
$("dNo").textContent="—";
$("dBody").innerHTML='<p class="qtext">没有可练的题。切回「全部题目」或重置记录。</p>';
$("dFb").hidden=true;$("dSubmit").disabled=true;$("dPeek").hidden=true;$("dNext").disabled=true;$("dPrev").hidden=true;
}
function wrongList(){
return BANK.filter(function(q){var r=rec(q.id);return r.wrong>0&&!r.mastered;});
}
function renderWrongPanel(){
var list=wrongList();
$("wrongBadge").textContent=list.length;
$("wrongSummary").textContent=list.length?("需要复习 "+list.length+" 题："+list.slice(0,3).map(function(q){return "题号"+q.id;}).join("、")+(list.length>3?"…":"")):"还没有需要复习的题。";
}
function openWrongBook(){
var list=wrongList();
$("modalCount").textContent=list.length;
if(!list.length){$("modalBody").innerHTML='<p class="empty">错题本还是空的。答错或完整度低于 80% 的题会收进来。</p>';}
else{
var groups={};
list.forEach(function(q){ (groups[q.topic||"其他"]=groups[q.topic||"其他"]||[]).push(q); });
var html="";
Object.keys(groups).forEach(function(topic){
html+='<div class="wb-group"><div class="wb-grouphead"><b>'+esc(topic)+' · '+groups[topic].length+' 题</b><button class="btn" type="button" data-practice="'+esc(topic)+'">只练这组</button></div><div class="wb-grouplist">';
html+=groups[topic].map(function(q){
var r=rec(q.id);
var ans=answerRef(q);
var la=S.lastAnswers[q.id];
var mine=la?answerText(q,la.order,la.answer):"（还没有保存作答）";
var pctTxt=la?" · 上次得分 "+Math.round((la.score||0)*100)+"%":"";
var note=noteOf(q.id)?'<div class="ans mine">我的笔记：'+esc(noteOf(q.id))+'</div>':'';
var exp=q.exp?'<div class="ans">解析：'+esc(q.exp)+'</div>':'';
return '<div class="wq"><div class="wt"><span>编号 '+q.id+' · '+typeLabel(q)+'</span><span class="ws">错 '+r.wrong+' 次'+pctTxt+'</span></div><p>'+esc(displayQ(q))+'</p><div class="ans">正确答案 / 参考答案：<b>'+esc(ans)+'</b></div>'+exp+'<div class="ans mine">我的作答：'+esc(mine)+'</div>'+note+'</div>';
}).join("");
html+='</div></div>';
});
$("modalBody").innerHTML=html;
document.querySelectorAll("#modalBody [data-practice]").forEach(function(btn){
btn.addEventListener("click",function(){
S.topicFilter=btn.dataset.practice;
S.view="drill"; save(); closeWrongBook(); applyView();
});
});
}
$("wrongModal").hidden=false; document.body.style.overflow="hidden";
}
function closeWrongBook(){$("wrongModal").hidden=true;document.body.style.overflow="";}
function answerRef(q){
if(q.type==="single"||q.type==="multi"){
return q.opts.map(function(o,i){
var ok=q.type==="multi"?q.ans.indexOf(i)>=0:i===q.ans;
return ok?LETTERS[i]+". "+o:null;
}).filter(Boolean).join("；");
}
if(q.type==="blank") return q.blanks.map(function(b,i){return (i+1)+". "+b.accept[0];}).join("；");
if(q.type==="short") return (q.points||[]).map(function(p){return p.text;}).join("；");
return q.ref||"";
}
function displayQ(q){
return String(q.q||"").replace(/\{\{(\d+)\}\}/g,"____");
}
function exportPaper(){
var p=S.paper, fmt=$("exportFmt").value, notes=0;
var rows=p.ids.map(function(id,k){
var q=byId(id), a=p.answers[id], res=p.results[id];
if(noteOf(q.id)) notes++;
return {k:k+1,q:q,a:a,res:res,mine:answerText(q,p.orders[id],a),ref:answerRef(q),note:noteOf(q.id)};
});
var content="", ext="txt", mime="text/plain;charset=utf-8";
if(fmt==="md"){
ext="md"; mime="text/markdown;charset=utf-8";
var TITLE=META.fileBase||META.title||"题库"; var md=["# "+TITLE+" · 答题情况","","- 第 "+p.no+" 套 · "+p.ids.length+" 题 · 总分 "+paperScore()+"/100","- 导出时间："+new Date().toLocaleString(),""];
rows.forEach(function(r){
md.push("## 第 "+r.k+" 题 · 编号 "+r.q.id+" · "+typeLabel(r.q)+" · "+Math.round((r.res?r.res.score:0)*100)+"%");
md.push("");md.push("**题目**："+displayQ(r.q));md.push("");
md.push("- 我的作答："+r.mine);
if(r.res&&r.q.type==="short"&&r.res.missing&&r.res.missing.length) md.push("- 未覆盖："+r.res.missing.map(function(i){return r.q.points[i].text;}).join("；"));
if(r.ref) md.push("- 参考答案："+r.ref);
if(r.q.exp) md.push("- 解析："+r.q.exp);
if(r.note) md.push("- 笔记："+r.note);
md.push("");
});
content=md.join("\n");
} else if(fmt==="csv"){
ext="csv"; mime="text/csv;charset=utf-8";
var q=function(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"';};
var csv=["题号","题型","知识点","题目","我的作答","得分","参考答案","解析","笔记"];
rows.forEach(function(r){
csv.push([r.k,typeLabel(r.q),r.q.topic||"",displayQ(r.q),r.mine,(r.res?Math.round(r.res.score*100):0)+"%",r.ref,r.q.exp||"",r.note].map(q).join(","));
});
content="\ufeff"+csv.join("\r\n");
} else if(fmt==="anki"){
ext="txt"; mime="text/plain;charset=utf-8";
rows.forEach(function(r){
var front="<b>"+esc(displayQ(r.q))+"</b>";
if(r.q.type==="single"||r.q.type==="multi"){
front+="<br>"+r.q.opts.map(function(o,i){return LETTERS[i]+". "+esc(o);}).join("<br>");
}
var back="<b>答案：</b>"+esc(r.ref||"见解析");
if(r.q.exp) back+="<br><b>解析：</b>"+esc(r.q.exp);
if(r.note) back+="<br><b>笔记：</b>"+esc(r.note);
content+=front+"\t"+back+"\n";
});
} else {
var TITLE2=META.fileBase||META.title||"题库"; var txt=[TITLE2+" | 答题情况","第 "+p.no+" 套 · "+p.ids.length+" 题 · 总分 "+paperScore()+"/100","导出时间："+new Date().toLocaleString(),"用时："+fmtClock(p.durationMs||0),""];
rows.forEach(function(r){
txt.push("【第 "+r.k+" 题 · 编号 "+r.q.id+" · "+typeLabel(r.q)+" · "+(r.q.topic||"")+"】");
txt.push("题目："+displayQ(r.q));
txt.push("我的作答："+r.mine);
txt.push("得分："+Math.round((r.res?r.res.score:0)*100)+"%");
if(r.res&&r.q.type==="multi"&&r.res.missed&&r.res.missed.length) txt.push("漏选："+r.res.missed.map(function(i){return LETTERS[i];}).join(" "));
if(r.res&&r.q.type==="short"&&r.res.missing&&r.res.missing.length) txt.push("未覆盖点："+r.res.missing.map(function(i){return r.q.points[i].text;}).join("；"));
if(r.ref) txt.push("参考答案："+r.ref);
if(r.q.exp) txt.push("解析："+r.q.exp);
if(r.note) txt.push("笔记："+r.note);
txt.push("");
});
content=txt.join("\n");
}
var blob=new Blob([content],{type:mime});
var a=document.createElement("a");a.href=URL.createObjectURL(blob);
a.download=(META.fileBase||META.title||"题库")+"_答题情况_第"+p.no+"套."+ext;document.body.appendChild(a).click();
setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
toast("已导出 "+(fmt==="anki"?"Anki 导入文本":fmt.toUpperCase())+(notes?"（含 "+notes+" 条笔记）":""));
}
function answerText(q,order,a){
if(!isAnswered(q,a)) return "（未答）";
if(q.type==="single") return LETTERS[a]+". "+q.opts[order[a]];
if(q.type==="multi") return a.map(function(p){return LETTERS[p];}).join("、");
if(q.type==="blank") return a.map(function(v,i){return (i+1)+". "+(v||"—");}).join("；");
if(q.type==="calc") return "数值："+(a.value||"—")+" "+(q.unit||"")+"；步骤："+(a.steps||"—");
if(q.type==="short") return a.text;
return "";
}
function applyView(){
var v=S.view||"drill";
if(v!=="paper"&&v!=="drill"&&v!=="cram") v="drill";
S.view=v;
$("paperView").hidden=(v!=="paper");
$("drillView").hidden=(v!=="drill");
$("cramView").hidden=(v!=="cram");
$("paperBar").hidden=(v!=="paper");
$("navPanel").hidden=(v!=="paper");
$("tabPaper").classList.toggle("on",v==="paper");
$("tabDrill").classList.toggle("on",v==="drill");
$("tabCram").classList.toggle("on",v==="cram");
if(v==="paper"){ensurePaper();renderPaper();renderWrongPanel();}
else if(v==="drill"){drillStart();renderWrongPanel();}
else{renderCram();renderWrongPanel();}
updateHeader();
paintSideTimer();
}
function updateHeader(){
var seen=0,right=0;
BANK.forEach(function(q){var r=rec(q.id);seen+=r.seen;right+=r.right;});
$("stAnswered").textContent=seen;
$("stScore").textContent=seen?Math.round(right*100/seen)+"%":"—";
$("stWrong").textContent=wrongList().length;
$("stTime").textContent=(S.stats.timed?fmtClock(avgTime()*1000):"—");
}
var cramFilter="all", cramExpanded=false;
function plainBlankQ(q){return q.q.replace(/\{\{\d+\}\}/g,"________").replace(/^【[^】]*】/,"");}
function plainQ(q){return q.q.replace(/^【[^】]*】/,"");}
function renderCram(){
var list=BANK.filter(function(q){
if(cramFilter==="fav") return isFav(q.id);
if(cramFilter==="all") return true;
var cl=cramLabel(q);
if(cramFilter==="简答") return (q.type==="short"&&cl!=="填空")||cl==="计算";
return cl===cramFilter;
});
var h=[];
if(!list.length) h.push('<p class="empty">这一分类下暂时没有题目。</p>');
list.forEach(function(q){
var open=cramExpanded||false;
var ansHtml="";
if(isJudgeQ(q)){
ansHtml='<div style="font-weight:700">正确答案：'+(q.ans===0?"正确（√）":"错误（×）")+'</div>';
}else if(q.type==="single"){
ansHtml='<div style="font-weight:700;margin-bottom:6px">正确答案：'+LETTERS[q.ans]+'. '+esc(q.opts[q.ans])+'</div>'+q.opts.map(function(o,i){return '<div class="'+(i===q.ans?'opt-ok':'')+'">'+LETTERS[i]+'. '+esc(o)+'</div>';}).join("");
}else if(q.type==="blank"){
ansHtml='<div style="font-weight:700">标准答案：'+q.blanks.map(function(b,i){return (i+1)+". "+esc(b.accept[0]);}).join("；")+'</div>';
}else if(q.type==="short"){
ansHtml='<div style="font-weight:700;margin-bottom:4px">采分要点：</div>'+q.points.map(function(p,i){return '<div>'+(i+1)+'. '+esc(p.text)+'</div>';}).join("");
}
if(q.ref) ansHtml+='<div style="margin-top:8px;font-weight:700">参考答案：</div><div>'+esc(q.ref)+'</div>';
var diagId=String(q.id);
var diag=(typeof DIAGRAMS!=="undefined"&&DIAGRAMS[diagId])?DIAGRAMS[diagId]:"";
ansHtml+=diag;
if(q.exp) ansHtml+='<div style="margin-top:8px;font-weight:700;color:var(--blue)">解析 / 记忆口诀：</div><div>'+esc(q.exp)+'</div>';
h.push('<article class="q" style="margin-bottom:12px;padding:14px">'
+'<div class="qhead"><span class="tag type">'+typeLabel(q)+'</span><span class="tag">'+esc(q.topic||"")+'</span><button class="star '+(isFav(q.id)?"":"off")+'" data-cram-fav="'+q.id+'" type="button">'+(isFav(q.id)?"★":"☆")+'</button></div>'
+'<p class="qtext" style="margin-top:6px;font-weight:600">'+esc(plainQ(q))+'</p>'
+'<div class="cramans" id="cramAns'+q.id+'"'+(open?"":" hidden")+'>'+ansHtml+'</div>'
+'<div style="margin-top:10px"><button class="btn" data-cram-toggle="'+q.id+'" type="button">'+(open?"收起答案":"显示答案")+'</button></div>'
+'</article>');
});
$("cramList").innerHTML=h.join("");
$("cramToggleAll").textContent=cramExpanded?"全部收起":"全部展开";
document.querySelectorAll("#cramFilter [data-cf]").forEach(function(b){b.classList.toggle("on",b.dataset.cf===cramFilter);});
document.querySelectorAll("[data-cram-toggle]").forEach(function(btn){
btn.addEventListener("click",function(){
var id=btn.dataset.cramToggle, el=$("cramAns"+id);
el.hidden=!el.hidden; btn.textContent=el.hidden?"显示答案":"收起答案";
});
});
document.querySelectorAll("[data-cram-fav]").forEach(function(btn){
btn.addEventListener("click",function(){toggleFav(Number(btn.dataset.cramFav));renderCram();updateHeader();});
});
}
$("tabCram").addEventListener("click",function(){S.view="cram";save();applyView();});
document.querySelectorAll("#cramFilter [data-cf]").forEach(function(b){b.addEventListener("click",function(){cramFilter=b.dataset.cf;cramExpanded=false;renderCram();});});
$("cramToggleAll").addEventListener("click",function(){cramExpanded=!cramExpanded;renderCram();});
$("dPeek").addEventListener("click",function(){if(!drillAnswered)drillSubmit();});
$("tabPaper").addEventListener("click",function(){S.view="paper";save();applyView();});
$("tabDrill").addEventListener("click",function(){S.view="drill";save();applyView();});
$("submitPaper").addEventListener("click",submitPaper);
$("exportPaper").addEventListener("click",exportPaper);
$("newPaper").addEventListener("click",function(){newPaper();});
$("openWrong").addEventListener("click",openWrongBook);
$("closeModal").addEventListener("click",closeWrongBook);
$("wrongModal").addEventListener("click",function(e){if(e.target===$("wrongModal"))closeWrongBook();});
$("onlyWrong").addEventListener("click",function(){
S.onlyWrong=!S.onlyWrong;save();$("onlyWrong").textContent=S.onlyWrong?"已开启":"开启";
if(S.view==="drill"){drillStart();updateHeader();return;}
var ids=wrongList().map(function(q){return q.id;});
if(S.onlyWrong&&!ids.length){toast("还没有待复习的题");S.onlyWrong=false;save();$("onlyWrong").textContent="开启";return;}
newPaper(S.onlyWrong?ids:null);
});
$("filterFull").addEventListener("click",function(){
S.paper.filterFull=!S.paper.filterFull; save(); renderPaper();
$("filterFull").textContent=S.paper.filterFull?"显示全部":"只看错题/部分分";
});
$("expToggle").addEventListener("click",function(){S.prefs.expanded=!S.prefs.expanded;save();applyPrefs();renderPaper();});
$("fontSel").addEventListener("change",function(){S.prefs.font=this.value;save();applyPrefs();});
$("timerToggle").addEventListener("click",function(){S.prefs.timer=!S.prefs.timer;save();applyPrefs();});
$("favPaper").addEventListener("click",function(){
var ids=favIds();
if(!ids.length){toast("还没有收藏题，点题目右上角的 ☆");return;}
newPaper(ids);
});
$("dFav").addEventListener("click",function(){
var e=drillEntry(); if(!e)return;
toggleFav(e.id); renderDrill(); updateHeader();
});
$("dClearTopic").addEventListener("click",function(){S.topicFilter="";save();drillStart();});
$("resetAll").addEventListener("click",function(){
if(!confirm("清空全部进度、错题、收藏和笔记？"))return;
localStorage.removeItem(KEY); S=defaultState(); applyPrefs(); newPaper(); applyView(); renderWrongPanel();
});
$("dSubmit").addEventListener("click",drillSubmit);
$("dNext").addEventListener("click",drillNext);
$("dPrev").addEventListener("click",drillPrev);
document.addEventListener("keydown",function(e){
if(e.key==="Escape"&&!$("wrongModal").hidden){closeWrongBook();return;}
if(!$("wrongModal").hidden)return;
if(S.view!=="drill"||!drillEntry())return;
var tag=(e.target&&e.target.tagName)||"";
if(tag==="TEXTAREA"||tag==="INPUT"||tag==="SELECT")return;
if(e.key==="Enter"){
e.preventDefault();
if(drillAnswered) drillNext(); else drillSubmit();
return;
}
if(drillAnswered){
if(e.key==="ArrowRight"){e.preventDefault();drillNext();}
if(e.key==="ArrowLeft"&&drillIdx>0){e.preventDefault();drillPrev();}
return;
}
var m=/^[a-hA-H]$/.test(e.key)?e.key.toUpperCase().charCodeAt(0)-65:/^[1-9]$/.test(e.key)?Number(e.key)-1:-1;
if(m<0) return;
var q=byId(drillEntry().id);
if(!q.opts||m>=q.opts.length) return;
var root=$("dBody"), btn=root.querySelector('.opt[data-pos="'+m+'"]');
if(btn){e.preventDefault();btn.click();}
});
$("onlyWrong").textContent=S.onlyWrong?"已开启":"开启";
applyPrefs();
document.title="电力电子技术期末刷题";
var h1=document.querySelector("h1");
if(h1) h1.textContent="电力电子技术 · 期末刷题";
var sub=document.querySelector(".sub");
if(sub) sub.textContent="题库 "+BANK.length+" 题 · 背题速记 / 逐题闯关 / 整套试卷 · 错题自动收纳";
if(!S.paper||!S.paper.ids) newPaper();
applyView();
updateHeader();
renderWrongPanel();
setInterval(function(){
paintSideTimer();
},1000);
})();
