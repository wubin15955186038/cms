import _ from 'underscore';
import mongoose from 'mongoose';
import config from '../../config';

mongoose.set('useCreateIndex', true);

/*
const dbs = config.mongodb && config.mongodb.uri ? 
  { 'default' : config.mongodb } : config.mongodb;

const connects = 
  _.keys(dbs).reduce((connects, db) => {
    connects[ db ] = {
      model() {}
    };
    return connects;
  }, {});
*/  

const connects = 
  (config.mongodb || []).reduce((connects, { alias }) => {
    connects[ alias ] = {
      model() {}
    };
    return connects;
  }, {});

export default {
  async connect({ alias = 'default', uri, user, password, poolSize, replset = '' }) {
    connects[ alias ] = await mongoose.createConnection(uri, {
      user: user,
      pass: password,
      poolSize: poolSize,
      replset: replset,
      useNewUrlParser: true
    });

    /*
    for (const db in dbs) {
      const uri = dbs[db];
      connects[db] = await mongoose.connect(uri.uri, {
        user: uri.user,
        pass: uri.password,
        poolSize: uri.poolSize,
        useNewUrlParser: true
      });

      console.log(`mongodb connect to ${uri.uri} success`);
    }  
    */
  },
  async disconnect() {
    mongoose.disconnect();
  },
  getConnect({ alias = 'default' } = {}) {
    return connects[ alias ];
  }
};
