package com.harsh.firstSpring.model.order;

import java.math.BigDecimal;

public interface OrderStatsProjection {
    Long getTotalOrders();
    Long getPendingOrders();
    Long getDeliveredOrders();
    Long getCancelledOrders();
    BigDecimal getTotalRevenue();
}
