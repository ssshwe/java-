package com.yxshop.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Good {
    private Integer id;
    private String name;
    private BigDecimal price;
    private String pictureUrl;
    private LocalDateTime releaseTime;
    private Boolean isDeleted;
}
