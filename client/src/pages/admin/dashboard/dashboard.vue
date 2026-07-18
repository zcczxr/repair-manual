<template>
  <div class="page">
    <div class="header"><div class="header-title">管理后台</div><div class="header-sub">仅管理员可见</div></div>
    <div class="admin-grid">
      <div class="admin-card" @click="router.push('/admin/projects')"><div class="card-icon">📋</div><div class="card-title">项目管理</div><div class="card-desc">新增/编辑/删除项目</div></div>
      <div class="admin-card" @click="router.push('/admin/procedures')"><div class="card-icon">🔧</div><div class="card-title">维修指南管理</div><div class="card-desc">管理维修步骤和内容</div></div>
      <div class="admin-card" @click="router.push('/admin/manuals')"><div class="card-icon">📘</div><div class="card-title">手册管理</div><div class="card-desc">上传/编辑维修手册文件</div></div>
      <div class="admin-card" @click="router.push('/admin/dtc')"><div class="card-icon">⚠️</div><div class="card-title">故障码管理</div><div class="card-desc">手动新增/编辑故障码</div></div>
      <div class="admin-card" @click="router.push('/admin/users')"><div class="card-icon">👥</div><div class="card-title">用户管理</div><div class="card-desc">审核用户/分配角色</div></div>
      <div class="admin-card" @click="router.push('/admin/upload')"><div class="card-icon">📎</div><div class="card-title">文件上传</div><div class="card-desc">上传PDF/图片等附件</div></div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<style scoped>
.page { min-height: 100vh; padding: 20px; }
.header { margin-bottom: 24px; }
.header-title { font-size: 22px; font-weight: 700; color: #222; margin-bottom: 4px; }
.header-sub { font-size: 13px; color: #999; }
.admin-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.admin-card { background: #fff; border-radius: 16px; padding: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); cursor: pointer; }
.card-icon { font-size: 28px; margin-bottom: 8px; }
.card-title { font-size: 14px; font-weight: 600; color: #333; margin-bottom: 4px; }
.card-desc { font-size: 12px; color: #999; }
</style>
