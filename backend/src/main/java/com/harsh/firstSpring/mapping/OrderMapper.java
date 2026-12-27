package com.harsh.firstSpring.mapping;

import com.harsh.firstSpring.entity.Order;
import com.harsh.firstSpring.entity.OrderItem;
import com.harsh.firstSpring.entity.Product;
import com.harsh.firstSpring.model.PageResponse;
import com.harsh.firstSpring.model.order.*;
import com.harsh.firstSpring.util.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Component
public class OrderMapper {
    public PageResponse<OrderDetailDTO> toPageDto(Page<Order> orders) {
        PageResponse<OrderDetailDTO> dto = new PageResponse<>();
        List<OrderDetailDTO> orderList = new ArrayList<>();

        for (Order order : orders) {
            OrderDetailDTO resOrderDTO = toDto(order);
            orderList.add(resOrderDTO);
        }

        dto.setContent(orderList);
        dto.setPage(orders.getNumber());
        dto.setSize(orders.getSize());
        dto.setTotalElements(orders.getTotalElements());
        dto.setTotalPages(orders.getTotalPages());

        return dto;
    }

    public List<OrderDetailDTO> toDtoList(List<Order> orders) {
        List<OrderDetailDTO> dto = new ArrayList<>();

        for (Order order : orders) {
            OrderDetailDTO resOrderDTO = toDto(order);
            dto.add(resOrderDTO);
        }

        return dto;
    }

    public OrderDetailDTO toDto(Order order) {
        List<ResOrderItemDTO> resOrderItemList = new ArrayList<>();

        for (OrderItem items : order.getItems()) {
            addItems(items, resOrderItemList);
        }

        return new OrderDetailDTO(
                order.getId(),
                order.getUser().getUsername(),
                order.getTotalPrice(),
                order.getCreatedAt(),
                order.getStatus(),
                resOrderItemList
        );
    }

    public void mapOrder(Order order, List<OrderItem> orderItems) {
        order.setStatus(OrderStatus.PENDING);
        order.setItems(orderItems);
        order.setTotalPrice(orderItems.stream()
                .map(item -> item.getPriceAtPurchase()
                        .multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add)
        );
    }

    private void addItems(OrderItem item, List<ResOrderItemDTO> resOrderItemList) {
        ResOrderItemDTO orderItems = new ResOrderItemDTO();
        Product product = item.getProduct();

        orderItems.setId(item.getId());
        orderItems.setPriceAtPurchased(item.getPriceAtPurchase());
        orderItems.setProduct(product.getName());
        orderItems.setQuantity(item.getQuantity());

        resOrderItemList.add(orderItems);
    }
}
