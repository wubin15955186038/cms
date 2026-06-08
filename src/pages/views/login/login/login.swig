{% extends '../../../layouts/index.swig' %}

{% block body %}
<css src="../../../vendors/AdminLTE-2.4.3/bower_components/bootstrap/dist/css/bootstrap.min.css" chunk="vendor" compile="false" cache="true"></css>
<css src="../../../vendors/AdminLTE-2.4.3/bower_components/font-awesome/css/font-awesome.min.css" chunk="vendor" compile="false" cache="true"></css>
<css src="../../../vendors/AdminLTE-2.4.3/bower_components/Ionicons/css/ionicons.min.css" chunk="vendor" compile="false" cache="true"></css>
<css src="../../../vendors/AdminLTE-2.4.3/dist/css/AdminLTE.min.css" chunk="vendor" compile="false" cache="true"></css>
<css src="../../../vendors/AdminLTE-2.4.3/plugins/iCheck/square/blue.css" chunk="vendor" compile="false" cache="true"></css>

<js src="../../../vendors/AdminLTE-2.4.3/bower_components/jquery/dist/jquery.min.js" chunk="vendor" compile="false" cache="true"></js>
<js src="../../../vendors/AdminLTE-2.4.3/bower_components/bootstrap/dist/js/bootstrap.min.js" chunk="vendor" compile="false" cache="true"></js>
<js src="../../../vendors/AdminLTE-2.4.3/plugins/iCheck/icheck.min.js" chunk="vendor" compile="false" cache="true"></js>

<css src="./login.pcss"></css>
<js src="./login.js"></js>

<body ontouchstart="" class="hold-transition login-page"> 
  <div class="hold-transition login-page">
    <div class="login-box">
      <div class="login-logo">
        <a href="#"><b></b>UMS</a>
      </div>
      <!-- /.login-logo -->
      <div class="login-box-body">
        <p class="login-box-msg">欢迎使用UMS系统</p>

        <form action="../../index2.html" method="post">
          <div class="form-group has-feedback">
            <input id="username" type="text" class="form-control" placeholder="用户名">
            <span class="glyphicon glyphicon-user form-control-feedback"></span>
          </div>
          <div class="form-group has-feedback">
            <input id="password" type="password" class="form-control" placeholder="密码">
            <span class="glyphicon glyphicon-lock form-control-feedback"></span>
          </div>
          <div class="form-group has-feedback g-verify">
            <input id="captcha" type="text" class="form-control" placeholder="验证码">
            <img id="captcha-img" width="200px" height="34px" />
          </div>
          <p id="error" class="error-tip" >
            <i class="error-icon"></i><span class="msg"></span>
          </p>
          <div class="row">
            <div class="col-xs-12">
              <button id="submit" type="button" class="btn btn-primary btn-block btn-flat">登录</button>
            </div>
            <!-- <div>newtest</div> -->
            <!-- /.col -->
          </div>
        </form>
      </div>
      <!-- /.login-box-body -->
    </div>
  </div>
</body>

{% endblock %}
