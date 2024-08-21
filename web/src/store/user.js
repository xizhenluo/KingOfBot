import $ from 'jquery'

//全局信息
export default {
    state: {
        id: "",
        username: "",
        photo: "",
        token: "",
        is_login: false,
    },
    getters: {
    },
    mutations: {// mutations用来修改数据，其中的函数是同步操作函数（不需要从云端拉取信息），调用其中的函数需要用commit()
        updateUser(state, user) {
            state.id = user.id;
            state.username = user.username;
            state.photo = user.photo;
            state.is_login = user.is_login;
        },
        updateToken(state, token) {
            state.token = token;
        },
        logout(state) {
            state.id = "";
            state.username = "";
            state.photo = "";
            state.token = "";
            state.is_login = false;
        }
    },
    actions: { // 用来放置用于修改state的函数，其中的函数是异步操作函数（要先从云端拉取信息再操作）调用其中的函数需要dispatch()
        login(context, data) {
            $.ajax ({
              url: "http://localhost:3000/user/account/token/",
              type: "post",
              data: {
                username: data.username,
                password: data.password,
              },
              success(resp) { // resp是后端传递过来的map的结果，里面包含error_message和token两个键
                if (resp.error_message === "success") {
                    localStorage.setItem("jwt_token", resp.token)
                    context.commit("updateToken", resp.token) // 在actions里调用mutations中的函数，需要借助commit，函数名用引号引起来
                    data.success(resp) // success和error函数都是store.dispatch在调用login()时自动定义的函数
                } else {
                    data.error(resp)
                }
              },
              error(resp) {
                data.error(resp)
              }
            })
        },
        getInfo(context, data) {
            $.ajax ({
              url: "http://localhost:3000/user/account/info/",
              type: "get",
              headers: {
                Authorization: "Bearer " + context.state.token
              },
              success(resp) {
                  if (resp.error_message === "success") {
                      context.commit("updateUser", {
                        ...resp, //表示将resp解析出来
                        is_login: true,
                    })
                    data.success(resp)
                  } else {
                      data.error(resp)
                  }
              },
              error(resp) {
                data.error(resp)
              }
            })
        },
        logout(context) {
          localStorage.removeItem("jwt_token")
          context.commit("logout")
        }
    },
    modules: {
    }
}