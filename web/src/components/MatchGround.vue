<!-- 定义一个匹配界面的边框 -->

<template>
    <div class="matchground">
        <div class="row">
            <div class="col-6">
                <div class="user-photo">
                    <img :src="$store.state.user.photo" alt="">
                </div>
                <div class="user-username">
                    {{ $store.state.user.username }}
                </div>
            </div>
            <div class="col-6">
                <div class="user-photo">
                    <img :src="$store.state.pk.opponent_photo" alt="">
                </div>
                <div class="user-username">
                    {{ $store.state.pk.opponent_username }}
                </div>
            </div>
            <div class="col-12" style="text-align: center; padding-top: 15vh">
                <button @click="click_match_btn" type="button" class="btn btn-warning btn-lg">{{ match_btn_info }}</button>
            </div>
        </div>
    </div>
</template>

<script>
import { ref } from 'vue'
import { useStore } from 'vuex'

export default {
    setup() {
        let match_btn_info = ref("开始匹配");
        const store = useStore();

        const click_match_btn = () => {
            if (match_btn_info.value === "开始匹配") {
                match_btn_info.value = "取消匹配";
                store.state.pk.socket.send(JSON.stringify({ // send()是websocket的一个api，用于向后端发送字符串；JSON.stringify()可以把json封装成字符串
                    event: "start-matching",
                }))
            } else {
                match_btn_info.value = "开始匹配";
                store.state.pk.socket.send(JSON.stringify({
                    event: "stop-matching",
                }))
            }
        };

        return {
            match_btn_info,
            click_match_btn,
        }
    }
}
</script>

<style scoped>
div.matchground {
    width: 60vw; /* 60%的浏览器宽度 */ /* 注意这是在css中，所以必须带分号; */
    height: 70vh;
    /*background: lightblue;*/
    margin: 40px auto; /* 距离上边距40px，auto左右居中 */
    background-color: rgba(50, 50, 50, 0.5); /* 灰色，透明度0.5 */
}

div.user-photo {
    text-align: center;
    padding-top: 10vh;
}
div.user-photo > img {
    border-radius: 50%;
    width: 20vh;
}
div.user-username {
    text-align: center;
    font-size: 24px; /*字号*/
    font-weight: 600; /*加粗*/
    color: white;
    padding-top: 2vh;
}

</style>