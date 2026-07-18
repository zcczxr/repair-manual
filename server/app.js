require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const path = require('path')

const authRoutes = require('./routes/auth')
const projectRoutes = require('./routes/projects')
const procedureRoutes = require('./routes/repairProcedures')
const dtcRoutes = require('./routes/dtcCodes')
const favoriteRoutes = require('./routes/favorites')
const fileRoutes = require('./routes/files')
const userRoutes = require('./routes/users')

const app = express()
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use('/api/auth', authRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/procedures', procedureRoutes)
app.use('/api/dtc', dtcRoutes)
app.use('/api/favorites', favoriteRoutes)
app.use('/api/files', fileRoutes)
app.use('/api/users', userRoutes)

app.get('/api/health', (req, res) => res.json({ ok: true }))

const clientDist = path.join(__dirname, '..', 'client', 'dist')
app.use(express.static(clientDist))
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) res.sendFile(path.join(clientDist, 'index.html'))
})

const PORT = process.env.PORT || 3000
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB 已连接')
    app.listen(PORT, () => console.log(`服务器运行在 http://localhost:${PORT}`))
  })
  .catch(e => {
    console.error('MongoDB 连接失败:', e.message)
    console.log('将以无数据库模式启动...')
    app.listen(PORT, () => console.log(`服务器运行在 http://localhost:${PORT} (无数据库)`))
  })
