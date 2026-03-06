<template>
  <div>
    <div class="page-root">
      <!-- 主卡片容器 -->
      <div class="global-card">
        <!-- 卡片头部：整合Tabs导航 -->
        <div class="global-card-header">
          <div class="card-header-left">
            <i class="el-icon-s-grid card-icon" />
            <h3 class="card-title">OPERATION LOG</h3>
          </div>
          <!-- Tabs头部移到卡片头部右侧 -->
          <div class="card-header-tabs">
            <el-tabs v-model="activeTab"
                     class="header-tabs"
                     @tab-click="handleTabClick">
              <el-tab-pane label="Chart View"
                           name="chart" />
              <el-tab-pane label="Table View"
                           name="table" />
            </el-tabs>
          </div>
        </div>
        <!-- Tabs内容区域（移除原有tabs头部） -->
        <div class="tabs-content-container">
          <!-- 图表可视化内容（原chart tab内容） -->
          <div v-if="activeTab === 'chart'"
               class="chart-content">
            <!-- 加载状态 -->
            <div v-loading="loading"
                 element-loading-text="Loading Charts..."
                 class="chart-loading">
              <!-- 第一行：日期-操作数折线图（独占整行） -->
              <!-- 第二行：Modular分布（独占整行） -->
              <el-row :gutter="20"
                      class="chart-row">
                <el-col :xs="24"
                        class="chart-col">
                  <div class="chart-card">
                    <div class="chart-title">
                      <i class="el-icon-menu"></i>
                      <span>Modular Distribution</span>
                    </div>
                    <div ref="modularChart"
                         class="chart-container modular-chart"></div>
                  </div>
                </el-col>
              </el-row>
              <!-- 第三行：OS分布 + 浏览器分布 + 请求方法占比（三等分） -->
              <el-row :gutter="20"
                      class="chart-row">
                <el-col :xs="8"
                        :sm="8"
                        :md="8"
                        :lg="8"
                        class="chart-col">
                  <div class="chart-card">
                    <div class="chart-title">
                      <i class="el-icon-s-grid"></i>
                      <span>OS Distribution</span>
                    </div>
                    <div ref="osChart"
                         class="chart-container small-chart"></div>
                  </div>
                </el-col>
                <el-col :xs="8"
                        :sm="8"
                        :md="8"
                        :lg="8"
                        class="chart-col">
                  <div class="chart-card">
                    <div class="chart-title">
                      <i class="el-icon-share"></i>
                      <span>Browser Distribution</span>
                    </div>
                    <div ref="browserChart"
                         class="chart-container small-chart"></div>
                  </div>
                </el-col>
                <el-col :xs="8"
                        :sm="8"
                        :md="8"
                        :lg="8"
                        class="chart-col">
                  <div class="chart-card">
                    <div class="chart-title">
                      <i class="el-icon-pie-chart"></i>
                      <span>Request Method</span>
                    </div>
                    <div ref="methodChart"
                         class="chart-container small-chart"></div>
                  </div>
                </el-col>
              </el-row>
              <el-row :gutter="20"
                      class="chart-row">
                <el-col :xs="24"
                        class="chart-col">
                  <div class="chart-card">
                    <div class="chart-title">
                      <i class="el-icon-menu"></i>
                      <span>Daily Operation Count</span>
                    </div>
                    <div ref="trendChart"
                         class="chart-container trend-chart"></div>
                  </div>
                </el-col>
              </el-row>
              <!-- 第四行：TOP10 IP访问量（独占整行） -->
              <el-row :gutter="20"
                      class="chart-row">
                <el-col :xs="24"
                        class="chart-col">
                  <div class="chart-card">
                    <div class="chart-title">
                      <i class="el-icon-location"></i>
                      <span>TOP 10 IP Access Count</span>
                    </div>
                    <div ref="ipChart"
                         class="chart-container ip-chart"></div>
                  </div>
                </el-col>
              </el-row>
            </div>
          </div>
          <!-- 表格视图内容（原table tab内容） -->
          <div v-if="activeTab === 'table'"
               class="form-content">
            <el-row>
              <el-table ref="parameterBus"
                        v-loading="loading"
                        element-loading-text="Loading..."
                        :data="operationLogData"
                        style="width: 100%; table-layout: fixed; z-index: 0;"
                        height="75vh">
                <!-- 原有列保持不变（已全英文） -->
                <el-table-column label="Update Time"
                                 :min-width="'100px'"
                                 sortable
                                 prop="update_datetime" />
                <el-table-column label="IP"
                                 sortable
                                 :min-width="'70px'"
                                 prop="request_ip" />
                <el-table-column label="Browser"
                                 sortable
                                 :min-width="'100px'"
                                 prop="request_browser" />
                <el-table-column label="OS"
                                 sortable
                                 :min-width="'100px'"
                                 prop="request_os" />
                <el-table-column label="Method"
                                 sortable
                                 :min-width="'70px'"
                                 prop="request_method" />
                <el-table-column label="Modular"
                                 sortable
                                 :min-width="'100px'"
                                 prop="request_modular" />
                <el-table-column label="Path"
                                 sortable
                                 :min-width="'200px'"
                                 prop="request_path" />
                <el-table-column label="Result"
                                 :min-width="'200px'"
                                 prop="json_result" />
                <el-table-column label="Request Details"
                                 align="center"
                                 :min-width="'120px'">
                  <template slot-scope="scope">
                    <el-button type="info"
                               icon="el-icon-info"
                               size="small"
                               @click="openJsonDialog(scope.row.request_body)"
                               class="global-table-btn btn-type-info"> View Details </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-row>
          </div>
        </div>
      </div>
    </div>
    <!-- 分页 -->
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-pagination background
                         layout="total, sizes, prev, pager, next, jumper"
                         :total="totalNum"
                         :page-size="currentlimit"
                         :page-sizes="[100, 200, 500, 1000]"
                         :current-page.sync="currentPage"
                         @size-change="handleSizeChange"
                         @current-change="handleCurrentChange" />
        </div>
      </div>
    </div>
    <!-- 详情弹窗 -->
    <el-dialog title="Request Details"
               :visible.sync="jsonDialogVisible"
               width="80%"
               top="50px"
               :close-on-click-modal="false">
      <template slot="title">
        <div style="display: flex; align-items: center;">
          <i :class="'el-icon-s-data'"
             style="margin-right: 8px; color: #2c3e50;"></i>
          <span style="font-weight: bold; font-size: 20px;"> Request Details </span>
        </div>
      </template>
      <pre class="json-pre">{{ displayContent }}</pre>
    </el-dialog>
  </div>
