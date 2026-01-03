package com.yxshop.service;

import com.yxshop.entity.CartItem;
import com.yxshop.mapper.CartMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CartService {

    @Autowired
    private CartMapper cartMapper;

    @Autowired
    private GoodService goodService;

    public boolean addToCart(Integer userId, Integer goodId, Integer quantity) {
        CartItem cartItem = new CartItem();
        cartItem.setUserId(userId);
        cartItem.setGoodId(goodId);
        cartItem.setQuantity(quantity);

        return cartMapper.insertOrUpdate(cartItem) > 0;
    }

    public List<CartItem> getCartByUserId(Integer userId) {
        return cartMapper.selectByUserId(userId);
    }

    public int getCartCount(Integer userId) {
        return cartMapper.selectCountByUserId(userId);
    }

    public void clearCart(Integer userId) {
        cartMapper.deleteByUserId(userId);
    }

    public boolean removeFromCart(Integer userId, Integer goodId) {
        return cartMapper.deleteByUserIdAndGoodId(userId, goodId) > 0;
    }
}