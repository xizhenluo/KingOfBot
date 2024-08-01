import { AcGameObject } from "./AcGameObject"; // 引入基类的文件
import { Snake } from "./Snake";
import { Wall } from "./Wall"; // 引入Wall类的文件，因为要在GameMap中创建墙
// import是否使用大括号？区别在于：如果导入的函数或方法或类是export的，就需要大括号；如果是export default的，则不要大括号。

export class GameMap extends AcGameObject {
    /* GameMap和Wall的创建顺序：先创建GameMap对象（调用父类（AcGameObject）构造函数并且存入AC_GAME_BOJECTS数组，
    在创建过程中又要创建Wall对象（也调用父类（AcGameObject）构造函数并且存入AC_GAME_BOJECTS数组），
    存入数组的顺序有先后，因此AcGameObject类update()刷新数组中的对象时，会使后面的Wall覆盖前面的GameMap。
    */
    constructor(ctx, parent) { // 构造函数需要传入两个参数：画布，画布的父元素（用于动态修改画布长宽）
        super()
        this.ctx = ctx
        this.parent = parent
        this.L = 0 // 每一个格子的绝对距离（以后都用相对距离计算）

        this.rows = 13
        this.cols = 14

        this.inner_walls_count = 20 // 内部障碍物格子数
        this.walls = [] // 定义一个数组用来储存墙

        this.snakes = [ // 定义一个数组来存储两条蛇的信息
            // info对象直接写成{属性:值,}
            new Snake({id: 0, color: "#4876EC", r: this.rows - 2, c: 1}, this),
            new Snake({id: 1, color: "#F94848", r: 1, c: this.cols - 2}, this),
        ]

        this.step = 0; // 回合数应该在GameMap里面统一记录，否则会出现两条蛇回合数更新不同步的情况，出现本来平局却判成一方输掉的bug
    }

    check_connectivity(g, sx, sy, tx, ty) { // 用于检验生成的地图是否连通的函数，传入参数为墙分布数组g，起点和终点坐标
        // 使用BFS的洪水覆盖算法
        if (sx === tx && sy === ty) return true // 递归终止条件：起点和终点重合
        g[sx][sy] = true // 把当前位置记为已走过

        let dx = [0, 1, 0, -1], dy = [1, 0, -1, 0]
        for (let i = 0; i < 4; i++) {
            let x = sx + dx[i], y = sy + dy[i]
            if (!g[x][y] && this.check_connectivity(g, x, y, tx, ty)) // 如果下一个位置没走过或者不是墙，并且下一个位置能连通到终点
                return true
        }
        return false
    }

