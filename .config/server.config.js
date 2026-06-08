module.exports = {
  administrator: {
    uid: 'admin',
    pwd: 'abcd@1234'
  },
  acl: {
    alias: 'gt-ums',
    prefix: 'ums_acl_',
  },
  mongodb: [
    {
      alias: 'gt-ums',
      uri: 'mongodb://172.50.1.210:27017,172.50.1.211:27017,172.50.1.212:27017/gt-ums',
      user: 'gt-ums',
      password: 'abcd@1234',
      poolSize: 2,
      replset: { rs_name: 'myset'},
      session: {
        secret: 'abcd@1234',
        maxAge: 2 * 60 * 60 * 1000
      }
    },
    {
      alias: 'gt-nfs',
      uri: 'mongodb://172.50.1.210:27017,172.50.1.211:27017,172.50.1.212:27017/gt-nfs',
      user: 'gt-nfs',
      password: 'abcd@1234',
      poolSize: 2,
      replset: { rs_name: 'myset'},
    },
    {
      alias: 'gt-msg',
      uri: 'mongodb://172.50.1.210:27017,172.50.1.211:27017,172.50.1.212:27017/gt-msg',
      user: 'gt-msg',
      password: 'abcd@1234',
      poolSize: 2,
      replset: { rs_name: 'myset'},
    },
    {
      alias: 'ri-oauth',
      uri: 'mongodb://172.50.1.210:27017,172.50.1.211:27017,172.50.1.212:27017/ri-oauth',
      user: 'ri-oauth',
      password: 'abcd@1234',
      poolSize: 2,
      replset: { rs_name: 'myset'},
    },
    {
      alias: 'ri-business',
      uri: 'mongodb://172.50.1.210:27017,172.50.1.211:27017,172.50.1.212:27017/ri-business',
      user: 'ri-business', 
      password: 'abcd@1234',
      poolSize: 2,
      replset: { rs_name: 'myset'},
    },
  ],
  GTUMSHost: 'http://127.0.0.1:3056',
  GTNFSHost: 'http://127.0.0.1:3058',
};
