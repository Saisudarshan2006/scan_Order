package com.smartdine.service;

import com.smartdine.dto.*;
import com.smartdine.entity.*;
import com.smartdine.enums.OrderStatus;
import com.smartdine.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderService {

    @Autowired private OrderRepository orderRepository;
    @Autowired private FoodRepository foodRepository;
    @Autowired private TableRepository tableRepository;
    @Autowired private SimpMessagingTemplate messagingTemplate;

    @Transactional
    public OrderResponse placeOrder(PlaceOrderRequest request) {
        RestaurantTable table = tableRepository.findByTableNumber(request.getTableNumber())
                .orElseThrow(() -> new RuntimeException("Table not found: " + request.getTableNumber()));

        Order order = new Order();
        order.setTable(table);
        order.setCustomerName(request.getCustomerName());
        order.setSpecialNote(request.getSpecialNote());
        order.setStatus(OrderStatus.PLACED);

        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> items = new ArrayList<>();

        for (PlaceOrderRequest.OrderItemRequest itemReq : request.getItems()) {
            Food food = foodRepository.findById(itemReq.getFoodId())
                    .orElseThrow(() -> new RuntimeException("Food not found: " + itemReq.getFoodId()));

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setFood(food);
            item.setQuantity(itemReq.getQuantity());
            item.setSpecialInstructions(itemReq.getSpecialInstructions());
            item.setUnitPrice(food.getPrice());
            items.add(item);

            total = total.add(food.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())));
            food.setOrderCount(food.getOrderCount() + itemReq.getQuantity());
            foodRepository.save(food);
        }

        order.setItems(items);
        order.setTotalAmount(total);
        Order savedOrder = orderRepository.save(order);

        OrderResponse response = new OrderResponse(savedOrder);

        // Notify chef via WebSocket
        messagingTemplate.convertAndSend("/topic/orders/new", response);
        // Notify customer's table
        messagingTemplate.convertAndSend("/topic/orders/table/" + table.getTableNumber(), response);

        return response;
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        order.setStatus(newStatus);
        order.setUpdatedAt(LocalDateTime.now());

        if (newStatus == OrderStatus.ACCEPTED) order.setAcceptedAt(LocalDateTime.now());
        if (newStatus == OrderStatus.READY) order.setReadyAt(LocalDateTime.now());
        if (newStatus == OrderStatus.SERVED) order.setServedAt(LocalDateTime.now());

        Order saved = orderRepository.save(order);
        OrderResponse response = new OrderResponse(saved);

        // Notify via WebSocket
        messagingTemplate.convertAndSend("/topic/orders/table/" + saved.getTable().getTableNumber(), response);

        if (newStatus == OrderStatus.READY) {
            messagingTemplate.convertAndSend("/topic/orders/ready", response);
        }

        return response;
    }

    public OrderResponse getOrderStatus(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        return new OrderResponse(order);
    }

    public List<OrderResponse> getActiveOrders() {
        List<OrderStatus> activeStatuses = Arrays.asList(
                OrderStatus.PLACED, OrderStatus.ACCEPTED, OrderStatus.PREPARING);
        return orderRepository.findByStatusInOrderByCreatedAtAsc(activeStatuses)
                .stream().map(OrderResponse::new).collect(Collectors.toList());
    }

    public List<OrderResponse> getReadyOrders() {
        return orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.READY)
                .stream().map(OrderResponse::new).collect(Collectors.toList());
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream()
                .sorted(Comparator.comparing(Order::getCreatedAt).reversed())
                .map(OrderResponse::new).collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        if (order.getStatus() != OrderStatus.PLACED) {
            throw new RuntimeException("Cannot cancel order that is already being prepared");
        }
        order.setStatus(OrderStatus.CANCELLED);
        order.setUpdatedAt(LocalDateTime.now());
        return new OrderResponse(orderRepository.save(order));
    }
}
