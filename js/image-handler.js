// 图片前端智能压缩、剪贴板截图粘贴与拖拽捕获
// ==========================================
    // 📷 图片上传、粘贴与智能压缩逻辑
    // ==========================================
    function triggerImageUpload() {
      document.getElementById('imageFileInput').click();
    }

    function handleImageFileSelect(event) {
      const file = event.target.files[0];
      if (!file) return;
      processAndInsertImage(file);
      event.target.value = ''; // 允许重复选同一张图
    }

    // 格式化与智能压缩图片为高画质轻量 Base64
    function processAndInsertImage(file) {
      if (!file.type.startsWith('image/')) {
        alert('只能上传图片格式文件！');
        return;
      }

      const tip = document.getElementById('uploadTip');
      tip.style.display = 'inline-flex';

      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // 限制最大宽度 1280px，既清晰又极度节省存储与云端同步流量
          const MAX_WIDTH = 1280;
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // 导出为 WebP 或高质量 JPEG
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          insertImageMarkdown(compressedDataUrl, file.name || '教研实操配图');
          tip.style.display = 'none';
          showToast('图片已成功嵌入笔记！');
        };
        img.onerror = function() {
          tip.style.display = 'none';
          alert('图片解码失败，请换一张试下');
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    // 在光标位置插入 Markdown 图片语法
    function insertImageMarkdown(dataUrl, altName = '图片') {
      const textarea = document.getElementById('noteContentInput');
      const start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
      const end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : textarea.value.length;
      const originalText = textarea.value;

      const cleanAlt = altName.replace(/[\r\n\[\]]/g, '');
      const markdownImage = `\n\n![${cleanAlt}](${dataUrl})\n\n`;

      textarea.value = originalText.substring(0, start) + markdownImage + originalText.substring(end);
      textarea.selectionStart = textarea.selectionEnd = start + markdownImage.length;
      textarea.focus();
      updateMarkdownPreview();
    }

    // 快捷插入 Markdown 标记
    function insertMarkdown(prefix, suffix = '') {
      const textarea = document.getElementById('noteContentInput');
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selected = textarea.value.substring(start, end);
      const replacement = prefix + (selected || '文本') + suffix;

      textarea.value = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + (selected ? selected.length : 2));
      updateMarkdownPreview();
    }

    // 监听粘贴事件（支持直接截图后按 Ctrl+V 粘贴）
    function setupPasteAndDropListeners() {
      const textarea = document.getElementById('noteContentInput');
      if (!textarea) return;

      // 粘贴监听
            // 如果正在图文栏目编辑弹窗中，粘贴直接作为该栏目配图
      const galleryDescArea = document.getElementById('galleryItemDescInput');
      if (galleryDescArea) {
        galleryDescArea.addEventListener('paste', function(e) {
          const clipboard = e.clipboardData || (e.originalEvent && e.originalEvent.clipboardData);
          const items = clipboard && clipboard.items;
          if (!items) return;
          for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
              const blob = items[i].getAsFile();
              if (blob) {
                e.preventDefault();
                showToast('检测到截图，已自动设置为本栏配图！');
                compressGalleryImage(blob, function(dataUrl) {
                  document.getElementById('galleryItemImgDataUrl').value = dataUrl;
                  document.getElementById('galleryItemImgPreview').src = dataUrl;
                  document.getElementById('galleryItemImgPreview').style.display = 'block';
                  document.getElementById('galleryItemImgPlaceholder').style.display = 'none';
                });
                break;
              }
            }
          }
        });
      }

      textarea.addEventListener('paste', function(e) {
        const clipboard = e.clipboardData || (e.originalEvent && e.originalEvent.clipboardData);
        const items = clipboard && clipboard.items;
        if (!items) return;

        for (let i = 0; i < items.length; i++) {
          if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            if (blob) {
              e.preventDefault();
              showToast('检测到剪贴板图片，正在处理...');
              processAndInsertImage(blob);
              break;
            }
          }
        }
      });

      // 拖拽上传监听
      textarea.addEventListener('dragover', function(e) {
        e.preventDefault();
        textarea.style.borderColor = 'var(--accent-primary)';
      });
      textarea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        textarea.style.borderColor = 'var(--border-subtle)';
      });
      textarea.addEventListener('drop', function(e) {
        e.preventDefault();
        textarea.style.borderColor = 'var(--border-subtle)';
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          const file = e.dataTransfer.files[0];
          if (file.type.startsWith('image/')) {
            showToast('正在处理拖拽的图片...');
            processAndInsertImage(file);
          }
        }
      });
    }
