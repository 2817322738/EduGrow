const PrimaryHub=(()=>{
  const root=()=>document.getElementById('primaryView');
  const active=()=>root()?.style.display==='block';
  const esc=t=>escapeHtml(String(t));
  let tab=0, warning=false;
  function select(i){
    tab=i;warning=false;
    document.getElementById('searchInput').value='';
    render();
    document.querySelector('.view-container').scrollTop=0;
  }
  function open(){
    if(presenting27())return openHomeView();
    for(const id of ['homeView','notesView','prepView','todoView'])document.getElementById(id).style.display='none';
    root().style.display='block';
    document.querySelectorAll('.sidebar .nav-item').forEach(t=>t.classList.toggle('active',t.id==='navPrimary'));
    const s=document.getElementById('searchInput');
    s.placeholder='搜学校、政策或问题';
    s.value='';
    toggleMobileSidebar(false);
    closeTools();
    try{localStorage.setItem('edugrow_active_view','primary');pushViewHistory('primary')}catch{}
    render();document.querySelector('.view-container').scrollTop=0;
  }
  function action(key){
    const links={training:'training',policy:'policy',notice:'notice',product:'product'};
    if(key==='training'&&!teacherShelf.data)return teacherShelf.manage();
    if(links[key])return window.open(familyPack.refs[key][2],'_blank','noopener,noreferrer');
    if(key==='existing'||key==='teacherNotes'){
      state.searchQuery='';
      const cat=key==='existing'?'cat-parent':'cat-training';
      return selectCategory(state.categories.some(c=>c.id===cat)?cat:'all');
    }
    if(key==='zone')return FamilyDesk.open('','zone','入学与校情');
    if(key==='schools')return select(2);
    if(key==='trial'||key==='first'){openPrepView();return switchPrepSubTab(key==='trial'?'trial-lesson':'first-lesson')}
    if(key==='diagnose')return open27(true);
    if(key==='feed')return openFeedbackModal();
    if(key==='parents')return FamilyDesk.open();
    if(key==='ket')return openKet();
    if(key==='books')return openTextbookGalleryModal();
  }
  function schoolHtml(q){
    const names=schoolData.schools.filter(r=>(!warning||schoolData.warning[r[0]])&&(!q||(r[0]+r[1]+r[2]).includes(q)));
    const notice=schoolData.warning;
    return `<div class="hub-line"><h3>2026 对口关系 · ${names.length} 条</h3><button class="btn-outline" aria-pressed="${warning}" onclick="PrimaryHub.warnings()">${warning?'查看全部':'仅看 2027 预警'}</button></div>
      <p class="hub-context">选取 2026 年附件 6 的部分学校。初中按毕业年份复核。预警日期指相关穗籍家庭在该日之后取得地段房产，按不动产权证登记时间核对。</p>
      <div class="hub-cards">${names.map(([a,b,m,page])=>`<details class="hub-school"><summary><b>${esc(a)}</b><span>${esc(b)}</span>${notice[a]?'<small>2027 预警 · '+esc(notice[a])+' 后</small>':''}</summary><p>${esc(m)}</p>${notice[a]?'<p>学位充足时按地段安排。超额按房产登记时间先后安排，超出部分区域内统筹。</p>':''}<a href="${schoolData.pdf}#page=${page}" target="_blank" rel="noopener noreferrer">2026 年细则 · 第 ${page} 页 ↗</a></details>`).join('')}</div>`;
  }
  function render(){
    if(!active())return;
    const q=document.getElementById('searchInput').value.trim();
    const [label,,ids]=startGroups[tab];
    const keys=ids.split(' ').map(k=>k.replace('~',' '));
    const cards=familyPack.cards;
    const items=q?FamilyDesk.match(q):tab===0?keys.map(id=>cards.find(r=>r.id===id)):cards.filter(r=>keys.includes(r.c));
    const kit=tab===7&&!q?projectKit:q?projectKit.filter(row=>row.join(' ').includes(q)):[];
    const schools=q&&schoolData.schools.some(r=>(r[0]+r[1]+r[2]).includes(q));
    const top=primaryActions.filter(([k,n,i,g])=>q?n.toLowerCase().includes(q.toLowerCase()):tab===0?['schools','parents','trial','ket'].includes(k):g.includes(label));
    const hint=tab===6?'22 期教学应用和 1 篇补充。导入教师资料后可以查阅原文与回放时间点。':tab===1?'地段与资格参考 2026 年细则。2027 预警另列，具体按入学当年公告。':'';
    const title=q?'项目搜索':label==='常用'?'中怡常用问题':label;
    root().innerHTML=`<div class="header-banner"><div class="header-title-box"><h2><i class="fa-solid fa-graduation-cap"></i> 幼升小项目</h2><p>广州天河　·　中怡城市花园　·　2027 届</p></div><button class="btn-outline" id="teachPack" onclick="teacherShelf.manage()"><i class="fa-solid fa-folder-open"></i> ${teacherShelf.data?'教师资料已加载':'导入教师资料'}</button></div>
      <div class="hub-tabs">${startGroups.map(([title,ic],i)=>`<button class="notes-cat-pill ${tab===i&&!q?'active':''}" onclick="PrimaryHub.select(${i})"><i class="fa-solid ${ic}"></i>${title}</button>`).join('')}</div>
      <div class="hub-select"><select aria-label="幼升小项目分类" onchange="PrimaryHub.select(+this.value)">${q?'<option selected disabled>搜索全部分类</option>':''}${startGroups.map(([t],i)=>'<option value="'+i+'" '+(tab===i&&!q?'selected':'')+'>'+t+'</option>').join('')}</select></div>
      <div class="hub-actions">${top.map(([k,n,ic])=>`<button class="home-action-chip" onclick="PrimaryHub.action('${k}')"><i class="fa-solid ${ic}"></i> ${n}</button>`).join('')}</div>
      ${!q&&hint?'<p class="hub-context">'+hint+'</p>':''}
      ${tab===2&&!q||schools?schoolHtml(q):''}
      ${kit.length?'<div class="hub-cards">'+kit.map(([t,a,b,id])=>'<details class="hub-school"><summary><b>'+esc(t)+'</b></summary><p>'+esc(a)+'</p><p>'+esc(b)+'</p>'+(id?'<button class="btn-outline" data-consult="'+id+'">打开家长问答</button>':teacherShelf.data?'<a href="'+esc(teacherShelf.data.meeting)+'" target="_blank" rel="noopener noreferrer">查看组会原文 ↗</a>':'')+'</details>').join('')+'</div>':''}
      ${items.length?'<div class="hub-line"><h3>'+title+'</h3><small>'+items.length+' 篇</small></div>':''}
      <div class="hub-cards">${items.map(x=>`<button class="home-module-card" style="--mod-accent:var(--accent-primary)" onclick="FamilyDesk.open('','${x.id}','${x.c}')">
       <span class="home-module-icon"><i class="fa-solid ${x.lesson?'fa-headphones':x.c==='入学与校情'?'fa-school':x.c==='KET 评分'?'fa-table':'fa-comment-dots'}"></i></span>
       <span class="home-module-body"><small>${esc(x.lesson?'第 '+x.lesson+' 期 · '+(x.lesson==='3'?'补充复盘':x.time||'教学应用'):x.c)}</small><b>${esc(x.lesson?x.name:x.q)}</b>${x.lesson?'<span>'+esc(x.q)+'</span>':''}</span><i class="fa-solid fa-chevron-right home-module-arrow"></i></button>`).join('')}</div>
      ${q&&!schools&&!items.length&&!top.length&&!kit.length?'<p>没有匹配内容。可以试试中怡、拼读、积分或 KET。</p>':''}`;
  }
  document.addEventListener('click',ev=>{
    const button=ev.target.closest('[data-consult]');
    if(button)FamilyDesk.open('',button.dataset.consult,'入学与校情');
  });
  return {active,open,select,render,action,warnings(){warning=!warning;render()}};
})();
