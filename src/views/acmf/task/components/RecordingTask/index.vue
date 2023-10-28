<template>
  <el-row>
    <el-form
      :model="recordingTaskForm"
      ref="recordingTaskForm"
      size="mini"
      label-width="200px">
      <el-row>
        <el-form-item style="width: 400px;margin-left:100px;" label="Execution Limit" prop="inputLimitNum">
          <el-input-number
            v-model="recordingTaskForm.inputLimitNum"
            controls-position="right"
            :min="0"
            :max="4294967295">
            <template slot="append">times</template>
          </el-input-number>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item style="width: 400px;margin-left:100px;" label="Task Record Rate" prop="selectRate">
          <el-select @change="selectRateChange" v-model="recordingTaskForm.selectRate">
            <el-option
              v-for="item in optionsRate"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
      </el-row>
      <div v-show="recordingTaskForm.selectRate!=='1'">
        <el-row>
          <el-form-item style="width: 400px;margin-left:100px;" label="Raletive Start" prop="inputStart">
            <el-input-number
              v-model="recordingTaskForm.inputStart"
              controls-position="right"
              :min="-60"
              :max="60">
            </el-input-number>
          </el-form-item>
        </el-row>
        <el-row>
        <el-form-item style="width: 400px;margin-left:100px;" label="Raletive Stop" prop="inputStop">
            <el-input-number
              v-model="recordingTaskForm.inputStop"
              controls-position="right"
              :min="-60"
              :max="60">
            </el-input-number>
          </el-form-item>
        </el-row>
      </div>
    </el-form>
  </el-row>
</template>
<script>

  export default{
    data() {
      return{
        recordingTaskForm:{
          inputLimitNum:0,
          selectRate:'1',
          inputStart:0,
          inputStop:0,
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
                }]
      }
    },
    methods:{
      selectRateChange(){
        console.log(this.selectRate)
      },
      //把数据传递给父组件
      recordingTaskSend(){
        this.$refs["recordingTaskForm"].validate((valid) => {
          if (valid) {
            let tmp={
              limitTimes:this.recordingTaskForm["inputLimitNum"],
              recordRate:this.recordingTaskForm["selectRate"],
              relativeStart:this.recordingTaskForm["inputStart"],
              relativeStop:this.recordingTaskForm["inputStop"],
            };
            this.$bus.$emit("recordingTask",tmp);
          } else {
            console.log('error submit!!');
            return false;
          }
        });
      }

    },
    mounted() {

    }
  }
</script>

<style scoped>
  span {
    display: inline-block;
    width: 200px;
    text-align: right;
    margin-right: 10px;
  }
  .el-row{
    margin-bottom: 10px;
  }
  .el-input,.el-select{
    width: 300px;
  }
</style>
