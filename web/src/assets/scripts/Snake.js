import { AcGameObject } from "./AcGameObject"; // 蛇需要每一帧都画出来，因此要继承AcGameObjects
import { Cell } from "./Cell";

export class Snake extends AcGameObject {
    constructor(info, gamemap) { // 传入参数有两个，一个info是一个对象（包含id，color，r，c属性），另一个则是gamemap对象
        super();

        this.id = info.id;
        this.color = info.color;
        this.gamemap = gamemap;
        this.thickness = 0.8; // 蛇的粗细占一个格子的比例

        this.cells = [new Cell(info.r, info.c)]; // 一条蛇是由格点序列组成的，因此初始化为只包含一个格点的数组。cells[0]是蛇头

        this.speed = 5; // 蛇每秒钟走5个格子
        this.dr = [-1, 0, 1, 0]; // 定义行列偏移量
        this.dc = [0, 1, 0 ,-1];
        this.eps = 1e-2; // 误差允许范围，当this.cell[0]位置与this.next_cell距离小于该值时，认为已经重合了

        this.direction = -1; // 下一步指令，-1表示没有指令，0123分别表示上右下左
        this.status = 'idle'; // 当前状态，idle表示待机，move表示移动中，die表示失败
        this.next_cell = null; // 下一步的目标位置，初始化为空

        this.step = 0; // 当前回合数（用于判断哪些回合蛇会变长）

        this.eye_dx = [ // 蛇眼朝向上右下左的x偏移量
            [-1, 1],
            [1, 1],
            [1, -1],
            [-1, -1],
        ];
        this.eye_dy = [
            [-1, -1],
            [-1, 1],
            [1, 1],
            [1, -1],
        ]
        this.eye_direction = 0;
        if (this.id === 1) this.eye_direction = 2 // 初始化两条蛇眼睛的方向
    }

    set_direction(d) {
        this.direction = d
    }

    check_tail_increasing() { // 判断该回合蛇是否增长：前10轮都会增长，之后每三轮增长一次
        if (this.step <= 10) return true
        if (this.step % 3 === 1) return true
        return false
    }

    start() {

    }

    next_step() {
        const d = this.direction;
        this.eye_direction = this.direction
        this.next_cell = new Cell(this.cells[0].r + this.dr[d], this.cells[0].c + this.dc[d]);
        this.direction = -1; // 朝当前方向移动后就清空当前方向
        this.status = 'move'; // 状态由静止变为移动
        this.step ++;

        const k = this.cells.length
        for (let i = k; i > 0; i--) {
            // 把cells[i - 1]赋值给cells[i]，注意需要用JSON复制其值，不能写this.cells[i] = this.cells[i - 1]，否则传的是引用（因为数组元素是对象而非基本类型）
            // 如此一来就把所有元素都向右移动了一位，使得蛇头被复制了一份出来，此时cell[0]是虚拟蛇头，用来实现移动动画
            this.cells[i] = JSON.parse(JSON.stringify(this.cells[i - 1]))
        }

        if (!this.gamemap.check_valid(this.next_cell)) {
            this.status = 'die'
        }
    }

    update_move() {
        const dx = this.next_cell.x - this.cells[0].x // 计算虚拟蛇头与目标位置之间的距离
        const dy = this.next_cell.y - this.cells[0].y
        const distance = Math.sqrt(dx * dx + dy * dy)
        if (distance < this.eps) { // 如果虚拟蛇头与目标位置距离足够近，就停止移动，并更新蛇头
            this.cells[0] = this.next_cell
            this.next_cell = null
            this.status = 'idle'

            if (!this.check_tail_increasing()) { // 如果本轮蛇不变长，则删除蛇尾
                this.cells.pop()
            }
        } else { // 否则，继续移动
            const move_distance = this.timedelta / 1000 * this.speed // 计算两帧之间虚拟蛇头移动的距离
            this.cells[0].x += move_distance * dx / distance // 更新虚拟蛇头位置
            this.cells[0].y += move_distance * dy / distance

            if (!this.check_tail_increasing()) { // 如果本轮蛇不增长，那么蛇尾也会向前移动一格
                const k = this.cells.length
                const tail = this.cells[k - 1], tail_target = this.cells[k - 2]
                const tail_dx = tail_target.x - tail.x
                const tail_dy = tail_target.y - tail.y
                tail.x += move_distance * tail_dx / distance // 蛇尾到其目标位置的距离肯定是等于虚拟蛇头到其目标位置距离的
                tail.y += move_distance * tail_dy / distance
            }
        }
    }

    update() { // Snake类的update()定义为：先移动，再渲染
        if (this.status === 'move') {
            this.update_move();
        }
        this.render();
    }

    render() {
        const L = this.gamemap.L;
        const ctx = this.gamemap.ctx;

        ctx.fillStyle = this.color;
        if (this.status === 'die') { // 死蛇改成白色
            ctx.fillStyle = 'white'
        }
        for (const cell of this.cells) {
            ctx.beginPath();
            ctx.arc(cell.x * L, cell.y * L, L / 2 * this.thickness, 0, Math.PI * 2); // 画圆弧，传入参数为圆心坐标、半径、起始和终止角度
            ctx.fill();
        }

        for (let i = 0; i < this.cells.length - 1; i++) {
            const a = this.cells[i], b = this.cells[i + 1]
            if (Math.abs(a.x - b.x) < this.eps && Math.abs(a.y - b.y) < this.eps) {
                continue
            }
            if (Math.abs(a.x - b.x) < this.eps) { // 对于a和b在同一竖直线上的情况
                ctx.fillRect((a.x - 0.5 * this.thickness) * L, Math.min(a.y, b.y) * L, L * this.thickness, Math.abs(a.y - b.y) * L)
            }
            if (Math.abs(a.y - b.y) < this.eps) { // 对于a和b在同一水平线上的情况
                ctx.fillRect(Math.min(a.x, b.x) * L, (a.y - 0.5 * this.thickness) * L, Math.abs(a.x - b.x) * L, L * this.thickness)
            }
        }

        ctx.fillStyle = 'black' // 画蛇眼
        for (let i = 0; i < 2; i++) {
            const eye_x = (this.cells[0].x + this.eye_dx[this.eye_direction][i] * 0.2) * L
            const eye_y = (this.cells[0].y + this.eye_dy[this.eye_direction][i] * 0.2) * L
            ctx.beginPath()
            ctx.arc(eye_x, eye_y, L * 0.05, 0, Math.PI * 2)
            ctx.fill()
        }
    }
}