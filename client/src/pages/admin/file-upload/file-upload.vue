<template>
  <div class="page">
    <div class="header"><span class="header-title">文件上传</span></div>
    <div class="upload-area">
      <input type="file" ref="fileInput" @change="onFileChange" style="display:none" />
      <button class="select-btn" @click="$refs.fileInput.click()">选择文件</button>
      <span v-if="selectedFile" class="file-name">{{ selectedFile.name }}</span>
    </div>
    <div class="form-area">
      <input class="input" placeholder="文件名称" v-model="form.name" />
      <input class="input" placeholder="分类(维修手册/电路图/技术公告/其他)" v-model="form.category" />
      <input class="input" placeholder="关联项目ID" v-model="form.projectId" />
      <button class="upload-btn" @click="upload" :disabled="uploading">{{ uploading ? '上传中...' : '上传' }}</button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import api from '../../../api'

const selectedFile = ref(null)
const uploading = ref(false)
const form = reactive({ name: '', category: '其他', projectId: '' })

function onFileChange(e) { selectedFile.value = e.target.files[0] || null }
async function upload() {
  if (!selectedFile.value) { alert('请选择文件'); return }
  uploading.value = true
  const fd = new FormData()
  fd.append('file', selectedFile.value)
  fd.append('name', form.name || selectedFile.value.name)
  fd.append('category', form.category)
  fd.append('projectId', form.projectId)
  try {
    await api.post('/files', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    alert('上传成功')
  } catch (e) { alert(e.response?.data?.msg || '上传失败') }
  uploading.value = false
}
</script>
<style scoped>
.page { min-height: 100vh; padding: 20px; }
.header { margin-bottom: 20px; }
.header-title { font-size: 20px; font-weight: 700; }
.upload-area { background: #f8f9ff; border: 2px dashed #1a6bff; border-radius: 16px; padding: 40px; text-align: center; margin-bottom: 20px; }
.select-btn { padding: 12px 32px; background: #1a6bff; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
.file-name { display: block; margin-top: 12px; font-size: 13px; color: #666; }
.form-area { background: #fff; border-radius: 16px; padding: 20px; }
.input { width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0; border-radius: 8px; margin-bottom: 12px; font-size: 14px; box-sizing: border-box; }
.upload-btn { width: 100%; padding: 14px; background: linear-gradient(135deg, #1a6bff, #0052d9); color: #fff; border: none; border-radius: 12px; font-size: 16px; cursor: pointer; }
.upload-btn:disabled { opacity: 0.6; }
</style>