    create_walls() {
        const g = [] // 创建一个二维bool数组，用来存储各个位置上是否是墙
        for (let r = 0; r < this.rows; r++) {
            g[r] = []
            for (let c = 0; c < this.cols; c++) {
                g[r][c] = false;
            }
        }

        // 给四周加上墙
        for (let r = 0; r < this.rows; r++) {
            g[r][0] = g[r][this.cols - 1] = true // 左右两边的墙
        }
        for (let c = 1; c < this.cols - 1; c++) {
            g[0][c] = g[this.rows - 1][c] = true
        }

        // 给内部添加随机墙
        for (let i = 0; i < this.inner_walls_count / 2; i ++) {
            for (let j = 0; j < 1000; j ++) {
                let r = parseInt(Math.random() * this.rows)
                let c = parseInt(Math.random() * this.cols) 
                if (g[r][c] || g[this.rows - 1 - r][this.cols - 1 - c]) {
                    continue
                }
                if (r === 1 && c === this.cols - 2 || r === this.rows - 2 && c === 1) {
                    continue
                }
                g[r][c] = g[this.rows - 1 - r][this.cols - 1 - c] = true
                break
            }
        }

        const copy_g = JSON.parse(JSON.stringify(g)) // 把g拷贝一份
        if (!this.check_connectivity(copy_g, this.rows - 2, 1, 1, this.cols - 2)) return false

        // 遍历g数组，在为true的位置创建Wall对象并加入walls数组
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (g[r][c]) {
                    this.walls.push(new Wall(r, c, this))
                }
            }
        }

        return true
    }

    add_listening_events() { // 绑定事件的函数
        this.ctx.canvas.focus()

        const [snake0, snake1] = this.snakes
        this.ctx.canvas.addEventListener("keydown", e => { // 绑定一个输入事件
            //console.log(e.key)
            if (e.key === 'w') snake0.set_direction(0);
            else if (e.key === 'd') snake0.set_direction(1);
            else if (e.key === 's') snake0.set_direction(2);
            else if (e.key === 'a') snake0.set_direction(3);
            else if (e.key === 'ArrowUp') snake1.set_direction(0);
            else if (e.key === 'ArrowRight') snake1.set_direction(1);
            else if (e.key === 'ArrowDown') snake1.set_direction(2);
            else if (e.key === 'ArrowLeft') snake1.set_direction(3);
            //console.log(snake0.direction)
            //console.log(snake1.direction)
            //console.log(snake0.status)
            //console.log(snake1.status)
        })
    }

    start() { // 父类定义的start()和update()函数并没有实装，需要在子类中重写定义
        // GameMap类的start()函数就是创建墙（把Wall对象存入AC_GAME_OBJECTS数组）
        for (let i = 0; i < 1000; i++) { // 如果生成的地图不连通，则重新生成
            if (this.create_walls()) break
        }

        this.add_listening_events()
    }

    update_size() { // 用于更新GameMap尺寸的函数
        // 先计算PlayGround能够放下的最大GameMap其正方形格子边长
        this.L = parseInt(Math.min(this.parent.clientWidth / this.cols, this.parent.clientHeight / this.rows)) // parseInt()取整像素，防止格子之间出现缝隙
        // 然后就可以计算GameMap的长和宽
        this.ctx.canvas.width = this.L * this.cols
        this.ctx.canvas.height = this.L * this.rows
    }

    check_ready() { //用于判断两个玩家是否均已经输入指令和均处于待机状态
        for (const snake of this.snakes) {
            if (snake.status !== 'idle') return false
            if (snake.direction === -1) return false 
            /* 注意：JS语言中，==会把左右进行隐式转化后比较值，例如字符转化为整数后如果与待比较整数相等就会返回true
            ===则不进行转化，只要类型不同就会false。同理有!=和!==*/
        }
        return true
    }

    next_step() { // 让两条蛇进入下一回合
        this.step ++;
        for (const snake of this.snakes) {
            snake.next_step();
        }
    }

    check_valid(cell) { // 检测格子是否合法（撞墙、撞车）
        for (const wall of this.walls) {
            if (wall.r === cell.r && wall.c == cell.c) return false
        }
        for (const snake of this.snakes) {
            let k = snake.cells.length
            if (!snake.check_tail_increasing()) { // 如果本轮蛇不增长，那么由于蛇尾会缩，所以不要判断是否撞蛇尾，故遍历个数减一
                k --
            }
            for (let i = 0; i < k; i++) {
                if (snake.cells[i].r === cell.r && snake.cells[i].c === cell.c) return false
            }
        }
        return true
    }
    /*上述判断逻辑有bug：对于地图为正方形的情况，有可能两条蛇同时到达同一个格子，导致双方都在判断时认为该格子合法，
    从而出现共用同一格但双方都不淘汰的情况*/

    update() {
        // GameMap类的update()函数就是把地图（草坪）画出来
        this.update_size()
        //console.log(this.check_ready())
        if (this.check_ready()) {
            this.next_step()
        }
        this.render() // 每一帧渲染一次
    }

    render() { // 渲染函数，把当前对象画到画布上
        const color_even ="#A2D149", color_odd = "#AAD751"
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if ((r + c) % 2 === 0) {
                    this.ctx.fillStyle = color_even
                } else {
                    this.ctx.fillStyle = color_odd
                }
                this.ctx.fillRect(this.L * c, this.L * r, this.L, this.L)
            }
        }
    }
}