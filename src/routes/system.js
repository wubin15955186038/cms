export default [
  {
    method: 'put',
    path: '/accounts/refresh/role/allows',
    action: require('../actions/system').default.refreshRoleAllows,
    oauth: false,
  },
  {
    method: 'put',
    path: '/accounts/refresh/allows',
    action: require('../actions/system').default.refreshAllows,
    oauth: false,
  },
  {
    method: 'put',
    path: '/accounts/refresh/role',
    action: require('../actions/system').default.refreshRole,
    oauth: false,
  },
  {
    method: 'put',
    path: '/accounts/refresh/pwd',
    action: require('../actions/system').default.refreshPwd,
    oauth: false,
  },
  {
    method: 'put',
    path: '/accounts/change_pwd',
    action: require('../actions/system').default.changePwd,
    oauth: true,
  },
  {
    method: 'get',
    path: '/accounts/userinfo',
    action: require('../actions/user').default.getUserInfo,
    oauth: true,
  },
];
