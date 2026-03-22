<template>
  <div class="income-management">
    <div class="page-header">
      <h2>收入统计</h2>
      <div class="page-description">查看和分析网吧的收入数据</div>
    </div>
    <el-card class="main-card">
      <div class="filter-section">
        <div class="filter-item">
          <label class="filter-label">日期范围：</label>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="fetchData"
            class="date-picker"
          />
        </div>
        <el-button type="primary" @click="fetchData" class="query-btn">
          <el-icon><Search /></el-icon> 查询
        </el-button>
      </div>
      <!-- Tab 切换 -->
      <el-tabs v-model="activeTab" @tab-change="handleTabChange" class="income-tabs">
        <el-tab-pane label="总收入" name="total">
          <IncomeChart ref="totalChart" :data="incomeData" type="line" title="总收入" />
        </el-tab-pane>

        <el-tab-pane label="日收入" name="daily">
          <IncomeChart ref="dailyChart" :data="incomeDaily" type="line" title="日收入" />
        </el-tab-pane>

        <el-tab-pane label="月收入" name="monthly">
          <IncomeChart ref="monthlyChart" :data="incomeMonthly" type="line" title="月收入" />
        </el-tab-pane>

        <el-tab-pane label="类型收入" name="type">
          <IncomeChart ref="typeChart" :data="incomeType" type="bar" title="类型收入" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import { Search } from '@element-plus/icons-vue';
import IncomeChart from '@/components/IncomeChart.vue';
import { getallIncome, getIncomeDaily, getIncomeMonthly, getIncomeType } from '@/api/income';

const activeTab = ref('total');
const dateRange = ref([]);

const incomeData = ref([]);    // 总收入
const incomeDaily = ref([]);   // 日收入
const incomeMonthly = ref([]); // 月收入
const incomeType = ref([]);    // 种类收入

const totalChart = ref(null);
const dailyChart = ref(null);
const monthlyChart = ref(null);
const typeChart = ref(null);

const fetchData = async () => {
  const params = {
    start_time: '',
    end_time: '' ,
  };
  if (dateRange.value?.length === 2) {
    params.start_time = dateRange.value[0];
    params.end_time = dateRange.value[1];
  }
  console.log(params);
  const Allres = await getallIncome(params);
  incomeData.value = [{ label: '总收入', value: parseFloat(Allres.data.data.total_income) }];
  const Dailyres = await getIncomeDaily(params);
  incomeDaily.value = Dailyres.data.data.map(d => ({
    label: d.date.substring(0, 10),
    value: parseFloat(d.daily_income),
  }));

  const Monthlyres = await getIncomeMonthly(params);
  incomeMonthly.value = Monthlyres.data.data.map(m => ({
    label: m.month,
    value: parseFloat(m.monthly_income),
  }));

  const Typeres = await getIncomeType(params);
  incomeType.value = Typeres.data.data.map(t => ({
    label: t.machine_type,
    value: parseFloat(t.type_income),
  }));
};

const handleTabChange = async () => {
  await nextTick();
  totalChart.value?.resizeChart();
  dailyChart.value?.resizeChart();
  monthlyChart.value?.resizeChart();
  typeChart.value?.resizeChart();
};

fetchData();
</script>

<style scoped>
.income-management {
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
}

.date-picker {
  width: 280px;
}

.query-btn {
  display: flex;
  align-items: center;
  gap: 6px;
}

.income-tabs {
  margin-top: 20px;
}

.income-tabs :deep(.el-tabs__header) {
  background-color: #fff;
  padding: 0 20px;
  margin-bottom: 20px;
}

.income-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}

.income-tabs :deep(.el-tabs__item) {
  font-size: 15px;
  padding: 0 24px;
  height: 48px;
  line-height: 48px;
}

.income-tabs :deep(.el-tabs__item.is-active) {
  color: #409eff;
  font-weight: 600;
}

.income-tabs :deep(.el-tabs__active-bar) {
  height: 3px;
  background-color: #409eff;
  border-radius: 2px;
}
</style>
