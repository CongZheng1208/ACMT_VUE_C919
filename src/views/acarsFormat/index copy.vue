<template>
  <div class="config-page-container"
       v-loading="isLoadingFormats"
       element-loading-text="Loading Format Library..."
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(255, 255, 255, 0.8)">
    <el-row class="g-mb-20">
      <!-- 左侧 Format 列表 -->
      <el-col :span="8">
        <div class="global-card">
          <!-- 全局卡片头部 -->
          <div class="global-card-header">
            <div class="card-header-left">
              <i class="el-icon-s-grid card-icon"></i>
              <h2 class="card-title">FORMAT LIBRARY</h2>
            </div>
            <div class="card-header-right">
              <el-button size="mini"
                         class="global-btn-add"
                         type="primary"
                         icon="el-icon-circle-plus"
                         @click="handleAdd()">New Format</el-button>
            </div>
          </div>
          <!-- 全局卡片内容 -->
          <div class="global-card-body">
            <!-- 优化子标题：居左+上侧+加粗 -->
            <!-- <el-divider class="custom-divider">
              <i class="el-icon-document-copy divider-icon"></i>
              <span>Format List (Invalid Parameters Marked)</span>
            </el-divider> -->
            <el-table :key="tableKey"
                      :data="reportFormats"
                      style="width: 100%;"
                      height="76vh"
                      highlight-current-row
                      @current-change="handleRowClick">
              <el-table-column prop="format_type"
                               :min-width="'100px'"
                               label="Format Name">
                <template slot-scope="scope">
                  <el-tooltip v-if="scope.row.invalid_count > 0"
                              effect="dark"
                              :content="`包含 ${scope.row.invalid_count} 个无效参数`"
                              placement="right"
                              :enterable="false">
                    <div class="global-error-bg"
                         style="display: inline-flex; align-items: center;">
                      <span style="color: $--color-danger; margin-right: 4px;">⚠️</span>
                      <span>{{ scope.row.format_type }} ({{ scope.row.format_type.length }})</span>
                    </div>
                  </el-tooltip>
                  <div v-else>
                    <span>{{ scope.row.format_type }} ({{ scope.row.format_type.length }})</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center"
                               fixed="right"
                               :min-width="'140px'"
                               label="Operations">
                <template slot-scope="scope">
                  <el-button type="primary"
                             size="small"
                             class="global-table-btn btn-type-primary"
                             icon="el-icon-edit"
                             @click="handleEdit(scope.row)">Edit</el-button>
                  <el-button type="danger"
                             size="small"
                             class="global-table-btn btn-type-danger"
                             icon="el-icon-delete"
                             @click="handleDelete(scope.row)">Delete</el-button>
                </template>
              </el-table-column>
            </el-table>
            <!-- 分页区域 -->
            <div class="tableBottom g-mt-10">
              <el-pagination background
                             layout="total"
                             :total="totalNumFormat" />
            </div>
          </div>
        </div>
      </el-col>
      <!-- 中间 当前Format参数 -->
      <el-col :span="8">
        <div class="global-card-middle">
          <!-- 全局卡片头部 -->
          <div class="global-card-header">
            <div class="card-header-left">
              <i class="el-icon-s-grid card-icon"></i>
              <h2 class="card-title">CURRENT FORMAT : {{ currentFormat.format_type || '-' }}</h2>
            </div>
          </div>
          <!-- 全局卡片内容 -->
          <div class="global-card-body">
            <!-- 优化子标题：居左+上侧+加粗 -->
            <!-- <el-divider class="custom-divider">
              <i class="el-icon-check-square divider-icon"></i>
              <span>Current Format Parameters</span>
            </el-divider> -->
            <el-table :data="currentParameters"
                      element-loading-text="Loading..."
                      height="76vh"
                      @selection-change="handleSelectionChange">
              <el-table-column type="selection"
                               :min-width="'10px'"></el-table-column>
              <el-table-column prop="parameter_name"
                               :min-width="'300px'"
                               label="Selected Parameter Name">
                <template slot="header"
                          slot-scope="scope">
                  <div class="g-flex g-align-center g-gap-8">
                    <span>Parameter Name</span>
                    <el-input v-model="search"
                              @input="onSearchChange"
                              size="mini"
                              style="width: 50%"
                              placeholder="Enter Name to search"></el-input>
                    <el-button icon="el-icon-d-arrow-right"
                               type="primary"
                               class="global-operation-btn primary"
                               @click="handleRelatedToLibrary"></el-button>
                  </div>
                </template>
                <template slot-scope="scope">
                  <el-tooltip v-if="scope.row.validation_status === 'Invalid'"
                              effect="dark"
                              :content="scope.row.validation_error || '参数位数不符合格式要求'"
                              placement="top"
                              :enterable="false">
                    <div class="global-error-bg"
                         style="display: inline-flex; align-items: center;">
                      <span style="color: $--color-danger; margin-right: 4px;">⚠️</span>
                      <span>{{ scope.row.parameter_name }}</span>
                    </div>
                  </el-tooltip>
                  <span v-else>{{ scope.row.parameter_name }}</span>
                </template>
              </el-table-column>
            </el-table>
            <!-- 分页区域 -->
            <div class="tableBottom g-mt-10">
              <el-pagination background
                             layout="total, sizes, prev, jumper, next"
                             :total="totalNum"
                             :page-size="pageSize"
                             :page-sizes="[20, 50, 100]"
                             :current-page.sync="currentPage"
                             @size-change="handleSizeChange"
                             @current-change="handleCurrentChange" />
            </div>
          </div>
        </div>
      </el-col>
      <!-- 右侧 无Format参数 -->
      <el-col :span="8">
        <div class="global-card">
          <!-- 全局卡片头部 -->
          <div class="global-card-header">
            <div class="card-header-left">
              <i class="el-icon-s-grid card-icon"></i>
              <h2 class="card-title">NO-FORMAT PARAMETERS</h2>
            </div>
          </div>
          <!-- 全局卡片内容 -->
          <div class="global-card-body">
            <!-- 优化子标题：居左+上侧+加粗 -->
            <!-- <el-divider class="custom-divider">
              <i class="el-icon-square-o divider-icon"></i>
              <span>Unassigned Format Parameters</span>
            </el-divider> -->
            <el-table height="76vh"
                      v-loading="loadingNoneType"
                      element-loading-text="Loading..."
                      style="width: 100%;"
                      :data="currentNoneTypeParameters"
                      @selection-change="handleNoneTypeSelectionChange">
              <el-table-column prop="parameter_name"
                               :min-width="'200px'"
                               label="Selected Parameter Name">
                <template slot="header"
                          slot-scope="scope">
                  <div class="g-flex g-align-center g-gap-8">
                    <el-button icon="el-icon-d-arrow-left"
                               type="primary"
                               class="global-operation-btn primary"
                               @click="handleLibraryToRelated"></el-button>
                    <span>Parameter Name</span>
                    <el-input v-model="searchNoneType"
                              @input="onSearchNoneTypeChange"
                              size="mini"
                              style="width: 50%"
                              placeholder="Enter Name to search"></el-input>
                  </div>
                </template>
                <template slot-scope="scope">
                  <el-tooltip v-if="scope.row.validation_status === 'Invalid'"
                              effect="dark"
                              :content="scope.row.validation_error || '参数位数不符合格式要求'"
                              placement="top"
                              :enterable="false">
                    <div class="global-error-bg"
                         style="display: inline-flex; align-items: center;">
                      <span style="color: $--color-danger; margin-right: 4px;">⚠️</span>
                      <span>{{ scope.row.parameter_name }}</span>
                    </div>
                  </el-tooltip>
                  <span v-else>{{ scope.row.parameter_name }}</span>
                </template>
              </el-table-column>
              <el-table-column type="selection"
                               :min-width="'10px'"></el-table-column>
            </el-table>
            <!-- 分页区域 -->
            <div class="tableBottom g-mt-10">
              <el-pagination background
                             layout="total, sizes, prev, jumper, next"
                             :total="totalNoneTypeNum"
                             :page-size="pageSizeNoneType"
                             :page-sizes="[20, 50, 100]"
                             :current-page.sync="currentPageNoneType"
                             @size-change="handleSizeChangeNoneType"
                             @current-change="handleCurrentChangeNoneType" />
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
    <!-- 编辑Format弹窗 -->
    <el-dialog :visible.sync="dialogVisible"
               :title="'Edit Format'"
               class="global-dialog">
      <template slot="title">
        <div class="g-flex g-align-center">
          <i class="el-icon-s-data"
             style="margin-right: 8px; color: $--color-primary;"></i>
          <span class="g-text-title"
                style="font-weight: 700;">Edit Format</span>
        </div>
      </template>
      <el-form label-width="120px"
               label-position="left"
               class="g-w-100">
        <el-form-item label="format_type">
          <el-input v-model="formatName"
                    placeholder="Format Name"
                    class="g-w-100"></el-input>
        </el-form-item>
        <el-form-item>
          <span class="g-text-tail-regular"
                style="margin-bottom: 10px; display: block;"> Format should be composed of the following: B (1-10 binary
            digits), H (1-40 hexadecimal digits), SN.M (numeric with 1-10 digits before the decimal, optional sign, and
            optional decimal), or A (1 or more characters) </span>
        </el-form-item>
      </el-form>
      <div class="g-flex g-flex-end g-gap-8">
        <el-button type="info"
                   class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary"
                   class="global-table-btn btn-type-primary"
                   icon="el-icon-circle-check"
                   @click="confirmFormat">Confirm</el-button>
      </div>
    </el-dialog>
    <!-- 新增Format弹窗 -->
    <el-dialog :visible.sync="dialogAddVisible"
               :title="'Add Format'"
               class="global-dialog">
      <template slot="title">
        <div class="g-flex g-align-center">
          <i class="el-icon-s-data"
             style="margin-right: 8px; color: $--color-primary;"></i>
          <span class="g-text-title"
                style="font-weight: 700;">Add Format</span>
        </div>
      </template>
      <el-form label-width="120px"
               label-position="left"
               class="g-w-100">
        <el-form-item label="Format Type">
          <el-input v-model="formatNameAdd"
                    placeholder="Format Name"
                    class="g-w-100"></el-input>
        </el-form-item>
        <el-form-item>
          <span class="g-text-tail-regular"
                style="margin-bottom: 10px; display: block;"> Format should be composed of the following: B (1-10 binary
            digits), H (1-40 hexadecimal digits), SN.M (numeric with 1-10 digits before the decimal, optional sign, and
            optional decimal), or A (1 or more characters) </span>
        </el-form-item>
      </el-form>
      <div class="g-flex g-flex-end g-gap-8">
        <el-button type="info"
                   class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogAddVisible = false">Cancel</el-button>
        <el-button type="primary"
                   class="global-table-btn btn-type-primary"
                   icon="el-icon-circle-check"
                   @click="confirmAddFormat">Save</el-button>
      </div>
    </el-dialog>
    <!-- 删除Format弹窗 -->
    <el-dialog :visible.sync="dialogDeleteVisible"
               :title="'Delete Format'"
               class="global-dialog">
      <template slot="title">
        <div class="g-flex g-align-center">
          <i class="el-icon-s-data"
             style="margin-right: 8px; color: $--color-primary;"></i>
          <span class="g-text-title"
                style="font-weight: 700;">Delete Format</span>
        </div>
      </template>
      <el-form label-width="80px"
               label-position="left"
               class="g-w-100">
        <el-form-item>
          <span class="g-text-tail-regular"
                style="margin-bottom: 10px; display: block;"> Are you sure to delete the Format
            “{{ formatName }}”</span>
        </el-form-item>
      </el-form>
      <div class="g-flex g-flex-end g-gap-8">
        <el-button type="info"
                   class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogDeleteVisible = false">Cancel</el-button>
        <el-button type="danger"
                   class="global-table-btn btn-type-danger"
                   icon="el-icon-circle-check"
                   @click="confirmDeleteFormat">Confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { updateParameter } from '@/api/parameterInfo'
