package com.sguerra.taskmanager.config;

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
 * Permite configurar la base con una sola variable DATABASE_URL en el formato que dan
 * Neon, Render, Heroku, etc.: postgresql://usuario:clave@host:puerto/base?sslmode=require
 *
 * Spring/JDBC no entiende ese formato, así que acá se traduce a spring.datasource.url
 * (jdbc:postgresql://host:puerto/base?sslmode=require), username y password.
 * Si DATABASE_URL ya viene como jdbc:postgresql://..., se usa tal cual.
 * Si no está definida, quedan los valores por defecto de application.properties.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment env, SpringApplication app) {
        String databaseUrl = env.getProperty("DATABASE_URL");
        if (databaseUrl == null || databaseUrl.isBlank()) return;

        Map<String, Object> props = new HashMap<>(toDataSourceProperties(databaseUrl.trim()));
        env.getPropertySources().addFirst(new MapPropertySource("databaseUrl", props));
    }

    static Map<String, String> toDataSourceProperties(String databaseUrl) {
        if (databaseUrl.startsWith("jdbc:")) {
            return Map.of("spring.datasource.url", databaseUrl);
        }
        if (!databaseUrl.startsWith("postgres://") && !databaseUrl.startsWith("postgresql://")) {
            throw new IllegalStateException("DATABASE_URL tiene que empezar con postgresql://, postgres:// o jdbc:postgresql://");
        }

        URI uri = URI.create(databaseUrl);
        StringBuilder jdbc = new StringBuilder("jdbc:postgresql://").append(uri.getHost());
        if (uri.getPort() != -1) jdbc.append(':').append(uri.getPort());
        jdbc.append(uri.getRawPath());
        if (uri.getRawQuery() != null) jdbc.append('?').append(uri.getRawQuery());

        Map<String, String> props = new HashMap<>();
        props.put("spring.datasource.url", jdbc.toString());

        String userInfo = uri.getRawUserInfo();
        if (userInfo != null) {
            int sep = userInfo.indexOf(':');
            String user = sep >= 0 ? userInfo.substring(0, sep) : userInfo;
            props.put("spring.datasource.username", decode(user));
            if (sep >= 0) props.put("spring.datasource.password", decode(userInfo.substring(sep + 1)));
        }
        return props;
    }

    private static String decode(String value) {
        return URLDecoder.decode(value, StandardCharsets.UTF_8);
    }
}
