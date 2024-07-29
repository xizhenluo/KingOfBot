<!-- .vue文件中的注释格式 -->
<!-- (1)template标签和标签之外的注释，用本注释的格式 -->
<!-- (2)script标签中的注释，单行注释用//，多行注释用/* */ -->
<!-- (3)style标签中的注释，只能用/* */ -->

<!-- template标签是写html的，设计页面的框架和整体布局 -->
<template>
  <div>
    <div>Bot昵称：{{ bot_name }}</div> <!-- 在template中使用ref变量时，不需要.value，而是用 {{  }} 直接解包（取值） -->
    <div>Bot战力：{{ bot_rating }}</div>
  </div>
  <router-view/>
</template>

<!-- script标签是写js文件的，包含export default {...} 和 import 'name' from '文件路径' 两个部分 -->
<script>
// import用于引入组件
import $ from 'jquery' // 前后端交互需要引入该组件
import { ref } from 'vue' // 使用ref变量需要引入的组件

// export用于描述该组件或页面的名字(name)；描述该组件或页面中用到的其他组件(components)
export default {
  name: "App", // 注意属性之间必须用 , 隔开
  setup: () => {
    let bot_name = ref("") // 定义一个变量，用ref()接收参数并包装在一个带有.value属性的ref对象bot_name中返回
    let bot_rating = ref("") // let是可重新赋值的变量，而const不可重新赋值（但如果声明的是对象则仍然可以修改对象属性）

    $.ajax({ // jQuery对象上定义的Ajax方法，调用该方法后，浏览器会向服务器发送一个http请求
      // 注意，该前端的域名是localhost:8081，而调用的后端域名为localhost:3000，存在跨域问题
      // 解决跨域问题的方法：在后端的根包com/kob/backend下创建一个config包，在config包中创建一个CorsConfig类
      /* 前端向服务器发送url请求，后端的Controller会根据url定位到并调用getBotInfo()函数，
      并返回数据给前端，前端获取到数据后执行后续操作 */
      url: "http://localhost:3000/pk/getBotInfo/", // 注意逗号
      type: "get", // 请求类型只有两种，get获取，post发送
      // 获取成功后执行success中定义的函数（此处写成了匿名函数，即resp是服务器返回的形参）
      success: resp => {
        // console.log(resp) // console.log() 用于在日志(F12)中查看变量是否成功获取到
        bot_name.value = resp.name // bot_name和bot_rating都是ref变量，需要用.value属性进行赋值
        bot_rating.value = resp.rating
      }
    })

    return { // 返回的值才可以在template中调用
      bot_name,
      bot_rating
    }
  }
}
</script>

<!-- style标签是写css文件的，用于定义css样式 -->
<style> /* scoped属性用于使该页面中的设置不会影响其他页面，但是设置背景图的话就不能带scoped属性 */
body {
  background-image: url("@/assets/background.png"); /* @表示/src目录 */
  background-size: cover; /* 设置100%填充 */
}
</style>
