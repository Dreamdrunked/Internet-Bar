<template>
  <div class="seat-management">
    <div class="page-header">
      <h2>机位管理</h2>
      <div class="page-description">管理网吧机位的状态和单价</div>
    </div>
    <el-card class="main-card">
      <div class="search-section">
        <el-input
          placeholder="请输入机位号"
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
        <el-button type="success" @click="openAddMachineDialog" class="action-btn">
          <el-icon><Plus /></el-icon> 添加机位
        </el-button>
      </div>
      <el-table :data="paginatedData" class="data-table" stripe>
        <el-table-column prop="machine_number" label="机位号" width="180" />
        <el-table-column prop="status" label="状态" width="180">
          <template #default="scope">
            <el-tag :type="scope.row.status === '空闲' ? 'success' : 'danger'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="member_id" label="使用人" />
        <el-table-column label="单价(元/小时)">
          <template #default="scope">
            {{ parseFloat(scope.row.hourly_rate).toFixed(2) }} 元/小时
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240">
          <template #default="slotProps">
            <div class="table-actions">
              <el-button size="small" @click="handleEdit(slotProps.row)">
                {{ slotProps.row.status === '维护中' ? '取消维护' : '维护' }}
              </el-button>
              <el-button size="small" type="primary" @click="handlePrice(slotProps.row)">
                修改单价
              </el-button>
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

      <!-- 修改单价对话框 -->
      <el-dialog v-model="priceDialogVisible" title="修改机位单价" width="30%" class="custom-dialog">
        <el-form :model="priceForm" label-width="100px">
          <el-form-item label="机位号">
            <span>{{ priceForm.machine_number }}</span>
          </el-form-item>
          <el-form-item label="当前单价">
            <span>{{ parseFloat(priceForm.hourly_rate).toFixed(2) }} 元/小时</span>
          </el-form-item>
          <el-form-item label="新单价">
            <el-input-number v-model="priceForm.new_rate" :min="1" :precision="2" :step="0.1" />
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="priceDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitPrice">确认</el-button>
          </span>
        </template>
      </el-dialog>

      <!-- 添加机位对话框 -->
      <el-dialog v-model="addDialogVisible" title="添加新机位" width="30%" class="custom-dialog">
        <el-form :model="addForm" label-width="100px">
          <el-form-item label="机位号">
            <el-input v-model="addForm.machine_number" placeholder="请输入机位号，如 A002" />
          </el-form-item>
          <el-form-item label="单价(元/小时)">
            <el-input-number v-model="addForm.hourly_rate" :min="1" :precision="2" :step="0.1" />
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="addDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitAdd">确认添加</el-button>
          </span>
        </template>
      </el-dialog>
  </div>
</template>

<script setup>
// 机位管理逻辑
import { onMounted, ref, computed } from 'vue';
import { getmachineList, updateMachine, priceMachine, addMachine } from '@/api/machines';
import { ElMessage } from 'element-plus';
import { Search, Plus } from '@element-plus/icons-vue';

const tableData = ref([]);
const originalTableData = ref([]); // 保存原始数据
const searchQuery = ref('');

const handleSearch = () => {
  if(searchQuery.value === ''){
    tableData.value = originalTableData.value;
    return;
  }
  const filteredData = originalTableData.value.filter(item =>
    item.machine_number && item.machine_number.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
  tableData.value = filteredData;
}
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

const fetchData = async () => {
  const res = await getmachineList();
  // 确保单价数据格式化为两位小数
  const processedData = res.data.map(item => ({
    ...item,
    hourly_rate: parseFloat(item.hourly_rate).toFixed(2)
  }));
  tableData.value = processedData;
  originalTableData.value = processedData; // 保存原始数据
};

const handleEdit = async (row) => {
  // 根据当前状态决定要设置的新状态
  const newStatus = row.status === '维护中' ? '空闲' : '维护中';
  const res = await updateMachine(row.id, {status: newStatus})
  console.log(res);
  ElMessage.success(`${res.data.message}`);
  // 更新本地数据，避免重新请求
  fetchData();
};

// 修改单价相关
const priceDialogVisible = ref(false);
const priceForm = ref({
  id: null,
  machine_number: '',
  hourly_rate: 0,
  new_rate: 0
});

const handlePrice = (row) => {
  priceForm.value = {
    id: row.id,
    machine_number: row.machine_number,
    hourly_rate: row.hourly_rate,
    new_rate: row.hourly_rate
  };
  priceDialogVisible.value = true;
};

const submitPrice = async () => {
  try {
    // 确保单价保留两位小数
    const hourlyRate = parseFloat(priceForm.value.new_rate).toFixed(2);
    const res = await priceMachine(priceForm.value.id, { hourly_rate: hourlyRate });
    ElMessage.success(`${res.data.message || '修改单价成功'}`);
    priceDialogVisible.value = false;
    // 更新本地数据
    fetchData();
  } catch (error) {
    ElMessage.error('修改单价失败');
    console.error(error);
  }
};

// 添加机位相关
const addDialogVisible = ref(false);
const addForm = ref({
  machine_number: '',
  hourly_rate: 10
});

const openAddMachineDialog = () => {
  addForm.value = {
    machine_number: '',
    hourly_rate: 10
  };
  addDialogVisible.value = true;
};

const submitAdd = async () => {
  try {
    if (!addForm.value.machine_number) {
      ElMessage.warning('请输入机位号');
      return;
    }
    const res = await addMachine({
      machine_number: addForm.value.machine_number,
      hourly_rate: parseFloat(addForm.value.hourly_rate).toFixed(2)
    });
    ElMessage.success(`${res.data.message || '添加机位成功'}`);
    addDialogVisible.value = false;
    // 更新本地数据
    fetchData();
  } catch (error) {
    ElMessage.error('添加机位失败');
    console.error(error);
  }
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.seat-management {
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
</style>
