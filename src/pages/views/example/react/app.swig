
{% extends '../../../layouts/index.swig' %}
{% block body %}

<css src="../../../vendors/frozenui/dist/css/frozen.css" chunk="vendor" cache="true" compile="false"></css> 
<css src="./app.pcss"></css> 

<js src="react" chunk="vendor" cache="true"></js>
<js src="react-dom" chunk="vendor" cache="true"></js> 
<js src="react-router-dom" chunk="vendor" cache="true"></js> 
<js src="./app.js"></js>  

<div id="app">
  123
</div>

{% endblock %}
 