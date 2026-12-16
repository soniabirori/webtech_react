package com.scentstories.api.model;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * One line of an order: which fragrance, how many, and the price paid at that moment.
 */
@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Many to one with CustomerOrder (hidden in JSON to avoid an endless loop)
    @JsonIgnore
    @ManyToOne(optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private CustomerOrder order;

    // Many to one with Fragrance
    @ManyToOne(optional = false)
    @JoinColumn(name = "fragrance_id", nullable = false)
    private Fragrance fragrance;

    @Column(nullable = false)
    private int quantity;

    // copied from the fragrance when ordering, so later price changes don't alter old orders
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    public OrderItem() { }

    public OrderItem(Fragrance fragrance, int quantity, BigDecimal unitPrice) {
        this.fragrance = fragrance;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
    }

    // ---------- getters and setters ----------
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public CustomerOrder getOrder() { return order; }
    public void setOrder(CustomerOrder order) { this.order = order; }

    public Fragrance getFragrance() { return fragrance; }
    public void setFragrance(Fragrance fragrance) { this.fragrance = fragrance; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
}
