<template>
  <div>
    <el-date-picker
      v-model="data.value"
      :type="data.subtype || 'date'"
      placeholder="选择日期">
    </el-date-picker>
  </div>  
</template>

<style lang='postcss' scoped> 
  .el-date-editor.el-input, .el-date-editor.el-input__inner {
    width: 100%;
  }
</style>

<script>

export default {
  props: [ 'data' ],
};
</script>
