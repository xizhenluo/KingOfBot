<template>
    <div class="result-board">
        <div class="result-board-text" v-if="$store.state.pk.loser === 'all'">
            Draw
        </div>
        <div class="result-board-text" v-else-if="$store.state.pk.loser === 'player1' && $store.state.pk.player1_id == $store.state.user.id"> <!--第二个判断的等号不能是三等号，因为一个是整数一个是字符串，因此需要用双等号-->
            You Lose.
        </div>
        <div class="result-board-text" v-else-if="$store.state.pk.loser === 'player2' && $store.state.pk.player2_id == $store.state.user.id">
            You Lose.
        </div>
        <div class="result-board-text" v-else>
            You Win!
        </div>
        <div class="result-board-btn" style="text-align: center; padding-top: 10vh">
            <button @click="restart" type="button" class="btn btn-warning btn-lg">再来一局</button>
        </div>
    </div>
</template>

<script>
import { useStore } from 'vuex'

export default {
    setup() {
        const store = useStore();
        const restart = () => {
            store.commit("updateStatus", "matching");
            store.commit("updateLoser", "none");
            store.commit("updateOpponent", {
                username: "我的对手",
                photo: "https://cdn.acwing.com/media/article/image/2022/08/09/1_1db2488f17-anonymous.png",
            });
        };

        return {
            restart,
        }
    }
}

</script>

<style scoped>
div.result-board {
    height: 30vh;
    width: 30vw;
    background-color: rgba(50, 50, 50, 0.5);

    position: absolute;
    top: 30vh;
    left: 35vw;
}

div.result-board-text {
    color: white;
    font-size: 50px;
    font-weight: 600;
    font-style: italic;
    text-align: center;

    padding-top: 5vh;
}
</style>