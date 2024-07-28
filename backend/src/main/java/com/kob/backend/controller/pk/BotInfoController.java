package com.kob.backend.controller.pk;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// 这是一个返回数据而非页面的类，用于前后端分离的写法
// 注意，前后端分离就要用RestController，默认返回数据
@RestController
@RequestMapping("/pk/")
public class BotInfoController {
    @RequestMapping("getBotInfo/")
    public String getBotInfo() {
        return "hahaha";
    }
}
