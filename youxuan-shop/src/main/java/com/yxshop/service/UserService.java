package com.yxshop.service;

import com.yxshop.entity.User;
import com.yxshop.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

@Service
public class UserService {

    @Autowired
    private UserMapper userMapper;

    public User login(String name, String password) {
        User user = userMapper.selectByName(name);
        if (user != null && user.getPassword().equals(password)) {
            return user;
        }
        return null;
    }

    public boolean register(User user) {
        // 检查用户名是否已存在
        User existing = userMapper.selectByName(user.getName());
        if (existing != null) {
            return false;
        }

        // 设置默认值
        user.setIsAdmin(false);

        // 插入用户
        return userMapper.insert(user) > 0;
    }

    public String getAddress(Integer userId) {
        return userMapper.selectAddressByUserId(userId);
    }
}