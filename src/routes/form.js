export default [
  {
    method: 'all',
    path: '/find',
    action: require('../actions/form').default.find,
  },
  {
    method: 'get',
    path: '/alias',
    action: require('../actions/form').default.alias,
    oauth: false,
  },
  {
    method: 'get',
    path: '/count',
    action: require('../actions/form').default.count,
  },
  {
    method: 'post',
    path: '/aggregate',
    action: require('../actions/form').default.aggregate
  },
  {
    method: 'post',
    path: '/create',
    action: require('../actions/form').default.create,
  },
  {
    method: 'post',
    path: '/update',
    action: require('../actions/form').default.update,
  },
  {
    method: 'post',
    path: '/remove',
    action: require('../actions/form').default.remove,
  },
  {
    method: 'post',
    path: '/import',
    action: require('../actions/form').default.import,
  },
  {
    method: 'post',
    path: '/export',
    action: require('../actions/form').default.export,
  },
  {
    method: 'post',
    path: '/upload',
    action: require('../actions/form').default.upload,
  },
  {
    method: 'post',
    path: '/hook',
    action: require('../actions/form').default.hook,
  }
];
