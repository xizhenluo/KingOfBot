package com.kob.backend.service.impl.utils;

import com.kob.backend.pojo.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;


@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserDetailsImpl implements UserDetails {

    private User user;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return Collections.emptyList();
    }

    @Override
    public String getPassword() {
        return user.getPassword();
    }

    @Override
    public String getUsername() {
        return user.getUsername();
    }

    @Override
    public boolean isAccountNonExpired() { // 该用户是否“未”过期
        return true;
    }

    @Override
    public boolean isAccountNonLocked() { // 该用户是否“未”被锁定
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() { // 该用户的登录是否“未”过期
        return true;
    }

    @Override
    public boolean isEnabled() { // 该用户是否被启用
        return true;
    }
}
