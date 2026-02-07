<template>
  <div class="login-container">
    <div class="login-form">
      <h1>网吧管理系统</h1>
      <el-form
      :model="loginForm"
      >
        <el-form-item>
            <el-input 
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="el-icon-user"
            >
            </el-input>
        </el-form-item>
        <el-form-item>
            <el-input 
              v-model="loginForm.password"
              placeholder="请输入密码"
              prefix-icon="el-icon-lock"
              show-password
              type="password"
            >
            </el-input>
        </el-form-item>
        <div class="remember-forgot">
          <el-checkbox v-model="rememberMe">记住我</el-checkbox>
          <a href="#" class="forgot-link">忘记密码?</a>
        </div>
      </el-form>
      <el-button type="primary" @click="handleLogin">登录</el-button>
      <div class="register-link">
        还没有账号? <a href="#">立即注册</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const loginForm = ref({
  username: '',
  password: '',
})

import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/useStore'
import { login } from '@/api/login'

const router = useRouter()
const userStore = useUserStore()

const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    ElMessage.error('请输入用户名和密码')
    return
  }
  try {
    const res = await login(loginForm.value)
    if (res.token) {
      const { token, user } = res
      // 使用store的login方法，它会同时设置token和用户信息
      userStore.login(token, user)
      ElMessage.success('登录成功')
      router.push('/')
    } else {
      ElMessage.error(res.message || '登录失败')
    }
  } catch (error) {
    ElMessage.error('登录失败，请稍后重试')
  }
}
const rememberMe = ref(false)
</script>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

.login-form {
  width: 400px;
  padding: 40px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
  transform: translateY(0);
  transition: all 0.3s ease;
}

.login-form:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
}
h1 {
  color: #333;
  text-align: center;
  margin-bottom: 30px;
  font-weight: 500;
  position: relative;
}

h1:after {
  content: '';
  display: block;
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  margin: 8px auto 0;
  border-radius: 3px;
}

.el-form-item {
  margin-bottom: 25px;
}

.el-input {
  border-radius: 6px;
}

/* 使用Element Plus默认按钮样式 */
.el-button {
  margin: 10px auto;
  display: block;
}

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-size: 14px;
}

.forgot-link {
  color: #764ba2;
  text-decoration: none;
  transition: color 0.3s;
}

.forgot-link:hover {
  color: #667eea;
  text-decoration: underline;
}

.register-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #666;
}

.register-link a {
  color: #764ba2;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
}

.register-link a:hover {
  color: #667eea;
  text-decoration: underline;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.login-form {
  animation: fadeIn 0.8s ease-out;
}
</style>