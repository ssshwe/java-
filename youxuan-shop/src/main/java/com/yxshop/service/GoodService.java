package com.yxshop.service;

import com.yxshop.entity.Good;
import com.yxshop.mapper.GoodMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class GoodService {

    @Autowired
    private GoodMapper goodMapper;

    public List<Good> getAllGoods() {
        return goodMapper.selectAll();
    }

    public boolean addGood(Good good) {
        good.setReleaseTime(LocalDateTime.now());
        good.setIsDeleted(false);
        return goodMapper.insert(good) > 0;
    }

    public Good getGoodById(Integer id) {
        return goodMapper.selectById(id);
    }

    public boolean deleteGood(Integer id) {
        return goodMapper.delete(id) > 0;
    }

    public boolean updateGood(Good good) {
        return goodMapper.update(good) > 0;
    }
}