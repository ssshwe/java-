package com.yxshop.mapper;

import com.yxshop.entity.Good;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface GoodMapper {

    @Insert("INSERT INTO goods(name, price, picture_url) " +
            "VALUES(#{name}, #{price}, #{pictureUrl})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Good good);

    @Select("SELECT * FROM goods WHERE is_deleted = false ORDER BY release_time DESC")
    List<Good> selectAll();

    @Select("SELECT * FROM goods WHERE id = #{id}")
    Good selectById(Integer id);

    @Update("UPDATE goods SET is_deleted = true WHERE id = #{id}")
    int delete(Integer id);

    @Update("UPDATE goods SET name=#{name}, price=#{price}, picture_url=#{pictureUrl} WHERE id=#{id}")
    int update(Good good);
}