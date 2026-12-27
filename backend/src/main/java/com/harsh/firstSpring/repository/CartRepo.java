package com.harsh.firstSpring.repository;

import com.harsh.firstSpring.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CartRepo extends JpaRepository<Cart, Integer> {
    Cart findByUserId(Integer userId);
}
