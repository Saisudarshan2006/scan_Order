package com.smartdine.repository;

import com.smartdine.entity.Order;
import com.smartdine.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByStatusOrderByCreatedAtAsc(OrderStatus status);
    List<Order> findByStatusInOrderByCreatedAtAsc(List<OrderStatus> statuses);
    List<Order> findByTableTableNumberOrderByCreatedAtDesc(int tableNumber);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status")
    long countByStatus(@Param("status") OrderStatus status);

    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.status = 'SERVED' AND o.createdAt >= :since")
    BigDecimal sumRevenueAfter(@Param("since") LocalDateTime since);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt >= :since")
    long countOrdersAfter(@Param("since") LocalDateTime since);

    @Query("SELECT o FROM Order o WHERE o.createdAt >= :since ORDER BY o.createdAt DESC")
    List<Order> findOrdersAfter(@Param("since") LocalDateTime since);

    @Query("SELECT oi.food.name, SUM(oi.quantity) as totalQty FROM OrderItem oi " +
           "GROUP BY oi.food.id, oi.food.name ORDER BY totalQty DESC")
    List<Object[]> findTopSellingFoods();
}
