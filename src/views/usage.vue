<template>
  <div class="usage-management">
    <div class="page-header">
      <h2>上机管理</h2>
      <div class="page-description">管理网吧机位的上机和下机操作</div>
    </div>
    <el-card class="main-card">
      <div class="filter-bar">
        <el-input 
          v-model="searchKeyword" 
          placeholder="搜索机位号" 
          style="width: 200px"
          prefix-icon="el-icon-search"
          clearable
        />
        <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
        <el-button type="success" @click="refreshMachines" :icon="Refresh">刷新</el-button>
      </div>
      
      <div class="machine-grid">
        <el-card 
          v-for="machine in filteredMachines" 
          :key="machine.id" 
          class="machine-card"
          :class="{ 
            'machine-in-use': machine.status === '使用中', 
            'machine-maintenance': machine.status === '维护中',
            'machine-idle': machine.status === '空闲'
          }"
          shadow="hover"
          @click="handleMachineClick(machine)"
        >
          <div class="machine-info">
            <div class="machine-icon">
              <el-icon v-if="machine.status === '空闲'" class="status-icon idle-icon"><Monitor /></el-icon>
              <el-icon v-else-if="machine.status === '使用中'" class="status-icon in-use-icon"><User /></el-icon>
              <el-icon v-else class="status-icon maintenance-icon"><Tools /></el-icon>
            </div>
            <div class="machine-number">{{ machine.machine_name }}</div>
            <div class="machine-status">
              <el-tag 
                :type="getStatusType(machine.status)" 
                effect="dark" 
                size="small"
                class="status-tag"
              >
                {{ machine.status }}
              </el-tag>
            </div>
            <div v-if="machine.status === '使用中'" class="machine-user">
              <el-tooltip content="当前使用者" placement="top">
                <span>使用人: {{ machine.member_name || '未知用户' }}</span>
              </el-tooltip>
            </div>
          </div>
        </el-card>
      </div>
    </el-card>

    <!-- 上机对话框 -->
    <el-dialog 
      v-model="startDialogVisible" 
      title="办理上机" 
      width="30%" 
      destroy-on-close
      center
      class="custom-dialog"
    >
      <div class="dialog-icon-container">
        <el-icon class="dialog-icon start-icon"><Monitor /></el-icon>
      </div>
      <el-form :model="usageForm" label-width="80px" class="custom-form">
        <el-form-item label="机位号">
          <el-input v-model="usageForm.machine_number" disabled />
        </el-form-item>
        <el-form-item label="会员ID">
          <el-input 
            v-model.number="usageForm.member_id" 
            placeholder="请输入会员ID" 
            type="number"
            clearable
            :prefix-icon="UserFilled"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="startDialogVisible = false" plain>取消</el-button>
          <el-button type="primary" @click="handleStartUsage" :icon="Check">确认上机</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 下机对话框 -->
    <el-dialog 
      v-model="endDialogVisible" 
      title="办理下机" 
      width="30%"
      destroy-on-close
      center
      class="custom-dialog"
    >
      <div class="dialog-icon-container">
        <el-icon class="dialog-icon end-icon"><Timer /></el-icon>
      </div>
      <el-form :model="usageForm" label-width="80px" class="custom-form">
        <el-form-item label="机位号">
          <el-input v-model="usageForm.machine_number" disabled />
        </el-form-item>
        <el-form-item label="会员">
          <el-input v-model="usageForm.member_name" disabled :prefix-icon="User" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-input v-model="formatStartTime" disabled :prefix-icon="Calendar" />
        </el-form-item>
        <el-form-item label="使用时长">
          <el-input v-model="usageDuration" disabled :prefix-icon="Timer" />
        </el-form-item>
        <el-form-item label="预计费用" class="fee-item">
          <el-input v-model="estimatedFee" disabled :prefix-icon="Money">
            <template #append>元</template>
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="endDialogVisible = false" plain>取消</el-button>
          <el-button type="primary" @click="handleEndUsage" :icon="Check">确认下机</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { getmachineList, startMachine, endMachine } from '@/api/machines';
import { ElMessage } from 'element-plus';
import { 
  Search, 
  Refresh, 
  Monitor, 
  User, 
  UserFilled, 
  Tools, 
  Check, 
  Timer, 
  Calendar, 
  Money 
} from '@element-plus/icons-vue';

// 机位数据
const machines = ref([]);
const searchKeyword = ref('');

// 对话框控制
const startDialogVisible = ref(false);
const endDialogVisible = ref(false);
const usageForm = ref({
  machine_id: 0,
  machine_number: '',
  member_id: 0,
  member_name: '',
  start_time: null
});

// 获取机位列表
const fetchMachines = async () => {
  try {
    const res = await getmachineList();
    machines.value = res.data;
  } catch (error) {
    console.error('获取机位列表失败:', error);
    ElMessage.error('获取机位列表失败');
  }
};

// 刷新机位列表
const refreshMachines = () => {
  fetchMachines();
  ElMessage.success('刷新成功');
};

// 搜索机位
const handleSearch = () => {
  // 搜索逻辑已通过计算属性实现
};

// 过滤后的机位列表
const filteredMachines = computed(() => {
  if (!searchKeyword.value) return machines.value;
  return machines.value.filter(machine => 
    machine.machine_number.toLowerCase().includes(searchKeyword.value.toLowerCase())
  );
});

// 获取状态对应的标签类型
const getStatusType = (status) => {
  switch (status) {
    case '空闲': return 'success';
    case '使用中': return 'warning';
    case '维护中': return 'danger';
    default: return 'info';
  }
};

