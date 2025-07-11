<template>
  <div>
    <div style="margin-top: 10px">
      <el-row style="margin-top: 1px"
              :gutter="20">
        <el-card style="margin-left: 10px; height: 82vh; overflow-y: auto;"
                 class="box-card">
          <div slot="header"
               class="clearfix">
            <span>Configuration</span>
          </div>
          <div>
            <el-row :gutter="50">
              <el-col :span="10">
                <el-form :model="formData"
                         ref="formRef"
                         label-width="280px"
                         :rules="rules">
                  <el-divider>Configuration & Hardware Info</el-divider>
                  <el-form-item label="APP ID">
                    <el-input-number v-model.number="formData.APP_ID"
                                     placeholder="Please enter APP ID"></el-input-number>
                  </el-form-item>
                  <el-form-item label="Message ID">
                    <el-input-number v-model.number="formData.Message_ID"
                                     placeholder="Please enter Message ID"></el-input-number>
                  </el-form-item>
                  <el-form-item label="Equipment ID">
                    <el-input-number v-model.number="formData.Equipment_ID"
                                     placeholder="Please enter Equipment ID"></el-input-number>
                  </el-form-item>
                  <el-form-item label="Hardware Part Number"
                                prop="hwPartNumber">
                    <el-input v-model="formData.hwPartNumber"
                              @input="updateLength('hwPartNumber')"
                              placeholder="Please enter hwPartNumber">
                      <template slot="append">
                        <span>{{ formData.hwPartNumber_Length }}/15</span> <!-- 假设最大长度为15 -->
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="Hardware Part Description"
                                prop="hwPartDescription">
                    <el-input v-model="formData.hwPartDescription"
                              @input="updateLength('hwPartDescription')"
                              placeholder="Please enter hwPartDescription">
                      <template slot="append">
                        <span>{{ formData.hwPartDescription_Length }}/40</span> <!-- 假设最大长度为40 -->
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="Hardware Modification Status"
                                prop="hwModificationStatus">
                    <el-input v-model="formData.hwModificationStatus"
                              @input="updateLength('hwModificationStatus')"
                              placeholder="Please enter hwModificationStatus">
                      <template slot="append">
                        <span>{{ formData.hwModificationStatus_Length }}/30</span> <!-- 假设最大长度为30 -->
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="Hardware Serial Number"
                                prop="hwSerialNumber">
                    <el-input v-model="formData.hwSerialNumber"
                              @input="updateLength('hwSerialNumber')"
                              placeholder="Please enter hwSerialNumber">
                      <template slot="append">
                        <span>{{ formData.hwSerialNumber_Length }}/30</span> <!-- 假设最大长度为30 -->
                      </template>
                    </el-input>
                  </el-form-item>
                </el-form>
              </el-col>
              <el-col :span="12">
                <el-form :model="formData"
                         ref="formRef"
                         :rules="rules"
                         label-width="280px">
                  <el-divider>Ultra ACARS OPS Software</el-divider>
                  <el-form-item label="Software Location ID"
                                prop="swLocationID_1">
                    <el-input v-model="formData.swLocationID_1"
                              @input="updateLength('swLocationID_1')"
                              placeholder="Please enter swLocationID">
                      <template slot="append">
                        <span>{{ formData.swLocationID_1_Length }}/20</span> <!-- 假设最大长度为20 -->
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="Software Location Description"
                                prop="swLocationDescription_1">
                    <el-input v-model="formData.swLocationDescription_1"
                              @input="updateLength('swLocationDescription_1')"
                              placeholder="Please enter swLocationDescription">
                      <template slot="append">
                        <span>{{ formData.swLocationDescription_1_Length }}/40</span> <!-- 假设最大长度为40 -->
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="Software Part Number">
                    <el-row :gutter="20"> <!-- 增加 gutter 以增大间隔 -->
                      <el-col :span="2"
                              class="text-center">
                        <span>CMC</span>
                      </el-col>
                      <el-col :span="4">
                        <el-input v-model="formData.swPartNumber_1_Code"
                                  disabled></el-input>
                      </el-col>
                      <el-col :span="2"
                              class="text-center">
                        <span>-</span>
                      </el-col>
                      <el-col :span="4"
                              class="text-center">
                        <span>0E45</span>
                      </el-col>
                      <el-col :span="2"
                              class="text-center">
                        <span>-</span>
                      </el-col>
                      <el-col :span="1">
                        <span>01</span>
                      </el-col>
                      <el-col :span="6">
                        <el-form-item prop="swPartNumber_1_input">
                          <el-input v-model="formData.swPartNumber_1_input"
                                    @input="updateSoftwarePartNumber1('swPartNumber_1_input')">
                          </el-input>
                        </el-form-item>
                      </el-col>
                    </el-row>
                    <el-row>
                      <el-col :span="24">
                        <!-- <span style="color: #999; font-size: 12px;">Please enter 2 numbers or uppercase characters, not
                          including I, Q, O, Z</span> -->
                        <span style="color: #999; font-size: 12px;">Please enter 2 numbers.</span>
                      </el-col>
                    </el-row>
                  </el-form-item>
                  <el-form-item label="Software Part Desription"
                                prop="swPartDesription_1">
                    <el-input v-model="formData.swPartDesription_1"
                              @input="updateLength('swPartDesription_1')"
                              placeholder="Please enter swPartDesription">
                      <template slot="append">
                        <span>{{ formData.swPartDesription_1_Length }}/30</span> <!-- 假设最大长度为30 -->
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-divider>Ultra ACARS Configuration Files</el-divider>
                  <el-form-item label="Software Location ID"
                                prop="swLocationID_2">
                    <el-input v-model="formData.swLocationID_2"
                              @input="updateLength('swLocationID_2')"
                              placeholder="Please enter swLocationID">
                      <template slot="append">
                        <span>{{ formData.swLocationID_2_Length }}/20</span> <!-- 假设最大长度为20 -->
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="Software Location Description"
                                prop="swLocationDescription_2">
                    <el-input v-model="formData.swLocationDescription_2"
                              @input="updateLength('swLocationDescription_2')"
                              placeholder="Please enter swLocationDescription">
                      <template slot="append">
                        <span>{{ formData.swLocationDescription_2_Length }}/40</span> <!-- 假设最大长度为40 -->
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="Software Part Number">
                    <el-row :gutter="20"> <!-- 增加 gutter 以增大间隔 -->
                      <el-col :span="2"
                              class="text-center">
                        <span>CMC</span>
                      </el-col>
                      <el-col :span="4">
                        <el-input v-model="formData.swPartNumber_2_Code"
                                  disabled></el-input>
                      </el-col>
                      <el-col :span="2"
                              class="text-center">
                        <span>-</span>
                      </el-col>
                      <el-col :span="4"
                              class="text-center">
                        <span>0E45</span>
                      </el-col>
                      <el-col :span="2"
                              class="text-center">
                        <span>-</span>
                      </el-col>
                      <el-col :span="1">
                        <span>02</span>
                      </el-col>
                      <el-col :span="6">
                        <el-form-item prop="swPartNumber_2_input">
                          <el-input v-model="formData.swPartNumber_2_input"
                                    @input="updateSoftwarePartNumber2('swPartNumber_2_input')">
                          </el-input>
                        </el-form-item>
                      </el-col>
                    </el-row>
                    <el-row :gutter="20">
                      <el-col :span="24">
                        <!-- <span style="color: #999; font-size: 12px;">Please enter 2 numbers or uppercase characters, not
                          including I, Q, O, Z</span> -->
                        <span style="color: #999; font-size: 12px;">Please enter 2 numbers.</span>
                      </el-col>
                    </el-row>
                  </el-form-item>
                  <el-form-item label="Software Part Desription"
                                prop="swPartDesription_2">
                    <el-input v-model="formData.swPartDesription_2"
                              @input="updateLength('swPartDesription_2')"
                              placeholder="Please enter swPartDesription">
                      <template slot="append">
                        <span>{{ formData.swPartDesription_2_Length }}/30</span> <!-- 假设最大长度为30 -->
                      </template>
                    </el-input>
                  </el-form-item>
                </el-form>
              </el-col>
            </el-row>
          </div>
        </el-card>
      </el-row>
      <el-row class="pageTail">
        <el-button size="mini"
                   type="primary"
                   plain
                   @click="savePosition">Save</el-button>
        <!-- <el-button size="mini"
                   type="primary"
                   plain
                   @click="returnToTasks">Cancel</el-button> -->
      </el-row>
    </div>
  </div>
