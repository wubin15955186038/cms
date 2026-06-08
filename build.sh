#!/bin/sh
CUR_DIR=$(cd "$(dirname "$0")";pwd)
cd $CUR_DIR

TAG=`date +%Y%m%d`
git clean -df
git checkout .
git pull origin master

npm install
npm run build

cd ..
mkdir -p build
tar -cf build/gt-ums.release.$TAG.tar gt-ums
