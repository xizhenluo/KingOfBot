package com.kob.backend.service.impl.user.bot;

import com.kob.backend.mapper.BotMapper;
import com.kob.backend.pojo.Bot;
import com.kob.backend.pojo.User;
import com.kob.backend.service.impl.utils.UserDetailsImpl;
import com.kob.backend.service.user.bot.AddService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class AddServiceImpl implements AddService {

    @Autowired
    private BotMapper botMapper; // 因为要对数据库进行修改操作，所以要注入BotMapper

    @Override
    public Map<String, String> add(Map<String, String> data) {
        // 新建bot必须知道当前用户是谁，取出当前用户的以下三行代码是固定的
        UsernamePasswordAuthenticationToken authentication =
                (UsernamePasswordAuthenticationToken) SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl loginUser = (UserDetailsImpl) authentication.getPrincipal();
        User user = loginUser.getUser();

        // id自增，user_id已知，rating默认，createtime和modifytime自动生成，都不用传递参数值
        String title = data.get("title");
        String description = data.get("description");
        String content = data.get("content");

        Map<String, String> map = new HashMap<>();
        if (title == null || title.isEmpty()) {
            map.put("error_message", "标题不能为空");
            return map;
        }
        if (title.length() > 100) {
            map.put("error_message", "标题长度不能超过100字符");
            return map;
        }
        if (description == null || description.isEmpty()) {
            description = "这个用户很懒，什么也没留下";
        }
        if (description.length() > 300) {
            map.put("error_message", "Bot的描述不能超出300字符");
            return map;
        }
        if (content == null || content.isEmpty()) {
            map.put("error_message", "Bot的代码不能为空");
            return map;
        }
        if (content.length() > 10000) {
            map.put("error_message", "Bot的代码长度不能超出10000字符");
            return map;
        }

        Date now = new Date();
        Bot bot = new Bot(null, user.getId(), title, description, content, 1500, now, now);
        botMapper.insert(bot); // 通过BotMapper对数据库进行修改
        map.put("error_message", "success");

        return map;
    }
}
