<!-- 我的Bot主页面 -->

<template>
    <div class="container">
        <div class="row">
            <div class="col-3">
                <div class="card" style="margin-top: 20px;">
                    <div class="card-body">
                        <img :src="$store.state.user.photo" alt="" style="width: 100%;">
                    </div>
                </div>
            </div>
            <div class="col-9">
                <div class="card" style="margin-top:20px;">
                    <div class="card-header">
                        <span style="font-size: 130%;">我的Bot</span> <!--给文本加上样式需要用span括起来-->
                        <button type="button" class="btn btn-primary float-end" data-bs-toggle="modal" data-bs-target="#add-bot-btn">
                            创建Bot
                        </button>

                        <!-- Modal是悬浮窗，可以写在任何位置 -->
                        <div class="modal fade" id="add-bot-btn" tabindex="-1">
                        <div class="modal-dialog modal-xl">
                            <div class="modal-content">
                            <div class="modal-header">
                                <h1 class="modal-title fs-5">创建新的Bot</h1>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div class="modal-body">
                                <div class="mb-3">
                                    <label for="add-bot-title" class="form-label">Bot名称</label>
                                    <input v-model="botadd.title" type="text" class="form-control" id="add-bot-title" placeholder="请输入Bot名称"> <!--v-model用来把表格输入的内容绑定到对象上-->
                                </div>
                                <div class="mb-3">
                                    <label for="add-bot-description" class="form-label">Bot描述</label>
                                    <textarea v-model="botadd.description" class="form-control" id="add-bot-description" rows="3" placeholder="请输入Bot描述"></textarea>
                                </div>
                                <div class="mb-3">
                                    <label for="add-bot-content" class="form-label">Bot代码</label>
                                    <VAceEditor
                                        v-model:value="botadd.content"
                                        lang="java"
                                        theme="textmate"
                                        style="height: 300px"
                                        :options="{
                                            enableBasicAutocompletion: true, //启用基本自动完成
                                            enableSnippets: true, // 启用代码段
                                            enableLiveAutocompletion: true, // 启用实时自动完成
                                            fontSize: 14, //设置字号
                                            tabSize: 2, // 标签大小
                                            showPrintMargin: false, //去除编辑器里的竖线
                                            highlightActiveLine: true,
                                        }"
                                    />
                                </div>
                            </div>
                            <div class="modal-footer">
                                <div class="error-message">{{ botadd.error_message }}</div>
                                <button type="button" class="btn btn-primary" @click="add_bot">确认创建</button> <!--@click=函数名 表示点击该按钮会触发该函数-->
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                            </div>
                            </div>
                        </div>
                        </div>

                    </div>
                    <div class="card-body">
                        <table class="table table-striped table-hover">
                            <thead> <!--表格的表头-->
                                <tr>
                                    <th>名称</th>
                                    <th>创建时间</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody> <!--表格的内容体-->
                                <tr v-for="bot of bots" :key="bot.id">
                                    <td>{{ bot.title }}</td>
                                    <td>{{ bot.createtime }}</td>
                                    <td>

                                        <button type="button" class="btn btn-secondary" style="margin-right: 10px;" data-bs-toggle="modal" :data-bs-target="'#update-bot-' + bot.id">修改</button>
                                        <button type="button" class="btn btn-danger" @click="remove_bot(bot)">删除</button> <!--含参函数在click中触发时，参数一起写上-->

                                        <div class="modal fade" :id="'update-bot-' + bot.id" tabindex="-1">
                                        <div class="modal-dialog modal-xl">
                                            <div class="modal-content">
                                            <div class="modal-header">
                                                <h1 class="modal-title fs-5">修改Bot</h1>
                                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                            </div>
                                            <div class="modal-body">
                                                <div class="mb-3">
                                                    <label for="add-bot-title" class="form-label">Bot名称</label>
                                                    <input v-model="bot.title" type="text" class="form-control" id="add-bot-title" placeholder="请输入Bot名称">
                                                </div>
                                                <div class="mb-3">
                                                    <label for="add-bot-description" class="form-label">Bot描述</label>
                                                    <textarea v-model="bot.description" class="form-control" id="add-bot-description" rows="3" placeholder="请输入Bot描述"></textarea>
                                                </div>
                                                <div class="mb-3">
                                                    <label for="add-bot-content" class="form-label">Bot代码</label>
                                                    <VAceEditor
                                                        v-model:value="bot.content"
                                                        lang="java"
                                                        theme="textmate"
                                                        style="height: 300px"
                                                        :options="{
                                                            enableBasicAutocompletion: true, //启用基本自动完成
                                                            enableSnippets: true, // 启用代码段 
                                                            enableLiveAutocompletion: true, // 启用实时自动完成
                                                            fontSize: 14, //设置字号
                                                            tabSize: 2, // 标签大小
                                                            showPrintMargin: false, //去除编辑器里的竖线
                                                            highlightActiveLine: true,
                                                        }"
                                                    />
                                                </div>
                                            </div>
                                            <div class="modal-footer">
                                                <div class="error-message">{{ bot.error_message }}</div>
                                                <button type="button" class="btn btn-primary" @click="update_bot(bot)">确认修改</button>
                                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="refresh_bots">取消</button> <!--取消按钮绑定刷新函数，否则即使取消，前端也会留下修改草稿-->
                                            </div>
                                            </div>
                                        </div>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ref, reactive } from 'vue' // vue里面绑定变量用ref，绑定对象用reactive
