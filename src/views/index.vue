<template>
  <div class="common-layout">
    <el-container>
      <el-header>
        <div class="header-content">
          <h1>网吧管理系统</h1>
          <el-dropdown>
            <span class="el-dropdown-link">
              {{ username }}<el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goToProfile">个人中心</el-dropdown-item>
                <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-container>
        <el-aside width="200px">
          <menu-component />
        </el-aside>
        <el-main>
          <router-view v-if="$route.path !== '/'" />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import MenuComponent from '../components/menu.vue';
import { ArrowDown } from '@element-plus/icons-vue';
import { useUserStore } from '../stores/useStore';

const userStore = useUserStore();
const username = ref(userStore.userInfo.username || '未登录');
const router = useRouter();

const goToProfile = () => {
  router.push('/profile');
};

const logout = () => {
  userStore.logout();
  router.push('/login');
};
</script>

<style>
.common-layout {
  height: 100vh;
}

.el-header {
  background-color: #545c64;
  color: #fff;
  line-height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
}

.header-content {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding: 0 24px;
  align-items: center;
}

.header-content h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
}

.el-dropdown-link {
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 14px;
  transition: color 0.3s;
}

.el-dropdown-link:hover {
  color: #ffd04b;
}

.el-icon--right {
  margin-left: 8px;
}

.el-aside {
  background-color: #eef0f5;
  border-right: 1px solid #e6e6e6;
}

.el-main {
  padding: 20px;
  background-color: #f5f7fa;
}

.el-dropdown-menu {
  margin-top: 5px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.el-dropdown-menu__item {
  font-size: 13px;
  padding: 0 16px;
  height: 36px;
  line-height: 36px;
}

.el-dropdown-menu__item:hover {
  background-color: #f5f7fa;
  color: #545c64;
}

.function-area {
  margin-top: 20px;
}

.function-card {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.function-card h3 {
  margin-bottom: 10px;
}

.function-card p {
  margin-bottom: 15px;
  color: #666;
}

/* 使用Element Plus默认按钮样式 */
</style>
