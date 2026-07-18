<template>
  <div class="page">
    <div v-if="procedure" class="header">
      <div class="title">{{ procedure.title }}</div>
      <div class="tags">
        <span class="tag tag-orange">{{ procedure.difficulty || '中级' }}</span>
        <span class="tag tag-green">{{ procedure.estimatedTime || '约60分钟' }}</span>
        <span class="tag tag-blue">{{ procedure.category || '拆装' }}</span>
      </div>
    </div>
    <div v-if="procedure?.tools?.length" class="section">
      <div class="section-title">所需工具</div>
      <div class="tools-wrap">
        <span class="tool-tag" v-for="t in procedure.tools" :key="t">{{ t }}</span>
      </div>
    </div>
    <div v-if="procedure?.precautions" class="section">
      <div class="section-title">安全注意事项</div>
      <div class="precaution-text">{{ procedure.precautions }}</div>
    </div>
    <div class="section">
      <div class="section-title">维修步骤</div>
      <div class="steps">
        <div v-for="s in procedure?.steps" :key="s.stepNo" class="step">
          <div class="step-header">
            <div class="step-num">{{ s.stepNo }}</div>
            <div class="step-title">{{ s.title }}</div>
          </div>
          <div class="step-desc">{{ s.description }}</div>
          <div v-if="s.warnings" class="step-warning">⚠️ {{ s.warnings }}</div>
        </div>
      </div>
    </div>
    <div v-if="procedure?.torqueSpecs" class="section">
      <div class="section-title">扭矩规格</div>
      <div class="torque-text" style="white-space:pre-line">{{ procedure.torqueSpecs }}</div>
    </div>
    <div v-if="procedure" class="fav-bar">
      <button :class="['fav-btn', isFav?'fav-active':'']" @click="toggleFav">{{ isFav ? '✅ 已收藏' : '☆ 收藏' }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../../../stores/user'
import api from '../../../api'

const route = useRoute()
const store = useUserStore()
const procedure = ref(null)
const isFav = ref(false)

onMounted(() => {
  if (route.query.id) { loadDetail(); checkFav() }
})

async function loadDetail() {
  try {
    const res = await api.get('/procedures', { params: { procedureId: route.query.id } })
    const data = res.data.data || []
    if (data.length > 0) procedure.value = data[0]
  } catch {
    procedure.value = {
      _id: route.query.id, title: '高压互锁故障排查', difficulty: '中级', estimatedTime: '约60分钟', category: '诊断',
      tools: ['万用表', '绝缘测试仪', '专用诊断仪'],
      precautions: '操作前必须断开高压电源，等待5分钟以上确保电容器放电完毕。穿戴绝缘手套和护目镜。',
      steps: [
        { stepNo: 1, title: '安全确认', description: '车辆下电，断开12V蓄电池负极。确认高压系统完全断电。', warnings: '必须等待5分钟以上！' },
        { stepNo: 2, title: '连接诊断仪', description: '将诊断仪连接至车辆OBD接口，读取故障码。确认当前DTC。', warnings: '' },
        { stepNo: 3, title: '检查高压互锁回路', description: '使用万用表测量互锁回路的导通性。检查所有高压连接器是否安装到位。', warnings: '' },
        { stepNo: 4, title: '定位故障点', description: '逐个断开并检查互锁回路中的各连接器，找到断开或接触不良的位置。', warnings: '' },
        { stepNo: 5, title: '修复与验证', description: '修复或更换故障部件，重新连接后清除故障码，验证系统恢复正常。', warnings: '' }
      ],
      torqueSpecs: '高压连接器固定螺栓: 8±0.5Nm\n控制器安装螺栓: 12±1Nm'
    }
  }
}

async function checkFav() {
  if (!store.loggedIn) return
  try {
    const res = await api.get('/favorites', { params: { type: 'procedure' } })
    isFav.value = res.data.data?.some(f => f.itemId === route.query.id) || false
  } catch {}
}

async function toggleFav() {
  if (!store.loggedIn) { alert('请先登录'); return }
  try {
    await api.post('/favorites', {
      action: isFav.value ? 'remove' : 'add',
      itemId: route.query.id, type: 'procedure', title: procedure.value?.title
    })
    isFav.value = !isFav.value
  } catch { isFav.value = !isFav.value }
}
</script>

<style scoped>
.page { min-height: 100vh; padding: 20px; padding-bottom: 80px; }
.header { margin-bottom: 20px; }
.title { font-size: 20px; font-weight: 700; color: #222; margin-bottom: 12px; line-height: 1.4; }
.tags { display: flex; gap: 8px; }
.tag { display: inline-block; padding: 3px 12px; border-radius: 8px; font-size: 11px; }
.tag-orange { background: #fff3e0; color: #ff6b00; }
.tag-green { background: #e8f8e8; color: #07b107; }
.tag-blue { background: #e8f0ff; color: #1a6bff; }
.section { background: #fff; border-radius: 16px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
.section-title { font-size: 16px; font-weight: 600; color: #222; margin-bottom: 12px; }
.tools-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
.tool-tag { background: #f0f5ff; color: #1a6bff; padding: 6px 14px; border-radius: 8px; font-size: 13px; }
.precaution-text { font-size: 13px; color: #e54545; line-height: 1.6; padding: 12px; background: #fff8f8; border-radius: 8px; }
.step { margin-bottom: 20px; }
.step-header { display: flex; align-items: center; margin-bottom: 8px; }
.step-num { width: 28px; height: 28px; border-radius: 50%; background: #1a6bff; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; margin-right: 12px; flex-shrink: 0; }
.step-title { font-size: 15px; font-weight: 600; color: #333; }
.step-desc { font-size: 13px; color: #666; line-height: 1.6; margin-left: 40px; }
.step-warning { margin-left: 40px; margin-top: 8px; padding: 8px 12px; background: #fff8e1; border-radius: 8px; font-size: 12px; color: #f57c00; }
.torque-text { font-size: 13px; color: #333; line-height: 1.8; }
.fav-bar { position: fixed; bottom: 60px; left: 0; right: 0; padding: 12px 20px; background: #fff; border-top: 1px solid #eee; }
.fav-btn { width: 100%; padding: 14px; border-radius: 12px; border: none; font-size: 15px; cursor: pointer; background: #f0f5ff; color: #1a6bff; }
.fav-btn.fav-active { background: #1a6bff; color: #fff; }
</style>
