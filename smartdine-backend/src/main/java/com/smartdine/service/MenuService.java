package com.smartdine.service;

import com.smartdine.entity.Food;
import com.smartdine.entity.Category;
import com.smartdine.repository.FoodRepository;
import com.smartdine.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class MenuService {

    @Autowired private FoodRepository foodRepository;
    @Autowired private CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findByActiveTrueOrderByDisplayOrderAsc();
    }

    public List<Food> getAllFoods(Long categoryId, String search) {
        if (search != null && !search.isEmpty()) {
            return foodRepository.searchFoods(search);
        }
        if (categoryId != null) {
            return foodRepository.findByCategoryIdAndIsAvailableTrue(categoryId);
        }
        return foodRepository.findByIsAvailableTrue();
    }

    public Food getFoodById(Long id) {
        return foodRepository.findById(id).orElseThrow(() -> new RuntimeException("Food not found"));
    }

    @Transactional
    public Food saveFood(Food food) {
        return foodRepository.save(food);
    }

    @Transactional
    public void deleteFood(Long id) {
        foodRepository.deleteById(id);
    }

    @Transactional
    public Category saveCategory(Category category) {
        return categoryRepository.save(category);
    }

    @Transactional
    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }

    public List<Category> getAllCategoriesAdmin() {
        return categoryRepository.findAll();
    }
}