// 点击机位卡片
const handleMachineClick = (machine) => {
  if (machine.status === '维护中') {
    ElMessage.warning('该机位正在维护中，无法操作');
    return;
  }
  
  if (machine.status === '空闲') {
    // 打开上机对话框
    usageForm.value = {
      machine_id: machine.id,
      machine_number: machine.machine_number,
      member_id: 0,
      member_name: '',
      start_time: new Date()
    };
    startDialogVisible.value = true;
  } else if (machine.status === '使用中') {
    // 打开下机对话框
    usageForm.value = {
      machine_id: machine.id,
      machine_number: machine.machine_number,
      member_id: machine.member_id,
      member_name: machine.member_name,
      start_time: machine.start_time || new Date(Date.now() - 3600000) // 如果没有开始时间，默认1小时前
    };
    endDialogVisible.value = true;
  }
};

// 格式化开始时间
const formatStartTime = computed(() => {
  if (!usageForm.value.start_time) return '';
  const date = new Date(usageForm.value.start_time);
  return date.toLocaleString();
});

// 计算使用时长
const usageDuration = computed(() => {
  if (!usageForm.value.start_time) return '';
  
  const start = new Date(usageForm.value.start_time);
  const now = new Date();
  const diffMs = now - start;
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  return `${hours}小时${minutes}分钟`;
});

// 计算预计费用
const estimatedFee = computed(() => {
  if (!usageForm.value.start_time) return '0';
  
  const start = new Date(usageForm.value.start_time);
  const now = new Date();
  const diffHours = (now - start) / (1000 * 60 * 60);
  
  // 向上取整到0.5小时
  const roundedHours = Math.ceil(diffHours * 2) / 2;
  
  // 获取当前选中机位的小时费率
  const machine = machines.value.find(m => m.id === usageForm.value.machine_id);
  const hourlyRate = machine ? machine.hourly_rate : 10; // 默认10元/小时
  
  const fee = roundedHours * hourlyRate;
  
  return fee.toFixed(2);
});

// 办理上机
const handleStartUsage = async () => {
  if (!usageForm.value.member_id) {
    ElMessage.warning('请输入会员ID');
    return;
  }
  
  try {
    // 调用API办理上机
    const data = {
      member_id: usageForm.value.member_id,
      machine_id: usageForm.value.machine_id,
    };
    
    const res = await startMachine(data);
    console.log(res);
    ElMessage.success('上机成功');
    startDialogVisible.value = false;
    fetchMachines(); // 刷新机位列表
  } catch (error) {
    console.error('上机失败:', error);
    ElMessage.error(`${error.response.data.error}`);
  }
};

// 办理下机
const handleEndUsage = async () => {
  try {
    // 调用API办理下机
    const data = {
      status: '空闲',
      member_id: null,
      end_time: new Date().toISOString()
    };
    
    const res = await endMachine({ machine_id: usageForm.value.machine_id});
    ElMessage.success('下机成功，费用: ' + res.data.record.fee.toFixed(2) + '元');
    endDialogVisible.value = false;
    fetchMachines(); // 刷新机位列表
  } catch (error) {
    console.error('下机失败:', error);
    ElMessage.error(`${error.response.data.error}`);
  }
};

onMounted(() => {
  fetchMachines();
});
</script>

<style scoped>
.usage-management {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 8px;
  font-weight: 600;
}

.page-description {
  color: #909399;
  font-size: 14px;
}

.main-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.filter-bar {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
}

.machine-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
  margin-top: 20px;
  padding: 10px 0;
}

.machine-card {
  cursor: pointer;
  transition: all 0.3s;
  height: 150px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.machine-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.machine-idle {
  background-color: #f0f9eb;
  border: 1px solid #e1f3d8;
}

.machine-in-use {
  background-color: #fdf6ec;
  border: 1px solid #faecd8;
}

.machine-maintenance {
  background-color: #fef0f0;
  border: 1px solid #fde2e2;
}

.machine-info {
  text-align: center;
  padding: 15px;
  position: relative;
  z-index: 1;
}

.machine-icon {
  margin-bottom: 10px;
}

.status-icon {
  font-size: 24px;
  padding: 8px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.7);
}

.idle-icon {
  color: #67c23a;
}

.in-use-icon {
  color: #e6a23c;
}

.maintenance-icon {
  color: #f56c6c;
}

.machine-number {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #303133;
}

.machine-status {
  margin-bottom: 10px;
}

.status-tag {
  padding: 0 10px;
}

.machine-user {
  font-size: 14px;
  color: #606266;
  margin-top: 5px;
}

/* 对话框样式 */
.custom-dialog :deep(.el-dialog__header) {
  padding: 20px;
  text-align: center;
  border-bottom: 1px solid #ebeef5;
}

.custom-dialog :deep(.el-dialog__body) {
  padding: 30px 20px;
}

.custom-dialog :deep(.el-dialog__footer) {
  padding: 15px 20px;
  border-top: 1px solid #ebeef5;
}

.dialog-icon-container {
  text-align: center;
  margin-bottom: 20px;
}

.dialog-icon {
  font-size: 40px;
  padding: 15px;
  border-radius: 50%;
  background-color: #f5f7fa;
}

.start-icon {
  color: #67c23a;
}

.end-icon {
  color: #e6a23c;
}

.custom-form :deep(.el-form-item__label) {
  font-weight: 500;
}

.fee-item :deep(.el-input__inner) {
  color: #f56c6c;
  font-weight: bold;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>