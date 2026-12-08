package com.foodbridge.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Automatically configures PostgreSQL DataSource properties when a cloud Postgres URL
 * (such as Neon, Prisma Postgres, Supabase, or Railway DATABASE_URL / POSTGRES_URL)
 * is present in the environment. Falls back to H2/MySQL config otherwise.
 */
public class PostgresEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String explicitJdbc = environment.getProperty("SPRING_DATASOURCE_URL");
        if (explicitJdbc != null && explicitJdbc.startsWith("jdbc:")) {
            return;
        }

        String rawUrl = firstNonBlank(
                environment.getProperty("DATABASE_URL_POOLED"),
                environment.getProperty("DATABASE_URL"),
                environment.getProperty("POSTGRES_URL")
        );

        if (rawUrl == null || !(rawUrl.startsWith("postgres://") || rawUrl.startsWith("postgresql://"))) {
            return;
        }

        try {
            String normalized = rawUrl.startsWith("postgres://")
                    ? "postgresql://" + rawUrl.substring("postgres://".length())
                    : rawUrl;

            URI uri = URI.create(normalized);
            String host = uri.getHost();
            int port = uri.getPort() > 0 ? uri.getPort() : 5432;
            String path = uri.getPath();
            String query = uri.getRawQuery();

            StringBuilder jdbcUrl = new StringBuilder("jdbc:postgresql://")
                    .append(host).append(":").append(port)
                    .append(path != null ? path : "/neondb");

            if (query != null && !query.isBlank()) {
                jdbcUrl.append("?").append(query);
            } else {
                jdbcUrl.append("?sslmode=require");
            }

            Map<String, Object> props = new HashMap<>();
            props.put("spring.datasource.url", jdbcUrl.toString());
            props.put("spring.datasource.driver-class-name", "org.postgresql.Driver");
            props.put("spring.jpa.properties.hibernate.dialect", "org.hibernate.dialect.PostgreSQLDialect");
            props.put("spring.datasource.hikari.maximum-pool-size", "5");

            String userInfo = uri.getRawUserInfo();
            if (userInfo != null && !userInfo.isBlank()) {
                String[] parts = userInfo.split(":", 2);
                props.put("spring.datasource.username", URLDecoder.decode(parts[0], StandardCharsets.UTF_8));
                if (parts.length > 1) {
                    props.put("spring.datasource.password", URLDecoder.decode(parts[1], StandardCharsets.UTF_8));
                }
            }

            environment.getPropertySources().addFirst(new MapPropertySource("cloudPostgresConfig", props));
        } catch (Exception ignored) {
            // Fall back to default datasource configuration
        }
    }

    private String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) {
                return v.trim();
            }
        }
        return null;
    }
}
