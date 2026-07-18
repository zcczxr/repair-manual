const git = require('isomorphic-git')
const fs = require('fs')
const path = require('path')

const dir = __dirname
const gitDir = path.join(dir, '.git')

async function main() {
  if (fs.existsSync(gitDir)) {
    console.log('Git 仓库已存在')
    return
  }

  await git.init({ fs, dir })
  console.log('✅ Git 仓库已初始化')

  const ignore = `node_modules/
server/node_modules/
client/node_modules/
client/dist/
.env
server/.env
*.log
uploads/*
!uploads/.gitkeep
.DS_Store
Thumbs.db
`
  fs.writeFileSync(path.join(dir, '.gitignore'), ignore)
  console.log('✅ .gitignore 已创建')

  const allFiles = []
  function walk(d) {
    const entries = fs.readdirSync(d)
    for (const e of entries) {
      const p = path.join(d, e)
      const stat = fs.statSync(p)
      if (e === '.git' || e === 'node_modules' || e === 'dist' || e === '.env') continue
      if (stat.isDirectory()) walk(p)
      else allFiles.push(p)
    }
  }
  walk(dir)

  for (const filepath of allFiles) {
    const rel = path.relative(dir, filepath).replace(/\\/g, '/')
    try {
      await git.add({ fs, dir, filepath: rel })
    } catch (e) {
      console.error(`跳过 ${rel}: ${e.message}`)
    }
  }
  console.log(`✅ 已暂存 ${allFiles.length} 个文件`)

  const sha = await git.commit({
    fs, dir,
    author: { name: 'Repair Manual', email: 'dev@repair-manual.com' },
    message: '初始提交 - 时代新安维修手册网页版'
  })
  console.log(`✅ 提交成功: ${sha.substring(0, 8)}`)
}

main().catch(e => console.error('失败:', e))
