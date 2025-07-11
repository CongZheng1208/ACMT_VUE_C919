<template>
  <div class="container">
    <el-alert v-if="loadingImport"
              title="Processing..."
              :description="`Progress: ${progress.toFixed(2)}%`"
              type="info"
              show-icon>
    </el-alert>
    <el-row>
      <el-col :span="6">
        <div style="margin: 1vh">
          <el-row style="display: flex; justify-content: space-between; align-items: center;">
            <p style="font-size: 16px; font-weight: 700;">Format Library</p>
            <el-button size="small"
                       @click="handleAdd()">Add New Format</el-button>
          </el-row>
          <el-table :data="reportFormats"
                    style="width: 100%;  z-index: 0;"
                    height="75vh"
                    v-loading="loadingImport"
                    border
                    highlight-current-row
                    @current-change="handleRowClick">
            <el-table-column prop="format_type"
                             label="Format Name">
              <template slot-scope="scope">
                <span>{{ scope.row.format_type }} ({{ scope.row.format_type.length }})</span>
              </template>
            </el-table-column>
            <el-table-column align="center"
                             fixed="right"
                             :min-width="'100px'"
                             label="Operations">
              <template slot-scope="scope">
                <el-button type="primary"
                           size="small"
                           @click="handleEdit(scope.row)">Edit</el-button>
                <el-button type="danger"
                           size="small"
                           @click="handleDelete(scope.row)">Delete</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="tableBottom">
            <el-pagination background
                           layout="total"
                           :total="totalNumFormat" />
          </div>
        </div>
      </el-col>
      <el-col :span="9">
        <div style="margin: 1vh">
          <el-row>
            <p style="font-size: 16px;font-weight: 700;">Current Format: {{ currentFormat.format_type }} </p>
          </el-row>
          <el-table :data="currentParameters"
                    border
                    element-loading-text="Loading..."
                    height="75vh"
                    style="width: 100%;  z-index: 0;"
                    @selection-change="handleSelectionChange">
            <el-table-column type="selection"
                             :min-width="'10px'">
            </el-table-column>
            <el-table-column prop="parameter_name"
                             :min-width="'200px'"
                             label="Selected Parameter Name">
              <template slot="header"
                        slot-scope="scope">
                <div style="display: flex; align-items: center;">
                  <span style="margin-right: 1vh;">{{ "Parameter Name" }}</span>
                  <el-input v-model="search"
                            @input="onSearchChange"
                            size="mini"
                            placeholder="Enter Name to search"
                            style="flex: 1;margin-right: 1vh;" />
                  <el-button icon="el-icon-d-arrow-right"
                             @click="handleRelatedToLibrary"> </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          <div class="tableBottom">
            <el-pagination background
                           layout="total, sizes, prev, jumper, next"
                           :total="totalNum"
                           :page-size="pageSize"
                           :page-sizes="[20, 50, 100, 200]"
                           :current-page.sync="currentPage"
                           @size-change="handleSizeChange"
                           @current-change="handleCurrentChange" />
          </div>
        </div>
      </el-col>
      <el-col :span="9">
        <div style="margin: 1vh">
          <el-row>
            <el-col :span="12">
              <p style="font-size: 16px; font-weight: 700;">Parameter Library</p>
            </el-col>
            <el-col :span="12">
              <div style="display: flex; align-items: center;justify-content: flex-end;">
                <el-button type="info"
                           icon="el-icon-upload2"
                           circle
                           @click="importData" />
                <el-button type="info"
                           icon="el-icon-download"
                           circle
                           @click="exportData" />
              </div>
            </el-col>
          </el-row>
          <el-table height="75vh"
                    border
                    v-loading="loadingNoneType"
                    element-loading-text="Loading..."
                    style="width: 100%;  z-index: 0;"
                    :data="currentNoneTypeParameters"
                    @selection-change="handleNoneTypeSelectionChange">
            <el-table-column prop="parameter_name"
                             :min-width="'200px'"
                             label="Selected Parameter Name">
              <template slot="header"
                        slot-scope="scope">
                <div style="display: flex; align-items: center;">
                  <el-button icon="el-icon-d-arrow-left"
                             style="margin-right: 1vh;"
                             @click="handleLibraryToRelated"></el-button>
                  <span style="margin-right: 1vh;">{{ "Parameter Name" }}</span>
                  <el-input v-model="searchNoneType"
                            @input="onSearchNoneTypeChange"
                            size="mini"
                            placeholder="Enter Name to search"
                            style="flex: 1;" />
                </div>
              </template>
            </el-table-column>
            <el-table-column type="selection"
                             :min-width="'10px'"></el-table-column>
          </el-table>
          <div class="tableBottom">
            <el-pagination background
                           layout="total, sizes, prev, jumper, next"
                           :total="totalNoneTypeNum"
                           :page-size="pageSizeNoneType"
                           :page-sizes="[20, 50, 100, 200]"
                           :current-page.sync="currentPageNoneType"
                           @size-change="handleSizeChangeNoneType"
                           @current-change="handleCurrentChangeNoneType" />
          </div>
        </div>
      </el-col>
    </el-row>
    <el-dialog :visible.sync="dialogVisible"
               :title="'Edit Format'">
      <el-form label-width="80px"
               label-position="left">
        <el-form-item label="format_type">
          <el-input v-model="formatName"
                    placeholder="Format Name" />
        </el-form-item>
        <el-form-item>
          <span style="margin-bottom: 10px; display: block;"> Format should be composed of the following: B (1-10 binary
            digits), H (1-40 hexadecimal digits), SN.M (numeric with 1-10 digits before the decimal, optional sign, and
            optional decimal), or A (1 or more characters) </span>
        </el-form-item>
      </el-form>
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmFormat">Confirm</el-button>
      </div>
    </el-dialog>
    <el-dialog :visible.sync="dialogAddVisible"
               :title="'Add Format'">
      <el-form label-width="80px"
               label-position="left">
        <el-form-item label="format_type">
          <el-input v-model="formatNameAdd"
                    placeholder="Format Name" />
        </el-form-item>
        <el-form-item>
          <span style="margin-bottom: 10px; display: block;"> Format should be composed of the following: B (1-10 binary
            digits), H (1-40 hexadecimal digits), SN.M (numeric with 1-10 digits before the decimal, optional sign, and
            optional decimal), or A (1 or more characters) </span>
        </el-form-item>
      </el-form>
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogAddVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmAddFormat">Add</el-button>
      </div>
    </el-dialog>
    <el-dialog :visible.sync="dialogDeleteVisible"
               :title="'Delete Format'">
      <el-form label-width="80px"
               label-position="left">
        <el-form-item>
          <span style="margin-bottom: 10px; display: block;"> Are you sure to delete the style named {{ formatName }}
          </span>
        </el-form-item>
      </el-form>
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogDeleteVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmDeleteFormat">Confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
// import Table from './components/Table'
import { updateParameter } from '@/api/parameterInfo'
import { getDerivedParameter, updateDerivedParameter } from '@/api/parameterDerivedInfo'
import { getParameter } from '@/api/parameterDistinctInfo'
import { getAcarsFormat, updateAcarsFormat, addAcarsFormat, deleteAcarsFormat } from '@/api/acarsFormat'
// import pLimit from 'p-limit';

