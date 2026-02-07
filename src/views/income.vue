<template>
  <div>
    <!-- 日期选择器 -->
    <el-date-picker
      v-model="dateRange"
      type="daterange"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
      value-format="YYYY-MM-DD"
      @change="fetchData"
      style="margin-right: 10px"
    />
    <el-button type="primary" size="mini" @click="fetchData">查询</el-button>
    <!-- Tab 切换 -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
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
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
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
