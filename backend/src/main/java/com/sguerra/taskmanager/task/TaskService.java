package com.sguerra.taskmanager.task;

import com.sguerra.taskmanager.user.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository tasks;
    private final UserRepository users;

    public TaskService(TaskRepository tasks, UserRepository users) {
        this.tasks = tasks;
        this.users = users;
    }

    public List<Task> getAll(Long userId) {
        return tasks.findByUserId(userId);
    }

    public Task create(Long userId, String title, String description) {
        var user = users.findById(userId).orElseThrow();
        var task = new Task();
        task.setTitle(validTitle(title));
        task.setDescription(cleanDescription(description));
        task.setUser(user);
        return tasks.save(task);
    }

    public Task update(Long userId, Long taskId, String title, String description, TaskStatus status) {
        var task = tasks.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new TaskNotFoundException());
        if (title != null) task.setTitle(validTitle(title));
        if (description != null) task.setDescription(cleanDescription(description));
        if (status != null) task.setStatus(status);
        return tasks.save(task);
    }

    public void delete(Long userId, Long taskId) {
        var task = tasks.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new TaskNotFoundException());
        tasks.delete(task);
    }

    private static String validTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("El título es obligatorio");
        }
        if (title.trim().length() > 255) {
            throw new IllegalArgumentException("El título no puede superar los 255 caracteres");
        }
        return title.trim();
    }

    private static String cleanDescription(String description) {
        if (description == null) return null;
        String trimmed = description.trim();
        if (trimmed.length() > 255) {
            throw new IllegalArgumentException("La descripción no puede superar los 255 caracteres");
        }
        return trimmed;
    }

    public static class TaskNotFoundException extends RuntimeException {
        public TaskNotFoundException() {
            super("Tarea no encontrada");
        }
    }
}
