package com.smartdine.service;

import com.smartdine.entity.User;
import com.smartdine.enums.UserRole;
import com.smartdine.repository.OrderRepository;
import com.smartdine.repository.UserRepository;
import com.smartdine.enums.OrderStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AdminService {

    @Autowired private UserRepository userRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    public Map<String, Object> getAnalytics() {
        Map<String, Object> analytics = new HashMap<>();

        analytics.put("totalOrders", orderRepository.count());
        analytics.put("pendingOrders", orderRepository.countByStatus(OrderStatus.PLACED));
        analytics.put("preparingOrders", orderRepository.countByStatus(OrderStatus.PREPARING));
        analytics.put("completedOrders", orderRepository.countByStatus(OrderStatus.SERVED));

        LocalDateTime today = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        LocalDateTime weekAgo = LocalDateTime.now().minusDays(7);
        LocalDateTime monthAgo = LocalDateTime.now().minusDays(30);

        BigDecimal todayRevenue = orderRepository.sumRevenueAfter(today);
        BigDecimal weekRevenue = orderRepository.sumRevenueAfter(weekAgo);
        BigDecimal monthRevenue = orderRepository.sumRevenueAfter(monthAgo);

        analytics.put("todayRevenue", todayRevenue != null ? todayRevenue : BigDecimal.ZERO);
        analytics.put("weekRevenue", weekRevenue != null ? weekRevenue : BigDecimal.ZERO);
        analytics.put("monthRevenue", monthRevenue != null ? monthRevenue : BigDecimal.ZERO);
        analytics.put("todayOrders", orderRepository.countOrdersAfter(today));

        // Top selling foods
        List<Object[]> topFoods = orderRepository.findTopSellingFoods();
        List<Map<String, Object>> topFoodsList = new ArrayList<>();
        for (int i = 0; i < Math.min(5, topFoods.size()); i++) {
            Object[] row = topFoods.get(i);
            Map<String, Object> foodMap = new HashMap<>();
            foodMap.put("name", row[0]);
            foodMap.put("quantity", row[1]);
            topFoodsList.add(foodMap);
        }
        analytics.put("topFoods", topFoodsList);

        return analytics;
    }

    public List<User> getUsersByRole(UserRole role) {
        return userRepository.findByRole(role);
    }

    @Transactional
    public User createUser(String name, String email, String password, UserRole role) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already exists");
        }
        return userRepository.save(new User(name, email, passwordEncoder.encode(password), role));
    }

    @Transactional
    public User updateUser(Long id, String name, boolean active) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setName(name);
        user.setActive(active);
        return userRepository.save(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
}
