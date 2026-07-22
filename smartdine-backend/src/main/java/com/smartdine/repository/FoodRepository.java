package com.smartdine.repository;

import com.smartdine.entity.Food;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface FoodRepository extends JpaRepository<Food, Long> {
    List<Food> findByCategoryIdAndIsAvailableTrue(Long categoryId);
    List<Food> findByIsAvailableTrue();

    @Query("SELECT f FROM Food f WHERE f.isAvailable = true AND " +
           "(LOWER(f.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(f.description) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Food> searchFoods(@Param("query") String query);

    List<Food> findTop5ByIsAvailableTrueOrderByOrderCountDesc();
}
