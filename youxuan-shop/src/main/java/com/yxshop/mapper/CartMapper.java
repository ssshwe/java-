package com.yxshop.mapper;

import com.yxshop.entity.CartItem;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface CartMapper {

    int insertOrUpdate(CartItem cartItem);

    @Delete("DELETE FROM cart WHERE user_id = #{userId} AND good_id = #{goodId}")
    int deleteByUserIdAndGoodId(@Param("userId") Integer userId,
                                @Param("goodId") Integer goodId);

    @Select("SELECT c.*, g.name as good_name, g.price as good_price, g.picture_url " +
            "FROM cart c JOIN goods g ON c.good_id = g.id " +
            "WHERE c.user_id = #{userId} AND g.is_deleted = false")
    List<CartItem> selectByUserId(Integer userId);

    @Select("SELECT COUNT(*) FROM cart WHERE user_id = #{userId}")
    int selectCountByUserId(Integer userId);

    @Delete("DELETE FROM cart WHERE user_id = #{userId}")
    int deleteByUserId(Integer userId);
}