</template>
<script>
import { Message } from 'element-ui';
import { getConfig, addConfig, updateConfig, deleteConfig } from '@/api/config.js'
export default {
  name: 'ComponentName',
  data() {
    return {
      formData: {
        project_id: this.$store.getters.project_id,
        APP_ID: null,
        Message_ID: null,
        Equipment_ID: null,
        hwPartNumber_Length: 0,
        hwPartNumber: '',
        hwPartDescription_Length: 0,
        hwPartDescription: '',
        hwModificationStatus_Length: 0,
        hwModificationStatus: '',
        hwSerialNumber_Length: 0,
        hwSerialNumber: '',

        Software_Number: 1,
        swLocationID_1_Length: 0,
        swLocationID_1: '',
        swLocationDescription_1_Length: 0,
        swLocationDescription_1: '',
        swPartNumber_1_Length: 0,
        swPartNumber_1_Code: '??',
        swPartNumber_1_input: '',
        swPartNumber_1: '',
        swPartDesription_1_Length: 0,
        swPartDesription_1: '',

        swLocationID_2_Length: 0,
        swLocationID_2: '',
        swLocationDescription_2_Length: 0,
        swLocationDescription_2: '',
        swPartNumber_2_Length: 0,
        swPartNumber_2_Code: '??',
        swPartNumber_2_input: '',
        swPartNumber_2: '',
        swPartDesription_2_Length: 0,
        swPartDesription_2: '',
        Status: null
      },
      formRef: null,
      rules: {
        hwPartNumber: [
          { required: true, message: 'Please enter the hardware part number', trigger: 'blur' },
          { min: 1, max: 15, message: 'The length should be between 1 and 15', trigger: 'blur' }
        ],
        hwPartDescription: [
          { message: 'Please enter the hardware part description', trigger: 'blur' },
          { min: 1, max: 40, message: 'The length should be between 1 and 40', trigger: 'blur' }
        ],
        hwModificationStatus: [
          { message: 'Please enter the hardware modification status', trigger: 'blur' },
          { min: 1, max: 30, message: 'The length should be between 1 and 30', trigger: 'blur' }
        ],
        hwSerialNumber: [
          { message: 'Please enter the hardware serial number', trigger: 'blur' },
          { min: 1, max: 30, message: 'The length should be between 1 and 30', trigger: 'blur' }
        ],
        swLocationID_1: [
          { required: true, message: 'Please enter the software location ID', trigger: 'blur' },
          { min: 1, max: 20, message: 'The length should be between 1 and 20', trigger: 'blur' }
        ],
        swLocationDescription_1: [
          { message: 'Please enter the software location description', trigger: 'blur' },
          { min: 1, max: 40, message: 'The length should be between 1 and 40', trigger: 'blur' }
        ],
        swPartDesription_1: [
          { message: 'Please enter the software part description', trigger: 'blur' },
          { min: 1, max: 30, message: 'The length should be between 1 and 30', trigger: 'blur' }
        ],
        swLocationID_2: [
          { required: true, message: 'Please enter the software location ID', trigger: 'blur' },
          { min: 1, max: 20, message: 'The length should be between 1 and 20', trigger: 'blur' }
        ],
        swLocationDescription_2: [
          { message: 'Please enter the software location description', trigger: 'blur' },
          { min: 1, max: 40, message: 'The length should be between 1 and 40', trigger: 'blur' }
        ],
        swPartDesription_2: [
          { message: 'Please enter the software part description', trigger: 'blur' },
          { min: 1, max: 30, message: 'The length should be between 1 and 30', trigger: 'blur' }
        ],
        swPartNumber_1_input: [
          {
            validator: (rule, value, callback) => {
              const regex = /^[A-HJ-NP-RSTUVWXY0-9]{2}$/;
              if (regex.test(value)) {
                callback();
              } else {
                callback(new Error('Unsupported format'));
              }
            },
            required: true,
            trigger: 'change'
          }
        ],
        swPartNumber_2_input: [
          {
            validator: (rule, value, callback) => {
              const regex = /^[A-HJ-NP-RSTUVWXY0-9]{2}$/;
              if (regex.test(value)) {
                callback();
              } else {
                callback(new Error('Unsupported format'));
              }
            },
            required: true,
            trigger: 'change'
          }
        ]
      }
    };
  },
  created() {
    // 初始化长度
    this.updateAllLengths();
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    getConfig({
      project_id: this.$store.getters.project_id,
    }).then((res) => {
      if (res.data.length == 1) {
        this.formData = res.data[0]

        this.formData['hwPartNumber_Length'] = res.data[0]['hwPartNumber'].length
        this.formData['hwPartDescription_Length'] = res.data[0]['hwPartDescription'].length
        this.formData['hwModificationStatus_Length'] = res.data[0]['hwModificationStatus'].length
        this.formData['hwSerialNumber_Length'] = res.data[0]['hwSerialNumber'].length

        // this.formData['swPartNumber_1_input'] = res.data[0]['swPartNumber_1'].slice(-2)
        // // this.formData['swPartNumber_1_input'] = "91"
        // this.formData['swPartNumber_1_Code'] = this.calculateChecksum("CMC0E4501" + this.formData['swPartNumber_1_input']);

        // this.formData['swPartNumber_2_input'] = res.data[0]['swPartNumber_2'].slice(-2)
        // this.formData['swPartNumber_2_Code'] = this.calculateChecksum("CMC0E4502" + this.formData['swPartNumber_2_input']);
      }

    })
  },
  methods: {

    savePosition() {
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          getConfig({
            project_id: this.$store.getters.project_id,
          }).then((res) => {
            if (res.data.length === 1) {
              updateConfig(this.formData).then(() => {
                Message.success('Save successfully');
              }).catch(() => {
                Message.error('Save failed');
              });
            } else {
              addConfig(this.formData).then((res) => {
                console.log("res.data is add", res.data);
                Message.success('Save successfully');
              }).catch(() => {
                Message.error('Save failed');
              });
            }
          }).catch(() => {
            Message.error('Failed to get configuration information');
          });
        } else {
          Message.error('Form validation failed');
        }
      });
    },
    updateLength(key) {
      const lengthKey = `${key}_Length`;
      if (this.formData.hasOwnProperty(lengthKey)) {
        this.formData[lengthKey] = this.formData[key].length;
      }
    },
    updateAllLengths() {
      for (const key in this.formData) {
        if (typeof this.formData[key] === 'string') {
          const lengthKey = `${key}_Length`;
          if (this.formData.hasOwnProperty(lengthKey)) {
            this.formData[lengthKey] = this.formData[key].length;
          }
        }
      }
    },
    // updateSoftwarePartNumber1(key) {
    //   console.log("key:", key)
    //   let value = this.formData["swPartNumber_1_input"];
    //   // 只保留符合要求的字符并确保长度为两位
    //   // value = value.replace(/[^A-Z0-9]|I|O|Q|Z/g, '').toUpperCase().slice(0, 2);
    //   value = value.slice(0, 2);
    //   // this.formData[key] = value;

    //   console.log("value:", value)

    //   if (value.length === 2) {
    //     const fixedPart = "CMC0E4501";
    //     const baseStr = fixedPart + value;
    //     const checksum = this.calculateChecksum(baseStr);
    //     this.formData.swPartNumber_1_Code = checksum;
    //     this.formData.swPartNumber_1 = "CMC" + this.formData.swPartNumber_1_Code + "_0E45_01" + value;
    //   } else {
    //     this.formData.swPartNumber_1_Code = '??';
    //   }
    //   this.updateLength("swPartNumber_1");
    // },
    updateSoftwarePartNumber1(key) {

      let value = this.formData[key];
      // 过滤不符合要求的字符
      value = value.replace(/[^A-HJ-NP-RSTUVWXY0-9]/g, '').toUpperCase().slice(0, 2);
      this.formData[key] = value;

      console.log("value:", value)

      if (value.length === 2) {
        const fixedPart = "CMC0E4501";
        const baseStr = fixedPart + value;
        const checksum = this.calculateChecksum(baseStr);
        this.formData.swPartNumber_1_Code = checksum;
        this.formData.swPartNumber_1 = "CMC" + this.formData.swPartNumber_1_Code + "_0E45_01" + value;
      } else {
        this.formData.swPartNumber_1_Code = '??';
      }
      this.updateLength("swPartNumber_1");
    },
    updateSoftwarePartNumber2(key) {
      let value = this.formData[key];
      // 只保留符合要求的字符并确保长度为两位
      //value = value.replace(/[^A-Z0-9]|I|O|Q|Z/g, '').toUpperCase().slice(0, 2);
      value = value.slice(0, 2);
      this.formData[key] = value;

      if (value.length == 2) {
        const fixedPart = "CMC0E4502";
        const baseStr = fixedPart + value;
        const checksum = this.calculateChecksum(baseStr);
        this.formData.swPartNumber_2_Code = checksum;
        this.formData.swPartNumber_2 = "CMC" + this.formData.swPartNumber_2_Code + "_0E45_02" + value;
      } else {
        this.formData.swPartNumber_2_Code = '??';
      }
      this.updateLength("swPartNumber_2");
    },
    calculateChecksum(str) {
      let xorResult = 0;
      for (let i = 0; i < str.length; i++) {
        xorResult ^= str.charCodeAt(i);
      }
      return ('00' + xorResult.toString(16)).slice(-2).toUpperCase();
    }
  }
};
</script>
<style scoped>
.pageTail {
  display: flex;
  position: fixed;
  background-color: white;
  bottom: 0;
  padding: 1vh;
  width: 100%;
  height: 7vh;
  z-index: 100;
  border-top: 1px solid #ddd;
  box-sizing: border-box;
}
</style>
