package com.meryem.backend;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private final ProductRepository products;
    private final OrderRepository orders;

    public OrderService(ProductRepository products, OrderRepository orders) {
        this.products = products;
        this.orders = orders;
    }

    @Transactional // tout réussit, ou tout est annulé
    public CustomerOrder create(OrderRequest request) {
        CustomerOrder order = new CustomerOrder(
                request.customerName(), request.phone(), request.address());

        for (OrderRequest.Item item : request.items()) {
            Product product = products.findById(item.productId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
            if (products.decreaseStock(product.getId(), item.quantity()) == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock insuffisant");
            }
            order.addItem(new OrderItem(product.getId(), item.quantity(), product.getPrice()));
        }
        return orders.save(order);
    }
}