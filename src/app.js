(async () => {
  process.env.DEBUG = 'APP';
  // const debug = require('debug')('APP');

  await (require('./startups/mongodb').default)();
  await (require('./startups/form').default)();
  await (require('./startups/acl').default)();

  console.log('startup init success');

  const Koa = require('koa');
  const body = require('koa-body');
  const stetic = require('koa-static');
  const mount = require('koa-mount');
  const compress = require('koa-compress');
  const router = require('./loaders/router').default;
  const monitor = require('./middlewares/monitor').default;
  const cache = require('./middlewares/cache').default;
  const render = require('./middlewares/render').default;
  const loader = require('./middlewares/loader').default;
  const logger = require('./middlewares/logger').default;
  const session = require('./middlewares/session').default;
  const oauth = require('./middlewares/oauth').default;
  const config = require('../config');

  console.log('app config:', config);

  const app = new Koa;
  
  app.use(monitor);
  app.use(body({
    multipart: true,
    formidable: {
      maxFileSize: config.upload.maxFileSize
    }
  }));
  app.use(compress());
  app.use(cache);
  app.use(loader);
  app.use(render());
  app.use(logger);
  app.use(mount(`${config.baseUrl || '/'}`, stetic(__dirname + '/pages')));
  app.use(session(app));
  app.use(oauth);
  app.use(router.routes(), router.allowedMethods());

  console.log('app init success');

  app.listen(config.port);

  console.log(`server started at: ${(new Date)}`);
  console.log(`current env is: ${config.env}, port: ${config.port}`);
})();
