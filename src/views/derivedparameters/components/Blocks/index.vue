<template>
  <div style="margin-right: 20px;">
    <el-row
            v-if="$store.state.parameters.calculationPage == 'Standard' || $store.state.parameters.calculationPage == 'Conditional'">
      <el-tabs type="border-card"
               style="height: 80vh;">
        <el-tab-pane label="Calculation">
          <el-row>
            <div style="margin-bottom: 20px;">
              <p>
                <b>Building Blocks</b>
              </p>
            </div>
          </el-row>
          <el-row style="margin-bottom: 2vh;">
            <el-select v-model="valueCeil"
                       style="width: 10vh; margin-right: 1vh;"
                       @change="handleSelectChange"
                       placeholder="Ceil">
              <el-option v-for="item in optionsCeil"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
            <el-select v-model="valueRound"
                       style="width: 10vh; margin-right: 1vh;"
                       @change="handleSelectChange"
                       placeholder="Round">
              <el-option v-for="item in optionsRound"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
            <el-select v-model="valueFloor"
                       style="width: 10vh; margin-right: 1vh;"
                       @change="handleSelectChange"
                       placeholder="Floor">
              <el-option v-for="item in optionsFloor"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
            <el-switch v-model="isActive"
                       active-text="Rad"
                       inactive-text="Deg">
            </el-switch>
          </el-row>
          <el-row style="margin-bottom: 1vh;">
            <el-button v-for="operator in operators.slice(0, 3)"
                       :key="operator.name"
                       plain
                       type="primary"
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value + selectedValue + '()')">{{ operator.name }}</el-button>
            <el-button v-for="operator in operators.slice(3, 5)"
                       :key="operator.name"
                       plain
                       type="primary"
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value + '()')">{{ operator.name }}</el-button>
            <el-button v-for="operator in operators.slice(5, 6)"
                       :key="operator.name"
                       plain
                       type="primary"
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value)">{{ operator.name }}</el-button>
          </el-row>
          <el-row style="margin-bottom: 1vh;">
            <el-button v-for="operator in operators.slice(6, 7)"
                       :key="operator.name"
                       plain
                       type="primary"
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value + '()')">{{ operator.name }}</el-button>
            <el-button v-for="operator in operators.slice(7, 10)"
                       :key="operator.name"
                       plain
                       type="primary"
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value + selectedValue + '()')">{{ operator.name }}</el-button>
            <el-button v-for="operator in operators.slice(10, 12)"
                       :key="operator.name"
                       plain
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value)">{{ operator.name }}</el-button>
          </el-row>
          <el-row style="margin-bottom: 1vh;">
            <el-button v-for="operator in operators.slice(12, 18)"
                       :key="operator.name"
                       plain
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value)">{{ operator.name }}</el-button>
          </el-row>
          <el-row style="margin-bottom: 1vh;">
            <el-button v-for="operator in operators.slice(18, 24)"
                       :key="operator.name"
                       plain
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value)">{{ operator.name }}</el-button>
          </el-row>
          <el-row style="margin-bottom: 1vh;">
            <el-button v-for="operator in operators.slice(24, 30)"
                       :key="operator.name"
                       plain
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value)">{{ operator.name }}</el-button>
          </el-row>
          <el-row style="margin-bottom: 1vh;">
            <el-button v-for="operator in operators.slice(30, 36)"
                       :key="operator.name"
                       plain
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value)">{{ operator.name }}</el-button>
          </el-row>
          <el-row style="margin-bottom: 1vh;">
            <el-button v-for="operator in operators.slice(36, 42)"
                       :key="operator.name"
                       plain
                       size="medium"
                       style="width: 75px;"
                       @click="addContent(operator.value)">{{ operator.name }}</el-button>
          </el-row>
          <el-row style="margin-top: 10px">
            <el-col :span="12">
              <p>
                <b>Input Parameter Name</b>
              </p>
              <el-select v-model="parameterSelect"
                         size="small"
                         filterable
                         remote
                         :remote-method="parameterSearch"
                         reserve-keyword
                         placeholder="parameter name"
                         :loading="false">
                <el-option v-for="item in parameterOptions"
                           :key="item.Guid"
                           :value="item.Name"
                           :label="item.Name" />
              </el-select>
            </el-col>
            <el-col :span="12">
              <p>
                <b>Parameter Decoding</b>
              </p>
              <el-select v-model="functionSelect"
                         size="small"
                         filterable
                         remote
                         reserve-keyword
                         placeholder="event name"
                         :loading="false">
                <el-option v-for="item in functionOptions"
                           :key="item.id"
                           :value="item.value"
                           :label="item.label" />
              </el-select>
            </el-col>
          </el-row>
          <el-row style="margin-top: 10px">
            <el-button type="primary"
                       size="mini"
                       @click="addFromSelect">Input</el-button>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </el-row>
  </div>
