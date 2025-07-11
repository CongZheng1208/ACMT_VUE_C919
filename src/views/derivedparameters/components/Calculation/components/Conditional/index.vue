<template>
  <el-form :model="conditionalForm"
           :rules="rules"
           ref="conditionalForm"
           label-width="80px">
    <el-form-item prop="ifCondition"
                  label="IF">
      <el-input id="derivedIfText"
                v-model="conditionalForm.ifCondition"
                style="width: 500px;"
                type="textarea"
                resize="none"
                :rows="3"
                @blur="standardBlur"
                @click.native="ifInput" />
    </el-form-item>
    <el-form-item prop="thenCondition"
                  label="THEN">
      <el-row>
        <el-col :span="18">
          <el-input id="derivedThenText"
                    v-model="conditionalForm.thenCondition"
                    style="width: 500px;"
                    type="textarea"
                    resize="none"
                    :rows="3"
                    @blur="standardBlur"
                    @click.native="thenInput" />
        </el-col>
        <el-col :span="6">
          <el-row>
            <el-col :span="24">
              <el-button style="width: 50%"
                         type="info"
                         icon="el-icon-plus"
                         size="mini"
                         @click="addTimer('main')">Timer</el-button>
            </el-col>
            <el-col :span="24">
              <el-button style="width: 50%"
                         type="info"
                         icon="el-icon-minus"
                         size="mini"
                         @click="removeTimer('main')">Timer</el-button>
            </el-col>
          </el-row>
        </el-col>
      </el-row>
    </el-form-item>
    <el-form-item v-for="(timer, idx) in conditionalForm.timer"
                  :key="timer.key"
                  style="margin-top: 10px">
      <el-col :span="4">
        <el-select v-model="timer.type"
                   :key="idx"
                   style="width: 100px"
                   size="small"
                   placeholder="Type">
          <el-option v-for="item in optionsTimerLeft"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-col>
      <el-col :span="13">
        <el-select v-model="timer.condition"
                   :key="idx"
                   style="width: 180px;"
                   size="small"
                   placeholder="Function">
          <el-option v-for="item in optionsTimerRight"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-col>
    </el-form-item>
    <el-form-item prop="thenValidity"
                  label="Validity:">
      <el-select v-model="conditionalForm.thenValidity"
                 placeholder="Please select">
        <el-option v-for="item in options"
                   :key="item.value"
                   :label="item.label"
                   :value="item.value" />
      </el-select>
    </el-form-item>
    <el-form-item v-for="(item, index) in conditionalForm.elseIfInfo"
                  :key="index"
                  :style="{ marginBottom: '10px' }">
      <el-form-item prop="ifCondition"
                    label="ELSE IF">
        <el-input id="derivedIfText"
                  v-model="item.ifCondition"
                  style="width: 420px;"
                  type="textarea"
                  resize="none"
                  :rows="3"
                  @blur="standardBlur"
                  @click.native="handleItemClick(index, 'if')" />
      </el-form-item>
      <el-form-item prop="thenCondition"
                    label="THEN">
        <el-row>
          <el-col :span="18">
            <el-input id="derivedThenText"
                      v-model="item.thenCondition"
                      type="textarea"
                      style="width: 420px;"
                      resize="none"
                      :rows="3"
                      @blur="standardBlur"
                      @click.native="handleItemClick(index, 'then')" />
          </el-col>
          <el-col :span="6">
            <el-row>
              <el-col :span="24">
                <el-button style="width: 50%"
                           type="info"
                           icon="el-icon-plus"
                           size="mini"
                           @click="addTimer('elseIf', index)">Timer</el-button>
              </el-col>
              <el-col :span="24">
                <el-button style="width: 50%"
                           type="info"
                           icon="el-icon-minus"
                           size="mini"
                           @click="removeTimer('elseIf', index)">Timer</el-button>
              </el-col>
            </el-row>
          </el-col>
        </el-row>
        <el-form-item v-for="(timer, idx) in item.timer"
                      :key="idx"
                      style="margin-top: 10px">
          <el-col :span="4">
            <el-select v-model="timer.type"
                       style="width: 100px"
                       size="small"
                       placeholder="Type">
              <el-option v-for="opt in optionsTimerLeft"
                         :key="opt.value"
                         :label="opt.label"
                         :value="opt.value" />
            </el-select>
          </el-col>
          <el-col :span="13">
            <el-select v-model="timer.condition"
                       style="width: 180px;"
                       size="small"
                       placeholder="Function">
              <el-option v-for="opt in optionsTimerRight"
                         :key="opt.value"
                         :label="opt.label"
                         :value="opt.value" />
            </el-select>
          </el-col>
        </el-form-item>
      </el-form-item>
      <el-form-item prop="validity"
                    label="Validity:">
        <el-select v-model="item.validity"
                   placeholder="Please select">
          <el-option v-for="item in options"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-form-item>
    </el-form-item>
    <el-form-item>
      <el-row>
        <el-col :span="12">
          <el-button type="info"
                     size="mini"
                     icon="el-icon-circle-plus"
                     @click="addElsePage">ELSE IF</el-button>
        </el-col>
        <el-col :span="12">
          <el-button type="info"
                     size="mini"
                     icon="el-icon-remove"
                     @click="removeElsePage">ELSE IF</el-button>
        </el-col>
      </el-row>
    </el-form-item>
    <el-form-item prop="elseCondition"
                  label="ELSE">
      <el-row>
        <el-col :span="18">
          <el-input id="derivedThenText"
                    v-model="conditionalForm.elseCondition"
                    style="width: 500px;"
                    type="textarea"
                    resize="none"
                    :rows="3"
                    @blur="standardBlur"
                    @click.native="elseInput" />
        </el-col>
        <el-col :span="6">
          <el-row>
            <el-col :span="24">
              <el-button style="width: 50%"
                         type="info"
                         icon="el-icon-plus"
                         size="mini"
                         @click="addTimer('else')">Timer</el-button>
            </el-col>
            <el-col :span="24">
              <el-button style="width: 50%"
                         type="info"
                         icon="el-icon-minus"
                         size="mini"
                         @click="removeTimer('else')">Timer</el-button>
            </el-col>
          </el-row>
        </el-col>
      </el-row>
    </el-form-item>
    <el-form-item v-for="(timer, idx) in conditionalForm.timerElse"
                  :key="timer.key"
                  style="margin-top: 10px">
      <el-col :span="4">
        <el-select v-model="timer.type"
                   :key="idx"
                   style="width: 100px"
                   size="small"
                   placeholder="Type">
          <el-option v-for="item in optionsTimerLeft"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-col>
      <el-col :span="13">
        <el-select v-model="timer.condition"
                   :key="idx"
                   style="width: 180px;"
                   size="small"
                   placeholder="Function">
          <el-option v-for="item in optionsTimerRight"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-col>
    </el-form-item>
    <el-form-item prop="elseValidity"
                  label="Validity:">
      <el-select v-model="conditionalForm.elseValidity"
                 @change="onElseValidityChange"
                 placeholder="Please select">
        <el-option v-for="item in options"
                   :key="item.value"
                   :label="item.label"
                   :value="item.value" />
      </el-select>
    </el-form-item>
  </el-form>