import { getDerivedParameter, updateDerivedParameter } from '@/api/parameterDerivedInfo'
import { getParameter } from '@/api/parameterDistinctInfo'
import { getAcarsFormat, updateAcarsFormat, addAcarsFormat, deleteAcarsFormat } from '@/api/acarsFormat'

export default {
  data() {
    return {
      reportFormats: [],
      currentParameters: [],
      currentNoneTypeParameters: [],
      formatTypes: [],
      search: "",
      searchNoneType: "",

      isLoadingFormats: true,

      tableKey: 0,

      loading: false,
      loadingNoneType: false,

      pageSize: 20,
      pageSizeNoneType: 100,

      currentPage: 1,
      currentPageNoneType: 1,

      currentFormat: {
        id: null,
        format_type: null,
        format_type_key: null,
      },

      progress: 0,

      totalNumFormat: 0,
      totalNum: 0,
      totalNoneTypeNum: 0,

      dialogVisible: false,
      dialogAddVisible: false,
      dialogDeleteVisible: false,

      formatName: "",
      formatNameAdd: "",
      currentEditIndex: null,

      selectedRows: [],
      selectedNoneTypeRows: [],

      derivedParameter: [],

      currentNoneTypeParametersSelected: [],
    }
  },
  created() {
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    this.fetchFormat()

    getParameter({
      project_id: this.$store.getters.project_id,
      page: this.currentPageNoneType,
      limit: this.pageSizeNoneType,
      format_type_key: 200001
    }).then((res) => {
      this.currentNoneTypeParameters = res.data
      this.totalNoneTypeNum = Number(res.total)
    })

    getDerivedParameter({
      project_id: this.$store.getters.project_id
    }).then((res) => {
      this.derivedParameter = res.data.map(item => item.global_guid);
    })

    getAcarsFormat({
    }).then((res) => {
      this.formatTypes = res.data.map(item => item.format_type);
    })
  },
  methods: {
    generateUniqueNumber(existingNumbers) {
      const existingSet = new Set(existingNumbers);
      let newNumber;
      do {
        const suffix = Math.floor(Math.random() * 10000).toString().padStart(5, '0');
        newNumber = '2' + suffix;
      } while (existingSet.has(newNumber));
      return newNumber;
    },
    handleDataClear() {
      this.reportFormats = [];
      this.currentParameters = [];
      this.currentNoneTypeParameters = [];
      this.search = "";
      this.searchNoneType = "";

      this.loading = false;
      this.loadingNoneType = false;

      this.pageSize = 20;
      this.pageSizeNoneType = 100;

      this.currentPage = 1;
      this.currentPageNoneType = 1;

      this.currentFormat = {
        id: null,
        format_type: null,
        format_type_key: null
      };

      this.totalNumFormat = 0;
      this.totalNum = 0;
      this.totalNoneTypeNum = 0;

      this.dialogVisible = false;
      this.dialogDeleteVisible = false;
      this.formatName = 200001;
      this.currentEditIndex = null;

      this.selectedRows = [];
      this.selectedNoneTypeRows = [];

      this.currentNoneTypeParametersSelected = [];
    },
    async handleImportAcars(jsonData) {
      const formatsResponse = await getAcarsFormat({});
      const currentFormats = formatsResponse.data;
      for (const currentFormat of currentFormats) {
        if (currentFormat.format_type !== null) {
          await deleteAcarsFormat(currentFormat.id)
        }
      };
      const acarsUpdates = jsonData.report_format_encodings;
      for (const acarsUpdate of acarsUpdates) {
        await addAcarsFormat(acarsUpdate);
      };
      await addAcarsFormat({
        "format_type": "",
        "format_type_key": 200001
      });
    },
    validateFormData() {
      const invalidChars = ['%', '\\', '/', ':', '*', '?', '"', '<', '>', '|'];
      const requiredFields = [
        'parameter_name',
        'calculation_rate',
        'record_rate',
        'recording_data_group',
        'encoding'
      ];
      const emptyFields = requiredFields.filter(field => {
        return this.$store.getters.derivedParameters[field] === '';
      });
      if (emptyFields.length > 0) {
        return {
          isValid: false,
          message: `Required fields cannot be empty: ${emptyFields.map(field => {
            const fieldMap = {
              'parameter_name': 'Parameter Name',
              'calculation_rate': 'Calculation Rate',
              'record_rate': 'Record Rate',
              'recording_data_group': 'Recording Data Group',
              'encoding': 'Encoding'
            };
            return fieldMap[field] || field;
          }).join(', ')}`
        };
      }
      if (this.showType !== 'NU') {
        const { min, max } = this.$store.getters.derivedParameters;
        if (min === '' || max === '') {
          return {
            isValid: false,
            message: 'Min and Max values cannot be empty'
          };
        }
      }
      if (this.showType === 'DDDNU' && this.$store.getters.derivedParameters.display_values) {
        const { translate_before, translate_after } = this.$store.getters.derivedParameters;
        if (translate_before === '' || translate_after === '') {
          return {
            isValid: false,
            message: 'Please select and set value translation'
          };
        }
      }
      const newParameterName = this.$store.getters.derivedParameters.parameter_name;
      if (this.$store.getters.derivedParameters.id == -1 && this.allParameterNames.includes(newParameterName)) {
        return {
          isValid: false,
          message: 'Parameter Name already exists. Please choose a different name.'
        };
      }
      const hasInvalidChar = invalidChars.some(char => newParameterName.includes(char));
      if (hasInvalidChar) {
        return {
          isValid: false,
          message: 'Name cannot contain special characters: % \\ / : * ? " < > |'
        }
      }
      return { isValid: true };
    },
    onSearchChange() {
      if (!this.currentFormat || !this.currentFormat.format_type_key) {
        this.$message.warning("Please select the format type before searching");
        return;
      }
      getParameter({
        project_id: this.$store.getters.project_id,
        parameter_name: this.search,
        format_type_key: this.currentFormat.format_type_key
      }).then((res) => {
        this.currentParameters = res.data;
        this.totalNum = Number(res.total);
      }).catch((err) => {
        console.error("搜索接口调用失败：", err);
        this.$message.error("搜索失败，请稍后重试");
      });
    },
    async calculateInvalidCounts() {
      this.tableKey = 0;
      for (const format of this.reportFormats) {
        try {
          const res = await getParameter({
            project_id: this.$store.getters.project_id,
            format_type_key: format.format_type_key,
            page: 1,
            limit: 10000,
          });
          format.invalid_count = res.data.filter(
            item => item.validation_status === 'Invalid'
          ).length;
        } catch (error) {
          console.error(`计算格式 ${format.format_type} 无效参数失败:`, error);
          format.invalid_count = 0;
        }
      }
      this.tableKey = Date.now();
    },
    onSearchNoneTypeChange() {
      this.currentPageNoneType = 1;
      getParameter({
        project_id: this.$store.getters.project_id,
        page: this.currentPageNoneType,
        limit: this.pageSizeNoneType,
        parameter_name: this.searchNoneType,
        format_type_key: 200001
      }).then((res) => {
        this.currentNoneTypeParameters = res.data
        this.totalNoneTypeNum = Number(res.total)
      })
    },
    async handleLoading(time) {
      this.loading = true
      setTimeout(() => {
        this.loading = false
      }, time)
    },
    async handleNoneTypeLoading(time) {
      this.loadingNoneType = true
      setTimeout(() => {
        this.loadingNoneType = false
      }, time)
    },
    async handleSizeChange(size) {
      await this.handleLoading(500)
      this.pageSize = size
      this.fetchDataByPage()
    },
    async handleSizeChangeNoneType(size) {
      await this.handleNoneTypeLoading(500)
      this.pageSizeNoneType = size
      getParameter({
        project_id: this.$store.getters.project_id,
        page: this.currentPageNoneType,
        limit: this.pageSizeNoneType,
        parameter_name: this.searchNoneType,
        format_type_key: 200001
      }).then((res) => {
        this.currentNoneTypeParameters = res.data
        this.totalNoneTypeNum = Number(res.total)
      })
    },
    async handleCurrentChange(page) {
      await this.handleLoading(500)
      this.currentPage = page
      getParameter({
        project_id: this.$store.getters.project_id,
        page: this.currentPage,
        limit: this.pageSize,
        parameter_name: this.search,
        format_type_key: this.currentFormat.format_type_key
      }).then((res) => {
        this.currentParameters = res.data
        this.totalNum = Number(res.total)
      })
    },
    async handleCurrentChangeNoneType(page) {
      await this.handleNoneTypeLoading(500)
      this.currentPageNoneType = page
      getParameter({
        project_id: this.$store.getters.project_id,
        page: this.currentPageNoneType,
        limit: this.pageSizeNoneType,
        parameter_name: this.searchNoneType,
        format_type_key: 200001
      }).then((res) => {
        this.currentNoneTypeParameters = res.data
        this.totalNoneTypeNum = Number(res.total)
      })
    },
    fetchDataByPage() {
      getParameter({
        project_id: this.$store.getters.project_id,
        format_type_key: this.currentFormat.format_type_key
      }).then((res) => {
        this.currentParameters = res.data
        this.totalNum = Number(res.total)
      })
      getParameter({
        project_id: this.$store.getters.project_id,
        page: this.currentPageNoneType,
        limit: this.pageSizeNoneType,
        parameter_name: this.searchNoneType,
        format_type_key: 200001
      }).then((res) => {
        this.currentNoneTypeParameters = res.data
        this.totalNoneTypeNum = Number(res.total)
      })
    },
    async fetchFormat() {
      try {
        this.isLoadingFormats = true;
        const res = await getAcarsFormat({});
        this.reportFormats = res.data
          .filter(item => item.format_type)
          .sort((a, b) => {
            if (typeof a.format_type === 'number' && typeof b.format_type === 'number') {
              return a.format_type - b.format_type;
            }
            if (typeof a.format_type === 'string' && typeof b.format_type === 'string') {
              return a.format_type.localeCompare(b.format_type);
            }
            return typeof a.format_type === 'number' ? -1 : 1;
          });
        this.totalNumFormat = this.reportFormats.length;
        await this.calculateInvalidCounts();
        this.isLoadingFormats = false;
      } catch (error) {
        console.error("加载格式列表失败:", error);
        this.isLoadingFormats = false;
      }
    },
    async confirmFormat() {
      try {
        const res = await getAcarsFormat({});
        this.formatTypes = res.data.map(item => item.format_type);
        if (this.formatTypes.includes(this.formatName)) {
          this.$message.warning('Format name already exists. Please choose a different name.');
          return;
        }
        await updateAcarsFormat({
          "id": this.currentFormat.id,
          "format_type": this.formatName,
          "format_type_key": this.currentFormat.format_type_key
        });
        this.dialogVisible = false;
        this.fetchDataByPage();
        this.fetchFormat();
        this.handleLoading(100);
        this.currentParameters = [];
        this.currentFormat = {
          id: null,
          format_type: null,
          format_type_key: null,
        };
        this.$notify({
          title: 'Success',
          dangerouslyUseHTMLString: true,
          message: `<div>Format Name: ${this.formatName}</div>`,
          type: 'success'
        });
      } catch (error) {
        console.error('Error updating format:', error);
        this.$message.error('Failed to update format. Please try again.');
      }
    },
    async confirmAddFormat() {
      try {
        if (!this.formatNameAdd || this.formatNameAdd.trim() === '') {
          this.$message.error('Format Name cannot be empty');
          return;
        }
        const formatPattern = /^(B\d{1,10}|H[A-Fa-f0-9]{1,40}|S?\d{1,10}(\.\d+)?|A.+)$/;
        if (!formatPattern.test(this.formatNameAdd)) {
          this.$message.error('Invalid format. Please follow the specified rules.');
          return;
        }
        const res = await getAcarsFormat({});
        const formatNames = res.data.map(item => item.format_type);
        if (formatNames.includes(this.formatNameAdd.trim())) {
          this.$message.warning('Format name already exists. Please choose a different name.');
          return;
        }
        const existingNumbers = res.data.map(item => item.format_type_key);
        const uniqueNumber = this.generateUniqueNumber(existingNumbers);
        const formatData = {
          format_type_key: uniqueNumber,
          format_type: this.formatNameAdd.trim(),
        };
        await addAcarsFormat(formatData);
        this.$message.success('Format added successfully');
        this.dialogAddVisible = false;
        this.formatNameAdd = '';
        this.fetchFormat();
      } catch (error) {
        console.error('Error adding format:', error);
        this.$message.error('Failed to add format. Please try again.');
      }
    },
    confirmDeleteFormat() {
      deleteAcarsFormat(this.currentFormat.id).then(response => {
        this.fetchDataByPage()
        this.fetchFormat()
        this.handleLoading(1000)
        this.currentParameters = []
        this.currentFormat = {
          id: null,
          format_type: null,
          format_type_key: null,
        }
        this.dialogDeleteVisible = false
        this.$notify({
          title: 'Success',
          dangerouslyUseHTMLString: true,
          message: `<div>Format Name: ${this.formatName}</div>`,
          type: 'success'
        })
      }).catch(error => {
        console.error('Error deleting format:', error);
        this.$message.error('Failed to delete format. Please try again.');
      });
    },
    async handleRowClick(row) {
      if (row.format_type == 'HHMMSS' || row.format_type == 'DDMMYY') {
        this.$message.warning('This format has been disabled');
      } else {
        await this.handleLoading(100)
        this.currentFormat = row;
        this.search = "";
        this.searchNoneType = "";
        getParameter({
          project_id: this.$store.getters.project_id,
          page: this.currentPage,
          limit: this.pageSize,
          format_type_key: this.currentFormat.format_type_key
        }).then((res) => {
          this.currentParameters = res.data
          this.totalNum = Number(res.total)
        })
        getParameter({
          project_id: this.$store.getters.project_id,
          page: this.currentPageNoneType,
          limit: this.pageSizeNoneType,
          format_type_key: 200001
        }).then((res) => {
          this.currentNoneTypeParameters = res.data
          this.totalNoneTypeNum = Number(res.total)
        })
      }
    },
    async handleEdit(scope) {
      this.dialogVisible = true
      this.currentEditIndex = this.reportFormats.indexOf(scope);
      this.formatName = scope.format_type
    },
    async handleAdd() {
      this.dialogAddVisible = true
    },
    handleDelete(scope) {
      this.dialogDeleteVisible = true
      this.currentEditIndex = this.reportFormats.indexOf(scope);
      this.formatName = scope.format_type
    },
    handleSelectionChange(selection) {
      this.selectedRows = selection;
    },
    handleNoneTypeSelectionChange(selection) {
      this.selectedNoneTypeRows = selection;
    },
    async handleRelatedToLibrary() {
      if (this.selectedRows.length > 0) {
        this.relatedToLibrary(this.selectedRows);
        this.search = ''
        await this.calculateInvalidCounts();
      } else {
        this.$message.warning('Please select at least one parameter to transfer.');
      }
    },
    async handleLibraryToRelated() {
      if (this.selectedNoneTypeRows.length > 0) {
        this.libraryToRelated(this.selectedNoneTypeRows);
        this.searchNoneType = ''
        await this.calculateInvalidCounts();
      } else {
        this.$message.warning('Please select at least one parameter to transfer.');
      }
    },
    async relatedToLibrary(rows) {
      const items = Array.isArray(rows) ? rows : [rows];
      this.loading = true;
      this.loadingNoneType = true;
      try {
        const res = await getDerivedParameter({
          project_id: this.$store.getters.project_id
        });
        this.derivedParameter = res.data.map(item => item.global_guid);
        const derivedGuids = new Set(this.derivedParameter);
        const tasks = items.map(item => {
          const globalGuid = item.global_guid;
          const isDerived = derivedGuids.has(globalGuid);
          delete item.format_type;
          item.format_type_key = 200001;
          return isDerived
            ? updateDerivedParameter(item)
            : updateParameter(item);
        });
        await Promise.all(tasks);
      } catch (error) {
        console.error("更新参数失败:", error);
        this.$message.error("更新失败，请检查数据或网络");
      } finally {
        this.loading = false;
        this.loadingNoneType = false;
        this.fetchDataByPage();
      }
    },
    checkBitsAgainstFormat(item) {
      const { number_of_bits } = item;
      const { format_type } = this.currentFormat;
      if (number_of_bits === null || number_of_bits === undefined || isNaN(Number(number_of_bits))) {
        this.$message.warning(`The number_of_bits of parameter [${item.parameter_name}] is invalid (Value: ${number_of_bits}), please check the data`);
        return false;
      }
      if (!format_type || typeof format_type !== 'string') {
        return true;
      }
      const bitMap = {
        'A': 8,
        'B': 1,
        'H': 4
      };
      const formatChars = format_type.split('');
      const hasInvalidChar = formatChars.some(char => !['A', 'B', 'H'].includes(char));
      if (hasInvalidChar) {
        return true;
      } else {
        const totalRequiredBits = formatChars.reduce((total, char) => {
          return total + bitMap[char];
        }, 0);
        const actualBits = Number(number_of_bits);
        if (actualBits === totalRequiredBits) {
          console.log(`Parameter [${item.parameter_name}] bit verification passed: Actual ${actualBits} bits, Required ${totalRequiredBits} bits`);
          return true;
        } else {
          this.$message.warning(`The number of bits of parameter [${item.parameter_name}] does not meet the format requirement! Format ${format_type} requires total bits: ${totalRequiredBits} bits, Actual number_of_bits: ${actualBits} bits`);
          return false;
        }
      }
    },
    async libraryToRelated(rows) {
      if (this.currentFormat.id == null) {
        this.$message.warning('Please select the format type first');
        return;
      }
      const items = Array.isArray(rows) ? rows : [rows];
      if (items.length === 0) {
        this.$message.warning('Please select the parameters to associate with the format');
        return;
      }
      this.loading = true;
      this.loadingNoneType = true;
      try {
        const validItems = [];
        items.forEach(item => {
          const isPassed = this.checkBitsAgainstFormat(item);
          if (isPassed) {
            validItems.push(item);
          }
        });
        if (validItems.length === 0) {
          return;
        }
        const tasks = validItems.map(item => {
          const isDerived = item.type === 'derived';
          delete item.format_type;
          item.format_type_key = this.currentFormat.format_type_key;
          console.log(`Updating parameter: ${item.parameter_name || item.id} (${isDerived ? 'Derived Parameter' : 'Normal Parameter'})`);
          return isDerived
            ? updateDerivedParameter(item)
            : updateParameter(item);
        });
        await Promise.all(tasks);
        this.$message.success(`Successfully associated format type for ${validItems.length} parameters`);
      } catch (error) {
        console.error("Error updating parameters:", error);
        this.$message.error('Update failed, please check network or data format');
      } finally {
        this.loading = false;
        this.loadingNoneType = false;
        this.fetchDataByPage();
      }
    }
  }
}
</script>
<style scoped>
/* 页面容器 */
.config-page-container {
  /* padding: 2vh; */
  box-sizing: border-box;
  min-height: 93vh;
  background-color: $--color-bg-page;
}

