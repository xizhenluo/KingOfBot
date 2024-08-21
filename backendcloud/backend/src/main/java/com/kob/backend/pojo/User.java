package com.kob.backend.pojo;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data // 该注解会自动做好getter()、toString()等常用函数
@NoArgsConstructor // 自动生成无参构造函数
@AllArgsConstructor // 自动生成有参构造函数
public class User {
    @TableId(type = IdType.AUTO) // 实现Id自增
    private Integer id; // 不要用int，否则使用MyBatisPlus会有警告
    private String username; // 这些属性都是private的，外部函数想要访问它们的话只能使用get()等接口进行访问
    private String password;
    private String photo;
    private Integer rating;
}

// 数据库中的1张表table对应pojo下的1个类，对应mapper下的1个接口