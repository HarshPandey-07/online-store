package com.harsh.firstSpring.model.order;

import com.harsh.firstSpring.util.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderDetailDTO(
        Integer id,
        String username,
        BigDecimal totalPrice,
        LocalDateTime createdAt,
        OrderStatus status,
        List<ResOrderItemDTO>orderItems
) {}
