import Chart from '../core/chart';
import Column from '../component/column';
import XLabel from '../component/xlabel';
import Component from '../core/component';
import _ from '../helper/tools';
import brush from '../helper/brush';

class FiveBrunt extends Chart {
  constructor({el, options}) {
    super({el, options: Object.assign({}, FiveBrunt.dafault, options)});
  }
  render() {
    const {x0, y0, x1, y1} = this.bbox;
    const height = 12;//this.options.xaxis.label.height;

    this.column = new Column({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0: y0,
        x1,
        y1: y1 - height - 10
      }
    });

    this.xlabel = new XLabel({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0: y1 - height + 5,
        x1,
        y1: y1 + 5
      },
      options: {
        xaxis: {
          label: {
            width: 40,
            font: {
              size: 13
            }
          }
        }
      }
    });

    //this.drawCaption('单位: 万元')
  }

  setData(data) {
    if (!data === null || !data.length) { 
      this.norecord.style.display = 'block';
      return;
    }

    this.data = this.formatData(data);
    this.xaxis = this.calcXAxis(data);
    this.column.clear().setXAxis(this.xaxis).setData(this.data);
    this.xlabel.clear().setXAxis(this.xaxis).setData(this.data).drawXAxis();
    this.toDataImg();
  }

  formatData(data) {
    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      item.index = i;
      item.brunt_net_in = item.huge_net_in + item.big_net_in;
    }
    return data;
  }

  calcXAxis() {
    const data = this.data;
    const xaxis = this.xaxis = [];

    for (const item of data) {
      xaxis.push({
        value: item.index,
        label: _.format(new Date(item.trd_dt), 'MM-dd'),
        align: 'center',
        line: false
      });
    }

    xaxis.min = 0 - 0.5;
    xaxis.max = data.length - 1 + 0.5;

    return xaxis;
  }
}

FiveBrunt.dafault = {
  xaxis: {
    label: {
      height: 20
    },
    bar: {
      extra: 30,
      thickness: 5
    }
  }
};

FiveBrunt.const = {

};

export default FiveBrunt;
