package com.example.demo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf
                        .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                        .ignoringRequestMatchers("/login"))
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/", "/index.html", "/app.js", "/app.css", "/login", "/error").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/students/**").hasRole("FACULTY")
                        .requestMatchers(HttpMethod.PUT, "/api/students/**").hasRole("FACULTY")
                        .requestMatchers(HttpMethod.DELETE, "/api/students/**").hasRole("FACULTY")
                        .requestMatchers("/api/**").hasAnyRole("FACULTY", "STUDENT")
                        .anyRequest().authenticated())
                .formLogin(form -> form
                        .loginPage("/")
                        .loginProcessingUrl("/login")
                        .failureUrl("/?error")
                        .defaultSuccessUrl("/", true)
                        .permitAll())
                .logout(logout -> logout
                        .logoutSuccessUrl("/?logout")
                        .permitAll())
                .build();
    }

    @Bean
    UserDetailsService users(
            @Value("${app.security.faculty.username}") String facultyUsername,
            @Value("${app.security.faculty.password}") String facultyPassword,
            @Value("${app.security.student.username}") String studentUsername,
            @Value("${app.security.student.password}") String studentPassword,
            PasswordEncoder passwordEncoder) {
        return new InMemoryUserDetailsManager(
                User.withUsername(facultyUsername)
                        .password(passwordEncoder.encode(facultyPassword))
                        .roles("FACULTY")
                        .build(),
                User.withUsername(studentUsername)
                        .password(passwordEncoder.encode(studentPassword))
                        .roles("STUDENT")
                        .build());
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
