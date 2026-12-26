package com.smartdine.config;

import com.smartdine.entity.*;
import com.smartdine.enums.UserRole;
import com.smartdine.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private FoodRepository foodRepository;
    @Autowired private TableRepository tableRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void run(String... args) {
        seedUsers();
        seedCategories();
        seedTables();
        seedFoods();
    }

    private void seedUsers() {
        if (!userRepository.existsByEmail("admin@smartdine.com")) {
            userRepository.save(new User("Admin", "admin@smartdine.com", passwordEncoder.encode("admin123"), UserRole.ADMIN));
        }
        if (!userRepository.existsByEmail("chef@smartdine.com")) {
            userRepository.save(new User("Head Chef", "chef@smartdine.com", passwordEncoder.encode("chef123"), UserRole.CHEF));
        }
        if (!userRepository.existsByEmail("waiter@smartdine.com")) {
            userRepository.save(new User("Waiter 1", "waiter@smartdine.com", passwordEncoder.encode("waiter123"), UserRole.WAITER));
        }
    }

    private void seedCategories() {
        if (categoryRepository.count() == 0) {
            List<Category> categories = Arrays.asList(
                new Category("All", "🍽️", 0),
                new Category("Starters", "🥗", 1),
                new Category("Soups", "🍲", 2),
                new Category("Biryani", "🍛", 3),
                new Category("Chinese", "🥡", 4),
                new Category("Pizza", "🍕", 5),
                new Category("Burgers", "🍔", 6),
                new Category("South Indian", "🫓", 7),
                new Category("North Indian", "🥘", 8),
                new Category("Desserts", "🍮", 9),
                new Category("Ice Cream", "🍦", 10),
                new Category("Beverages", "🥤", 11)
            );
            categoryRepository.saveAll(categories);
        }
    }

    private void seedTables() {
        if (tableRepository.count() == 0) {
            for (int i = 1; i <= 20; i++) {
                RestaurantTable table = new RestaurantTable(i);
                table.setQrCodeUrl(frontendUrl.replaceAll("/$", "") + "/table/" + i);
                tableRepository.save(table);
            }
        }
    }

    private void seedFoods() {
        if (foodRepository.count() == 0) {
            Category starters = categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
                .stream().filter(c -> c.getName().equals("Starters")).findFirst().orElse(null);
            Category biryani = categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
                .stream().filter(c -> c.getName().equals("Biryani")).findFirst().orElse(null);
            Category pizza = categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
                .stream().filter(c -> c.getName().equals("Pizza")).findFirst().orElse(null);
            Category beverages = categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
                .stream().filter(c -> c.getName().equals("Beverages")).findFirst().orElse(null);
            Category burgers = categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
                .stream().filter(c -> c.getName().equals("Burgers")).findFirst().orElse(null);
            Category desserts = categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
                .stream().filter(c -> c.getName().equals("Desserts")).findFirst().orElse(null);
            Category northIndian = categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
                .stream().filter(c -> c.getName().equals("North Indian")).findFirst().orElse(null);

            List<Food> foods = Arrays.asList(
                createFood("Paneer Tikka", "Marinated cottage cheese grilled to perfection", new BigDecimal("249"), starters, true, 4.5, 20, true, true,
                    "https://images.unsplash.com/photo-1567337710282-00832b415979?w=400"),
                createFood("Chicken Wings", "Crispy fried wings with spicy sauce", new BigDecimal("299"), starters, false, 4.6, 15, true, false,
                    "https://images.unsplash.com/photo-1567234669003-dce7a7a88821?w=400"),
                createFood("Veg Spring Rolls", "Crispy rolls stuffed with fresh vegetables", new BigDecimal("179"), starters, true, 4.2, 12, false, false,
                    "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=400"),
                createFood("Chicken Biryani", "Aromatic basmati rice with tender chicken", new BigDecimal("349"), biryani, false, 4.8, 30, true, true,
                    "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400"),
                createFood("Veg Biryani", "Fragrant rice with seasonal vegetables", new BigDecimal("249"), biryani, true, 4.4, 25, false, false,
                    "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400"),
                createFood("Hyderabadi Biryani", "Traditional Hyderabadi dum biryani", new BigDecimal("399"), biryani, false, 4.9, 35, true, true,
                    "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=400"),
                createFood("Margherita Pizza", "Classic tomato sauce with fresh mozzarella", new BigDecimal("299"), pizza, true, 4.3, 20, false, false,
                    "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400"),
                createFood("BBQ Chicken Pizza", "Smoky BBQ sauce with grilled chicken", new BigDecimal("399"), pizza, false, 4.7, 25, true, true,
                    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400"),
                createFood("Veggie Delight Pizza", "Garden fresh veggies on herb base", new BigDecimal("329"), pizza, true, 4.2, 22, false, false,
                    "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400"),
                createFood("Classic Veg Burger", "Crispy veggie patty with cheese", new BigDecimal("199"), burgers, true, 4.1, 15, false, false,
                    "https://images.unsplash.com/photo-1550317138-10000687a72b?w=400"),
                createFood("Chicken Burger", "Juicy grilled chicken with special sauce", new BigDecimal("249"), burgers, false, 4.5, 18, true, false,
                    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400"),
                createFood("Butter Chicken", "Creamy tomato curry with tender chicken", new BigDecimal("329"), northIndian, false, 4.7, 25, true, true,
                    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400"),
                createFood("Paneer Butter Masala", "Rich and creamy paneer curry", new BigDecimal("279"), northIndian, true, 4.5, 22, false, false,
                    "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400"),
                createFood("Chocolate Lava Cake", "Warm chocolate cake with molten center", new BigDecimal("199"), desserts, true, 4.8, 15, true, true,
                    "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400"),
                createFood("Gulab Jamun", "Soft milk solids soaked in rose syrup", new BigDecimal("129"), desserts, true, 4.4, 5, false, false,
                    "https://images.unsplash.com/photo-1666311599059-b40e80c0ca94?w=400"),
                createFood("Fresh Lime Soda", "Refreshing lime with soda", new BigDecimal("79"), beverages, true, 4.2, 5, false, false,
                    "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400"),
                createFood("Mango Lassi", "Creamy mango yogurt drink", new BigDecimal("119"), beverages, true, 4.6, 5, true, false,
                    "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400"),
                createFood("Cold Coffee", "Chilled blended coffee with cream", new BigDecimal("149"), beverages, true, 4.5, 5, false, false,
                    "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400")
            );

            foodRepository.saveAll(foods);
        }
    }

    private Food createFood(String name, String description, BigDecimal price, Category category,
                            boolean isVeg, double rating, int prepTime, boolean bestseller, boolean chefSpecial, String imageUrl) {
        Food food = new Food();
        food.setName(name);
        food.setDescription(description);
        food.setPrice(price);
        food.setCategory(category);
        food.setVeg(isVeg);
        food.setRating(rating);
        food.setPrepTime(prepTime);
        food.setBestseller(bestseller);
        food.setChefSpecial(chefSpecial);
        food.setImageUrl(imageUrl);
        food.setAvailable(true);
        return food;
    }
}
