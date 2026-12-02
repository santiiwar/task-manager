package com.sguerra.taskmanager.config;

import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

class DatabaseUrlEnvironmentPostProcessorTests {

    @Test
    void traduceConnectionStringEstiloNeon() {
        Map<String, String> props = DatabaseUrlEnvironmentPostProcessor.toDataSourceProperties(
                "postgresql://usuario:cl%40ve@ep-ejemplo-123.us-east-2.aws.neon.tech/neondb?sslmode=require");

        assertEquals("jdbc:postgresql://ep-ejemplo-123.us-east-2.aws.neon.tech/neondb?sslmode=require",
                props.get("spring.datasource.url"));
        assertEquals("usuario", props.get("spring.datasource.username"));
        assertEquals("cl@ve", props.get("spring.datasource.password"));
    }

    @Test
    void conservaPuertoYAceptaPrefijoPostgres() {
        Map<String, String> props = DatabaseUrlEnvironmentPostProcessor.toDataSourceProperties(
                "postgres://postgres:postgres@localhost:5433/taskmanager");

        assertEquals("jdbc:postgresql://localhost:5433/taskmanager", props.get("spring.datasource.url"));
    }

    @Test
    void usaUrlJdbcTalCual() {
        Map<String, String> props = DatabaseUrlEnvironmentPostProcessor.toDataSourceProperties(
                "jdbc:postgresql://localhost:5432/db?user=a&password=b");

        assertEquals("jdbc:postgresql://localhost:5432/db?user=a&password=b", props.get("spring.datasource.url"));
        assertFalse(props.containsKey("spring.datasource.username"));
    }

    @Test
    void rechazaFormatoDesconocido() {
        assertThrows(IllegalStateException.class,
                () -> DatabaseUrlEnvironmentPostProcessor.toDataSourceProperties("mysql://localhost/db"));
    }
}
