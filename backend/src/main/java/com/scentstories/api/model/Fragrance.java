package com.scentstories.api.model;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

/**
 * A perfume sold in the shop. This is the main entity of the project.
 * Validation rules for incoming data live in dto/FragranceRequest.
 */
@Entity
@Table(name = "fragrances")
public class Fragrance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String name;

    @Column(length = 120)
    private String tagline;

    @Column(length = 500)
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false, length = 20)
    private String size;            // e.g. "50 ml"

    @Column(length = 80)
    private String mood;            // e.g. "Warm · Floral · Sunlit"

    @Column(nullable = false, length = 20)
    private String colorway;        // amber, green or rose (used for the card colours)

    @Column(nullable = false, length = 500)
    private String image;           // image URL

    @Column(length = 150)
    private String imageAlt;

    @Column(nullable = false)
    private boolean featured;

    @Column(nullable = false)
    private int stock;

    // The scent notes are stored in their own small table: fragrance_notes
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "fragrance_notes", joinColumns = @JoinColumn(name = "fragrance_id"))
    @OrderColumn(name = "position")
    @Column(name = "note", length = 40)
    private List<String> notes = new ArrayList<>();

    // Many to one with ScentFamily
    @ManyToOne(optional = false)
    @JoinColumn(name = "family_id", nullable = false)
    private ScentFamily family;

    public Fragrance() { }

    // ---------- getters and setters ----------
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }

    public String getMood() { return mood; }
    public void setMood(String mood) { this.mood = mood; }

    public String getColorway() { return colorway; }
    public void setColorway(String colorway) { this.colorway = colorway; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getImageAlt() { return imageAlt; }
    public void setImageAlt(String imageAlt) { this.imageAlt = imageAlt; }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }

    public List<String> getNotes() { return notes; }
    public void setNotes(List<String> notes) { this.notes = notes; }

    public ScentFamily getFamily() { return family; }
    public void setFamily(ScentFamily family) { this.family = family; }
}
