#! /bin/bash

APP='sni-web-rich'
TAG=`date +%Y%m%d`
NODE_ENV=$2
DOCKER_PATH="docker.gf.com.cn/sni/$APP-$NODE_ENV:$TAG"
DOCKER_PORT=3012
PORT=3012

build ()
{
  echo "docker begin push $DOCKER_PATH"
  docker build -f ./Dockerfile -t $DOCKER_PATH .
  docker push $DOCKER_PATH
  echo "docker finish push $DOCKER_PATH"
}

stop () {
  echo "docker begin stop $DOCKER_PATH"
  docker stop $APP
  docker rm   $APP
  echo "docker finish stop $DOCKER_PATH"
}

start () 
{
  echo "docker begin start $DOCKER_PATH"
  docker pull $DOCKER_PATH
  if [[ $NODE_ENV == 'test' ]]; then
    docker run --name $APP -d --net="host" -v /etc/localtime:/etc/localtime:ro -v /home/gfwechat/test/sni-web-rich/develop:/opt/$APP -p $DOCKER_PORT:$PORT -e "HOME=/root" -e "ENTRY=../dest/app.js" -e "BASE_URL=/sni-web/rich" -e "CDN_URL=//cdn.gfzq.cn/wechat/sni-web-rich/develop" -e "TEST_ENV=dev" $DOCKER_PATH
  elif [[ $NODE_ENV == 'production' ]]; then
    docker run --name $APP -d --net="host" -v /etc/localtime:/etc/localtime:ro -p $DOCKER_PORT:$PORT -e "HOME=/root" -e "NODE_ENV=production" -e "ENTRY=../dest/app.js" -e "BASE_URL=/sni-web/rich" -e "CDN_URL=//cdn.gfzq.cn/wechat/sni-web-rich/master" $DOCKER_PATH
  fi
  
  echo "docker finish start $DOCKER_PATH"
}

echo "===============================$1 $TAG $2===============================" 

if [[ $1 == 'build' ]]; then
  build
elif [[ $1 == 'start' ]]; then
  start
elif [[ $1 == 'restart' ]]; then
  stop
  start
fi

echo "===============================$2 $TAG $1==============================="

