import Component from '../core/component';
import brush from '../helper/brush';
import config from '../config';

class Price extends Component {
  constructor({holder, dataCtx, touchCtx, bbox, options} = {}) {
    super({holder, dataCtx, touchCtx, bbox,
      options: Object.assign({}, Component.dafault, Price.dafault, options)});

    this.initialize();
  }

  initialize() {
    this.drawBorder();

    this.initYAxis();

    this.drawHLine();

    this.drawYLabel();

    this.drawLabel();

    return this;
  }

  drawLabel() {
    //price label
    const margin = this.options.yaxis.label.margin;
    let {x0, y0, x1, y1} = this.bbox;
    this.price = brush.label({
      holder: this.holder,
      text: '',
      options: {
        x: x0,
        y: (y0 + y1) / 2 ,
        width: 0,
        size: 12,
        align: 'left',
        zIndex: 1,
        margin: {
          left: margin,
          top: -12 - margin
        },
        display: 'none'
      }
    });

    this.rise = brush.label({
      holder: this.holder,
      text: '',
      options: {
        y: (y0 + y1) / 2,
        x2: config.chart.margin.left + margin,
        width: 0,
        size: 12,
        align: 'right',
        zIndex: 1,
        margin: {
          left: -margin,
          top: -12 - margin
        },
        display: 'none'
      }
    });

    this.avg = brush.label({
      holder: this.holder,
      text: '',
      options: {
        x: x0 + 60,
        y: y0 + this.options.grid.padding + margin,
        width: 1,
        size: 12,
        align: 'left',
        color: this.options.avg.line.color,
        zIndex: 1,
        margin: {
          left: 0,
          top: 0
        },
        display: 'none'
      }
    });
  }

  setData(data) {

    this.data = this.calcData(data);

    this.clear(this.dataCtx);

    this.drawBorder();

    this.drawVLine();

    this.drawHLine();

    //
    //this.drawYLabel();

    this.calcYAxis();

    this.updateYLabel();

    this.drawData();
  }

  drawData() {
    const data = this.data;
    if (!data || !data.length) {
      return;
    }

    const {x0, y0, x1, y1} = this.bbox;
    //const noise = (data, index) => {
    //  const ii = data.length;
		//
    //  if (index + 4 >= ii) {
    //    return true;
    //  }
		//
    //  for (let i = index + 1; i < index + 4; i++) {
    //    if (typeof data[index].now !== 'undefined') {
    //      return true;
    //    }
    //  }
		//
    //  return false;
    //};

    const paths = (data, field) => {
      const paths = [];
      let points = [];
      for (let i = 0, ii = data.length; i < ii; i++) {
        // if (i < 121) {
        //   continue;
        // }
        //
        //
        let item = data[i];
        if (!item) {
          continue;
        }

        if (typeof item[field] == 'undefined') {
          if (i + 3 < ii &&
            typeof data[i + 1][field] == 'undefined' && //valve noise
            typeof data[i + 2][field] == 'undefined' &&
            typeof data[i + 3][field] == 'undefined') {

            if (points && points.length) {
              paths.push(points);
            }

            points = [];
          }


        } else {
          points.push({
            x: this.cx(item.index),
            y: this.cy(item[field])
          });
        }
      }

      if (points && points.length) {
        paths.push(points);
      }

      return paths;
    };

    //now
    const nows = paths(data, 'now');
    for (let points of nows) {
      const first = points[0];
      const last = points[points.length - 1];
      if (!last) {
        continue;
      }

      brush.path({
        ctx: this.dataCtx,
        points: points.concat([{x: last.x, y: y1}, {x: first.x, y: y1}, {x: first.x, y: first.y}]),
        rect: {
          x0,
          y0,
          x1,
          y1
        },
        options: {
          color: this.options.now.line.color,
          thickness: this.options.now.line.thickness,
          linear: {
            rect: {
              x0: 0, y0, x1: 0, y1
            },
            gradients: ['rgba(61, 133, 236, 0.3)', 'rgba(61, 133, 236, 0.1)']
          }
        }
      });
      brush.line({
        ctx: this.dataCtx,
        lines: [points],
        options: {
          color: this.options.now.line.color,
          thickness: this.options.now.line.thickness
        }
      });
    }

    //avg
    const avgs = paths(data, 'avg');
    brush.line({
      ctx: this.dataCtx,
      lines: avgs,
      options: {
        color: this.options.avg.line.color,
        thickness: this.options.avg.line.thickness
      }
    });

  }

  calcData(data) {
    const tmp = [];
    const pclose = data.pclose;
    const crise = config.chart.trend.color.rise;
    const cdown = config.chart.trend.color.down;
    const cunchange = config.chart.trend.color.unchange;
    for (const item of data) {
      if (!item.visible) {
        continue;
      }

      const rise = item.now ? (item.now - pclose) / pclose * 100 : 0;

      tmp[item.index] = {
        index: item.index,
        pclose: pclose,
        now: item.now,
        avg: item.avg,
        rise: rise,
        rise_d: (rise > 0 ? '+' + rise.toFixed(2) : rise.toFixed(2)) + '%',
        color: 0.0001 > Math.abs(rise) ?
          cunchange : 0 < rise ? crise : cdown
      };
    }
    tmp.pclose = pclose;
    tmp.price_base = data.price_base;
    return tmp;
  }

