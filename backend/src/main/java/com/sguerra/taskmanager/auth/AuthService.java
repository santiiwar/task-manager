package com.sguerra.taskmanager.auth;

import com.sguerra.taskmanager.user.User;
import com.sguerra.taskmanager.user.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository users;
    private final BCryptPasswordEncoder encoder;
    private final JwtUtil jwt;

    public AuthService(UserRepository users, BCryptPasswordEncoder encoder, JwtUtil jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public static final int MIN_PASSWORD_LENGTH = 6;

    public String register(String username, String email, String password) {
        if (username == null || username.isBlank()) throw new IllegalArgumentException("El usuario es obligatorio");
        if (email == null || email.isBlank()) throw new IllegalArgumentException("El email es obligatorio");
        if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalArgumentException(
                    "La contraseña es muy corta: tiene que tener al menos " + MIN_PASSWORD_LENGTH + " caracteres");
        }
        username = username.trim();
        email = email.trim();

        if (users.existsByEmail(email)) throw new IllegalArgumentException("El email ya está registrado");
        if (users.existsByUsername(username)) throw new IllegalArgumentException("El usuario ya existe");

        var user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(encoder.encode(password));
        users.save(user);

        return jwt.generate(user.getId(), user.getUsername());
    }

    public String login(String email, String password) {
        if (email == null || password == null) throw new IllegalArgumentException("Email o contraseña incorrectos");

        var user = users.findByEmail(email.trim())
                .orElseThrow(() -> new IllegalArgumentException("Email o contraseña incorrectos"));

        if (!encoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Email o contraseña incorrectos");
        }

        return jwt.generate(user.getId(), user.getUsername());
    }
}
