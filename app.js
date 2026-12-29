const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(m){const t=$("#toast");t.textContent=m;t.style.display="block";setTimeout(()=>t.style.display="none",2600)}
$$("nav button").forEach(b=>b.onclick=()=>{$$("nav button").forEach(x=>x.classList.toggle("active",x===b));$$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+b.dataset.tab))});
function download(name,text,type="application/json"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
function readFile(input,cb){const f=input.files[0];if(!f)return;f.text().then(cb)}

const L=window.EnglishLogic, KEY="spoken-english-studio-v1";
let state=JSON.parse(localStorage.getItem(KEY)||"{}");state.completed=state.completed||{};state.vocab=state.vocab||{};state.practiceDates=state.practiceDates||[];state.bestQuiz=state.bestQuiz||0;
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
function renderStats(){const s=L.progressStats(state);$("#stats").innerHTML=[["Lessons done",s.lessonsDone+"/"+s.lessonsTotal],["Lesson progress",s.lessonPercent+"%"],["Words known (box 3+)",s.wordsKnown+"/"+s.wordsTotal],["Best quiz score",s.bestQuiz+"%"],["Practice days",s.practiceDays]].map(x=>`<div class="card"><div class="label">${x[0]}</div><div class="stat">${x[1]}</div></div>`).join("");
$("#streakLine").textContent="Current practice streak: "+L.streak(state.practiceDates,new Date().toISOString().slice(0,10))+" day(s). Small daily speaking beats one long weekly session."}
function renderLessons(){const list=L.filterLessons(L.LESSONS,$("#lessonSearch").value,$("#levelFilter").value);
$("#lessonList").innerHTML=list.length?list.map(l=>`<div class="card"><span class="badge">${esc(l.level)}</span> <span class="badge">${esc(l.topic)}</span>
<h3>${esc(l.title)}</h3><p class="muted">${esc(l.goal)}</p><h4>Key phrases</h4><ul>${l.phrases.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>
<h4>Dialogue — read aloud, then shadow</h4>${l.dialogue.map(d=>`<p><b>${esc(d[0])}:</b> ${esc(d[1])}</p>`).join("")}
<button data-done="${l.id}" class="${state.completed[l.id]?"secondary":""}">${state.completed[l.id]?"Completed ✓ (click to undo)":"Mark lesson complete"}</button></div>`).join(""):'<div class="card">No lessons match your search.</div>';
$$("[data-done]").forEach(b=>b.onclick=()=>{state.completed[b.dataset.done]?delete state.completed[b.dataset.done]:state.completed[b.dataset.done]=new Date().toISOString();save();renderLessons();renderStats()})}
let cardIdx=0,flipped=false;
function renderCard(){const v=L.VOCAB[cardIdx];$("#flashWord").textContent=flipped?v.meaning:v.word;$("#flashSub").textContent=flipped?v.example:("Card "+(cardIdx+1)+" of "+L.VOCAB.length+" · box "+((state.vocab[v.id]||{}).box||1)+" of 5 — click Flip for Bangla meaning + example")}
function renderVocab(){const rows=L.searchVocab(L.VOCAB,$("#vocabSearch").value);$("#vocabTable").innerHTML=`<table><tr><th>Word</th><th>Bangla</th><th>Example</th><th>Box</th></tr>${rows.map(v=>`<tr><td><b>${esc(v.word)}</b></td><td>${esc(v.meaning)}</td><td>${esc(v.example)}</td><td>${(state.vocab[v.id]||{}).box||1}</td></tr>`).join("")}</table>`}
function gradeCard(known){const v=L.VOCAB[cardIdx];const cur=(state.vocab[v.id]||{}).box||1;state.vocab[v.id]={box:L.nextReviewBox(cur,known),last:new Date().toISOString()};save();cardIdx=(cardIdx+1)%L.VOCAB.length;flipped=false;renderCard();renderVocab();renderStats();toast(known?"Good — moved to a later review box.":"No problem — it will come back sooner.")}
function renderQuiz(){$("#quizBox").innerHTML=L.QUIZ.map((q,i)=>`<div style="margin-bottom:16px"><b>${i+1}. ${esc(q.q)}</b>${q.options.map((o,j)=>`<label style="display:block;font-weight:400"><input type="radio" name="q${i}" value="${j}" style="width:auto"> ${esc(o)}</label>`).join("")}<p class="small muted" id="why${i}"></p></div>`).join("")}
$("#submitQuiz").onclick=()=>{const answers=L.QUIZ.map((_,i)=>{const el=document.querySelector(`input[name=q${i}]:checked`);return el?Number(el.value):-1});
const r=L.scoreQuiz(answers);state.bestQuiz=Math.max(state.bestQuiz,r.percent);save();renderStats();
$("#quizResult").innerHTML=`<b>${r.correct}/${r.total} (${r.percent}%)</b>`;r.detail.forEach(d=>{$("#why"+d.index).textContent=(d.ok?"✓ Correct. ":"✗ Correct answer: "+L.QUIZ[d.index].options[d.correctAnswer]+". ")+d.why})};
let timer=null;
$$("[data-min]").forEach(b=>b.onclick=()=>{clearInterval(timer);let sec=Number(b.dataset.min)*60;const show=()=>$("#timerDisplay").textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");show();
timer=setInterval(()=>{sec--;show();if(sec<=0){clearInterval(timer);toast("Round finished — mark today as practised!")}},1000)});
$("#stopTimer").onclick=()=>clearInterval(timer);
$("#checklist").innerHTML=["Speak in full sentences, not single words","Record your voice and listen once","Note 3 new phrases you used","Repeat yesterday's dialogue from memory","End with one confident closing line"].map((c,i)=>`<label style="display:block;font-weight:400"><input type="checkbox" style="width:auto"> ${c}</label>`).join("");
$("#markToday").onclick=()=>{const today=new Date().toISOString().slice(0,10);if(!state.practiceDates.includes(today))state.practiceDates.push(today);save();renderStats();toast("Today marked. Keep the streak alive!")};
$("#exportBtn").onclick=()=>download("spoken-english-progress.json",JSON.stringify(state,null,2));
$("#importFile").onchange=e=>readFile(e.target,t=>{try{state=JSON.parse(t);save();location.reload()}catch{toast("That file is not valid progress JSON.")}});
$("#lessonSearch").oninput=renderLessons;$("#levelFilter").onchange=renderLessons;$("#vocabSearch").oninput=renderVocab;
$("#flipCard").onclick=()=>{flipped=!flipped;renderCard()};$("#prevCard").onclick=()=>{cardIdx=(cardIdx-1+L.VOCAB.length)%L.VOCAB.length;flipped=false;renderCard()};
$("#nextCard").onclick=()=>{cardIdx=(cardIdx+1)%L.VOCAB.length;flipped=false;renderCard()};$("#knowBtn").onclick=()=>gradeCard(true);$("#dontKnowBtn").onclick=()=>gradeCard(false);
renderStats();renderLessons();renderCard();renderVocab();renderQuiz();
