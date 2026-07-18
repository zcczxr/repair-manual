<template>
  <div class="page">
    <div class="search-area">
      <div class="search-box">
        <input class="search-input" placeholder="搜索手册名称..." v-model="keyword" @keyup.enter="loadManuals" />
        <button class="search-btn" @click="loadManuals">搜索</button>
      </div>
    </div>
    <div class="filter-bar">
      <span :class="['filter-item', filterCat===''?'active':'']" @click="filterCat='';loadManuals()">全部</span>
      <span :class="['filter-item', filterCat==='维修手册'?'active':'']" @click="filterCat='维修手册';loadManuals()">维修手册</span>
      <span :class="['filter-item', filterCat==='电路图'?'active':'']" @click="filterCat='电路图';loadManuals()">电路图</span>
      <span :class="['filter-item', filterCat==='技术公告'?'active':'']" @click="filterCat='技术公告';loadManuals()">技术公告</span>
      <span :class="['filter-item', filterCat==='其他'?'active':'']" @click="filterCat='其他';loadManuals()">其他</span>
    </div>
    <div class="manual-list">
      <div v-for="m in manuals" :key="m._id" class="manual-card" @click="previewManual(m)">
        <div :class="['manual-icon', m.category==='电路图'?'icon-circuit':m.category==='技术公告'?'icon-notice':'icon-default']"></div>
        <div class="manual-info">
          <div class="manual-name">{{ m.name }}</div>
          <div class="manual-meta">
            <span class="tag tag-blue">{{ m.category || '其他' }}</span>
            <span v-if="m.projectId" class="tag tag-green">{{ m.projectId }}</span>
            <span class="manual-time">{{ m.createTime }}</span>
          </div>
        </div>
      </div>
    </div>
    <div v-if="manuals.length===0" class="empty">暂无手册数据</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '../../api'

const keyword = ref('')
const filterCat = ref('')
const manuals = ref([])
const userRole = ref('guest')

loadManuals()

async function loadManuals() {
  try {
    const params = {}
    if (filterCat.value) params.category = filterCat.value
    if (keyword.value) params.keyword = keyword.value
    const res = await api.get('/files', { params })
    manuals.value = res.data.data || []
  } catch {
    manuals.value = [
      { _id: 'm1', name: 'EDU Gen3 200kW 维修手册', category: '维修手册', projectId: 'EDU3-200', createTime: '2026-07-15' },
      { _id: 'm2', name: 'MCU 400V 电路图 V2.0', category: '电路图', projectId: 'MCU-400', createTime: '2026-07-14' },
      { _id: 'm3', name: '高压互锁故障排查指南', category: '维修手册', projectId: 'EDU3-200', createTime: '2026-07-13' }
    ]
  }
}

function previewManual(m) {
  if (m.url) { window.open(m.url) }
  else { alert('文件暂不可预览') }
}
</script>

<style scoped>
.page { min-height: 100vh; padding-bottom: 40px; }
.search-area { padding: 16px 20px; background: #fff; }
.search-box { display: flex; gap: 10px; }
.search-input { flex: 1; padding: 10px 16px; border: 1px solid #e0e0e0; border-radius: 12px; font-size: 14px; outline: none; }
.search-input:focus { border-color: #1a6bff; }
.search-btn { padding: 10px 20px; background: #1a6bff; color: #fff; border: none; border-radius: 12px; cursor: pointer; }
.filter-bar { display: flex; padding: 12px 20px; gap: 10px; overflow-x: auto; background: #fff; border-bottom: 1px solid #f0f0f0; }
.filter-item { padding: 6px 16px; border-radius: 20px; font-size: 13px; color: #666; cursor: pointer; white-space: nowrap; }
.filter-item.active { background: #1a6bff; color: #fff; }
.manual-list { padding: 16px 20px; }
.manual-card { display: flex; background: #fff; border-radius: 16px; padding: 16px; margin-bottom: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); cursor: pointer; }
.manual-icon { width: 48px; height: 48px; border-radius: 12px; margin-right: 12px; flex-shrink: 0; }
.icon-default { background: #e8f0ff; }
.icon-circuit { background: #fff3e0; }
.icon-notice { background: #e8f8e8; }
.manual-info { flex: 1; }
.manual-name { font-size: 14px; font-weight: 500; color: #333; margin-bottom: 8px; }
.manual-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.manual-time { font-size: 12px; color: #999; }
.tag { display: inline-block; padding: 3px 10px; border-radius: 8px; font-size: 11px; }
.tag-blue { background: #e8f0ff; color: #1a6bff; }
.tag-green { background: #e8f8e8; color: #07b107; }
.empty { text-align: center; padding: 60px 20px; color: #999; font-size: 14px; }
</style>
