package com.scentstories.api.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.scentstories.api.dto.FamilySummary;
import com.scentstories.api.exception.ApiException;
import com.scentstories.api.model.ScentFamily;
import com.scentstories.api.repository.FragranceRepository;
import com.scentstories.api.repository.ScentFamilyRepository;

@Service
public class ScentFamilyService {

    private final ScentFamilyRepository familyRepo;
    private final FragranceRepository fragranceRepo;

    // constructor injection: Spring passes the repositories in
    public ScentFamilyService(ScentFamilyRepository familyRepo, FragranceRepository fragranceRepo) {
        this.familyRepo = familyRepo;
        this.fragranceRepo = fragranceRepo;
    }

    // READ all, with the number of fragrances in each family
    public List<FamilySummary> findAll() {
        return familyRepo.findAll().stream()
                .sorted((a, b) -> a.getId().compareTo(b.getId()))
                .map(f -> new FamilySummary(f.getId(), f.getName(), f.getDescription(),
                        fragranceRepo.countByFamilyId(f.getId())))
                .toList();
    }

    // READ one
    public ScentFamily findById(Long id) {
        return familyRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Scent family " + id + " does not exist"));
    }

    // CREATE
    @Transactional
    public ScentFamily create(ScentFamily data) {
        String name = data.getName().trim();
        // rule: names are unique (ignoring case)
        if (familyRepo.existsByNameIgnoreCase(name))
            throw ApiException.conflict("A scent family called \"" + name + "\" already exists");

        ScentFamily family = new ScentFamily(name, clean(data.getDescription()));
        return familyRepo.save(family);
    }

    // UPDATE
    @Transactional
    public ScentFamily update(Long id, ScentFamily data) {
        ScentFamily family = findById(id);
        String name = data.getName().trim();

        // rule: another family cannot already use this name
        if (!family.getName().equalsIgnoreCase(name) && familyRepo.existsByNameIgnoreCase(name))
            throw ApiException.conflict("A scent family called \"" + name + "\" already exists");

        family.setName(name);
        family.setDescription(clean(data.getDescription()));
        return familyRepo.save(family);
    }

    // DELETE
    @Transactional
    public void delete(Long id) {
        ScentFamily family = findById(id);
        // rule: a family that still has fragrances cannot be deleted
        if (fragranceRepo.existsByFamilyId(id))
            throw ApiException.badRequest("\"" + family.getName()
                    + "\" still has fragrances. Move or delete them first.");
        familyRepo.delete(family);
    }

    private String clean(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }
}
