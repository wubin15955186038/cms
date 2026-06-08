import Component from '../core/component';
import config from '../config';
import brush from '../helper/brush';
import technique from '../helper/technique';
import dials from '../helper/dials';

class Candle extends Component {

  constructor({holder, type, dataCtx, touchCtx, bbox, options}) {
    super({holder, dataCtx, touchCtx, bbox,
      options: Object.assign({}, Component.dafault, Candle.dafault, options)});

    this.initialize();
    //this.type = type;
  }

  setData(data) {

    //calc Data
    this.data = this.calcData(data);

    this.clear();

    this.drawBorder();

    this.drawMA();

    //calc yaxis
    this.calcYAxis();

    //draw caption
    this.drawCaption(Candle.const.name[this.type] + '&nbsp;&nbsp;' + Candle.const.direction[this.direction]);

    //draw direction
    //this.drawDirection(Candle.const.direction[this.direction]);

    //draw vline
    this.drawVLine();

    //draw hline
    this.drawHLine();

    //draw y label
    this.drawYLabel();

    //draw data
    this.drawData();

    return this;
  }

  setDirection(direction) {
    this.direction = direction;
  }

  getDirection() {
    return this.direction;
  }

  setType(type) {
    this.type = type;
  }

  getType() {
    return this.type;
  }

  calcData(data) {
    const tmp = [];
    for (const item of data) {
      if (item && item.visible) {
        let ma5 = technique.ma({index: item.index, period: 5, data, field: 'close'});
        let ma10 = technique.ma({index: item.index, period: 10, data, field: 'close'});
        let ma20 = technique.ma({index: item.index, period: 20, data, field: 'close'});
        let ma30 = technique.ma({index: item.index, period: 30, data, field: 'close'});

        tmp.push({
          index: item.index,
          time: item.time,
          date: item.date,
          pclose: item.pclose,
          open: item.open,
          high: item.high,
          low: item.low,
          close: item.close,
          avg: item.avg,
          ma5: ma5,
          ma5_d: ma5 ? ma5.toFixed(2) : '--',
          ma10: ma10,
          ma10_d: ma10 ? ma10.toFixed(2) : '--',
          ma20: ma20,
          ma20_d: ma20 ? ma20.toFixed(2) : '--',
          ma30: ma30,
          ma30_d: ma30 ? ma30.toFixed(2) : '--'
        });
      }
    }

    tmp.price_base = data.price_base

    return tmp;
  }

  calcYAxis() {

    const data = this.data;
    //const scale = Math.pow(10, data.price_base - 0);

    //yaxis
    const yaxis = [];
    //max, min
    const values = [];
    for (const {pclose, open, low, high, close, ma5, ma10, ma20, ma30} of data) {
      if (pclose) values.push(pclose);
      if (open) values.push(open);
      if (low) values.push(low);
      if (high) values.push(high);
      if (close) values.push(close);
      if (ma5) values.push(ma5);
      if (ma10) values.push(ma10);
      if (ma20) values.push(ma20);
      if (ma30) values.push(ma30);
    }

    const max = Math.max(...values);
    const min = Math.min(...values);

    const accuracy = (function (dif) {
      if (dif < 0.05) {
        return 0.01;
      } else if (dif < 0.5) {
        return 0.1;
      } else if (dif < 0.5) {
        return 0.1;
      } else if (dif < 1) {
        return 0.2;
      }else if (dif < 5) {
        return 1;
      } else if (dif < 10) {
        return 2;
      } else if (dif < 20) {
        return 5;
      } else if (dif < 50) {
        return 10;
      } else if (dif < 100) {
        return 20;
      } else if (dif < 500) {
        return 100;
      } else if (dif < 1000) {
        return 200;
      }

      return 1000;
    }).call(this, max - min);

    const smax = Math.ceil(max / accuracy) * accuracy;
    let smin = Math.floor(min / accuracy) * accuracy;
    let fixed = 100 > smax ? 2 : 1000 > smax ? 1 : 0;
    while (smax + 0.0001 >= smin || yaxis.length <= 1) {
      yaxis.push({
        value: smin.toFixed(2) - 0,
        label: smin.toFixed(fixed)
      });
      smin += accuracy;
    }

    const minAxis = yaxis[0];
    if (min >= minAxis.value + accuracy / 4 * 3) {
      minAxis.label = minAxis.value = (minAxis.value + accuracy / 4 * 3).toFixed(fixed);
    } else if (min >= minAxis.value + accuracy / 2) {
      minAxis.label = minAxis.value = (minAxis.value + accuracy / 2).toFixed(fixed);
    }

    const maxAxis = yaxis[yaxis.length - 1];
    if (max <= maxAxis.value - accuracy / 4 * 3) {
      maxAxis.label = maxAxis.value = (maxAxis.value - accuracy / 4).toFixed(fixed);
    } else if (max <= maxAxis.value - accuracy / 2) {
      maxAxis.label = maxAxis.value = (maxAxis.value - accuracy / 2).toFixed(fixed);
    }

    yaxis.min = yaxis[0].value;
    yaxis.max = yaxis[yaxis.length - 1].value;

    this.yaxis = yaxis;

    return yaxis;
  }

