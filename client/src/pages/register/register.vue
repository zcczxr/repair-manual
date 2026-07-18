<template>
  <div class="page">
    <div class="form-header">
      <div class="form-title">{{ isLogin ? '登录' : '注册账号' }}</div>
      <div class="form-sub">{{ isLogin ? '使用手机号和密码登录' : '填写信息后提交审核，管理员通过后方可使用' }}</div>
    </div>
    <div class="form-body">
      <div class="form-group">
        <label class="label">手机号 <span class="required">*</span></label>
        <input class="input" type="tel" maxlength="11" placeholder="请输入手机号" v-model="form.phone" />
      </div>
      <div v-if="!isLogin" class="form-group">
        <label class="label">姓名 <span class="required">*</span></label>
        <input class="input" placeholder="请输入姓名" v-model="form.name" />
      </div>
      <div class="form-group">
        <label class="label">密码 <span class="required">*</span></label>
        <input class="input" type="password" placeholder="请输入密码" v-model="form.password" />
      </div>
      <div v-if="!isLogin" class="form-group">
        <label class="label">地址 <span class="required">*</span></label>
        <input class="input" placeholder="请输入地址" v-model="form.address" />
      </div>
      <div v-if="!isLogin" class="form-group">
        <label class="label">角色 <span class="required">*</span></label>
        <div class="role-selector">
          <div :class="['role-option', form.role==='station'?'active':'']" @click="form.role='station'">
            <span class="role-name">服务站</span>
            <span class="role-desc">维修站/经销商人员</span>
          </div>
          <div :class="['role-option', form.role==='engineer'?'active':'']" @click="form.role='engineer'">
            <span class="role-name">服务工程师</span>
            <span class="role-desc">厂家/售后工程师</span>
          </div>
        </div>
      </div>
      <div v-if="!isLogin && form.role==='station'" class="form-group">
        <label class="label">服务站名称 <span class="required">*</span></label>
        <input class="input" placeholder="请输入服务站名称" v-model="form.stationName" />
      </div>
      <div v-if="!isLogin && form.role==='engineer'" class="form-group">
        <label class="label">工程师编号 <span class="required">*</span></label>
        <input class="input" placeholder="请输入工程师编号或工号" v-model="form.engineerId" />
      </div>
    </div>
    <div class="form-footer">
      <button class="submit-btn" @click="submit">{{ isLogin ? '登录' : '提交注册' }}</button>
      <div class="switch-mode" @click="isLogin=!isLogin">{{ isLogin ? '没有账号？去注册' : '已有账号？去登录' }}</div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const store = useUserStore()
const isLogin = ref(true)
const form = reactive({ phone: '', password: '123456', name: '', address: '', role: 'station', stationName: '', engineerId: '' })

async function submit() {
  if (!form.phone || form.phone.length !== 11) { alert('请输入正确的手机号'); return }
  if (!form.password && isLogin.value) { alert('请输入密码'); return }
  if (!isLogin.value && !form.name) { alert('请输入姓名'); return }
  try {
    if (isLogin.value) {
      await store.login(form.phone, form.password)
      router.push('/')
    } else {
      await store.register({ phone: form.phone, password: form.password, name: form.name, address: form.address, role: form.role, stationName: form.stationName, engineerId: form.engineerId })
      if (store.userStatus === 'pending') {
        alert('注册信息已提交，请等待管理员审核通过后即可使用')
      }
      router.push('/profile')
    }
  } catch (e) { alert(e.response?.data?.msg || '操作失败') }
}
</script>

<style scoped>
.page { min-height: 100vh; padding: 30px 20px; }
.form-header { margin-bottom: 30px; }
.form-title { font-size: 24px; font-weight: 700; color: #222; margin-bottom: 8px; }
.form-sub { font-size: 13px; color: #999; }
.form-group { margin-bottom: 20px; }
.label { font-size: 14px; color: #333; font-weight: 500; display: block; margin-bottom: 8px; }
.required { color: #e54545; }
.input { width: 100%; padding: 12px 16px; border: 1px solid #e0e0e0; border-radius: 12px; font-size: 14px; outline: none; box-sizing: border-box; }
.input:focus { border-color: #1a6bff; }
.role-selector { display: flex; gap: 12px; }
.role-option { flex: 1; padding: 16px; border: 2px solid #e0e0e0; border-radius: 12px; text-align: center; cursor: pointer; }
.role-option.active { border-color: #1a6bff; background: #f0f5ff; }
.role-name { display: block; font-size: 15px; font-weight: 600; color: #333; margin-bottom: 4px; }
.role-desc { font-size: 12px; color: #999; }
.submit-btn { width: 100%; padding: 14px; background: linear-gradient(135deg, #1a6bff, #0052d9); color: #fff; border: none; border-radius: 12px; font-size: 16px; cursor: pointer; }
.switch-mode { text-align: center; margin-top: 16px; color: #1a6bff; font-size: 14px; cursor: pointer; }
</style>
