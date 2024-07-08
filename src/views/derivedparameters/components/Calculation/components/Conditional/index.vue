<template>
  <div style="">
    <el-form ref="conditionalForm" :rules="rules" :model="conditionalForm" label-width="60px">
      <el-form-item prop="inputText" label="IF">
        <el-input id="derivedIfText" v-model="conditionalForm.inputText" style="width: 500px;" type="textarea" resize="none" :rows="3" @blur="standardBlur" @click.native="ifInput" />
      </el-form-item>
      <el-form-item prop="thenInputText" label="THEN">
        <el-input id="derivedThenText" v-model="conditionalForm.thenInputText" style="width: 500px;" type="textarea" resize="none" :rows="3" @click.native="thenInput" @blur="standardBlur" />
      </el-form-item>
      <el-form-item prop="validity" label="Validity:">
        <el-select v-model="conditionalForm.validity" placeholder="请选择">
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <ElsePage
        v-for="(item,index) in elseInfo"
        :key="index"
        ref="index_else"
      />
      <el-form-item>
        <el-row>
          <el-col :span="12">
            <el-button type="info" size="mini" icon="el-icon-circle-plus" @click="addElsePage">ELSE IF</el-button>
          </el-col>
          <el-col :span="12">
            <el-button type="info" size="mini" icon="el-icon-remove" @click="removeElsePage">ELSE IF</el-button>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item prop="elseInputText" label="ELSE">
        <el-input v-model="conditionalForm.elseInputText" style="width: 500px;" type="textarea" resize="none" :rows="3" @click.native="elseInput" @blur="standardBlur" />
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { checkCompute, checkBracket } from '@/utils/validator.js'
import ElsePage from '../Conditional/elseIndex.vue'
export default {
  components: {
    ElsePage
  },
  data() {
    const checkComputeRule = (rule, value, callback) => {
      if (checkCompute(value)) {
        callback()
      } else {
        callback(new Error('illegal_compute'))
      }
    }

    const checkBracketRule = (rule, value, callback) => {
      if (checkBracket(value)) {
        callback()
      } else {
        callback(new Error('illegal_bracket'))
      }
    }
    return {
      conditionalForm: {
        inputText: '',
        parameterSelect: [],
        derivedParameterValue: NaN,
        elseInputText: '',
        thenInputText: ''
      },
      options: [
        {
          value: 'Automatic',
          label: 'Automatic'
        },
        {
          value: 'Invalid',
          label: 'Invalid'
        },
        {
          value: 'Valid',
          label: 'Valid'
        }],
      rules: {
        inputText: [
          { required: true, validator: checkBracketRule, trigger: 'change' },
          { required: true, validator: checkComputeRule, trigger: 'change' }
        ],
        thenInputText: [
          { required: true, validator: checkBracketRule, trigger: 'change' },
          { required: true, validator: checkComputeRule, trigger: 'change' }
        ],
        elseInputText: [
          { required: true, validator: checkBracketRule, trigger: 'change' },
          { required: true, validator: checkComputeRule, trigger: 'change' }
        ]
      },
      judgeChange: false,
      parameterCheck: [],
      elseInfo: [],
      elseIndex: -1
    }
  },
  mounted() {
    this.$bus.$on('conditional', (data) => {
      const index = this.$store.state.parameters.calculationBlur.selectionStart
      if (this.$store.state.parameters.calculationIndex === 'last') {
        this.conditionalForm['elseInputText'] = this.conditionalForm['elseInputText'].slice(0, index) + data + this.conditionalForm['elseInputText'].slice(index)
        return
      }
      if (this.$store.state.parameters.calculationIndex === -2) {
        this.conditionalForm['inputText'] = this.conditionalForm['inputText'].slice(0, index) + data + this.conditionalForm['inputText'].slice(index)
      } else {
        if (this.$store.state.parameters.calculationIndex === -1) {
          this.conditionalForm['thenInputText'] = this.conditionalForm['thenInputText'].slice(0, index) + data + this.conditionalForm['thenInputText'].slice(index)
        } else {
          const remainder = this.$store.state.parameters.calculationIndex % 2
          const value = (this.$store.state.parameters.calculationIndex - remainder) / 2
          if (remainder === 0) {
            this.$refs['index_else'][value]['conditionalElseForm']['inputText'] = this.$refs['index_else'][value]['conditionalElseForm']['inputText'].slice(0, index) + data + this.$refs['index_else'][value]['conditionalElseForm']['inputText'].slice(index)
            this.$refs['index_else'][value]['conditionalElseForm']['inputText'].focus()
          }
          if (remainder === 1) {
            this.$refs['index_else'][value]['conditionalElseForm']['thenInputText'] = this.$refs['index_else'][value]['conditionalElseForm']['thenInputText'].slice(0, index) + data + this.$refs['index_else'][value]['conditionalElseForm']['thenInputText'].slice(index)
          }
        }
      }
    })
  },
  methods: {
    elseInput() {
      this.$store.commit('parameters/calculationIndex', 'last')
    },
    ifInput() {
      this.$store.commit('parameters/calculationIndex', -2)
    },
    thenInput() {
      this.$store.commit('parameters/calculationIndex', -1)
    },
    standardBlur(e) {
      this.$store.commit('parameters/calculationBlur', e.srcElement)
    },
    addElsePage() {
      this.elseInfo.push({})
      this.elseIndex++
      console.log(this.$refs.index_else)
      this.$nextTick(() => {
        this.$refs.index_else[this.elseIndex].ifInputIndex = 2 * this.elseIndex
        this.$refs.index_else[this.elseIndex].thenInputIndex = 2 * this.elseIndex + 1
      })
    },
    removeElsePage() {
      this.elseInfo.pop()
      if (this.elseIndex > -1) {
        this.elseIndex--
      }
    }
  }
}
</script>

<style>
</style>
