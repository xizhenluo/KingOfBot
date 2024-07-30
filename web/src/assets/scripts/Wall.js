import { AcGameObject } from "./AcGameObject";

export class Wall extends AcGameObject {
    constructor(r, c, gamemap) { // 构造函数传入三个参数：所在行，所在列，GameMap对象
        super();

        this.r = r
        this.c = c
        this.gamemap = gamemap

        this.color = "#B37226"
    }

    update() {
        // Wall类的update()函数就是把墙画出来
        this.render()
    }

    render() {
        const ctx = this.gamemap.ctx
        const L = this.gamemap.L

        ctx.fillStyle = this.color
        ctx.fillRect(this.c * L, this.r * L, L, L)
    }
}