  linefocus(index) {

    //hline
    const item = this.data[index];
    const price = this.price;
    const rise = this.rise;
    const avg = this.avg;
    const {x0, x1, y1} = this.bbox;
    const y = typeof item.now == 'undefined' ? y1 :  this.cy(item.now);
    brush.line({
      ctx: this.touchCtx,
      lines: [
        [{x: x0, y}, {x: x1, y}]
      ],
      options: {
        color: 'rgba(0, 0, 0, 0.5)'
      }
    });

    if (this.options.drawAvg) {
      avg.style.display = 'block';
      avg.innerHTML = item.avg ? '均: ' + item.avg.toFixed(2) : '';
    }

		//
		//price.style.display = 'block';
		//price.style.top = y + 'px';
		//price.style.color = item.color;
		//price.innerHTML = item.now.toFixed(2);
		//
		//rise.style.display = 'block';
		//rise.style.top = y + 'px';
		//rise.style.color = item.color;
		//rise.innerHTML = item.rise_d;
  }

  lineend() {
    this.avg.style.display = 'none';
    this.price.style.display = 'none';
    this.rise.style.display = 'none';
  }

  //updateYAxis() {
	//
  //  const pclose = this.data.pclose;
  //  const yaxis = this.yaxis;
  //  const dyaxis = this.dyaxis;
  //  const max = yaxis.max;
  //  const min = yaxis.min;
	//
  //  //low
  //  yaxis[0].el.innerHTML = min.toFixed(2);
  //  dyaxis[0].el.innerHTML = ((min - pclose) / pclose * 100).toFixed(2) + '%';
	//
  //  //pclose
  //  yaxis[1].el.innerHTML = pclose.toFixed(2);
  //  dyaxis[1].el.innerHTML = '0%';
	//
  //  //high
  //  yaxis[2].el.innerHTML = max.toFixed(2);
  //  dyaxis[2].el.innerHTML = '+' + ((max - pclose) / pclose * 100).toFixed(2) + '%';
  //}

  initYAxis() {
    const rise = config.chart.trend.color.rise;
    const down = config.chart.trend.color.down;

    const yaxis = this.yaxis = [
      {value: -1, label: '', line: true, color: down, remove: false},
      {value: 0, label: '', line: true, remove: false},
      {value: 1, label: '', line: true, color: rise, remove: false}
    ];
    yaxis.max = 1;
    yaxis.min = -1;

    const dyaxis = this.dyaxis = [
      {value: -1, label: '', color: down, remove: false},
      {value: 0, label: '', remove: false},
      {value: 1, label: '', color: rise, remove: false}
    ];
    dyaxis.max = 1;
    dyaxis.min = -1;
  }

  calcYAxis() {
    const data = this.data || [];

    if (!data.length) {
      return ;
    }

    const yaxis = this.yaxis;
    const dyaxis = this.dyaxis;
    const pclose = data.pclose;
    let {max, min} = ((data) => {
      let max = Number.MIN_VALUE;
      let min = Number.MAX_VALUE;
      for (let i = 0, ii= data.length; i < ii; i++) {
        let item = data[i];
        if (!item || typeof item['now'] == 'undefined') {
          continue;
        }
        let now = item['now'];
        max = Math.max(max, now);
        min = Math.min(min, now);
      }
      return {max, min};
    }).call(this, data);

    let dv = Math.max(Math.abs(max - pclose), Math.abs(min - pclose));

    yaxis[0].value = (pclose - dv);
    yaxis[0].label = (pclose - dv).toFixed(data.price_base);
    yaxis[1].value = pclose;
    yaxis[1].label = pclose.toFixed(data.price_base);
    yaxis[2].value = (pclose + dv);
    yaxis[2].label = (pclose + dv).toFixed(data.price_base);
    yaxis.max = pclose + dv;
    yaxis.min = pclose - dv;

    dyaxis[0].label = '-' + (dv / pclose * 100).toFixed(2) + '%';
    dyaxis[1].label = '0%';
    dyaxis[2].label = '+' + (dv / pclose * 100).toFixed(2) + '%';
  }

  cy(yv) {
    const {x0, y0, x1, y1} = this.bbox;
    const padding = this.options.grid.padding;
    return super.cy(yv, {
      x0,
      y0: y0 + padding,
      x1,
      y1: y1 - padding
    });
  }
}

Price.dafault = {
  grid: {
    padding: 10
  },
  now: {
    line: {
      color: '#387FED',
      thickness: 1.2
    }
  },
  avg: {
    line: {
      color: '#E6821E',
      thickness: 1.2
    }
  }
};

export default Price;
