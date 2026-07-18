<template>
  <div class="page">
    <div class="search-area">
      <div class="search-box">
        <input class="search-input" placeholder="输入故障码，如 P0A0D" v-model="keyword" @keyup.enter="doSearch" />
        <button class="search-btn" @click="doSearch">搜索</button>
      </div>
    </div>
    <div v-if="results.length > 0" class="results">
      <div v-for="r in results" :key="r._id" class="result-card" @click="goResult(r._id)">
        <div class="result-header">
          <span class="result-code">{{ r.code }}</span>
          <span :class="['severity-tag', r.severity==='高'?'high':r.severity==='中'?'mid':'low']">{{ r.severity }}</span>
        </div>
        <div class="result-desc">{{ r.description }}</div>
        <div v-if="r.projectId" class="project-tag">{{ r.projectId }}</div>
      </div>
    </div>
    <div class="popular-section">
      <div class="section-title">热门故障码</div>
      <div v-for="c in popularCodes" :key="c._id" class="popular-item" @click="keyword=c.code;doSearch()">
        <span class="popular-code">{{ c.code }}</span>
        <span class="popular-desc">{{ c.description }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../api'

const router = useRouter()
const keyword = ref('')
const results = ref([])
const popularCodes = ref([])

loadPopular()
async function loadPopular() {
  try {
    const res = await api.get('/dtc', { params: { limit: 5 } })
    popularCodes.value = res.data.data || []
  } catch {
    popularCodes.value = [
      { code: 'P0A0D', description: '高压互锁回路故障', severity: '高', projectId: 'EDU3-200' },
      { code: 'P0A1E', description: '电机控制器温度过高', severity: '中', projectId: 'EDU3-200' },
      { code: 'P0562', description: '系统电压过低', severity: '中', projectId: 'MCU-400' }
    ]
  }
}

async function doSearch() {
  if (!keyword.value.trim()) return
  try {
    const res = await api.get('/dtc', { params: { keyword: keyword.value.trim().toUpperCase() } })
    results.value = res.data.data || []
  } catch {
    results.value = [
      { _id: 'd1', code: 'P0A0D', description: '高压互锁回路故障', severity: '高', solution: '检查高压互锁回路导通性' },
      { _id: 'd2', code: 'P0A0E', description: '高压互锁回路短路', severity: '高', solution: '检查互锁回路对地短路情况' }
    ]
  }
}

function goResult(id) { router.push(`/dtc-query/result?id=${id}`) }
</script>

<style scoped>
.page { min-height: 100vh; padding: 20px; }
.search-area { margin-bottom: 20px; }
.search-box { display: flex; gap: 10px; }
.search-input { flex: 1; padding: 12px 16px; border: 2px solid #e0e0e0; border-radius: 12px; font-size: 16px; outline: none; }
.search-input:focus { border-color: #1a6bff; }
.search-btn { padding: 12px 24px; background: #1a6bff; color: #fff; border: none; border-radius: 12px; cursor: pointer; font-size: 14px; }
.result-card { background: #fff; border-radius: 16px; padding: 16px; margin-bottom: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); cursor: pointer; }
.result-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.result-code { font-size: 20px; font-weight: 700; color: #1a6bff; font-family: monospace; }
.severity-tag { padding: 2px 10px; border-radius: 6px; font-size: 11px; }
.severity-tag.high { background: #ffe8e8; color: #e54545; }
.severity-tag.mid { background: #fff3e0; color: #ff6b00; }
.severity-tag.low { background: #e8f8e8; color: #07b107; }
.result-desc { font-size: 14px; color: #333; margin-bottom: 8px; }
.project-tag { font-size: 12px; color: #999; }
.popular-section { margin-top: 20px; }
.section-title { font-size: 16px; font-weight: 600; color: #222; margin-bottom: 12px; }
.popular-item { display: flex; align-items: center; padding: 12px 16px; background: #fff; margin-bottom: 8px; border-radius: 12px; cursor: pointer; }
.popular-code { font-size: 14px; font-weight: 600; color: #1a6bff; font-family: monospace; width: 80px; }
.popular-desc { font-size: 13px; color: #666; }
</style>
