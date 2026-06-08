<template>
  <div>
    <el-input
      type="textarea"
      rows="5"
      placeholder="请输入内容"
      v-model="data.value">
    </el-input>
  </div>  
</template>

<style lang='postcss' scoped> 

</style>

<script>

export default {
  props: [ 'data' ],
};
</script>
