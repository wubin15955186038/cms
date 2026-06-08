#!/bin/sh
CUR_DIR=$(cd "$(dirname "$0")";pwd)
cd $CUR_DIR

pm2 delete gt-ums
EXT_CFG="$CUR_DIR""/.config"
NODE_TLS_REJECT_UNAUTHORIZED=0 NODE_ENV=production EXT_CFG=$EXT_CFG TEST_ENV=dev BASE_URL= CDN_URL= ENTRY=../dest/app.js pm2 start ./.bin/run.js -i 2 -n gt-ums
