package com.autoprime.config;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final AuthFilter authFilter;

    public SecurityConfig(AuthFilter authFilter) {
        this.authFilter = authFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            @Qualifier("corsConfigurationSource") CorsConfigurationSource corsSource) throws Exception {
        http
                // Source explicite définie par WebConfig (à partir de cors.allowed-origins).
                // Le CorsFilter s'exécute avant l'AuthFilter : les 401 rédigés par le filtre
                // portent donc Access-Control-Allow-Origin et restent lisibles par le navigateur.
                .cors(cors -> cors.configurationSource(corsSource))
                // Pas de CSRF (API stateless, tokens dans l'en-tête Authorization)
                .csrf(csrf -> csrf.disable())
                // Pas de session HTTP (JWT stateless)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // Gestion des exceptions : 401 pour non authentifié, 403 pour non autorisé
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(401);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"erreur\":\"Authentification requise.\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(403);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"erreur\":\"Accès refusé.\"}");
                        })
                )
                // L'AuthFilter valide le jeton des routes /api/** ; les rôles fins
                // sont vérifiés dans les contrôleurs (AccesRole).
                // Hors API : seuls /actuator/health et la page d'erreur restent
                // publics — actuator détaillé, Swagger et le reste sont fermés.
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/**").permitAll()
                        .requestMatchers("/actuator/health", "/error").permitAll()
                        .anyRequest().denyAll()
                )
                // Ajout du filtre JWT avant le filtre standard
                .addFilterBefore(authFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}