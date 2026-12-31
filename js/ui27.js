function presenting27(){return document.documentElement.dataset.presentation==='on'}
function next27(stages){return stages.flatMap(s=>s.items).find(i=>!i.checked)?.text || '本场清单已全部完成'}
function jump27(n){
  const panel=document.getElementById('prepTrialLessonPane');
  const row=n<0?panel.querySelector('.prep-check-item:not(.checked)'):panel.querySelectorAll('.fl-stage-card')[n];
  if(!row)return;
  row.scrollIntoView({block:'center'});
  row.animate([{boxShadow:'0 0 0 3px var(--accent-primary)'},{boxShadow:'none'}],{duration:1500});
}
function upgrade27(){
  const teacher=trialLessonState.activeRole!=='subject', sess=getActiveTrialSession();
  const old=teacher?legacyTeacher27():legacySubject27();
  const fresh=teacher?createDefaultTrialTeacherStages():createDefaultTrialSubjectStages();
  const stages=JSON.parse(JSON.stringify(teacher?sess.stages:trialLessonState.subjectStages));
  if(!confirm(teacher?'生成一份新版副本，保留原场次。自定义内容会沿用，请复核个人话术。':'更新学科清单，保留自定义内容并在本机备份原清单。请复核个人话术。'))return;
  for(const n of fresh){
    const s=stages.find(x=>x.id===n.id), o=old.find(x=>x.id===n.id);
    if(!o){if(!s)stages.push(n);continue}
    if(!s)continue;
    if(s.timeLabel===o.timeLabel)s.timeLabel=n.timeLabel;
    if(s.refLink?.label===o.refLink?.label)s.refLink=n.refLink;
    for(const item of s.items){
      const prev=o.items.find(x=>x.id===item.id), cur=n.items.find(x=>x.id===item.id);
      if(prev&&cur&&prev.text===item.text)item.text=cur.text;
    }
    s.items.unshift(...n.items.filter(i=>!o.items.concat(s.items).some(x=>x.id===i.id)));
    s.scripts=s.scripts||[];
    (n.scripts||[]).forEach((sc,i)=>{
      const orig=o.scripts?.[i], existing=s.scripts[i];
      if(!orig&&!existing || orig&&existing&&existing.text===orig.text&&existing.label===orig.label)s.scripts[i]=sc;
    });
  }
  if(teacher){
    const copy=createTrialSession(sess.name+' · 27寒春',sess.info,stages);
    if(sess.fields27)copy.fields27={...sess.fields27};
    trialLessonState.sessions.push(copy);
    trialLessonState.activeSessionId=copy.id;
  }else{
    localStorage.setItem('edugrow_subject_before27_'+Date.now(),JSON.stringify(trialLessonState.subjectStages));
    trialLessonState.subjectStages=stages;
    trialLessonState.subjectVersion=27;
  }
  trialLessonEditMode=false;
  editingTrialScriptKey=null;
  saveTrialLessonState();
  showToast('已更新默认内容，请核对已勾选事项和自定义话术');
}
function bar27(stages,current,teacher){
  const jumps=teacher?['建联','公告','到场','课中','转场','反馈','回访']:['排班','上架','宣传','名单','复盘'];
  return `<section class="quick27">
    <div class="row27"><strong>${current?'27 寒春 · 国际素养':'旧版清单 · 发送前请核对'}</strong>
    ${current?'':'<button class="btn-primary" onclick="upgrade27()">'+(teacher?'生成 27 寒春副本':'升级学科清单')+'</button>'}
    <button class="btn-outline" onclick="open27()">现场问答</button><button class="btn-outline" onclick="open27(true)">查诊断卷号</button>${guide27?'<a target="_blank" rel="noopener noreferrer" href="'+link27('sop')+'">知音楼原文 ↗</a>':''}</div>
    ${current&&teacher?'<p>体验课 30 分钟 → 家长会 15 分钟 → 诊断 30 分钟　·　顾问到场时间需另行确认</p>':''}
    <div class="row27">${stages.map((s,i)=>'<button class="btn-outline" onclick="jump27('+i+')" title="'+escapeHtml(s.timeLabel)+'">'+(jumps[i]||i+1)+' '+s.items.filter(x=>x.checked).length+'/'+s.items.length+'</button>').join('')}</div>
    <button class="next27" onclick="jump27(-1)" ${trialLessonEditMode?'disabled':''}>${getStagesProgress(stages).pct===100?'✓ 已完成':'下一项　'+escapeHtml(next27(stages))}</button></section>`;
}
function modal27(title,html){
  const d=document.createElement('dialog');
  d.className='guide27';
  d.setAttribute('aria-label',title);
  d.innerHTML='<header><strong>'+escapeHtml(title)+'</strong><button class="btn-outline" onclick="this.closest(\'dialog\').close()">关闭</button></header>'+html;
  document.body.appendChild(d);
  d.addEventListener('close',()=>d.remove(),{once:true});
  d.showModal();
  return d;
}
function open27(focusCodes=false){
  if(!guide27)return focusCodes?teacherShelf.manage():FamilyDesk.open('','','体验与诊断');
  if(presenting27())return;
  const d=modal27('27 寒春 · 教师速查',`
    <input type="search" placeholder="搜索问题、卷号或关键词，如 慢热" aria-label="搜索教师速查">
    <div class="row27">${['sop','form','route','test'].map(id=>'<a target="_blank" rel="noopener noreferrer" href="'+link27(id)+'">'+({sop:'SOP 原文',form:'跟进表',route:'路线图',test:'班层标准'})[id]+' ↗</a>').join('')}</div>
    <details ${focusCodes?'open':''}><summary>诊断卷号　常规测 / 前台测</summary>
    <div class="row27"><select aria-label="选择年级">${guide27.codes.map((r,i)=>'<option value="'+i+'">'+r[0]+'</option>').join('')}</select>
    <select aria-label="诊断入口"><option value="1">常规测</option><option value="3">前台测</option></select></div>
    <p class="next27" aria-live="polite"></p><small>先核对年级、入口和卷名。编号仅供内部核对。</small></details>
    <section></section><small>按知音楼文件整理。沟通示例为改写，使用时以实际观察为准。</small>`);
  const [grade,mode]=d.querySelectorAll('select');
  function codes(){const r=guide27.codes[grade.value],i=+mode.value;
    d.querySelector('p').textContent=r[0]+' · '+mode.selectedOptions[0].text+'　初测 '+r[i]+'　加测 '+r[i+1];}
  grade.onchange=mode.onchange=codes;
  codes();
  const input=d.querySelector('input');
  input.oninput=()=>{
    const q=input.value.trim().toLowerCase();
    const match=guide27.codes.findIndex(r=>r.slice(1).some(c=>q&&c.toLowerCase().includes(q)));
    if(q)d.querySelector('details').open=match>=0;
    if(match>=0){
      grade.value=match;
      mode.value=guide27.codes[match].slice(1,3).some(c=>c.toLowerCase().includes(q))?'1':'3';
      d.querySelector('details').open=true;codes();
    }
    const rows=guide27.notes.filter(([a,b])=>(a+b).toLowerCase().includes(q)).sort((a,b)=>Number(b[0].includes(q))-Number(a[0].includes(q)));
    d.querySelector('section').innerHTML=rows.map(([a,b,refs],i)=>`<details ${i===0&&(q||!focusCodes)?'open':''}><summary>${escapeHtml(a)}</summary>${b.split('\n').map(t=>'<p>'+escapeHtml(t)+'</p>').join('')}<div class="row27">${refs.split(' ').map(id=>'<a target="_blank" rel="noopener noreferrer" href="'+link27(id)+'">'+guide27.refs[id][0]+' ↗</a>').join('')}</div></details>`).join('')||(match<0?'<p>未找到相关条目，试试“加测”或“中怡”。</p>':'');
  };input.oninput();
}
function preview27(sc,legacy,teacher){
  if(presenting27())return;
  const d=modal27(sc.label,'<p></p><textarea rows="8" aria-label="待发送内容"></textarea><div class="row27"><button class="btn-primary">确认并复制</button><small role="status"></small></div>');
  d.querySelector('p').textContent=legacy?'旧版话术，请先对照新版核实时间与班层。':'请替换【】中的待填项。这里的改动仅用于本次复制。';
  const area=d.querySelector('textarea'),msg=d.querySelector('small');
  area.value=draft27(sc,teacher);
  d.querySelector('.btn-primary').onclick=async()=>{
    const v=area.value.trim(),m=/【(?:老师名|日期时间|校区和教室|校区|家长会教室|教室|人数|休息室|学习内容|任务|具体表现|独立或提示下的表现|一个小游戏|优势|待巩固能力|经核实的班层|依据|具体事实|场次|登记状态|核心问题|时段|负责人|跟进时间|报名指引)】/.exec(v);
    if(!v||m){
      msg.textContent=m?'请填写 '+m[0]:'请填写消息';
      area.focus();
      if(m){let start=area.value.indexOf(m[0]);area.setSelectionRange(start,start+m[0].length);}
      return;
    }
    try{
      if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(v);
      else {area.select();if(!document.execCommand('copy'))throw Error();}
      d.close();showToast(sc.label.includes('群公告')?'已复制公告，发群时请另附校区路线图':'消息已复制');
    }catch{area.select();msg.textContent='已选中，请手动复制';}
  };
}

