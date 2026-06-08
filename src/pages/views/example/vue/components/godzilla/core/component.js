import brush from '../helper/brush';
import event from '../helper/event';
import config from '../config'

class Component {
  constructor({holder, dataCtx, touchCvs, touchCtx, bbox, options}) {
    this.holder = holder;
    this.el = holder;
    this.dataCtx = dataCtx;
    this.touchCvs = touchCvs;
    this.touchCtx = touchCtx;
    this.bbox = bbox;
    this.options = options;
    this.labels = [];
    //this.initialize();
    //this.render();
  }

  initialize() {

  }

  destroy() {

  }

  cx(xv, bbox) {
    const {x0, x1} = bbox || this.bbox;
    const {max, min} = this.xaxis;
    return x1 - (xv - min) * (x1 - x0) / (max - min);
  }

  cy(yv, bbox) {
    let {y0, y1} = bbox || this.bbox;
    const {max, min} = this.yaxis;
    if (Math.abs(max - min) < .00001 && Math.abs(max - yv) < .00001) {
      return (y1 + y0) / 2
    }

    return y1 - (yv - min) * (y1 - y0) / (max - min);
  }

  getXAxis() {
    return this.xaxis;
  }

  setXAxis(xaxis) {
    this.xaxis = xaxis;
    return this;
  }

  drawYLabel() {
    //const data = this.data;
    //if (!data || !data.length) {
    //  return;
    //}
    const {x0, x1} = this.bbox;
    const margin = this.options.yaxis.label.margin;
    const yaxis = this.yaxis;
    const dyaxis = this.dyaxis || [];
    for (let i = 0, ii = yaxis.length; i < ii; i++) {
      const item = yaxis[i];
      const ditem = dyaxis[i];

      const y = this.cy(item.value);

      if (typeof item.label !== 'undefined') {
        //label
        item.el = brush.label({
          holder: this.holder,
          text: item.label,
          options: {
            x: x0,
            y,
            width: 60,
            size: 12,
            align: 'left',
            zIndex: 0,
            color: item.color,
            margin: {
              left: margin,
              top: i === ii - 1 ? margin : (-12 - margin)
            }
          }
        });
        if (item.remove !== false) {
          this.labels.push(item.el);
        }
      }

      if (ditem && typeof ditem.label !== 'undefined') {
        //label
        ditem.el = brush.label({
          holder: this.holder,
          text: item.label,
          options: {
            x: x1 - 60,
            y,
            width: 60,
            size: 12,
            align: 'right',
            zIndex: 0,
            color: ditem.color,
            margin: {
              left: -margin,
              top: i === ii - 1 ? margin : (-12 - margin)
            }
          }
        });

        if (ditem.remove !== false) {
          this.labels.push(ditem.el);
        }
      }
    }
  }

  updateYLabel() {

    const yaxis = this.yaxis || [];
    const dyaxis = this.dyaxis || [];

    for (let i = 0, ii = yaxis.length; i < ii; i++) {
      let item = yaxis[i];
      if (item.el) {
        item.el.innerHTML = item.label;
      }
    }

    for (let i = 0, ii = dyaxis.length; i < ii; i++) {
      let item = dyaxis[i];
      if (item.el) {
        item.el.innerHTML = item.label;
      }
    }
  }

  drawHLine() {

    const {x0, x1} = this.bbox;
    const margin = this.options.yaxis.label.margin;
    const yaxis = this.yaxis;
    const dyaxis = this.dyaxis || [];
    for (let i = 0, ii = yaxis.length; i < ii; i++) {
      const item = yaxis[i];
      const ditem = dyaxis[i];

      const y = this.cy(item.value);
      //hline
      if ((i !== 0 && i !== ii - 1) || item.line) {
        brush.line({
          ctx: this.dataCtx,
          lines: [
            [{x: x0, y}, {x: x1, y}]
          ]
        });
      }
    }
  }

  drawVLine() {
    const {y0, y1} = this.bbox;
    const xaxis = this.xaxis;
    for (const {value, label, line} of xaxis) {
      if (line === false || typeof label === 'undefined' || value === xaxis.min || value === xaxis.max) {
        continue;
      }

      const x = this.cx(value);
      //vline
      brush.line({
        ctx: this.dataCtx,
        lines: [
          [{x, y: y0}, {x, y: y1}]
        ]
      });
    }
    return this;
  }

  drawJar(jars) {
    const {x0, y0, x1, y1} = this.bbox;
    const margin = this.options.caption.label.margin;
    let jar = brush.label({
      holder: this.holder,
      text: '',
      options: {
        x: x0 + 60,
        y: y0 + margin,
        width: x1 - x0 - 100,
        size: 12,
        align: 'left',
        zIndex: 0,
        margin: {
          left: 0,
          top: 0
        }
      }
    });
    jar.style.whiteSpace = 'normal';
    this.labels.push(jar);

    let cssText = 'display:inline-block;color: $color;margin-right: 6px;';
    for (const {name, label, color, visible} of jars) {
      let el = document.createElement('span');
      el.innerHTML = label;
      el.style.cssText = cssText.replace('$color', color);

      if (visible === false) {
        el.style.display = 'none';
      } else {
        el.style.display = 'inline-block';
      }

      jar.appendChild(el);
      jar[name] = el;
    }

    this.jar = jar;
  }

