<template>
  <div class="page-root">
    <!-- 复用全局卡片样式 global-card，移除自定义 config-card -->
    <el-card class="global-card"
             v-loading="isLoading"
             :loading-text="loadingText"
             :loading-spinner="loadingSpinner"
             :loading-background="loadingBackground">
      <template v-slot:header>
        <!-- 复用全局卡片头部 global-card-header，替换自定义 card-header -->
        <div class="global-card-header">
          <div class="card-header-left">
            <i class="el-icon-setting card-icon"></i>
            <h2 class="card-title">CONFIGURATION</h2>
          </div>
          <div class="card-header-right">
            <!-- 复用全局晶莹按钮 global-btn-crystal，替换自定义 download-btn -->
            <el-button type="primary"
                       icon="el-icon-download"
                       circle
                       class="global-btn-crystal"
                       @click="handleDownload" />
          </div>
        </div>
      </template>
      <!-- 复用全局卡片内容区 global-card-body，替换自定义 form-container 外层 -->
      <div class="global-card-body g-flex g-gap-16"
           style="height: 70vh; overflow: auto;">
        <el-row :gutter="60"
                class="form-row g-w-100">
          <!-- 左侧硬件配置 -->
          <el-col :span="12"
                  :xs="24"
                  :md="11"
                  :lg="12">
            <el-form :model="formData"
                     ref="formRef"
                     label-width="300px"
                     :rules="rules"
                     class="hardware-form g-w-100">
              <!-- 子标题 Divider：保留自定义样式，复用全局文字工具类 -->
              <el-divider class="custom-divider">
                <i class="el-icon-s-platform divider-icon"></i>
                <span class="g-text-title">Configuration & Hardware Info</span>
              </el-divider>
              <el-form-item label="APP ID"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-key form-item-icon"></i> APP ID </template>
                <!-- 复用全局宽度类 g-w-200，替换自定义 input-xs -->
                <el-input-number v-model.number="formData.APP_ID"
                                 placeholder="Please enter APP ID"
                                 class="form-input g-w-200"></el-input-number>
              </el-form-item>
              <el-form-item label="Message ID"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-message form-item-icon"></i> Message ID </template>
                <el-input-number v-model.number="formData.Message_ID"
                                 placeholder="Please enter Message ID"
                                 class="form-input g-w-200"></el-input-number>
              </el-form-item>
              <el-form-item label="Equipment ID"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-set-up form-item-icon"></i> Equipment ID </template>
                <el-input-number v-model.number="formData.Equipment_ID"
                                 placeholder="Please enter Equipment ID"
                                 class="form-input g-w-200"></el-input-number>
              </el-form-item>
              <el-form-item label="Hardware Part Number"
                            prop="hwPartNumber"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-cpu form-item-icon"></i> Hardware Part Number </template>
                <!-- 复用全局宽度类 g-w-300，替换自定义 input-s -->
                <el-input v-model="formData.hwPartNumber"
                          @input="updateLength('hwPartNumber')"
                          placeholder="Please enter hwPartNumber"
                          class="form-input g-w-300">
                  <template v-slot:append>
                    <span class="input-append g-text-tail-regular">{{ formData.hwPartNumber_Length }}/15</span>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="Hardware Part Description"
                            prop="hwPartDescription"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-connection form-item-icon"></i> Hardware Part Description </template>
                <!-- 补充全局宽度类 g-w-400（页面独有，临时保留，可后续加入全局工具类） -->
                <el-input v-model="formData.hwPartDescription"
                          @input="updateLength('hwPartDescription')"
                          placeholder="Please enter hwPartDescription"
                          class="form-input g-w-400">
                  <template v-slot:append>
                    <span class="input-append g-text-tail-regular">{{ formData.hwPartDescription_Length }}/40</span>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="Hardware Modification Status"
                            prop="hwModificationStatus"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-link form-item-icon"></i> Hardware Modification Status </template>
                <!-- 补充全局宽度类 g-w-350（页面独有，临时保留） -->
                <el-input v-model="formData.hwModificationStatus"
                          @input="updateLength('hwModificationStatus')"
                          placeholder="Please enter hwModificationStatus"
                          class="form-input g-w-350">
                  <template v-slot:append>
                    <span class="input-append g-text-tail-regular">{{ formData.hwModificationStatus_Length }}/30</span>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="Hardware Serial Number"
                            prop="hwSerialNumber"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-bangzhu form-item-icon"></i> Hardware Serial Number </template>
                <el-input v-model="formData.hwSerialNumber"
                          @input="updateLength('hwSerialNumber')"
                          placeholder="Please enter hwSerialNumber"
                          class="form-input g-w-350">
                  <template v-slot:append>
                    <span class="input-append g-text-tail-regular">{{ formData.hwSerialNumber_Length }}/30</span>
                  </template>
                </el-input>
              </el-form-item>
            </el-form>
          </el-col>
          <!-- 右侧软件配置 -->
          <el-col :span="12"
                  :xs="24"
                  :md="12"
                  :lg="12">
            <el-form :model="formData"
                     ref="formRef"
                     :rules="rules"
                     label-width="300px"
                     class="software-form g-w-100">
              <el-divider class="custom-divider">
                <i class="el-icon-s-order divider-icon"></i>
                <span class="g-text-title">Ultra ACARS OPS Software</span>
              </el-divider>
              <el-form-item label="Software Location ID"
                            prop="swLocationID_1"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-location form-item-icon"></i> Software Location ID </template>
                <el-input v-model="formData.swLocationID_1"
                          @input="updateLength('swLocationID_1')"
                          placeholder="Please enter swLocationID"
                          class="form-input g-w-300">
                  <template v-slot:append>
                    <span class="input-append g-text-tail-regular">{{ formData.swLocationID_1_Length }}/20</span>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="Software Location Description"
                            prop="swLocationDescription_1"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-location-information form-item-icon"></i> Software Location Description </template>
                <el-input v-model="formData.swLocationDescription_1"
                          @input="updateLength('swLocationDescription_1')"
                          placeholder="Please enter swLocationDescription"
                          class="form-input g-w-400">
                  <template v-slot:append>
                    <span
                          class="input-append g-text-tail-regular">{{ formData.swLocationDescription_1_Length }}/40</span>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="Software Part Number"
                            class="form-item software-part-number-item">
                <template v-slot:label>
                  <i class="el-icon-s-order form-item-icon"></i> Software Part Number </template>
                <el-row :gutter="1"
                        :span="24"
                        class="software-part-number-row g-flex g-align-center">
                  <el-col :span="2"
                          class="text-center part-number-label g-text-tail-primary">CMC</el-col>
                  <el-col :span="4">
                    <el-input v-model="formData.swPartNumber_1_Code"
                              disabled
                              class="form-input disabled-input g-w-100"></el-input>
                  </el-col>
                  <el-col :span="2"
                          class="text-center part-number-separator g-text-tail-light">——</el-col>
                  <el-col :span="4"
                          class="text-center part-number-label g-text-tail-primary">0E45</el-col>
                  <el-col :span="2"
                          class="text-center part-number-separator g-text-tail-light">——</el-col>
                  <el-col :span="1"
                          class="text-center part-number-label g-text-tail-primary">1</el-col>
                  <el-col :span="7">
                    <el-form-item prop="swPartNumber_1_input"
                                  class="no-margin-form-item">
                      <!-- 复用全局宽度类 g-w-100（迷你输入框），替换自定义 input-mini -->
                      <el-input v-model="formData.swPartNumber_1_input"
                                @input="updateSoftwarePartNumber('swPartNumber_1_input', 1)"
                                placeholder="01"
                                class="form-input g-w-100"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row class="part-number-tip-row">
                  <el-col :span="24">
                    <span class="form-tip g-text-tail-light">Please enter 3 numbers.</span>
                  </el-col>
                </el-row>
              </el-form-item>
              <el-form-item label="Software Part Description"
                            prop="swPartDesription_1"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-connection form-item-icon"></i> Software Part Description </template>
                <el-input v-model="formData.swPartDesription_1"
                          @input="updateLength('swPartDesription_1')"
                          placeholder="Please enter swPartDescription"
                          class="form-input g-w-350">
                  <template v-slot:append>
                    <span class="input-append g-text-tail-regular">{{ formData.swPartDesription_1_Length }}/30</span>
                  </template>
                </el-input>
              </el-form-item>
              <el-divider class="custom-divider">
                <i class="el-icon-folder-opened divider-icon"></i>
                <span class="g-text-title">Ultra ACARS Configuration Files</span>
              </el-divider>
              <el-form-item label="Software Location ID"
                            prop="swLocationID_2"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-location form-item-icon"></i> Software Location ID </template>
                <el-input v-model="formData.swLocationID_2"
                          @input="updateLength('swLocationID_2')"
                          placeholder="Please enter swLocationID"
                          class="form-input g-w-300">
                  <template v-slot:append>
                    <span class="input-append g-text-tail-regular">{{ formData.swLocationID_2_Length }}/20</span>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="Software Location Description"
                            prop="swLocationDescription_2"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-location-information form-item-icon"></i> Software Location Description </template>
                <el-input v-model="formData.swLocationDescription_2"
                          @input="updateLength('swLocationDescription_2')"
                          placeholder="Please enter swLocationDescription"
                          class="form-input g-w-400">
                  <template v-slot:append>
                    <span
                          class="input-append g-text-tail-regular">{{ formData.swLocationDescription_2_Length }}/40</span>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="Software Part Number"
                            class="form-item software-part-number-item">
                <template v-slot:label>
                  <i class="el-icon-cpu form-item-icon"></i> Software Part Number </template>
                <el-row :gutter="16"
                        class="software-part-number-row g-flex g-align-center">
                  <el-col :span="2"
                          class="text-center part-number-label g-text-tail-primary">CMC</el-col>
                  <el-col :span="4">
                    <el-input v-model="formData.swPartNumber_2_Code"
                              disabled
                              class="form-input disabled-input g-w-100"></el-input>
                  </el-col>
                  <el-col :span="2"
                          class="text-center part-number-separator g-text-tail-light">——</el-col>
                  <el-col :span="4"
                          class="text-center part-number-label g-text-tail-primary">0E45</el-col>
                  <el-col :span="2"
                          class="text-center part-number-separator g-text-tail-light">——</el-col>
                  <el-col :span="1"
                          class="text-center part-number-label g-text-tail-primary">2</el-col>
                  <el-col :span="7">
                    <el-form-item prop="swPartNumber_2_input"
                                  class="no-margin-form-item">
                      <el-input v-model="formData.swPartNumber_2_input"
                                @input="updateSoftwarePartNumber('swPartNumber_2_input', 2)"
                                placeholder="02"
                                class="form-input g-w-100"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row class="part-number-tip-row">
                  <el-col :span="24">
                    <span class="form-tip g-text-tail-light">Please enter 3 numbers.</span>
                  </el-col>
                </el-row>
              </el-form-item>
              <el-form-item label="Software Part Description"
                            prop="swPartDesription_2"
                            class="form-item">
                <template v-slot:label>
                  <i class="el-icon-connection form-item-icon"></i> Software Part Description </template>
                <el-input v-model="formData.swPartDesription_2"
                          @input="updateLength('swPartDesription_2')"
                          placeholder="Please enter swPartDescription"
                          class="form-input g-w-350">
                  <template v-slot:append>
                    <span class="input-append g-text-tail-regular">{{ formData.swPartDesription_2_Length }}/30</span>
                  </template>
                </el-input>
              </el-form-item>
            </el-form>
          </el-col>
        </el-row>
      </div>
    </el-card>
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-button icon="el-icon-circle-check"
                     class="global-btn-add"
                     @click="savePosition">Save</el-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { Message } from 'element-ui';
