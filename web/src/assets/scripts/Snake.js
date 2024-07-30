import { AcGameObject } from "./AcGameObject"; // 蛇需要每一帧都画出来，因此要继承AcGameObjects
import { Cell } from "./Cell";

export class Snake extends AcGameObject {
    constructor(info, gamemap) { // 传入参数有两个，一个info是一个对象（包含id，color，r，c属性），另一个则是gamemap对象
        super();

        this.id = info.id;
        this.color = info.color;
        this.gamemap = gamemap;

        this.cells = [new Cell(info.r, info.c)]; // 一条蛇是由格点序列组成的，因此初始化为只包含一个格点的数组。cells[0]是蛇头

        this.speed = 5; // 蛇每秒钟走5个格子
        this.dr = [-1, 0, 1, 0]; // 定义行列偏移量
        this.dc = [0, 1, 0 ,-1];
        this.eps = 1e-2; // 误差允许范围，当this.cell[0]位置与this.next_cell距离小于该值时，认为已经重合了

        this.direction = -1; // 下一步指令，-1表示没有指令，0123分别表示上右下左
        this.status = 'idle'; // 当前状态，idle表示待机，move表示移动中，die表示失败
        this.next_cell = null; // 下一步的目标位置，初始化为空

        this.step = 0; // 当前回合数（用于判断哪些回合蛇会变长）
    }

    set_direction(d) {
        this.direction = d
    }

    start() {

    }

    next_step() {
        const d = this.direction;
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
    }

    update_move() {
        const dx = this.next_cell.x - this.cells[0].x // 计算虚拟蛇头与目标位置之间的距离
        const dy = this.next_cell.y - this.cells[0].y
        const distance = Math.sqrt(dx * dx + dy * dy)
        if (distance < this.eps) { // 如果虚拟蛇头与目标位置距离足够近，就停止移动，并更新蛇头
            this.cells[0] = this.next_cell
            this.next_cell = null
            this.status = 'idle'
        } else { // 否则，继续移动
            const move_distance = this.timedelta / 1000 * this.speed // 计算两帧之间虚拟蛇头移动的距离
            this.cells[0].x += move_distance * dx / distance // 更新虚拟蛇头位置
            this.cells[0].y += move_distance * dy / distance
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
        for (const cell of this.cells) {
            ctx.beginPath();
            ctx.arc(cell.x * L, cell.y * L, L / 2, 0, Math.PI * 2); // 画圆弧，传入参数为圆心坐标、半径、起始和终止角度
            ctx.fill();
        }  
    }
}