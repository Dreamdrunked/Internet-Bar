<template>
  <div class="seat-management">
    <h2>机位管理</h2>
    <el-card>
      <div class="search-bar">
        <el-input placeholder="请输入机位号" style="width: 200px" v-model="searchQuery" />
        <el-button type="primary" class="action-button" @click="handleSearch" :icon="Search">搜索</el-button>
        <el-button type="success" class="action-button" @click="openAddMachineDialog">添加</el-button>
      </div>
      <el-table :data="paginatedData" style="width: 100%; margin-top: 20px">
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
      
      <!-- 修改单价对话框 -->
      <el-dialog v-model="priceDialogVisible" title="修改机位单价" width="30%">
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
      <el-dialog v-model="addDialogVisible" title="添加新机位" width="30%">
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

      <!-- 分页器 -->
      <div class="pagination-container">
        <div class="pagination-total">
          共 {{ tableData.length }} 条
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
  </div>
</template>

<script setup>
// 机位管理逻辑
import { onMounted, ref, computed } from 'vue';
import { getmachineList, updateMachine, priceMachine, addMachine } from '@/api/machines';
import { ElMessage } from 'element-plus';
import { Search } from '@element-plus/icons-vue';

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
}
.search-bar {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-total {
  font-size: 14px;
  color: #606266;
}
</style>