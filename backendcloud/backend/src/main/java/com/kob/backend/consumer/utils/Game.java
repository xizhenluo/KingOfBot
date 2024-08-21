package com.kob.backend.consumer.utils;

import com.alibaba.fastjson.JSONObject;
import com.alibaba.fastjson2.JSON;
import com.kob.backend.consumer.WebSocketServer;
import com.kob.backend.pojo.Record;
import lombok.Getter;

import java.util.*;
import java.util.concurrent.locks.ReentrantLock;

public class Game extends Thread { // 继承Thread类后就可以多线程
    private final Integer rows;
    private final Integer cols;
    private final Integer innerWallsCount;
    @Getter //Getter注解就是对这个变量自动创建get()函数
    private final int[][] g;

    private final static int[] dx = {-1, 0, 1, 0};
    private final static int[] dy = {0, 1, 0, -1};

    @Getter
    private final Player player1, player2;

    private Integer nextStep1 = null; //两位玩家输入的下一步指令
    private Integer nextStep2 = null;

    private ReentrantLock lock = new ReentrantLock(); //定义一个锁

    private String status = "playing"; // 有playing和finished两种状态
    private String loser = ""; // 有all， player1， player2三种值

    public Game(Integer rows, Integer cols, Integer innerWallsCount, Integer id1, Integer id2) {
        this.rows = rows;
        this.cols = cols;
        this.innerWallsCount = innerWallsCount;
        this.g = new int[rows][cols]; //因为此处g的定义不是靠构造函数直接传入g的形参，因此无法使用Bean的@Data，@AllArgsConstructor等注解

        player1 = new Player(id1, this.rows - 2, 1, new ArrayList<>());
        player2 = new Player(id2, 1, this.cols - 2, new ArrayList<>());
    }

    public void setNextStep1(Integer nextStep1) {
        lock.lock(); // 由于要一边读一边写，所以对nextStep进行修改或读取时，需要先加锁
        try {
            this.nextStep1 = nextStep1;
        } finally {
            lock.unlock(); // 这样的加锁写法当报异常的时候也会解锁，不会导致死锁
        }

    }
    public void setNextStep2(Integer nextStep2) {
        lock.lock();
        try {
            this.nextStep2 = nextStep2;
        } finally {
            lock.unlock();
        }
    }

    private boolean checkConnectivity(int sx, int sy, int tx, int ty) { // 用于检验生成的地图是否连通的函数，传入参数为墙分布数组g，起点和终点坐标
        // 使用BFS的洪水覆盖算法
        if (sx == tx && sy == ty) return true; // 递归终止条件：起点和终点重合

        g[sx][sy] = 1; // 把当前位置记为已走过
        for (int i = 0; i < 4; i++) {
            int x = sx + dx[i], y = sy + dy[i];
            if (x >= 0 && x < this.rows && y >= 0 && y < this.cols && g[x][y] == 0) {
                if (checkConnectivity(x, y, tx, ty)) {
                    g[sx][sy] = 0;
                    return true;
                }
            }
        }

        g[sx][sy] = 0;
        return false;
    }

    public boolean draw() {
        for (int i = 0; i < this.rows; i++) {
            Arrays.fill(g[i], 0);
        }

        for (int r = 0; r < this.rows; r++) {
            g[r][0] = 1;
            g[r][this.cols - 1] = 1;
        }
        for (int c = 0; c < this.cols; c++) {
            g[0][c] = 1;
            g[this.rows - 1][c] = 1;
        }

        Random random = new Random(); //Random类用于生成随机数
        for (int i = 0; i < this.innerWallsCount / 2; i ++) {
            for (int j = 0; j < 1000; j ++) {
                int r = random.nextInt(this.rows); //random.nextInt(int a)函数可以返回从0到a - 1中的随机整数
                int c = random.nextInt(this.cols);
                if (g[r][c] == 1 || g[this.rows - 1 - r][this.cols - 1 - c] == 1) {
                    continue;
                }
                if (r == 1 && c == this.cols - 2 || r == this.rows - 2 && c == 1) {
                    continue;
                }
                g[r][c] = g[this.rows - 1 - r][this.cols - 1 - c] = 1;
                break;
            }
        }

        return checkConnectivity(this.rows - 2, 1, 1, this.cols - 2);
    }

    public void createMap() { // 重复生成地图1000次，直到生成的地图是连通的
        for (int i = 0; i < 1000; i++) {
            if (draw()) {
                break;
            }
        }
    }

