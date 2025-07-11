<template>
  <el-row>
    <el-row>
      <el-button type="primary"
                 size="small"
                 @click="goExcel">Import Excel</el-button>
      <UpLoadExcel :is-show.sync="excelShow" />
      <el-button type="primary"
                 size="small"
                 @click="derivedParameter">Derived Parameter</el-button>
      <el-popover placement="left"
                  width="1200"
                  trigger="click">
        <el-table ref="multipleTable"
                  :row-key="getRowKeys"
                  height="calc(100vh - 220px)"
                  :data="$store.state.parameters.checkParameter.slice((currentPage - 1) * pageSize, currentPage * pageSize)"
                  @selection-change="handleSelectionChange">
          <el-table-column type="selection"
                           width="55"
                           :reserve-selection="true" />
          <el-table-column width="300"
                           prop="Name"
                           label="Name"
                           align="center" />
          <!-- 实现双击可编辑功能 -->
          <el-table-column width="300"
                           prop="updatedTimeout"
                           label="Updated Timeout"
                           align="center">
            <template slot-scope="scope">
              <div>
                <div v-if="!isShow[scope.$index]"
                     @dblclick="editCell(scope.row, scope.$index)">{{ scope.row.updatedTimeout }}sec</div>
                <el-input-number v-if="isShow[scope.$index]"
                                 v-model="updatedTimeout[scope.$index]"
                                 size="mini"
                                 controls-position="right" />
                <el-button v-if="isShow[scope.$index]"
                           size="mini"
                           type="primary"
                           icon="el-icon-check"
                           circle
                           @click="saveChanges(scope.row, scope.$index)" />
                <el-button v-if="isShow[scope.$index]"
                           size="mini"
                           type="danger"
                           icon="el-icon-close"
                           circle
                           @click="cancelEdit(scope.$index)" />
              </div>
            </template>
          </el-table-column>
          <el-table-column width="400"
                           prop="Guid"
                           label="Guid"
                           align="center">
            <template slot="header">
              <el-row>
                <el-col :span="3">
                  <div style="margin-top: 3px;">Guid</div>
                </el-col>
                <el-col :span="5">
                  <el-button type="primary"
                             size="small"
                             style="width: 60px;"
                             @click="selectAll($store.state.parameters.checkParameter)">ALL</el-button>
                </el-col>
                <el-col :span="5">
                  <el-button type="primary"
                             size="small"
                             style="width: 60px;"
                             @click="exportA767XML">A767</el-button>
                </el-col>
                <el-col :span="5">
                  <el-button type="primary"
                             size="small"
                             style="width: 60px;"
                             @click="exportRecordParsXML">record</el-button>
                </el-col>
                <el-col :span="5">
                  <el-button type="danger"
                             size="small"
                             style="width: 60px;"
                             @click="removeInfo">Delete</el-button>
                </el-col>
              </el-row>
            </template>
          </el-table-column>
        </el-table>
        <el-row>
          <el-col>
            <el-pagination background
                           layout="prev, pager, next"
                           :total="totalCount"
                           :page-size="pageSize"
                           :current-page="currentPage"
                           @current-change="handleCurrentChange" />
          </el-col>
        </el-row>
        <el-button slot="reference"
                   type="primary"
                   size="small">Check</el-button>
      </el-popover>
    </el-row>
    <el-row>
      <el-col>
        <el-descriptions class="margin-top"
                         :column="6"
                         size="mini"
                         border>
          <template slot="extra">
            <el-button type="primary"
                       size="small"
                       @click="goExcel">Import Excel</el-button>
            <UpLoadExcel :is-show.sync="excelShow" />
            <el-button type="primary"
                       size="small"
                       @click="derivedParameter">Derived Parameter</el-button>
            <el-popover placement="left"
                        width="1200"
                        trigger="click">
              <el-table ref="multipleTable"
                        :row-key="getRowKeys"
                        height="calc(100vh - 220px)"
                        :data="$store.state.parameters.checkParameter.slice((currentPage - 1) * pageSize, currentPage * pageSize)"
                        @selection-change="handleSelectionChange">
                <el-table-column type="selection"
                                 width="55"
                                 :reserve-selection="true" />
                <el-table-column width="300"
                                 prop="Name"
                                 label="Name"
                                 align="center" />
                <!-- 实现双击可编辑功能 -->
                <el-table-column width="300"
                                 prop="updatedTimeout"
                                 label="Updated Timeout"
                                 align="center">
                  <template slot-scope="scope">
                    <div>
                      <div v-if="!isShow[scope.$index]"
                           @dblclick="editCell(scope.row, scope.$index)">{{ scope.row.updatedTimeout }}sec</div>
                      <el-input-number v-if="isShow[scope.$index]"
                                       v-model="updatedTimeout[scope.$index]"
                                       size="mini"
                                       controls-position="right" />
                      <el-button v-if="isShow[scope.$index]"
                                 size="mini"
                                 type="primary"
                                 icon="el-icon-check"
                                 circle
                                 @click="saveChanges(scope.row, scope.$index)" />
                      <el-button v-if="isShow[scope.$index]"
                                 size="mini"
                                 type="danger"
                                 icon="el-icon-close"
                                 circle
                                 @click="cancelEdit(scope.$index)" />
                    </div>
                  </template>
                </el-table-column>
                <el-table-column width="400"
                                 prop="Guid"
                                 label="Guid"
                                 align="center">
                  <template slot="header">
                    <el-row>
                      <el-col :span="3">
                        <div style="margin-top: 3px;">Guid</div>
                      </el-col>
                      <el-col :span="5">
                        <el-button type="primary"
                                   size="small"
                                   style="width: 60px;"
                                   @click="selectAll($store.state.parameters.checkParameter)">ALL</el-button>
                      </el-col>
                      <el-col :span="5">
                        <el-button type="primary"
                                   size="small"
                                   style="width: 60px;"
                                   @click="exportA767XML">A767</el-button>
                      </el-col>
                      <el-col :span="5">
                        <el-button type="primary"
                                   size="small"
                                   style="width: 60px;"
                                   @click="exportRecordParsXML">record</el-button>
                      </el-col>
                      <el-col :span="5">
                        <el-button type="danger"
                                   size="small"
                                   style="width: 60px;"
                                   @click="removeInfo">Delete</el-button>
                      </el-col>
                    </el-row>
                  </template>
                </el-table-column>
              </el-table>
              <el-row>
                <el-col>
                  <el-pagination background
                                 layout="prev, pager, next"
                                 :total="totalCount"
                                 :page-size="pageSize"
                                 :current-page="currentPage"
                                 @current-change="handleCurrentChange" />
                </el-col>
              </el-row>
              <el-button slot="reference"
                         type="primary"
                         size="small">Check</el-button>
            </el-popover>
          </template>
          <el-descriptions-item :content-style="{}">
            <template slot="label">Frequency</template>
            <el-select v-model="postInfo['samplerate']"
                       clearable
                       style="width: 8vw;border: none;"
                       placeholder="Select">
              <el-option v-for="item in optionSample"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">Type</template>
            <el-select v-model="postInfo['type']"
                       clearable
                       style="width: 8vw;">
              <el-option v-for="item in optionType"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">Size</template>
            <el-select v-model="postInfo['size']"
                       clearable
                       style="width: 8vw;">
              <el-option v-for="item in optionSize"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">Name</template>
            <el-input v-model="postInfo['name']"
                      style="width: 10vw;" />
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">GUID</template>
            <el-input v-model="postInfo['guid']"
                      style="width: 10vw;border: none;" />
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">
              <i class="el-icon-s-data" />
            </template>
            <div style="margin-left: 2em;margin-right: auto;">
              <el-button type="primary"
                         style="width: 8em;"
                         size="mini"
                         @click="findInfo">Search</el-button>
              <el-button type="primary"
                         style="width: 8em;"
                         size="mini"
                         @click="sendInfo">Compute</el-button>
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
  </el-row>
