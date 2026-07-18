<template>
  <div class="page">
    <div class="header"><span class="header-title">手册管理</span></div>
    <div v-for="m in list" :key="m._id" class="item-card">
      <div><div class="item-name">{{ m.name }}</div><div class="item-meta">{{ m.category }} | {{ m.projectId || '-' }}</div></div>
      <div class="item-actions"><button @click="del(m._id)">删除</button></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../../api'

const list = ref([])
onMounted(load)
async function load() {
  const res = await api.get('/files')
  list.value = res.data.data || []
}
async function del(id) {
  if (!confirm('确定删除？')) return
  await api.delete(`/files/${id}`); load()
}
</script>
<style scoped>
.page { min-height: 100vh; padding: 20px; }
.header { margin-bottom: 16px; }
.header-title { font-size: 20px; font-weight: 700; }
.item-card { display: flex; justify-content: space-between; align-items: center; background: #fff; border-radius: 12px; padding: 16px; margin-bottom: 10px; }
.item-name { font-size: 15px; font-weight: 600; color: #333; }
.item-meta { font-size: 12px; color: #999; margin-top: 4px; }
.item-actions button { padding: 6px 12px; border: 1px solid #e54545; color: #e54545; border-radius: 6px; background: #fff; cursor: pointer; font-size: 12px; }
</style>
