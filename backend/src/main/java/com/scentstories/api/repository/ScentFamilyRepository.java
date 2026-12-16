package com.scentstories.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.scentstories.api.model.ScentFamily;

@Repository
public interface ScentFamilyRepository extends JpaRepository<ScentFamily, Long> {

    // is this family name already used? (ignoring upper/lower case)
    boolean existsByNameIgnoreCase(String name);
}
