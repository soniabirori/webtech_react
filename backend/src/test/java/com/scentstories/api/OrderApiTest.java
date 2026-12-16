package com.scentstories.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import com.scentstories.api.model.Customer;
import com.scentstories.api.model.Fragrance;
import com.scentstories.api.model.Role;
import com.scentstories.api.model.ScentFamily;
import com.scentstories.api.repository.CustomerRepository;

class OrderApiTest extends ApiTestSupport {

    @Autowired CustomerRepository customerRepo;

    Customer customer;
    Fragrance golden;
    Fragrance reverie;

    @BeforeEach
    void setUp() {
        customer = customerRepo.save(new Customer("Eric", "Mugisha", "eric@example.com", "hash", Role.CUSTOMER));
        ScentFamily warm = family("Warm");
        golden = fragrance("Golden Hour", warm, "46.00", 5);
        reverie = fragrance("Green Reverie", warm, "38.00", 1);
    }

    private String order(long fragranceId, int quantity) throws Exception {
        return toJson(Map.of("customerId", customer.getId(), "shippingAddress", "KG 11 Ave, Kigali",
                "items", List.of(Map.of("fragranceId", fragranceId, "quantity", quantity))));
    }

    private long place(long fragranceId, int quantity) throws Exception {
        String body = mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON)
                        .content(order(fragranceId, quantity)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(body).get("id").asLong();
    }

    @Test
    void placingAnOrderCalculatesTotalAndReducesStock() throws Exception {
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(order(golden.getId(), 2)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.total").value(92.00))
                .andExpect(jsonPath("$.items[0].unitPrice").value(46.00));

        assertThat(fragranceRepo.findById(golden.getId()).orElseThrow().getStock()).isEqualTo(3);
    }

    @Test
    void cannotOrderMoreThanInStock() throws Exception {
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(order(reverie.getId(), 2)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Only 1 of Green Reverie left in stock"));
    }

    @Test
    void emptyBagAndBadQuantityAreRejected() throws Exception {
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON)
                        .content(toJson(Map.of("customerId", customer.getId(), "shippingAddress", "KG 11 Ave",
                                "items", List.of()))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.items").value("Your bag is empty"));

        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(order(golden.getId(), 0)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void cancellingRestoresStockAndIsFinal() throws Exception {
        long id = place(golden.getId(), 2);

        mvc.perform(put("/api/orders/" + id + "/status").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CANCELLED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
        assertThat(fragranceRepo.findById(golden.getId()).orElseThrow().getStock()).isEqualTo(5);

        mvc.perform(put("/api/orders/" + id + "/status").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SHIPPED\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void unknownStatusIsRejected() throws Exception {
        long id = place(golden.getId(), 1);
        mvc.perform(put("/api/orders/" + id + "/status").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"FLYING\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void onlyFinishedOrdersCanBeDeleted() throws Exception {
        long id = place(golden.getId(), 1);
        mvc.perform(delete("/api/orders/" + id)).andExpect(status().isBadRequest());

        mvc.perform(put("/api/orders/" + id + "/status").contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"DELIVERED\"}")).andExpect(status().isOk());
        mvc.perform(delete("/api/orders/" + id)).andExpect(status().isNoContent());
    }

    @Test
    void orderedFragranceCannotBeDeleted() throws Exception {
        place(golden.getId(), 1);
        mvc.perform(delete("/api/fragrances/" + golden.getId())).andExpect(status().isBadRequest());
    }
}
