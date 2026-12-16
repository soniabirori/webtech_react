package com.scentstories.api.dto;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * The JSON the React form sends to create or update a fragrance.
 * The family is sent as a simple familyId number.
 */
public record FragranceRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 60, message = "Name must be at most 60 characters")
        String name,

        @Size(max = 120, message = "Tagline must be at most 120 characters")
        String tagline,

        @NotBlank(message = "Description is required")
        @Size(max = 500, message = "Description must be at most 500 characters")
        String description,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "1.00", message = "Price must be at least 1.00")
        @DecimalMax(value = "10000.00", message = "Price must be at most 10000.00")
        @Digits(integer = 8, fraction = 2, message = "Price can have at most 2 decimal places")
        BigDecimal price,

        @NotBlank(message = "Size is required")
        @Pattern(regexp = "\\d{1,4} ?ml", message = "Size must look like \"50 ml\"")
        String size,

        @Size(max = 80, message = "Mood must be at most 80 characters")
        String mood,

        @NotBlank(message = "Colour is required")
        @Pattern(regexp = "amber|green|rose", message = "Colour must be amber, green or rose")
        String colorway,

        @NotBlank(message = "Image URL is required")
        @Size(max = 500, message = "Image URL must be at most 500 characters")
        @Pattern(regexp = "https?://.+", message = "Image URL must start with http:// or https://")
        String image,

        @Size(max = 150, message = "Image description must be at most 150 characters")
        String imageAlt,

        boolean featured,

        @NotNull(message = "Stock is required")
        @Min(value = 0, message = "Stock cannot be negative")
        @Max(value = 10000, message = "Stock must be at most 10000")
        Integer stock,

        @Size(max = 6, message = "Add at most 6 notes")
        List<@NotBlank(message = "Notes cannot be empty") @Size(max = 40, message = "Each note must be at most 40 characters") String> notes,

        @NotNull(message = "Scent family is required")
        Long familyId
) { }
