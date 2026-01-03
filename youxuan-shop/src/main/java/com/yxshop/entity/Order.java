package com.yxshop.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Order {
    private Integer id;
    private Integer userId;
    private LocalDateTime orderTime;
    private BigDecimal totalAmount;
    private Boolean status; // false:未发货, true:已发货
    private String address;
    private String userName; // 关联查询用
}
