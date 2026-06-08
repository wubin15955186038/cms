import path from 'path';
import tar from 'tar';
import fs from 'fs';
import compressing from 'compressing';
import formService from '../helpers/form';
import NFSService from '../helpers/nfs';
import { abs2rel, abstmp, getFormatDate, writefile, readfile, calcMD5, mkdirs } from '../helpers/utils';

const basename = (filename) => {
  return filename.replace('.gz', '').replace('.tar', '');
};

const unzip = async (from, to) => {
  const tarpath = to || from.replace('.tar.gz', '.tar');
  await compressing.gzip.uncompress(from, tarpath);

  const unzippath = tarpath.replace('.tar', '');

  mkdirs(unzippath);

  await tar.x({
    file: tarpath,
    C: unzippath,
  });

  return unzippath;
};

const zip = async (from, to) => {
  const tarpath = `${(to || from)}.tar`;

  await tar.c(
    {
      cwd: path.dirname(from),
      file: tarpath
    },
    [ path.basename(from) ]
  );

  const zippath = `${tarpath}.gz`;
  await compressing.gzip.compressFile(tarpath, zippath);

  return zippath;
};

export default {
  h5: {
    async build ({ ctx }) {
      const { _ids = [], form, alias } = ctx.request.body;
      const _id = _ids[0];
      try {
        const { data: to } = await formService.findOne({
          form,
          query: {
            _id
          },
          alias
        });
        if (!to || !to.file) {
          throw {
            err_desc: '未找到记录'
          };
        }

        const { data: count } = await formService.count({
          form,
          query: {
            _id: {
              $ne: _id
            },
            name: to.file[0].name
          },
          alias
        });
        if (count) {
          throw {
            err_desc: '已存在相同包名的记录，更新失败'
          };
        }
        
        const timestamp = +new Date;
        const version = basename(to.file[0].name);
        const { stream } = await NFSService.get({
          secure: 0,
          file: {
            path: to.file[0].path
          }
        });

        // 更新版本
        {
          const hash = calcMD5(stream);

          await formService.update({
            form,
            query: {
              _id
            },
            doc: {
              $set: {
                version,
                name: to.file[0].name,
                hash,
                create_time: new Date
              }
            },
            alias
          });
        }

        // 升级包制作
        {
          const { data: froms } = await formService.find({
            form,
            query: {
              _id: {
                $ne: _id
              }
            },
            sort: {
              upload_time: 1
            },
            pagination: {
              page: 0,
              size: 10
            },
            alias,
          });

          if (!froms) {
            return {
              success: 'ok'
            };
          }

          const upgrade_files = [];

          const basepath = abstmp(`./package_h5/${timestamp}`);

          // download all files
          writefile(`${basepath}/${to.file[0].name}`, stream);
          await unzip(`${basepath}/${to.file[0].name}`);

          for (const from of froms) {
            const { stream } = await NFSService.get({
              secure: 0,
              file: {
                path: from.file[0].path
              }
            });

            writefile(`${basepath}/${from.file[0].name}`, stream);
            await unzip(`${basepath}/${from.file[0].name}`);
          }

          for (const from of froms) {
            const upgradedir = `${basepath}/${basename(from.file[0].name)}_to_${basename(to.file[0].name)}`;
            mkdirs(upgradedir);

            const upgradeManifest = {};
            const fromManifest = JSON.parse(readfile(`${basepath}/${basename(from.file[0].name)}/manifest.json`));
            const toManifest = JSON.parse(readfile(`${basepath}/${basename(to.file[0].name)}/manifest.json`));

            for (const file in toManifest) {
              if (toManifest[file] != fromManifest[file]) {
                upgradeManifest[file] = toManifest[file];
                writefile(`${upgradedir}${file}`, readfile(`${basepath}/${basename(to.file[0].name)}${file}`));
              }
            }

            writefile(`${upgradedir}/manifest.json`, JSON.stringify(upgradeManifest, null, 2));

            const upgradepath = await zip(upgradedir);
            const upgradename = path.basename(upgradepath);
            const upgradehash = calcMD5(readfile(upgradepath));

            const { data: file } = await NFSService.set({
              secure: 0,
              file: {
                name: upgradename,
                data: readfile(upgradepath)
              }
            });

            upgrade_files.push({
              name: upgradename,
              hash: upgradehash,
              from: from.version,
              to: version,
              file
            });
          }

          await formService.update({
            form,
            query: {
              _id
            },
            doc: {
              $set: {
                upgrade_files
              }
            },
            alias
          });
        }
      } catch ( ex ) {
        await formService.remove({
          form,
          query: {
            _id
          },
          alias
        });

        throw ex;
      }
    },

    async find ({ ctx }) {
      const { app, platform, app_version, h5_version } = ctx.query;
      if (!app || !platform || !app_version || !h5_version) {
        throw {
          err_desc: '参数错误'
        };
      }

      const { data: current } = await formService.findOne({
        form: 'system_package_h5s',
        sort: {
          create_time: -1
        },
        alias: 'gt-ums'
      });
      if (current.version == h5_version) {
        return {
          packages: []
        };
      }

      const upgrade_file = await (async () => {
        if (!current) {
          throw {
            err_desc: '无更新文件'
          };
        }

        if (current.upgrade_files && !current.upgrade_files.length) {
          for (const upgrade_file of current.upgrade_files) {
            if (upgrade_file.from == h5_version) {
              return {
                hash: upgrade_file.hash,
                ...upgrade_file.file[0]
              };
            }
          }
        }

        return {
          hash: current.hash,
          ...current.file[0]
        };
      })();

      return {
        packages: [
          {
            version: current.version,
            name: upgrade_file.name,
            hash: upgrade_file.hash,
            path: upgrade_file.path,
            url: upgrade_file.url,
          }
        ]
      };
    }
  } 
};