function fill27(){
  const s=getActiveTrialSession(),f=s.fields27||{};
  const d=modal27('本场安排', '<p>填一次，自动带入本场话术。时间按广州当地钟表时间填写，不录入孩子或家长信息。</p><form>'+fields27.map(([key,label,type])=>'<label>'+label+'<input maxlength="48" type="'+(type||'text')+'" name="'+key+'" value="'+escapeHtml(f[key]||'')+'"></label>').join('')+'<button class="btn-primary">保存本场安排</button></form>');
  d.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    s.fields27=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]));
    d.close();saveTrialLessonState();showToast('本场安排已保存');
  };
}
function facts27(s){
  const f=s.fields27||{}, stamp=f.start?new Date(f.start+'Z'):null;
  const valid=stamp&&Number.isFinite(+stamp);
  const clock=mins=>{
    const t=new Date(+stamp+mins*60000);
    return (t.getUTCDate()!==stamp.getUTCDate()?(t.getUTCMonth()+1)+'月'+t.getUTCDate()+'日 ':'')+t.toISOString().slice(11,16);
  };
  const time=valid?(stamp.getUTCMonth()+1)+'月'+stamp.getUTCDate()+'日 '+clock(0):'';
  const values={'日期时间':time,'老师名':f.teacher,'校区':f.place,'教室':f.room,'校区和教室':f.room&&f.place?f.place+' '+f.room:'','家长会教室':f.meet,'休息室':f.wait};
  const info=[time,f.place,f.room,f.grade].filter(Boolean).join(' · ');
  const slots=valid?offsets27.map(([n,label])=>clock(n)+' '+label).join('　·　'):'';
  return {values,info,slots};
}
function schedule27(s){
  const {info,slots}=facts27(s);
  return '<div class="row27" style="margin-top:10px"><button class="btn-outline" onclick="fill27()">填写本场安排</button><span>'+escapeHtml(info||'填好时间、校区和教室，公告会自动带入')+'</span></div>'+(slots?'<p style="line-height:1.9">预计　'+escapeHtml(slots)+'</p>':'');
}
function draft27(sc,teacher){
  if(!teacher)return sc.text;
  const fields=facts27(getActiveTrialSession()).values;
  return sc.text.replace(/【([^】]+)】/g,(token,key)=>Object.hasOwn(fields,key)&&fields[key]||token);
}