    private boolean nextStep() { //等待两位玩家的下一步操作。线程每次睡0.1秒，共睡50次，每次睡醒都要判断两名玩家是否都已经完成输入
        try {
            Thread.sleep(200); // 万一玩家输入指令速度很快，反映到前端渲染可能会导致蛇遗漏掉中间步骤格子，因此需要在每次进行下一步前让线程睡最小值（蛇移动速度1秒5格，因此一格的最小可分辨时间是200毫秒）
        } catch (InterruptedException e) {
            throw new RuntimeException(e); //使用try/catch方式抛异常比直接在函数名之后抛异常更好，因为后者的话当其他函数调用该函数时也需要在函数名后抛异常，导致要写一长串的抛异常
        }

        for (int i = 0; i < 50; i++) {
            try {
                Thread.sleep(100); //睡100毫秒
                lock.lock(); // 加锁操作必须放在内层，否则（放在外层）就会导致死锁（上锁后无法写入，从而无法改变两位用户输入状态）
                try {
                    if (nextStep1 != null && nextStep2 != null) {
                        player1.getSteps().add(nextStep1); //把两名玩家的操作记录下来
                        player2.getSteps().add(nextStep2);
                        return true;
                    }
                } finally {
                    lock.unlock();
                }
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
        return false;
    }

    private boolean checkValid(List<Cell> cells1, List<Cell> cells2) { //该函数判断蛇1是否会撞墙，撞自己或撞蛇2
        int n = cells1.size();
        Cell cell = cells1.get(n - 1);
        if (g[cell.x][cell.y] == 1) return false;

        for (int i = 0; i < n - 1; i++) { //遍历蛇1的身体，判断蛇头会不会与蛇1相撞
            if (cells1.get(i).x == cell.x && cells1.get(i).y == cell.y) {
                return false;
            }
        }
        for (int i = 0; i < n - 1; i++) { //遍历蛇2的身体，判断蛇头会不会与蛇2相撞
            if (cells2.get(i).x == cell.x && cells2.get(i).y == cell.y) {
                return false;
            }
        }

        return true;
    }

    private void judge() { //判断两名玩家的下一步操作是否合法
        List<Cell> cells1 = player1.getCells();
        List<Cell> cells2 = player2.getCells();

        boolean valid1 = checkValid(cells1, cells2); //判断蛇1会不会撞墙、撞自己或者撞蛇2
        boolean valid2 = checkValid(cells2, cells1); //判断蛇2会不会撞墙、撞自己或者撞蛇1

        if (!valid1 || !valid2) {
            status = "finished";

            if (!valid1 && !valid2) {
                loser = "all";
            } else if (valid1) {
                loser = "player2";
            } else {
                loser = "player1";
            }
        }
    }

    private void sendAllMessage(String message) { //向两名玩家返回信息
        if (WebSocketServer.users.get(player1.getId()) != null) {
            WebSocketServer.users.get(player1.getId()).sendMessage(message);
        }
        if (WebSocketServer.users.get(player2.getId()) != null) {
            WebSocketServer.users.get(player2.getId()).sendMessage(message);
        }
    }

    private void sendMove() { //向两名玩家的客户端传递玩家的移动信息
        lock.lock();
        try {
            JSONObject resp = new JSONObject();
            resp.put("event", "move");
            resp.put("player1_direction", nextStep1);
            resp.put("player2_direction", nextStep2);
            nextStep1 = nextStep2 = null; //读取完之后需要清空
            sendAllMessage(resp.toJSONString());
        } finally {
            lock.unlock();
        }
    }

    private void saveToDatabase() {
        Record record = new Record(
                null,
                player1.getId(),
                player2.getId(),
                player1.getSx(),
                player2.getSx(),
                player1.getSy(),
                player2.getSy(),
                player1.getStepsString(),
                player2.getStepsString(),
                JSON.toJSONString(g),
                loser,
                new Date()
        );
        WebSocketServer.recordMapper.insert(record);
    }

    private void sendResult() { //向两名玩家公布结果
        JSONObject resp = new JSONObject();
        resp.put("event", "result");
        resp.put("loser", loser);
        saveToDatabase();
        sendAllMessage(resp.toJSONString());
    }

    @Override
    public void run() { // 新线程的入口函数
        for (int i = 0; i < 1000; i++) { // 根据地图大小计算，步数上界，防止死循环
            if (nextStep()) {
                judge();
                if (status.equals("playing")) {
                    sendMove();
                } else {
                    sendResult();
                    break;
                }
            } else {
                status = "finished";
                lock.lock(); // 这里加锁是为了防止发生极端超时边界情况：之前一直未获取到两位用户的输入信息，但已经把nextStep判为false后进入else分支又获取到了。所以一旦进入else分支就要上锁防止更改
                try {
                    if (nextStep1 == null && nextStep2 == null) {
                        loser = "all";
                    } else if (nextStep1 == null) {
                        loser = "player1";
                    } else {
                        loser = "player2";
                    }
                } finally {
                    lock.unlock();
                }
                sendResult();
                break;
            }
        }
    }
}
