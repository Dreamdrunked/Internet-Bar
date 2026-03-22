<template>
  <div class="record-management">
    <div class="page-header">
      <h2>上机记录</h2>
      <div class="page-description">查看用户的上机记录和费用详情</div>
    </div>
    <el-card class="main-card">
      <div class="filter-section">
        <div class="filter-item">
          <label class="filter-label">日期范围：</label>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="date-picker"
          />
        </div>
        <el-button type="primary" @click="handleFilter" class="action-btn">
          <el-icon><Search /></el-icon> 筛选
        </el-button>
        <el-button type="warning" @click="handleExport" class="action-btn">
          <el-icon><Download /></el-icon> 导出
        </el-button>
      </div>
      <el-table :data="paginatedData" class="data-table" stripe>
        <el-table-column prop="start_time" label="开始时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.start_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="end_time" label="结束时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.end_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="member_name" label="用户" width="120" />
        <el-table-column prop="machine_number" label="机位" width="120" />
        <el-table-column prop="fee" label="费用(元)" width="120" />
        <el-table-column label="使用时长" width="120">
          <template #default="scope">
            {{ calculateDuration(scope.row.start_time, scope.row.end_time) }}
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
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { Search, Download } from '@element-plus/icons-vue';
import { getrecordList } from '@/api/record';
import { ElMessage } from 'element-plus';

const tableData = ref([]);
const originalTableData = ref([]); // 保存原始数据
const dateRange = ref([]);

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

// 格式化日期函数
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 计算使用时长函数
const calculateDuration = (startTime, endTime) => {
  if (!startTime || !endTime) return '';
  
  const start = new Date(startTime);
  const end = new Date(endTime);
  const diffMs = end - start;
  
  // 计算天、小时、分钟
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const minutes = Math.floor((diffMs % (60 * 60 * 1000)) / (60 * 1000));
  
  if (days > 0) {
    return `${days}天${hours}小时${minutes}分钟`;
  } else {
    return `${hours}小时${minutes}分钟`;
  }
};

const fetchData = async () => {
  try {
    const res = await getrecordList();
    console.log('获取到的上机记录数据:', res.data);
    tableData.value = res.data;
    originalTableData.value = res.data; // 保存原始数据
  } catch (error) {
    console.error('获取上机记录失败:', error);
  }
};

// 处理筛选功能
const handleFilter = () => {
  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.warning('请选择日期范围');
    return;
  }

  const [startDate, endDate] = dateRange.value;
  const filteredData = originalTableData.value.filter(record => {
    const recordDate = new Date(record.start_time);
    return recordDate >= startDate && recordDate <= endDate;
  });

  tableData.value = filteredData;
};

// 处理导出功能
const handleExport = () => {
  ElMessage.success('导出功能待实现');
  // 这里可以实现导出CSV或Excel的功能
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.record-management {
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

.filter-section {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  color: #606266;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.date-picker {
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
</style>