/* 表格底部分页容器 */
.tableBottom {
  padding: 10px;
  background: $--color-bg-container;
  border: 1px solid $--border-color-lighter;
  border-radius: $--border-radius-base;
  position: relative;
}

/* 优化子标题：居左+上侧+加粗 核心样式 */
.custom-divider {
  margin: 0 0 24px 0;
  height: auto;
  background: none;
  border: none;
  position: relative;
  display: block;
  padding-left: 0 !important;
}

.custom-divider>span {
  font-weight: 700 !important;
  font-size: 16px !important;
  display: inline-block;
  margin-bottom: 8px;
  position: relative;
  padding-left: 10px;
  line-height: 1.2;
  color: $--color-text-primary;
}

.divider-icon {
  color: $--color-primary;
  font-size: 16px;
  margin-right: 12px;
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-30%);
}

.custom-divider::after {
  content: '';
  display: block;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, rgba($--color-primary, 0.3), transparent);
  border: none;
}

.custom-divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  transform: translateY(-30%);
  width: 120px;
  height: 4px;
  background: linear-gradient(90deg, $--color-primary, darken($--color-primary, 10%));
  border-radius: 4px;
  opacity: 0.9;
  z-index: 1;
}

/* 弹窗样式适配 */
.global-dialog {
  ::v-deep .el-dialog__header {
    border-bottom: 1px solid $--border-color-lighter;
  }

  ::v-deep .el-dialog__body {
    padding: 20px;
  }

  ::v-deep .el-dialog__footer {
    border-top: 1px solid $--border-color-lighter;
  }
}

/* 响应式适配 */
@media (max-width: 1200px) {
  ::v-deep .el-row {
    flex-direction: column;
    gap: 20px;
  }

  ::v-deep .el-col {
    width: 100% !important;
  }

  .el-table {
    height: 40vh !important;
  }
}
</style>
