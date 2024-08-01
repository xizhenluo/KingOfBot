package com.kob.backend.service.user.account;

import java.util.Map;

public interface LoginService {
    Map<String, String> getToken(String username, String password); // 注意：接口成员的public修饰符是多余的
}
