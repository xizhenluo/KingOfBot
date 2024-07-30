// 定义一个基类，是游戏中所有对象（地图、墙、蛇）的父类

// 为了实现动画效果，需要每秒钟都将所有对象刷新一遍，因此先定义一个数组将所有对象存储下来
const AC_GAME_OBJECTS = []

export class AcGameObject { // 这个类需要export出去，供其子类引用
    constructor() { // 构造函数
        AC_GAME_OBJECTS.push(this)
        this.has_called_start = false // 记录该对象是否被执行过start()
        this.timedelta = 0 // 记录该对象在这一帧被执行时距离上一帧被执行的时间间隔（单位：毫秒）

    }

    start() { // 对于每个对象只执行最开始的一次

    }

    update() { // 对于每一个对象，每一帧都要执行一次（除了第一帧）

    }

    on_destroy() { // 在删除之前执行的回调函数

    }

    destroy() { // 从存储数组中删除当前对象
        this.on_destroy()

        for (let i in AC_GAME_OBJECTS) { // in用于遍历数组元素下标
            const obj = AC_GAME_OBJECTS[i]
            if (obj === this) {
                AC_GAME_OBJECTS.splice(i)
                break
            }
        }

    }

}

let last_timestamp // 上一次被执行的时刻

const step = timestamp => { // 定义requestAnimationFram()函数的回调函数step()，step函数传入的是当前执行的时刻timestamp
    for (let obj of AC_GAME_OBJECTS) { // of用于遍历数组元素值
        if (!obj.has_called_start) { // 如果该对象未被执行过start()函数
            obj.has_called_start = true // 就执行start()函数，同时记录其状态为已经被执行过
            obj.start()
        } else { // 否则，如果已经被执行过start()
            obj.timedelta = timestamp - last_timestamp
            obj.update()
        }
    }
    last_timestamp = timestamp // 执行完毕后，把last_timestamp更新为timestamp
    requestAnimationFrame(step) // 通过迭代的方式，只要第一次调用了step，就会持续在下一帧之前调用step，实现在每一帧都执行该函数
}

requestAnimationFrame(step)  // 浏览器具有的函数requestAnimationFrame可以传入一个函数，使得浏览器在下一帧渲染之前执行该函数