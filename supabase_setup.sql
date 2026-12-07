-- ========================================================
-- EduGrow 多端实时同步建表与彻底权限放通脚本（Supabase SQL）
-- 解决 42501 permission denied for table edugrow_sync
-- ========================================================

-- 1. 创建表结构
CREATE TABLE IF NOT EXISTS public.edugrow_sync (
  vault_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. 赋予 anon（匿名公钥）和 authenticated（登录用户）对该表的完全读写权限（核心关键！）
GRANT ALL ON TABLE public.edugrow_sync TO anon;
GRANT ALL ON TABLE public.edugrow_sync TO authenticated;
GRANT ALL ON TABLE public.edugrow_sync TO service_role;

-- 3. 启用行级安全性（RLS）
ALTER TABLE public.edugrow_sync ENABLE ROW LEVEL SECURITY;

-- 4. 彻底清理旧策略并创建全放通策略
DROP POLICY IF EXISTS "允许公开读写 EduGrow 同步数据" ON public.edugrow_sync;
DROP POLICY IF EXISTS "Allow all for anon" ON public.edugrow_sync;

CREATE POLICY "Allow all for anon"
ON public.edugrow_sync
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- 5. 将表加入 Supabase 实时广播通道
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
      AND schemaname = 'public' 
      AND tablename = 'edugrow_sync'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.edugrow_sync;
  END IF;
END $$;
