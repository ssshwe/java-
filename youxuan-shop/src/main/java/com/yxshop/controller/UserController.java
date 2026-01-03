package com.yxshop.controller;

import com.yxshop.entity.User;
import com.yxshop.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;
import java.util.HashMap;
import java.util.Map;

@Controller
@RequestMapping("/user")
public class UserController {

    @Autowired
    private UserService userService;

    // 查询登录状态 - GET /user/query
    @GetMapping("/query")
    @ResponseBody
    public Map<String, Object> query(HttpSession session) {
        Map<String, Object> result = new HashMap<>();
        User user = (User) session.getAttribute("user");

        if (user != null) {
            result.put("loggedIn", true);
            result.put("username", user.getName());
            result.put("isAdmin", user.getIsAdmin());
        } else {
            result.put("loggedIn", false);
        }

        return result;
    }

    // 验证用户登录 - POST /user/login
    @PostMapping("/login")
    @ResponseBody
    public Map<String, Object> login(@RequestParam String name,
                                     @RequestParam String password,
                                     HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        User user = userService.login(name, password);
        if (user != null) {
            session.setAttribute("user", user);
            result.put("success", true);
            result.put("message", "登录成功");
            result.put("isAdmin", user.getIsAdmin());
        } else {
            result.put("success", false);
            result.put("message", "用户名或密码错误");
        }

        return result;
    }

    // 注册新用户 - POST /user/register
    @PostMapping("/register")
    @ResponseBody
    public Map<String, Object> register(@RequestParam String name,
                                        @RequestParam String password,
                                        @RequestParam String address) {
        Map<String, Object> result = new HashMap<>();

        User user = new User();
        user.setName(name);
        user.setPassword(password);
        user.setAddress(address);

        boolean success = userService.register(user);
        if (success) {
            result.put("success", true);
            result.put("message", "注册成功");
        } else {
            result.put("success", false);
            result.put("message", "用户名已存在");
        }

        return result;
    }

    // 退出用户登录 - GET /user/logout
    @GetMapping("/logout")
    @ResponseBody
    public Map<String, Object> logout(HttpSession session) {
        session.invalidate();

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "退出成功");
        return result;
    }

    // 获取收货地址 - GET /user/getAddress
    @GetMapping("/getAddress")
    @ResponseBody
    public Map<String, Object> getAddress(HttpSession session) {
        Map<String, Object> result = new HashMap<>();
        User user = (User) session.getAttribute("user");

        if (user != null) {
            String address = userService.getAddress(user.getId());
            result.put("success", true);
            result.put("address", address);
        } else {
            result.put("success", false);
            result.put("message", "用户未登录");
        }

        return result;
    }
}
