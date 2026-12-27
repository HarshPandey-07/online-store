package com.harsh.firstSpring.config;

import com.harsh.firstSpring.entity.*;
import com.harsh.firstSpring.repository.CategoryRepo;
import com.harsh.firstSpring.repository.OrderRepo;
import com.harsh.firstSpring.repository.ProductRepo;
import com.harsh.firstSpring.repository.UserRepo;
import com.harsh.firstSpring.util.OrderStatus;
import net.datafaker.Faker;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Component
@Profile("dev") // <--- Guarantees this NEVER runs in default or prod profiles
public class DevDataSeeder implements CommandLineRunner {

    private final CategoryRepo categoryRepo;
    private final ProductRepo productRepo;
    private final UserRepo userRepo;
    private final OrderRepo orderRepo;

    public DevDataSeeder(CategoryRepo categoryRepo, ProductRepo productRepo,
                         UserRepo userRepo, OrderRepo orderRepo) {
        this.categoryRepo = categoryRepo;
        this.productRepo = productRepo;
        this.userRepo = userRepo;
        this.orderRepo = orderRepo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // Guard check: Don't re-seed if database already has data
        if (productRepo.count() > 0) {
            System.out.println("Dev database already seeded. Skipping...");
            return;
        }

        System.out.println("Seeding realistic dev data...");
        Faker faker = new Faker();
        ThreadLocalRandom random = ThreadLocalRandom.current();

        // 1. Seed 15 Categories
        List<Category> categories = new ArrayList<>();
        for (int i = 0; i < 15; i++) {
            Category c = new Category();
            c.setName(faker.commerce().department() + " " + i); // unique name
            categories.add(c);
        }
        categoryRepo.saveAll(categories);

        // 2. Seed 5,000 Products
        List<Product> products = new ArrayList<>();
        for (int i = 0; i < 5000; i++) {
            Product p = new Product();
            p.setName(faker.commerce().productName());
            p.setDescription(faker.commerce().brand() + " " + faker.commerce().department() + " " + faker.commerce().price() + " " + faker.commerce().vendor());
            p.setPrice(BigDecimal.valueOf(Double.parseDouble(faker.commerce().price(100, 5000))));
            p.setStock(random.nextInt(0, 200));
            p.setCategory(categories.get(random.nextInt(categories.size())));
            products.add(p);
        }
        productRepo.saveAll(products);

        // 3. Seed 1,000 Users
        List<User> users = new ArrayList<>();
        for (int i = 0; i < 1000; i++) {
            User u = new User();
            u.setUsername(faker.name().fullName());
            u.setPassword(faker.credentials().password());
            u.setEmail("user" + i + "@example.com"); // guaranteed unique
            users.add(u);
        }
        userRepo.saveAll(users);

        // 4. Seed 20,000 Orders spread across the past 12 months (great for monthly charts!)
        OrderStatus[] statuses = {OrderStatus.DELIVERED, OrderStatus.DELIVERED, OrderStatus.DELIVERED, OrderStatus.DELIVERED, OrderStatus.PENDING, OrderStatus.CANCELED};
        List<Order> orderBatch = new ArrayList<>();

        for (int i = 0; i < 20000; i++) {
            Order order = new Order();
            order.setUser(users.get(random.nextInt(users.size())));
            order.setStatus(statuses[random.nextInt(statuses.length)]);

            // Add 1 to 4 items per order
            int itemCount = random.nextInt(1, 5);
            BigDecimal total = BigDecimal.ZERO;
            for (int j = 0; j < itemCount; j++) {
                Product randomProduct = products.get(random.nextInt(products.size()));
                int qty = random.nextInt(1, 4);

                List<OrderItem> items = new ArrayList<>();
                OrderItem oi = new OrderItem();
                oi.setOrder(order);
                oi.setProduct(randomProduct);
                oi.setQuantity(qty);
                oi.setPriceAtPurchase(randomProduct.getPrice());
                items.add(oi);
                order.setItems(items);

                total = total.add(randomProduct.getPrice().multiply(BigDecimal.valueOf(qty)));
            }
            order.setTotalPrice(total);
            orderBatch.add(order);

            // Flush in batches of 500 to keep memory usage tiny
            if (orderBatch.size() == 500) {
                orderRepo.saveAll(orderBatch);
                orderBatch.clear();
            }
        }
        if (!orderBatch.isEmpty()) {
            orderRepo.saveAll(orderBatch);
        }

        System.out.println("Seeding complete!");
    }
}