</template>
<script>
import { checkCompute, checkBracket } from '@/utils/validator.js'
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { parseJsonUntilObject } from '@/utils/json-parser.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';

export default {
  data() {
    return {
      conditionalForm: {
        ifCondition: '',
        thenCondition: '',
        thenValidity: "",
        elseIfInfo: [],
        timer: [],
        timerElse: [],
        elseCondition: '',
        elseValidity: "",
        derivedParameterValue: NaN
      },
      rules: {
        required: [
          { required: true, message: 'This field is required', trigger: ['blur', 'change'] }
        ],
        ifCondition: [
          { required: true, message: 'If condition is required', trigger: ['blur', 'change'] },
          { validator: this.checkBracketRule, trigger: ['blur', 'change'] },
          { validator: this.checkComputeRule, trigger: ['blur', 'change'] }
        ],
        thenCondition: [
          { required: true, message: 'Then condition is required', trigger: ['blur', 'change'] },
          { validator: this.checkBracketRule, trigger: ['blur', 'change'] },
          { validator: this.checkComputeRule, trigger: ['blur', 'change'] }
        ],
        thenValidity: [
          { required: true, message: 'Then validity is required', trigger: ['blur', 'change'] }
        ],
        elseCondition: [
          { required: true, message: 'Else condition is required', trigger: ['blur', 'change'] },
          { validator: this.checkBracketRule, trigger: ['blur', 'change'] },
          { validator: this.checkComputeRule, trigger: ['blur', 'change'] }
        ],
        elseValidity: [
          { required: true, message: 'Else validity is required', trigger: ['blur', 'change'] }
        ]
        // derivedParameterValue: [
        //   { required: true, message: 'Derived parameter value is required', trigger: ['blur', 'change'] }
        // ]
      },
      options: [
        { value: 'Automatic', label: 'Automatic' },
        { value: 'Invalid', label: 'Invalid' },
        { value: 'Valid', label: 'Valid' }
      ],
      optionsTimerLeft: [
        { value: 'Timer1', label: 'Timer1' },
        { value: 'Timer2', label: 'Timer2' }
      ],
      optionsTimerRight: [
        { value: 'Start', label: 'start' },
        { value: 'Stop', label: 'stop' },
        { value: 'Reset', label: 'reset' }
      ]
    }
  },
  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取
    // console.log("rowDataString:", rowDataString)

    console.log(rowId)
    console.log(rowId == "-1")
    if (rowId == "-1") {
      this.conditionalForm = {
        ifCondition: '',
        thenCondition: '',
        thenValidity: "",
        elseIfInfo: [
        ],
        timer: [],
        timerElse: [],
        elseCondition: '',
        elseValidity: "",
        derivedParameterValue: NaN
      }
      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateConditionalForm', this.conditionalForm);

    } else {

      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result) {
        const rowData = result.data[0]
        if (rowData.calculation_conditional !== "{}") {
          this.conditionalForm = parseJsonUntilObject(rowData.calculation_conditional);
          console.log("finally the conditionalForm is:", this.conditionalForm)
          this.$store.dispatch('derivedParameters/clearParameters');
          this.$store.dispatch('derivedParameters/updateConditionalForm', this.conditionalForm);
        }
      }
    }
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    this.$bus.$on('conditional', (data) => {

      const index = this.$store.state.parameters.calculationBlur.selectionStart
      console.log("have get conditional data:", data)
      console.log("have get conditional index:", index)


      if (this.$store.state.parameters.calculationIndex == 'last') {
        this.conditionalForm['elseInputText'] = data
        this.conditionalForm['elseCondition'] = this.conditionalForm['elseCondition'].slice(0, index) + data + this.conditionalForm['elseCondition'].slice(index)
        return
      } else if (this.$store.state.parameters.calculationIndex == -2) {
        this.conditionalForm['inputText'] = data
        this.conditionalForm['ifCondition'] = this.conditionalForm['ifCondition'].slice(0, index) + data + this.conditionalForm['ifCondition'].slice(index)
      } else if (this.$store.state.parameters.calculationIndex == -1) {
        this.conditionalForm['thenInputText'] = data
        this.conditionalForm['thenCondition'] = this.conditionalForm['thenCondition'].slice(0, index) + data + this.conditionalForm['thenCondition'].slice(index)
      } else {
        let calculationIndex = this.$store.state.parameters.calculationIndex


        if (this.$store.state.parameters.calculationType == 'if') {
          this.conditionalForm['elseIfInfo'][calculationIndex].ifCondition = this.conditionalForm['elseIfInfo'][calculationIndex].ifCondition.slice(0, index) + data + this.conditionalForm['elseIfInfo'][calculationIndex].ifCondition.slice(index);

          console.log("part", this.conditionalForm['elseIfInfo'][calculationIndex].ifCondition)
        } else {
          this.conditionalForm['elseIfInfo'][calculationIndex].thenCondition =
            this.conditionalForm['elseIfInfo'][calculationIndex].thenCondition.slice(0, index)
            + data +
            this.conditionalForm['elseIfInfo'][calculationIndex].thenCondition.slice(index);
        }
      }
    })
  },
  watch: {
    conditionalForm: {
      handler(newValue) {
        // 当 conditionalForm 的任何变化发生时，触发 dispatch
        this.$store.dispatch('derivedParameters/clearParameters');
        this.$store.dispatch('derivedParameters/updateConditionalForm', newValue);
      },
      deep: true // 监听对象的深层次变化
    }
  },
  methods: {
    // 计算验证规则
    checkComputeRule(rule, value, callback) {
      const errorMessage = checkCompute(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    },

    // 括号验证规则
    checkBracketRule(rule, value, callback) {
      const errorMessage = checkBracket(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    },
    elseInput() {
      console.log('last')
      this.$store.commit('parameters/calculationIndex', 'last')
    },
    ifInput() {
      console.log(-2)
      this.$store.commit('parameters/calculationIndex', -2)
    },
    thenInput() {
      console.log(-1)
      this.$store.commit('parameters/calculationIndex', -1)
    },
    handleItemClick(index, type) {
      console.log({ index, conditionType: type })
      if (type == 'if') {
        this.$store.commit('parameters/calculationIndex', index);
        this.$store.commit('parameters/calculationType', 'if');
      } else if (type == 'then') {
        this.$store.commit('parameters/calculationIndex', index);
        this.$store.commit('parameters/calculationType', 'then');
      }
    },
    standardBlur(e) {
      this.$store.commit('parameters/calculationBlur', e.srcElement)
    },

    addTimer(type, index) {
      if (type === 'main') {
        this.conditionalForm.timer.push({
          type: '',
          condition: '',
          key: Date.now()
        })
      } else if (type === 'elseIf') {
        if (!this.conditionalForm.elseIfInfo[index].timer) {
          this.$set(this.conditionalForm.elseIfInfo[index], 'timer', [])
        }
        this.conditionalForm.elseIfInfo[index].timer.push({
          type: '',
          condition: '',
          key: Date.now()
        })
      } else {
        this.conditionalForm.timerElse.push({
          type: '',
          condition: '',
          key: Date.now()
        })
      }
      console.log("this.conditionalForm:", this.conditionalForm)
      this.$forceUpdate()
    },
    removeTimer(type, index) {
      if (type === 'main') {
        if (this.conditionalForm.timer.length > 0) {
          this.conditionalForm.timer.pop()
        }
      } else if (type === 'elseIf') {
        if (this.conditionalForm.elseIfInfo[index].timer &&
          this.conditionalForm.elseIfInfo[index].timer.length > 0) {
          this.conditionalForm.elseIfInfo[index].timer.pop()
        }
      } else {
        if (this.conditionalForm.timerElse.length > 0) {
          this.conditionalForm.timerElse.pop()
        }
      }
      this.$forceUpdate()
    },

    addElsePage() {
      this.conditionalForm.elseIfInfo.push({
        ifCondition: "",
        thenCondition: "",
        validity: ""
      });
    },
    removeElsePage() {
      if (this.conditionalForm.elseIfInfo.length > 0) {
        this.conditionalForm.elseIfInfo.pop()
      }
    },

    onElseValidityChange(value) {
      this.conditionalForm.elseValidity = value;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateconditionalForm', this.conditionalForm);
    },

  }
};
</script>
<style scoped>
.action-col {
  display: flex;
  align-items: center;
}
</style>
