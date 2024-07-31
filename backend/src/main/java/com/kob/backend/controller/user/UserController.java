package com.kob.backend.controller.user;

import com.kob.backend.mapper.UserMapper;
import com.kob.backend.pojo.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class UserController {

    @Autowired // 如果要使用数据库的Mapper必须加上该注解
    UserMapper userMapper; // UserMapper接口是MyBatisPlus自动实现的

    @GetMapping("/user/all/") //只映射get类型的请求
    // @PostMapping只映射post类型的请求
    // @RequestMapping会映射所有类型的请求
    public List<User> getAll() { // 在该请求下，返回所有用户信息
        return userMapper.selectList(null); // null表示所有用户
    }

    @GetMapping("/user/{userId}/")
    public User getUser(@PathVariable int userId) { // @PathVariable用于从路径中获取变量
        return userMapper.selectById(userId);
    }

    @GetMapping("/user/add/{userId}/{username}/{password}/")
    // 添加和删除元素的操作最好用@PostMapping注解，但此处求方便
    public String addUser(
            @PathVariable int userId,
            @PathVariable String username,
            @PathVariable String password) {
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        String encodedPassword = passwordEncoder.encode(password); // 密码加密后存储
        User user = new User(userId, username, encodedPassword);
        userMapper.insert(user); // 在数据库中插入新元素的api是insert()
        return "Add User Successfully!";
    }

    @GetMapping("user/delete/{userId}/")
    public String deleteUser(@PathVariable int userId) {
        userMapper.deleteById(userId);
        return "Delete User Successfully!";
    }
}