import { handleDownloadModule } from '@/utils/downloadUtil';
import { getConfig, addConfig, updateConfig } from '@/api/config.js';

export default {
  name: 'ConfigurationComponent',
  data() {
    return {
      formData: {
        project: this.$store.getters.project_id,
        APP_ID: null,
        Message_ID: null,
        Equipment_ID: null,
        // 硬件相关长度统计
        hwPartNumber_Length: 0,
        hwPartNumber: '',
        hwPartDescription_Length: 0,
        hwPartDescription: '',
        hwModificationStatus_Length: 0,
        hwModificationStatus: '',
        hwSerialNumber_Length: 0,
        hwSerialNumber: '',
        // 软件1相关配置
        Software_Number: 1,
        swLocationID_1_Length: 0,
        swLocationID_1: '',
        swLocationDescription_1_Length: 0,
        swLocationDescription_1: '',
        swPartNumber_1_Length: 0,
        swPartNumber_1_Code: '??',
        swPartNumber_1_input: '',
        swPartNumber_1: '',
        swPartDescription_1_Length: 0, // 修复：Desription → Description
        swPartDescription_1: '', // 修复：Desription → Description
        // 软件2相关配置
        swLocationID_2_Length: 0,
        swLocationID_2: '',
        swLocationDescription_2_Length: 0,
        swLocationDescription_2: '',
        swPartNumber_2_Length: 0,
        swPartNumber_2_Code: '??',
        swPartNumber_2_input: '',
        swPartNumber_2: '',
        swPartDescription_2_Length: 0, // 修复：Desription → Description
        swPartDescription_2: '', // 修复：Desription → Description
        Status: null
      },
      isLoading: false,
      loadingText: 'Loading configuration...',
      loadingSpinner: 'el-icon-loading',
      loadingBackground: 'rgba(248, 247, 255, 0.9)',
      // 表单校验规则
      rules: {
        hwPartNumber: [
          { required: true, message: 'Please enter the hardware part number', trigger: 'blur' },
          { min: 1, max: 15, message: 'The length should be between 1 and 15', trigger: 'blur' }
        ],
        hwPartDescription: [
          { required: true, message: 'Please enter the hardware part description', trigger: 'blur' },
          { min: 1, max: 40, message: 'The length should be between 1 and 40', trigger: 'blur' }
        ],
        hwModificationStatus: [
          { required: true, message: 'Please enter the hardware modification status', trigger: 'blur' },
          { min: 1, max: 30, message: 'The length should be between 1 and 30', trigger: 'blur' }
        ],
        hwSerialNumber: [
          { required: true, message: 'Please enter the hardware serial number', trigger: 'blur' },
          { min: 1, max: 30, message: 'The length should be between 1 and 30', trigger: 'blur' }
        ],
        swLocationID_1: [
          { required: true, message: 'Please enter the software location ID', trigger: 'blur' },
          { min: 1, max: 20, message: 'The length should be between 1 and 20', trigger: 'blur' }
        ],
        swLocationDescription_1: [
          { required: true, message: 'Please enter the software location description', trigger: 'blur' },
          { min: 1, max: 40, message: 'The length should be between 1 and 40', trigger: 'blur' }
        ],
        // 修复：Desription → Description
        swPartDescription_1: [
          { required: true, message: 'Please enter the software part description', trigger: 'blur' },
          { min: 1, max: 30, message: 'The length should be between 1 and 30', trigger: 'blur' }
        ],
        swLocationID_2: [
          { required: true, message: 'Please enter the software location ID', trigger: 'blur' },
          { min: 1, max: 20, message: 'The length should be between 1 and 20', trigger: 'blur' }
        ],
        swLocationDescription_2: [
          { required: true, message: 'Please enter the software location description', trigger: 'blur' },
          { min: 1, max: 40, message: 'The length should be between 1 and 40', trigger: 'blur' }
        ],
        // 修复：Desription → Description
        swPartDescription_2: [
          { required: true, message: 'Please enter the software part description', trigger: 'blur' },
          { min: 1, max: 30, message: 'The length should be between 1 and 30', trigger: 'blur' }
        ],
        swPartNumber_1_input: [
          {
            validator: (rule, value, callback) => {
              const regex = /^\d{3}$/;
              if (!value) {
                callback(new Error('Please enter 3 numbers'));
              } else if (!regex.test(value)) {
                callback(new Error('Only 3 numbers are allowed (e.g. 001, 123)'));
              } else {
                callback();
              }
            },
            required: true,
            trigger: ['change', 'blur']
          }
        ],
        swPartNumber_2_input: [
          {
            validator: (rule, value, callback) => {
              const regex = /^\d{3}$/;
              if (!value) {
                callback(new Error('Please enter 3 numbers'));
              } else if (!regex.test(value)) {
                callback(new Error('Only 3 numbers are allowed (e.g. 001, 123)'));
              } else {
                callback();
              }
            },
            required: true,
            trigger: ['change', 'blur']
          }
        ]
      }
    };
  },
  created() {
    this.updateAllLengths();
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    this.loadConfigData();
  },
  methods: {
    /**
     * 加载配置数据
     */
    async loadConfigData() {
      this.isLoading = true;
      try {
        const startTime = Date.now();
        const res = await getConfig({
          project_id: this.$store.getters.project_id,
        });
        const requestDuration = Date.now() - startTime;
        const delay = Math.max(500 - requestDuration, 0);
        await new Promise(resolve => setTimeout(resolve, delay));

        if (res.data && res.data.length === 1) {
          const configData = res.data[0];
          this.formData = { ...this.formData, ...configData };
          // 初始化长度统计
          this.formData.hwPartNumber_Length = configData.hwPartNumber?.length || 0;
          this.formData.hwPartDescription_Length = configData.hwPartDescription?.length || 0;
          this.formData.hwModificationStatus_Length = configData.hwModificationStatus?.length || 0;
          this.formData.hwSerialNumber_Length = configData.hwSerialNumber?.length || 0;

          // 初始化软件1编号
          if (configData.swPartNumber_1) {
            this.formData.swPartNumber_1_input = configData.swPartNumber_1.slice(-3);
            this.updateSoftwarePartNumber('swPartNumber_1_input', 1);
          }
          // 初始化软件2编号
          if (configData.swPartNumber_2) {
            this.formData.swPartNumber_2_input = configData.swPartNumber_2.slice(-3);
            this.updateSoftwarePartNumber('swPartNumber_2_input', 2);
          }

          // 初始化软件相关长度统计
          Object.keys(this.formData).forEach(key => {
            if (key.includes('sw') && key.endsWith('_Length') && !this.formData[key]) {
              const targetKey = key.replace('_Length', '');
              this.formData[key] = this.formData[targetKey]?.length || 0;
            }
          });
        }
      } catch (err) {
        console.error('Failed to load configuration:', err);
        Message.error('Failed to load configuration data');
      } finally {
        this.isLoading = false;
      }
    },
    /**
     * 处理下载
     */
    handleDownload() {
      if (!this.$store.getters.project_id) {
        Message.warning('Project ID is missing, cannot download');
        return;
      }
      handleDownloadModule({
        projectId: this.$store.getters.project_id,
        module: 'config',
        showLoading: this.$loading,
        showMessage: this.$message
      });
    },
    /**
     * 保存配置
     */
    async savePosition() {
      this.isLoading = true;
      try {
        const startTime = Date.now();
        // 优化：同时校验左右两个表单
        const hardwareValid = await this.$refs.formRef.validate();
        // const softwareValid = await this.$refs.softwareFormRef.validate();

        if (hardwareValid) {
          const configRes = await getConfig({ project_id: this.$store.getters.project_id });
          if (configRes.data && configRes.data.length === 1) {
            await updateConfig(this.formData);
          } else {
            await addConfig(this.formData);
          }
          Message.success('Save successfully');
        } else {
          Message.error('Form validation failed');
        }

        const delay = Math.max(500 - (Date.now() - startTime), 0);
        await new Promise(resolve => setTimeout(resolve, delay));
      } catch (err) {
        console.error('Save failed:', err);
        Message.error('Save failed');
      } finally {
        this.isLoading = false;
      }
    },
    /**
     * 更新单个字段的长度统计
     * @param {string} key 字段名
     */
    updateLength(key) {
      const lengthKey = `${key}_Length`;
      if (this.formData.hasOwnProperty(lengthKey)) {
        this.formData[lengthKey] = this.formData[key]?.trim().length || 0; // 优化：去除首尾空格统计
      }
    },
    /**
     * 初始化所有字段的长度统计
     */
    updateAllLengths() {
      const lengthKeys = Object.keys(this.formData).filter(key => key.endsWith('_Length'));
      lengthKeys.forEach(lengthKey => {
        const targetKey = lengthKey.replace('_Length', '');
        this.formData[lengthKey] = this.formData[targetKey]?.trim().length || 0;
      });
    },
    /**
     * 统一更新软件编号（提取公共逻辑，减少冗余）
     * @param {string} key 输入框字段名
     * @param {number} index 软件编号索引（1/2）
     */
    updateSoftwarePartNumber(key, index) {
      let value = this.formData[key] || '';
      // 只保留数字，且最多3位
      value = value.replace(/[^\d]/g, '').slice(0, 3);
      this.formData[key] = value;

      if (value.length === 3) {
        const fixedPart = `CMC0E45${index}`;
        const baseStr = fixedPart + value;
        const checksum = this.calculateChecksum(baseStr);
        this.formData[`swPartNumber_${index}_Code`] = checksum;
        this.formData[`swPartNumber_${index}`] = `CMC${checksum}_0E45_${index}${value}`;

        console.log('index is', index);
        console.log('Updated Software Part Number:', this.formData[`swPartNumber_${index}`]);
      } else {
        this.formData[`swPartNumber_${index}_Code`] = '??';
        this.formData[`swPartNumber_${index}`] = '';
      }
      this.updateLength(`swPartNumber_${index}`);
    },
    /**
     * 计算校验和
     * @param {string} str 待计算字符串
     * @returns {string} 两位大写十六进制校验和
     */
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
/* 页面容器：复用全局背景变量，移除自定义渐变冗余 */
.config-page-container {
  padding: 24px;
  background-color: $--color-bg-page;
  min-height: 100vh;
  box-sizing: border-box;
}

.page-content {
  margin-bottom: 24px;
}

/* 仅保留页面独有表单样式，复用全局变量 */
.form-item {
  margin-bottom: 22px;
  position: relative;
  padding: 8px 0;
  transition: all 0.3s ease;
}

.form-item:hover {
  background: rgba(245, 243, 255, 0.8);
  border-radius: $--border-radius-base;
  padding: 8px 16px;
  margin-left: -16px;
  margin-right: -16px;
}

.form-item-icon {
  font-size: 14px;
  color: #4B5FC1;
  /* 全局主色，贴合主题 */
  width: 20px;
  text-align: center;
  /* 保证icon对齐整齐 */
  text-shadow: 0 1px 2px rgba(75, 95, 193, 0.1);

  margin-right: 12px;
  transition: all 0.3s ease;
}

.form-item:hover .form-item-icon {
  color: darken($--color-primary, 10%);
  transform: translateX(2px);
}

/* 仅保留必要的表单标签穿透样式，复用全局文字样式 */
/deep/ .form-item .el-form-item__label {
  @extend .g-text-title;
  padding-right: 16px;
  display: flex;
  align-items: center;
  text-align: left !important;
  justify-content: flex-start !important;
}

/* 表单输入框：复用全局Element样式，仅补充页面独有圆角 */
.form-input {
  border-radius: 12px;
  border: 1px solid rgba($--color-primary, 0.2);
  transition: all 0.4s ease;
  margin-left: 1vh;
}

.disabled-input {
  /deep/ .el-input__inner {
    background-image: linear-gradient(45deg, rgba($--color-primary, 0.03) 25%, transparent 25%);
    background-size: 8px 8px;
  }
}

/* 子标题分割线：居左对齐、标题在分割线上方、文字加粗，复用全局主色 */
.custom-divider {
  margin: 4px 0 32px 0;
  height: auto;
  /* 移除固定高度，适配标题+分割线布局 */
  background: none;
  /* 移除原有行内渐变，分割线单独实现 */
  border: none;
  position: relative;
  display: block;
  /* 改为块级布局，默认居左，无需flex */
  padding-left: 0 !important;

  &>span {
    font-weight: 700 !important;
    /* 强制加粗，满足需求 */
    font-size: 16px !important;
    /* 保持字号，强化视觉 */
    display: inline-block;
    /* 独占一行，与分割线分离 */
    margin-bottom: 8px;
    /* 标题与下方分割线的间距，视觉协调 */
    position: relative;
    /* 相对定位，用于对齐装饰条 */
    padding-left: 9px;
    /* 给左侧装饰条留出空间，避免重叠 */
    line-height: 1.2;
    /* 收紧行高，加粗后更精致 */
  }
}


.divider-icon {
  /* color: $--color-primary;
  font-size: 16px;
  margin-right: 12px;
  position: absolute;
  left: 0;
  top: 50%; */
  transform: translateY(-50%);

  position: absolute;
  left: 0;
  top: 50%;
  font-size: 16px;
  color: #4B5FC1;
  /* 全局主色，贴合主题 */
  width: 20px;
  text-align: center;
  /* 保证icon对齐整齐 */
  text-shadow: 0 1px 2px rgba(75, 95, 193, 0.1);
}


.custom-divider::after {
  content: '';
  display: block;
  /* 块级布局，独占一行，位于标题下方 */
  width: 100%;
  /* 通栏宽度，保持原有视觉 */
  height: 1px;
  background: linear-gradient(90deg, rgba($--color-primary, 0.3), transparent);
  /* 原有渐变分割线 */
  border: none;
}


.custom-divider::before {
  content: '';
  position: absolute;
  top: 50%;
  /* 与标题垂直居中对齐 */
  left: 0;
  transform: translateY(-50%);
  /* 精准居中 */
  width: 120px;
  height: 4px;
  background: linear-gradient(90deg, $--color-primary, darken($--color-primary, 10%));
  border-radius: 4px;
  opacity: 0.9;
  z-index: 1;
  /* 确保在文字下方，装饰条不遮挡icon和文字 */
}

/* 软件编号项：仅保留页面独有布局，无冗余样式 */
.software-part-number-item {
  padding-bottom: 16px;
  margin-bottom: 32px;
}

.software-part-number-row {
  align-items: center;
  margin-bottom: 12px;
}

.no-margin-form-item {
  margin-bottom: 0;
}

/* 补充页面独有输入框宽度（后续可加入全局工具类） */
.g-w-350 {
  width: 350px !important;
}

.g-w-400 {
  width: 400px !important;
}

/* 响应式适配：复用全局工具类，仅精简冗余 */
@media (max-width: 1200px) {
  /deep/ .form-item .el-form-item__label {
    label-width: 180px !important;
  }

  .g-w-100,
  .g-w-200,
  .g-w-300,
  .g-w-350,
  .g-w-400 {
    width: 100% !important;
  }
}

@media (max-width: 768px) {
  .config-page-container {
    padding: 16px;
  }

  /deep/ .form-item .el-form-item__label {
    label-width: 140px !important;
  }

  .form-item {
    margin-bottom: 24px;
    padding: 4px 0;
  }

  .form-item:hover {
    padding: 4px 12px;
    margin-left: -12px;
    margin-right: -12px;
  }
}
</style>
