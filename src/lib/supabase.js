import { createClient } from '@supabase/supabase-js'

// 请在 Supabase 官网 (https://supabase.com/) 创建项目后
// 在 Project Settings -> API 中获取以下两个值
const supabaseUrl = 'https://znpoaoongbaojxmvbpcr.supabase.co' // 请替换为真实的 URL
const supabaseAnonKey = 'sb_publishable_ujYrrv1ajX3CWxXpinzcVw_QFQYTuVw' // 请替换为真实的 Key

// 只有当用户填入了真实的 URL 时才初始化，否则导出一个空对象或模拟对象防止报错
export const supabase = (supabaseUrl && !supabaseUrl.includes('your-project-url')) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : { 
      from: () => ({ 
        select: () => Promise.resolve({ data: [], error: null }),
        upsert: () => Promise.resolve({ error: null })
      }),
      supabaseUrl: supabaseUrl 
    }
