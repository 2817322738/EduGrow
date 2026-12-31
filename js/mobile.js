function closeTools(){
  document.getElementById('mobileTools')?.classList.remove('is-open');
  document.getElementById('moreTools')?.setAttribute('aria-expanded','false');
  document.getElementById('skinPopover')?.classList.remove('show');
}
function toggleTools(){
  const open=document.getElementById('mobileTools').classList.toggle('is-open');
  document.getElementById('moreTools').setAttribute('aria-expanded',String(open));
  if(!open)closeTools();
}
document.addEventListener('click',ev=>{
  if(!ev.target.closest('#moreTools,#btnSkinToggle')&&document.getElementById('mobileTools').classList.contains('is-open'))closeTools();
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')closeTools()});
function mobileCategories(){
  const sel=document.getElementById('phoneCategories');
  if(!sel)return;
  sel.replaceChildren(new Option('全部分类','all'));
  for(const c of state.categories)sel.add(new Option(c.name,c.id));
  sel.value=state.currentCategory;
}
function togglePhoneSection(button){
  const wrapper=button.parentElement, expanded=wrapper.classList.toggle('phone-open');
  button.setAttribute('aria-expanded',String(expanded));
}
function tidySOP(panel,editing){
  const title=panel.querySelector('.fl-hero-top');
  const trial=panel.id==='prepTrialLessonPane';
  const make=(where,txt,open=false)=>{
    if(!where)return;
    const b=document.createElement('button');
    b.className='phone-fold';
    b.innerHTML='<span>'+escapeHtml(txt)+'</span><i class="fa-solid fa-chevron-down"></i>';
    b.setAttribute('aria-expanded',String(open));
    b.onclick=()=>togglePhoneSection(b);
    if(open)where.classList.add('phone-open');
    where.prepend(b);
  };
  make(title,trial?'体验课工具':'首课工具',editing);
  const sessions=panel.querySelector('.tl-sessions-card');
  if(sessions)make(sessions,'场次 · '+getActiveTrialSession().name);
  panel.querySelectorAll('.fl-scripts-box').forEach(box=>{
    const stage=box.closest('.fl-stage-card');
    const key=panel.id+'-'+Array.from(panel.querySelectorAll('.fl-stage-card')).indexOf(stage)+'-'+(trial?trialLessonState.activeRole:'');
    const wasOpen=panel._shownScripts?.has(key)||!!box.querySelector('.is-script-editing');
    make(box,'话术与模板 · '+box.querySelectorAll('.fl-script-card').length,wasOpen);
    box.querySelector('.phone-fold').addEventListener('click',()=>{
      if(!panel._shownScripts)panel._shownScripts=new Set();
      if(box.classList.contains('phone-open'))panel._shownScripts.add(key);else panel._shownScripts.delete(key);
    });
  });
}
