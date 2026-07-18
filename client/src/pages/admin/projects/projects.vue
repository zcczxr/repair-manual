<template>
  <div class="page">
    <div class="header"><span class="header-title">项目管理</span><button class="add-btn" @click="showForm=true;editItem=null">+ 新增</button></div>
    <div v-for="p in list" :key="p._id" class="item-card">
      <div><div class="item-name">{{ p.name }}</div><div class="item-code">{{ p.code }} | {{ p.type }}</div></div>
      <div class="item-actions">
        <button @click="editItem=p;form={...p};showForm=true">编辑</button>
        <button @click="del(p._id)">删除</button>
      </div>
    </div>
    <div v-if="showForm" class="modal-overlay" @click.self="showForm=false">
      <div class="modal">
        <div class="modal-title">{{ editItem ? '编辑项目' : '新增项目' }}</div>
        <input class="modal-input" placeholder="项目ID" v-model="form.projectId" />
        <input class="modal-input" placeholder="项目名称" v-model="form.name" />
        <input class="modal-input" placeholder="编码" v-model="form.code" />
        <input class="modal-input" placeholder="类型" v-model="form.type" />
        <input class="modal-input" placeholder="描述" v-model="form.description" />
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
const form = ref({ projectId: '', name: '', code: '', type: '', description: '' })

onMounted(load)
async function load() {
  const res = await api.get('/projects')
  list.value = res.data.data || []
}
async function save() {
  try {
    if (editItem.value) { await api.put(`/projects/${editItem.value._id}`, form.value) }
    else { await api.post('/projects', form.value) }
    showForm.value = false; load()
  } catch (e) { alert(e.response?.data?.msg || '操作失败') }
}
async function del(id) {
  if (!confirm('确定删除？')) return
  await api.delete(`/projects/${id}`); load()
}
</script>

<style scoped>
.page { min-height: 100vh; padding: 20px; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.header-title { font-size: 20px; font-weight: 700; }
.add-btn { padding: 8px 16px; background: #1a6bff; color: #fff; border: none; border-radius: 8px; cursor: pointer; }
.item-card { display: flex; justify-content: space-between; align-items: center; background: #fff; border-radius: 12px; padding: 16px; margin-bottom: 10px; }
.item-name { font-size: 15px; font-weight: 600; color: #333; }
.item-code { font-size: 12px; color: #999; margin-top: 4px; }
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
