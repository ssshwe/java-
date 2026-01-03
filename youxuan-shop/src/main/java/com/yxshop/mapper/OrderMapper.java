package com.yxshop.mapper;

import com.yxshop.entity.Order;
import com.yxshop.entity.OrderGood;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface OrderMapper {

    @Insert("INSERT INTO orders(user_id, total_amount, address) " +
            "VALUES(#{userId}, #{totalAmount}, #{address})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insertOrder(Order order);

    int insertOrderGoods(List<OrderGood> orderGoods);

    @Select("SELECT o.*, u.name as user_name FROM orders o " +
            "JOIN users u ON o.user_id = u.id " +
            "WHERE o.user_id = #{userId} ORDER BY o.order_time DESC")
    List<Order> selectByUserId(Integer userId);

//    @Select("SELECT o.*, u.name as user_name FROM orders o " +
//            "JOIN users u ON o.user_id = u.id " +
//            "ORDER BY o.status ASC, o.order_time DESC")

    @Select("SELECT " +
            "o.id, o.user_id, o.order_time, o.total_amount, o.status, o.address, " +
            "u.name as user_name " +
            "FROM orders o " +
            "LEFT JOIN users u ON o.user_id = u.id " +
            "ORDER BY o.order_time DESC")
    List<Order> selectAll();

//    @Select("SELECT og.*, g.name as good_name, g.price as good_price " +
//            "FROM orders_goods og JOIN goods g ON og.good_id = g.id " +
//            "WHERE og.order_id = #{orderId}")
//    List<OrderGood> selectGoodsByOrderId(Integer orderId);

    @Select("SELECT og.*, g.name as good_name, g.price as good_price, g.picture_url as good_picture_url " +
            "FROM orders_goods og LEFT JOIN goods g ON og.good_id = g.id " +
            "WHERE og.order_id = #{orderId}")
    List<OrderGood> selectGoodsByOrderId(Integer orderId);

    @Update("UPDATE orders SET status = true WHERE id = #{orderId}")
    int updateStatus(Integer orderId);
}