</template>
<script>
import { getOperationLog } from '@/api/operationLog'
import * as echarts from 'echarts'
import debounce from 'lodash/debounce'

export default {
  name: 'OperationLog',
  data() {
    return {
      operationLogData: [],
      currentlimit: 500,
      currentPage: 1,
      totalNum: 500,
      loading: false,
      activeTab: 'chart',
      jsonDialogVisible: false,
      displayContent: '',
      chartInstances: {
        trendChart: null,
        methodChart: null,
        modularChart: null,
        osChart: null,
        browserChart: null,
        ipChart: null
      },
      themeColors: {
        primary: '#252438',    // Deep indigo (main)
        success: '#4a6f5d',    // Moss green (success)
        warning: '#c87941',    // Amber brown (warning)
        danger: '#8b3a3a',     // Dark red (danger)
        secondary1: '#34495e', // Light indigo
        secondary2: '#5c7a69', // Light moss green
        secondary3: '#d48848', // Light amber brown
        secondary4: '#9a4a4a', // Light dark red
        neutral1: '#2d3436',   // Dark gray
        neutral2: '#636e72',   // Medium gray
        neutral3: '#b2bec3'    // Light gray
      },
      resizeHandler: null
    }
  },
  created() {
    this.operationLogInit()
  },
  mounted() {
    this.resizeHandler = debounce(function () {
      this.refreshAllCharts()
    }, 300)
    window.addEventListener('resize', this.resizeHandler)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeHandler)
    Object.values(this.chartInstances).forEach(chart => {
      chart && chart.dispose()
    })
  },
  watch: {
    operationLogData: {
      handler() {
        if (this.activeTab === 'chart') {
          this.$nextTick(() => {
            this.initAllCharts()
          })
        }
      },
      deep: true
    },
    activeTab(val) {
      if (val === 'chart') {
        setTimeout(() => {
          this.initAllCharts()
          this.refreshAllCharts()
        }, 50)
      }
    }
  },
  methods: {
    async operationLogInit() {
      this.loading = true
      try {
        const res = await getOperationLog({
          page: this.currentPage,
          limit: this.currentlimit
        })
        this.operationLogData = res.data || []
        this.totalNum = res.total || 0
        if (this.activeTab === 'chart') {
          this.$nextTick(() => {
            this.initAllCharts()
          })
        }
      } catch (error) {
        console.error('Failed to load operation log:', error)
        this.operationLogData = []
        this.totalNum = 0
      } finally {
        this.loading = false
      }
    },
    handleSizeChange(val) {
      this.currentlimit = val
      this.operationLogInit()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.operationLogInit()
    },
    handleTabClick(tab) {
      if (tab.name === 'chart') {
        this.$nextTick(() => {
          this.refreshAllCharts()
        })
      }
    },
    openJsonDialog(rawData) {
      this.jsonDialogVisible = true
      this.formatContent(rawData || ' No Data Available')
    },
    formatContent(rawData) {
      if (!rawData) {
        this.displayContent = 'No Data'
        return
      }
      try {
        let normalizedData = rawData.replace(/\bNone\b/g, 'null')
        normalizedData = normalizedData.replace(/'/g, '"')
        const dataObj = JSON.parse(normalizedData)
        const formattedObj = this.formatMixedData(dataObj, 0)
        this.displayContent = formattedObj
      } catch (error) {
        this.displayContent = this.formatRawString(rawData)
      }
    },
    formatMixedData(data, indentLevel) {
      const indentSize = 2
      const indent = ' '.repeat(indentLevel * indentSize)
      const nextIndent = ' '.repeat((indentLevel + 1) * indentSize)
      if (typeof data === 'object' && data !== null) {
        const isArray = Array.isArray(data)
        let result = isArray ? '[\n' : '{\n'
        const entries = isArray ? data.entries() : Object.entries(data)
        let index = 0
        const total = isArray ? data.length : Object.keys(data).length
        for (const [key, value] of entries) {
          const keyStr = isArray ? '' : `"${key}": `
          let valueStr = ''
          if (typeof value === 'string') {
            try {
              const parsedValue = JSON.parse(
                value.replace(/\bNone\b/g, 'null').replace(/'/g, '"')
              )
              if (typeof parsedValue === 'object' && parsedValue !== null) {
                valueStr = this.formatMixedData(parsedValue, indentLevel + 1)
              } else {
                valueStr = JSON.stringify(parsedValue)
              }
            } catch (e) {
              valueStr = this.formatRawString(value, indentLevel + 1)
            }
          } else if (typeof value === 'object' && value !== null) {
            valueStr = this.formatMixedData(value, indentLevel + 1)
          } else {
            valueStr = JSON.stringify(value)
          }
          result += `${nextIndent}${keyStr}${valueStr}`
          if (index < total - 1) {
            result += ','
          }
          result += '\n'
          index++
        }
        result += `${indent}${isArray ? ']' : '}'}`
        return result
      } else {
        return JSON.stringify(data)
      }
    },
    formatRawString(str, indentLevel = 0) {
      let result = ''
      const baseIndent = ' '.repeat(indentLevel * 2)
      let currentIndent = baseIndent
      let inString = false
      let stringDelimiter = ''
      for (let i = 0; i < str.length; i++) {
        const char = str[i]
        const nextChar = str[i + 1]
        if ((char === '"' || char === "'") && (i === 0 || str[i - 1] !== '\\')) {
          if (!inString) {
            inString = true
            stringDelimiter = char
          } else if (char === stringDelimiter) {
            inString = false
            stringDelimiter = ''
          }
          result += char
          continue
        }
        if (!inString) {
          if (char === '{' || char === '[') {
            result += char + '\n'
            currentIndent = ' '.repeat((indentLevel + 1) * 2)
            result += currentIndent
            continue
          }
          if (char === '}' || char === ']') {
            result += '\n'
            currentIndent = ' '.repeat(indentLevel * 2)
            result += currentIndent + char
            if (nextChar === ',') {
              i++
              result += ',' + '\n' + currentIndent
            }
            continue
          }
          if (char === ',') {
            result += char + '\n' + currentIndent
            continue
          }
        }
        result += char
      }
      return result
    },

    refreshAllCharts() {
      Object.values(this.chartInstances).forEach(chart => {
        if (chart) {
          chart.resize({
            animation: {
              duration: 200,
              easing: 'cubicOut'
            }
          })
        }
      })
    },

    initAllCharts() {
      if (this.operationLogData.length === 0) {
        this.initEmptyCharts()
        return
      }
      this.initTrendChart()
      this.initModularChart()
      this.initOsChart()
      this.initBrowserChart()
      this.initMethodChart()
      this.initIpChart()

      setTimeout(() => {
        this.refreshAllCharts()
      }, 100)
    },

    initEmptyCharts() {
      const emptyOption = {
        title: {
          text: 'No Data Available',
          left: 'center',
          top: '50%',
          textStyle: {
            color: this.themeColors.neutral2,
            fontSize: 14
          }
        },
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: []
        },
        yAxis: {
          type: 'value'
        },
        series: []
      }

      Object.keys(this.chartInstances).forEach(key => {
        const chart = this.initChartInstance(key)
        chart.setOption({
          ...emptyOption,
          series: key.includes('pie') ? [] : emptyOption.series
        })
      })
    },

    initChartInstance(refName) {
      const el = this.$refs[refName]
      if (!el) return null

      el.style.display = 'none'
      el.offsetHeight
      el.style.display = 'block'

      if (this.chartInstances[refName]) {
        this.chartInstances[refName].dispose()
      }

      const chart = echarts.init(el, null, {
        renderer: 'canvas',
        useDirtyRect: false
      })
      this.chartInstances[refName] = chart
      return chart
    },

    // 1. Daily Operation Count Chart
    initTrendChart() {
      const chart = this.initChartInstance('trendChart')
      if (!chart) return

      const timeMap = {}
      this.operationLogData.forEach(item => {
        if (!item.update_datetime) return
        const date = item.update_datetime.split(' ')[0] || 'Unknown'
        timeMap[date] = (timeMap[date] || 0) + 1
      })
      const dates = Object.keys(timeMap).sort()
      const counts = dates.map(date => timeMap[date])

      const option = {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderColor: this.themeColors.neutral3,
          borderWidth: 1,
          borderRadius: 8,
          textStyle: { color: this.themeColors.neutral1, fontSize: 12 },
          formatter: '{b}<br/>Number of Operations: {c}',
          shadowBlur: 6,
          shadowColor: 'rgba(0,0,0,0.05)'
        },
        grid: {
          left: '5%',
          right: '5%',
          bottom: '15%',
          top: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: dates,
          axisLabel: {
            rotate: 30,
            fontSize: 11,
            color: this.themeColors.neutral2
          },
          axisLine: {
            lineStyle: { color: this.themeColors.neutral3 }
          },
          axisTick: {
            lineStyle: { color: this.themeColors.neutral3 }
          }
        },
        yAxis: {
          type: 'value',
          min: 0,
          axisLabel: {
            color: this.themeColors.neutral2,
            fontSize: 11
          },
          axisLine: {
            lineStyle: { color: this.themeColors.neutral3 }
          },
          splitLine: {
            lineStyle: { color: '#f8f9fa', type: 'dashed' }
          }
        },
        series: [
          {
            name: 'Number of Operations',
            type: 'line',
            data: counts,
            smooth: true,
            lineStyle: {
              width: 3,
              color: this.themeColors.primary
            },
            itemStyle: {
              color: this.themeColors.primary,
              borderColor: '#FFFFFF',
              borderWidth: 2
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: `rgba(44, 62, 80, 0.2)` },
                { offset: 1, color: `rgba(44, 62, 80, 0.02)` }
              ])
            },
            emphasis: {
              itemStyle: {
                color: this.themeColors.primary,
                borderColor: '#fff',
                borderWidth: 3,
                shadowBlur: 8,
                shadowColor: `rgba(44, 62, 80, 0.3)`
              }
            },
            markPoint: {
              data: [
                { type: 'max', name: 'Max' },
                { type: 'min', name: 'Min' }
              ],
              itemStyle: {
                color: this.themeColors.success,
                borderColor: '#fff',
                borderWidth: 2
              }
            }
          }
        ],
        color: [
          this.themeColors.primary,
          this.themeColors.success,
          this.themeColors.warning,
          this.themeColors.danger
        ]
      }
      chart.setOption(option, true)
    },

    // 2. Modular Distribution Chart (Simplified Tooltip)
    initModularChart() {
      const chart = this.initChartInstance('modularChart')
      if (!chart) return

      // Module category mapping (English)
      const moduleCategoryMap = {
        '登录模块': 'User',
        '用户表': 'User',
        '项目表': 'Project'
        // Others default to "Data Operations"
      }

      const modularMap = {}
      const categoryMap = {}

      this.operationLogData.forEach(item => {
        const modular = item.request_modular || 'Unknown'
        modularMap[modular] = (modularMap[modular] || 0) + 1

        const category = moduleCategoryMap[modular] || 'Data'
        categoryMap[category] = (categoryMap[category] || 0) + 1
      })

      const innerData = Object.entries(categoryMap).map(([name, value]) => ({
        name,
        value,
        selected: name === 'User'
      }))

      const outerData = Object.entries(modularMap).map(([name, value]) => ({
        name,
        value,
        category: moduleCategoryMap[name] || 'Data'
      }))

      const categoryColors = [
        this.themeColors.primary,
        this.themeColors.success,
        this.themeColors.warning
      ]
      const modularColors = [
        this.themeColors.primary,
        this.themeColors.secondary1,
        this.themeColors.success,
        this.themeColors.secondary2,
        this.themeColors.warning,
        this.themeColors.secondary3,
        this.themeColors.danger,
        this.themeColors.secondary4,
        this.themeColors.neutral1,
        this.themeColors.neutral2
      ]

      const option = {
        tooltip: {
          trigger: 'item',
          // Simplified tooltip (only name + percentage)
          formatter: '{b}: {d}%',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 8,
          textStyle: { color: this.themeColors.neutral1, fontSize: 12 },
          shadowBlur: 8,
          shadowColor: 'rgba(0,0,0,0.05)'
        },
        legend: {
          data: Object.keys(modularMap),
          orient: 'vertical',
          right: '2%',
          top: '50%',
          transform: 'translateY(-50%)',
          textStyle: {
            fontSize: 11,
            color: this.themeColors.neutral2
          },
          itemWidth: 10,
          itemHeight: 10,
          itemGap: 15,
          align: 'left',
          padding: [0, 10, 0, 0]
        },
        series: [
          {
            name: 'Module Category',
            type: 'pie',
            selectedMode: 'single',
            radius: [0, '30%'],
            center: ['45%', '50%'],
            label: {
              position: 'inner',
              fontSize: 14,
              color: '#FFFFFF',
              fontWeight: 500,
              formatter: '{b}'
            },
            labelLine: {
              show: false
            },
            data: innerData,
            itemStyle: {
              borderRadius: 8,
              shadowBlur: 5,
              shadowColor: 'rgba(0,0,0,0.12)',
              borderColor: '#FFFFFF',
              borderWidth: 2
            },
            color: categoryColors
          },
          {
            name: 'Modular Distribution',
            type: 'pie',
            radius: ['45%', '60%'],
            center: ['45%', '50%'],
            labelLine: {
              length: 30,
              length2: 10,
              lineStyle: {
                color: this.themeColors.neutral3
              }
            },
            label: {
              formatter: '{a|{a}}{abg|}\n{hr|}\n  {b|{b}：}{c}  {per|{d}%}  ',
              backgroundColor: '#F6F8FC',
              borderColor: this.themeColors.neutral3,
              borderWidth: 1,
              borderRadius: 4,
              rich: {
                a: {
                  color: this.themeColors.neutral2,
                  lineHeight: 22,
                  align: 'center'
                },
                hr: {
                  borderColor: this.themeColors.neutral3,
                  width: '100%',
                  borderWidth: 1,
                  height: 0
                },
                b: {
                  color: this.themeColors.neutral1,
                  fontSize: 14,
                  fontWeight: 'bold',
                  lineHeight: 33
                },
                per: {
                  color: '#fff',
                  backgroundColor: this.themeColors.neutral1,
                  padding: [3, 4],
                  borderRadius: 4
                }
              }
            },
            data: outerData,
            itemStyle: {
              borderRadius: 8,
              shadowBlur: 5,
              shadowColor: 'rgba(0,0,0,0.12)',
              borderColor: '#FFFFFF',
              borderWidth: 2
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 12,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0,0,0,0.15)'
              }
            },
            color: modularColors
          }
        ]
      }

      if (innerData.length === 0 && outerData.length === 0) {
        option.title = {
          text: 'No Data Available',
          left: 'center',
          top: '50%',
          textStyle: {
            color: this.themeColors.neutral2,
            fontSize: 14
          }
        }
      }

      chart.setOption(option, true)
    },

    // 3. OS Distribution Chart (Add Right Legend)
    initOsChart() {
      const chart = this.initChartInstance('osChart')
      if (!chart) return

      const osMap = {}
      this.operationLogData.forEach(item => {
        const os = item.request_os || 'Unknown'
        osMap[os] = (osMap[os] || 0) + 1
      })
      const data = Object.entries(osMap).map(([name, value]) => ({ name, value }))

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 6,
          textStyle: { color: this.themeColors.neutral1, fontSize: 11 }
        },
        // Add right vertical legend
        legend: {
          data: Object.keys(osMap),
          orient: 'vertical',
          right: '2%',
          top: '50%',
          transform: 'translateY(-50%)',
          textStyle: {
            fontSize: 10,
            color: this.themeColors.neutral2
          },
          itemWidth: 8,
          itemHeight: 8,
          itemGap: 12,
          align: 'left',
          padding: [0, 8, 0, 0]
        },
        series: [
          {
            name: 'OS',
            type: 'pie',
            radius: ['30%', '70%'],
            center: ['35%', '50%'], // Adjust center to avoid legend overlap
            roseType: 'radius',
            data: data,
            label: {
              show: true,
              position: 'outside',
              formatter: '{b}',
              fontSize: 9,
              color: this.themeColors.neutral2
            },
            labelLine: {
              show: true,
              length: 3,
              length2: 3,
              lineStyle: {
                color: this.themeColors.neutral3
              }
            },
            itemStyle: {
              borderRadius: 6,
              shadowBlur: 2,
              shadowColor: 'rgba(0,0,0,0.08)',
              borderColor: '#FFFFFF',
              borderWidth: 1
            },
            color: [
              this.themeColors.primary,
              this.themeColors.success,
              this.themeColors.warning,
              this.themeColors.danger,
              this.themeColors.secondary1,
              this.themeColors.secondary2
            ]
          }
        ]
      }
      chart.setOption(option, true)
    },

    // 4. Browser Distribution Chart (Add Right Legend)
    initBrowserChart() {
      const chart = this.initChartInstance('browserChart')
      if (!chart) return

      const browserMap = {}
      this.operationLogData.forEach(item => {
        const browser = item.request_browser || 'Unknown'
        browserMap[browser] = (browserMap[browser] || 0) + 1
      })
      const data = Object.entries(browserMap).map(([name, value]) => ({ name, value }))

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 6,
          textStyle: { color: this.themeColors.neutral1, fontSize: 11 }
        },
        // Add right vertical legend
        legend: {
          data: Object.keys(browserMap),
          orient: 'vertical',
          right: '2%',
          top: '50%',
          transform: 'translateY(-50%)',
          textStyle: {
            fontSize: 10,
            color: this.themeColors.neutral2
          },
          itemWidth: 8,
          itemHeight: 8,
          itemGap: 12,
          align: 'left',
          padding: [0, 8, 0, 0]
        },
        series: [
          {
            name: 'Browser',
            type: 'pie',
            radius: ['30%', '70%'],
            center: ['35%', '50%'], // Adjust center to avoid legend overlap
            data: data,
            label: {
              show: true,
              position: 'inside',
              formatter: '{d}%',
              fontSize: 9,
              color: '#FFFFFF'
            },
            itemStyle: {
              borderColor: '#FFFFFF',
              borderWidth: 1.5,
              shadowBlur: 3,
              shadowColor: 'rgba(0,0,0,0.08)'
            },
            color: [
              this.themeColors.secondary1,
              this.themeColors.secondary2,
              this.themeColors.secondary3,
              this.themeColors.secondary4,
              this.themeColors.neutral1,
              this.themeColors.neutral2
            ]
          }
        ]
      }
      chart.setOption(option, true)
    },

    // 5. Request Method Chart
    initMethodChart() {
      const chart = this.initChartInstance('methodChart')
      if (!chart) return

      const methodMap = {}
      this.operationLogData.forEach(item => {
        const method = item.request_method || 'Unknown'
        methodMap[method] = (methodMap[method] || 0) + 1
      })
      const data = Object.entries(methodMap).map(([name, value]) => ({ name, value }))

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 6,
          textStyle: { color: this.themeColors.neutral1, fontSize: 11 }
        },
        legend: {
          orient: 'vertical',
          top: 'center',
          right: 0,
          textStyle: {
            fontSize: 10,
            color: this.themeColors.neutral2
          },
          itemWidth: 8,
          itemHeight: 8
        },
        series: [
          {
            name: 'Request Method',
            type: 'pie',
            radius: ['30%', '70%'],
            center: ['30%', '50%'],
            data: data,
            label: {
              show: false
            },
            labelLine: {
              show: false
            },
            itemStyle: {
              borderRadius: 6,
              shadowBlur: 3,
              shadowColor: 'rgba(0,0,0,0.08)',
              borderColor: '#FFFFFF',
              borderWidth: 1
            },
            color: [
              this.themeColors.primary,
              this.themeColors.success,
              this.themeColors.warning,
              this.themeColors.danger
            ]
          }
        ]
      }
      chart.setOption(option, true)
    },

    // 6. TOP10 IP Access Chart
    initIpChart() {
      const chart = this.initChartInstance('ipChart')
      if (!chart) return

      const ipMap = {}
      this.operationLogData.forEach(item => {
        const ip = item.request_ip || 'Unknown'
        ipMap[ip] = (ipMap[ip] || 0) + 1
      })
      const sortedIp = Object.entries(ipMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
      const ips = sortedIp.map(([ip]) => ip)
      const counts = sortedIp.map(([, count]) => count)

      const option = {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 6,
          textStyle: { color: this.themeColors.neutral1, fontSize: 11 },
          formatter: 'IP: {b}<br/>Access Times: {c}'
        },
        grid: {
          left: '10%',
          right: '5%',
          bottom: '20%',
          top: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ips,
          axisLabel: {
            rotate: 45,
            fontSize: 9,
            color: this.themeColors.neutral2,
            overflow: 'truncate'
          },
          axisLine: {
            lineStyle: { color: this.themeColors.neutral3 }
          },
          axisTick: {
            show: false
          }
        },
        yAxis: {
          type: 'value',
          min: 0,
          axisLabel: {
            fontSize: 9,
            color: this.themeColors.neutral2
          },
          axisLine: {
            show: false
          },
          splitLine: {
            lineStyle: { color: '#f8f9fa' }
          }
        },
        series: [
          {
            name: 'Access Times',
            type: 'bar',
            data: counts,
            barWidth: '60%',
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: this.themeColors.primary },
                { offset: 1, color: this.themeColors.secondary1 }
              ]),
              borderRadius: [3, 3, 0, 0]
            },
            emphasis: {
              itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: this.themeColors.secondary1 },
                  { offset: 0, color: this.themeColors.primary }
                ]),
                shadowBlur: 4,
                shadowColor: `rgba(44, 62, 80, 0.2)`
              }
            },
            label: {
              show: true,
              position: 'top',
              fontSize: 9,
              color: this.themeColors.neutral2
            }
          }
        ]
      }
      chart.setOption(option, true)
    }
  }
}
</script>
<style lang="scss" scoped>
// 全局样式重置


