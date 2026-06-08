
{% extends '../../../layouts/index.swig' %}
{% block body %}

<css src="../../../vendors/frozenui/dist/css/frozen.css" chunk="vendor" cache="true" compile="false"></css> 
<css src="./app.pcss"></css> 

<js src="vue" chunk="vendor" cache="true"></js>
<js src="vue-router" chunk="vendor" cache="true"></js> 
<js src="vuex" chunk="vendor" cache="true"></js> 
<js src="axios" chunk="vendor" cache="true"></js> 
<js src="vue" chunk="vendor" cache="true"></js>
<js src="./app.js" cache="auto" includes="./" excludes="./views"></js>  

{% if __SSR__ %}
  {% autoescape %}{{ __HTML__ }}{% endautoescape %}
  <script type="text/javascript">
    window.__SSR__ = true;
    window.__STATE__ = {% autoescape %}{{ __STATE__ }}{% endautoescape %};
    window.__SHARE__ = {% autoescape %}{{ __SHARE__ }}{% endautoescape %};
  </script>
{% else %}
  <div id="app">
  </div>
{% endif %}

{% endblock %}
 