// Teacher-only consultation library. Never insert internal content into the message draft.
const FamilyDesk = (() => {
  const {cards, refs, url} = familyPack;
  const e = value => escapeHtml(String(value ?? ''));
  const byId = new Map(cards.map(row=>[row.id,row]));
  const topics = [...new Set(cards.map(row=>row.c))];
  const starKey = 'edugrow_family_favorites_v1';
  const fold = value=>String(value).normalize('NFKC').toLowerCase().replace(/a加/g,'a+').replace(/[\s，。；.,！？、？!“”"'’‘—-]+/g,'');
  const rows = cards.map(row=>({...row,title:fold(row.q),tags:(row.k+" "+(row.name||"")).split(' ').map(fold),body:fold(row.s+row.w+(row.lesson?row.n:""))}));
  function match(value,topic='',onlyStars=false){
    const input=fold(value);
    const terms=String(value).trim().split(/\s+/).map(fold).filter(Boolean);
    const hits=[];
    for (const row of rows){
      if((topic&&row.c!==topic)||(onlyStars&&!stars.has(row.id)))continue;
      let points=0;
      if(input){
        const bag=row.title+row.tags.join('/')+fold(row.c)+fold(row.name||'');
        if(row.lesson&&('第'+row.lesson+'期'===input||'赋能课第'+row.lesson+'期'===input))points=160;
        else if(row.title.includes(input))points=120;
        else if(row.tags.includes(input))points=110;
        else if(bag.includes(input))points=90;
        else if(terms.length>1&&terms.every(word=>(bag+row.body).includes(word)))points=80;
        else if(row.body.includes(input))points=40;
        else {
          const key=row.tags.filter(x=>x.length>=2 && input.includes(x)).sort((a,b)=>b.length-a.length)[0];
          if(key)points=50+key.length*3;
          else {
            const pairs = new Set(Array.from(input).slice(1).map((_,i)=>input.slice(i,i+2)));
            const common=[...pairs].filter(x=>bag.includes(x)).length;
            if(common<2 || common<pairs.size*0.32)continue;
            points=common;
          }
        }
      }
      hits.push({row,points});
    }
    return hits.sort((a,b)=>b.points-a.points).map(h=>h.row);
  }
  let active,stars=new Set(),dialog,historyIds=[],results=[],starOnly=false;
  const narrow=matchMedia('(max-width:768px)');
  const get=sel=>dialog.querySelector(sel);
  function showMatches(){
    const input=get('input').value, topic=get('select').value;
    results=match(input,topic,starOnly);
    const list=get('.faqs-list');
    const defaultOrder=!input.trim()&&!topic&&!starOnly;
    get('.faqs-total').title='咨询回复和会议笔记独立于个人笔记保存';
    get('.faqs-total').textContent=(starOnly?'我的收藏':topic||'全部笔记')+' · '+results.length;
    get('.faqs-clear').hidden=!input;
    let html='';
    let prev='';
    for(const r of results){
      if(defaultOrder&&prev!==r.c){prev=r.c;html+='<h3>'+e(r.c)+'</h3>'}
      html+='<button class="faq-item" data-question="'+r.id+'"><span>'+(r.lesson?'<small>'+e(r.lesson==='3'?'第 3 期补充材料':'第 '+r.lesson+' 期 · '+(r.time?r.name:'教学应用'))+'</small>':'')+e(r.q)+'</span><i class="fa-solid '+(stars.has(r.id)?'fa-star':'fa-chevron-right')+'"></i></button>';
    }
    list.innerHTML=html||'<div class="faqs-zero">'+(starOnly&&stars.size===0?'还没有收藏。点开一个问题，用星标留住常用回复。':'没有匹配的问题，试试“慢热”“作业”或“调课”。')+'<button data-act="reset">查看全部问题</button></div>';
    list.scrollTop=0;
    historyIds=[];
    active=results[0]?.id;
    showAnswer();
  }
  function showAnswer(){
    const item=byId.get(active), article=get('article');
    dialog.querySelectorAll('.faq-item').forEach(el=>el.setAttribute('aria-current',String(el.dataset.question===active)));
    if(!item){article.innerHTML='';return}
    const source=id=>'<a target="_blank" rel="noopener noreferrer" href="'+e(refs[id][2])+'">'+e(refs[id][0])+' ↗<small>'+e(refs[id][1])+'</small></a>';
    const meeting=!!item.lesson;
    const direct=meeting?(refs[item.r[0]]?.[2]||''):item.c==='课程介绍'?refs[item.r[0]][2]:'';
    const tool=direct?'<a class="faq-jump" target="_blank" rel="noopener noreferrer" href="'+e(direct)+'">'+(meeting?item.lesson==='3'?'查看补充复盘 ↗':'回放 ↗　参考时间 '+e(item.time):'打开课程介绍 ↗')+'</a>':item.c==='KET 评分'?'<button class="faq-jump" onclick="openKet()">查分数、单项对照与原图</button>':'';
    article.innerHTML=`
      <div class="faq-kicker"><button data-act="back" class="faq-to-list"><i class="fa-solid fa-arrow-left"></i> 返回问题</button>
        <span>${e(item.c)}</span><button data-act="star" aria-pressed="${stars.has(active)}"><i class="${stars.has(active)?'fa-solid':'fa-regular'} fa-star"></i> ${stars.has(active)?'已收藏':'收藏'}</button></div>
      <h2 tabindex="-1">${e(item.q)}</h2>
      ${meeting?'<div class="faq-record">'+e(item.lesson==='3'?'第 3 期缺少回放 · 相关复盘补充':'第 '+item.lesson+' 期 · '+(item.time?item.name+' · 逐字稿整理':'教学应用'))+'</div>':''}
      ${tool}
      <section><h3>${meeting?(!item.time?'下一次课可以这样试':item.lesson==='3'?'材料摘要':'会议要点'):'<i class="fa-solid fa-phone"></i> 当面或电话可以先问'}</h3><p>${e(item.s)}</p></section>
      ${meeting&&item.n?'<div class="faq-note"><h3>下一次课可以这样试</h3><p>'+e(item.n)+'</p></div>':''}
      <section class="faq-wx"><h3><i class="fa-brands fa-weixin"></i> ${meeting?'微信示例 · 根据分享改写':'微信回复'}</h3><p class="faq-reply">${e(item.w)}</p>
      <div class="faq-ops"><button data-act="edit">改一下</button><button class="faq-copy" data-act="copy"><i class="fa-regular fa-copy"></i> 复制微信回复</button></div><div role="status"></div></section>
      <details><summary>${meeting?'来源与回看':'老师提示与依据'} <span>不随回复复制</span></summary>${meeting?'':'<p>'+e(item.n)+'</p>'}${item.r.map(source).join('')}${url?'<a href="'+e(url)+'" rel="noopener noreferrer" target="_blank">薪火 · 新老师物料包 ↗</a>':'<button type="button" class="faq-jump" onclick="teacherShelf.manage()">导入教师资料</button>'}</details>
      <h3>${meeting?'关联咨询':'家长可能接着问'}</h3>${item.t.map(id=>'<button class="faq-item" data-next="'+id+'"><span>'+e(byId.get(id).q)+'</span><i class="fa-solid fa-chevron-right"></i></button>').join('')}
      ${historyIds.length?'<button data-act="previous" class="faq-prev">← 上一个问题</button>':''}`;
    article.scrollTop=0;
  }
  function pick(id,follow=false){
    if(!byId.has(id))return;
    if(follow)historyIds.push(active);else historyIds=[];
    active=id;
    dialog.classList.add('faq-reading');
    showAnswer();
    get('article h2').focus({preventScroll:true});
    get('article').scrollTop=0;
  }
  function edit(){
    const reply=get('.faq-reply'), btn=get('[data-act="edit"]');
    const area=document.createElement('textarea');
    area.value=byId.get(active).w;
    area.setAttribute('aria-label','本次微信回复');
    area.className='faq-reply';
    area.rows=6;
    reply.replaceWith(area);
    btn.textContent='恢复原文';
    get('[role="status"]').textContent='改动只用于本次复制，不会保存。';
    area.focus();
  }
  async function copy(){
    if(presenting27())return;
    const reply=get('.faq-reply'), status=get('[role="status"]');
    const message=(reply.value??reply.textContent).trim();
    if(!message){status.textContent='请先输入回复。';return}
    try{
      if(!navigator.clipboard?.writeText)throw Error();
      await navigator.clipboard.writeText(message);
      status.textContent='已复制回复，可去微信粘贴。';
    }catch{
      if(!reply.isConnected)return;
      if(reply.tagName==='TEXTAREA'){reply.select();reply.setSelectionRange(0,reply.value.length)}
      else{const sel=window.getSelection();sel.removeAllRanges();const range=document.createRange();range.selectNodeContents(reply);sel.addRange(range)}
      try{if(!document.execCommand('copy'))throw Error();status.textContent='已复制微信回复。'}
      catch{status.textContent='已选中回复，请手动复制。'}
    }
  }
  function back(){
    dialog.classList.remove('faq-reading');
    const found=get('.faq-item[aria-current="true"]');
    if(starOnly)showMatches();
    else if(found)found.focus({preventScroll:true});
  }
  function action(event){
    const target=event.target.closest('button');
    if(!target)return;
    const {act,question,next,topic}=target.dataset;
    if(topic){
      get('select').value=get('select').value===topic?'':topic;
      get('input').value='';
      starOnly=false;
      get('[data-act="favorites"]').setAttribute('aria-pressed','false');
      showMatches();
      return;
    }
    if(question)return pick(question);
    if(next)return pick(next,true);
    if(act==='close')return dialog.close();
    if(act==='back')return back();
    if(act==='previous'){active=historyIds.pop();showAnswer();return}
    if(act==='copy')return copy();
    if(act==='edit'){
      if(get('textarea')){get('textarea').value=byId.get(active).w;get('[role="status"]').textContent='已恢复原文。';return}
      return edit();
    }
    if(act==='star'){
      const id=active;
      if(stars.has(id))stars.delete(id);else stars.add(id);
      try{localStorage.setItem(starKey,JSON.stringify([...stars]))}catch{get('[role="status"]').textContent='收藏仅本次有效，浏览器未允许保存。'}
      const on=stars.has(id);
      target.innerHTML='<i class="'+(on?'fa-solid':'fa-regular')+' fa-star"></i> '+(on?'已收藏':'收藏');
      target.setAttribute('aria-pressed',String(on));
      const icon=get('[data-question="'+id+'"] i');
      if(icon)icon.className='fa-solid '+(on?'fa-star':'fa-chevron-right');
      if(starOnly&&!on&&!narrow.matches)showMatches();
      return;
    }
    if(act==='clear'||act==='reset'){get('input').value='';if(act==='clear')get('input').focus()}
    if(act==='reset'){get('select').value='';starOnly=false}
    if(act==='favorites')starOnly=!starOnly;
    get('[data-act="favorites"]').setAttribute('aria-pressed',String(starOnly));
    showMatches();
  }
  function open(q='',id='',topic=''){
    if(presenting27()||dialog?.open)return;
    toggleMobileSidebar(false);
    closeTools();
    try{stars=new Set(JSON.parse(localStorage.getItem(starKey)||'[]'))}catch{stars=new Set()}
    starOnly=false;historyIds=[];
    dialog=document.createElement('dialog');
    dialog.className='family-desk internal27';
    dialog.setAttribute('aria-label','家长咨询知识库');
    dialog.innerHTML=`<header><strong><i class="fa-regular fa-comments"></i> 家长咨询知识库</strong><button data-act="close" aria-label="关闭家长咨询"><i class="fa-solid fa-xmark"></i></button></header>
      <div class="faq-split"><section class="faq-browse">
      <div class="faq-find"><i class="fa-solid fa-magnifying-glass"></i><input type="text" inputmode="search" aria-label="搜索家长问题" placeholder="例如　不会拼、慢热、转班"><button data-act="clear" class="faqs-clear" aria-label="清空搜索"><i class="fa-solid fa-circle-xmark"></i></button></div>
      <div class="faq-filters"><select aria-label="选择咨询场景"><option value="">全部场景</option>${topics.map(t=>'<option>'+e(t)+'</option>').join('')}</select><button data-act="favorites" aria-pressed="false"><i class="fa-regular fa-star"></i> 收藏</button></div>
      <div class="faq-fast"><button data-topic="赋能课笔记">赋能课笔记</button><button data-topic="KET 评分">KET 评分</button><button data-topic="课程介绍">课程介绍</button></div>
      <div class="faqs-total" role="note" aria-live="polite"></div><div class="faqs-list"></div></section><article></article></div>`;
    document.body.appendChild(dialog);
    const current=dialog;
    current.addEventListener('close',()=>current.remove(),{once:true});
    current.addEventListener('cancel',ev=>{
      if(narrow.matches&&dialog.classList.contains('faq-reading')){ev.preventDefault();back()}
    });
    dialog.onclick=action;
    get('select').value=topic;
    get('input').value=q;
    get('input').oninput=showMatches;
    get('input').onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing&&results[0])pick(results[0].id)};
    get('select').onchange=showMatches;
    showMatches();dialog.showModal();
    if(id)pick(id);else if(!narrow.matches)get('input').focus();
  }
  function suggest(){
    const box=document.getElementById('familyMatches');
    if(!box)return;
    box.replaceChildren();box.hidden=true;
    if(presenting27())return;
    const query=state.searchQuery.trim();
    const matches=match(query);
    if(!matches.length)return;
    box.hidden=false;
    const btn=document.createElement('button');
    btn.className='faq-entry';
    btn.innerHTML='<i class="fa-regular fa-comments"></i><span><b>家长咨询知识库</b><small></small></span><i class="fa-solid fa-chevron-right"></i>';
    btn.querySelector('small').textContent=query?matches.length+' 条匹配 · '+matches[0].q:cards.filter(i=>!i.lesson).length+' 条咨询回复 · 22 期赋能课与 1 篇补充';
    btn.onclick=()=>open(query,query&&matches.length===1?matches[0].id:'');
    box.appendChild(btn);
    if(query&&document.getElementById('emptyState').style.display==='block')document.getElementById('emptyState').style.display='none';
  }
  return {open,suggest,match};
})();
