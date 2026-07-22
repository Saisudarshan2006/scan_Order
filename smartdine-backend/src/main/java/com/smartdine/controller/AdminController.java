package com.smartdine.controller;

import com.smartdine.entity.*;
import com.smartdine.enums.UserRole;
import com.smartdine.repository.TableRepository;
import com.smartdine.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired private AdminService adminService;
    @Autowired private MenuService menuService;
    @Autowired private TableRepository tableRepository;

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getAnalytics() {
        return ResponseEntity.ok(adminService.getAnalytics());
    }

    // Food management
    @PostMapping("/foods")
    public ResponseEntity<Food> addFood(@RequestBody Map<String, Object> body) {
        Food food = new Food();
        food.setName((String) body.get("name"));
        food.setDescription((String) body.get("description"));
        food.setPrice(new BigDecimal(body.get("price").toString()));
        food.setImageUrl((String) body.get("imageUrl"));
        food.setVeg(Boolean.TRUE.equals(body.get("isVeg")));
        food.setPrepTime(body.get("prepTime") != null ? (Integer) body.get("prepTime") : 15);
        food.setBestseller(Boolean.TRUE.equals(body.get("isBestseller")));
        food.setChefSpecial(Boolean.TRUE.equals(body.get("isChefSpecial")));

        if (body.get("categoryId") != null) {
            Long catId = Long.valueOf(body.get("categoryId").toString());
            Category cat = new Category();
            cat.setId(catId);
            food.setCategory(cat);
        }

        return ResponseEntity.ok(menuService.saveFood(food));
    }

    @PutMapping("/foods/{id}")
    public ResponseEntity<Food> updateFood(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Food food = menuService.getFoodById(id);
        if (body.get("name") != null) food.setName((String) body.get("name"));
        if (body.get("description") != null) food.setDescription((String) body.get("description"));
        if (body.get("price") != null) food.setPrice(new BigDecimal(body.get("price").toString()));
        if (body.get("imageUrl") != null) food.setImageUrl((String) body.get("imageUrl"));
        if (body.get("isVeg") != null) food.setVeg(Boolean.TRUE.equals(body.get("isVeg")));
        if (body.get("isAvailable") != null) food.setAvailable(Boolean.TRUE.equals(body.get("isAvailable")));
        if (body.get("isBestseller") != null) food.setBestseller(Boolean.TRUE.equals(body.get("isBestseller")));
        if (body.get("isChefSpecial") != null) food.setChefSpecial(Boolean.TRUE.equals(body.get("isChefSpecial")));
        if (body.get("prepTime") != null) food.setPrepTime(Integer.parseInt(body.get("prepTime").toString()));
        return ResponseEntity.ok(menuService.saveFood(food));
    }

    @DeleteMapping("/foods/{id}")
    public ResponseEntity<?> deleteFood(@PathVariable Long id) {
        menuService.deleteFood(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Food deleted"));
    }

    // Category management
    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getCategories() {
        return ResponseEntity.ok(menuService.getAllCategoriesAdmin());
    }

    @PostMapping("/categories")
    public ResponseEntity<Category> addCategory(@RequestBody Map<String, Object> body) {
        Category cat = new Category();
        cat.setName((String) body.get("name"));
        cat.setIcon((String) body.get("icon"));
        cat.setDisplayOrder(body.get("displayOrder") != null ? (Integer) body.get("displayOrder") : 99);
        return ResponseEntity.ok(menuService.saveCategory(cat));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        menuService.deleteCategory(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Category deleted"));
    }

    // Table management
    @GetMapping("/tables")
    public ResponseEntity<List<RestaurantTable>> getTables() {
        return ResponseEntity.ok(tableRepository.findAll());
    }

    @PostMapping("/tables")
    public ResponseEntity<RestaurantTable> addTable(@RequestBody Map<String, Object> body) {
        int tableNumber = (Integer) body.get("tableNumber");
        RestaurantTable table = new RestaurantTable(tableNumber);
        table.setQrCodeUrl("http://localhost:5173/table/" + tableNumber);
        return ResponseEntity.ok(tableRepository.save(table));
    }

    @DeleteMapping("/tables/{id}")
    public ResponseEntity<?> deleteTable(@PathVariable Long id) {
        tableRepository.deleteById(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Table deleted"));
    }

    // Staff management
    @GetMapping("/chefs")
    public ResponseEntity<List<User>> getChefs() {
        return ResponseEntity.ok(adminService.getUsersByRole(UserRole.CHEF));
    }

    @GetMapping("/waiters")
    public ResponseEntity<List<User>> getWaiters() {
        return ResponseEntity.ok(adminService.getUsersByRole(UserRole.WAITER));
    }

    @PostMapping("/staff")
    public ResponseEntity<User> addStaff(@RequestBody Map<String, Object> body) {
        UserRole role = UserRole.valueOf((String) body.get("role"));
        return ResponseEntity.ok(adminService.createUser(
                (String) body.get("name"),
                (String) body.get("email"),
                (String) body.get("password"),
                role));
    }

    @PutMapping("/staff/{id}")
    public ResponseEntity<User> updateStaff(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(adminService.updateUser(id, (String) body.get("name"),
                Boolean.TRUE.equals(body.get("active"))));
    }

    @DeleteMapping("/staff/{id}")
    public ResponseEntity<?> deleteStaff(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Staff deleted"));
    }
}
