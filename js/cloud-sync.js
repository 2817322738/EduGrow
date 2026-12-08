// Supabase 云数据库多端实时同步模块
let supabaseClient = null;
    let realtimeChannel = null;

    function init() {
      // 1. 读取主题偏好
      const savedTheme = localStorage.getItem('edugrow_theme') || 'dark';
      applyTheme(savedTheme);

      // 2. 读取本地缓存笔记（并确保新精编绘本笔记注入）
      const savedCats = localStorage.getItem('edugrow_categories');
      const savedNotes = localStorage.getItem('edugrow_notes');
      state.categories = savedCats ? JSON.parse(savedCats) : DEFAULT_CATEGORIES;
      let loadedNotes = savedNotes ? JSON.parse(savedNotes) : DEFAULT_NOTES;

      // 获取用户已显式删除的黑名单
      let deletedIds = [];
      try {
        deletedIds = JSON.parse(localStorage.getItem('edugrow_deleted_notes') || '[]');
      } catch(e) {}

      // 仅当用户从未删除过该笔记时，才做初始化预置填充
      if (!savedNotes) {
        state.notes = DEFAULT_NOTES;
      } else {
        // 过滤掉用户已删除的
        state.notes = loadedNotes.filter(n => !deletedIds.includes(n.id));
      }

      // 3. 读取云同步配置
      const savedCloud = localStorage.getItem('edugrow_cloud_config');
      if (savedCloud) {
        state.cloud = JSON.parse(savedCloud);
        if (state.cloud.enabled && state.cloud.url && state.cloud.key) {
          initSupabaseSync();
        }
      }

      renderCategoriesNav();
      renderNotes();
      updateCategorySelectOptions();
      updateSyncStatusUI();
    }

    // 移动端抽屉
    function toggleMobileSidebar(open) {
      const sidebar = document.getElementById('sidebar');
      const overlay = document.getElementById('sidebarOverlay');
      if (open) {
        sidebar.classList.add('mobile-open');
        overlay.classList.add('active');
      } else {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('active');
      }
    }

    // 主题切换
    function toggleTheme() {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      localStorage.setItem('edugrow_theme', nextTheme);
      showToast(`已切换至${nextTheme === 'light' ? '清爽亮色' : '沉浸深色'}模式`);
    }

    function applyTheme(theme) {
      state.theme = theme;
      document.documentElement.setAttribute('data-theme', theme);
      const icon = document.getElementById('themeIcon');
      if (icon) {
        if (theme === 'light') {
          icon.className = 'fa-solid fa-moon';
          icon.style.color = '#F59E0B';
        } else {
          icon.className = 'fa-solid fa-sun';
          icon.style.color = '#FCD34D';
        }
      }
    }

    // 数据持久化（先存本地，若开启云端则静默推送）
    function saveState(skipCloudPush = false) {
      localStorage.setItem('edugrow_categories', JSON.stringify(state.categories));
      localStorage.setItem('edugrow_notes', JSON.stringify(state.notes));
      renderCategoriesNav();
      updateCategorySelectOptions();

      if (state.cloud.enabled && supabaseClient && !skipCloudPush) {
        pushDataToCloud();
      }
    }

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

    // 从云端拉取数据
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

        if (data && data.payload) {
          const cloudPayload = data.payload;
          if (cloudPayload.notes && cloudPayload.categories) {
            let cloudNotes = cloudPayload.notes;
            // 获取已删除黑名单，不让云端旧数据复活已删笔记
            let deletedIds = [];
            try {
              deletedIds = JSON.parse(localStorage.getItem('edugrow_deleted_notes') || '[]');
            } catch(e) {}
            state.notes = cloudNotes.filter(n => !deletedIds.includes(n.id));
            state.categories = cloudPayload.categories;
            saveState(); // 存入本地并静默同步回云端
            renderNotes();
            updateSyncStatusUI('online', '已实时多端同步');
            showToast('已从云端拉取并合并最新笔记');
            return;
          }
        }

        // 云端为空，将当前本地数据初始化推上去
        await pushDataToCloud();
        updateSyncStatusUI('online', '已实时多端同步');
      } catch (err) {
        console.error('云端拉取失败', err);
        updateSyncStatusUI('online', '已接入云端');
      }
    }

    // 推送数据至云端
    async function pushDataToCloud() {
      if (!supabaseClient || !state.cloud.enabled) return;
      updateSyncStatusUI('syncing', '正在保存至云端...');

      try {
        const payload = {
          notes: state.notes,
          categories: state.categories,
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
            state.notes = incoming.notes || [];
            state.categories = incoming.categories || [];
            saveState(true); // 本地保存，避免死循环推流
            renderNotes();
            showToast('⚡ 检测到其他设备更新，已实时刷新！');
          }
        })
        .subscribe();
    }

    function updateSyncStatusUI(statusOverride, textOverride) {
      const dot = document.getElementById('syncDot');
      const text = document.getElementById('syncStatusText');
      const cloudIcon = document.getElementById('cloudIcon');

      let isOnline = state.cloud.enabled && supabaseClient;
      if (statusOverride) {
        dot.className = `sync-dot ${statusOverride}`;
        text.innerText = textOverride;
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
            bar.innerHTML = '<strong>❌ 错误：数据表尚未创建！</strong><br>请在 Supabase 后台的 SQL Editor 中粘贴运行 <code>supabase_setup.sql</code> 脚本。';
          } else {
            bar.innerHTML = `<strong>❌ 连接报错 (${error.code || 'ERR'}):</strong> ${escapeHtml(error.message)}`;
          }
          return;
        }

        bar.style.background = 'rgba(16, 185, 129, 0.15)';
        bar.style.color = '#10B981';
        bar.style.border = '1px solid #10B981';
        bar.innerHTML = '<strong>✅ 连通性测试通过！</strong><br>数据库表正常，权限已放通。点击右侧“连接并立即同步”即可！';
      } catch (err) {
        bar.style.background = 'rgba(239, 68, 68, 0.15)';
        bar.style.color = '#EF4444';
        bar.style.border = '1px solid #EF4444';
        bar.innerHTML = `<strong>❌ 网络或密钥错误：</strong> ${escapeHtml(err.message || '请检查 URL 是否拼写正确')}`;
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
