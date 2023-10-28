<template>
  <el-row>
    <el-row>
      <div style="margin-bottom: 20px;">
        <span>参数选择：</span>
        <el-select
          v-model="parameterSelect"
          filterable
          style=""
          remote
          size="mini"
          reserve-keyword
          placeholder="search"
          :remote-method="remoteMethod"
          :loading="loading">
          <el-option
            v-for="item in options.slice(0,50)"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
        <el-button
          type="primary"
          size="mini"
          @click="addStandardParameter">
          添加
        </el-button>
      </div>
    </el-row>
    <el-row>
      <el-button
        v-for="operator in operators.slice(0,6)"
        :key="operator.name"
        plain
        size="small"
        style="width: 50px;"
        >
        {{operator.name}}
      </el-button>
    </el-row>
    <el-row>
      <el-button
        v-for="operator in operators.slice(6,12)"
        :key="operator.name"
        plain
        size="small"
        style="width: 50px;"
        >
        {{operator.name}}
      </el-button>
    </el-row>
    <el-row>
      <el-button
        v-for="operator in operators.slice(12,18)"
        :key="operator.name"
        plain
        size="small"
        style="width: 50px;"
        >
        {{operator.name}}
      </el-button>
    </el-row>
    <el-row>
      <el-button
        v-for="operator in operators.slice(18,24)"
        :key="operator.name"
        plain
        size="small"
        style="width: 50px;"
        >
        {{operator.name}}
      </el-button>
    </el-row>
    <el-row>
      <el-button
        v-for="operator in operators.slice(24,30)"
        :key="operator.name"
        plain
        size="small"
        style="width: 50px;"
        >
        {{operator.name}}
      </el-button>
    </el-row>
    <el-row>
      <el-button
        v-for="operator in operators.slice(30,36)"
        :key="operator.name"
        plain
        size="small"
        style="width: 50px;"
        >
        {{operator.name}}
      </el-button>
    </el-row>
    <el-row>
      <el-button
        v-for="operator in operators.slice(36,42)"
        :key="operator.name"
        plain
        size="small"
        style="width: 50px;"
        >
        {{operator.name}}
      </el-button>
    </el-row>

  </el-row>
</template>

<script>
  export default{
    // 实现总参数列表变化时触发下拉框列表变化
    computed:{
      trigger:function(){
        return this.$store.state.parameters.totalParameter
      }
    },
    watch:{
      trigger:function(newVal,oldVal){
          console.log("hah")
          this.list = this.$store.state.parameters.totalParameter.map(item =>{
            return{value:`${item["Name"]}`, label:`${item["Name"]}`}
          })
          this.$store.commit("parameters/parameterOnlyName",this.list)
      }
    },
    data() {
      return{
        operators: [
          {
            name: 'rad',
            type: '',
            icon: ''
          },
          {
            name: 'asin',
            type: '',
            icon: ''
          },
          {
            name: 'acos',
            type: '',
            icon: ''
          },
          {
            name: 'atan',
            type: '',
            icon: ''
          },
          {
            name: 'ln',
            type: '',
            icon: ''
          },
          {
            name: 'sqrt',
            type: '',
            icon: ''
          },
          {
            name: 'NOT',
            type: '',
            icon: ''
          },
          {
            name: 'sin',
            type: '',
            icon: ''
          },
          {
            name: 'cos',
            type: '',
            icon: ''
          },
          {
            name: 'tan',
            type: '',
            icon: ''
          },
          {
            name: '<',
            type: '',
            icon: ''
          },
          {
            name: '^',
            type: '',
            icon: ''
          },
          {
            name: 'AND',
            type: '',
            icon: ''
          },
          {
            name: '(',
            type: '',
            icon: ''
          },
          {
            name: ')',
            type: '',
            icon: ''
          },
          {
            name: 'mod',
            type: '',
            icon: ''
          },
          {
            name: '>',
            type: '',
            icon: ''
          },
          {
            name: '+',
            type: '',
            icon: ''
          },
          {
            name: 'OR',
            type: '',
            icon: ''
          },
          {
            name: '7',
            type: '',
            icon: ''
          },
          {
            name: '8',
            type: '',
            icon: ''
          },
          {
            name: '9',
            type: '',
            icon: ''
          },
          {
            name: '≤',
            type: '',
            icon: ''
          },
          {
            name: '×',
            type: '',
            icon: ''
          },
          {
            name: 'XOR',
            type: '',
            icon: ''
          },
          {
            name: '4',
            type: '',
            icon: ''
          },
          {
            name: '5',
            type: '',
            icon: ''
          },
          {
            name: '6',
            type: '',
            icon: ''
          },
          {
            name: '≥',
            type: '',
            icon: ''
          },
          {
            name: '-',
            type: '',
            icon: ''
          },
          {
            name: 'True',
            type: '',
            icon: ''
          },
          {
            name: '1',
            type: '',
            icon: ''
          },
          {
            name: '2',
            type: '',
            icon: ''
          },
          {
            name: '3',
            type: '',
            icon: ''
          },
          {
            name: '≠',
            type: '',
            icon: ''
          },
          {
            name: '+',
            type: '',
            icon: ''
          },
          {
            name: 'False',
            type: '',
            icon: ''
          },
          {
            name: '0',
            type: '',
            icon: ''
          },
          {
            name: '.',
            type: '',
            icon: ''
          },
          {
            name: "'",
            type: '',
            icon: ''
          },
          {
            name: '=',
            type: '',
            icon: ''
          },
          {
            name: '+',
            type: '',
            icon: ''
          },
        ],
        parameterSelect:"",
        options:[],
        list:[],
        loading: false,
        parameterTotalSelect:[]
      }
    },
    methods:{
      remoteMethod(query) {
        if (query !== '') {
          this.loading = true;
          setTimeout(() => {
            this.loading = false;
            this.options = this.list.filter(item => {
              return item.label.toLowerCase()
                .indexOf(query.toLowerCase()) > -1;
            });
          }, 200);
        } else {
          this.options = [];
        }
      },
      addStandardParameter(){
        let index = this.$store.state.parameters.calculationPage
        if(index == "Standard")
          this.$bus.$emit("standard", this.parameterSelect)
        if(index == "Conditional")
          this.$bus.$emit("conditional", this.parameterSelect)
      }
    },
    mounted() {
      this.list = this.$store.state.parameters.totalParameter.map(item =>{
        return{value:`${item["Name"]}`, label:`${item["Name"]}`}
      })
      this.$store.commit("parameters/parameterOnlyName",this.list)
    }
  }
</script>

<style>
</style>
