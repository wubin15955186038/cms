
export default [
  {
    path: '/login',
    children: require('./login').default,
  },
  {
    path: '/form',
    children: require('./form').default,
  },
  {
    path: '/system',
    children: require('./system').default,
  },
  {
    path: '/package',
    children: require('./package').default,
  },
  {
    path: '/*',
    view: '/pages/views/cms/app.swig',
    entry: {
      //ssr: 'vue', // ssr = 'vue'时启用SSR；注释此配置，不启用SSR
      path: '/pages/views/cms/app.js'
    }
  },
].reduce((routes, route) => {
  const iterator = (routes, parent, route) => {
    const path = `${parent}${route.path}`;

    for (const child of route.children || []) {
      iterator(routes, path, child);
    }
 
    if (route.view || route.action || route.proxy) {
      routes.push({ ...route, path });
    }

    return routes;
  };

  return iterator(routes, '', route);
}, []);
