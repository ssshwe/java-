package com.yxshop.config;

import com.yxshop.interceptor.LoginInterceptor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Bean
    public LoginInterceptor loginInterceptor() {
        return new LoginInterceptor();
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        System.out.println("=== 注册拦截器 ===");

        registry.addInterceptor(loginInterceptor())
                .addPathPatterns("/**")  // 拦截所有请求
                .excludePathPatterns(
                        // 静态资源
                        "/css/**",
                        "/js/**",
                        "/images/**",
                        "/favicon.ico",

                        // 首页
                        "/",
                        "/index.html",

                        // 登录注册
                        "/login.html",
                        "/register.html",
                        "/user/login",
                        "/user/register",
                        "/user/query",

                        // 商品列表（公共）
                        "/good/list",

                        // 错误页面
                        "/error"
                );

        System.out.println("=== 拦截器注册完成 ===");
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 静态资源处理
        registry.addResourceHandler("/static/**")
                .addResourceLocations("classpath:/static/");


        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/templates/");
    }
}