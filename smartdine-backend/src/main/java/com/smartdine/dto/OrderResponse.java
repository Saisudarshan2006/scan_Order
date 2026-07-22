package com.smartdine.dto;

import com.smartdine.entity.Order;
import com.smartdine.entity.OrderItem;
import com.smartdine.enums.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class OrderResponse {
    private Long id;
    private int tableNumber;
    private String customerName;
    private OrderStatus status;
    private String specialNote;
    private BigDecimal totalAmount;
    private List<OrderItemResponse> items;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime acceptedAt;
    private LocalDateTime readyAt;
    private LocalDateTime servedAt;

    public OrderResponse(Order order) {
        this.id = order.getId();
        this.tableNumber = order.getTable().getTableNumber();
        this.customerName = order.getCustomerName();
        this.status = order.getStatus();
        this.specialNote = order.getSpecialNote();
        this.totalAmount = order.getTotalAmount();
        this.createdAt = order.getCreatedAt();
        this.updatedAt = order.getUpdatedAt();
        this.acceptedAt = order.getAcceptedAt();
        this.readyAt = order.getReadyAt();
        this.servedAt = order.getServedAt();
        this.items = order.getItems().stream().map(OrderItemResponse::new).collect(Collectors.toList());
    }

    public Long getId() { return id; }
    public int getTableNumber() { return tableNumber; }
    public String getCustomerName() { return customerName; }
    public OrderStatus getStatus() { return status; }
    public String getSpecialNote() { return specialNote; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public List<OrderItemResponse> getItems() { return items; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public LocalDateTime getAcceptedAt() { return acceptedAt; }
    public LocalDateTime getReadyAt() { return readyAt; }
    public LocalDateTime getServedAt() { return servedAt; }

    public static class OrderItemResponse {
        private Long id;
        private Long foodId;
        private String foodName;
        private String foodImage;
        private int quantity;
        private String specialInstructions;
        private BigDecimal unitPrice;
        private BigDecimal subtotal;

        public OrderItemResponse(OrderItem item) {
            this.id = item.getId();
            this.foodId = item.getFood().getId();
            this.foodName = item.getFood().getName();
            this.foodImage = item.getFood().getImageUrl();
            this.quantity = item.getQuantity();
            this.specialInstructions = item.getSpecialInstructions();
            this.unitPrice = item.getUnitPrice();
            this.subtotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
        }

        public Long getId() { return id; }
        public Long getFoodId() { return foodId; }
        public String getFoodName() { return foodName; }
        public String getFoodImage() { return foodImage; }
        public int getQuantity() { return quantity; }
        public String getSpecialInstructions() { return specialInstructions; }
        public BigDecimal getUnitPrice() { return unitPrice; }
        public BigDecimal getSubtotal() { return subtotal; }
    }
}
