package com.yxshop.interceptor;

import com.yxshop.entity.User;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.ModelAndView;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

public class LoginInterceptor implements HandlerInterceptor {

    // 添加 @Override 注解非常重要
    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws Exception {

        // 添加日志，确认方法被调用
        System.out.println("=== LoginInterceptor 被调用 ===");
        System.out.println("请求URI: " + request.getRequestURI());
        System.out.println("请求方法: " + request.getMethod());

        HttpSession session = request.getSession();
        User user = (User) session.getAttribute("user");
        System.out.println("用户登录状态: " + (user != null ? "已登录(" + user.getName() + ")" : "未登录"));

        String requestURI = request.getRequestURI();

        // 不需要拦截的路径（完整列表）
        if (requestURI.equals("/") ||
                requestURI.equals("/index.html") ||
                requestURI.equals("/login.html") ||
                requestURI.equals("/register.html") ||
                requestURI.startsWith("/user/login") ||
                requestURI.startsWith("/user/register") ||
                requestURI.startsWith("/user/query") ||
                requestURI.startsWith("/good/list") ||
                requestURI.startsWith("/css/") ||
                requestURI.startsWith("/js/") ||
                requestURI.startsWith("/images/") ||
                requestURI.endsWith(".css") ||
                requestURI.endsWith(".js") ||
                requestURI.endsWith(".jpg") ||
                requestURI.endsWith(".png") ||
                requestURI.endsWith(".ico")) {
            System.out.println("白名单路径，直接放行");
            return true;
        }

        // 管理员路径检查
        if (requestURI.startsWith("/admin/")) {
            if (user == null) {
                System.out.println("未登录访问管理员页面，重定向到登录页");
                response.sendRedirect("/login.html");
                return false;
            }

            if (user.getIsAdmin() == null || !user.getIsAdmin()) {
                System.out.println("非管理员访问管理员页面，重定向到首页");
                response.sendRedirect("/index.html");
                return false;
            }

            System.out.println("管理员访问允许");
            return true;
        }

        // 需要登录的路径
        if (requestURI.startsWith("/cart") ||
                requestURI.startsWith("/order") ||
                requestURI.equals("/user/logout") ||
                requestURI.equals("/user/getAddress")) {
            if (user == null) {
                System.out.println("未登录访问需要权限的页面，重定向到登录页");
                response.sendRedirect("/login.html");
                return false;
            }
            System.out.println("用户访问允许");
            return true;
        }

        // 其他路径允许访问
        System.out.println("其他路径允许访问");
        return true;
    }

    // 可选：实现 afterCompletion 方法
    @Override
    public void afterCompletion(HttpServletRequest request,
                                HttpServletResponse response,
                                Object handler,
                                Exception ex) throws Exception {
        // 请求完成后调用
    }
}
