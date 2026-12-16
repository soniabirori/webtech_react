package com.scentstories.api.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.scentstories.api.dto.FragranceRequest;
import com.scentstories.api.model.Fragrance;
import com.scentstories.api.service.FragranceService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/fragrances")
public class FragranceController {

    private final FragranceService fragranceService;

    public FragranceController(FragranceService fragranceService) {
        this.fragranceService = fragranceService;
    }

    // GET /api/fragrances   or   /api/fragrances?familyId=2   or   /api/fragrances?search=gold
    @GetMapping
    public List<Fragrance> getAll(@RequestParam(required = false) Long familyId,
                                  @RequestParam(required = false) String search) {
        return fragranceService.findAll(familyId, search);
    }

    // GET /api/fragrances/1
    @GetMapping("/{id}")
    public Fragrance getOne(@PathVariable Long id) {
        return fragranceService.findById(id);
    }

    // POST /api/fragrances  ->  201 Created
    @PostMapping
    public ResponseEntity<Fragrance> create(@Valid @RequestBody FragranceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fragranceService.create(request));
    }

    // PUT /api/fragrances/1
    @PutMapping("/{id}")
    public Fragrance update(@PathVariable Long id, @Valid @RequestBody FragranceRequest request) {
        return fragranceService.update(id, request);
    }

    // DELETE /api/fragrances/1  ->  204 No Content
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        fragranceService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
