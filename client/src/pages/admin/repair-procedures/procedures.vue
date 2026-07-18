<template>
  <div class="page">
    <div class="header"><span class="header-title">维修指南管理</span><button class="add-btn" @click="showForm=true;editItem=null">+ 新增</button></div>
    <div v-for="p in list" :key="p._id" class="item-card">
      <div><div class="item-name">{{ p.title }}</div><div class="item-meta">{{ p.projectId }} | {{ p.difficulty }} | {{ p.category }}</div></div>
      <div class="item-actions"><button @click="editItem=p;form={...p};showForm=true">编辑</button><button @click="del(p._id)">删除</button></div>
    </div>
    <div v-if="showForm" class="modal-overlay" @click.self="showForm=false">
      <div class="modal">
        <div class="modal-title">{{ editItem ? '编辑指南' : '新增指南' }}</div>
        <input class="modal-input" placeholder="标题" v-model="form.title" />
        <input class="modal-input" placeholder="项目ID" v-model="form.projectId" />
        <input class="modal-input" placeholder="难度(初级/中级/高级)" v-model="form.difficulty" />
        <input class="modal-input" placeholder="预计时间" v-model="form.estimatedTime" />
        <input class="modal-input" placeholder="分类(拆装/诊断/保养)" v-model="form.category" />
        <textarea class="modal-input" placeholder="步骤(JSON格式)" v-model="form.stepsText" rows="4"></textarea>
        <div class="modal-actions">
          <button class="cancel-btn" @click="showForm=false">取消</button>
          <button class="save-btn" @click="save">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../../api'

const list = ref([])
const showForm = ref(false)
const editItem = ref(null)
const form = ref({ title: '', projectId: '', difficulty: '中级', estimatedTime: '约60分钟', category: '拆装', stepsText: '' })

onMounted(load)
async function load() {
  const res = await api.get('/procedures')
  list.value = res.data.data || []
}
async function save() {
  try {
    const data = { ...form.value, steps: [] }
    delete data.stepsText
    if (editItem.value) { await api.put(`/procedures/${editItem.value._id}`, data) }
    else { await api.post('/procedures', data) }
    showForm.value = false; load()
  } catch (e) { alert(e.response?.data?.msg || '操作失败') }
}
async function del(id) {
  if (!confirm('确定删除？')) return
  await api.delete(`/procedures/${id}`); load()
}
</script>
<style scoped>
.page { min-height: 100vh; padding: 20px; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.header-title { font-size: 20px; font-weight: 700; }
.add-btn { padding: 8px 16px; background: #1a6bff; color: #fff; border: none; border-radius: 8px; cursor: pointer; }
.item-card { display: flex; justify-content: space-between; align-items: center; background: #fff; border-radius: 12px; padding: 16px; margin-bottom: 10px; }
.item-name { font-size: 15px; font-weight: 600; color: #333; }
.item-meta { font-size: 12px; color: #999; margin-top: 4px; }
.item-actions { display: flex; gap: 8px; }
.item-actions button { padding: 6px 12px; border: 1px solid #ddd; border-radius: 6px; background: #fff; cursor: pointer; font-size: 12px; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 200; }
.modal { background: #fff; border-radius: 16px; padding: 24px; width: 90%; max-width: 400px; }
.modal-title { font-size: 18px; font-weight: 600; margin-bottom: 16px; }
.modal-input { width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0; border-radius: 8px; margin-bottom: 12px; font-size: 14px; box-sizing: border-box; }
.modal-actions { display: flex; gap: 12px; margin-top: 16px; }
.cancel-btn, .save-btn { flex: 1; padding: 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px; }
.cancel-btn { background: #f5f5f5; color: #666; }
.save-btn { background: #1a6bff; color: #fff; }
</style>
