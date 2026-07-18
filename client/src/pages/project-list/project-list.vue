<template>
  <div class="page">
    <div class="header"><span class="header-title">项目列表</span></div>
    <div v-for="p in projects" :key="p.projectId" class="project-card" @click="goProject(p)">
      <div class="project-name">{{ p.name }}</div>
      <div class="project-code">{{ p.code }}</div>
      <div class="project-desc">{{ p.description }}</div>
      <span class="tag tag-blue">{{ p.type }}</span>
    </div>
    <div v-if="projects.length===0" class="empty">暂无项目数据</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../../api'

const route = useRoute()
const router = useRouter()
const projects = ref([])

loadProjects()
async function loadProjects() {
  try {
    const params = {}
    if (route.query.id) params.projectId = route.query.id
    const res = await api.get('/projects', { params })
    projects.value = res.data.data || []
  } catch {
    projects.value = [
      { projectId: 'EDU3-200', name: 'EDU Gen3 200kW', code: 'EDU3-200', type: '多合一', description: '第三代电驱系统，200kW功率等级' },
      { projectId: 'EDU3-150', name: 'EDU Gen3 150kW', code: 'EDU3-150', type: '多合一', description: '第三代电驱系统，150kW功率等级' },
      { projectId: 'MCU-400', name: 'MCU 400V 平台', code: 'MCU-400', type: '电机控制器', description: '400V电压平台电机控制器系列' },
      { projectId: 'MCU-800', name: 'MCU 800V 平台', code: 'MCU-800', type: '电机控制器', description: '800V电压平台电机控制器系列' }
    ]
  }
}

function goProject(p) { router.push(`/repair-guide?projectId=${p.projectId}`) }
</script>

<style scoped>
.page { min-height: 100vh; padding: 20px; }
.header { margin-bottom: 16px; }
.header-title { font-size: 20px; font-weight: 700; color: #222; }
.project-card { background: #fff; border-radius: 16px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); cursor: pointer; }
.project-name { font-size: 16px; font-weight: 600; color: #222; margin-bottom: 4px; }
.project-code { font-size: 13px; color: #999; margin-bottom: 8px; }
.project-desc { font-size: 13px; color: #666; margin-bottom: 12px; line-height: 1.5; }
.tag { display: inline-block; padding: 3px 12px; border-radius: 8px; font-size: 11px; }
.tag-blue { background: #e8f0ff; color: #1a6bff; }
.empty { text-align: center; padding: 60px 20px; color: #999; }
</style>