export default {
  // components: { Table },
  data() {
    return {
      reportFormats: [],
      currentParameters: [],
      currentNoneTypeParameters: [],
      formatTypes: [],
      search: "",
      searchNoneType: "",

      loading: false,
      loadingImport: false,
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
    // 生成唯一编号的函数
    generateUniqueNumber(existingNumbers) {
      const existingSet = new Set(existingNumbers);
      let newNumber;

      do {
        // 生成以200开头的随机数
        const suffix = Math.floor(Math.random() * 10000).toString().padStart(5, '0');
        newNumber = '2' + suffix;
      } while (existingSet.has(newNumber));

      return newNumber;
    },

    // 该函数用于导入新数据时，判断文件格式以及增加修改建议、故障、进度等必要消息提示
    async importData() {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json'; // Limit to JSON format
      input.onchange = (event) => {
        const file = event.target.files[0];

        // Check file format
        if (file && file.type === "application/json") {
          const reader = new FileReader();
          reader.onload = async (e) => {
            try {
              const jsonData = JSON.parse(e.target.result);

              // Check required properties
              if (jsonData.parameters && jsonData.report_format_encodings) {
                // Confirmation popup
                const isConfirmed = confirm('Warning: This will change the current data. Do you confirm to import this data?');

                if (isConfirmed) {
                  this.loadingNoneType = true;
                  this.loadingImport = true;
                  try {
                    await this.handleImportData(jsonData);
                  } catch (error) {
                    this.$message.error('An error occurred while importing data:', error);
                  } finally {
                    this.loadingImport = false;
                    this.loadingNoneType = false;

                    this.$message({
                      message: 'Import successful!',
                      type: 'success'
                    });
                  }
                } else {
                  this.$message('User canceled the import.');
                }
              } else {
                this.$message('Invalid JSON data: The object must contain "parameters" and "report_format_encodings" properties!');
                console.error('Invalid JSON data: Missing required properties', jsonData);
              }
            } catch (error) {
              this.$message('Invalid JSON data, unable to import!');
              console.error('Invalid JSON data', error);
            }
          };
          reader.readAsText(file); // Read file content
        } else {
          this.$message('Please upload a valid JSON file!');
        }
      };
      input.click(); // Automatically trigger file input click
    },

    // 该函数用于导入新数据时，将原数据清除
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
      const currentFormats = formatsResponse.data; // 现在你可以在这里使用 currentFormats

      //Format表执行覆盖策略
      for (const currentFormat of currentFormats) {
        if (currentFormat.format_type !== null) {
          await deleteAcarsFormat(currentFormat.id)
        }
      };
      // 删除完成后，再进行新增操作
      const acarsUpdates = jsonData.report_format_encodings;
      for (const acarsUpdate of acarsUpdates) {
        await addAcarsFormat(acarsUpdate); // 返回新增的Promise以便后续处理
      };
      await addAcarsFormat({
        "format_type": "",
        "format_type_key": 200001
      });
    },

    async handleNoneTypeParameters(jsonData) {

      const parametersResponse = await getParameter({ project_id: this.$store.getters.project_id });
      const currentParameters = parametersResponse.data;

      let parameterUpdates = []
      let completedUpdates = 0

      for (const parameter of jsonData.parameters) {
        if (parameter.format_type) {
          const currentParameter = currentParameters.find(param => param.guid == parameter.guid);
          if (currentParameter) {
            parameterUpdates.push({
              id: currentParameter.id,
              format: parameter.format_type,
              format_type_key: parameter.format_type_key
            });
          }
        }
      }

      let totalUpdates = parameterUpdates.length
      for (const parameterUpdate of parameterUpdates) {
        await updateParameter(parameterUpdate); // 确保这是一个返回 Promise 的函数
        completedUpdates++;
        this.progress = (completedUpdates / totalUpdates) * 100; // 更新进度
      }
    },

    async handleImportData(jsonData) {

      this.handleDataClear()

      await this.handleImportAcars(jsonData);
      await this.handleNoneTypeParameters(jsonData);
      await this.fetchFormat();
      getParameter({
        project_id: this.$store.getters.project_id,
        page: this.currentPageNoneType,
        limit: this.pageSizeNoneType,
        format_type_key: 200001
      }).then((res) => {
        this.currentNoneTypeParameters = res.data
        this.totalNoneTypeNum = Number(res.total);
      });


      this.progress = 0;
    },

    // 该函数用于实现数据的导出
    async exportData() {
      let parametersForExport = []
      let formatsForExport = []
      await getParameter({
        project_id: this.$store.getters.project_id,
      }).then((res) => {
        parametersForExport = res.data.map(item => {
          // 初始化要返回的对象
          const result = {
            id: item.id,
            parameter_name: item.parameter_name,
            guid: item.guid,
          };
          // 根据 item.format_type 的值来决定 format_type 的处理
          if (item.format_type_key !== "200001") {
            // 在 this.reportFormats 中查找 id 等于 item.format_type 的对象
            const formatObject = this.reportFormats.find(format => format.format_type_key == item.format_type_key);
            // 如果找到，则将 format_type 属性设置为该对象的 format_type
            result.format_type = formatObject ? formatObject.format_type : null;
            result.format_type_key = item.format_type_key
          }
          return result; // 返回构造的对象
        });

        formatsForExport = this.reportFormats.map(item => {
          return {
            id: item.id,
            format_type: item.format_type,
            format_type_key: item.format_type_key,
          }
        })

        console.log("parametersForExport:", parametersForExport)

        const data = {
          parameters: parametersForExport,
          report_format_encodings: formatsForExport,
        };
        const jsonString = JSON.stringify(data, null, 2); // 格式化为 JSON 字符串

        const blob = new Blob([jsonString], { type: 'application/json' }); // 创建一个 Blob 对象
        const url = URL.createObjectURL(blob); // 创建 URL 对象
        const link = document.createElement('a'); // 创建隐藏链接
        link.href = url; // 设置链接的 href
        link.download = 'Parameter_Report_Formats.json'; // 设置下载的文件名

        document.body.appendChild(link); // 将链接添加到文档中
        link.click(); // 自动点击链接以下载文件
        document.body.removeChild(link); // 下载后移除链接
        URL.revokeObjectURL(url); // 释放 URL 对象
      });
    },

    // 验证函数（修改为同步版本）
    validateFormData() {
      const invalidChars = ['%', '\\', '/', ':', '*', '?', '"', '<', '>', '|'];
      // 现有验证逻辑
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

      // Validate min and max values (when applicable)
      if (this.showType !== 'NU') {
        const { min, max } = this.$store.getters.derivedParameters;
        if (min === '' || max === '') {
          return {
            isValid: false,
            message: 'Min and Max values cannot be empty'
          };
        }
      }

      // Validate display value translation fields
      if (this.showType === 'DDDNU' && this.$store.getters.derivedParameters.display_values) {
        const { translate_before, translate_after } = this.$store.getters.derivedParameters;
        if (translate_before === '' || translate_after === '') {
          return {
            isValid: false,
            message: 'Please select and set value translation'
          };
        }
      }


      // 新增：验证参数名称唯一性（同步检查）
      const newParameterName = this.$store.getters.derivedParameters.parameter_name;
      // 检查参数名称是否已存在
      if (this.$store.getters.derivedParameters.id == -1 && this.allParameterNames.includes(newParameterName)) {
        return {
          isValid: false,
          message: 'Parameter Name already exists. Please choose a different name.'
        };
      }

      // 检查是否包含任何不允许的字符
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
      getParameter({
        project_id: this.$store.getters.project_id,
        parameter_name: this.search,
        format_type_key: this.currentFormat.format_type_key
      }).then((res) => {
        this.currentParameters = res.data
        this.totalNum = Number(res.total)
      })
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
        const res = await getAcarsFormat({});
        this.reportFormats = res.data
          .filter(item => item.format_type)
          .sort((a, b) => {
            // 数字排序
            if (typeof a.format_type === 'number' && typeof b.format_type === 'number') {
              return a.format_type - b.format_type;
            }
            // 字符串排序
            if (typeof a.format_type === 'string' && typeof b.format_type === 'string') {
              return a.format_type.localeCompare(b.format_type);
            }
            // 不同类型排序（数字优先）
            return typeof a.format_type === 'number' ? -1 : 1;
          });
        this.totalNumFormat = this.reportFormats.length;
      } catch (error) {
        console.error("Error fetching ACARS format:", error);
      }
    },

    async confirmFormat() {
      try {
        // 1. 获取所有格式类型，检查是否存在重复
        const res = await getAcarsFormat({});
        this.formatTypes = res.data.map(item => item.format_type);

        // 2. 检查新输入的格式名称是否已存在
        if (this.formatTypes.includes(this.formatName)) {
          this.$message.warning('Format name already exists. Please choose a different name.');
          return; // 停止执行后续逻辑
        }

        // 3. 如果不存在重复，继续执行更新操作
        await updateAcarsFormat({
          "id": this.currentFormat.id,
          "format_type": this.formatName,
          "format_type_key": this.currentFormat.format_type_key
        });

        // 4. 更新成功后的处理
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
          message: `
        <div>Format Name: ${this.formatName}</div>
      `,
          type: 'success'
        });
      } catch (error) {
        console.error('Error updating format:', error);
        this.$message.error('Failed to update format. Please try again.');
      }
    },
    async confirmAddFormat() {
      try {
        // 1. 验证输入是否为空
        if (!this.formatNameAdd || this.formatNameAdd.trim() === '') {
          this.$message.error('Format Name cannot be empty');
          return;
        }

        // 2. 验证格式是否符合规则
        const formatPattern = /^(B\d{1,10}|H[A-Fa-f0-9]{1,40}|S?\d{1,10}(\.\d+)?|A.+)$/;
        if (!formatPattern.test(this.formatNameAdd)) {
          this.$message.error('Invalid format. Please follow the specified rules.');
          return;
        }

        // 3. 获取所有格式，检查名称是否已存在
        const res = await getAcarsFormat({});
        const formatNames = res.data.map(item => item.format_type);

        if (formatNames.includes(this.formatNameAdd.trim())) {
          this.$message.warning('Format name already exists. Please choose a different name.');
          return;
        }

        // 4. 获取已存在的编号并生成唯一编号
        const existingNumbers = res.data.map(item => item.format_type_key);
        const uniqueNumber = this.generateUniqueNumber(existingNumbers);

        // 5. 准备请求数据
        const formatData = {
          format_type_key: uniqueNumber,
          format_type: this.formatNameAdd.trim(),
          // 其他必要字段...
        };

        // 6. 调用API添加新格式
        await addAcarsFormat(formatData);

        // 7. 处理成功响应
        this.$message.success('Format added successfully');
        this.dialogAddVisible = false;
        this.formatNameAdd = '';
        this.fetchFormat(); // 刷新格式列表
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
          message: `
            <div>Format Name: ${this.formatName}</div>
          `,
          type: 'success'
        })
      }).catch(error => {
        // 7. 处理错误响应
        console.error('Error deleting format:', error);
        this.$message.error('Failed to delete format. Please try again.');
      });
    },
    async handleRowClick(row) {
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
    },

    async handleEdit(scope) {
      this.dialogVisible = true
      this.currentEditIndex = this.reportFormats.indexOf(scope);
      this.formatName = scope.format_type
    },

    async handleAdd() {
      this.dialogAddVisible = true
      // this.currentEditIndex = this.reportFormats.indexOf(scope);
      // this.formatName = scope.format_type
    },

    handleDelete(scope) {
      this.dialogDeleteVisible = true
      this.currentEditIndex = this.reportFormats.indexOf(scope);
      this.formatName = scope.format_type
    },

    handleSelectionChange(selection) {
      this.selectedRows = selection; // Store the selected rows
    },
    handleNoneTypeSelectionChange(selection) {
      this.selectedNoneTypeRows = selection; // Store the selected rows
    },

    handleRelatedToLibrary() {
      if (this.selectedRows.length > 0) {
        this.relatedToLibrary(this.selectedRows);
        this.search = ''
      } else {
        this.$message.warning('Please select at least one parameter to transfer.'); // Add warning if no selection
      }
    },
    handleLibraryToRelated() {
      if (this.selectedNoneTypeRows.length > 0) {
        // 如果有选中行，调用 libraryToRelated，并传入选中的行
        this.libraryToRelated(this.selectedNoneTypeRows);
        this.searchNoneType = ''
      } else {
        this.$message.warning('Please select at least one parameter to transfer.'); // 未选择的警告
      }
    },

    async relatedToLibrary(rows) {
      const items = Array.isArray(rows) ? rows : [rows];
      this.loading = true;
      this.loadingNoneType = true;

      try {
        const derivedGuids = new Set(this.derivedParameter);

        const tasks = items.map(item => {
          const globalGuid = item.global_guid;
          // 判断是否为派生参数（存在于 derivedParameter 中）
          const isDerived = derivedGuids.has(globalGuid);

          delete item.format_type;
          item.format_type_key = 200001; // 设置固定 format_type_key

          // 根据是否为派生参数选择更新方法
          return isDerived
            ? updateDerivedParameter(item) // 派生参数调用专用接口
            : updateParameter(item); // 普通参数调用原接口
        });

        await Promise.all(tasks); // 并发执行所有更新任务

      } catch (error) {
        console.error("更新参数失败:", error);
        this.$message.error("更新失败，请检查数据或网络"); // 可选：添加用户提示
      } finally {
        this.loading = false;
        this.loadingNoneType = false;
        this.fetchDataByPage(); // 刷新数据
      }
    },

    async libraryToRelated(rows) {
      if (this.currentFormat.id == null) {
        this.$message.warning('Please select the format type at first');
        return; // 提前返回，避免无效操作
      }

      const items = Array.isArray(rows) ? rows : [rows];
      console.log("items is:", items);

      this.loading = true;
      this.loadingNoneType = true;

      try {
        // 转换 derivedParameter 为 Set 集合，提升查询性能
        const derivedGuids = new Set(this.derivedParameter);

        // 分组处理：区分需要调用 updateParameter 和 updateDerivedParameter 的项
        const tasks = items.map(item => {
          const globalGuid = item.global_guid;

          // 判断 global_guid 是否存在于 derivedParameter 中
          const isDerived = derivedGuids.has(globalGuid);

          // 删除可能存在的旧格式类型（可选）
          delete item.format_type;

          // 设置 format_type_key
          item.format_type_key = this.currentFormat.format_type_key;

          // 根据判断结果选择不同的更新方法
          return isDerived
            ? updateDerivedParameter(item)
            : updateParameter(item);
        });

        // 并发执行所有任务
        await Promise.all(tasks);

      } catch (error) {
        console.error("Error updating parameters:", error);
        this.$message.error('更新失败，请检查网络或数据'); // 可选：添加用户友好的错误提示
      } finally {
        this.loading = false;
        this.loadingNoneType = false;
        this.fetchDataByPage(); // 刷新数据
      }
    }

  }
}
</script>
<style>
.collapse-panel-container {
  border: 1px solid #ccc;
  border-radius: 5px;
  /* padding: 10px; */
}

.container {
  padding: 0px;
}

h2 {
  margin: 0 0 0 0;
}

.pagination-container {
  width: 100%;
  /* 设置总宽度 */
  justify-content: flex-end;
  /* 将内容横向居右对齐 */
}

.pagination-col {
  display: flex;
  /* 使用 flex 布局 */
  justify-content: flex-end;
  /* 分页框居右对齐 */
}

.pageTail {
  display: flex;
  position: fixed;
  /* 使用 fixed 而不是 absolute */
  background-color: white;
  bottom: 0;
  /* 使框固定在底部 */
  padding: 1vh;
  /* 可以根据需要调节内边距 */
  width: 100%;
  /* 100% 宽度 */
  height: 7vh;
  /* 固定高度，可以根据需要调整 */
  z-index: 100;
  /* 确保在其他元素之上 */
  border-top: 1px solid #ddd;
  /* 上边框样式 */
  box-sizing: border-box;
  /* 确保 padding 和 border 包含在总高度内 */
}

.tableBottom {
  margin-top: -1px;
  padding: 5px;
  background: #fff;
  border: 1.2px solid #EBEEF5;
  position: relative;
}
</style>
