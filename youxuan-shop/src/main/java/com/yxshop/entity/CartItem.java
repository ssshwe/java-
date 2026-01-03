package com.yxshop.entity;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class CartItem {
    private Integer id;
    private Integer userId;
    private Integer goodId;
    private Integer quantity;
    private String goodName;
    private BigDecimal goodPrice;
    private String pictureUrl;
}