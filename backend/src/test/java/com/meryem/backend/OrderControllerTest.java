package com.meryem.backend;

import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class OrderControllerTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ProductRepository products;
    private Long id;

    @BeforeEach
    void prepare() {
        id = products.save(new Product("Ecran", "Ecran 24", new BigDecimal("900.00"), 5)).getId();
    }

    private ResultActions order(int quantity) throws Exception {
        String json = """
            {"customerName":"Test","phone":"0600000000","address":"Casablanca",
             "items":[{"productId":%d,"quantity":%d}]}
            """.formatted(id, quantity);
        return mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private int stock() {
        return products.findById(id).orElseThrow().getStock();
    }

    @Test
    void uneCommandeDiminueLeStock() throws Exception {
        order(2).andExpect(status().isCreated());
        assertEquals(3, stock());
    }

    @Test
    void refuseSiStockInsuffisant() throws Exception {
        order(6).andExpect(status().isConflict());
        assertEquals(5, stock());
    }

    @Test
    void refuseUneQuantiteNulle() throws Exception {
        order(0).andExpect(status().isBadRequest());
        assertEquals(5, stock());
    }
}