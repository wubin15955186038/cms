<template>
  <el-upload
    class="upload-demo"
    :action="'/form/upload?secure=' + data.secure"
    :on-preview="onPreview"
    :before-upload="beforeUpload"
    :on-success="onSuccess"
    :on-error="onError"
    :before-remove="beforeRemove"
    :on-remove="onRemove"
    multiple
    :limit="3"
    :on-exceed="onExceed"
    :file-list="data.value || []">
    <el-button size="small" type="primary">点击上传</el-button>
    <!-- <div slot="tip" class="el-upload__tip">只能上传tar文件，且不超过100MB</div> -->
  </el-upload> 
</template>

<style lang='postcss' > 
  input[type=file] {
    display: none;
  }
</style>

<script>
import { getData } from '../../../../helpers/utils'; 
import config from '../../../../../../config';

export default {
  props: [ 'data' ],
  methods: {
    onPreview(file) {
      window.open(this.data.secure ? `/download?id=${file.id}` : `/download${file.path}`);
    },
    beforeUpload(file) {
      //console.log(file);
    },
    onSuccess(response, file, fileList) {
      const newfile = getData(file, 'response.data');

      Object.assign(fileList[fileList.length - 1], newfile);

      this.data.value = (this.data.value || []);
      this.data.value.push({
        id: newfile._id,
        name: newfile.name,
        path: newfile.path,
        url: this.data.secure ? `/download?id=${file._id}` : `/download${file.path}`,
        size: newfile.size || 0,
      });
    },
    onError(err, file, fileList) {
      this.$notify.error({
        title: '错误',
        message: '上传失败'
      });
    },
    beforeRemove(file, fileList) {
      return this.$confirm(`确定移除 ${ file.name }？`);
    },
    onRemove(file, fileList) {
      this.data.value = fileList;
    },
    onExceed(files, fileList) {
      //this.$message.warning(`当前限制选择 3 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + fileList.length} 个文件`);
    }
  }
};
</script>