// JSON Preview Style
.json-pre {
  max-height: 60vh;
  overflow: auto;
  padding: 16px;
  margin: 0;
  background: #f8f9fa;
  border-radius: 8px;
  color: #2d3436;
  font-size: 14px;
  white-space: pre-wrap;
  word-wrap: break-word;
  border: 1px solid #e9ecef;
}

// Request Button Style
.request-btn {
  padding: 0;
  color: #2c3e50;

  &:hover {
    color: #34495e;
    text-decoration: underline;
  }
}

/* 主卡片样式 - 核心优化 */
.global-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  border: 1px solid #f0f2f5;
}

/* 卡片头部 - 整合标题和Tabs */
.global-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background-color: #ffffff;

  .card-header-left {
    display: flex;
    align-items: center;
    gap: 8px;

    .card-icon {
      font-size: 20px;
      color: #252438;
    }

    .card-title {
      font-size: 18px;
      font-weight: 600;
      color: #252438;
      margin: 0;
      letter-spacing: 0.3px;
    }
  }


}

/* Tabs内容容器 */
.tabs-content-container {
  padding: 20px;
  height: calc(90vh - 180px);
  overflow-y: auto;
}

/* Form Content Area */
.form-content {
  width: 100%;
  height: 100%;

  .el-table {
    --el-table-header-text-color: #252438;
    --el-table-row-hover-bg-color: #f8f9fa;
    --el-table-border-color: #e9ecef;
    border-radius: 8px;
    overflow: hidden;
  }
}

