package com.yxshop.controller;

import com.yxshop.entity.Order;
import com.yxshop.entity.OrderGood;
import com.yxshop.entity.User;
import com.yxshop.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/order")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // 提交订单 - POST /order/add
    @PostMapping("/add")
    @ResponseBody
    public Map<String, Object> add(HttpSession session) {
        Map<String, Object> result = new HashMap<>();
        User user = (User) session.getAttribute("user");

        if (user == null) {
            result.put("success", false);
            result.put("message", "用户未登录");
            return result;
        }

        String address = user.getAddress();
        boolean success = orderService.createOrder(user.getId(), address);
        if (success) {
            result.put("success", true);
            result.put("message", "下单成功");
        } else {
            result.put("success", false);
            result.put("message", "下单失败，购物车为空");
        }

        return result;
    }

    // 新增：获取订单详情（包含商品信息）
    @GetMapping("/detail")
    @ResponseBody
    public Map<String, Object> detail(@RequestParam Integer orderId,
                                      HttpSession session) {
        Map<String, Object> result = new HashMap<>();
        User user = (User) session.getAttribute("user");

        if (user == null) {
            result.put("success", false);
            result.put("message", "用户未登录");
            return result;
        }

        // 获取订单信息
        List<Order> orders = orderService.getOrdersByUserId(user.getId());
        Order targetOrder = orders.stream()
                .filter(order -> order.getId().equals(orderId))
                .findFirst()
                .orElse(null);

        if (targetOrder == null) {
            result.put("success", false);
            result.put("message", "订单不存在");
            return result;
        }

        // 获取订单商品信息
        List<OrderGood> orderGoods = orderService.getOrderGoods(orderId);

        result.put("success", true);
        result.put("order", targetOrder);
        result.put("goods", orderGoods);
        return result;
    }

    // 修改：显示订单列表时同时返回商品数量
    @GetMapping("/list")
    @ResponseBody
    public Map<String, Object> list(HttpSession session) {
        Map<String, Object> result = new HashMap<>();
        User user = (User) session.getAttribute("user");

        if (user == null) {
            result.put("success", false);
            result.put("message", "用户未登录");
            return result;
        }

        List<Order> orders = orderService.getOrdersByUserId(user.getId());

        // 为每个订单添加商品信息
        List<Map<String, Object>> orderList = new ArrayList<>();
        for (Order order : orders) {
            Map<String, Object> orderMap = new HashMap<>();
            orderMap.put("id", order.getId());
            orderMap.put("orderTime", order.getOrderTime());
            orderMap.put("totalAmount", order.getTotalAmount());
            orderMap.put("status", order.getStatus());
            orderMap.put("address", order.getAddress());

            // 获取订单商品
            List<OrderGood> goods = orderService.getOrderGoods(order.getId());
            orderMap.put("goods", goods);
            orderMap.put("goodsCount", goods.size());

            orderList.add(orderMap);
        }

        result.put("success", true);
        result.put("data", orderList);
        return result;
    }

@PostMapping("/admin/order/deliver")
@ResponseBody
public Map<String, Object> deliverOrder(@RequestParam Integer orderId, HttpSession session) {
    Map<String, Object> result = new HashMap<>();

    // 检查是否是管理员
    User user = (User) session.getAttribute("user");
    if (user == null || !Boolean.TRUE.equals(user.getIsAdmin())) {
        result.put("success", false);
        result.put("message", "无权限操作");
        return result;
    }

    boolean success = orderService.deliverOrder(orderId);
    if (success) {
        result.put("success", true);
        result.put("message", "发货成功");
    } else {
        result.put("success", false);
        result.put("message", "发货失败");
    }

    return result;
}
}