<template>
  <el-form :model="reversionForm"
           label-width="120px">
    <el-form-item prop="inputText"
                  label="IF">
      <el-autocomplete v-model="reversionForm.inputText"
                       style="width: 450px;"
                       :fetch-suggestions="fetchParameterSuggestions"
                       placeholder="Please select the parameter"
                       @select="handleSelect"
                       :clearable="true" />
      <span> = </span>
    </el-form-item>
    <el-form-item v-for="(item, index) in reversionForm.paramInfo"
                  :key="index"
                  :style="{ marginBottom: '10px' }">
      <el-row>
        <span>THEN: Assign its value to New Derived Parameter</span>
      </el-row>
      <el-row>
        <el-row>
          <span>ELSE IF</span>
          <el-autocomplete v-model="item.inputText"
                           style="width: 250px;"
                           :fetch-suggestions="fetchParameterSuggestions"
                           placeholder="Please select the parameter"
                           @select="(selectedItem) => handleElseSelect(selectedItem, index)"
                           :clearable="true" />
        </el-row>
      </el-row>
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
    <el-form-item prop="reversionType"
                  label="ELSE">
      <el-select v-model="reversionForm.reversionType"
                 style="width: 250px;"
                 filterable
                 remote
                 size="mini"
                 reserve-keyword
                 @change="onReversionTypeChange"
                 placeholder="search">
        <el-option v-for="item in options"
                   :key="item.value"
                   :label="item.label"
                   :value="item.value" />
      </el-select>
      <span> is valid</span>
    </el-form-item>
  </el-form>
</template>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { parseJsonUntilObject } from '@/utils/json-parser.js'

export default {
  data() {
    return {
      reversionForm: {
        reversionType: "",
        inputText: '',
        inputGuid: '',
        paramInfo: [
          {
            inputText: "",
            inputGuid: ""
          }
        ],
        derivedParameterValue: NaN
      },
      options: [
        {
          label: 'Set parameter to zero and invalid',
          value: 'set_to_zero_and_invalid'
        },
        {
          label: 'Set parameter to last parameter(inherits validity)',
          value: 'set_to_nth'
        },
        {
          label: 'Set parameter to its previous value(retain)',
          value: 'set_to_previous'
        }],
    }
  },

  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取
    // console.log("rowDataString:", rowDataString)
    if (rowId == "-1") {
      this.reversionForm = {
        ifCondition: '',
        thenCondition: '',
        thenValidity: "",
        elseIfInfo: [
        ],
        elseCondition: '',
        elseValidity: "",
        derivedParameterValue: NaN
      }
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result) {
        const rowData = result.data[0]
        if (rowData.calculation_reversion !== "{}") {
          this.reversionForm = parseJsonUntilObject(rowData.calculation_reversion);

          console.log("finally the reversionForm is:", this.reversionForm)
          this.$store.dispatch('derivedParameters/clearParameters');
          this.$store.dispatch('derivedParameters/updateReversionForm', this.reversionForm);
        }
      }
    }
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  methods: {
    addElsePage() {
      this.reversionForm.paramInfo.push({
        inputText: "",
        inputGuid: ""
      });
    },
    removeElsePage() {
      if (this.reversionForm.paramInfo.length > 1) {
        this.reversionForm.paramInfo.pop()
      }
    },
    async fetchParameterSuggestions(query, callback) {
      if (!query) {
        return callback([]);
      }
      try {
        const res = await getParameter({ parameter_name: query, project_id: this.$store.getters.project_id });
        const suggestions = res.data.map(item => ({
          value: item.parameter_name,
          name: item.parameter_name,
          guid: item.guid,
        }));

        callback(suggestions);
      } catch (error) {
        console.error('Error fetching parameters:', error);
        callback([]);
      }
    },

    onReversionTypeChange(value) {
      this.reversionForm.reversionType = value;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateReversionForm', this.reversionForm);

    },

    handleSelect(item) {
      this.reversionForm.inputText = item.name; // Set the display value
      this.reversionForm.inputGuid = item.guid; // Store the guid

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateReversionForm', this.reversionForm);
    },

    handleElseSelect(item, index) {
      // 确保您使用的是传入的索引，而不是最后一项
      this.reversionForm.paramInfo[index].inputText = item.name;
      this.reversionForm.paramInfo[index].inputGuid = item.guid;

      // 清空参数和更新选择表单
      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateReversionForm', this.reversionForm);
    }
  }
};
</script>
<style scoped>
.action-col {
  display: flex;
  align-items: center;
}
</style>