.save-btn {
  padding: 8px 24px !important;
  border-radius: 6px !important;
  font-size: 14px !important;
  transition: all 0.3s ease;
  transform: none !important;
  opacity: 1 !important;
  visibility: visible !important;
  background-color: #252438 !important;
  border-color: #252438 !important;
  color: #FFFFFF !important;

  &:hover {
    background-color: #1a1928 !important;
    border-color: #1a1928 !important;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(37, 36, 56, 0.15);
  }
}

/* Pagination Style */
.global-page-tail-right {
  margin-top: 16px;
  padding: 16px 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);

  // .tail-btn-group {
  //   ::v-deep .el-pagination {
  //     .el-pager li {
  //       color: #252438;
  //       border-radius: 4px;

  //       &.is-active {
  //         background-color: #252438;
  //         color: #fff;
  //       }
  //     }

  //     .el-pagination__sizes .el-input .el-input__inner {
  //       color: #252438;
  //       border-radius: 4px;
  //     }
  //   }
  // }
}

/* Chart Styles */
.chart-content {
  height: 100%;
  width: 100%;
}

.chart-loading {
  width: 100%;
  height: 100%;
  padding-bottom: 20px;
}

.chart-row {
  margin-bottom: 20px !important;

  &:last-of-type {
    margin-bottom: 5px !important;
  }
}

