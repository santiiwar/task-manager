package com.sguerra.taskmanager;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

// Necesita la base local levantada (docker compose up -d). El secret es solo para tests.
@SpringBootTest(properties = "jwt.secret=clave-solo-para-tests-con-mas-de-32-caracteres")
class TaskManagerApplicationTests {

    @Test
    void contextLoads() {
    }
}
