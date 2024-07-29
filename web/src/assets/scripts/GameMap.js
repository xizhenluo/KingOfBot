import { AcGameObject } from "./AcGameObject"; 
// import是否使用大括号？区别在于：如果导入的函数或方法或类是export的，就需要大括号；如果是export default的，则不要大括号。

export class GameMap extends AcGameObject {
    constructor(ctx, parent) { // 构造函数需要传入两个参数：画布，画布的父元素（用于动态修改画布长宽）
        super()
        this.ctx = ctx
        this.parent = parent
        this.L = 0 // 每一个格子的绝对距离（以后都用相对距离计算）

        this.rows = 13
        this.cols = 13
    }

    start() {

    }

    update_size() { // 用于更新GameMap尺寸的函数
        // 先计算PlayGround能够放下的最大GameMap其正方形格子边长
        this.L = Math.min(this.parent.clientWidth / this.cols, this.parent.clientHeight / this.rows)
        // 然后就可以计算GameMap的长和宽
        this.ctx.canvas.width = this.L * this.cols
        this.ctx.canvas.height = this.L * this.rows
    }

    update() {
        this.update_size()
        this.render() // 每一帧渲染一次
    }

    render() { // 渲染函数，把当前对象画到画布上
        const color_even ="#A2D149", color_odd = "#AAD751"
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if ((r + c) % 2 == 0) {
                    this.ctx.fillStyle = color_even
                } else {
                    this.ctx.fillStyle = color_odd
                }
                this.ctx.fillRect(this.L * c, this.L * r, this.L, this.L)
            }
        }
    }
}