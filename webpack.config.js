import webpack from 'webpack';
import path from 'path';
import ExtractTextPlugin from 'extract-text-webpack-plugin';
import config from './config';

module.exports = {
  module: {
    loaders: [
      {
        test: /\.js$/i,
        loader: 'babel-loader',
        exclude: /node_modules/,
        options: {
          presets: ['env']
          //babelrc: false,
          //presets: [["env", { "modules": false, "loose": true }]]
        }
      },
      {
        test: /\.vue$/i,
        exclude: /node_modules/i,
        loader: 'vue-loader',
        options: {
          extractCSS: config.env === 'production'
        }
      },
      {
        test: /\.jsx$/i,
        loader: 'babel-loader',
        exclude: /node_modules/,
        options: {
          presets: ['env', 'react']
          //babelrc: false,
          //presets: [["env", { "modules": false, "loose": true }]]
        }
      },
      {
        test: /\.css/i,
        loader: ExtractTextPlugin.extract('css-loader')
      },
      {
        test: /\.pcss$/i,
        loader: ExtractTextPlugin.extract('css-loader!postcss-loader')
      },
      {
        test: config.assets,
        loader: './src/loaders/url.js'
      }
    ]
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env': {
        NODE_ENV: `"${process.env.NODE_ENV}"`,
        TEST_ENV: `"${process.env.TEST_ENV}"`,
        BASE_URL: `"${config.baseUrl}"`,
        CDN_URL: `"${config.cdnUrl}"`,
        EXT_CFG: `"${process.env.EXT_CFG}"`,
        TARGET: '"client"'
      }
    }),
    //new ExtractTextPlugin("styles.css"),
    /*
    new webpack.optimize.UglifyJsPlugin({
      compress: {
        warnings: false
      }
    })
    */
  ],
  devtool: config.env === 'production' ?
    'inline-source-map' : 'cheap-module-eval-source-map',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, config.env == 'dev' ? 'src' : 'dest'),
    }
  }  
};