</template>
<script>

import { getParameter } from '@/api/parameterDistinctInfo.js'

export default {
  data() {
    return {
      operators: [
        {
          name: 'asin',
          type: '',
          value: 'asin_'
        },
        {
          name: 'acos',
          type: '',
          value: 'acos_'
        },
        {
          name: 'atan',
          type: '',
          value: 'atan_'
        },
        {
          name: 'ln',
          type: '',
          value: 'ln'
        },
        {
          name: 'sqrt',
          type: '',
          value: 'sqrt'
        },
        {
          name: 'concat',
          type: '',
          value: ' || '
        },
        {
          name: 'NOT',
          type: '',
          value: 'NOT'
        },
        {
          name: 'sin',
          type: '',
          value: 'sin_'
        },
        {
          name: 'cos',
          type: '',
          value: 'cos_'
        },
        {
          name: 'tan',
          type: '',
          value: 'tan_'
        },
        {
          name: '<',
          type: '',
          value: ' < '
        },
        {
          name: '^',
          type: '',
          value: ' ^ '
        },
        {
          name: 'AND',
          type: '',
          value: ' AND '
        },
        {
          name: '(',
          type: '',
          value: '()'
        },
        {
          name: ')',
          type: '',
          value: ')'
        },
        {
          name: 'mod',
          type: '',
          value: '%'
        },
        {
          name: '>',
          type: '',
          value: ' > '
        },
        {
          name: '+',
          type: '',
          value: ' + '
        },
        {
          name: 'OR',
          type: '',
          value: ' OR '
        },
        {
          name: '7',
          type: '',
          value: '7'
        },
        {
          name: '8',
          type: '',
          value: '8'
        },
        {
          name: '9',
          type: '',
          value: '9'
        },
        {
          name: '≤',
          type: '',
          value: ' <= '
        },
        {
          name: '×',
          type: '',
          value: ' * '
        },
        {
          name: 'XOR',
          type: '',
          value: ' XOR '
        },
        {
          name: '4',
          type: '',
          value: '4'
        },
        {
          name: '5',
          type: '',
          value: '5'
        },
        {
          name: '6',
          type: '',
          value: '6'
        },
        {
          name: '≥',
          type: '',
          value: ' >= '
        },
        {
          name: '-',
          type: '',
          value: ' - '
        },
        {
          name: 'True',
          type: '',
          value: 'True'
        },
        {
          name: '1',
          type: '',
          value: '1'
        },
        {
          name: '2',
          type: '',
          value: '2'
        },
        {
          name: '3',
          type: '',
          value: '3'
        },
        {
          name: '≠',
          type: '',
          value: ' != '
        },
        {
          name: '+',
          type: '',
          value: ' + '
        },
        {
          name: 'False',
          type: '',
          value: 'False'
        },
        {
          name: '0',
          type: '',
          value: '0'
        },
        {
          name: '.',
          type: '',
          value: '.'
        },
        {
          name: "'",
          type: '',
          value: "'"
        },
        {
          name: '=',
          type: '',
          value: ' != '
        },
        {
          name: '+',
          type: '',
          value: ' + '
        }
      ],
      isActive: true,
      parameterSelect: '',

      optionsCeil: [{
        value: 'ceil_0()',
        label: '1'
      }, {
        value: 'ceil_1()',
        label: '0.1'
      }, {
        value: 'ceil_2()',
        label: '0.01'
      }, {
        value: 'ceil_3()',
        label: '0.001'
      }],
      valueCeil: '',

      optionsRound: [{
        value: 'round_0()',
        label: '1'
      }, {
        value: 'round_1()',
        label: '0.1'
      }, {
        value: 'round_2()',
        label: '0.01'
      }, {
        value: 'round_3()',
        label: '0.001'
      }],
      valueRound: '',

      optionsFloor: [{
        value: 'floor_0()',
        label: '1'
      }, {
        value: 'floor_1()',
        label: '0.1'
      }, {
        value: 'floor_2()',
        label: '0.01'
      }, {
        value: 'floor_3()',
        label: '0.001'
      }],
      valueFloor: '',
      functionSelect: '',

      options: [],
      parameterOptions: [],
      functionOptions: [
        {
          label: 'Scaled Value',
          value: 'param_value_scaled'
        },
        {
          label: 'Is_Valid ?',
          value: 'param_is_valid'
        },
        {
          label: 'Is_Updated ?',
          value: 'param_is_updated'
        },
        {
          label: 'Is_Acquired',
          value: 'param_is_acquired'
        },
        {
          label: 'Is_Derived',
          value: 'param_is_derived'
        },
        {
          label: 'Unscaled Value',
          value: 'param_value_unscaled'
        },
        {
          label: 'Unmasked Validity',
          value: 'param_validity_unmasked'
        },
        {
          label: 'Raw Value & Validity',
          value: 'param_raw'
        }
      ],

      list: [],
      loading: false,
      parameterTotalSelect: [],
      selectedGuid: null,
      selectedName: null,
    }
  },
  // 实现总参数列表变化时触发下拉框列表变化
  computed: {
    selectedValue() {
      return this.isActive ? 'rad' : 'deg';
    },
    trigger: function () {
      return this.$store.state.parameters.totalParameter
    }
  },
  watch: {
    trigger: function (newVal, oldVal) {
      this.list = this.$store.state.parameters.totalParameter.map(item => {
        return { value: `${item['Name']}`, label: `${item['Name']}` }
      })
      this.$store.commit('parameters/parameterOnlyName', this.list)
    }
  },
  created() {
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    this.list = this.$store.state.parameters.totalParameter.map(item => {
      return { value: `${item['Name']}`, label: `${item['Name']}` }
    })
    this.$store.commit('parameters/parameterOnlyName', this.list)
  },
  methods: {
    handleSelectChange(value) {
      const index = this.$store.state.parameters.calculationPage
      if (index === 'Standard') {
        this.$bus.$emit('standard', value)
      } else if (index === 'Conditional') {
        this.$bus.$emit('conditional', value)
      }
    },

    parameterSearch(query) {
      if (query !== '') {
        this.loading = true
        getParameter({ parameter_name: query, project_id: this.$store.getters.project_id }).then((res) => {
          this.loading = false
          console.log("this.res", res)
          this.parameterOptions = res.data.map((each) => ({
            Name: each.parameter_name,
            Guid: each.global_guid
          }))
        })
      } else {
        this.parameterOptions = []
      }
      console.log("this.parameterOptions", this.parameterOptions)
    },
    addFromSelect() {
      if (this.parameterSelect && this.functionSelect) {
        const str = this.functionSelect + '(' + this.parameterSelect + ')';
        const index = this.$store.state.parameters.calculationPage;

        console.log("Constructed string:", str);
        console.log("Current index in calculation page:", index);

        if (index === 'Standard') {
          this.$bus.$emit('standard', str);
        } else if (index === 'Conditional') {
          console.log(str);
          this.$bus.$emit('conditional', str);
        } else {
          console.log("Not in 'Standard' or 'Conditional' mode.");
        }
      } else {
        console.warn("Missing parameterSelect or functionSelect values.");
      }
    },

    addContent(data) {
      data = ' ' + data + ' '
      const index = this.$store.state.parameters.calculationPage
      if (index === 'Standard') {
        this.$bus.$emit('standard', data)
      } else if (index === 'Conditional') {
        this.$bus.$emit('conditional', data)
      } else {
        console.log("not start")
      }
    }
  }
}
</script>
<style></style>
