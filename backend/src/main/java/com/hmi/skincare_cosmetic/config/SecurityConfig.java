package com.hmi.skincare_cosmetic.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.hmi.skincare_cosmetic.security.JwtAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // 🔥 PUBLIC ENDPOINTS - NO AUTHENTICATION NEEDED
                .requestMatchers(
                    "/auth/**",
                    "/products/all",
                    "/products/**",
                    "/categories/all",
                    "/categories/**", 
                    "/brands/all",
                    "/brands/**",
                    "/skintype/all",
                    "/skintype/**",
                    "/reviews/public",
                    "/reviews/product/**",
                    "/uploads/**",
                    "/sse/**"                    // ✅ SSE endpoint
                ).permitAll()
                // 🔥 AUTHENTICATED ENDPOINTS
                .requestMatchers(
                    "/cart/**",
                    "/orders/**",
                    "/payments/**",
                    "/wishlist/**",
                    "/suggestions/**",
                    "/users/profile/**",
                    "/users/change-password"
                ).authenticated()
                // 🔥 ADMIN ONLY
                .requestMatchers("/admin/**").hasRole("ADMIN")
                .requestMatchers("/admin/notifications/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // 🔥 MUST use setAllowedOriginPatterns instead of setAllowedOrigins when using wildcards (*) with allowCredentials(true)
        configuration.setAllowedOriginPatterns(List.of(
            "http://localhost:5173", 
            "http://localhost:3000",
            "https://showroom-shindig-parsnip.ngrok-free.dev", // 👈 Add your exact ngrok domain
            "https://*.ngrok-free.dev",                       // 👈 Allow any subdomains on ngrok-free.dev
            "https://*.ngrok-free.app"                        // 👈 Allow fallback ngrok domain variants
        ));
        
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}