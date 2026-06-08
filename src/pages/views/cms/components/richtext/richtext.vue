<template>
  <div>
    <div class="kind-editor">
      <editor ref="editor" id="editor_id" height="600px" width="100%" :content.sync="data.value"
              :afterChange="afterChange()"
              pluginsPath="../../../vendors/kindeditor/plugins/"
              :loadStyleMode="false"
              @on-content-change="onContentChange"></editor>
      <input type="file" class="img-icon" accept="image/png,image/gif,image/jpeg" @change="choosePicture"/>
    </div>
  </div>
</template>

<style lang='postcss' scoped> 
  .kind-editor {
    position: relative;
  }
  .img-icon {
    position: absolute;
    top: 3px;
    left: 561px;
    display: block;
    width: 22px;
    height: 22px;
    cursor: pointer;
    opacity: 0;
  }
</style>

<script>
import http from '../../../../../helpers/http';
export default {
  props: [ 'data' ],
  methods: {
    afterChange () {
    },
    onContentChange (val) {
      this.data.value = val;
    },
    // 图片上传
    async uploadFile(imgFile) {
      let formData = new FormData();
      formData.append('file', imgFile);
      try {
        const { data } = await http({
          method: 'post',
          url: '/form/upload',
          params: {
            secure: this.data.secure
          },
          data: formData,
          contentType: false,
        });

        return this.data.secure ? `/download?id=${data._id}` : `/download${data.path}`;
      } catch ({ err_code, err_desc }) {
        this.showLoading = false;
        alert(err_desc);
      }
    },
    async choosePicture (e) {
      let imgFile = e.target.files[0];
      let picUrl = await this.uploadFile(imgFile);
      // 把图片插入到对应的位置
      const editor = this.$refs.editor;
      editor.editor.insertHtml(`<img src="${picUrl}" />`);
    },
  }
};
</script>
