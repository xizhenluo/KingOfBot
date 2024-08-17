import { createStore } from 'vuex'
import ModuleUser from './user'

export default createStore({
  state: {
  },
  getters: {
  },
  mutations: {
  },
  actions: {
  },
  modules: { //把user.js中定义的全局变量导入进来
    user: ModuleUser,
  }
})
