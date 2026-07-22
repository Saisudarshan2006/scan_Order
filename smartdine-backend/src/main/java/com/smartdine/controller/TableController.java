package com.smartdine.controller;

import com.smartdine.entity.RestaurantTable;
import com.smartdine.repository.TableRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tables")
public class TableController {

    @Autowired private TableRepository tableRepository;

    @GetMapping("/{tableNumber}")
    public ResponseEntity<?> getTable(@PathVariable int tableNumber) {
        return tableRepository.findByTableNumber(tableNumber)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
