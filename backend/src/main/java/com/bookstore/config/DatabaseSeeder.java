package com.bookstore.config;

import com.bookstore.entity.User;
import com.bookstore.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DatabaseSeeder {

    @Bean
    public CommandLineRunner seedData(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (!userRepository.existsByUsername("admin")) {
                userRepository.save(new User(
                        "admin",
                        passwordEncoder.encode("admin123"),
                        "admin@bookstore.com",
                        User.Role.ADMIN
                ));
            }
            if (!userRepository.existsByUsername("user")) {
                userRepository.save(new User(
                        "user",
                        passwordEncoder.encode("user123"),
                        "user@bookstore.com",
                        User.Role.USER
                ));
            }
        };
    }
}
