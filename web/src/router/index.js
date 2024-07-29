import { createRouter, createWebHistory } from 'vue-router'
import PkIndexView from "../views/pk/PkIndexView.vue" // 最后文件名也可以不带后缀
import RanklistIndexView from "../views/ranklist/RanklistIndexView.vue"
import RecordIndexView from "../views/record/RecordIndexView.vue"
import UserBotIndexView from "../views/user/bot/UserBotIndexView.vue"
import NotFound from "../views/error/NotFound.vue"

const routes = [
  {
    path: "/", // 如果url是根目录（域名后面不带其他的），则重定向到/pk/页面
    name: "home",
    redirect: "/pk/",
  },
  {
    path: "/pk/", // 注意从域名localhost:8081后面的相对路径开始写
    name: "pk_index", // 给该路径起个名字
    component: PkIndexView, // 把/pk/映射到PkIndexView组件
  },
  {
    path: "/ranklist/",
    name: "ranklist_index",
    component: RanklistIndexView,
  },
  {
    path: "/record/",
    name: "record_index",
    component: RecordIndexView,
  },
  {
    path: "/user/bot/",
    name: "user_bot_index",
    component: UserBotIndexView,
  },
  {
    path: "/404/",
    name: "404",
    component: NotFound,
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

export default router
