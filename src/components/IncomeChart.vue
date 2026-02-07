<template>
  <div ref="chartRef" style="width: 100%; height: 400px;"></div>
</template>

<script setup>
import * as echarts from 'echarts';
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';

const props = defineProps({
  data: { type: Array, default: () => [] },
  type: { type: String, default: 'line' }, // 'line' 或 'bar'
  title: { type: String, default: '' },
});

const chartRef = ref(null);
let chartInstance = null;

const renderChart = () => {
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
  }

  const option = {
    title: { text: props.title, left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: props.data.map(d => d.label),
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: props.title,
        type: props.type,
        data: props.data.map(d => d.value),
        label: { show: true, position: props.type === 'bar' ? 'top' : 'top' },
        smooth: props.type === 'line',
      },
    ],
  };

  chartInstance.setOption(option);
};

watch(() => props.data, renderChart, { deep: true });

onMounted(() => {
  renderChart();
  window.addEventListener('resize', resizeChart);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart);
  chartInstance?.dispose();
});

const resizeChart = () => {
  chartInstance?.resize();
};

defineExpose({ resizeChart });
</script>
