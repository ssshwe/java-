package com.yxshop;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.yxshop.mapper")
// 不需要 @ServletComponentScan 注解了
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
        System.out.println("优选商城项目启动成功，访问地址：http://localhost:8080/index.html");
    }
}