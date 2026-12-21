package com.harsh.firstSpring.service;

import com.harsh.firstSpring.entity.*;
import com.harsh.firstSpring.mapping.OrderMapper;
import com.harsh.firstSpring.model.*;
import com.harsh.firstSpring.model.order.*;
import com.harsh.firstSpring.model.user.UserPrincipal;
import com.harsh.firstSpring.repository.CartRepo;
import com.harsh.firstSpring.repository.OrderRepo;
import com.harsh.firstSpring.repository.ProductRepo;
import com.harsh.firstSpring.util.OrderStatus;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {
    private final OrderRepo orderRepo;
    private final ProductRepo productRepo;
    private final OrderMapper mapper;
    private final CartRepo cartRepo;

    OrderService(OrderRepo orderRepo, ProductRepo productRepo, OrderMapper mapper, CartRepo cartRepo) {
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
        this.mapper = mapper;
        this.cartRepo = cartRepo;
    }

    @Retryable(
            includes = ObjectOptimisticLockingFailureException.class,
            maxRetries = 3,
            delayString = "50ms",
            multiplier = 2.0
    )
    @Transactional
    public OrderDetailDTO placeOrderDirect(UserPrincipal user, ReqOrderDTO request) {
        Order order = new Order();
        order.setUser(user.getUser());

        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderItemDTO dto : request.getItems()) {
            mapItemDirect(order, dto, orderItems);
        }

        mapper.mapOrder(order, orderItems);

        orderRepo.save(order);

        return mapper.toDto(order);
    }

    @Retryable(
            includes = ObjectOptimisticLockingFailureException.class,
            maxRetries = 3,
            delayString = "50ms",
            multiplier = 2.0
    )
    @Transactional
    public OrderDetailDTO placeOrderFromCart(UserPrincipal user) {
        Cart cart = cartRepo.findByUserId(user.getUser().getId());

        if (cart == null || cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Order order = new Order();
        order.setUser(user.getUser());

        // Sort items by product ID to prevent lock ordering conflicts
        List<CartItem> sortedItems = cart.getItems().stream()
                .sorted(Comparator.comparing(item -> item.getProduct().getId()))
                .toList();

        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem cartItem : sortedItems) {
            mapItemCart(order, cartItem, orderItems);
        }

        mapper.mapOrder(order, orderItems);

        orderRepo.save(order);
        cart.getItems().clear();

        return mapper.toDto(order);
    }

    private void mapItemDirect(Order order, OrderItemDTO dto, List<OrderItem> orderItems) {
        Product product = productRepo.findById(dto.getProductId())
                .orElseThrow(() -> new RuntimeException("Cannot find the product"));

        if (product.getStock() == 0 || product.getStock() < dto.getQuantity())
            throw new RuntimeException(product.getName() + " is out of stock!");

        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProduct(product);
        product.setStock(product.getStock() - dto.getQuantity());
        item.setQuantity(dto.getQuantity());
        item.setPriceAtPurchase(product.getPrice());

        orderItems.add(item);
    }

    private void mapItemCart(Order order, CartItem cartItem, List<OrderItem> orderItems) {
        Product product = cartItem.getProduct();

        if (product.getStock() == 0 || product.getStock() < cartItem.getQuantity())
            throw new RuntimeException(product.getName() + " is out of stock!");

        OrderItem item = new OrderItem();

        item.setOrder(order);
        item.setProduct(product);
        product.setStock(product.getStock() - cartItem.getQuantity());
        item.setQuantity(cartItem.getQuantity());
        item.setPriceAtPurchase(product.getPrice());

        orderItems.add(item);
    }

    public PageResponse<OrderDetailDTO> getOrders(UserPrincipal reqUser, int page, int size) {
        User user = reqUser.getUser();
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Order> order = orderRepo.findAllByUserId(user.getId(), pageable);

        return mapper.toPageDto(order);
    }

    @Transactional
    public String removeOrder(UserPrincipal userPrincipal, Integer orderId) {
        User user = userPrincipal.getUser();
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        order.getItems().forEach(item -> {
            Product product = item.getProduct();
            product.setStock(product.getStock() + item.getQuantity());
        });

        if (!order.getUser().equals(user))
            return "Illegal deletion";

        orderRepo.delete(order);
        return "Order removed";
    }

    public PageResponse<OrderDetailDTO> getOrdersAdmin(int page, int size) {
        PageRequest pageable = PageRequest.of(page, size);
        Page<Order> order = orderRepo.findAllByOrderByCreatedAtDesc(pageable);

        return mapper.toPageDto(order);
    }

    @Transactional
    public String completeOrder(int orderId) {
        orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Cannot find the order"))
                .setStatus(OrderStatus.DELIVERED);

        return "Order delivered successfully";
    }

    @Transactional
    public String cancelOrder(int orderId) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Cannot find the order"));

        order.setStatus(OrderStatus.CANCELED);
        order.getItems().forEach(item -> {
            Product product = item.getProduct();

            product.setStock(product.getStock() + item.getQuantity());
        });

        return "Order canceled";
    }

    @Transactional
    public Optional<OrderDetailDTO> getUserLastOrder(UserPrincipal userPrincipal) {
        Integer userId = userPrincipal.getUser().getId();

        return orderRepo.findTopByUserIdOrderByCreatedAtDesc(userId)
                .map(mapper::toDto);
    }

    @Transactional
    public List<OrderDetailDTO> getAdminLastOrders() {
        List<Order> order = orderRepo.findTop10ByOrderByCreatedAtDesc();

        return mapper.toDtoList(order);
    }

    public OrderStats orderStats() {
        OrderStats dto = new OrderStats();
        OrderStatsProjection stats = orderRepo.getOrderDashboardStats();

        dto.setOrders(stats.getTotalOrders());
        dto.setOrdersPending(stats.getPendingOrders());
        dto.setOrdersDelivered(stats.getDeliveredOrders());
        dto.setOrdersCanceled(stats.getCancelledOrders());
        dto.setTotalRevenue(stats.getTotalRevenue());

        return dto;
    }

}
