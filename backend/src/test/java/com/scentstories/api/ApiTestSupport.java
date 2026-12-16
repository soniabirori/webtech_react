package com.scentstories.api;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.scentstories.api.model.Fragrance;
import com.scentstories.api.model.ScentFamily;
import com.scentstories.api.repository.FragranceRepository;
import com.scentstories.api.repository.ScentFamilyRepository;

/**
 * Shared setup for the API tests. @Transactional rolls the database back after every test,
 * so each test starts with an empty database.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
abstract class ApiTestSupport {

    @Autowired protected MockMvc mvc;
    @Autowired protected ObjectMapper json;
    @Autowired protected ScentFamilyRepository familyRepo;
    @Autowired protected FragranceRepository fragranceRepo;

    protected ScentFamily family(String name) {
        return familyRepo.save(new ScentFamily(name, name + " scents"));
    }

    protected Fragrance fragrance(String name, ScentFamily family, String price, int stock) {
        Fragrance f = new Fragrance();
        f.setName(name);
        f.setDescription("A test fragrance");
        f.setPrice(new BigDecimal(price));
        f.setSize("50 ml");
        f.setColorway("amber");
        f.setImage("https://example.com/bottle.jpg");
        f.setStock(stock);
        f.setNotes(new ArrayList<>(List.of("Amber")));
        f.setFamily(family);
        return fragranceRepo.save(f);
    }

    protected String toJson(Object value) throws Exception {
        return json.writeValueAsString(value);
    }
}
