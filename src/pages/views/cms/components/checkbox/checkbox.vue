<template>
  <div>
    <el-checkbox-group 
      v-model="data.value"
      @change="onChange"
    >
      <el-checkbox v-for="option in data.options" :label="option.value" :key="option.value">{{ option.label }}</el-checkbox>
    </el-checkbox-group>
  </div>  
</template>

<style lang='postcss' scoped> 

</style>

<script>
export default {
  props: [ 'data' ],
  methods: {
    onChange(select) {
      console.dir(select);
    }
  }
};
</script>
