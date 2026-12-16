package com.scentstories.api.model;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * A scent family groups fragrances that smell alike, e.g. Fresh, Warm or Soft.
 * One scent family has many fragrances.
 */
@Entity
@Table(name = "scent_families")
public class ScentFamily {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is required")
    @Size(max = 40, message = "Name must be at most 40 characters")
    @Column(nullable = false, unique = true, length = 40)
    private String name;

    @Size(max = 255, message = "Description must be at most 255 characters")
    @Column(length = 255)
    private String description;

    // One to many with Fragrance (not sent in JSON, to avoid an endless loop)
    @JsonIgnore
    @OneToMany(mappedBy = "family")
    private List<Fragrance> fragrances = new ArrayList<>();

    public ScentFamily() { }

    public ScentFamily(String name, String description) {
        this.name = name;
        this.description = description;
    }

    // ---------- getters and setters ----------
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public List<Fragrance> getFragrances() { return fragrances; }
    public void setFragrances(List<Fragrance> fragrances) { this.fragrances = fragrances; }
}
