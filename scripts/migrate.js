const fs = require('fs')
const path = require('path')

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

async function runMigrations() {
  const token = process.env.SUPABASE_ACCESS_TOKEN
  const projectRef = process.env.SUPABASE_PROJECT_ID
  if (!token || !projectRef) {
    console.error('Error: Set SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID in your environment (or .env.local) before running this migration.')
    process.exitCode = 1
    return
  }

  const migrationsDir = path.join(__dirname, '../supabase/migrations')
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort()

  console.log('--- اجرای اسکریپت مایگریشن‌های پایگاه داده Supabase ---')

  for (const file of files) {
    const sqlPath = path.join(migrationsDir, file)
    const sql = fs.readFileSync(sqlPath, 'utf8')
    console.log(`\nدر حال اجرای مایگریشن: ${file}...`)

    try {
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

      console.log(`✓ مایگریشن ${file} با موفقیت اعمال شد.`)
    } catch (err) {
      console.error(`خطا در مایگریشن ${file}:`, err.message)
      process.exitCode = 1
      return
    }
  }

  console.log('\n✓ تمام مایگریشن‌ها با موفقیت اعمال شدند.')
}

runMigrations()
