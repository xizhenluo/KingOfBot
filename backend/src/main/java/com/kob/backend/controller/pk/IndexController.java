package com.kob.backend.controller.pk;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

// 这是一个返回html页面的类，用于前后端不分离的写法
// 前后端不分离要用Controller，默认会在templates中寻找并返回
@Controller
@RequestMapping("/pk/")
public class IndexController {
    @RequestMapping("index/")
    public String index() {
        return "pk/index.html";
    }
}
// 上述代码的含义：用户发送的URL过来后，通过Controller对应到/pk/index/，从而定位到函数index()，返回文件pk/index.html的路径，从而显示该页面