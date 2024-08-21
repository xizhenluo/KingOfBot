package com.kob.backend.consumer;

import com.alibaba.fastjson.JSONObject;
import com.kob.backend.consumer.utils.Game;
import com.kob.backend.consumer.utils.JwtAuthentication;
import com.kob.backend.mapper.RecordMapper;
import com.kob.backend.mapper.UserMapper;
import com.kob.backend.pojo.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import javax.websocket.*;
import javax.websocket.server.PathParam;
import javax.websocket.server.ServerEndpoint;
import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;

@Component
@ServerEndpoint("/websocket/{token}")  // 注意不要以'/'结尾。websocket也是使用jwt进行验证
public class WebSocketServer {

    // 每一个实例都在各自线程里，所以用一个线程安全的HashMap来存储所有用户id及其对应的连接（从而在匹配成功后返回给用户信息），并且要是静态的才能被所有实例可见
    // 静态也就是说所有实例共享同一份ConcurrentHashMap
    // 线程安全：不会出现多个线程同时抢占资源导致的结果错误问题
    public final static ConcurrentHashMap<Integer, WebSocketServer> users = new ConcurrentHashMap<>(); // 注意，final类型的引用类型不能更改引用（指针），但可以更改引用指向的内容
    private User user;
    private Session session = null; //这个session不是验证用的那个session

    // 此处注入UserMapper的方式有所不同，需要把Autowired注解在一个函数上
    // 标准的Spring里面的组件都是单例模式，但websocket不是单例模式，因此需要把UserMapper定义为独一份static的变量
    // 单例模式：某一个类在同一时间只能存在一个实例。因为每建立一个连接都会创建一个websocket，所以不是单例模式。
    private static UserMapper userMapper;
    public static RecordMapper recordMapper;
    private static RestTemplate restTemplate; //RestTemplate是用于在两个SpringBoot之间进行通讯的工具

    private static final String addPlayerUrl = "http://127.0.0.1:3001/player/add/";
    private static final String removePlayerUrl = "http://127.0.0.1:3001/player/remove/";

    private Game game = null;

    @Autowired
    public void setUserMapper(UserMapper userMapper) {
        WebSocketServer.userMapper = userMapper; // 注意，访问静态变量需要用类名而不是对象名
    }

    @Autowired
    public void setRecordMapper(RecordMapper recordMapper) {
        WebSocketServer.recordMapper = recordMapper;
    }

    @Autowired
    public void setRestTemplate(RestTemplate restTemplate) {
        WebSocketServer.restTemplate = restTemplate;
    }

    @OnOpen
    public void onOpen(Session session, @PathParam("token") String token) throws IOException {
        // 建立连接时触发函数
        this.session = session;
        System.out.println("connected!");
        Integer userId = JwtAuthentication.getUserId(token);
        this.user = userMapper.selectById(userId);
        if (user != null) {
            users.put(userId, this);
        } else {
            this.session.close();
        }
        System.out.println(users);
    }

    @OnClose
    public void onClose() {
        // 关闭链接时触发函数
        System.out.println("disconnected!");
        if (this.user != null) {
            users.remove(this.user.getId());

            //避免自己刷新链接后再进入匹配，会自己匹配到自己的问题
            MultiValueMap<String, String> data = new LinkedMultiValueMap<>();
            data.add("userId", this.user.getId().toString());
            restTemplate.postForObject(removePlayerUrl, data, String.class);
        }
    }

    public static void startGame(Integer player1_id, Integer player2_id) { //封装匹配逻辑
        User user1 = userMapper.selectById(player1_id);
        User user2 = userMapper.selectById(player2_id);

        Game game = new Game(13, 14, 0, user1.getId(), user2.getId());
        game.createMap();
        if (users.get(user1.getId()) != null) { //凡是有users.get()操作都需要判空，为了防止有人通过强行断连导致报错
            users.get(user1.getId()).game = game; //把生成的game赋值给两个用户的连接的game属性
        }
        if (users.get(user2.getId()) != null) {
            users.get(user2.getId()).game = game;
        }

        game.start(); //start()函数开启新线程

        JSONObject respGame = new JSONObject(); // 先把两名玩家的id、起始坐标、地图封装成一个Json，保证两名玩家获得的资源完全一致
        respGame.put("player1_id", game.getPlayer1().getId());
        respGame.put("player1_sx", game.getPlayer1().getSx());
        respGame.put("player1_sy", game.getPlayer1().getSy());
        respGame.put("player2_id", game.getPlayer2().getId());
        respGame.put("player2_sx", game.getPlayer2().getSx());
        respGame.put("player2_sy", game.getPlayer2().getSy());
        respGame.put("gamemap", game.getG());

        JSONObject resp1 = new JSONObject(); // 然后把json资源发送给两名玩家
        resp1.put("event", "start-matching");
        resp1.put("opponent_username", user2.getUsername());
        resp1.put("opponent_photo", user2.getPhoto());
        resp1.put("game", respGame);
        if (users.get(user1.getId()) != null) {
            users.get(user1.getId()).sendMessage(resp1.toJSONString()); //把回复给用户1的信息转化为字符串，沿着用户1的连接传给前端
        }

        JSONObject resp2 = new JSONObject();
        resp2.put("event", "start-matching");
        resp2.put("opponent_username", user1.getUsername());
        resp2.put("opponent_photo", user1.getPhoto());
        resp2.put("game", respGame);
        if (users.get(user2.getId()) != null) {
            users.get(user2.getId()).sendMessage(resp2.toJSONString());
        }

    }

    private void startMatching() {
        System.out.println("start matching!");
        MultiValueMap<String, String> data = new LinkedMultiValueMap<>();
        data.add("userId", this.user.getId().toString());
        data.add("rating", this.user.getRating().toString());

        restTemplate.postForObject(addPlayerUrl, data, String.class);
    }

    private void stopMatching() {
        System.out.println("stop matching!");
        MultiValueMap<String, String> data = new LinkedMultiValueMap<>();
        data.add("userId", this.user.getId().toString());

        restTemplate.postForObject(removePlayerUrl, data, String.class);
    }

    private void move(int direction) {
        if (game.getPlayer1().getId().equals(user.getId())) { //判断Integer类型，最好也用equals()方法，具有null安全性
            game.setNextStep1(direction);
        } else if (game.getPlayer2().getId().equals(user.getId())) { //如果当前用户是2，则d需要传给2的属性
            game.setNextStep2(direction);
        }
    }

    @OnMessage
    public void onMessage(String message, Session session) { // message起到路由作用，控制把任务交给哪个函数
        // 从Client接收消息时会触发函数
        System.out.println("received!");
        // 从前端socket.send()发送过来的字符串，解析成原始json
        JSONObject data = JSONObject.parseObject(message);
        String event = data.getString("event");
        if ("start-matching".equals(event)) { //为了防止event为空导致报异常，反过来写
            startMatching();
        } else if ("stop-matching".equals(event)) {
            stopMatching();
        } else if ("move".equals(event)) {
            move(data.getInteger("direction")); //从前端发来的data数据中获取出键为direction的整数值，传入move()函数
        }
    }

    @OnError
    public void onError(Session session, Throwable error) { //这个函数一般用不到
        error.printStackTrace();
    }

    public void sendMessage(String message) {
        synchronized (this.session) { // 异步操作，需要加锁
            try {
                this.session.getBasicRemote().sendText(message); // 把信息发送到前端
            } catch (IOException e) {
                e.printStackTrace();
            }
        }
    }
}
