<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
  <div class="container"> <!-- 如果用container-fluid就会比较宽 -->
    <!-- <a class="navbar-brand" href="/">KingOfBots</a> --> <!-- 商标 --> <!-- 通过修改超链接href的值可以实现点击跳转 -->
    <!-- 上述使用<a></a>的方法会导致每次切换页面时重新刷新，可以换成如下用<router-link></router-link> -->
    <router-link class="navbar-brand" :to="{name: 'home'}">KingOfBots</router-link> <!-- 跳转页面可以用定义的name来引导 -->
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarText" aria-controls="navbarText" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navbarText">
      <ul class="navbar-nav me-auto mb-2 mb-lg-0">
        <li class="nav-item">
          <router-link :class="route_name == 'pk_index' ? 'nav-link active' : 'nav-link'" :to="{name: 'pk_index'}">对战</router-link>
        </li>
        <li class="nav-item">
          <router-link :class="route_name == 'record_index' ? 'nav-link active' : 'nav-link'" :to="{name: 'record_index'}">对局列表</router-link>
        </li>
        <li class="nav-item">
          <router-link :class="route_name == 'ranklist_index' ? 'nav-link active' : 'nav-link'" :to="{name: 'ranklist_index'}">排行榜</router-link>
        </li>
        <!-- 上述注意事项：如果要使用表达式，就需要加上:，上述三目运算使得class能够根据情况选择不同的值 -->
      </ul>
      <!-- 导航栏右半部分，是下滑菜单 -->
      <ul class="navbar-nav" v-if="$store.state.user.is_login"> <!--$表示取值-->
        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
            {{ $store.state.user.username }}
          </a>
          <ul class="dropdown-menu">
            <li><router-link class="dropdown-item" :to="{name: 'user_bot_index'}">我的Bot</router-link></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" @click="logout">退出</a></li>
          </ul>
        </li>
      </ul>

      <ul class="navbar-nav" v-else>
        <li class="nav-item dropdown">
          <router-link class="nav-link" :to="{name: 'user_account_login'}" role="button">
            登录
          </router-link>
        </li>
        <li class="nav-item dropdown">
          <router-link class="nav-link" :to="{name: 'user_account_register'}" role="button">
            注册
          </router-link>
        </li>
      </ul>

    </div>
  </div>
</nav>
</template>

<script>

import { useRoute } from 'vue-router'; // 引入获取当前页面路径所需的组件
import { computed } from 'vue'; // 引入对变量做实时计算所需的组件
import { useStore } from 'vuex';

export default {
    setup() {
        const store = useStore();
        const route = useRoute() // 取出当前所在的页面路径
        let route_name = computed(() => route.name) // 计算route的name，赋值给变量route_name
        
        const logout = () => {
          store.dispatch("logout")
        }
        return {
            route_name,
            logout,
        }
    }
}

</script>

<style scoped>
</style>