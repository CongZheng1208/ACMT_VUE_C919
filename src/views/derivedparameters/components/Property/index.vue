<template>
  <el-row style="margin-top: 40px;">
    <el-col :push="5" :span="12">
      <div style="height: 70vh; overflow: auto;">
        <el-form
          :model="parameterForm"
          ref="ruleForm"
          size="mini"
          label-width="200px">
          <el-form-item label="Name" prop="name">
            <el-input v-model="parameterForm.name" style="width: 300px;"></el-input>
          </el-form-item>
          <el-form-item label="Calculation Rate" prop="calculationRate">
            <el-select v-model="parameterForm.calculationRate">
              <el-option
                v-for="item in optionsRate.slice(1,9)"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="calculationFrameOffset" prop="calculationFrameOffset">
            <el-input-number
              v-model="parameterForm.calculationFrameOffset"
              controls-position="right"
              :min="-60"
              :max="60">
            </el-input-number>
          </el-form-item>
          <el-form-item label="recordRate" prop="recordRate">
            <el-select v-model="parameterForm.recordRate">
              <el-option
                v-for="item in optionsRate.slice(0,9)"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="recordingDataGroup" prop="recordingDataGroup">
            <el-select v-model="parameterForm.recordingDataGroup">
              <el-option
                v-for="item in optionsRate.slice(10)"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="parameterEncoding" prop="parameterEncoding">
            <el-select v-model="parameterForm.parameterEncoding">
              <el-option
                v-for="item in optionsRate1"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="displayMin" prop="displayMin">
            <el-input v-model="parameterForm.displayMin" style="width: 300px;"></el-input>
          </el-form-item>
          <el-form-item label="displayMax" prop="displayMax">
            <el-input v-model="parameterForm.displayMax" style="width: 300px;"></el-input>
          </el-form-item>
          <el-form-item label="displayValues" prop="displayValues">
            <el-checkbox v-model="parameterForm.displayValues">Translate parameter values for display</el-checkbox>
          </el-form-item>
          <el-form-item label="numberOfBits" prop="numberOfBits">
            <el-input-number
              v-model="parameterForm.numberOfBits"
              controls-position="right"
              :min="-60"
              :max="60">
            </el-input-number>
          </el-form-item>
          <el-form-item label="Units" prop="Units">
            <el-input v-model="parameterForm.Units" style="width: 300px;"></el-input>
          </el-form-item>
          <el-form-item label="steadyStateFilter" prop="steadyStateFilter">
            <el-checkbox v-model="parameterForm.steadyStateFilter"></el-checkbox>
          </el-form-item>
          <el-form-item label="valueScaling" prop="valueScaling">
            <el-checkbox v-model="parameterForm.valueScaling"></el-checkbox>
          </el-form-item>
        </el-form>
      </div>
    </el-col>
  </el-row>
</template>

<script>
  export default{
    data() {
      return{
        parameterForm:{
          name:"",
          calculationRate:"",
          calculationFrameOffset:"",
          recordRate:"",
          recordingDataGroup:"",
          parameterEncoding:"",
          displayMin:"",
          displayMax:"",
          displayValues:"",
          numberOfBits:"",
          Units:"",
          steadyStateFilter:"",
          valueScaling:""
        },
        optionsRate: [{
          value: '1',
          label: 'Do Not Record'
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
        },{
          value: '11',
          label: 'Default_File_Recorded'
        }],

        optionsRate1: [{
          value: '1',
          label: '1 Bit Fault Report'
        }, {
          value: '2',
          label: '2 Bit Fault Report'
        }, {
          value: '3',
          label: 'ARINC 429 Octal Label'
        },{
          value: '4',
          label: 'ARINC 429 Parity'
        },{
          value: '5',
          label: 'ARINC 429 SSM Binary'
        },{
          value: '6',
          label: 'ARINC 429 SSM Binary Coded Decimal'
        },{
          value: '7',
          label: 'ARINC 429 SSM Coded Discrete'
        },{
          value: '8',
          label: 'ARINC 429 SSM Custom Coded Discrete'
        },{
          value: '9',
          label: 'ARINC 664 Message Functional Status'
        },{
          value: '10',
          label: 'Binary'
        },{
          value: '11',
          label: 'Binary Coded Decimal'
        },{
          value: '12',
          label: 'Binary Floating Point'
        },{
          value: '13',
          label: 'Block Data'
        },{
          value: '14',
          label: 'Boolean'
        },{
          value: '15',
          label: 'Character(ISO-5 Standard)'
        },{
          value: '16',
          label: 'Character String Data'
        },{
          value: '17',
          label: 'Checksum'
        },{
          value: '18',
          label: 'Coded Enumeration'
        },{
          value: '19',
          label: 'Cyclic Redundancy Check'
        },{
          value: '20',
          label: 'Discrete'
        },{
          value: '21',
          label: 'Double'
        },{
          value: '22',
          label: 'Flight Deck Effects'
        },{
          value: '23',
          label: 'Float'
        },{
          value: '24',
          label: 'Hexadecimal'
        },{
          value: '25',
          label: 'Initiated Test Able To Test'
        },{
          value: '26',
          label: 'Initiated Test Complete'
        },{
          value: '27',
          label: 'Initiated Test Inhibit'
        },{
          value: '28',
          label: 'Integer(16 bits)'
        },{
          value: '29',
          label: 'Integer(32 bits)'
        },{
          value: '30',
          label: 'PUC'
        },{
          value: '31',
          label: 'Pad Data'
        },{
          value: '32',
          label: 'Reserved Data'
        },{
          value: '33',
          label: 'Spare Data'
        },{
          value: '34',
          label: 'String'
        },{
          value: '35',
          label: 'Unknown'
        },{
          value: '36',
          label: 'Unsigned BNR'
        },{
          value: '37',
          label: 'Unsigned Integer(16 bits)'
        },{
          value: '38',
          label: 'Unsigned Integer(32 bits)'
        },{
          value: '39',
          label: 'Validity Parameter'
        },
        ],



      }
    }
  }
</script>

<style>
</style>
