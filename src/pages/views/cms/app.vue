<template>
  <div class="wrapper">
    <header class="main-header">
      <!-- Logo -->
      <a href="index2.html" class="logo">
        <!-- mini logo for sidebar mini 50x50 pixels -->
        <span class="logo-mini"><b>UMS</b></span>
        <!-- logo for regular state and mobile devices -->
        <span class="logo-lg"><b></b>UMS</span>
      </a>
      <!-- Header Navbar: style can be found in header.less -->
      <nav class="navbar navbar-static-top">
        <!-- Sidebar toggle button-->
        <a href="#" class="sidebar-toggle" data-toggle="push-menu" role="button">
          <span class="sr-only">Toggle navigation</span>
        </a>
        <div class="navbar-custom-menu">
          <button type="button" class="btn btn-block btn-primary" @click="logout">退出</button>
        </div>
        <!-- <div class="navbar-custom-menu">
          <ul class="nav navbar-nav">
            <li class="dropdown user user-menu">
              <a href="#" class="dropdown-toggle" data-toggle="dropdown">
                <img src="../../vendors/AdminLTE-2.4.3/dist/img/user2-160x160.jpg" class="user-image" alt="User Image">
                <span class="hidden-xs">Hi, Administrator</span>
              </a>
              <ul class="dropdown-menu">
                <li class="user-header">
                  <img src="../../vendors/AdminLTE-2.4.3/dist/img/user2-160x160.jpg" class="img-circle" alt="User Image">

                  <p>
                    Alexander Pierce - Web Developer
                    <small>Member since Nov. 2012</small>
                  </p>
                </li>
                <li class="user-body">
                  <div class="row">
                    <div class="col-xs-4 text-center">
                      <a href="#">Followers</a>
                    </div>
                    <div class="col-xs-4 text-center">
                      <a href="#">Sales</a>
                    </div>
                    <div class="col-xs-4 text-center">
                      <a href="#">Friends</a>
                    </div>
                  </div>
                </li>
                <li class="user-footer">
                  <div class="pull-left">
                    <a href="#" class="btn btn-default btn-flat">Profile</a>
                  </div>
                  <div class="pull-right">
                    <a href="#" class="btn btn-default btn-flat">Sign out</a>
                  </div>
                </li>
              </ul>
            </li>
          </ul>
        </div> -->
      </nav>
    </header>
    <!-- Left side column. contains the logo and sidebar -->
    <aside class="main-sidebar">
      <!-- sidebar: style can be found in sidebar.less -->
      <section class="sidebar">
        <!-- search form -->
        <!-- <form action="#" method="get" class="sidebar-form">
          <div class="input-group">
            <input type="text" name="q" class="form-control" placeholder="搜索">
            <span class="input-group-btn">
                  <button type="submit" name="search" id="search-btn" class="btn btn-flat"><i class="fa fa-search"></i>
                  </button>
                </span>
          </div>
        </form> -->
        <!-- /.search form -->
        <!-- sidebar menu: : style can be found in sidebar.less -->
        <ul class="sidebar-menu" data-widget="tree">
          <!-- <li class="header">导航</li> -->
          <li class="treeview" v-for="firstMenu of menus" :key="firstMenu.id">
            <a href="javascript: void 0;" @click="onSelect(firstMenu)">
              <i class="fa fa-edit"></i> <span>{{ firstMenu.name }}</span>
              <span class="pull-right-container" v-if="firstMenu.children">
                <i class="fa fa-angle-left pull-right"></i>
              </span>
            </a>
            <ul class="treeview-menu" v-if="firstMenu.children" >
              <li v-for="secondMenu of firstMenu.children" v-bind:class="{ active: secondMenu.active }" :key="secondMenu.id">
                <a href="javascript: void 0;" @click="onSelect(firstMenu, secondMenu)"><i class="fa fa-circle-o"></i>{{ secondMenu.name }}</a>
              </li>
            </ul>
          </li> 
        </ul>
      </section>
      <!-- /.sidebar -->
    </aside>

    <!-- Content Wrapper. Contains page content -->
    <div class="content-wrapper __container">
      <section class="content-header">
        <h1>
          {{ header.title }}
        </h1>
        <!--
        <ol class="breadcrumb">
          <li><a href="#"><i class="fa fa-dashboard"></i> Home</a></li>
          <li><a href="#">Tables</a></li>
          <li class="active">Data tables</li>
        </ol>
        -->
      </section>
      <!-- Content Header (Page header) -->
      <!-- <section class="content-header">
        <h1>
          {{ firstMenu.name }}
          <small>{{ secondMenu.name }}</small>
        </h1>
        <ol class="breadcrumb">
          <li><a href="#"><i class="fa fa-dashboard"></i> Home</a></li>
          <li class="active">{{ firstMenu.name }}</li>
        </ol>
      </section> -->

      <!-- Main content -->
      <section class="__content">
        <router-view class='__view'></router-view> 
      </section>
      <!-- /.content -->
    </div>

    <!-- Control Sidebar -->
    <aside class="control-sidebar control-sidebar-dark">
      <!-- Create the tabs -->
      <ul class="nav nav-tabs nav-justified control-sidebar-tabs">
        <li><a href="#control-sidebar-home-tab" data-toggle="tab"><i class="fa fa-home"></i></a></li>
        <li><a href="#control-sidebar-settings-tab" data-toggle="tab"><i class="fa fa-gears"></i></a></li>
      </ul>
      <!-- Tab panes -->
      <div class="tab-content">
        <!-- Home tab content -->
        <div class="tab-pane" id="control-sidebar-home-tab">
          <h3 class="control-sidebar-heading">Recent Activity</h3>
          <ul class="control-sidebar-menu">
            <li>
              <a href="javascript:void(0)">
                <i class="menu-icon fa fa-birthday-cake bg-red"></i>

                <div class="menu-info">
                  <h4 class="control-sidebar-subheading">Langdon's Birthday</h4>

                  <p>Will be 23 on April 24th</p>
                </div>
              </a>
            </li>
            <li>
              <a href="javascript:void(0)">
                <i class="menu-icon fa fa-user bg-yellow"></i>

                <div class="menu-info">
                  <h4 class="control-sidebar-subheading">Frodo Updated His Profile</h4>

                  <p>New phone +1(800)555-1234</p>
                </div>
              </a>
            </li>
            <li>
              <a href="javascript:void(0)">
                <i class="menu-icon fa fa-envelope-o bg-light-blue"></i>

                <div class="menu-info">
                  <h4 class="control-sidebar-subheading">Nora Joined Mailing List</h4>

                  <p>nora@example.com</p>
                </div>
              </a>
            </li>
            <li>
              <a href="javascript:void(0)">
                <i class="menu-icon fa fa-file-code-o bg-green"></i>

                <div class="menu-info">
                  <h4 class="control-sidebar-subheading">Cron Job 254 Executed</h4>

                  <p>Execution time 5 seconds</p>
                </div>
              </a>
            </li>
          </ul>
          <!-- /.control-sidebar-menu -->

          <h3 class="control-sidebar-heading">Tasks Progress</h3>
          <ul class="control-sidebar-menu">
            <li>
              <a href="javascript:void(0)">
                <h4 class="control-sidebar-subheading">
                  Custom Template Design
                  <span class="label label-danger pull-right">70%</span>
                </h4>

                <div class="progress progress-xxs">
                  <div class="progress-bar progress-bar-danger" style="width: 70%"></div>
                </div>
              </a>
            </li>
            <li>
              <a href="javascript:void(0)">
                <h4 class="control-sidebar-subheading">
                  Update Resume
                  <span class="label label-success pull-right">95%</span>
                </h4>

                <div class="progress progress-xxs">
                  <div class="progress-bar progress-bar-success" style="width: 95%"></div>
                </div>
              </a>
            </li>
            <li>
              <a href="javascript:void(0)">
                <h4 class="control-sidebar-subheading">
                  Laravel Integration
                  <span class="label label-warning pull-right">50%</span>
                </h4>

                <div class="progress progress-xxs">
                  <div class="progress-bar progress-bar-warning" style="width: 50%"></div>
                </div>
              </a>
            </li>
            <li>
              <a href="javascript:void(0)">
                <h4 class="control-sidebar-subheading">
                  Back End Framework
                  <span class="label label-primary pull-right">68%</span>
                </h4>

                <div class="progress progress-xxs">
                  <div class="progress-bar progress-bar-primary" style="width: 68%"></div>
                </div>
              </a>
            </li>
          </ul>
          <!-- /.control-sidebar-menu -->
        </div>
      </div>
    </aside>
    <!-- /.control-sidebar -->
    <!-- Add the sidebar's background. This div must be placed
        immediately after the control sidebar -->
    <div class="control-sidebar-bg"></div>
  </div>
