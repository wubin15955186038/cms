# 极盛前端脚手架

## 1、安装

1. git@172.50.1.11:GT-FE/gt-skeleton.git获取源码，develop分支
2. 安装并使用Node8，建议通过NVM切换至Node8
3. 进入工程目录npm install，如安装缓慢，建议使用淘宝镜像或安装cnpm服务
4. npm run dev启动工程
5. 浏览器打开http://localhost:3000/

## 2、插件安装
### 2-1、VSC插件
1. Debugger for Chrome
2. EditorConfig for VS Code
3. ESLint
4. PostCSS syntax
5. Swig
6. vscode-icons

### 2-1、VSC配置
VSC首选项->设置

1. 增加Swig文件关联

   >"files.associations": {
   >
   >​        "*.swig": "html"
   >
   > }

2. 增加PostCSS文件关联

   > "files.associations": {
   >
   > ​        "*.pcss": "postcss",
   >
   > ​        "*.css": "postcss"
   >
   > }


3. 修改IDE编辑字符（可根据个人情况配置）

    >"editor.wordSeparators": "`~!@#%^&*()-=+[{]}\\|;:'\",.<>/?",


## 3、技术选型
1. ES7前后端同构
2. Node8 + Koa2
3. Swig模板引擎
4. PostCSS预处理器
5. Bootstrap CSS框架
6. jquery-1.11.3，支持IE8

## 4、兼容性要求
需兼至IE8+、Chrome、FireFox、Safari、360浏览器、搜狗浏览器等主流浏览器

## 5、相关资料
VUE: https://cn.vuejs.org/
FROZENUI: http://frozenui.github.io/
POSTCSS: https://postcss.org/
ES6: http://es6.ruanyifeng.com/





