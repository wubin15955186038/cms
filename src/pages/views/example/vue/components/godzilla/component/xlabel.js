import Component from '../core/component';
import brush from '../helper/brush';
import _ from '../helper/tools';

class XLabel extends Component {
  constructor({holder, dataCtx, touchCtx, bbox, options}) {
    super({holder, dataCtx, touchCtx, bbox,
      options: Object.assign({}, XLabel.dafault, options)});

    this.select = {};

    this.initialize();
  }

  setData(data) {
    this.data = this.calcData(data);

    return this;
  }

  drawXAxis() {

    const {x0, y0, x1, y1} = this.bbox;
    const xaxis = this.xaxis;
    const width = this.options.xaxis.label.width;
    const size = this.options.xaxis.label.font.size;

    for (const {value, label, align, remove} of xaxis) {
      if (typeof label === 'undefined') {
        continue;
      }

      let x = this.cx(value);

      x = Math.max(x, x0 + width / 2);
      x = Math.min(x, x1 - width / 2);

      let el = brush.label({
        holder: this.holder,
        text: label,
        options: {
          x,
          y: (y0 + y1) / 2,
          size: size,
          width,
          align
        }
      });

      if (remove !== false) {
        //label
        this.labels.push(el);
      }
    }

    return this;
  }

  calcData(data) {
    const tmp = [];
    for (const item of data) {
      if (item && item.visible) {
        tmp[item.index] = {
          index: item.index,
          //time: item.time,
          time_d: item.time_d
          //date: _.format(item.date, 'MM-dd')
        };

        //tmp.push({
        //  index: item.index,
        //  time: item.time,
        //  time_d: item.time_d
        //  //date: _.format(item.date, 'MM-dd')
        //});
      }
    }

    return tmp;
  }

  linefocus(index, x) {
    let {x0, y0, x1, y1} = this.bbox;
    const item = this.data[index];
    const time_d = item.time_d || '     ';
    const time_w = time_d.length * 8;
    const time = this.time;
    time.style.width = time_w + 'px';
    time.style.marginLeft = -time_w / 2 + 'px';
    time.style.display = 'block';
    time.style.left = x + 'px';
    time.innerHTML = item.time_d || '     ';

    //brush.line({
    //  ctx: this.touchCtx,
    //  lines: [
    //    [{x: x - time_w / 2 - 1, y: y0}, {x: x - time_w / 2 - 1, y: y1}],
    //    [{x: x + time_w / 2 + 1, y: y0}, {x: x + time_w / 2 + 1, y: y1}]
    //  ],
    //  options: {
    //    color: 'rgba(0, 0, 0, 0.5)'
    //  }
    //});
  }

  lineend() {
    this.time.style.display = 'none';
  }

  initialize() {
    let {x0, y0, x1, y1} = this.bbox;

    this.time = brush.label({
      holder: this.holder,
      text: '',
      options: {
        x: 100,
        y: (y0 + y1) / 2,
        width: this.options.mlabel.width,
        height: 19,
        size: 12,
        color: '#D68B41',
        zIndex: 1,
        align: 'center',
        bgColor: '#fff',
        display: 'none',
        opacity: 1,
        className: 'weui_line_left weui_line_right'
      }
    });

    return this;
  }
}

XLabel.dafault = {
  mlabel: {
    width: 40
  },
  xaxis: {
    label: {
      width: 100,
      font: {
        size: 12
      }
    }
  }
};

export default XLabel;
