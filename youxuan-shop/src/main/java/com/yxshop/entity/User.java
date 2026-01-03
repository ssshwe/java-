package com.yxshop.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class User {
    private Integer id;
    private String name;
    private String password;
    private String address;
    private Boolean isAdmin;
    private LocalDateTime createdTime;
}