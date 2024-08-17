<!-- 我的Bot主页面 -->

<template>
    <ContentField>
        我的Bot
    </ContentField>
</template>

<script>
import ContentField from "../../../components/ContentField.vue"
import $ from 'jquery'
import { useStore } from 'vuex'

export default {
    components: {
        ContentField
    },
    setup() {
        const store = useStore()
        // $.ajax({
        //     url: "http://localhost:3000/user/bot/add/",
        //     type: "post",
        //     headers: {
        //         Authorization: "Bearer " + store.state.user.token
        //     },
        //     data: { // 需要传入的参数
        //         title: "Bot标题",
        //         description: "Bot描述",
        //         content: "Bot代码",
        //     },
        //     success(resp) {
        //         console.log(resp)
        //     },
        //     error(resp) {
        //         console.log(resp)
        //     }
        // })

        // $.ajax({
        //     url: "http://localhost:3000/user/bot/remove/",
        //     type: "post",
        //     headers: {
        //         Authorization: "Bearer " + store.state.user.token
        //     },
        //     data: { // 需要传入的参数
        //         bot_id: 2,
        //     },
        //     success(resp) {
        //         console.log(resp)
        //     },
        //     error(resp) {
        //         console.log(resp)
        //     }
        // })

        // $.ajax({
        //     url: "http://localhost:3000/user/bot/update/",
        //     type: "post",
        //     headers: {
        //         Authorization: "Bearer " + store.state.user.token
        //     },
        //     data: { // 需要传入的参数
        //         bot_id: 2,
        //         title: "Bot标题new",
        //         description: "",
        //         content: "Bot代码new",
        //     },
        //     success(resp) {
        //         console.log(resp)
        //     },
        //     error(resp) {
        //         console.log(resp)
        //     }
        // })

        $.ajax({
            url: "http://localhost:3000/user/bot/getlist/",
            type: "get",
            headers: {
                Authorization: "Bearer " + store.state.user.token
            },
            success(resp) {
                console.log(resp)
            },
            error(resp) {
                console.log(resp)
            }
        })
    }
    
}
</script>

<style scoped>
</style>