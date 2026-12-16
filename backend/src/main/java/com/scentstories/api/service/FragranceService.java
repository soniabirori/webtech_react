package com.scentstories.api.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.scentstories.api.dto.FragranceRequest;
import com.scentstories.api.exception.ApiException;
import com.scentstories.api.model.Fragrance;
import com.scentstories.api.model.ScentFamily;
import com.scentstories.api.repository.FragranceRepository;
import com.scentstories.api.repository.OrderItemRepository;

@Service
public class FragranceService {

    private final FragranceRepository fragranceRepo;
    private final OrderItemRepository orderItemRepo;
    private final ScentFamilyService familyService;

    public FragranceService(FragranceRepository fragranceRepo, OrderItemRepository orderItemRepo,
                            ScentFamilyService familyService) {
        this.fragranceRepo = fragranceRepo;
        this.orderItemRepo = orderItemRepo;
        this.familyService = familyService;
    }

    // READ all, optionally filtered by family or searched by name
    public List<Fragrance> findAll(Long familyId, String search) {
        if (familyId != null) {
            familyService.findById(familyId);   // 404 if the family does not exist
            return fragranceRepo.findByFamilyIdOrderByIdAsc(familyId);
        }
        if (search != null && !search.isBlank())
            return fragranceRepo.findByNameContainingIgnoreCaseOrderByIdAsc(search.trim());
        return fragranceRepo.findAllByOrderByIdAsc();
    }

    // READ one
    public Fragrance findById(Long id) {
        return fragranceRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Fragrance " + id + " does not exist"));
    }

    // CREATE
    @Transactional
    public Fragrance create(FragranceRequest request) {
        String name = request.name().trim();
        // rule: fragrance names are unique
        if (fragranceRepo.existsByNameIgnoreCase(name))
            throw ApiException.conflict("A fragrance called \"" + name + "\" already exists");

        Fragrance fragrance = new Fragrance();
        copy(request, fragrance);
        return fragranceRepo.save(fragrance);
    }

    // UPDATE
    @Transactional
    public Fragrance update(Long id, FragranceRequest request) {
        Fragrance fragrance = findById(id);
        String name = request.name().trim();

        // rule: another fragrance cannot already use this name
        if (!fragrance.getName().equalsIgnoreCase(name) && fragranceRepo.existsByNameIgnoreCase(name))
            throw ApiException.conflict("A fragrance called \"" + name + "\" already exists");

        copy(request, fragrance);
        return fragranceRepo.save(fragrance);
    }

    // DELETE
    @Transactional
    public void delete(Long id) {
        Fragrance fragrance = findById(id);
        // rule: a fragrance that appears in orders cannot be deleted (it would break order history)
        if (orderItemRepo.existsByFragranceId(id))
            throw ApiException.badRequest("\"" + fragrance.getName()
                    + "\" appears in customer orders, so it cannot be deleted. Set its stock to 0 instead.");
        fragranceRepo.delete(fragrance);
    }

    // copies the form values into the entity
    private void copy(FragranceRequest r, Fragrance f) {
        // rule: the fragrance must belong to an existing scent family
        ScentFamily family = familyService.findById(r.familyId());

        f.setName(r.name().trim());
        f.setTagline(clean(r.tagline()));
        f.setDescription(r.description().trim());
        f.setPrice(r.price());
        f.setSize(r.size().trim());
        f.setMood(clean(r.mood()));
        f.setColorway(r.colorway());
        f.setImage(r.image().trim());
        f.setImageAlt(clean(r.imageAlt()) == null ? r.name().trim() : r.imageAlt().trim());
        f.setFeatured(r.featured());
        f.setStock(r.stock());
        f.setNotes(r.notes() == null ? new java.util.ArrayList<>()
                : new java.util.ArrayList<>(r.notes().stream().map(String::trim).toList()));
        f.setFamily(family);
    }

    private String clean(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }
}
