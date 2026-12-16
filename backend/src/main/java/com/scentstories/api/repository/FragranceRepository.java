package com.scentstories.api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.scentstories.api.model.Fragrance;

@Repository
public interface FragranceRepository extends JpaRepository<Fragrance, Long> {

    // Spring writes the SQL for these from the method names

    // all fragrances, oldest first
    List<Fragrance> findAllByOrderByIdAsc();

    // fragrances of one scent family
    List<Fragrance> findByFamilyIdOrderByIdAsc(Long familyId);

    // search by part of the name
    List<Fragrance> findByNameContainingIgnoreCaseOrderByIdAsc(String text);

    // is this name already used?
    boolean existsByNameIgnoreCase(String name);

    // does this family still have fragrances?
    boolean existsByFamilyId(Long familyId);

    // how many fragrances are in this family?
    long countByFamilyId(Long familyId);
}
