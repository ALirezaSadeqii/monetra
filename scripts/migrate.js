const fs = require('fs')
const path = require('path')

// Optionally load environment variables from .env.local if present and not already set
try {
  if (process.loadEnvFile) {
    const envPath = path.join(__dirname, '../.env.local')
    if (fs.existsSync(envPath)) {
      process.loadEnvFile(envPath)
    }
  }
} catch {
  // Ignore if unable to load local env file
}

async function runMigration() {
  const token = process.env.SUPABASE_ACCESS_TOKEN
  const projectRef = process.env.SUPABASE_PROJECT_ID
  if (!token || !projectRef) {
    console.error('Error: Set SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID in your environment (or .env.local) before running this migration.')
    process.exitCode = 1
    return
  }
  const sqlPath = path.join(__dirname, '../supabase/migrations/001_initial_schema.sql')
  const sql = fs.readFileSync(sqlPath, 'utf8')

  console.log('--- اجرای اسکریپت مایگریشن پایگاه داده Supabase ---')
  console.log('فایل مایگریشن: supabase/migrations/001_initial_schema.sql')

  try {
    console.log('در حال ارسال دستورات به Supabase Management API...')
    const res = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query: sql })
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`خطای سرور: ${res.status} - ${errText}`)
    }

    console.log('✓ تمام جداول (investments, stocked_investments, demands, scholarships, withdrawals, transactions) با موفقیت ساخته شدند.')
    console.log('✓ توابع اتمیک تراکنش و محاسبه مانده حساب‌ها مستقر شدند.')
  } catch (err) {
    console.error('خطا در اعمال مایگریشن:', err.message)
  }
}

runMigration()
