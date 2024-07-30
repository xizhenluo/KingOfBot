<!-- 定义一个游戏界面的边框 -->

<template>
    <div class="playground">
        <GameMap />
    </div>
</template>

<script>
import GameMap from "./GameMap.vue"

export default {
    components: {
        GameMap,
    }
}
</script>

<style scoped>
div.playground {
    width: 60vw; /* 60%的浏览器宽度 */ /* 注意这是在css中，所以必须带分号; */
    height: 70vh;
    /*background: lightblue;*/
    margin: 40px auto; /* 距离上边距40px，auto左右居中 */
}
</style>