{% extends '../../layouts/index.swig' %}

{% block body %}

<!-- https://github.com/almasaeed2010/AdminLTE -->
<!-- Bootstrap 3.3.7 -->
<css src="../../vendors/AdminLTE-2.4.3/bower_components/bootstrap/dist/css/bootstrap.min.css" chunk="vendor" compile="false" cache="true"></css>
<!-- Font Awesome -->
<css src="../../vendors/AdminLTE-2.4.3/bower_components/font-awesome/css/font-awesome.min.css" chunk="vendor" compile="false" cache="true"></css>
<!-- Ionicons -->
<css src="../../vendors/AdminLTE-2.4.3/bower_components/Ionicons/css/ionicons.min.css" chunk="vendor" compile="false" cache="true"></css>
<!-- Theme style -->
<css src="../../vendors/AdminLTE-2.4.3/dist/css/AdminLTE.min.css" chunk="vendor" compile="false" cache="true"></css>
<!-- AdminLTE Skins. Choose a skin from the css/skins
      folder instead of downloading all of them to reduce the load. -->
<css src="../../vendors/AdminLTE-2.4.3/dist/css/skins/_all-skins.min.css" chunk="vendor" compile="false" cache="true"></css>
<!-- Morris chart -->
<css src="../../vendors/AdminLTE-2.4.3/bower_components/morris.js/morris.css" chunk="vendor" compile="false" cache="true"></css>
<!-- jvectormap -->
<css src="../../vendors/AdminLTE-2.4.3/bower_components/jvectormap/jquery-jvectormap.css" chunk="vendor" compile="false" cache="true"></css>
<!-- Date Picker -->
<css src="../../vendors/AdminLTE-2.4.3/bower_components/bootstrap-datepicker/dist/css/bootstrap-datepicker.min.css" chunk="vendor" compile="false" cache="true"></css>
<!-- Daterange picker -->
<css src="../../vendors/AdminLTE-2.4.3/bower_components/bootstrap-daterangepicker/daterangepicker.css" chunk="vendor" compile="false" cache="true"></css>
<!-- bootstrap wysihtml5 - text editor -->
<css src="../../vendors/AdminLTE-2.4.3/plugins/bootstrap-wysihtml5/bootstrap3-wysihtml5.min.css" chunk="vendor" compile="false" cache="true"></css>
<!-- DataTables -->
<css src="../../vendors/AdminLTE-2.4.3/bower_components/datatables.net-bs/css/dataTables.bootstrap.min.css" chunk="vendor" compile="false" cache="true"></css>

<!-- ElementUI -->
<css src="../../vendors/element-ui/lib/theme-chalk/index.css" chunk="vendor" compile="false" cache="true"></css>

<!-- jQuery 3 -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/jquery/dist/jquery.min.js" chunk="vendor" compile="false" cache="true"></js>
<!-- jQuery UI 1.11.4 -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/jquery-ui/jquery-ui.min.js" chunk="vendor" compile="false" cache="true"></js>

<!-- Bootstrap 3.3.7 -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/bootstrap/dist/js/bootstrap.min.js" chunk="vendor" compile="false" cache="true"></js>
<!-- Morris.js charts -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/raphael/raphael.min.js" chunk="vendor" compile="false" cache="true"></js>
<js src="../../vendors/AdminLTE-2.4.3/bower_components/morris.js/morris.min.js" chunk="vendor" compile="false" cache="true"></js>
<!-- jvectormap -->
<js src="../../vendors/AdminLTE-2.4.3/plugins/jvectormap/jquery-jvectormap-1.2.2.min.js" chunk="vendor" compile="false" cache="true"></js>
<js src="../../vendors/AdminLTE-2.4.3/plugins/jvectormap/jquery-jvectormap-world-mill-en.js" chunk="vendor" compile="false" cache="true"></js>
<!-- jQuery Knob Chart -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/jquery-knob/dist/jquery.knob.min.js" chunk="vendor" compile="false" cache="true"></js>
<!-- daterangepicker -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/moment/min/moment.min.js" chunk="vendor" compile="false" cache="true"></js>
<js src="../../vendors/AdminLTE-2.4.3/bower_components/bootstrap-daterangepicker/daterangepicker.js" chunk="vendor" compile="false" cache="true"></js>
<!-- datepicker -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/bootstrap-datepicker/dist/js/bootstrap-datepicker.min.js" chunk="vendor" compile="false" cache="true"></js>
<!-- Slimscroll -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/jquery-slimscroll/jquery.slimscroll.min.js" chunk="vendor" compile="false" cache="true"></js>
<!-- FastClick -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/fastclick/lib/fastclick.js" chunk="vendor" compile="false" cache="true"></js>
<!-- AdminLTE App -->
<js src="../../vendors/AdminLTE-2.4.3/dist/js/adminlte.min.js" chunk="vendor" compile="false" cache="true"></js>
<!-- DataTables -->
<js src="../../vendors/AdminLTE-2.4.3/bower_components/datatables.net/js/jquery.dataTables.min.js" chunk="vendor" compile="false" cache="true"></js>
<js src="../../vendors/AdminLTE-2.4.3/bower_components/datatables.net-bs/js/dataTables.bootstrap.min.js" chunk="vendor" compile="false" cache="true"></js>
<!-- kindeditor -->
<css src="../../vendors/kindeditor/themes/default/default.css" chunk="vendor" compile="false" cache="true"></css>
<js src="../../vendors/kindeditor/kindeditor-all-min.js" chunk="vendor" compile="false" cache="true"></js>
<js src="../../vendors/kindeditor/lang/zh-CN.js" chunk="vendor" compile="false" cache="true"></js>
<!-- Swig -->
<js src="../../vendors/swig-2.0.0/swig.min.js" chunk="vendor" compile="false" cache="true"></js>

<!-- app -->
<js src="vue" chunk="vendor" cache="true"></js>
<js src="vue-router" chunk="vendor" cache="true"></js> 
<js src="vuex" chunk="vendor" cache="true"></js> 
<js src="element-ui" chunk="vendor" cache="true"></js> 
<js src="axios" chunk="vendor" cache="true"></js> 
<css src="./app.pcss"></css> 
<js src="./app.js" cache="auto" includes="./" excludes="./views"></js>  

<body ontouchstart="" class="hold-transition skin-blue sidebar-mini"> 
  <div id="app"></div>
</body>  
{% endblock %}

{% block script %}
<!-- Resolve conflict in jQuery UI tooltip with Bootstrap tooltip -->
<script>
  $.widget.bridge('uibutton', $.ui.button);
</script>  
{% endblock %}
