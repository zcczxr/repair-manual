<template>
  <div class="page">
    <div v-if="dtc" class="card">
      <div class="dtc-header">
        <span class="dtc-code">{{ dtc.code }}</span>
        <span :class="['severity-tag', dtc.severity==='高'?'high':dtc.severity==='中'?'mid':'low']">{{ dtc.severity }}</span>
      </div>
      <div class="dtc-desc">{{ dtc.description }}</div>
      <div v-if="dtc.dtcType" class="dtc-type">{{ dtc.dtcType }}</div>
      <div v-if="dtc.projectId" class="project-tag">{{ dtc.projectId }}</div>
    </div>
    <div v-if="dtc?.possibleCauses?.length" class="section">
      <div class="section-title">可能原因</div>
      <div v-for="(c, i) in dtc.possibleCauses" :key="i" class="list-item">• {{ c }}</div>
    </div>
    <div v-if="dtc?.diagnosisSteps?.length" class="section">
      <div class="section-title">诊断步骤</div>
      <div v-for="(s, i) in dtc.diagnosisSteps" :key="i" class="list-item">{{ i+1 }}. {{ s }}</div>
    </div>
    <div v-if="dtc?.solution" class="section">
      <div class="section-title">解决方案</div>
      <div class="solution-text">{{ dtc.solution }}</div>
    </div>
    <div v-if="dtc?.relatedProcedures?.length" class="section">
      <div class="section-title">相关维修指南</div>
      <div v-for="p in dtc.relatedProcedures" :key="p._id" class="related-item" @click="goGuide(p._id)">📖 {{ p.title }}</div>
    </div>
    <div class="fav-bar">
      <button :class="['fav-btn', isFav?'fav-active':'']" @click="toggleFav">{{ isFav ? '✅ 已收藏' : '☆ 收藏' }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../../../api'

const route = useRoute()
const router = useRouter()
const dtc = ref(null)
const isFav = ref(false)

loadDetail()
async function loadDetail() {
  try {
    const res = await api.get('/dtc', { params: { dtcId: route.query.id } })
    const data = res.data.data || []
    if (data.length > 0) dtc.value = data[0]
  } catch {
    dtc.value = {
      _id: route.query.id, code: 'P0A0D', description: '高压互锁回路故障', severity: '高',
      dtcType: '高压系统', projectId: 'EDU3-200',
      possibleCauses: ['高压连接器未完全插入', '互锁回路导线断开', '互锁回路接口端子损坏', '控制器内部互锁电路故障'],
      diagnosisSteps: ['连接诊断仪读取冻结帧数据', '检查所有高压连接器是否安装到位', '使用万用表测量互锁回路导通性', '逐段排查找到断开点'],
      solution: '修复或更换故障部件后，清除故障码并路试确认系统恢复正常。',
      relatedProcedures: [{ _id: 'p1', title: '高压互锁故障排查' }]
    }
  }
}

function toggleFav() { isFav.value = !isFav.value }
function goGuide(id) { router.push(`/repair-guide/detail?id=${id}`) }
</script>

<style scoped>
.page { min-height: 100vh; padding: 20px; padding-bottom: 80px; }
.card { background: #fff; border-radius: 16px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
.dtc-header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.dtc-code { font-size: 28px; font-weight: 700; color: #1a6bff; font-family: monospace; }
.severity-tag { padding: 3px 12px; border-radius: 6px; font-size: 12px; }
.severity-tag.high { background: #ffe8e8; color: #e54545; }
.severity-tag.mid { background: #fff3e0; color: #ff6b00; }
.severity-tag.low { background: #e8f8e8; color: #07b107; }
.dtc-desc { font-size: 16px; color: #333; margin-bottom: 12px; }
.dtc-type, .project-tag { display: inline-block; font-size: 12px; color: #999; margin-right: 8px; }
.section { background: #fff; border-radius: 16px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
.section-title { font-size: 16px; font-weight: 600; color: #222; margin-bottom: 12px; }
.list-item { font-size: 14px; color: #555; padding: 6px 0; line-height: 1.6; }
.solution-text { font-size: 14px; color: #07b107; line-height: 1.6; padding: 12px; background: #f0fff0; border-radius: 8px; }
.related-item { padding: 10px 12px; background: #f0f5ff; border-radius: 8px; margin-bottom: 8px; cursor: pointer; font-size: 13px; color: #1a6bff; }
.fav-bar { position: fixed; bottom: 60px; left: 0; right: 0; padding: 12px 20px; background: #fff; border-top: 1px solid #eee; }
.fav-btn { width: 100%; padding: 14px; border-radius: 12px; border: none; font-size: 15px; cursor: pointer; background: #f0f5ff; color: #1a6bff; }
.fav-btn.fav-active { background: #1a6bff; color: #fff; }
</style>
