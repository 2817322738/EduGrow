// Optional, device-local teaching references. No credentials or external download.
const teacherShelf = (() => {
  const slot = 'edugrow_teacher_ref_2027_01';
  const get = () => {
    try { return JSON.parse(localStorage.getItem(slot)) || null; } catch { return null; }
  };
  const data = get();
  function manage() {
    if (document.documentElement.dataset.presentation === 'on') return;
    const d = document.createElement('dialog');
    d.className = 'guide27';
    d.setAttribute('aria-label','教师资料');
    d.innerHTML = '<header><strong>本机教师资料</strong><button type="button" class="btn-outline">关闭</button></header>' +
      '<p>'+(data?'本站已在这个浏览器加载教师资料。':'选择随新版单独交付的「EduGrow-教师资料.json」，即可查看教师备注、卷号、知音楼原文及回放入口。')+'</p>' +
      '<p>仅保存在此浏览器，不上传 GitHub 或同步到云端。请使用自己的设备。打开知音楼原文仍需相应权限。</p>' +
      (data?'<button type="button" class="btn-outline" id="forgetPack">移除本机教师资料</button>':'<label>选择教师资料文件<input type="file" accept="application/json,.json"></label>')+
      '<p role="status">更改后将重新加载页面。请先保存正在编辑的内容。</p>';
    d.querySelector('button').onclick=()=>d.close();
    const msg=d.querySelector('[role=status]');
    if (data) {
      d.querySelector('#forgetPack').onclick=()=>{
        if(!confirm('仅移除本机导入的资料，保留已有个人笔记和场次。确定继续吗？'))return;
        localStorage.removeItem(slot);
        location.reload();
      };
    } else {
      d.querySelector('input').onchange=async ev=>{
        const file=ev.target.files[0];
        if (!file) return;
        try {
          if(file.size>1500000)throw Error();
          const bytes=await file.arrayBuffer();
          const digest=await crypto.subtle.digest('SHA-256',bytes);
          const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
          if(hash!=='e610d88830d591e7a600ea1c45dc3414640a46783972ff7ad2afc4d2cf8fb0aa')throw Error();
          const text=new TextDecoder().decode(bytes);
          JSON.parse(text);
          try { localStorage.setItem(slot,text); }
          catch {msg.textContent='浏览器无法保存资料，请检查站点存储设置或可用空间。';return}
          location.reload();
        } catch {msg.textContent='文件与此版本不匹配。请选择原始的 EduGrow-教师资料.json。'}
      };
    }
    d.addEventListener('close',()=>d.remove(),{once:true});
    document.body.appendChild(d);d.showModal();
  }
  return {data,manage};
})();
