export default [
  {
    path: '/h5',
    children: [
      {
        method: 'post',
        path: '/build',
        action: require('../actions/package').default.h5.build,
        oauth: false,
      },
      {
        path: '/find',
        action: require('../actions/package').default.h5.find,
        oauth: false,
      },
    ],
  }
];
