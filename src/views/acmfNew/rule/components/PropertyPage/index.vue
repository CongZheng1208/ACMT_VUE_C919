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
          <el-form-item label="Event Transmission Group" prop="group_info">
            <el-select v-model="ruleForm.group_info" placeholder="">
              <el-option
                label="Default_File_Event"
                value="Default_File_Event"
              />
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
          <el-form-item label="Initial Condition State" prop="init_state">
            <el-select v-model="ruleForm.init_state" placeholder="">
              <el-option label="No Value" value="No Value" />
              <el-option label="false" value="false" />
              <el-option label="true" value="true" />
            </el-select>
          </el-form-item>
          <el-form-item label="Steady State Filter" prop="state_filter">
            <el-input-number
              v-model="ruleForm.state_filter"
              controls-position="right"
              :min="-60"
              :max="60"
            />
          </el-form-item>
          <el-form-item label="Event Trigger Limit" prop="trigger_limit">
            <el-input-number
              v-model="ruleForm.trigger_limit"
              controls-position="right"
              :min="-60"
              :max="60"
            />
          </el-form-item>
          <el-form-item label="Event Log Limit" prop="log_limit">
            <el-input-number
              v-model="ruleForm.log_limit"
              controls-position="right"
              :min="-60"
              :max="60"
            />
          </el-form-item>
          <el-form-item label="Associated Aircraft Part" prop="aircraft_part">
            <el-select v-model="ruleForm.aircraft_part" placeholder="">
              <el-option label="21-0000-HF_IASC" value="21-0000-HF_IASC" />
              <el-option
                label="24-0000-HF_RPDU_UP_1"
                value="24-0000-HF_RPDU_UP_1"
              />
              <el-option label="27-0000-HF_FSECU" value="27-0000-HF_FSECU" />
            </el-select>
          </el-form-item>
          <el-form-item label="Suppress Event Eecording" prop="event_record">
            <el-checkbox v-model="ruleForm.event_record" />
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
      const tmp = this.$store.state.rules.totalRule;
      if (this.$store.state.rules.ruleInfoEach.index === -1) {
        for (let i = 0; i < tmp.length; i++) {
          if (value === tmp[i].name) {
            return callback(new Error("Task Name Used"));
          }
        }
      }
      if (!value) {
        return callback(new Error("Rule Name Required"));
      } else {
        callback();
      }
    };
    return {
      ruleForm: {
        name: "",
        group_info: "Default_File_Event",
        rate: "1 Hz",
        delay: 0,
        trigger: "changes from False to True",
        init_state: "",
        state_filter: 0,
        trigger_limit: 0,
        log_limit: 0,
        aircraft_part: "",
        event_record: false,
      },
      pageInit: 0,
      rules: {
        name: [{ validator: ruleNameCheck, trigger: "blur" }],
      },
      optionsRate: [
        {
          value: "1",
          label: "1 Hz",
        },
        {
          value: "2",
          label: "2 Hz",
        },
        {
          value: "4",
          label: "4 Hz",
        },
        {
          value: "8",
          label: "8 Hz",
        },
        {
          value: "16",
          label: "16 Hz",
        },
        {
          value: "32",
          label: "32 Hz",
        },
        {
          value: "One time only",
          label: "One time only",
        },
      ],
      judgeContinue: 0,
    };
  },
  props: {
    content: {
      type: Object,
      required: true,
      default: {},
    },
  },
  watch: {
    content(newValue, oldValue) {
      this.ruleForm = newValue;
      // 在 props 变化时可以执行额外的逻辑
    },
    deep: true, // 深度监听对象的内部属性变化
  },

  methods: {
    // 保存Properly数据(同时满足验证功能)
    saveRuleProperty() {
      if (this.ruleForm.event_record) this.ruleForm.event_record = 1;
      else this.ruleForm.event_record = 0;
      return this.ruleForm;
    },
    // // 对property页面初始化
    rulePropertyInitial() {
      this.ruleForm = this.content;
    },
  },
  mounted() {
    // this.rulePropertyInitial();
  },
};
</script>

<style scoped>
.el-input,
.el-select {
  width: 300px;
}
</style>
