package com.yxshop.mapper;

import com.yxshop.entity.User;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface UserMapper {

    @Insert("INSERT INTO users(name, password, address, is_admin) " +
            "VALUES(#{name}, #{password}, #{address}, #{isAdmin})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(User user);

    @Select("SELECT * FROM users WHERE name = #{name}")
    User selectByName(String name);

    @Select("SELECT * FROM users WHERE id = #{id}")
    User selectById(Integer id);

    @Select("SELECT * FROM users")
    List<User> selectAll();

    @Select("SELECT address FROM users WHERE id = #{userId}")
    String selectAddressByUserId(Integer userId);
}