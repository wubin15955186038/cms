FROM docker.gf.com.cn/gfwechat-node:8.4.0
MAINTAINER "xuxia@gf.com.cn"
RUN mkdir -p /opt/sni-web-rich
RUN mkdir -p /opt/sni-web-rich/logs
ADD . /opt/sni-web-rich
RUN cd /opt/sni-web-rich
CMD cd /opt/sni-web-rich && pm2 start ./.bin/run.js -i 10 && pm2 logs


