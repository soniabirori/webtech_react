package com.scentstories.api.dto;

/** A scent family plus how many fragrances it has (used by the admin dashboard). */
public record FamilySummary(Long id, String name, String description, long fragranceCount) { }
