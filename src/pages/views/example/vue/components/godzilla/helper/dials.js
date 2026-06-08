import config from '../config';

const pixel = config.pixel;

const dials = {
  x(x) {
    return Math.floor(pixel * x) + 0.5;
  },
  y(y) {
    return Math.floor(pixel * y) + 0.5;
  },
  fit(cols, width) {
    return Math.floor(width / cols / 1.4);
  },
  isIn(cvs, bbox, x, y) {
    if (!bbox) {
      return false;
    }
    var rect = cvs.getBoundingClientRect();
    return bbox.x0 < x && x < bbox.x1 && bbox.y0 < y && y < bbox.y1;
  }
};

export default dials;
