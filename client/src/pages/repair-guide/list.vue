<template>
  <div class="page">
    <div v-if="project" class="project-info">
      <div class="project-name">{{ project.name }}</div>
      <div class="project-code">{{ project.code }}</div>
    </div>
    <div class="category-tabs">
      <span :class="['tab', currentCategory===c?'active':'']" v-for="c in categories" :key="c" @click="currentCategory=c;loadProcedures()">{{ c }}</span>
    </div>
    <div class="guide-list">
      <div v-for="g in procedures" :key="g._id" class="guide-card" @click="goDetail(g._id)">
        <div class="guide-title">{{ g.title }}</div>
        <div v-if="g.summary" class="guide-summary">{{ g.summary }}</div>
        <div class="guide-meta">
          <span class="tag tag-orange">{{ g.difficulty || '中级' }}</span>
          <span class="tag tag-green">{{ g.estimatedTime || '约60分钟' }}</span>
          <span class="tag tag-blue">{{ g.category || '拆装' }}</span>
        </div>
      </div>
    </div>
    <div v-if="procedures.length===0" class="empty">暂无维修指南</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../../api'

const route = useRoute()
const router = useRouter()
const project = ref(null)
const procedures = ref([])
const categories = ['全部', '拆装', '诊断', '保养']
const currentCategory = ref('全部')

const projectId = route.query.projectId || ''
if (projectId) { loadProject(); loadProcedures() }

async function loadProject() {
  try {
    const res = await api.get('/projects', { params: { projectId } })
    const d = res.data.data || []
    if (d.length > 0) project.value = d[0]
  } catch { project.value = { name: 'EDU Gen3 200kW', code: 'EDU3-200' } }
}

async function loadProcedures() {
  try {
    const params = { projectId }
    if (currentCategory.value !== '全部') params.category = currentCategory.value
    const res = await api.get('/procedures', { params })
    procedures.value = res.data.data || []
  } catch {
    procedures.value = [
      { _id: 'p1', title: '高压互锁故障排查', summary: '诊断高压互锁回路', difficulty: '中级', estimatedTime: '约60分钟', category: '诊断' },
      { _id: 'p2', title: '功率模块更换', summary: 'IGBT模块拆卸与安装', difficulty: '高级', estimatedTime: '约120分钟', category: '拆装' },
      { _id: 'p3', title: '控制器固件升级', summary: '通过诊断工具升级固件', difficulty: '初级', estimatedTime: '约30分钟', category: '保养' }
    ]
  }
}

function goDetail(id) { router.push(`/repair-guide/detail?id=${id}`) }
</script>

<style scoped>
.page { min-height: 100vh; padding: 20px; }
.project-info { background: linear-gradient(135deg, #1a6bff, #0052d9); margin: -20px -20px 16px; padding: 30px 20px; color: #fff; }
.project-name { font-size: 20px; font-weight: 700; margin-bottom: 4px; }
.project-code { font-size: 14px; opacity: 0.8; }
.category-tabs { display: flex; gap: 10px; margin-bottom: 20px; overflow-x: auto; }
.tab { padding: 8px 20px; border-radius: 20px; font-size: 13px; color: #666; cursor: pointer; white-space: nowrap; }
.tab.active { background: #1a6bff; color: #fff; }
.guide-card { background: #fff; border-radius: 16px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); cursor: pointer; }
.guide-title { font-size: 15px; font-weight: 600; color: #333; margin-bottom: 8px; }
.guide-summary { font-size: 13px; color: #666; margin-bottom: 12px; line-height: 1.5; }
.guide-meta { display: flex; gap: 8px; flex-wrap: wrap; }
.tag { display: inline-block; padding: 3px 10px; border-radius: 8px; font-size: 11px; }
.tag-orange { background: #fff3e0; color: #ff6b00; }
.tag-green { background: #e8f8e8; color: #07b107; }
.tag-blue { background: #e8f0ff; color: #1a6bff; }
.empty { text-align: center; padding: 60px; color: #999; }
</style>
