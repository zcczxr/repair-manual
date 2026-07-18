<template>
  <div class="page">
    <div class="header"><span class="header-title">用户管理</span></div>
    <div class="filter-bar">
      <select class="filter-select" v-model="statusFilter" @change="load">
        <option value="">全部状态</option>
        <option value="pending">待审核</option>
        <option value="approved">已通过</option>
        <option value="rejected">已拒绝</option>
      </select>
      <select class="filter-select" v-model="roleFilter" @change="load">
        <option value="">全部角色</option>
        <option value="station">服务站</option>
        <option value="engineer">工程师</option>
      </select>
    </div>
    <div v-for="u in list" :key="u._id" class="user-card">
      <div class="user-info">
        <div class="user-name">{{ u.name || u.phone }}</div>
        <div class="user-meta">{{ getRoleName(u.role) }} | {{ u.phone }}</div>
        <div class="status-tag" :class="u.status">{{ statusText[u.status] || u.status }}</div>
      </div>
      <div v-if="u.status === 'pending'" class="user-actions">
        <button class="approve-btn" @click="updateUser(u._id, 'approved')">通过</button>
        <button class="reject-btn" @click="updateUser(u._id, 'rejected')">拒绝</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../../api'
import { getRoleName } from '../../../utils/auth'

const list = ref([])
const statusFilter = ref('')
const roleFilter = ref('')
const statusText = { pending: '待审核', approved: '已通过', rejected: '已拒绝' }

onMounted(load)
async function load() {
  const params = {}
  if (statusFilter.value) params.status = statusFilter.value
  if (roleFilter.value) params.role = roleFilter.value
  const res = await api.get('/users', { params })
  list.value = res.data.data || []
}
async function updateUser(id, status) {
  await api.put(`/users/${id}`, { status })
  load()
}
</script>
<style scoped>
.page { min-height: 100vh; padding: 20px; }
.header { margin-bottom: 16px; }
.header-title { font-size: 20px; font-weight: 700; }
.filter-bar { display: flex; gap: 12px; margin-bottom: 16px; }
.filter-select { padding: 8px 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 13px; }
.user-card { background: #fff; border-radius: 12px; padding: 16px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
.user-name { font-size: 15px; font-weight: 600; color: #333; }
.user-meta { font-size: 12px; color: #999; margin-top: 4px; }
.status-tag { display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 11px; margin-top: 6px; }
.status-tag.pending { background: #fff3e0; color: #ff6b00; }
.status-tag.approved { background: #e8f8e8; color: #07b107; }
.status-tag.rejected { background: #ffe8e8; color: #e54545; }
.user-actions { display: flex; gap: 8px; }
.approve-btn, .reject-btn { padding: 6px 14px; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; }
.approve-btn { background: #07b107; color: #fff; }
.reject-btn { background: #e54545; color: #fff; }
</style>
