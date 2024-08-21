import { createStore } from 'vuex'
import ModuleUser from './user'
import ModulePk from './pk'

export default createStore({
  state: {
  },
  getters: {
  },
  mutations: {
  },
  actions: {
  },
  modules: { //把user.js等文件中定义的全局变量导入进来。要善于利用Module对全局变量进行分类
    user: ModuleUser,
    pk: ModulePk,
  }
})
