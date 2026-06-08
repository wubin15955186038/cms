export default [
  {
    path: '/',
    title: '登录',
    view: '/pages/views/login/login/login.swig',
    oauth: false,
  },
  {
    method: 'post',
    path: '/login',
    action: require('../actions/login').default.login,
    oauth: false,
  },
  {
    method: 'post',
    path: '/logout',
    action: require('../actions/login').default.logout,
    oauth: false,
  },
  {
    path: '/captcha',
    action: require('../actions/login').default.captcha,
    oauth: false,
  },
  {
    path: '/userinfo',
    action: require('../actions/login').default.userinfo,
    oauth: false,
  },
  {
    path: '/menus',
    action: require('../actions/login').default.menus,
    oauth: false,
  }
];
