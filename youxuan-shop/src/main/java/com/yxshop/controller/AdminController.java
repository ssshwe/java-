package com.yxshop.controller;

import com.yxshop.entity.User;
import com.yxshop.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private OrderService orderService;

    // 检查管理员权限
    private boolean isAdmin(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return false;
        }
        User user = (User) session.getAttribute("user");
        return user != null && Boolean.TRUE.equals(user.getIsAdmin());
    }

    // 获取所有订单（管理员）
    @GetMapping("/order/list")
    public Map<String, Object> getOrderList(HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();

        if (!isAdmin(request)) {
            result.put("success", false);
            result.put("message", "需要管理员权限");
            return result;
        }

        try {
            var orders = orderService.getAllOrders();
            result.put("success", true);
            result.put("data", orders);
            result.put("count", orders.size());
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "查询失败: " + e.getMessage());
        }

        return result;
    }

    // 获取订单详情（管理员）
    @GetMapping("/order/detail")
    public Map<String, Object> getOrderDetail(@RequestParam Integer orderId,
                                              HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();

        if (!isAdmin(request)) {
            result.put("success", false);
            result.put("message", "需要管理员权限");
            return result;
        }

        try {
            var allOrders = orderService.getAllOrders();
            var order = allOrders.stream()
                    .filter(o -> o.getId().equals(orderId))
                    .findFirst()
                    .orElse(null);

            if (order == null) {
                result.put("success", false);
                result.put("message", "订单不存在");
                return result;
            }

            var goods = orderService.getOrderGoods(orderId);

            result.put("success", true);
            result.put("order", order);
            result.put("goods", goods);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "查询失败: " + e.getMessage());
        }

        return result;
    }
}