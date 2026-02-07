<template>
  <el-row class="tac">
    <el-col :span="24">
      <el-menu
        active-text-color="#ffd04b"
        background-color="#545c64"
        class="el-menu-vertical-demo"
        default-active="1"
        text-color="#fff"
        @open="handleOpen"
        @close="handleClose"
        thumb-scroll="thin"
      >
        <el-menu-item index="1" @click="goToPage('/user')">
          <el-icon><User /></el-icon>
          <span>用户管理</span>
        </el-menu-item>
        <el-menu-item index="2" @click="goToPage('/seat')">
          <el-icon><Monitor /></el-icon>
          <span>机位管理</span>
        </el-menu-item>
        <el-menu-item index="3" @click="goToPage('/usage')">
          <el-icon><Monitor /></el-icon>
          <span>上机管理</span>
        </el-menu-item>
        <el-menu-item index="4" @click="goToPage('/record')">
          <el-icon><Document /></el-icon>
          <span>上机记录</span>
        </el-menu-item>
        <el-menu-item index="5" @click="goToPage('/income')">
          <el-icon><Document /></el-icon>
          <span>收入统计</span>
        </el-menu-item>
      </el-menu>
    </el-col>
  </el-row>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const goToPage = (path) => {
  router.push(path);
};
</script>

<style>
    .tac {
        height: 100%;
    }
    .el-col {
        height: 100%;
    }
    .el-menu {
        height: 100%;
    }
</style>