</template>
<script>
import qs from 'qs'
import { parse } from 'uuid'
import { getParameter } from '@/api/parameterInfo.js'
import { parameterTo767XML, parameterToFile } from '@/api/toXML.js'
import { clickExportFile } from '@/xml/exportXML'
import builder from 'xmlbuilder'
import UpLoadExcel from '../UpLoadExcel/index.vue'

export default {
  components: {
    UpLoadExcel
  },
  directives: {
    clickOutside: {
      // 初始化指令
      bind(el, binding, vnode) {
        function documentHandler(e) {
          // 这里判断点击的元素是否是本身，是本身，则返回
          if (el.contains(e.target)) {
            return false
          }
          // 判断指令中是否绑定了函数
          if (binding.expression) {
            // 如果绑定了函数 则调用那个函数，此处binding.value就是handleClose方法
            binding.value(e)
            // this.showOff()
          }
        }
        // 给当前元素绑定个私有变量，方便在unbind中可以解除事件监听
        el.__vueClickOutside__ = documentHandler
        document.addEventListener('click', documentHandler)
      },
      update() { },
      unbind(el, binding) {
        // 解除事件监听
        document.removeEventListener('click', el.__vueClickOutside__)
        delete el.__vueClickOutside__
      }
    }
  },
  data() {
    return {
      postInfo: {
        samplerate: '',
        type: '',
        size: '',
        name: '',
        guid: ''
      },
      returnInfo: [],
      totalCount: 0,
      pageSize: 50,
      currentPage: 1,
      selectedInfo: [],
      binInfo: [],
      optionType: [],
      optionSize: [],
      optionSample: [],
      isShow: [],
      updatedTimeout: [],
      excelShow: false
    }
  },
  computed: {
    trigger: function () {
      return this.$store.state.parameters.checkParameter
    }
  },
  watch: {
    trigger: function (newVal, oldVal) {
      this.totalCount = newVal.length
      const hashTable = []
      for (const obj of newVal) {
        hashTable[obj['Guid']] = obj
      }
      this.$store.commit('parameters/checkParHash', hashTable)
    }
  },

  mounted() {
    this.initInfo()
  },
  methods: {
    // 展开上传表格页面
    goExcel() {
      this.excelShow = true
      console.log(this.excelShow)
    },

    // /////////////////////////////////////////可编辑表格功能///////////////////////////////////////////////
    // 保存更改
    saveChanges(row, index) {
      this.$set(row, 'updatedTimeout', this.updatedTimeout[index])
      this.$set(this.isShow, index, false)
    },
    // 取消更改
    cancelEdit(index) {
      this.$set(this.isShow, index, false)
    },
    // 对单元格进行编辑
    editCell(row, index) {
      // 双击编辑时，前面的选择框应该消失
      this.$refs.multipleTable.toggleRowSelection(row, false)
      this.$set(this.isShow, index, true)
      this.$set(this.updatedTimeout, index, row.updatedTimeout)
    },
    // 跳转至参数编辑页面
    derivedParameter() {
      this.$router.push({ name: 'parameterEdit' })
    },
    // 跳转至计算页面
    sendInfo() {
      this.$store.commit(
        'parameters/checkParameter',
        this.$store.state.parameters.checkParameter
      )
      this.$router.push({ name: 'icd_rules' })

      // this.$bus.$emit('changeTab', 'icd_rules')
    },
    // 移除数据
    removeInfo() {
      const tmpArr = []
      const tmp = this.$store.state.parameters.checkParameter
      const tmpSelect = JSON.parse(JSON.stringify(this.selectedInfo))
      for (let i = 0; i < tmp.length; i++) {
        let judge = 0
        for (let j = 0; j < tmpSelect.length; j++) {
          if (tmp[i]['Guid'] == tmpSelect[j]['Guid']) {
            judge = 1
          }
        }
        if (judge == 1) {
          tmp.splice(i, 1)
          // 这里要注意splice在循环中的坑,要减一
          i--
        }
      }
      this.$store.commit('parameters/checkParameter', tmp)
    },
    // 导出记录参数配置文件
    exportRecordParsXML() {
      // 根节点Record
      const record = builder.create('Record')
      // 对每一个参数进行记录
      for (const par of this.$store.state.parameters.checkParameter) {
        const parameter = record.ele('parameter')
        parameter.att('Name', par['Name'])
        parameter.att('Guid', par['Guid'])
        parameter.att('Updated_Timeout', par['updatedTimeout'])
      }

      const xml = record.end({ pretty: true })
      clickExportFile(xml)
    },
    // 导出A767XM文件
    exportA767XML() {
      if (this.selectedInfo == 0) {
        this.$message.error({
          message: '未选择任何参数',
          type: 'danger'
        })
        return
      }

      const tmpExport = JSON.parse(JSON.stringify(this.selectedInfo))
      this.binInfo = tmpExport.sort((a, b) => {
        let comparison = 0
        if (a['SampleRate'] > b['SampleRate']) {
          comparison = 1
        } else if (a['SampleRate'] < b['SampleRate']) {
          comparison = -1
        }
        return comparison
      })
      const toBinInfo = qs.stringify({
        toBin: JSON.stringify(this.binInfo)
      })
      parameterToFile(toBinInfo).then((res) => {
        parameterTo767XML(toBinInfo).then((res) => {
          console.log(res.data)

          clickExportFile(res.data)
        })
      })
    },
    getRowKeys(row) {
      return row.Guid
    },
    // 初始化表头下拉框
    initInfo() {
      let tmpObj = this.postInfo
      tmpObj = qs.stringify({
        data: tmpObj
      })
      getParameter(tmpObj).then((res) => {
        let tmpType = []
        let tmpSize = []
        let tmpHZ = []
        for (let i = 0; i < res.data.length; i++) {
          tmpType[i] = res.data[i]['DataFormatType']
          tmpSize[i] = res.data[i]['ParameterSize']
          tmpHZ[i] = res.data[i]['SampleRate']
        }
        tmpType = Array.from(new Set(tmpType))
        tmpSize = Array.from(new Set(tmpSize))
        tmpHZ = Array.from(new Set(tmpHZ))

        for (let i = 0; i < tmpType.length; i++) {
          this.optionType.push({
            value: tmpType[i],
            label: tmpType[i]
          })
        }
        for (let i = 0; i < tmpSize.length; i++) {
          this.optionSize.push({
            value: tmpSize[i],
            label: tmpSize[i]
          })
        }
        for (let i = 0; i < tmpHZ.length; i++) {
          this.optionSample.push({
            value: tmpHZ[i],
            label: tmpHZ[i]
          })
        }
        this.optionSize = this.optionSize.sort((a, b) => {
          let comparison = 0
          if (parseFloat(a['value']) > parseFloat(b['value'])) {
            comparison = 1
          } else if (parseFloat(a['value']) < parseFloat(b['value'])) {
            comparison = -1
          }
          return comparison
        })
        this.optionSample = this.optionSample.sort((a, b) => {
          let comparison = 0
          if (parseFloat(a['value']) > parseFloat(b['value'])) {
            comparison = 1
          } else if (parseFloat(a['value']) < parseFloat(b['value'])) {
            comparison = -1
          }
          return comparison
        })
      })
    },
    // 从数据库中拿取数据
    findInfo() {
      this.$store.commit('parameters/loading', true)
      // 判断数据是否为空
      // 根据Head选择框是否为""作为指标
      const tmpObj = qs.stringify({ data: this.postInfo })
      getParameter(tmpObj).then((res) => {
        console.log(res.data)
        setTimeout(() => {
          this.$store.commit('parameters/loading', false)
        }, 1000)
        this.$store.commit('parameters/totalParameter', res.data)
      })
    },
    handleCurrentChange(currentPage) {
      this.currentPage = currentPage
    },
    // 一个按钮实现全选
    selectAll(rows) {
      if (rows.length === this.selectedInfo.length) {
        this.$refs.multipleTable.clearSelection()
        return
      }
      if (rows) {
        rows.forEach((row) => {
          let jugde = 0
          for (let i = 0; i < this.selectedInfo.length; i++) {
            if (this.selectedInfo[i]['Guid'] == row['Guid']) {
              jugde = 1
            }
          }
          if (jugde == 0) {
            this.$refs.multipleTable.toggleRowSelection(row)
          }
        })
      }
    },
    handleSelectionChange(val) {
      // 注意编辑和保存最好别同时出现，防止数据出现错误
      this.isShow = []
      this.selectedInfo = val
      console.log(val)
    }
  }
}
</script>
<style scoped>
.margin-top {
  margin-top: -20px;
  margin-bottom: 10px;
  font-weight: 300;
}

.label-descript {
  display: none;
}
</style>
