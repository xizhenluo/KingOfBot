<!-- .vue文件中的注释格式 -->
<!-- (1)template标签和标签之外的注释，用本注释的格式 -->
<!-- (2)script标签中的注释，单行注释用//，多行注释用/* */ -->
<!-- (3)style标签中的注释，只能用/* */ -->

<!-- template标签是写html的，设计页面的框架和整体布局 -->
<template>
  <NavBar /> <!-- 使用NavBar组件 -->
  <router-view/>
</template>

<!-- script标签是写js文件的，包含export default {...} 和 import 'name' from '文件路径' 两个部分 -->
<script>
// import用于引入组件
import NavBar from "@/components/NavBar.vue" // 引入编写的NavBar组件
import "bootstrap/dist/css/bootstrap.min.css" // 导入bootstrap的依赖
import "bootstrap/dist/js/bootstrap"
//import $ from "jquery"

// export用于描述该组件或页面的名字(name)；描述该组件或页面中用到的其他组件(components)
export default {
  components: {
    NavBar
  },

  setup() {
    // $.ajax ({
    //   url: "http://localhost:3000/user/account/token/",
    //   type: "post",
    //   data: {
    //     username: "a",
    //     password: "pa",
    //   },
    //   success(resp) {
    //     console.log(resp)
    //   },
    //   error(resp) {
    //     console.log(resp)
    //   }
    // })

    // $.ajax ({
    //   url: "http://localhost:3000/user/account/info/",
    //   type: "get",
    //   headers: {
    //     Authorization: "Bearer " + "eyJhbGciOiJIUzI1NiJ9.eyJqdGkiOiI5NmJjOTYzMjA1MzM0N2E1OWQzM2UwZGU5OTMzZTkxZCIsInN1YiI6IjEiLCJpc3MiOiJzZyIsImlhdCI6MTcyMzc5MTgzMSwiZXhwIjoxNzI1MDAxNDMxfQ.GzU5iuwD5fRH9ulsxyjOP5A0iRt2K2Le1TGISz0l3uM"
    //   },
    //   success(resp) {
    //     console.log(resp)
    //   },
    //   error(resp) {
    //     console.log(resp)
    //   }
    // })

    // $.ajax ({
    //   url: "http://localhost:3000/user/account/register/",
    //   type: "post",
    //   data: {
    //     username: "d",
    //     password: "pd",
    //     confirmedPassword: "pdd",
    //   },
    //   success(resp) {
    //     console.log(resp)
    //   },
    //   error(resp) {
    //     console.log(resp)
    //   }
    // })
  }
}
</script>

<!-- style标签是写css文件的，用于定义css样式 -->
<style> /* scoped属性用于使该页面中的设置不会影响其他页面，但是设置背景图的话就不能带scoped属性 */
body {
  background-image: url("@/assets/images/background.png"); /* @表示/src目录 */
  background-size: cover; /* 设置100%填充 */
}
</style>