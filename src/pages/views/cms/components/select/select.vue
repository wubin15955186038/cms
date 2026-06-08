<template>
  <div>
    <el-select 
    v-model="data.value" 
    :multiple="data.subtype" 
    :clearable="data.clearable || false"
    @change="onChange"
    @clear="onClear"
    placeholder="请选择" 
    >
      <el-option
        v-for="option in data.options"
        :key="option.value"
        :label="option.label"
        :value="option.value">
      </el-option>
    </el-select>
  </div>  
</template>

<style lang='postcss'> 
  .el-select {
    width: 100%;
  }
</style>

<script>
export default {
  props: [ 'data' ],
  methods: {
    onChange(select) {
      this.$emit('change', select);
    },
    onClear() {
      this.$emit('clear');
    }
  }
};
</script>
