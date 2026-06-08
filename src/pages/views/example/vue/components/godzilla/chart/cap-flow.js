import Chart from '../core/chart';
import Doughnut from '../component/doughnut';
import Pie from '../component/pie';
import Component from '../core/component';

class CapFlow extends Chart {
  constructor({el, options}) {
    super({el, options: Object.assign({}, CapFlow.dafault, options)});
  }
  render() {
    const {x0, y0, x1, y1} = this.bbox;

    const radius = Math.abs(y1 - y0) < Math.abs(x1 - x0) ?
      Math.abs(y1 - y0) / 2 - 15 : Math.abs(x1 - x0) / 2 - 15;

    this.doughnut = new Doughnut({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0,
        x1,
        y1
      },
      options: {
        startAngle: -Math.PI * .5,
        radius: radius,
        thickness: radius * .2
      }
    });

    this.pie = new Pie({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0,
        x1,
        y1
      },
      options: {
        startAngle: -Math.PI * .5,
        radius: radius * .7,
        legend: {
          data: [
            {label: '买入', color: '#D82903'},
            {label: '卖出', color: '#2DAD09'}
          ]
        }
      }
    });

    //this.drawCaption('单位: 万元')
  }

  setData(data = {}) {
    const { capflow = {}, price_base } = data;
    if (capflow.bin === null 
      || typeof capflow.bin == 'undefined'
      || capflow.in === 0  
      || capflow.out === 0) {
      this.norecord.style.display = 'block';
      return;
    }

    this.norecord.style.display = 'none';

    const {x0, y0, x1, y1} = this.bbox;
    const scale = Math.pow(10, data.price_base);

    this.doughnut.clear();
    this.pie.clear();

    //this.data = this.formatData(data);
    this.doughnut.setData([
      {value: Math.abs(capflow.bin / 10000 / scale), label: '大单流入', color: '#D82903'},
      {value: Math.abs(capflow.bout / 10000 / scale), label: '大单流出', color: '#2DAD09'},
      {value: (Math.abs(capflow.min) + Math.abs(capflow.sin)) / 10000 / scale, label: '小单流入', color: '#D82903'},
      {value: (Math.abs(capflow.mout) + Math.abs(capflow.sout)) / 10000 / scale, label: '小单流出', color: '#2DAD09'},
    ]);

    this.pie.setData([
      {value: (Math.abs(capflow.bin) + Math.abs(capflow.bout)) / 10000 / scale, label: '大单', color: '#C43C30'}, //'#D68365', '#C43C30', #FD617A
      {value: ((Math.abs(capflow.min) + Math.abs(capflow.mout) + Math.abs(capflow.sin) + Math.abs(capflow.sout)) / 10000 / scale), label: '小单', color: '#2D4453'}, //'#5F9FA8', '#2D4453', #FFD63A
    ]);

    this.toDataImg();

    return this;
  }

  formatData(data) {
    return this.data;
  }

}

CapFlow.dafault = {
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

CapFlow.const = {

};

export default CapFlow;
