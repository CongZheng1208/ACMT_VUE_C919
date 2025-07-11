<template>
  <div style="height: 80vh; overflow: auto">
    <el-row>
      <el-tabs type="border-card"
               style="height: 80vh; margin-right: 20px;overflow: auto;">
        <el-tab-pane label="Property">
          <el-form ref="ruleForm"
                   :model="ruleForm"
                   label-width="300px"
                   size="mini"
                   :rules="rules">
            <el-form-item label="Name"
                          prop="name">
              <el-input v-model="ruleForm.name" />
            </el-form-item>
            <el-form-item label="Event Transmission Group"
                          prop="group_info">
              <el-select v-model="ruleForm.group_info"
                         placeholder="">
                <el-option label="Default_File_Event"
                           value="Default_File_Event" />
                <el-option label="ACARS_ACMF_Event_File"
                           value="ACARS_ACMF_Event_File" />
              </el-select>
            </el-form-item>
            <el-form-item label="Rule Evaluation Rate"
                          prop="rate">
              <div style="display: flex; align-items: center;">
                <el-select v-model="ruleForm.rate">
                  <el-option v-for="item in optionsRate"
                             :key="item.value"
                             :label="item.value"
                             :value="item.value" />
                </el-select>
                <span style="  margin-left: 5px; font-weight: bold;color: #999;">Hz</span>
              </div>
            </el-form-item>
            <el-form-item label="Delay After Startup"
                          prop="delay">
              <div type="flex"
                   class="row-bg"
                   justify="start">
                <el-input-number v-model="ruleForm.delay"
                                 controls-position="right"
                                 :min="-60"
                                 :max="60" />
                <span style="  margin-left: 5px; font-weight: bold;color: #999;">seconds</span>
              </div>
            </el-form-item>
            <el-form-item label="Trigger When"
                          prop="trigger">
              <el-select v-model="ruleForm.trigger"
                         placeholder="">
                <el-option label="change values"
                           value="WhenChange" />
                <el-option label="change from False to True"
                           value="WhenRising" />
                <el-option label="change from True to False"
                           value="WhenFalling" />
              </el-select>
            </el-form-item>
            <el-form-item label="Initial Condition State"
                          prop="init_state">
              <el-select v-model="ruleForm.init_state"
                         placeholder="">
                <el-option label="No Value"
                           value="NoValue" />
                <el-option label="false"
                           value="false" />
                <el-option label="true"
                           value="true" />
              </el-select>
            </el-form-item>
            <el-form-item label="Steady State Filter"
                          prop="state_filter">
              <div style="display: flex; align-items: center;">
                <el-input-number v-model="ruleForm.state_filter"
                                 controls-position="right"
                                 :min="-60"
                                 :max="60" />
                <span style="  margin-left: 5px; font-weight: bold;color: #999;">cycles</span>
              </div>
            </el-form-item>
            <el-form-item label="Event Trigger Limit"
                          prop="trigger_limit">
              <div style="display: flex; align-items: center;">
                <el-input-number v-model="ruleForm.trigger_limit"
                                 controls-position="right"
                                 :min="-60"
                                 :max="60" />
                <span style="  margin-left: 5px; font-weight: bold;color: #999;">times</span>
              </div>
            </el-form-item>
            <el-form-item label="Event Log Limit"
                          prop="log_limit">
              <div style="display: flex; align-items: center;">
                <el-input-number v-model="ruleForm.log_limit"
                                 controls-position="right"
                                 :min="-60"
                                 :max="60" />
                <span style="  margin-left: 5px; font-weight: bold;color: #999;">times</span>
              </div>
            </el-form-item>
            <el-form-item label="Associated Aircraft Part"
                          prop="aircraft_part">
              <el-select v-model="ruleForm.aircraft_part"
                         placeholder="">
                <el-option label="21-0000-HF_IASC"
                           value="21-0000-HF_IASC" />
                <el-option label="24-0000-HF_RPDU_UP_1"
                           value="24-0000-HF_RPDU_UP_1" />
                <el-option label="27-0000-HF_FSECU"
                           value="27-0000-HF_FSECU" />
              </el-select>
            </el-form-item>
            <el-form-item label="Suppress Event Eecording"
                          prop="event_record">
              <el-checkbox v-model="ruleForm.event_record" />
            </el-form-item>
          </el-form>
        </el-tab-pane></el-tabs>
    </el-row>
  </div>
</template>
<script>
export default {
  props: {
    content: {
      type: Object,
      required: true,
      default: {}
    }
  },
  data() {
    const ruleNameCheck = (rule, value, callback) => {
      if (!value) {
        // 如果没有值，直接返回错误
        return callback(new Error('Rule Name Required'));
      }
      callback();
    }

    return {
      ruleForm: {
        name: '',
        group_info: 'Default_File_Event',
        rate: '1',
        delay: 0,
        trigger: 'changes from False to True',
        init_state: '',
        state_filter: 0,
        trigger_limit: 0,
        log_limit: 0,
        aircraft_part: '',
        event_record: false
      },
      pageInit: 0,
      rules: {
        name: [{ validator: ruleNameCheck, trigger: 'blur' }]
      },
      optionsRate: [
        {
          value: 1,
          label: '1 Hz'
        },
        {
          value: 2,
          label: '2 Hz'
        },
        {
          value: 4,
          label: '4 Hz'
        },
        {
          value: 8,
          label: '8 Hz'
        },
        {
          value: 16,
          label: '16 Hz'
        },
        {
          value: 32,
          label: '32 Hz'
        },
        {
          value: 'One time only',
          label: 'One time only'
        }
      ],
      judgeContinue: 0
    }
  },
  watch: {
    content(newValue, oldValue) {
      this.ruleForm = newValue
      // 在 props 变化时可以执行额外的逻辑
    },
    deep: true // 深度监听对象的内部属性变化
  },
  mounted() {
    // this.rulePropertyInitial();
  },
  computed: {
    selectedRateLabel() {
      // 查找对应的 label
      const selectedOption = this.optionsRate.find(option => option.value == this.ruleForm.rate);
      return selectedOption ? selectedOption.label : '未选择';
    }
  },

  methods: {
    formattedRate(rate) {
      // 去掉结尾的 'Hz'
      return rate.replace(/Hz$/, '');  // 使用正则表达式来替换
    },
    // 保存Properly数据(同时满足验证功能)
    saveRuleProperty() {
      if (this.ruleForm.event_record) this.ruleForm.event_record = 1
      else this.ruleForm.event_record = 0
      return this.ruleForm
    },
    // // 对property页面初始化
    rulePropertyInitial() {
      this.ruleForm = this.content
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