  updateJar(jars) {
    const jar = this.jar;
    for (const {name, label, color, visible} of jars) {
      const el = jar[name];
      el.innerHTML = label;
      if (color) {
        el.style.color = color;
      }

      if (visible === false) {
        el.style.display = 'none';
      } else {
        el.style.display = 'inline-block';
      }

    }
  }

  drawBorder() {
    const {x0, y0, x1, y1} = this.bbox;

    //draw grid
    brush.line({
      ctx: this.dataCtx,
      lines: [
        [{x: x0, y: y0}, {x: x1, y: y0}, {x: x1, y: y1}, {x: x0, y: y1}, {x: x0, y: y0}]
      ]
    });
  }

  calcYAxis(values) {
    //const data = this.data;
    //const values = [];
    //for (const item of data) {
    //  values.push(item.diff || 0, item.dea || 0, item.macd || 0);
    //}
    const max = Math.max(...values);
    const min = Math.min(...values);
    let yaxis = null;

    //{value: 0, label: void 0}, {value: max, label: tools.numeric(max)}

    if (max < 0) {
      yaxis = [
        {value: min, label: min.toFixed(2)},
        {value: 0, label: '0'}
      ];
      yaxis.min = min;
      yaxis.max = 0;
    } else if (min > 0) {
      yaxis = [
        {value: 0, label: '0'},
        {value: max, label: max.toFixed(2)}
      ];
      yaxis.min = 0;
      yaxis.max = max;
    } else {
      yaxis = [
        {value: min, label: min.toFixed(2)},
        {value: 0, label: '0'},
        {value: max, label: max.toFixed(2)}
      ];
      yaxis.min = min;
      yaxis.max = max;
    }

    this.yaxis = yaxis;

  }

  drawCaption(caption) {
    const {x0, y0, x1, y1} = this.bbox;
    const margin = this.options.caption.label.margin;
    const right = config.chart.margin.right;
    this.labels.push(brush.label({
      holder: this.holder,
      text: caption,
      options: {
        x2: margin + right,
        y: y0 + margin,
        width: caption.length * 12,
        size: 12,
        align: 'right',
        opacity: 0.8,
        zIndex: 0,
        margin: {
          left: 0,
          top: 0
        }
      }
    }));
  }

  drawLegend(options) {

    if (!options) {
      return;
    }

    const {x0, y0, x1, y1} = this.bbox;
    const data = options.data;
    const sx = x1 - 30;
    const sy = y1 - 30;
    const side = 8;
    for (let i = 0, ii = data.length; i < ii; i++) {
      const cx = sx;
      const cy = sy - i * 20;

      //rect
      brush.rect({
        ctx: this.dataCtx,
        rect: {
          x0: cx,
          y0: cy - side / 2,
          x1: cx + side,
          y1: cy + side / 2
        },
        options: {
          color: data[i].color
        }
      });

      //rect
      this.labels.push(brush.label({
        holder: this.holder,
        text: data[i].label,
        options: {
          x: cx + 15,
          y: cy,
          width: 30,
          size: 12,
          align: 'left',
          opacity: 0.8,
          zIndex: 0,
          margin: {
            left: 0
          }
        }
      }));
    }
  }

  inBBox(cvs, bbox, x, y) {
    let rect = cvs.getBoundingClientRect();
    x = x - rect.left;
    y = y - rect.top;
    return bbox.x0 < x && x < bbox.x1 && bbox.y0 < y && y < bbox.y1;
  }

  clear() {
    //clear labels
    const labels = this.labels || [];
    for (let i = 0, ii = this.labels.length; i < ii; i++) {
      let label = labels[i];
      label.remove();
    }
    this.labels = [];


    //if (this.touchCtx) {
    //  brush.clear({
    //    ctx: this.touchCtx,
    //    x0,
    //    y0: y0 - 2,
    //    x1,
    //    y1: y1 + 2
    //  });
    //}

    let {x0, y0, x1, y1} = this.bbox;
    if (this.dataCtx) {
      brush.clear({
        ctx: this.dataCtx,
        x0,
        y0: y0 - 2,
        x1,
        y1: y1 + 2
      });

      //brush.rect({
      //  ctx: this.dataCtx,
      //  rect: {
      //    x0,
      //    y0: y0 - 2,
      //    x1,
      //    y1: y1 + 2
      //  },
      //  options: {
      //    color: '#fff'
      //  }
      //});
    }

    return this;
  }
}

Object.assign(Component.prototype, event);

Component.dafault = {
  grid: {
    padding: [0, 0, 0, 0]
  },
  yaxis: {
    label: {
      margin: 2
    }
  },
  caption: {
    label: {
      margin: 2
    }
  },
  ma: {
    line: {
      thickness: 1.2
    },
    color: {
      ma5: '#387FED',
      ma10: '#E08840',
      ma20: '#C1718C',
      ma30: '#22A907'
    }
  }
};

export default Component;
