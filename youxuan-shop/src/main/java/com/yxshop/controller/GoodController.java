package com.yxshop.controller;

import com.yxshop.entity.Good;
import com.yxshop.entity.User;
import com.yxshop.service.GoodService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/good")
public class GoodController {

    @Autowired
    private GoodService goodService;

    // 显示商品 - GET /good/list
    @GetMapping("/list")
    @ResponseBody
    public Map<String, Object> list() {
        Map<String, Object> result = new HashMap<>();
        List<Good> goods = goodService.getAllGoods();
        result.put("success", true);
        result.put("data", goods);
        return result;
    }

    // 管理员：上架新商品 - POST /admin/good/add
    @PostMapping("/admin/good/add")
    @ResponseBody
    public Map<String, Object> addGood(@RequestParam String name,
                                       @RequestParam Double price,
                                       @RequestParam String pictureUrl) {
        Map<String, Object> result = new HashMap<>();

        Good good = new Good();
        good.setName(name);
        good.setPrice(new java.math.BigDecimal(price));
        good.setPictureUrl(pictureUrl);

        boolean success = goodService.addGood(good);
        if (success) {
            result.put("success", true);
            result.put("message", "商品上架成功");
        } else {
            result.put("success", false);
            result.put("message", "商品上架失败");
        }

        return result;
    }

    // 管理员：显示上架商品 - GET /admin/good/list
    @GetMapping("/admin/good/list")
    @ResponseBody
    public Map<String, Object> adminGoodList() {
        Map<String, Object> result = new HashMap<>();
        List<Good> goods = goodService.getAllGoods();
        result.put("success", true);
        result.put("data", goods);
        return result;
    }

    // 管理员：删除商品 - POST /admin/good/delete
    @PostMapping("/admin/good/delete")
    @ResponseBody
    public Map<String, Object> deleteGood(@RequestParam Integer id, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        // 检查是否是管理员
        User user = (User) session.getAttribute("user");
        if (user == null || !Boolean.TRUE.equals(user.getIsAdmin())) {
            result.put("success", false);
            result.put("message", "无权限操作");
            return result;
        }

        boolean success = goodService.deleteGood(id);
        if (success) {
            result.put("success", true);
            result.put("message", "删除成功");
        } else {
            result.put("success", false);
            result.put("message", "删除失败，商品可能不存在");
        }

        return result;
    }

    // 管理员：修改商品信息 - POST /admin/good/update
    @PostMapping("/admin/good/update")
    @ResponseBody
    public Map<String, Object> updateGood(@RequestParam Integer id,
                                          @RequestParam String name,
                                          @RequestParam Double price,
                                          @RequestParam String pictureUrl,
                                          HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        // 检查是否是管理员
        User user = (User) session.getAttribute("user");
        if (user == null || !Boolean.TRUE.equals(user.getIsAdmin())) {
            result.put("success", false);
            result.put("message", "无权限操作");
            return result;
        }

        Good good = new Good();
        good.setId(id);
        good.setName(name);
        good.setPrice(new BigDecimal(price));
        good.setPictureUrl(pictureUrl);

        boolean success = goodService.updateGood(good);
        if (success) {
            result.put("success", true);
            result.put("message", "修改成功");
        } else {
            result.put("success", false);
            result.put("message", "修改失败");
        }

        return result;
    }
}
