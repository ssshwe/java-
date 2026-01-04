package com.example.personnelmanagement.controller;

import com.example.personnelmanagement.entity.SalaryDetail;
import com.example.personnelmanagement.service.SalaryDetailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/salary-details")
@CrossOrigin(origins = "*")
public class SalaryDetailController {

    @Autowired
    private SalaryDetailService salaryDetailService;

    // 获取所有薪酬明细
    @GetMapping
    public ResponseEntity<List<SalaryDetail>> getAllSalaryDetails() {
        return ResponseEntity.ok(salaryDetailService.getAllSalaryDetails());
    }

    // 根据ID获取薪酬明细
    @GetMapping("/{id}")
    public ResponseEntity<SalaryDetail> getSalaryDetailById(@PathVariable Integer id) {
        SalaryDetail salaryDetail = salaryDetailService.getSalaryDetailById(id);
        if (salaryDetail == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(salaryDetail);
    }

    // 创建薪酬明细
    @PostMapping
    public ResponseEntity<SalaryDetail> createSalaryDetail(@RequestBody SalaryDetail salaryDetail) {
        return ResponseEntity.ok(salaryDetailService.saveSalaryDetail(salaryDetail));
    }

    // 更新薪酬明细
    @PutMapping("/{id}")
    public ResponseEntity<SalaryDetail> updateSalaryDetail(@PathVariable Integer id,
                                                           @RequestBody SalaryDetail salaryDetail) {
        SalaryDetail existingSalaryDetail = salaryDetailService.getSalaryDetailById(id);
        if (existingSalaryDetail == null) {
            return ResponseEntity.notFound().build();
        }
        salaryDetail.setId(id);
        return ResponseEntity.ok(salaryDetailService.saveSalaryDetail(salaryDetail));
    }

    // 删除薪酬明细
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Boolean>> deleteSalaryDetail(@PathVariable Integer id) {
        SalaryDetail salaryDetail = salaryDetailService.getSalaryDetailById(id);
        if (salaryDetail == null) {
            Map<String, Boolean> response = new HashMap<>();
            response.put("deleted", false);
            return ResponseEntity.ok(response);
        }

        salaryDetailService.deleteSalaryDetail(id);
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", true);
        return ResponseEntity.ok(response);
    }

    // 批量删除薪酬明细
    @PostMapping("/batch-delete")
    public ResponseEntity<Map<String, Boolean>> batchDeleteSalaryDetails(@RequestBody List<Integer> ids) {
        salaryDetailService.deleteSalaryDetails(ids);
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", true);
        return ResponseEntity.ok(response);
    }

    // 根据员工ID获取薪酬明细
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<SalaryDetail>> getSalaryDetailsByEmployeeId(@PathVariable Integer employeeId) {
        return ResponseEntity.ok(salaryDetailService.getSalaryDetailsByEmployeeId(employeeId));
    }

    // 根据月份获取薪酬明细
    @GetMapping("/month")
    public ResponseEntity<List<SalaryDetail>> getSalaryDetailsByMonth(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM") Date month) {
        return ResponseEntity.ok(salaryDetailService.getSalaryDetailsByMonth(month));
    }

    // 自动生成薪酬明细
    @PostMapping("/generate")
    public ResponseEntity<SalaryDetail> generateSalaryDetail(
            @RequestParam Integer employeeId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM") Date salaryMonth) {
        SalaryDetail salaryDetail = salaryDetailService.generateSalaryDetail(employeeId, salaryMonth);
        if (salaryDetail == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(salaryDetail);
    }
}