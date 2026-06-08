//window.devicePixelRatio

/*
 pixel: 2,
 scale: 0.5,

 */

let pixel = 2;
let lower_android = false;
const ua = navigator.userAgent.toLowerCase();
if (/android/.test(ua)) {
  const matches = ua.match(/;\s*android\s*(\S+)\s*;/)
  if (matches && matches[1] && matches[1] <= '4.2.2') {
    pixel = 1;
    lower_android = true;
  }
}

const config = {
  pixel,
  scale: 1 / pixel,
  lower_android,
  chart: {
    margin: {
      top: 5,
      right: 5,
      bottom: 5,
      left: 5
    },
    trend: {
      color: {
        rise: '#D82903',
        down: '#2DAD09',
        unchange: '#999'
      }
    }
  }
};

export default config;

