
{% extends '../../../layouts/index.swig' %}
{% block body %}

<css src="./demo.pcss"></css> 
<js src="./demo.js"></js> 

<div style="position: relative;background: url(./demo.jpg) no-repeat;width: 375px; height: 600px;background-size: 375px 600px;">
  <div style="position: absolute; width: 200px; height: 30px; background-color: rgba(255, 0,0, 0.8); top: 75%; left: 50%; margin-left: -100px; margin-top: -15px;text-align: center;font-size:30px;">123</div>
</div>

{% endblock %}
