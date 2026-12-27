package com.harsh.firstSpring.model.order;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class OrderStats {
    private Long orders;
    private Long ordersPending;
    private Long ordersDelivered;
    private Long ordersCanceled;
    private BigDecimal totalRevenue;
}