</template>

<style lang='postcss' scoped>
  .__container {
    position: relative;
  }

  .__content {
    box-sizing: border-box;
    padding: 10px;
    width: 100%;
  }

  .__view {
    width: 100%;
    height: 100%;
    padding: 10px;
    background-color: #fff;
  }
  .navbar-custom-menu {
    display: flex;
    align-items: center;
    height: 50px;
    .btn {
      width: 80px;
      height: 30px;
      margin-right: 15px;
    }
  }
</style>

<script>
import $ from 'jQuery';
import http from '../../../helpers/http';
import { mapState } from 'vuex';
import { tgtURL, getUnique, isArray, qs, isEqualObject, getData } from './helpers/utils';
import Vue from 'vue';
import config from '../../../../config';

export default {
  data() {
    return {
      header: {
        title: ''
      },
      menus: [],
      view: {
        width: 0,
        height: 300
      }
    };
  },
  methods: {
    async initMenu() {
      /*
      const { data } = await http({
        method: 'post',
        url: '/form/find',
        params: {
          form: 'system_menus'
        },
        data: {
          alias: 'gt-ums'
        }
      });
      */
      const { data } = await http({
        url: '/login/menus'
      });

      this.menus = ((menus) => {
        const iterator = (menus) => {
          for (const menu of menus) {
            if (menu.path) {
              menu.id = getUnique();
            }

            if (menu.children && menu.children.length) {
              iterator(menu.children);
            }
          }
        };

        iterator(menus);

        return menus;
      })(getData(data, 'menus'));

      /*
      [ 
        {
          name: '系统管理',
          children: [ 
            {
              name: '表单管理',
              path: '/form',
              query: {
                form: 'system_forms'
              }
            }, 
            {
              name: '字段管理',
              path: '/form',
              query: {
                form : 'system_form_fields'
              }
            }
          ]
        }
      ]
      */
    },
    initView() {
      this.view = {
        width: $(document).width(),
        height: $(document).height() - 95
      };
    },
    goMenu(menu) {
      if (menu.target == '_blank') {
        return window.open(menu.path); 
      }

      this.header.title = menu.name;

      const path = isArray(menu.path) ? menu.path[0] : menu.path;
      const url = `${menu.path}${menu.query ? '?' + qs.stringify(menu.query) : ''}`; 

      this.$router.push(url);
    },
    onSelect(firstMenu, secondMenu) {
      const { menus } = this;
      for (let i = 0, ii = menus.length; i < ii; i++) {
        const menu = menus[i];

        Vue.set(this.menus[i], 'active', menu.id == firstMenu.id);
        if (menu.id == firstMenu.id && menu.path) {
          this.goMenu(menu);
          continue;
        }

        if (!secondMenu) {
          continue;
        }

        const children = menu.children;
        if (!children || !children.length) {
          continue;
        }

        for (let j = 0, jj = children.length; j < jj; j++) {
          const menu = children[j];

          Vue.set(this.menus[i].children[j], 'active', menu.id == secondMenu.id);
          if (menu.id == secondMenu.id && menu.path) {
            this.goMenu(menu);
            continue;
          }
        }
      }
    },
    async logout() {
      try {
        await http({
          method: 'post',
          url: '/login/logout'
        });
        location.href = '/login';
      } catch ({ err_code, err_desc }) {
        alert(err_desc);
      }
    }
  },
  mounted() {
    this.initMenu();

    this.initView();
  },
  watch: {
    $route(to, from){
      const menu = (() => {
        let tgtMenu = null;
        const iterator = (menus) => {
          for (const menu of menus) {
            if (menu.path) {
              const paths = isArray(menu.path) ? menu.path: [ menu.path ];
              for (const path of paths) {
                if (path == menu.path && isEqualObject(to.query || {}, menu.query || {}, [ '__ob__' ])) {
                  tgtMenu = menu;
                }
              }
            }

            if (menu.children && menu.children.length) {
              iterator(menu.children);
            }
          }
        };

        iterator(this.menus);

        return tgtMenu;
      })() || {};
      
      this.header.title = menu.name || '';
  
    }
  }
};
</script>
