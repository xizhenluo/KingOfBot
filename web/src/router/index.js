import { createRouter, createWebHistory } from 'vue-router'
import PkIndexView from "../views/pk/PkIndexView.vue" // 最后文件名也可以不带后缀
import RanklistIndexView from "../views/ranklist/RanklistIndexView.vue"
import RecordIndexView from "../views/record/RecordIndexView.vue"
import UserBotIndexView from "../views/user/bot/UserBotIndexView.vue"
import NotFound from "../views/error/NotFound.vue"
import UserAccountLoginView from "../views/user/account/UserAccountLoginView.vue"
import UserAccountRegisterView from "../views/user/account/UserAccountRegisterView.vue"
import store from '../store/index' // 因为需要读取登录状态

const routes = [
  {
    path: "/", // 如果url是根目录（域名后面不带其他的），则重定向到/pk/页面
    name: "home",
    redirect: "/pk/",
    meta: { // mata域用来放额外的信息（例如是否需要授权），meta这个名字是自定义的
      requestAuth: true,
    },
  },
  {
    path: "/pk/", // 注意从域名localhost:8081后面的相对路径开始写
    name: "pk_index", // 给该路径起个名字
    component: PkIndexView, // 把/pk/映射到PkIndexView组件
    meta: {
      requestAuth: true,
    },
  },
  {
    path: "/ranklist/",
    name: "ranklist_index",
    component: RanklistIndexView,
    meta: {
      requestAuth: true,
    },
  },
  {
    path: "/record/",
    name: "record_index",
    component: RecordIndexView,
    meta: {
      requestAuth: true,
    },
  },
  {
    path: "/user/bot/",
    name: "user_bot_index",
    component: UserBotIndexView,
    meta: {
      requestAuth: true,
    },
  },
  {
    path: "/user/account/login/",
    name: "user_account_login",
    component: UserAccountLoginView,
    meta: {
      requestAuth: false,
    },
  },
  {
    path: "/user/account/register/",
    name: "user_account_register",
    component: UserAccountRegisterView,
    meta: {
      requestAuth: false,
    },
  },
  {
    path: "/404/",
    name: "404",
    component: NotFound,
    meta: {
      requestAuth: false,
    },
  },
  {
    path: "/:catchAll(.*)", // 匹配顺序从上到下，所以前面都不匹配则重定向到404页面。（其中.*表示任意字符）
    redirect: "/404/",
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => { // 在每次通过router进入某个页面之前会执行的函数
  // to表示需要跳转到的目标页面，from表示从哪个页面跳转，next表示执行的操作

  const jwt_token = localStorage.getItem("jwt_token") //每次路由之前先从localStorage里面取出jwt_token
  if (jwt_token) { // 如果jwt_token存在，则在内存中更新token
    store.commit("updateToken", jwt_token)
    store.dispatch("getInfo", { // 验证token是否有效，是则跳转到目标页面，否则删除localStorage中的jwt_token并且跳转到登录页面
      success() {
        next()
      },
      error() {
        localStorage.removeItem('jwt_token')
        next({name: "user_account_login"})
      }
    })
  } else { // 如果jwt_token不存在，则判断目标页面是否需要授权
    if (to.meta.requestAuth && !store.state.user.is_login) { //如果目标页面需要授权而未登录，则跳转到登录页面
      next({name: "user_account_login"})
    } else { //否则，直接跳转到目标页面
      next()
    }
  }
})

export default router
