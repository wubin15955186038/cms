import mongodb from '../../src/helpers/mongodb';
import form from '../../src/helpers/form';
import config from '../../config';

const alias = process.env.DB_ALIAS;
const db = config.mongodb.filter((db) => {
  return db.alias == alias;
}) [0];

export default async () => {
  if (!db) {
    throw 'db not found';
  }
  
  await mongodb.connect(db);
  await form.init({ alias });

  await require('./system/system_forms').default({ alias });

  await require('./system/system_form_fields').default({ alias });

  await require('./system/system_menus').default({ alias });

  await require('./system/system_sessions').default({ alias });

  await mongodb.disconnect();
}
