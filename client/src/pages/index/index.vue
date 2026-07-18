<template>
  <div class="page">
    <div class="header-bg">
      <div class="search-bar" @click="goSearch">
        <span class="search-icon">🔍</span>
        <span class="search-text">搜索维修手册或故障码...</span>
      </div>
    </div>
    <div class="login-prompt" v-if="!store.loggedIn">
      <span class="prompt-text">请登录后查看维修手册和故障码</span>
      <button class="prompt-btn" @click="goLogin">去登录</button>
    </div>
    <div class="quick-actions">
      <div class="action-card" @click="goProjects">
        <span class="action-icon">📋</span>
        <span class="action-label">项目列表</span>
      </div>
      <div class="action-card" @click="goManualList">
        <span class="action-icon">📘</span>
        <span class="action-label">维修手册</span>
      </div>
    </div>
    <div class="section-title">常用项目</div>
    <div class="project-grid">
      <div class="project-card" v-for="p in projects" :key="p.projectId" @click="goProject(p.projectId)">
        <div class="project-name">{{ p.name }}</div>
        <div class="project-code">{{ p.code }}</div>
        <span class="tag tag-blue">{{ p.type }}</span>
      </div>
    </div>
    <div class="section-title">最新维修指南</div>
    <div class="guide-list">
      <div class="guide-item" v-for="g in recentGuides" :key="g._id" @click="goGuideDetail(g._id)">
        <div class="guide-title">{{ g.title }}</div>
        <div class="guide-meta">
          <span class="tag tag-orange">{{ g.difficulty }}</span>
          <span class="tag tag-green">{{ g.estimatedTime }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import api from '../../api'

const router = useRouter()
const store = useUserStore()
const projects = ref([])
const recentGuides = ref([])

onMounted(() => { loadProjects(); loadRecentGuides() })

async function loadProjects() {
  try {
    const res = await api.get('/projects')
    projects.value = res.data.data || []
  } catch {
    projects.value = [
      { projectId: 'edu3-200', name: 'EDU Gen3 200kW', code: 'EDU3-200', type: '多合一' },
      { projectId: 'edu3-150', name: 'EDU Gen3 150kW', code: 'EDU3-150', type: '多合一' },
      { projectId: 'mcu-400', name: 'MCU 400V 平台', code: 'MCU-400', type: '电机控制器' },
      { projectId: 'mcu-800', name: 'MCU 800V 平台', code: 'MCU-800', type: '电机控制器' }
    ]
  }
}
async function loadRecentGuides() {
  try {
    const res = await api.get('/procedures', { params: { limit: 5 } })
    recentGuides.value = res.data.data || []
  } catch {
    recentGuides.value = [
      { _id: '1', title: 'EDU Gen3 200kW 高压互锁故障排查', difficulty: '中级', estimatedTime: '约60分钟' },
      { _id: '2', title: 'MCU 400V 功率模块更换流程', difficulty: '高级', estimatedTime: '约120分钟' },
      { _id: '3', title: '多合一控制器冷却液更换', difficulty: '初级', estimatedTime: '约30分钟' }
    ]
  }
}
function goLogin() { router.push('/profile') }
function goSearch() { router.push('/manual-list') }
function goProjects() { router.push('/project-list') }
function goManualList() { router.push('/manual-list') }
function goProject(id) { router.push(`/project-list?id=${id}`) }
function goGuideDetail(id) { router.push(`/repair-guide/detail?id=${id}`) }
</script>

<style scoped>
.page { min-height: 100vh; padding-bottom: 40px; }
.header-bg { background: linear-gradient(135deg, #1a6bff, #0052d9); padding: 30px 30px 60px; }
.search-bar { background: rgba(255,255,255,0.2); border-radius: 50px; padding: 12px 20px; display: flex; align-items: center; cursor: pointer; backdrop-filter: blur(10px); }
.search-icon { margin-right: 10px; font-size: 16px; }
.search-text { color: rgba(255,255,255,0.8); font-size: 14px; }
.login-prompt { background: #fff8e1; margin: 20px 30px 0; padding: 20px; border-radius: 16px; display: flex; align-items: center; justify-content: space-between; }
.prompt-text { font-size: 13px; color: #f57c00; }
.prompt-btn { padding: 8px 24px; background: #1a6bff; color: #fff; border-radius: 30px; font-size: 12px; border: none; cursor: pointer; }
.quick-actions { display: flex; margin: -40px 30px 0; gap: 20px; }
.action-card { flex: 1; background: #fff; border-radius: 16px; padding: 20px; text-align: center; box-shadow: 0 4px 16px rgba(0,0,0,0.08); cursor: pointer; }
.action-icon { font-size: 32px; display: block; margin-bottom: 8px; }
.action-label { font-size: 13px; color: #333; font-weight: 500; }
.section-title { font-size: 16px; font-weight: 600; padding: 20px 30px 12px; color: #222; }
.project-grid { display: flex; flex-wrap: wrap; padding: 0 30px; gap: 16px; }
.project-card { width: calc(50% - 8px); background: #fff; border-radius: 16px; padding: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); cursor: pointer; }
.project-name { font-size: 15px; font-weight: 600; color: #222; margin-bottom: 4px; }
.project-code { font-size: 12px; color: #999; margin-bottom: 8px; }
.tag { display: inline-block; padding: 3px 12px; border-radius: 8px; font-size: 11px; margin-right: 6px; }
.tag-blue { background: #e8f0ff; color: #1a6bff; }
.tag-orange { background: #fff3e0; color: #ff6b00; }
.tag-green { background: #e8f8e8; color: #07b107; }
.guide-list { padding: 0 30px; }
.guide-item { background: #fff; border-radius: 16px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); cursor: pointer; }
.guide-title { font-size: 14px; font-weight: 500; color: #333; margin-bottom: 12px; line-height: 1.4; }
.guide-meta { display: flex; align-items: center; gap: 8px; }
</style>
