<template>
  <div class="page">
    <div class="tabs">
      <span :class="['tab', activeTab==='procedure'?'active':'']" @click="activeTab='procedure';loadFavorites()">维修指南</span>
      <span :class="['tab', activeTab==='dtc'?'active':'']" @click="activeTab='dtc';loadFavorites()">故障码</span>
    </div>
    <div v-for="item in list" :key="item._id" class="fav-card" @click="goDetail(item)">
      <div class="fav-info">
        <div v-if="item.title" class="fav-title">{{ item.title }}</div>
        <div v-if="item.code" class="fav-code">{{ item.code }}</div>
        <div class="fav-desc">{{ item.description }}</div>
        <div class="fav-time">{{ item.createdAt }}</div>
      </div>
      <button class="remove-btn" @click.stop="removeFav(item._id)">取消收藏</button>
    </div>
    <div v-if="list.length===0" class="empty">暂无收藏</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../api'

const router = useRouter()
const activeTab = ref('procedure')
const list = ref([])

loadFavorites()
async function loadFavorites() {
  try {
    const res = await api.get('/favorites', { params: { type: activeTab.value } })
    list.value = res.data.data || []
  } catch {
    list.value = [
      { _id: 'f1', title: '高压互锁故障排查', description: '诊断高压互锁回路断开的原因及处理方法', type: 'procedure', createdAt: '2026-07-15' },
      { _id: 'f2', code: 'P0A0D', description: '高压互锁回路故障', type: 'dtc', createdAt: '2026-07-14' }
    ]
  }
}

function goDetail(item) {
  if (item.type === 'procedure') router.push(`/repair-guide/detail?id=${item.itemId}`)
  else router.push(`/dtc-query/result?id=${item.itemId}`)
}

async function removeFav(id) {
  try {
    await api.post('/favorites', { action: 'remove', favId: id })
    loadFavorites()
  } catch { loadFavorites() }
}
</script>

<style scoped>
.page { min-height: 100vh; padding: 20px; }
.tabs { display: flex; gap: 12px; margin-bottom: 20px; }
.tab { padding: 10px 24px; border-radius: 20px; font-size: 14px; color: #666; cursor: pointer; }
.tab.active { background: #1a6bff; color: #fff; }
.fav-card { display: flex; background: #fff; border-radius: 16px; padding: 16px; margin-bottom: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); cursor: pointer; }
.fav-info { flex: 1; }
.fav-title { font-size: 15px; font-weight: 600; color: #333; margin-bottom: 4px; }
.fav-code { font-size: 18px; font-weight: 700; color: #1a6bff; font-family: monospace; margin-bottom: 4px; }
.fav-desc { font-size: 13px; color: #666; margin-bottom: 8px; }
.fav-time { font-size: 12px; color: #ccc; }
.remove-btn { padding: 6px 12px; background: none; border: 1px solid #e54545; color: #e54545; border-radius: 8px; font-size: 12px; cursor: pointer; align-self: center; }
.empty { text-align: center; padding: 60px; color: #999; font-size: 14px; }
</style>
