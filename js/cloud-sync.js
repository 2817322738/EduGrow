// Supabase 云数据库多端实时同步模块
let supabaseClient = null;
let realtimeChannel = null;
const SYNC_CLIENT_ID = 'client-' + Math.random().toString(36).slice(2, 10);

// ==========================================
// 🌐 Supabase 云端多端实时同步核心引擎
// ==========================================
    function initSupabaseSync() {
      try {
        if (!window.supabase) {
          console.warn('Supabase SDK 未就绪');
          return;
        }
        supabaseClient = window.supabase.createClient(state.cloud.url, state.cloud.key);
        updateSyncStatusUI('syncing', '正在连接云端...');

        // 首次连接：从云端拉取最新数据
        pullDataFromCloud();

        // 订阅实时变更广播（WebSocket 极速响应）
        subscribeRealtimeChanges();
      } catch (e) {
        console.error('初始化 Supabase 失败', e);
        updateSyncStatusUI('offline', '云端连接失败');
      }
    }

    // 从云端拉取数据（智能双向增量合并，绝不让云端旧数据覆盖本地新笔记）
    async function pullDataFromCloud() {
      if (!supabaseClient) return;
      updateSyncStatusUI('syncing', '正在同步数据...');
      try {
        const { data, error } = await supabaseClient
          .from('edugrow_sync')
          .select('payload, updated_at')
          .eq('vault_key', state.cloud.userKey || 'my_edugrow_vault')
          .maybeSingle();

        if (error) throw error;

        // 获取本地已删除黑名单，并与云端黑名单合并，防止已删笔记/板块复活
        let deletedIds = getDeletedNoteIds();
        let deletedCatIds = getDeletedCategoryIds();

        if (data && data.payload) {
          const cloudPayload = data.payload;
          const cloudNotes = Array.isArray(cloudPayload.notes) ? cloudPayload.notes : [];
          const cloudCats = Array.isArray(cloudPayload.categories) ? cloudPayload.categories : [];
          const cloudDeletedNotes = Array.isArray(cloudPayload.deletedNotes) ? cloudPayload.deletedNotes : [];
          const cloudDeletedCats = Array.isArray(cloudPayload.deletedCategories) ? cloudPayload.deletedCategories : [];

          deletedIds = Array.from(new Set([...deletedIds, ...cloudDeletedNotes]));
          deletedCatIds = Array.from(new Set([...deletedCatIds, ...cloudDeletedCats]));
          saveDeletedNoteIds(deletedIds);
          saveDeletedCategoryIds(deletedCatIds);

          // 1. 合并板块：仅保留未被删除的板块（不复活已删除的预设板块）
          let mergedCatsMap = new Map();
          DEFAULT_CATEGORIES
            .filter(c => !deletedCatIds.includes(c.id))
            .forEach(c => mergedCatsMap.set(c.id, { ...c }));
          cloudCats
            .filter(c => !deletedCatIds.includes(c.id))
            .forEach(c => mergedCatsMap.set(c.id, c));
          state.categories
            .filter(c => !deletedCatIds.includes(c.id))
            .forEach(c => {
              const existing = mergedCatsMap.get(c.id);
              if (!existing || (c.updatedAt && (!existing.updatedAt || c.updatedAt >= existing.updatedAt))) {
                mergedCatsMap.set(c.id, c);
              }
            });
          state.categories = Array.from(mergedCatsMap.values());

          // 2. 核心合并笔记：按 updatedAt 时间戳择优合并，避免旧快照覆盖新修改
          let mergedNotesMap = new Map();
          cloudNotes
            .filter(n => !deletedIds.includes(n.id))
            .forEach(n => mergedNotesMap.set(n.id, n));
          state.notes
            .filter(n => !deletedIds.includes(n.id))
            .forEach(n => {
              const existing = mergedNotesMap.get(n.id);
              if (!existing || (n.updatedAt && (!existing.updatedAt || n.updatedAt >= existing.updatedAt))) {
                mergedNotesMap.set(n.id, n);
              }
            });
          // 兜底并入系统代码里最新发布的预置笔记（只要用户没删除过）
          DEFAULT_NOTES
            .filter(n => !deletedIds.includes(n.id))
            .forEach(n => {
              if (!mergedNotesMap.has(n.id)) {
                mergedNotesMap.set(n.id, { ...n, tags: Array.isArray(n.tags) ? [...n.tags] : [] });
              }
            });

          state.notes = Array.from(mergedNotesMap.values());

          // 3. 同步课本图文画册
          if (Array.isArray(cloudPayload.gallery) && typeof galleryState !== 'undefined') {
            galleryState.items = cloudPayload.gallery;
            localStorage.setItem('edugrow_gallery_items', JSON.stringify(galleryState.items));
            updateGalleryCountBadge();
            renderGalleryItems();
          }

          // 4. 同步授课准备模块（按 updatedAt 择优）
          if (cloudPayload.prep && typeof cloudPayload.prep === 'object' && typeof prepState !== 'undefined') {
            const cloudPrepTime = cloudPayload.prep.updatedAt || '';
            const localPrepTime = prepState.updatedAt || '';
            if (!localPrepTime || cloudPrepTime >= localPrepTime) {
              prepState = { ...createDefaultPrepState(), ...cloudPayload.prep };
              localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(prepState));
              updatePrepNavBadge();
              if (isPrepViewActive()) renderPrepView();
            }
          }

          // 5. 同步 To Do 日程模块（按 updatedAt 择优）
          if (cloudPayload.todo && typeof cloudPayload.todo === 'object' && typeof todoState !== 'undefined') {
            const cloudTodoTime = cloudPayload.todo.updatedAt || '';
            const localTodoTime = todoState.updatedAt || '';
            if (!localTodoTime || cloudTodoTime >= localTodoTime) {
              todoState = { ...todoState, items: Array.isArray(cloudPayload.todo.items) ? cloudPayload.todo.items : [], updatedAt: cloudTodoTime };
              localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify({ items: todoState.items, filter: todoState.filter, updatedAt: todoState.updatedAt }));
              updateTodoNavBadge();
              if (isTodoViewActive()) renderTodoView();
            }
          }

          // 6. 同步学情反馈标签库与常用学生名单（按 updatedAt 择优）
          if (cloudPayload.feedback && typeof cloudPayload.feedback === 'object' && typeof feedbackState !== 'undefined') {
            const cloudFbTime = cloudPayload.feedback.updatedAt || '';
            const localFbTime = feedbackState.updatedAt || '';
            if (!localFbTime || cloudFbTime >= localFbTime) {
              feedbackState = { ...createDefaultFeedbackState(), ...cloudPayload.feedback };
              localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbackState));
            }
          }

          // 7. 同步第一节课全流程 SOP（按 updatedAt 择优）
          if (cloudPayload.firstLesson && Array.isArray(cloudPayload.firstLesson.stages) && typeof firstLessonState !== 'undefined') {
            const cloudFlTime = cloudPayload.firstLesson.updatedAt || '';
            const localFlTime = firstLessonState.updatedAt || '';
            if (!localFlTime || cloudFlTime >= localFlTime) {
              firstLessonState = cloudPayload.firstLesson;
              localStorage.setItem(FIRST_LESSON_STORAGE_KEY, JSON.stringify(firstLessonState));
              if (typeof updateFirstLessonBadge === 'function') updateFirstLessonBadge();
              if (typeof isFirstLessonTabActive === 'function' && isFirstLessonTabActive()) renderFirstLessonSOP();
            }
          }

          // 8. 同步体验课全流程 SOP（禁止旧版缓存设备的 roles 快照回写覆盖新版多场次 sessions）
          if (cloudPayload.trialLesson && typeof cloudPayload.trialLesson === 'object' && typeof trialLessonState !== 'undefined') {
            const incomingHasSessions = Array.isArray(cloudPayload.trialLesson.sessions) && cloudPayload.trialLesson.sessions.length > 0;
            const localHasSessions = Array.isArray(trialLessonState.sessions) && trialLessonState.sessions.length > 0;
            const cloudTlTime = cloudPayload.trialLesson.updatedAt || '';
            const localTlTime = trialLessonState.updatedAt || '';
            if ((incomingHasSessions || !localHasSessions) && (!localTlTime || cloudTlTime >= localTlTime)) {
              trialLessonState = typeof normalizeTrialLessonState === 'function'
                ? normalizeTrialLessonState(cloudPayload.trialLesson)
                : cloudPayload.trialLesson;
              localStorage.setItem(TRIAL_LESSON_STORAGE_KEY, JSON.stringify(trialLessonState));
              if (typeof updateTrialLessonBadge === 'function') updateTrialLessonBadge();
              if (typeof isTrialLessonTabActive === 'function' && isTrialLessonTabActive()) renderTrialLessonSOP();
            }
          }

          if (state.currentCategory !== 'all' && !state.categories.some(c => c.id === state.currentCategory)) {
            state.currentCategory = 'all';
          }

          saveState(); // 保存到本地并静默推送到云端更新为最新全集
          renderCategoriesNav();
          renderNotes();
          updateSyncStatusUI('online', '已实时多端同步');
          showToast('已完成双向智能同步，最新笔记已就绪！');
          return;
        }

        // 云端为空，将当前本地数据初始化推上去
        await pushDataToCloud();
        updateSyncStatusUI('online', '已实时多端同步');
      } catch (err) {
        console.error('云端拉取失败', err);
        updateSyncStatusUI('offline', '云端拉取失败');
      }
    }

    // 推送数据至云端
    async function pushDataToCloud() {
      if (!supabaseClient || !state.cloud.enabled) return;
      updateSyncStatusUI('syncing', '正在保存至云端...');

      try {
        const payload = {
          clientId: SYNC_CLIENT_ID,
          notes: state.notes,
          categories: state.categories,
          gallery: typeof galleryState !== 'undefined' ? galleryState.items : [],
          prep: typeof prepState !== 'undefined' ? prepState : null,
          firstLesson: typeof firstLessonState !== 'undefined' ? firstLessonState : null,
          trialLesson: typeof trialLessonState !== 'undefined' ? trialLessonState : null,
          feedback: typeof feedbackState !== 'undefined' ? feedbackState : null,
          todo: typeof todoState !== 'undefined' ? { items: todoState.items, updatedAt: todoState.updatedAt } : null,
          deletedNotes: getDeletedNoteIds(),
          deletedCategories: getDeletedCategoryIds(),
          updated_at: new Date().toISOString()
        };

        const { error } = await supabaseClient
          .from('edugrow_sync')
          .upsert({
            vault_key: state.cloud.userKey || 'my_edugrow_vault',
            payload: payload,
            updated_at: new Date().toISOString()
          }, { onConflict: 'vault_key' });

        if (error) throw error;
        updateSyncStatusUI('online', '已实时多端同步');
      } catch (err) {
        console.error('云端推送失败', err);
        updateSyncStatusUI('offline', '云端同步异常');
      }
    }

    // 开启 Supabase Realtime 实时双向监听
    function subscribeRealtimeChanges() {
      if (!supabaseClient) return;
      if (realtimeChannel) realtimeChannel.unsubscribe();

      realtimeChannel = supabaseClient
        .channel('edugrow_realtime')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'edugrow_sync',
          filter: `vault_key=eq.${state.cloud.userKey || 'my_edugrow_vault'}`
        }, (payload) => {
          console.log('⚡ 监听到其他设备的实时更新:', payload);
          if (payload.new && payload.new.payload) {
            const incoming = payload.new.payload;
            // 忽略本标签页自己刚刚推送产生的回声，避免整页重刷与视图跳动
            if (incoming.clientId && incoming.clientId === SYNC_CLIENT_ID) {
              return;
            }
            const incomingDeletedNotes = Array.isArray(incoming.deletedNotes) ? incoming.deletedNotes : [];
            const incomingDeletedCats = Array.isArray(incoming.deletedCategories) ? incoming.deletedCategories : [];

            const deletedIds = Array.from(new Set([...getDeletedNoteIds(), ...incomingDeletedNotes]));
            const deletedCatIds = Array.from(new Set([...getDeletedCategoryIds(), ...incomingDeletedCats]));
            saveDeletedNoteIds(deletedIds);
            saveDeletedCategoryIds(deletedCatIds);

            const incomingNotes = Array.isArray(incoming.notes) ? incoming.notes : [];
            const incomingCats = Array.isArray(incoming.categories) ? incoming.categories : [];

            // 智能合并，防止其他端旧快照把本机刚更新的代码内置笔记冲掉
            let mergedNotesMap = new Map();
            incomingNotes.filter(n => !deletedIds.includes(n.id)).forEach(n => mergedNotesMap.set(n.id, n));
            DEFAULT_NOTES.filter(n => !deletedIds.includes(n.id)).forEach(n => {
              if (!mergedNotesMap.has(n.id)) mergedNotesMap.set(n.id, { ...n, tags: Array.isArray(n.tags) ? [...n.tags] : [] });
            });

            state.notes = Array.from(mergedNotesMap.values());
            if (Array.isArray(incoming.categories)) {
              state.categories = incomingCats.filter(c => !deletedCatIds.includes(c.id));
            }

            if (Array.isArray(incoming.gallery) && typeof galleryState !== 'undefined') {
              galleryState.items = incoming.gallery;
              localStorage.setItem('edugrow_gallery_items', JSON.stringify(galleryState.items));
              updateGalleryCountBadge();
              renderGalleryItems();
            }

            if (incoming.prep && typeof incoming.prep === 'object' && typeof prepState !== 'undefined') {
              prepState = { ...createDefaultPrepState(), ...incoming.prep };
              localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(prepState));
              updatePrepNavBadge();
              if (isPrepViewActive()) renderPrepView();
            }

            if (incoming.todo && typeof incoming.todo === 'object' && typeof todoState !== 'undefined') {
              todoState = { ...todoState, items: Array.isArray(incoming.todo.items) ? incoming.todo.items : [], updatedAt: incoming.todo.updatedAt || '' };
              localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify({ items: todoState.items, filter: todoState.filter, updatedAt: todoState.updatedAt }));
              updateTodoNavBadge();
              if (isTodoViewActive()) renderTodoView();
            }

            if (incoming.feedback && typeof incoming.feedback === 'object' && typeof feedbackState !== 'undefined') {
              feedbackState = { ...createDefaultFeedbackState(), ...incoming.feedback };
              localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbackState));
            }

            if (incoming.firstLesson && Array.isArray(incoming.firstLesson.stages) && typeof firstLessonState !== 'undefined') {
              const incomingFlTime = incoming.firstLesson.updatedAt || '';
              const localFlTime = firstLessonState.updatedAt || '';
              if (!localFlTime || incomingFlTime >= localFlTime) {
                firstLessonState = incoming.firstLesson;
                localStorage.setItem(FIRST_LESSON_STORAGE_KEY, JSON.stringify(firstLessonState));
                if (typeof updateFirstLessonBadge === 'function') updateFirstLessonBadge();
                if (typeof isFirstLessonTabActive === 'function' && isFirstLessonTabActive()) renderFirstLessonSOP();
              }
            }

            if (incoming.trialLesson && typeof incoming.trialLesson === 'object' && typeof trialLessonState !== 'undefined') {
              const incomingHasSessions = Array.isArray(incoming.trialLesson.sessions) && incoming.trialLesson.sessions.length > 0;
              const localHasSessions = Array.isArray(trialLessonState.sessions) && trialLessonState.sessions.length > 0;
              const incomingTlTime = incoming.trialLesson.updatedAt || '';
              const localTlTime = trialLessonState.updatedAt || '';
              // 拒绝旧版缓存端推上来的 legacy roles 快照，防止覆盖新版多场次与已补回的条目
              if ((incomingHasSessions || !localHasSessions) && (!localTlTime || incomingTlTime >= localTlTime)) {
                trialLessonState = typeof normalizeTrialLessonState === 'function'
                  ? normalizeTrialLessonState(incoming.trialLesson)
                  : incoming.trialLesson;
                localStorage.setItem(TRIAL_LESSON_STORAGE_KEY, JSON.stringify(trialLessonState));
                if (typeof updateTrialLessonBadge === 'function') updateTrialLessonBadge();
                if (typeof isTrialLessonTabActive === 'function' && isTrialLessonTabActive()) renderTrialLessonSOP();
              }
            }

            if (state.currentCategory !== 'all' && !state.categories.some(c => c.id === state.currentCategory)) {
              state.currentCategory = 'all';
            }

            saveState(true); // 本地保存，避免死循环推流
            renderCategoriesNav();
            renderNotes();
            showToast('检测到其他设备更新，已实时刷新！');
          }
        })
        .subscribe();
    }

    function updateSyncStatusUI(statusOverride, textOverride) {
      const dot = document.getElementById('syncDot');
      const text = document.getElementById('syncStatusText');
      const cloudIcon = document.getElementById('cloudIcon');
      if (!dot || !text || !cloudIcon) return;

      const isOnline = state.cloud.enabled && supabaseClient;
      if (statusOverride) {
        dot.className = statusOverride === 'online' ? 'sync-dot' : `sync-dot ${statusOverride}`;
        text.innerText = textOverride;
        cloudIcon.style.color = statusOverride === 'online'
          ? '#10B981'
          : (statusOverride === 'syncing' ? '#F59E0B' : 'inherit');
      } else if (isOnline) {
        dot.className = 'sync-dot';
        text.innerText = '云端实时同步中';
        cloudIcon.style.color = '#10B981';
      } else {
        dot.className = 'sync-dot offline';
        text.innerText = '本地离线存储';
        cloudIcon.style.color = 'inherit';
      }
    }

    // 云端配置弹窗
    function openSyncModal() {
      document.getElementById('syncSupabaseUrl').value = state.cloud.url || '';
      document.getElementById('syncSupabaseKey').value = state.cloud.key || '';
      document.getElementById('syncSecretKey').value = state.cloud.userKey || 'my_edugrow_vault';
      document.getElementById('syncModal').classList.add('active');
      toggleMobileSidebar(false);
    }

    function closeSyncModal() {
      document.getElementById('syncModal').classList.remove('active');
    }

    function saveCloudConfig() {
      let url = document.getElementById('syncSupabaseUrl').value.trim();
      const key = document.getElementById('syncSupabaseKey').value.trim();
      const userKey = document.getElementById('syncSecretKey').value.trim() || 'my_edugrow_vault';

      if (!url || !key) {
        alert('请完整填写 Supabase Project URL 和 Anon Key！');
        return;
      }

      // 智能净化 URL：如果带了 /rest/v1 等多余后缀，自动提取主域名
      try {
        const parsed = new URL(url.startsWith('http') ? url : 'https://' + url);
        url = `${parsed.protocol}//${parsed.host}`;
      } catch (e) {
        url = url.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
      }

      state.cloud = {
        enabled: true,
        url,
        key,
        userKey
      };

      localStorage.setItem('edugrow_cloud_config', JSON.stringify(state.cloud));
      closeSyncModal();
      showToast('正在连接 Supabase 云数据库...');
      initSupabaseSync();
    }

    // 测试云端连通性与建表状态
    async function testCloudConnection() {
      let url = document.getElementById('syncSupabaseUrl').value.trim();
      const key = document.getElementById('syncSupabaseKey').value.trim();
      const userKey = document.getElementById('syncSecretKey').value.trim() || 'my_edugrow_vault';
      const bar = document.getElementById('syncDiagnoseBar');

      if (!url || !key) {
        alert('请先输入 Supabase URL 与 Key 后再进行诊断！');
        return;
      }

      try {
        const parsed = new URL(url.startsWith('http') ? url : 'https://' + url);
        url = `${parsed.protocol}//${parsed.host}`;
      } catch (e) {
        url = url.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
      }

      bar.style.display = 'block';
      bar.style.background = 'rgba(245, 158, 11, 0.15)';
      bar.style.color = '#F59E0B';
      bar.style.border = '1px solid #F59E0B';
      bar.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 正在连接 Supabase 并验证数据表权限...';

      try {
        if (!window.supabase) {
          bar.style.background = 'rgba(239, 68, 68, 0.15)';
          bar.style.color = '#EF4444';
          bar.style.border = '1px solid #EF4444';
          bar.innerHTML = '<strong><i class="fa-solid fa-circle-xmark"></i> SDK 未就绪：</strong> Supabase 客户端库尚未加载成功，请检查网络连接后刷新页面重试。';
          return;
        }
        const testClient = window.supabase.createClient(url, key);
        // 尝试读写测试
        const { data, error } = await testClient
          .from('edugrow_sync')
          .select('vault_key')
          .limit(1);

        if (error) {
          bar.style.background = 'rgba(239, 68, 68, 0.15)';
          bar.style.color = '#EF4444';
          bar.style.border = '1px solid #EF4444';
          if (error.code === '42P01' || error.message.includes('relation "public.edugrow_sync" does not exist')) {
            bar.innerHTML = '<strong><i class="fa-solid fa-circle-xmark"></i> 错误：数据表尚未创建！</strong><br>请在 Supabase 后台的 SQL Editor 中粘贴运行 <code>supabase_setup.sql</code> 脚本。';
          } else {
            bar.innerHTML = `<strong><i class="fa-solid fa-circle-xmark"></i> 连接报错 (${error.code || 'ERR'}):</strong> ${escapeHtml(error.message)}`;
          }
          return;
        }

        bar.style.background = 'rgba(16, 185, 129, 0.15)';
        bar.style.color = '#10B981';
        bar.style.border = '1px solid #10B981';
        bar.innerHTML = '<strong><i class="fa-solid fa-circle-check"></i> 连通性测试通过！</strong><br>数据库表正常，权限已放通。点击右侧“连接并立即同步”即可！';
      } catch (err) {
        bar.style.background = 'rgba(239, 68, 68, 0.15)';
        bar.style.color = '#EF4444';
        bar.style.border = '1px solid #EF4444';
        bar.innerHTML = `<strong><i class="fa-solid fa-circle-xmark"></i> 网络或密钥错误：</strong> ${escapeHtml(err.message || '请检查 URL 是否拼写正确')}`;
      }
    }

    function disconnectCloudSync() {
      state.cloud.enabled = false;
      localStorage.removeItem('edugrow_cloud_config');
      if (realtimeChannel) realtimeChannel.unsubscribe();
      supabaseClient = null;
      updateSyncStatusUI();
      closeSyncModal();
      showToast('已断开云同步，恢复本地存储模式');
    }

    // 手动触发一次云端双向同步（拉取最新云端数据并合并推送）
    async function manualSyncNow() {
      if (!state.cloud.enabled || !state.cloud.url || !state.cloud.key) {
        openSyncModal();
        showToast('请先连接 Supabase 云同步');
        return;
      }
      const btn = document.getElementById('btnManualSync');
      if (btn) btn.classList.add('is-spinning');
      try {
        await initSupabaseSync();
        showToast('已完成云端双向同步');
      } catch (e) {
        showToast('云端同步失败，请检查网络连接');
      } finally {
        if (btn) btn.classList.remove('is-spinning');
      }
    }

    // 强制绕过手机/浏览器缓存加载最新页面（保留当前视图 hash）
    async function forceRefreshApp() {
      showToast('正在拉取最新版页面…');
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister()));
        }
      } catch (e) {}
      const url = new URL(window.location.href);
      url.searchParams.set('_v', String(Date.now()));
      window.location.replace(url.toString());
    }