  drawDirection(direction) {
    const {x0, y0, x1, y1} = this.bbox;
    const margin = this.options.caption.label.margin;
    const right = config.chart.margin.right;
    this.labels.push(brush.label({
      holder: this.holder,
      text: direction,
      options: {
        x2: margin + right + 28,
        y: y0 + margin,
        width: direction.length * 12,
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

  drawMA() {
    const {x0, y0, x1, y1} = this.bbox;
    const margin = this.options.caption.label.margin;

    let jar = brush.label({
      holder: this.holder,
      text: '',
      options: {
        x: x0 + 60,
        y: y0 + margin,
        width: x1 - x0 - 120,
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

    //let row0 = document.createElement('p');
    //jar.appendChild(row0);
		//
    //let row1 = document.createElement('p');
    //jar.appendChild(row1);

    let createSpan = (text, color, width) => {
      let span = document.createElement('span');
      span.innerHTML = text;
      span.style.cssText = `display:inline-block;color: ${color};margin-right: 6px;min-width:${width}px;`;
      return span;
    };

    const ma5 = createSpan('M5', this.options.ma.color.ma5, this.width >= 340 ? 0 : 26);
    const ma10 = createSpan('M10', this.options.ma.color.ma10, this.width >= 340 ? 0 : 26);
    const ma20 = createSpan('M20', this.options.ma.color.ma20, this.width >= 340 ? 0 : 26);
    const ma30 = createSpan('M30', this.options.ma.color.ma30, this.width >= 340 ? 0 : 26);

    jar.appendChild(ma5);
    jar.appendChild(ma10);

    if (x1 - x0 >= 340) {
      jar.appendChild(ma20);
      jar.appendChild(ma30);
    } else {
      jar.appendChild(ma20);
      jar.appendChild(ma30);
    }

    jar.ma5 = ma5;
    jar.ma10 = ma10;
    jar.ma20 = ma20;
    jar.ma30 = ma30;

    this.jar = jar;
  }

  drawData() {
    const xaxis = this.xaxis;
    const {x0, y0, x1, y1} = this.bbox;
    const data = this.data;
    const rise = config.chart.trend.color.rise;
    const down = config.chart.trend.color.down;
    const ma5s = [];
    const ma10s = [];
    const ma20s = [];
    const ma30s = [];
    const thickness = dials.fit(xaxis.max - xaxis.min, x1 - x0) * 3 || 1;
    const linethickness = Math.ceil(thickness / 6) || 1;

    for (const {index, open, high, low, close, ma5, ma10, ma20, ma30} of data) {
      const x = this.cx(index);
      const color = open <= close ? rise : down;

      //candle
      if (thickness > 2) {
        brush.rect({
          ctx: this.dataCtx,
          rect: {
            x0: x - thickness / 6,
            y0: this.cy(open),
            x1: x + thickness / 6,
            y1: this.cy(close)
          },
          options: {
            color
          }
        });
      }

      if (linethickness == 1) {
        brush.line({
          ctx: this.dataCtx,
          lines: [
            [{x, y: this.cy(high)}, {x, y: this.cy(low)}]
          ],
          options: {
            color,
            thickness: linethickness
          }
        });
      } else if (linethickness == 2) {
        brush.line({
          ctx: this.dataCtx,
          lines: [
            [{x, y: this.cy(high)}, {x, y: this.cy(low)}]
          ],
          options: {
            color,
            thickness: 1.5
          }
        });
      } else {
        brush.rect({
          ctx: this.dataCtx,
          rect: {
            x0: x - linethickness / 4,
            y0: this.cy(high),
            x1: x + linethickness / 4,
            y1: this.cy(low)
          },
          options: {
            color
          }
        });
      }



      //m5
      if (typeof ma5 !== 'undefined') {
        ma5s.push({
          x,
          y: this.cy(ma5)
        })
      }

      //m10
      if (typeof ma10 !== 'undefined') {
        ma10s.push({
          x,
          y: this.cy(ma10)
        })
      }

      //m20
      if (typeof ma20 !== 'undefined') {
        ma20s.push({
          x,
          y: this.cy(ma20)
        })
      }

      //m30
      if (typeof ma30 !== 'undefined') {
        ma30s.push({
          x,
          y: this.cy(ma30)
        })
      }
    }

    //m5
    brush.line({
      ctx: this.dataCtx,
      lines: [
        ma5s
      ],
      options: {
        color: this.options.ma.color.ma5,
        thickness: this.options.ma.line.thickness
      }
    });

    //m10
    brush.line({
      ctx: this.dataCtx,
      lines: [
        ma10s
      ],
      options: {
        color: this.options.ma.color.ma10,
        thickness: this.options.ma.line.thickness
      }
    });

    //m20
    brush.line({
      ctx: this.dataCtx,
      lines: [
        ma20s
      ],
      options: {
        color: this.options.ma.color.ma20,
        thickness: this.options.ma.line.thickness
      }
    });

    //m30
    brush.line({
      ctx: this.dataCtx,
      lines: [
        ma30s
      ],
      options: {
        color: this.options.ma.color.ma30,
        thickness: this.options.ma.line.thickness
      }
    });

  }

  initialize() {
    this.drawBorder();

    this.drawMA();

    return this;
  }

  linefocus(index) {
    //hline
    const item = this.data[index - this.data[0].index];
    const {x0, x1} = this.bbox;
    const y = this.cy(item.close);
    brush.line({
      ctx: this.touchCtx,
      lines: [
        [{x: x0, y}, {x: x1, y}]
      ],
      options: {
        color: 'rgba(0, 0, 0, 0.5)'
      }
    });

    //label
    const jar = this.jar;
    //jar.style.display = 'block';
    jar.ma5.innerHTML = `M5: ${item.ma5_d}`;
    jar.ma10.innerHTML = `M10: ${item.ma10_d}`;
    jar.ma20.innerHTML = `M20: ${item.ma20_d}`;
    jar.ma30.innerHTML = `M30: ${item.ma30_d}`;
  }

  lineend() {
    const jar = this.jar;
    //jar.style.display = 'block';
    jar.ma5.innerHTML = `M5`;
    jar.ma10.innerHTML = `M10`;
    jar.ma20.innerHTML = `M20`;
    jar.ma30.innerHTML = `M30`;
  }

  //cx(xv) {
  //  const {x0, y0, x1, y1} = this.bbox;
  //  const padding = this.options.grid.padding;
  //  return super.cx(xv, {
  //    x0: x0 + padding,
  //    y0,
  //    x1: x1 - padding,
  //    y1
  //  });
  //}
}

Candle.dafault = {
  grid: {
    padding: 5
  },
  xaxis: {
    label: {
      height: 20
    }
  }
};

Candle.const = {
  name: {
    1: '1分',
    2: '5分',
    3: '10分',
    4: '15分',
    5: '30分',
    6: '60分',
    7: '日K',
    8: '周K',
    9: '月K',
    10: '季度',
    11: '半年',
    12: '年度'
  },
  direction: {
    0: '不复权',
    1: '前复权',
    2: '后复权'
  }
};


export default Candle;
