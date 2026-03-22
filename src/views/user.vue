<template>
  <div class="user-management">
    <div class="page-header">
      <h2>用户管理</h2>
      <div class="page-description">管理会员信息和账户余额</div>
    </div>
    <el-card class="main-card">
      <div class="search-section">
        <el-input
          placeholder="请输入用户名"
          v-model="searchQuery"
          class="search-input"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" @click="handleSearch" class="action-btn">
          <el-icon><Search /></el-icon> 搜索
        </el-button>
        <el-button type="success" @click="openAddUserDialog" class="action-btn">
          <el-icon><Plus /></el-icon> 添加用户
        </el-button>
      </div>
      <el-table :data="paginatedData" class="data-table" stripe>
        <el-table-column prop="id" label="用户ID" width="180" />
        <el-table-column prop="name" label="用户名" width="180" />
        <el-table-column prop="phone" label="手机号" width="180" />
        <el-table-column prop="balance" label="余额" />
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <div class="table-actions">
              <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页器 -->
      <div class="pagination-container">
        <div class="pagination-total">
          共 <span class="total-count">{{ tableData.length }}</span> 条记录
        </div>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          layout="sizes, prev, pager, next, jumper"
          :total="tableData.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 添加用户弹窗组件 -->
    <AddUsers v-model:visible="addUserDialogVisible" @refresh="fetchData" />

    <!-- 编辑用户对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑用户" width="35%" class="custom-dialog">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="用户ID">
          <span>{{ editForm.id }}</span>
        </el-form-item>
        <el-form-item label="用户名">
          <el-input v-model="editForm.name" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" placeholder="请输入手机号" clearable maxlength="11" />
        </el-form-item>
        <el-form-item label="当前余额">
          <span class="current-balance">¥{{ parseFloat(editForm.balance).toFixed(2) }}</span>
        </el-form-item>
        <el-form-item label="充值金额">
          <el-input-number v-model="rechargeAmount" :min="1" :max="10000" :precision="2" :step="10" />
          <span class="unit">元</span>
        </el-form-item>
        <el-form-item label="充值后余额">
          <span class="new-balance">¥{{ (parseFloat(editForm.balance) + rechargeAmount).toFixed(2) }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleEditUser">确认修改</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue';
import { Search, Plus } from '@element-plus/icons-vue';
import { getuserList, deleteUser, rechargeUser, updateUser } from '@/api/user';
import { ElMessage, ElMessageBox } from 'element-plus';
import AddUsers from '@/components/users/addUsers.vue';

const tableData = ref([]);
const originalTableData = ref([]);
const searchQuery = ref('');
const addUserDialogVisible = ref(false);
const editDialogVisible = ref(false);
const editForm = ref({
  id: 0,
  name: '',
  phone: '',
  balance: 0
});
const rechargeAmount = ref(0);

// 分页相关
const currentPage = ref(1);
const pageSize = ref(10);

// 根据分页获取当前页数据
const paginatedData = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize.value;
  const endIndex = startIndex + pageSize.value;
  return tableData.value.slice(startIndex, endIndex);
});

// 处理页码变化
const handleCurrentChange = (val) => {
  currentPage.value = val;
};

// 处理每页条数变化
const handleSizeChange = (val) => {
  pageSize.value = val;
  // 当每页条数变化时，如果当前页码超出范围，则重置为第一页
  if (currentPage.value * pageSize.value > tableData.value.length) {
    currentPage.value = 1;
  }
};

// 获取用户列表数据
const fetchData = async () => {
  try {
    const res = await getuserList();
    console.log(res);
    originalTableData.value = res.data;
    tableData.value = originalTableData.value;
  } catch (error) {
    ElMessage.error('获取用户列表失败，请稍后重试');
  }
};

// 搜索用户
const handleSearch = () => {
  // 实现搜索功能，可以根据实际需求调整
  if (searchQuery.value.trim() === '') {
    fetchData();
    return;
  }
  
  // 前端过滤
  const filteredData = originalTableData.value.filter(item => 
    item.name && item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
  tableData.value = filteredData;
};

// 打开添加用户弹窗
const openAddUserDialog = () => {
  addUserDialogVisible.value = true;
};

// 编辑用户
const handleEdit = (row) => {
  editForm.value = {
    id: row.id,
    name: row.name,
    phone: row.phone,
    balance: row.balance
  };
  rechargeAmount.value = 100; // 默认充值100元
  editDialogVisible.value = true;
};

// 修改用户信息（包括充值）
const handleEditUser = async () => {
  // 验证输入
  if (!editForm.value.name.trim()) {
    ElMessage.warning('请输入用户名');
    return;
  }
  if (!editForm.value.phone.trim()) {
    ElMessage.warning('请输入手机号');
    return;
  }
  if (!/^1[3-9]\d{9}$/.test(editForm.value.phone)) {
    ElMessage.warning('请输入正确的手机号格式');
    return;
  }
  if (rechargeAmount.value <= 0) {
    ElMessage.warning('请输入有效的充值金额');
    return;
  }

  try {
    // 先充值
    const rechargeRes = await rechargeUser(editForm.value.id, {
      amount: rechargeAmount.value.toFixed(2)
    });

    // 更新用户信息
    const updateRes = await updateUser(editForm.value.id, {
      name: editForm.value.name,
      phone: editForm.value.phone
    });

    ElMessage.success('修改成功！充值金额：¥' + rechargeAmount.value.toFixed(2));
    editDialogVisible.value = false;
    fetchData(); // 刷新数据
  } catch (error) {
    console.error('修改失败:', error);
    ElMessage.error('修改失败，请稍后重试');
  }
};

// 删除用户
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除用户 ${row.name} 吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async () => {
      try {
        await deleteUser(row.id);
        ElMessage.success('删除用户成功');
        fetchData(); // 刷新数据
      } catch (error) {
        console.error('删除用户失败:', error);
        ElMessage.error('删除用户失败，请稍后重试');
      }
    })
    .catch(() => {
      ElMessage.info('已取消删除');
    });
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.user-management {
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

.search-section {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.search-input {
  width: 280px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
}

.data-table {
  border-radius: 6px;
  overflow: hidden;
}

.data-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}

.data-table :deep(.el-table__header th) {
  background-color: #f5f7fa;
  color: #303133;
  font-weight: 600;
}

.data-table :deep(.el-table__row:hover > td) {
  background-color: #f0f7ff;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.pagination-container {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-total {
  font-size: 14px;
  color: #606266;
}

.total-count {
  color: #409eff;
  font-weight: 600;
  font-size: 16px;
}

/* 编辑对话框样式 */
.custom-dialog :deep(.el-dialog__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  text-align: center;
  border-radius: 8px 8px 0 0;
}

.custom-dialog :deep(.el-dialog__title) {
  color: white;
  font-size: 18px;
  font-weight: 600;
}

.custom-dialog :deep(.el-dialog__headerbtn .el-dialog__close) {
  color: white;
  font-size: 20px;
}

.custom-dialog :deep(.el-dialog__body) {
  padding: 30px 20px;
}

.custom-dialog :deep(.el-dialog__footer) {
  padding: 15px 20px;
  border-top: 1px solid #ebeef5;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 12px;
}

.dialog-footer .el-button {
  padding: 10px 28px;
  border-radius: 8px;
}

.dialog-footer .el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.current-balance {
  font-size: 18px;
  color: #67c23a;
  font-weight: 600;
}

.new-balance {
  font-size: 18px;
  color: #409eff;
  font-weight: 600;
}

.unit {
  margin-left: 8px;
  color: #909399;
}
</style>
