package com.meryem.backend;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "orders")
public class CustomerOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String reference = UUID.randomUUID().toString().substring(0, 8);
    private String customerName;
    private String phone;
    private String address;
    private String status = "EN_ATTENTE";
    private Instant createdAt = Instant.now();

    @OneToMany(cascade = CascadeType.ALL) // enregistre aussi les lignes
    @JoinColumn(name = "order_id")
    private List<OrderItem> items = new ArrayList<>();

    protected CustomerOrder() { }

    public CustomerOrder(String customerName, String phone, String address) {
        this.customerName = customerName;
        this.phone = phone;
        this.address = address;
    }

    public void addItem(OrderItem item) { items.add(item); }
    public String getReference() { return reference; }
    public String getStatus() { return status; }
}