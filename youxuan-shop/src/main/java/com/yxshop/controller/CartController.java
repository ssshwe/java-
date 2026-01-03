package com.yxshop.controller;

import com.yxshop.entity.User;
import com.yxshop.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;
import java.util.HashMap;
import java.util.Map;

@Controller
@RequestMapping("/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    // 加入购物车 - POST /cart/add
    @PostMapping("/add")
    @ResponseBody//不进行视图跳转，直接进行数据响应
    public Map<String, Object> add(@RequestParam Integer goodId,
                                   @RequestParam(defaultValue = "1") Integer quantity,
                                   HttpSession session) {
        Map<String, Object> result = new HashMap<>();
        User user = (User) session.getAttribute("user");

        if (user == null) {
            result.put("success", false);
            result.put("requireLogin", true);
            result.put("message", "请先登录");
            return result;
        }

        boolean success = cartService.addToCart(user.getId(), goodId, quantity);
        if (success) {
            int count = cartService.getCartCount(user.getId());
            result.put("success", true);
            result.put("count", count);
            result.put("message", "加入购物车成功");
        } else {
            result.put("success", false);
            result.put("message", "加入购物车失败");
        }

        return result;
    }

    // 浏览购物车 - GET /cart/list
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

        result.put("success", true);
        result.put("data", cartService.getCartByUserId(user.getId()));
        return result;
    }

    // 从购物车移除商品 - POST /cart/remove
    @PostMapping("/remove")
    @ResponseBody
    public Map<String, Object> remove(@RequestParam Integer goodId,
                                      HttpSession session) {
        Map<String, Object> result = new HashMap<>();
        User user = (User) session.getAttribute("user");

        if (user == null) {
            result.put("success", false);
            result.put("requireLogin", true);
            result.put("message", "请先登录");
            return result;
        }

        boolean success = cartService.removeFromCart(user.getId(), goodId);
        if (success) {
            int count = cartService.getCartCount(user.getId());
            result.put("success", true);
            result.put("count", count);
            result.put("message", "移除成功");
        } else {
            result.put("success", false);
            result.put("message", "移除失败");
        }

        return result;
    }
}
