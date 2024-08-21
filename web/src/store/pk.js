//用来存储所有与pk相关的全局变量

export default {
    state: {
        status: "matching", // matching表示处于匹配界面，playing表示处于对战界面（起到路由作用）
        socket: null, //存储建立的连接
        opponent_username: "", //存储竞争对手名字
        opponent_photo: "", //存储竞争对手头像
        gamemap: null,
        player1_id: 0,
        player1_sx: 0,
        player1_sy: 0,
        player2_id: 0,
        player2_sx: 0,
        player2_sy: 0,
        gameObject: null,
        loser: "none",
    },
    getters: {

    },
    mutations: {
        updateSocket(state, socket) { //当成功建立连接时，需要把连接信息存储在全局变量中
            state.socket = socket;
        },
        updateOpponent(state, opponent) {
            state.opponent_username = opponent.username;
            state.opponent_photo = opponent.photo;
        },
        updateStatus(state, status) {
            state.status = status;
        },
        updateGame(state, game) {
            state.gamemap = game.gamemap;
            state.player1_id = game.player1_id;
            state.player1_sx = game.player1_sx;
            state.player1_sy = game.player1_sy;
            state.player2_id = game.player2_id;
            state.player2_sx = game.player2_sx;
            state.player2_id = game.player2_id;
        },
        updateGameObject(state, gameObject) {
            state.gameObject = gameObject;
        },
        updateLoser(state, loser) {
            state.loser = loser;
        }
    },
    actions: {
        
    },
    modules: {

    },
}