<!-- 游戏地图组件 -->

<template>
    <div ref="parent" class="gamemap"> <!-- 把parent指向div -->
        <canvas ref="canvas" tabindex="0"></canvas> <!-- 游戏地图是创建在一张画布上的 --> <!-- tabindex属性为0，使得canvas能获取用户输入 -->
    </div>
</template>

<script>
import { GameMap } from '@/assets/scripts/GameMap';  // 要使用GameMap类的对象
import { ref, onMounted } from 'vue'; // 要引入canvas的内容
import { useStore } from 'vuex';

export default {
    setup() {
        const store = useStore();

        let parent = ref(null)
        let canvas = ref(null)

        // 当组件挂载完后需要执行onMounted函数
        onMounted(() => {
            store.commit("updateGameObject", new GameMap(canvas.value.getContext('2d'), parent.value, store)) // 创建一个GameMap对象并且存储在全局变量中
        })
        return {
            parent,
            canvas,
        }
    }
}
</script>

<style scoped>
div.gamemap {
    width: 100%; /* 设置为父元素（PlayGround）长度的100% */
    height: 100%;
    display: flex; /* 设置居中需要使用flex属性 */
    justify-content: center; /* 水平居中 */
    align-items: center; /* 竖直居中 */
}
</style>