.chart-col {
  height: 100%;
}

.chart-card {
  background: #FFFFFF;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  padding: 18px;
  height: 100%;
  box-sizing: border-box;
  transition: all 0.4s ease;
  border: 1px solid #f8f9fa;

  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
    border-color: #e9ecef;
    transform: translateY(-2px);
  }
}

.chart-title {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  font-size: 15px;
  font-weight: 600;
  color: #252438;
  letter-spacing: 0.3px;

  i {
    color: #252438;
    margin-right: 10px;
    font-size: 17px;
  }
}

// Chart Container Sizes
.chart-container {
  width: 100%;
}

.trend-chart {
  height: 400px;
}

.modular-chart {
  height: 500px;
}

.small-chart {
  height: 280px;
}

.ip-chart {
  height: 320px;
}

/* Responsive Adaptation */
@media (max-width: 1440px) {
  .trend-chart {
    height: 350px;
  }

  .modular-chart {
    height: 350px;
  }

  .small-chart {
    height: 240px;
  }

  .ip-chart {
    height: 280px;
  }
}

@media (max-width: 1200px) {
  .tabs-content-container {
    height: calc(100vh - 160px);
  }

  .trend-chart {
    height: 300px;
  }

  .modular-chart {
    height: 300px;
  }

  .small-chart {
    height: 200px;
  }

  .ip-chart {
    height: 240px;
  }
}

@media (max-width: 768px) {
  .global-card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 16px;

    .card-header-tabs {
      width: 100%;
    }
  }

  .tabs-content-container {
    padding: 12px;
    height: calc(100vh - 200px);
  }

  .chart-title {
    font-size: 14px;
  }

  .trend-chart {
    height: 260px;
  }

  .modular-chart {
    height: 260px;
  }

  .small-chart {
    height: 180px;
  }

  .ip-chart {
    height: 200px;
  }

  .global-card-header ::v-deep .el-tabs__item {
    padding: 6px 16px;
    font-size: 13px;
  }
}

@media (max-width: 576px) {
  .page-root {
    padding: 8px;
  }

  .chart-title {
    font-size: 13px;
  }

  .trend-chart {
    height: 220px;
  }

  .modular-chart {
    height: 220px;
  }

  .small-chart {
    height: 160px;
  }

  .ip-chart {
    height: 180px;
  }
}
</style>
