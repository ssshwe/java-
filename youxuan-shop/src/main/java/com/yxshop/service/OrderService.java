package com.yxshop.service;

import com.yxshop.entity.*;
import com.yxshop.mapper.OrderMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderMapper orderMapper;

    @Autowired
    private CartService cartService;

    @Autowired
    private UserService userService;

    @Autowired
    private GoodService goodService;

    @Transactional
    public boolean createOrder(Integer userId, String address) {
        // 1. 获取购物车商品
        List<CartItem> cartItems = cartService.getCartByUserId(userId);
        if (cartItems.isEmpty()) {
            return false;
        }

        // 2. 计算总金额
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (CartItem item : cartItems) {
            totalAmount = totalAmount.add(
                    item.getGoodPrice().multiply(BigDecimal.valueOf(item.getQuantity()))
            );
        }

        // 3. 创建订单
        Order order = new Order();
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        order.setAddress(address);
        order.setStatus(false);

        int result = orderMapper.insertOrder(order);
        if (result <= 0) {
            return false;
        }

        // 4. 创建订单商品记录
        List<OrderGood> orderGoods = new ArrayList<>();
        for (CartItem item : cartItems) {
            OrderGood orderGood = new OrderGood();
            orderGood.setOrderId(order.getId());
            orderGood.setGoodId(item.getGoodId());
            orderGood.setPurchaseQuantity(item.getQuantity());
            orderGoods.add(orderGood);
        }

        result = orderMapper.insertOrderGoods(orderGoods);
        if (result <= 0) {
            throw new RuntimeException("创建订单商品失败");
        }

        // 5. 清空购物车
        cartService.clearCart(userId);

        return true;
    }

    public List<Order> getOrdersByUserId(Integer userId) {
        return orderMapper.selectByUserId(userId);
    }

    public List<Order> getAllOrders() {
        return orderMapper.selectAll();
    }

    public List<OrderGood> getOrderGoods(Integer orderId) {
        return orderMapper.selectGoodsByOrderId(orderId);
    }

    public boolean deliverOrder(Integer orderId) {
        return orderMapper.updateStatus(orderId) > 0;
    }
}
