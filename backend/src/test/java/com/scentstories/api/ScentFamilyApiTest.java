package com.scentstories.api;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import com.scentstories.api.model.ScentFamily;

class ScentFamilyApiTest extends ApiTestSupport {

    @Test
    void createReadUpdateDelete() throws Exception {
        // CREATE
        String body = mvc.perform(post("/api/families").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("name", "Woody", "description", "Cedar and smoke"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Woody"))
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(body).get("id").asLong();

        // READ
        mvc.perform(get("/api/families"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].fragranceCount").value(0));

        // UPDATE
        mvc.perform(put("/api/families/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("name", "Woods", "description", "Cedar"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Woods"));

        // DELETE
        mvc.perform(delete("/api/families/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/families/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void blankNameIsRejected() throws Exception {
        mvc.perform(post("/api/families").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("name", "  "))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").value("Name is required"));
    }

    @Test
    void duplicateNameIsRejectedIgnoringCase() throws Exception {
        family("Fresh");
        mvc.perform(post("/api/families").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("name", "FRESH"))))
                .andExpect(status().isConflict());
    }

    @Test
    void familyWithFragrancesCannotBeDeleted() throws Exception {
        ScentFamily warm = family("Warm");
        fragrance("Golden Hour", warm, "46.00", 5);
        mvc.perform(delete("/api/families/" + warm.getId()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("\"Warm\" still has fragrances. Move or delete them first."));
    }
}
