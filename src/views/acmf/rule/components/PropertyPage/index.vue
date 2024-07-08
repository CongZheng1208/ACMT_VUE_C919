<template>
  <div style="height: 80vh; overflow: auto">
    <el-row style="margin-top: 30px">
      <el-col :span="12" :push="4">
        <el-form
          ref="ruleForm"
          :model="ruleForm"
          label-width="300px"
          class="demo-ruleForm"
          size="mini"
          :rules="rules"
        >
          <el-form-item label="Name" prop="name">
            <el-input v-model="ruleForm.name" />
          </el-form-item>
          <el-form-item label="Event Transmission Group" prop="group">
            <el-select v-model="ruleForm.group" placeholder="">
              <el-option label="default" value="default" />
            </el-select>
          </el-form-item>
          <el-form-item label="Rule Evaluation Rate" prop="rate">
            <el-select v-model="ruleForm.rate">
              <el-option
                v-for="item in optionsRate"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="Delay After Startup" prop="delay">
            <el-row type="flex" class="row-bg" justify="start">
              <el-col>
                <el-input-number
                  v-model="ruleForm.delay"
                  controls-position="right"
                  :min="-60"
                  :max="60"
                />
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item label="Trigger When" prop="trigger">
            <el-select v-model="ruleForm.trigger" placeholder="">
              <el-option label="changevalues" value="changevalues" />
              <el-option
                label="change from False to True"
                value="change from False to True"
              />
              <el-option
                label="change from True to False"
                value="change from True to False"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="Initial Condition State" prop="initialState">
            <el-select v-model="ruleForm.initialState" placeholder="">
              <el-option label="No Value" value="No Value" />
              <el-option label="false" value="false" />
              <el-option label="true" value="true" />
            </el-select>
          </el-form-item>
          <el-form-item label="Steady State Filter" prop="cycles">
            <el-input-number
              v-model="ruleForm.cycles"
              controls-position="right"
              :min="-60"
              :max="60"
            />
          </el-form-item>
          <el-form-item label="Event Trigger Limit" prop="triggerLimit">
            <el-input-number
              v-model="ruleForm.triggerLimit"
              controls-position="right"
              :min="-60"
              :max="60"
            />
          </el-form-item>
          <el-form-item label="Event Log Limit" prop="logLimit">
            <el-input-number
              v-model="ruleForm.logLimit"
              controls-position="right"
              :min="-60"
              :max="60"
            />
          </el-form-item>
          <el-form-item label="Associated Aircraft Part" prop="part">
            <el-select v-model="ruleForm.part" placeholder="">
              <el-option label="21-0000-HF_IASC" value="21-0000-HF_IASC" />
              <el-option
                label="24-0000-HF_RPDU_UP_1"
                value="24-0000-HF_RPDU_UP_1"
              />
              <el-option label="27-0000-HF_FSECU" value="27-0000-HF_FSECU" />
            </el-select>
          </el-form-item>
          <el-form-item label="Suppress Event Eecording" prop="recordCheck">
            <el-checkbox v-model="ruleForm.recordCheck" />
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </div>
</template>

<script>
// import { valid } from "semver";
export default {
  data() {
    const ruleNameCheck = (rule, value, callback) => {
      const tmp = this.$store.state.rules.totalRule
      if (this.$store.state.rules.ruleInfoEach.index === -1) {
        for (let i = 0; i < tmp.length; i++) {
          if (value === tmp[i].name) {
            return callback(new Error('Task Name Used'))
          }
        }
      }
      if (!value) {
        return callback(new Error('Rule Name Required'))
      } else {
        callback()
      }
    }
    return {
      ruleForm: {
        name: '',
        group: 'default',
        rate: 'Snapshot',
        delay: 0,
        cycles: 0,
        triggerLimit: 0,
        logLimit: 0,
        trigger: 'changevalues',
        part: '',
        recordCheck: false,
        initialState: 'False'
      },
      pageInit: 0,
      rules: {
        name: [{ validator: ruleNameCheck, trigger: 'blur' }]
      },
      optionsRate: [
        {
          value: 'Snapshot',
          label: 'Snapshot'
        },
        {
          value: 'e16_0',
          label: '1/16'
        },
        {
          value: 'e8_0',
          label: '1/8'
        },
        {
          value: 'e4_0',
          label: '1/4'
        },
        {
          value: 'e2_0',
          label: '1/2'
        },
        {
          value: '1',
          label: '1'
        },
        {
          value: '2',
          label: '2'
        },
        {
          value: '4',
          label: '4'
        },
        {
          value: '8',
          label: '8'
        },
        {
          value: '16',
          label: '16'
        }
      ],
      judgeContinue: 0
    }
  },
  methods: {
    // 保存Properly数据(同时满足验证功能)
    saveRuleProperty() {
      console.log('saveRuleProperty', this.ruleForm)
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          this.$store.commit('rules/saveRuleProperty', this.ruleForm)
          this.judgeContinue = 1
        } else {
          this.judgeContinue = 0
          return false
        }
      })
    },
    // 对property页面初始化
    rulePropertyInitial() {
      this.ruleForm['name'] = this.$store.state.rules.ruleInfoEach.info['name']
      this.ruleForm['group'] =
        this.$store.state.rules.ruleInfoEach.info['group']
      this.ruleForm['rate'] = this.$store.state.rules.ruleInfoEach.info['rate']
      this.ruleForm['delay'] = parseFloat(
        this.$store.state.rules.ruleInfoEach.info['delay'].toString()
      ).toFixed(1)

      this.ruleForm['cycles'] =
        this.$store.state.rules.ruleInfoEach.info['cycles']
      this.ruleForm['triggerLimit'] =
        this.$store.state.rules.ruleInfoEach.info['triggerLimit']
      this.ruleForm['logLimit'] =
        this.$store.state.rules.ruleInfoEach.info['logLimit']
      this.ruleForm['trigger'] =
        this.$store.state.rules.ruleInfoEach.info['trigger']
      this.ruleForm['part'] = this.$store.state.rules.ruleInfoEach.info['part']
      this.ruleForm['recordCheck'] =
        this.$store.state.rules.ruleInfoEach.info['recordCheck']
      this.ruleForm['initialState'] =
        this.$store.state.rules.ruleInfoEach.info['initialState']
    }
  }
}
</script>

<style scoped>
.el-input,
.el-select {
  width: 300px;
}
</style>
