package com.harsh.firstSpring.repository;

import com.harsh.firstSpring.entity.Order;
import com.harsh.firstSpring.entity.User;
import com.harsh.firstSpring.model.order.OrderStatsProjection;
import com.harsh.firstSpring.util.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepo extends JpaRepository<Order, Integer> {

    @EntityGraph(attributePaths = {"items", "items.product"})
    Page<Order> findAllByUserId(Integer userId, Pageable pageable);

    Optional<Order> findTopByUserIdOrderByCreatedAtDesc(Integer userId);

    @EntityGraph(attributePaths = {"user"})
    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @EntityGraph(attributePaths = {"user"})
    List<Order> findTop10ByOrderByCreatedAtDesc();

    @Query(value = """
        SELECT 
            COUNT(*) AS totalOrders,
            COALESCE(SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END), 0) AS pendingOrders,
            COALESCE(SUM(CASE WHEN status = 'SHIPPED' THEN 1 ELSE 0 END), 0) AS shippedOrders,
            COALESCE(SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END), 0) AS deliveredOrders,
            COALESCE(SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END), 0) AS cancelledOrders,
            COALESCE(SUM(CASE WHEN status = 'DELIVERED' THEN total_price ELSE 0 END), 0) AS totalRevenue
        FROM orders
        """, nativeQuery = true)
    OrderStatsProjection getOrderDashboardStats();
}
