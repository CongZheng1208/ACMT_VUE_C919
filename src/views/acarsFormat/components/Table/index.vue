<!-- <template>
  <div>
    <el-table
      :data="tableData" style="width: 100%;">
      <el-table-column
        label="Date"
        prop="date">
      </el-table-column>
      <el-table-column
        label="Name"
        prop="name">
      </el-table-column>
      <el-table-column
        align="right">
        <template slot="header" slot-scope="scope">
          <el-button @click="dialogFormVisible=true" type="primary">New Format</el-button>
        </template>
        <template slot-scope="scope">
          <el-button
            size="mini"
            @click="handleEdit(scope.$index, scope.row)">Edit</el-button>
          <el-button
            size="mini"
            type="danger"
            @click="handleDelete(scope.$index, scope.row)">Delete</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog title="Create New Report Parameter Format" :visible.sync="dialogFormVisible">
      <el-form :model="form">
        <el-form-item label="Encoding Format String" :label-width="formLabelWidth">
          <el-input v-model="form.name" autocomplete="off"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="dialogFormVisible = false">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
export default {
  data() {
      return {
        tableData: [{
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        }, {
          date: '2016-05-04',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1517 弄'
        }, {
          date: '2016-05-01',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1519 弄'
        }, {
          date: '2016-05-03',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1516 弄'
        }],
        dialogFormVisible: false,
        form: {
          name: '',
          region: '',
          date1: '',
          date2: '',
          delivery: false,
          type: [],
          resource: '',
          desc: ''
        },
        formLabelWidth: '200px'
      }
    },
    methods: {
      handleEdit(index, row) {
        console.log(index, row);
      },
      handleDelete(index, row) {
        console.log(index, row);
      }
    }
}
</script>
<style>

</style> -->

<!-- <template>
  <div>
    <h2>Source Table</h2>
    <table>
      <tbody>
        <tr v-for="(item, index) in sourceItems" :key="index" draggable @dragstart="dragStart(item, index)">
          <td>{{ item.name }}</td>
        </tr>
      </tbody>
    </table>

    <h2>Destination Table</h2>
    <table @dragover.prevent @drop="dropItem" @dragenter="dragEnter" @dragleave="dragLeave" ref="destinationTable">
      <tbody>
        <tr v-for="(item, index) in destinationItems" :key="index">
          <td>{{ item.name }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
export default {
  data() {
    return {
      sourceItems: [
        { name: 'Item 1' },
        { name: 'Item 2' },
        { name: 'Item 3' }
      ],
      destinationItems: [],
      isDraggingOver: false
    };
  },
  methods: {
    dragStart(item, index) {
      event.dataTransfer.setData('text/plain', index);
    },
    dropItem(event) {
      event.preventDefault();
      const index = event.dataTransfer.getData('text/plain');
      const item = this.sourceItems[index];
      this.sourceItems.splice(index, 1);
      this.destinationItems.push(item);
      this.isDraggingOver = false;
    },
    dragEnter(event) {
      event.preventDefault();
      this.isDraggingOver = true;
    },
    dragLeave(event) {
      event.preventDefault();
      this.isDraggingOver = false;
    }
  }
};
</script>

<style scoped>
.drag-over {
  border: 2px dashed #000;
}
</style> -->

<template>
  <div>
    <h2 text-orange-300 text-sm>Data Formats</h2>
    <div>HaHa</div>
    <table>
      <thead>
        <tr>
          <th>Format</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(format, index) in dataFormats" :key="index">
          <td><input v-model="format.name" type="text"></td>
          <td>
            <button @click="removeFormat(index)">Remove</button>
          </td>
        </tr>
        <tr>
          <td><input v-model="newFormat.name" type="text"></td>
          <td>
            <button @click="addNewFormat">Add Format</button>
          </td>
        </tr>
      </tbody>
    </table>

    <h2>Parameters</h2>
    <table>
      <thead>
        <tr>
          <th>Parameter</th>
          <th>
            <label for="formatFilter">Format</label>
            <select id="formatFilter" v-model="selectedFormat">
              <option value="">All Formats</option>
              <option v-for="(format, index) in dataFormats" :key="index" :value="format.name">{{ format.name }}</option>
            </select>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(parameter, index) in filteredParameters" :key="index">
          <td>{{ parameter.name }}</td>
          <td>{{ parameter.format }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import { MessageBox } from 'element-ui'

export default {
  data() {
    return {
      dataFormats: [
        { name: 'JSON' },
        { name: 'XML' },
        { name: 'CSV' }
      ],
      newFormat: { name: '' },
      parameters: [
        { name: 'Parameter 1', format: 'JSON' },
        { name: 'Parameter 2', format: 'XML' },
        { name: 'Parameter 3', format: 'CSV' }
      ],
      selectedFormat: ''
    }
  },
  computed: {
    // Filtered parameters based on the selected format
    filteredParameters() {
      if (!this.selectedFormat) {
        return this.parameters // If no format selected, return all parameters
      } else {
        return this.parameters.filter(parameter => parameter.format === this.selectedFormat)
      }
    }
  },
  methods: {
    removeFormat(index) {
      this.dataFormats.splice(index, 1)
    },
    addNewFormat() {
      if (this.newFormat.name) {
        if (!this.dataFormats.some(format => format.name === this.newFormat.name)) {
          this.dataFormats.push({ name: this.newFormat.name })
          this.newFormat.name = ''
        } else {
          MessageBox.alert('This format already exists!')
        }
      }
    }
  }
}
</script>

<style scoped>
table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

th {
  background-color: #f2f2f2;
}
</style>
