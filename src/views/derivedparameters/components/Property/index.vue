<template>
  <el-row style="margin-top: 40px">
    <el-col :push="5" :span="12">
      <div style="height: 70vh; overflow: auto">
        <el-form
          ref="ruleForm"
          :model="parameterForm"
          size="mini"
          label-width="200px"
        >
          <el-form-item label="Name" prop="name">
            <el-input
              v-model="parameterForm.name"
              style="width: 300px"
            />
          </el-form-item>
          <el-form-item label="Calculation Rate" prop="calculationRate">
            <el-select v-model="parameterForm.calculationRate">
              <el-option
                v-for="item in optionsRate.slice(1, 9)"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="calculationFrameOffset"
            prop="calculationFrameOffset"
          >
            <el-input-number
              v-model="parameterForm.calculationFrameOffset"
              controls-position="right"
              :min="-60"
              :max="60"
            />
          </el-form-item>
          <el-form-item label="recordRate" prop="recordRate">
            <el-select v-model="parameterForm.recordRate">
              <el-option
                v-for="item in optionsRate.slice(0, 9)"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="recordingDataGroup" prop="recordingDataGroup">
            <el-select v-model="parameterForm.recordingDataGroup">
              <el-option
                v-for="item in optionsRate.slice(10)"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="parameterEncoding" prop="parameterEncoding">
            <el-select
              v-model="parameterForm.parameterEncoding"
              @change="pageShowChange()"
            >
              <el-option
                v-for="item in optionsRate1"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item
            v-if="showType != 'NU'"
            label="displayMin"
            prop="displayMin"
          >
            <el-input-number
              v-model="parameterForm.displayMin"
              style="width: 300px"
              @change="handleDisplayChange"
            />
          </el-form-item>
          <el-form-item
            v-if="showType != 'NU'"
            label="displayMax"
            prop="displayMax"
          >
            <el-input-number
              v-model="parameterForm.displayMax"
              style="width: 300px"
              @change="handleDisplayChange"
            />
          </el-form-item>

          <div v-if="showType == 'DDDNU'">
            <el-form-item label="displayValues" prop="displayValues">
              <el-checkbox
                v-model="parameterForm.displayValues"
              >Translate parameter values for display</el-checkbox>
            </el-form-item>
            <div v-if="parameterForm.displayValues == true">
              <el-form-item label="translateBefore" prop="translateBefore">
                <el-select
                  v-model="parameterForm.translateBefore"
                  @change="translateShow"
                >
                  <el-option
                    v-for="item in optionsDisplay"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="translateAfter" prop="translateAfter">
                <el-input
                  v-model="parameterForm.translateAfter"
                  style="width: 300px"
                />
                <el-button @click="translateAfterChange">change</el-button>
              </el-form-item>
            </div>
          </div>

          <el-form-item label="numberOfBits" prop="numberOfBits">
            <el-input-number
              v-model="parameterForm.numberOfBits"
              controls-position="right"
              :min="-60"
              :max="60"
            />
          </el-form-item>
          <el-form-item label="Units" prop="Units">
            <el-input
              v-model="parameterForm.Units"
              style="width: 300px"
            />
          </el-form-item>
          <el-form-item label="steadyStateFilter" prop="steadyStateFilter">
            <el-checkbox
              v-model="parameterForm.steadyStateFilter"
            />
          </el-form-item>
          <el-form-item label="valueScaling" prop="valueScaling">
            <el-checkbox v-model="parameterForm.valueScaling" />
          </el-form-item>
        </el-form>
      </div>
    </el-col>
  </el-row>
</template>

<script>
import { optionsArray } from './property.js'
export default {
  data() {
    return {
      parameterForm: {
        // 所有的属性名
        name: '',
        calculationRate: '',
        calculationFrameOffset: '',
        recordRate: '',
        recordingDataGroup: '',
        parameterEncoding: '',
        displayMin: '',
        displayMax: '',
        displayValues: '',
        numberOfBits: '',
        Units: '',
        steadyStateFilter: '',
        valueScaling: '',
        translateBefore: '',
        translateAfter: ''
      },
      // 控制页面显示的参数
      showType: 'DDDNU',
      optionsRate: [
        {
          value: '1',
          label: 'Do Not Record'
        },
        {
          value: '2',
          label: '1/16Hz'
        },
        {
          value: '3',
          label: '1/8Hz'
        },
        {
          value: '4',
          label: '1/4Hz'
        },
        {
          value: '5',
          label: '1/2Hz'
        },
        {
          value: '6',
          label: '1Hz'
        },
        {
          value: '7',
          label: '2Hz'
        },
        {
          value: '8',
          label: '4Hz'
        },
        {
          value: '9',
          label: '8Hz'
        },
        {
          value: '10',
          label: '16Hz'
        },
        {
          value: '11',
          label: 'Default_File_Recorded'
        }
      ],
      optionsRate1: optionsArray,
      optionsDisplay: [
        {
          value: 0,
          label: '0',
          displayValue: ''
        }
      ]
    }
  },
  methods: {
    /**
     * @author:flylongwang
     * @description:不同的parameterEncoding方式前端显示不同
     */
    pageShowChange() {
      for (const each of this.optionsRate1) {
        if (this.parameterForm.parameterEncoding === each['value']) {
          console.log(each['type'])
          this.showType = each['type']
          return
        }
      }
    },
    /**
     * @author:flylongwang
     * @description:当最大最小值改变时
     */
    handleDisplayChange() {
      this.optionsDisplay = []
      this.parameterForm.translateBefore = ''
      if (
        this.parameterForm.displayMax >= this.parameterForm.displayMin &&
        this.parameterForm.displayValues === true
      ) {
        const tmpObj = {
          value: 0,
          label: '',
          displayValue: ''
        }
        for (
          let i = this.parameterForm.displayMin;
          i <= this.parameterForm.displayMax;
          i++
        ) {
          tmpObj.value = i
          tmpObj.label = '' + i
          this.optionsDisplay.push(JSON.parse(JSON.stringify(tmpObj)))
        }
      }
    },
    /**
     * @author:flylongwang
     * @description:根据下拉框显示对应的值
     */
    translateShow(value) {
      this.parameterForm.translateAfter = ''
      for (const each of this.optionsDisplay) {
        if (value === each.value) {
          this.parameterForm.translateAfter = each.displayValue
        }
      }
    },
    /**
     * @author:flylongwang
     * @description:修改下拉框对应的显示值
     */
    translateAfterChange() {
      for (const each of this.optionsDisplay) {
        if (this.parameterForm.translateBefore === each.value) {
          each.displayValue = this.parameterForm.translateAfter
        }
      }
      console.log(this.optionsDisplay)
    }
  }
}
</script>

<style></style>