import { useStore } from 'vuex'
import $ from 'jquery'
import { Modal } from 'bootstrap/dist/js/bootstrap' // 用于输入完成后自动关闭悬浮窗
import { VAceEditor } from 'vue3-ace-editor';
import ace from 'ace-builds';

import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/mode-java';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/ext-language_tools';

export default {
    components: {
        VAceEditor,
    },
    setup() {
        const store = useStore()
        let bots = ref([])

        ace.config.set(
            "basePath", 
            "https://cdn.jsdelivr.net/npm/ace-builds@" + require('ace-builds').version + "/src-noconflict/"
        )

        const botadd = reactive({
            title: "",
            description: "",
            content: "",
            error_message: "",
        })

        const add_bot = () => { //绑定一个事件（绑到点击创建按钮）
            botadd.error_message = ""
            $.ajax({
                url: 'http://localhost:3000/user/bot/add/',
                type: 'post',
                headers: {
                    Authorization: "Bearer " + store.state.user.token,
                },
                data: {
                    title: botadd.title, //注意不要加value，因为不是ref
                    description: botadd.description,
                    content: botadd.content,
                },
                success(resp) {
                    if (resp.error_message === "success") {
                        botadd.title = "";
                        botadd.description = "";
                        botadd.content = "";
                        Modal.getInstance("#add-bot-btn").hide(); //关闭悬浮窗
                        refresh_bots();
                    } else {
                        botadd.error_message = resp.error_message;
                    }
                }
            })
        }

        const refresh_bots = () => {
            $.ajax({
                url: 'http://localhost:3000/user/bot/getlist/',
                type: 'get',
                headers: {
                    Authorization: "Bearer " + store.state.user.token,
                },
                success(resp) {
                    bots.value = resp;
                }
            })
        }
        refresh_bots(); // 定义完后需要执行一下

        const remove_bot = (bot) => {
            $.ajax({
                url: 'http://localhost:3000/user/bot/remove/',
                type: 'post',
                headers: {
                    Authorization: "Bearer " + store.state.user.token,
                },
                data: {
                    bot_id: bot.id,
                },
                success(resp) {
                    if (resp.error_message === "success") {
                        refresh_bots();
                    }
                }
            })
        }

        const update_bot = (bot) => {
            $.ajax({
                url: 'http://localhost:3000/user/bot/update/',
                type: 'post',
                headers: {
                    Authorization: "Bearer " + store.state.user.token,
                },
                data: {
                    bot_id: bot.id,
                    title: bot.title,
                    description: bot.description,
                    content: bot.content,
                },
                success(resp) {
                    if (resp.error_message === "success") {
                        Modal.getInstance('#update-bot-' + bot.id).hide(); //关闭悬浮窗
                        refresh_bots();
                    } else {
                        botadd.error_message = resp.error_message;
                    }
                }
            })
        }

        return {
            bots,
            botadd,
            add_bot,
            remove_bot,
            update_bot,
            refresh_bots,
        }
        
    }
    
}
</script>

<style scoped>
div.error-message {
    color: red;
}
</style>