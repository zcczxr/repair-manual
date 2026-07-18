<template>
  <div class="page">
    <div class="user-card">
      <div class="avatar">👤</div>
      <div class="user-info">
        <div class="user-name">{{ store.user?.name || store.user?.phone || '未登录' }}</div>
        <div class="user-role-tag">
          <span :class="['tag', roleTagClass]">{{ roleName }}</span>
          <span v-if="store.userStatus==='pending'" class="tag" style="background:#fff3e0;color:#ff6b00;">审核中</span>
          <span v-if="store.userStatus==='rejected'" class="tag" style="background:#ffe8e8;color:#e54545;">已拒绝</span>
        </div>
      </div>
      <button v-if="!store.loggedIn" class="login-btn" @click="goLogin">登录</button>
    </div>
    <div v-if="store.loggedIn && store.user" class="detail-card">
      <div class="detail-row"><span class="dt-label">姓名</span><span class="dt-value">{{ store.user.name || '-' }}</span></div>
      <div class="detail-row"><span class="dt-label">手机号</span><span class="dt-value">{{ store.user.phone || '-' }}</span></div>
      <div class="detail-row"><span class="dt-label">地址</span><span class="dt-value">{{ store.user.address || '-' }}</span></div>
      <div v-if="store.user.stationName" class="detail-row"><span class="dt-label">服务站</span><span class="dt-value">{{ store.user.stationName }}</span></div>
      <div v-if="store.user.engineerId" class="detail-row"><span class="dt-label">工程师编号</span><span class="dt-value">{{ store.user.engineerId }}</span></div>
    </div>
    <div v-if="store.loggedIn && store.userStatus==='approved'" class="stats-row">
      <div class="stat-item"><span class="stat-num">{{ favCount.procedure }}</span><span class="stat-label">收藏指南</span></div>
      <div class="stat-item"><span class="stat-num">{{ favCount.dtc }}</span><span class="stat-label">收藏故障码</span></div>
    </div>
    <div v-if="store.loggedIn && store.userStatus==='pending'" class="pending-card">
      <span class="pending-title">账号审核中</span>
      <span class="pending-desc">你的账号已提交，请等待管理员审核通过后即可使用全部功能</span>
    </div>
    <div v-if="!store.loggedIn" class="guest-card">
      <span class="guest-title">登录后可查看维修手册和故障码</span>
      <span class="guest-desc">请点击上方"登录"按钮，新用户请先注册</span>
    </div>
    <div v-if="store.loggedIn && store.userStatus==='approved'" class="menu-list">
      <div class="menu-item" @click="goFavorites"><span class="menu-icon">★</span><span class="menu-label">我的收藏</span><span class="menu-arrow">›</span></div>
    </div>
    <div v-if="store.isAdmin" class="menu-list" style="margin-top:16px;">
      <div class="menu-title">管理员功能</div>
      <div class="menu-item" @click="goAdmin"><span class="menu-icon icon-admin">⚙</span><span class="menu-label">管理后台</span><span class="menu-arrow">›</span></div>
    </div>
    <div v-if="store.loggedIn" class="menu-list" style="margin-top:16px;">
      <div class="menu-item" @click="doLogout"><span class="menu-icon">🚪</span><span class="menu-label">退出登录</span><span class="menu-arrow">›</span></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { getRoleName } from '../../utils/auth'
import api from '../../api'

const router = useRouter()
const store = useUserStore()
const favCount = ref({ procedure: 0, dtc: 0 })

const roleName = computed(() => getRoleName(store.userRole))
const roleTagClass = computed(() => {
  if (store.userRole === 'engineer') return 'tag tag-orange'
  if (store.userRole === 'admin') return 'tag tag-red'
  return 'tag tag-blue'
})

onMounted(() => { if (store.loggedIn && store.userStatus === 'approved') loadStats() })

async function loadStats() {
  try {
    const res = await api.get('/favorites')
    const data = res.data.data || []
    const f = { procedure: 0, dtc: 0 }
    data.forEach(i => { if (i.type === 'procedure') f.procedure++; else if (i.type === 'dtc') f.dtc++ })
    favCount.value = f
  } catch {}
}

function goLogin() { router.push('/register') }
function goFavorites() { router.push('/favorites') }
function goAdmin() { router.push('/admin') }
function doLogout() { store.logout(); router.push('/profile') }
</script>

<style scoped>
.page { min-height: 100vh; padding-bottom: 40px; }
.user-card { background: linear-gradient(135deg, #1a6bff, #0052d9); padding: 30px 20px; display: flex; align-items: center; color: #fff; }
.avatar { width: 50px; height: 50px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 24px; margin-right: 16px; flex-shrink: 0; }
.user-name { font-size: 17px; font-weight: 600; margin-bottom: 6px; }
.user-role-tag { display: flex; gap: 6px; }
.tag { display: inline-block; padding: 3px 12px; border-radius: 8px; font-size: 11px; }
.tag-blue { background: #e8f0ff; color: #1a6bff; }
.tag-orange { background: #fff3e0; color: #ff6b00; }
.tag-red { background: #ffe8e8; color: #e54545; }
.login-btn { margin-left: auto; padding: 8px 24px; background: rgba(255,255,255,0.2); color: #fff; border-radius: 40px; font-size: 13px; border: 2px solid rgba(255,255,255,0.3); cursor: pointer; }
.detail-card { background: #fff; margin: 16px 20px 0; padding: 16px 20px; border-radius: 16px; }
.detail-row { display: flex; padding: 8px 0; border-bottom: 1px solid #f5f5f5; }
.detail-row:last-child { border-bottom: none; }
.dt-label { font-size: 13px; color: #999; width: 80px; flex-shrink: 0; }
.dt-value { font-size: 13px; color: #333; flex: 1; }
.stats-row { display: flex; background: #fff; padding: 20px; margin: 16px 20px; border-radius: 16px; }
.stat-item { flex: 1; text-align: center; }
.stat-num { display: block; font-size: 18px; font-weight: 700; color: #1a6bff; }
.stat-label { display: block; font-size: 12px; color: #999; margin-top: 4px; }
.pending-card { background: #fff8e1; margin: 16px 20px; padding: 20px; border-radius: 16px; }
.pending-title { font-size: 15px; font-weight: 600; color: #f57c00; display: block; margin-bottom: 8px; }
.pending-desc { font-size: 13px; color: #666; line-height: 1.6; }
.guest-card { background: #f0f5ff; margin: 16px 20px; padding: 30px; border-radius: 16px; text-align: center; }
.guest-title { font-size: 14px; color: #1a6bff; font-weight: 500; display: block; margin-bottom: 8px; }
.guest-desc { font-size: 12px; color: #999; line-height: 1.5; }
.menu-list { background: #fff; border-radius: 16px; margin: 0 20px; }
.menu-title { font-size: 13px; color: #999; padding: 16px 20px 8px; }
.menu-item { display: flex; align-items: center; padding: 16px 20px; border-bottom: 1px solid #f5f5f5; cursor: pointer; }
.menu-item:last-child { border-bottom: none; }
.menu-icon { font-size: 16px; margin-right: 12px; width: 20px; text-align: center; }
.icon-admin { color: #ff6b00; }
.menu-label { flex: 1; font-size: 14px; color: #333; }
.menu-arrow { font-size: 16px; color: #ccc; }
</style>
