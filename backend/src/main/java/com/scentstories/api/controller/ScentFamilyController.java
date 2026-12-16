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
import org.springframework.web.bind.annotation.RestController;

import com.scentstories.api.dto.FamilySummary;
import com.scentstories.api.model.ScentFamily;
import com.scentstories.api.service.ScentFamilyService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/families")
public class ScentFamilyController {

    private final ScentFamilyService familyService;

    public ScentFamilyController(ScentFamilyService familyService) {
        this.familyService = familyService;
    }

    // GET /api/families
    @GetMapping
    public List<FamilySummary> getAll() {
        return familyService.findAll();
    }

    // GET /api/families/1
    @GetMapping("/{id}")
    public ScentFamily getOne(@PathVariable Long id) {
        return familyService.findById(id);
    }

    // POST /api/families   body: { "name": "Woody", "description": "..." }
    @PostMapping
    public ResponseEntity<ScentFamily> create(@Valid @RequestBody ScentFamily family) {
        return ResponseEntity.status(HttpStatus.CREATED).body(familyService.create(family));
    }

    // PUT /api/families/1
    @PutMapping("/{id}")
    public ScentFamily update(@PathVariable Long id, @Valid @RequestBody ScentFamily family) {
        return familyService.update(id, family);
    }

    // DELETE /api/families/1  ->  204 No Content
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        familyService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
