package com.yxshop.entity;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class OrderGood {
    private Integer orderId;
    private Integer goodId;
    private Integer purchaseQuantity;
    private String goodName;
    private BigDecimal goodPrice;
    private String goodPictureUrl;  // 新增字段

    // 计算小计
    public BigDecimal getSubtotal() {
        if (goodPrice != null && purchaseQuantity != null) {
            return goodPrice.multiply(BigDecimal.valueOf(purchaseQuantity));
        }
        return BigDecimal.ZERO;
    }
}