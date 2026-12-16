package com.scentstories.api;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class AuthAndCustomerApiTest extends ApiTestSupport {

    private long register(String email) throws Exception {
        String body = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("firstName", "Aline", "lastName", "Uwase",
                                "email", email, "password", "secret12"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("CUSTOMER"))
                // the password hash must never be sent back
                .andExpect(content().string(not(containsString("password"))))
                .andReturn().getResponse().getContentAsString();
        return json.readTree(body).get("id").asLong();
    }

    @Test
    void registerThenLogin() throws Exception {
        register("aline@example.com");
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("email", "ALINE@example.com", "password", "secret12"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Aline"));
    }

    @Test
    void wrongPasswordReturns401() throws Exception {
        register("aline@example.com");
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("email", "aline@example.com", "password", "wrong-one"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Email or password is incorrect"));
    }

    @Test
    void invalidRegistrationIsRejected() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("firstName", "", "lastName", "U", "email", "bad", "password", "123"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.firstName").exists())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").value("Password must be between 6 and 72 characters"));
    }

    @Test
    void duplicateEmailIsRejected() throws Exception {
        register("aline@example.com");
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("firstName", "A", "lastName", "B",
                                "email", "Aline@Example.com", "password", "secret12"))))
                .andExpect(status().isConflict());
    }

    @Test
    void updateAndDeleteCustomer() throws Exception {
        long id = register("aline@example.com");
        mvc.perform(put("/api/customers/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("firstName", "Aline", "lastName", "Mukamana",
                                "email", "aline.m@example.com"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lastName").value("Mukamana"));

        mvc.perform(delete("/api/customers/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/customers/" + id)).andExpect(status().isNotFound());
    }
}
