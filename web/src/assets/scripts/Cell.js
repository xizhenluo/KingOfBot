// 定义一个格子类，每一个格子是圆形
export class Cell {
    constructor(r, c) {
        this.r = r;
        this.c = c;
        this.x = c + 0.5; // 把行列坐标转化为canvas画布的xy坐标（同时用格子中心点定位）
        this.y = r + 0.5;
    }
}