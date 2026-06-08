export default [
  {
    path: '/test',
    title: 'TEST',
    view: '/pages/views/example/test/test.swig'
  },
  {
    path: '/cookie',
    title: 'cookie',
    view: '/pages/views/example/cookie/cookie.swig'
  },
  {
    path: '/cookie/set',
    action: require('../actions/example/cookie').default.set,
  },
  {
    path: '/cookie/get',
    action: require('../actions/example/cookie').default.get,
  },
  {
    path: '/sa.gif',
    title: 'TEST',
    action: require('../actions/example/dot').default.index,
  },
  {
    path: '/demo',
    title: 'DEMO',
    view: '/pages/views/example/demo/demo.swig'
  },
  {
    path: '/db',
    title: 'DEMO',
    action: require('../actions/example/db').default.test,
  },
  {
    path: '/vue*',
    action: require('../actions/example/vue').default.index,
    title: 'VUE',
    view: '/pages/views/example/vue/app.swig',
    entry: {
      ssr: 'vue', // ssr = 'vue'时启用SSR；注释此配置，不启用SSR
      path: '/pages/views/example/vue/app.js'
    }
  },
  {
    path: '/react*',
    action: require('../actions/example/react').default.index,
    title: 'REACT',
    view: '/pages/views/example/react/app.swig'
  },
];
