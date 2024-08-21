<!-- 对战的主界面 -->

<template>
    <PlayGround v-if="$store.state.pk.status === 'playing'"/>
    <MatchGround v-if="$store.state.pk.status === 'matching'"/>
    <ResultBoard v-if="$store.state.pk.loser !== 'none'"/>
</template>

<script>
import PlayGround from "../../components/PlayGround.vue"
import MatchGround from "../../components/MatchGround.vue"
import ResultBoard from "../../components/ResultBoard.vue"
import { onMounted, onUnmounted } from 'vue' // 分别是组件被挂载和卸载时执行的函数
import { useStore } from 'vuex' // 通过useStore把全局变量引入

export default {
    components: {
        PlayGround,
        MatchGround,
        ResultBoard,
    },
    setup() {
        const store = useStore();
        let socket = null;
        const socketUrl = `ws://localhost:3000/websocket/${store.state.user.token}/`; // websocket协议的url相比于http协议，只需要把http改成ws
        
        onMounted(() => { // 当当前组件被挂载（打开）时，需要执行的操作
            store.commit("updateOpponent", {
                username: "我的对手",
                photo: "https://cdn.acwing.com/media/article/image/2022/08/09/1_1db2488f17-anonymous.png",
            })
            
            socket = new WebSocket(socketUrl);

            socket.onopen = () => { // 与后端类似，onopen这些函数都是自带的
                console.log("connected!");
                store.commit("updateSocket", socket);
            }

            socket.onmessage = msg => {
                const data = JSON.parse(msg.data); //Spring定义的msg会把数据放在data里面传过来
                if (data.event === "start-matching") {
                    store.commit("updateOpponent", {
                        username: data.opponent_username,
                        photo: data.opponent_photo,
                    });
                    setTimeout(() => {
                        store.commit("updateStatus", "playing");
                    }, 1000); // 1000毫秒之后才执行
                    store.commit("updateGame", data.game);
                } else if (data.event === "move") {
                    console.log(data);
                    const game = store.state.pk.gameObject;
                    const [snake0, snake1] = game.snakes;
                    snake0.set_direction(data.player1_direction);
                    snake1.set_direction(data.player2_direction);
                } else if (data.event === "result") {
                    const game = store.state.pk.gameObject;
                    const [snake0, snake1] = game.snakes;
                    if (data.loser === "all" || data.loser === "player1") {
                        snake0.status = "die";
                    }
                    if (data.loser === "all" || data.loser === "player2") {
                        snake1.status = "die";
                    }
                    store.commit("updateLoser", data.loser);
                    console.log(data);
                }
            }

            socket.onclose = () => {
                console.log("disconnected!");
            }
        }),

        onUnmounted(() => { //当当前组件被卸载（关闭）时
            socket.close(); // 这一句非常重要，因为每一次挂载都会建立一个新的连接，如果没有这句话就会导致旧连接持续存在
            store.commit("updateStatus", "matching");
        })
    }
    

}
</script>

<style scoped>
</style>