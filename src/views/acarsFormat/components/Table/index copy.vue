<template>
  <div>
    <h2 text-orange-300 text-sm>Data Formats</h2>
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
