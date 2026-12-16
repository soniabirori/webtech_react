package com.scentstories.api;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import com.scentstories.api.model.ScentFamily;

class FragranceApiTest extends ApiTestSupport {

    private Map<String, Object> validForm(Long familyId) {
        Map<String, Object> form = new HashMap<>();
        form.put("name", "Morning Pages");
        form.put("tagline", "Neroli and white tea");
        form.put("description", "A calm citrus scent.");
        form.put("price", 36.50);
        form.put("size", "50 ml");
        form.put("mood", "Fresh · Calm");
        form.put("colorway", "green");
        form.put("image", "https://example.com/morning.jpg");
        form.put("featured", true);
        form.put("stock", 12);
        form.put("notes", List.of("Neroli", "White tea"));
        form.put("familyId", familyId);
        return form;
    }

    @Test
    void createReadUpdateDelete() throws Exception {
        ScentFamily fresh = family("Fresh");

        // CREATE
        String body = mvc.perform(post("/api/fragrances").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(validForm(fresh.getId()))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.family.name").value("Fresh"))
                .andExpect(jsonPath("$.notes", hasSize(2)))
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(body).get("id").asLong();

        // READ (all, filtered and searched)
        mvc.perform(get("/api/fragrances")).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/fragrances?familyId=" + fresh.getId())).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/fragrances?search=morning")).andExpect(jsonPath("$[0].name").value("Morning Pages"));

        // UPDATE
        Map<String, Object> changed = validForm(fresh.getId());
        changed.put("price", 40);
        changed.put("stock", 0);
        mvc.perform(put("/api/fragrances/" + id).contentType(MediaType.APPLICATION_JSON).content(toJson(changed)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(40))
                .andExpect(jsonPath("$.stock").value(0));

        // DELETE
        mvc.perform(delete("/api/fragrances/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/fragrances/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void invalidFieldsReturnOneMessagePerField() throws Exception {
        Map<String, Object> bad = validForm(1L);
        bad.put("name", "");
        bad.put("price", 0);
        bad.put("size", "big");
        bad.put("colorway", "blue");
        bad.put("stock", -3);
        bad.put("image", "not-a-url");

        mvc.perform(post("/api/fragrances").contentType(MediaType.APPLICATION_JSON).content(toJson(bad)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").value("Name is required"))
                .andExpect(jsonPath("$.errors.price").value("Price must be at least 1.00"))
                .andExpect(jsonPath("$.errors.size").exists())
                .andExpect(jsonPath("$.errors.colorway").value("Colour must be amber, green or rose"))
                .andExpect(jsonPath("$.errors.stock").value("Stock cannot be negative"))
                .andExpect(jsonPath("$.errors.image").exists());
    }

    @Test
    void unknownFamilyReturns404() throws Exception {
        mvc.perform(post("/api/fragrances").contentType(MediaType.APPLICATION_JSON).content(toJson(validForm(999L))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Scent family 999 does not exist"));
    }

    @Test
    void duplicateNameIsRejected() throws Exception {
        ScentFamily fresh = family("Fresh");
        fragrance("Morning Pages", fresh, "30.00", 3);
        mvc.perform(post("/api/fragrances").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(validForm(fresh.getId()))))
                .andExpect(status().isConflict());
    }

    @Test
    void textIdReturns400() throws Exception {
        mvc.perform(get("/api/fragrances/abc")).andExpect(status().isBadRequest());
    }
}
