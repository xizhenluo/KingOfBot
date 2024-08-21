import { AcGameObject } from "./AcGameObject"; // 引入基类的文件
import { Snake } from "./Snake";
import { Wall } from "./Wall"; // 引入Wall类的文件，因为要在GameMap中创建墙
// import是否使用大括号？区别在于：如果导入的函数或方法或类是export的，就需要大括号；如果是export default的，则不要大括号。

export class GameMap extends AcGameObject {
    /* GameMap和Wall的创建顺序：先创建GameMap对象（调用父类（AcGameObject）构造函数并且存入AC_GAME_BOJECTS数组，
    在创建过程中又要创建Wall对象（也调用父类（AcGameObject）构造函数并且存入AC_GAME_BOJECTS数组），
    存入数组的顺序有先后，因此AcGameObject类update()刷新数组中的对象时，会使后面的Wall覆盖前面的GameMap。
    */
    constructor(ctx, parent, store) { // 构造函数需要传入两个参数：画布，画布的父元素（用于动态修改画布长宽）
        super()
        this.ctx = ctx
        this.parent = parent
        this.store = store;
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

    create_walls() {
        const g = this.store.state.pk.gamemap;

        // 遍历g数组，在为true的位置创建Wall对象并加入walls数组
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (g[r][c] === 1) {
                    this.walls.push(new Wall(r, c, this))
                }
            }
        }

        return true
    }

    add_listening_events() { // 绑定事件的函数
        this.ctx.canvas.focus()

        //const [snake0, snake1] = this.snakes
        this.ctx.canvas.addEventListener("keydown", e => { // 绑定一个输入事件
            let d = -1;
            
            if (e.key === 'w') d = 0;
            else if (e.key === 'd') d = 1;
            else if (e.key === 's') d = 2;
            else if (e.key === 'a') d = 3;

            if (d >= 0) { //如果输入的指令合法，则向后端发送该指令信息
                this.store.state.pk.socket.send(JSON.stringify({
                    event: "move",
                    direction: d,
                }))
            }
        })
    }

    start() { // 父类定义的start()和update()函数并没有实装，需要在子类中重写定义
        // GameMap类的start()函数就是创建墙（把Wall对象存入AC_GAME_OBJECTS数组）
        this.create_walls();

        this.add_listening_events();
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