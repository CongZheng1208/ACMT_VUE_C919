<template>
  <div style="height: 65vh; overflow: auto;">
    <el-row>
      <el-col :span="12" :push="4">
        <el-form
          :model="ruleForm"
          ref="ruleForm"
          label-width="300px"
          class="demo-ruleForm"
          size="mini"
          :rules="rules">
          <el-form-item label="Name" prop="name">
            <el-input v-model="ruleForm.name"></el-input>
          </el-form-item>
          <el-form-item label="Event Transmission Group" prop="group">
            <el-select v-model="ruleForm.group" placeholder="">
              <el-option label="default" value="default"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="Rule Evaluation Rate" prop="rate">
            <el-select  v-model="ruleForm.rate">
              <el-option
                v-for="item in optionsRate"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="Delay After Startup" prop="delay">
            <el-row  type="flex" class="row-bg" justify="start">
              <el-col>
                <el-input-number
                  v-model="ruleForm.delay"
                  controls-position="right"
                  :min="-60"
                  :max="60"
                  >
                </el-input-number>
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item label="Trigger When" prop="trigger">
            <el-select v-model="ruleForm.trigger" placeholder="">
              <el-option label="changevalues" value="changevalues"></el-option>
              <el-option label="change from False to True" value="change from False to True"></el-option>
              <el-option label="change from True to False" value="change from True to False"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="Initial Condition State" prop="initialState">
            <el-select v-model="ruleForm.initialState" placeholder="">
              <el-option label="No Value" value="No Value"></el-option>
              <el-option label="False" value="False"></el-option>
              <el-option label="True" value="True"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="Steady State Filter" prop="cycles">
            <el-input-number
              v-model="ruleForm.cycles"
              controls-position="right"
              :min="-60"
              :max="60">
            </el-input-number>
          </el-form-item>
          <el-form-item label="Event Trigger Limit" prop="triggerLimit">
            <el-input-number
              v-model="ruleForm.triggerLimit"
              controls-position="right"
              :min="-60"
              :max="60">
            </el-input-number>
          </el-form-item>
          <el-form-item label="Event Log Limit" prop="logLimit">
            <el-input-number
              v-model="ruleForm.logLimit"
              controls-position="right"
              :min="-60"
              :max="60">
            </el-input-number>
          </el-form-item>
          <el-form-item label="Associated Aircraft Part" prop="part">
            <el-select v-model="ruleForm.part" placeholder="">
              <el-option label="21-0000-HF_IASC" value="21-0000-HF_IASC"></el-option>
              <el-option label="24-0000-HF_RPDU_UP_1" value="24-0000-HF_RPDU_UP_1"></el-option>
              <el-option label="27-0000-HF_FSECU" value="27-0000-HF_FSECU"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="Suppress Event Eecording" prop="recordCheck">
            <el-checkbox v-model="ruleForm.recordCheck"></el-checkbox>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { valid } from 'semver';
  export default {
    data(){
      let ruleNameCheck=(rule,value,callback)=>{
        let tmp=this.$store.state.totalRule;
        if(this.$store.state.ruleInfoEach.index==-1){
          for(let i=0;i<tmp.length;i++){
            if(value==tmp[i].name)
              return callback(new Error("Task Name Used"));
          }
        }
        if(!value){
          return callback(new Error('Rule Name Required'))
        }else{
          callback()
        }
      };
      return{
         ruleForm: {
          name: '',
          group: 'default',
          rate: 'Snapshot',
          delay: 0,
          cycles:0,
          triggerLimit:0,
          logLimit:0,
          trigger:'changevalues',
          part:'',
          recordCheck:false
        },
        pageInit:0,
        rules:{
          name:[{validator: ruleNameCheck,trigger:'blur'}],
        },
        optionsRate: [{
                  value: '1',
                  label: 'Snapshot'
                }, {
                  value: '2',
                  label: '1/16Hz'
                }, {
                  value: '3',
                  label: '1/8Hz'
                },{
                  value: '4',
                  label: '1/4Hz'
                },{
                  value: '5',
                  label: '1/2Hz'
                },{
                  value: '6',
                  label: '1Hz'
                },{
                  value: '7',
                  label: '2Hz'
                },{
                  value: '8',
                  label: '4Hz'
                },{
                  value: '9',
                  label: '8Hz'
                },{
                  value: '10',
                  label: '16Hz'
                }],
        judgeContinue:0
      }
    },
    methods:{
      // 保存Properly数据(同时满足验证功能)
      saveRuleProperty(){
        this.$refs["ruleForm"].validate((valid)=>{
          if(valid){
            this.$store.commit("saveRuleProperty",this.ruleForm)
            this.judgeContinue=1
          }else{
            this.judgeContinue=0
            return false
          }
        })
      },
      // 对property页面初始化
      rulePropertyInitial(){
        this.ruleForm["name"]=this.$store.state.ruleInfoEach.info["name"]
        this.ruleForm["group"]=this.$store.state.ruleInfoEach.info["group"]
        this.ruleForm["rate"]=this.$store.state.ruleInfoEach.info["rate"]
        this.ruleForm["delay"]=this.$store.state.ruleInfoEach.info["delay"]
        this.ruleForm["cycles"]=this.$store.state.ruleInfoEach.info["cycles"]
        this.ruleForm["triggerLimit"]=this.$store.state.ruleInfoEach.info["triggerLimit"]
        this.ruleForm["logLimit"]=this.$store.state.ruleInfoEach.info["logLimit"]
        this.ruleForm["trigger"]=this.$store.state.ruleInfoEach.info["trigger"]
        this.ruleForm["part"]=this.$store.state.ruleInfoEach.info["part"]
        this.ruleForm["recordCheck"]=this.$store.state.ruleInfoEach.info["recordCheck"]
      }
    },
    mounted() {
    },
  }

</script>

<style scoped>
  .el-input,.el-select{
    width: 300px;
  }

</style>
