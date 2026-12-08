// 课本全景图文画册管理与全局灯箱引擎
let galleryState = {
      items: []
    };

    function initGalleryData() {
      const saved = localStorage.getItem('edugrow_gallery_items');
      if (saved) {
        try {
          galleryState.items = JSON.parse(saved);
          // 自动升级旧版本的 webp 缩略图路径至 100% 原始高清 PNG 路径
          let changed = false;
          galleryState.items.forEach(it => {
            if (it.image && it.image.includes('课本介绍/optimized/') && it.image.endsWith('.webp')) {
              const matched = DEFAULT_GALLERY_ITEMS.find(d => d.id === it.id);
              if (matched) {
                it.image = matched.image;
                changed = true;
              }
            }
          });
          if (changed) {
            localStorage.setItem('edugrow_gallery_items', JSON.stringify(galleryState.items));
          }
        } catch(e) {
          galleryState.items = DEFAULT_GALLERY_ITEMS;
        }
      } else {
        galleryState.items = DEFAULT_GALLERY_ITEMS;
      }
      updateGalleryCountBadge();
    }

    function saveGalleryState() {
      localStorage.setItem('edugrow_gallery_items', JSON.stringify(galleryState.items));
      updateGalleryCountBadge();
      renderGalleryItems();
      
      // 同步到 Supabase 云端 payload
      if (state.cloud.enabled && supabaseClient) {
        pushDataToCloud();
      }
    }

    function updateGalleryCountBadge() {
      const badge = document.getElementById('badge-gallery-count');
      if (badge) {
        badge.innerText = galleryState.items.length + '图';
      }
    }

    function openTextbookGalleryModal() {
      renderGalleryItems();
      document.getElementById('textbookGalleryModal').classList.add('active');
      toggleMobileSidebar(false);
    }

    function closeTextbookGalleryModal() {
      document.getElementById('textbookGalleryModal').classList.remove('active');
    }

    // 一栏一栏渲染图文画廊
    function renderGalleryItems() {
      const container = document.getElementById('galleryItemsContainer');
      if (!container) return;
      container.innerHTML = '';

      if (galleryState.items.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding:60px 20px; color:var(--text-dim);">
            <i class="fa-regular fa-images" style="font-size:3rem; margin-bottom:12px; opacity:0.3;"></i>
            <h3>暂无图文栏目</h3>
            <p style="font-size:0.88rem; margin-top:6px;">点击右上角「新增图文栏目」添加第一张教材实拍与配套解析吧！</p>
          </div>
        `;
        return;
      }

      galleryState.items.forEach((item, index) => {
        const isEven = index % 2 === 1;
        const row = document.createElement('div');
        row.className = 'gallery-item-row';
        row.style.cssText = 'background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:var(--radius-xl); padding:24px 28px; box-shadow:var(--shadow-soft); transition:transform 0.2s, box-shadow 0.2s; position:relative;';

        const indexBadge = String(index + 1).padStart(2, '0');
        const parsedDesc = renderMD(item.desc || '');

        row.innerHTML = `
          <div class="gallery-item-header" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:18px; padding-bottom:14px; border-bottom:1px solid var(--border-subtle); flex-wrap:wrap; gap:10px;">
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="background:var(--accent-gradient); color:#fff; font-size:0.75rem; font-weight:800; padding:3px 9px; border-radius:6px; flex-shrink:0;">${indexBadge}</span>
              <div>
                <h3 style="font-size:1.18rem; font-weight:700; color:var(--text-main); line-height:1.3;">${escapeHtml(item.title)}</h3>
                ${item.subtitle ? `<div style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">${escapeHtml(item.subtitle)}</div>` : ''}
              </div>
            </div>
            <div class="gallery-item-actions" style="display:flex; gap:8px; align-items:center;">
              <button class="btn-outline" style="padding:5px 12px; font-size:0.8rem;" onclick="openEditGalleryItemModal('${item.id}')">
                <i class="fa-solid fa-pen"></i> 编辑本栏
              </button>
              <button class="btn-outline" style="color:#EF4444; border-color:rgba(239,68,68,0.3); padding:5px 10px; font-size:0.8rem;" onclick="deleteGalleryItem('${item.id}')">
                <i class="fa-solid fa-trash-can"></i> 删除
              </button>
            </div>
          </div>

          <!-- 一栏一栏图文左右排版 (手机端自适应竖排) -->
          <div class="gallery-split-layout" style="display:grid; grid-template-columns:${isEven ? '1fr 1.15fr' : '1.15fr 1fr'}; gap:24px; align-items:center;">
            <div class="gallery-split-image" style="order:${isEven ? 2 : 1}; border-radius:var(--radius-lg); overflow:hidden; border:1px solid var(--border-subtle); background:#000; box-shadow:var(--shadow-soft); cursor:zoom-in; position:relative;" onclick="openAppLightbox('${item.image}')">
              <img src="${item.image}" style="width:100%; height:auto; display:block; transition:transform 0.3s;" alt="${escapeHtml(item.title)}" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
              <span style="position:absolute; bottom:10px; right:10px; background:rgba(15,23,42,0.8); backdrop-filter:blur(6px); color:#fff; font-size:0.72rem; padding:3px 8px; border-radius:4px; border:1px solid rgba(255,255,255,0.15);">
                <i class="fa-solid fa-magnifying-glass-plus"></i> 点击全屏高清放大
              </span>
            </div>
            <div class="gallery-split-text" style="order:${isEven ? 1 : 2}; font-size:0.9rem; color:var(--text-muted); line-height:1.75;">
              ${parsedDesc}
            </div>
          </div>
        `;
        container.appendChild(row);
      });
    }

    // 打开编辑/新增单栏弹窗
    function openAddGalleryItemModal() {
      document.getElementById('galleryItemModalTitle').innerHTML = '<i class="fa-solid fa-plus" style="color:var(--accent-primary);"></i> 新增图文栏目';
      document.getElementById('editGalleryItemId').value = '';
      document.getElementById('galleryItemTitleInput').value = '';
      document.getElementById('galleryItemSubtitleInput').value = '';
      document.getElementById('galleryItemDescInput').value = '';
      document.getElementById('galleryItemImgDataUrl').value = '';
      
      document.getElementById('galleryItemImgPreview').style.display = 'none';
      document.getElementById('galleryItemImgPlaceholder').style.display = 'block';

      document.getElementById('galleryItemEditModal').classList.add('active');
    }

    function openEditGalleryItemModal(itemId) {
      const item = galleryState.items.find(it => it.id === itemId);
      if (!item) return;

      document.getElementById('galleryItemModalTitle').innerHTML = '<i class="fa-solid fa-pen-to-square" style="color:var(--accent-primary);"></i> 编辑图文栏目';
      document.getElementById('editGalleryItemId').value = item.id;
      document.getElementById('galleryItemTitleInput').value = item.title || '';
      document.getElementById('galleryItemSubtitleInput').value = item.subtitle || '';
      document.getElementById('galleryItemDescInput').value = item.desc || '';
      document.getElementById('galleryItemImgDataUrl').value = item.image || '';

      if (item.image) {
        document.getElementById('galleryItemImgPreview').src = item.image;
        document.getElementById('galleryItemImgPreview').style.display = 'block';
        document.getElementById('galleryItemImgPlaceholder').style.display = 'none';
      } else {
        document.getElementById('galleryItemImgPreview').style.display = 'none';
        document.getElementById('galleryItemImgPlaceholder').style.display = 'block';
      }

      document.getElementById('galleryItemEditModal').classList.add('active');
    }

    function closeGalleryItemEditModal() {
      document.getElementById('galleryItemEditModal').classList.remove('active');
    }

    function triggerGalleryImgUpload() {
      document.getElementById('galleryImgFileInput').click();
    }

    function handleGalleryImgSelect(event) {
      const file = event.target.files[0];
      if (!file) return;
      compressGalleryImage(file, (dataUrl) => {
        document.getElementById('galleryItemImgDataUrl').value = dataUrl;
        document.getElementById('galleryItemImgPreview').src = dataUrl;
        document.getElementById('galleryItemImgPreview').style.display = 'block';
        document.getElementById('galleryItemImgPlaceholder').style.display = 'none';
        showToast('新图片已就绪！');
      });
      event.target.value = '';
    }

    function compressGalleryImage(file, callback) {
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件！');
        return;
      }
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const MAX_WIDTH = 1200;
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/webp', 0.82);
          callback(dataUrl);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    function saveGalleryItem() {
      const editId = document.getElementById('editGalleryItemId').value;
      const title = document.getElementById('galleryItemTitleInput').value.trim();
      const subtitle = document.getElementById('galleryItemSubtitleInput').value.trim();
      const desc = document.getElementById('galleryItemDescInput').value.trim();
      const image = document.getElementById('galleryItemImgDataUrl').value;

      if (!title) {
        alert('请输入图文栏目的标题！');
        return;
      }
      if (!image) {
        alert('请为该栏目上传或选择一张配套图片！');
        return;
      }

      if (editId) {
        const item = galleryState.items.find(it => it.id === editId);
        if (item) {
          item.title = title;
          item.subtitle = subtitle;
          item.desc = desc;
          item.image = image;
          showToast('图文栏目已成功更新！');
        }
      } else {
        const newItem = {
          id: 'gallery-item-' + Date.now(),
          title,
          subtitle,
          desc,
          image
        };
        galleryState.items.push(newItem);
        showToast('新增图文栏目已保存！');
      }

      saveGalleryState();
      closeGalleryItemEditModal();
    }

    function deleteGalleryItem(itemId) {
      const item = galleryState.items.find(it => it.id === itemId);
      if (!item) return;

      if (!confirm(`确定要删除图文栏目「${item.title}」吗？`)) return;

      galleryState.items = galleryState.items.filter(it => it.id !== itemId);
      saveGalleryState();
      showToast('图文栏目已删除');
    }

    function openAppLightbox(src) {
      document.getElementById('appLightboxImg').src = src;
      document.getElementById('appLightboxModal').classList.add('active');
    }
    function closeAppLightbox() {
      document.getElementById('appLightboxModal').classList.remove('active');
    }
