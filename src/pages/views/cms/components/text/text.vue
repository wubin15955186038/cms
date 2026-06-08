<template>
  <div>
    <el-input v-model="data.value" :type="data.subtype || 'text'" :rows="data.rows || 5" placeholder="请输入内容">
      <template slot="prepend" v-if="data.prepend">
        {{ data.prepend }}
      </template>
      <template slot="append" v-if="data.append">
        {{ data.append }}
      </template>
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
