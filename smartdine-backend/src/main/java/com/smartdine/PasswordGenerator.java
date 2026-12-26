package com.smartdine;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        System.out.println("Admin: " + encoder.encode("admin123"));
        System.out.println("Chef: " + encoder.encode("chef123"));
        System.out.println("Waiter: " + encoder.encode("waiter123"));
    }
}