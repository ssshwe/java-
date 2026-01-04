package com.example.personnelmanagement.controller;

import com.example.personnelmanagement.entity.Overtime;
import com.example.personnelmanagement.service.OvertimeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/overtimes")
@CrossOrigin(origins = "*")
public class OvertimeController {

    @Autowired
    private OvertimeService overtimeService;

    // 获取所有加班记录
    @GetMapping
    public ResponseEntity<List<Overtime>> getAllOvertimes() {
        return ResponseEntity.ok(overtimeService.getAllOvertimes());
    }

    // 根据ID获取加班记录
    @GetMapping("/{id}")
    public ResponseEntity<Overtime> getOvertimeById(@PathVariable Integer id) {
        Overtime overtime = overtimeService.getOvertimeById(id);
        if (overtime == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(overtime);
    }

    // 创建加班记录
    @PostMapping
    public ResponseEntity<Overtime> createOvertime(@RequestBody Overtime overtime) {
        return ResponseEntity.ok(overtimeService.saveOvertime(overtime));
    }

    // 更新加班记录
    @PutMapping("/{id}")
    public ResponseEntity<Overtime> updateOvertime(@PathVariable Integer id,
                                                   @RequestBody Overtime overtime) {
        Overtime existingOvertime = overtimeService.getOvertimeById(id);
        if (existingOvertime == null) {
            return ResponseEntity.notFound().build();
        }
        overtime.setId(id);
        return ResponseEntity.ok(overtimeService.saveOvertime(overtime));
    }

    // 删除加班记录
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Boolean>> deleteOvertime(@PathVariable Integer id) {
        Overtime overtime = overtimeService.getOvertimeById(id);
        if (overtime == null) {
            Map<String, Boolean> response = new HashMap<>();
            response.put("deleted", false);
            return ResponseEntity.ok(response);
        }

        overtimeService.deleteOvertime(id);
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", true);
        return ResponseEntity.ok(response);
    }

    // 批量删除加班记录
    @PostMapping("/batch-delete")
    public ResponseEntity<Map<String, Boolean>> batchDeleteOvertimes(@RequestBody List<Integer> ids) {
        overtimeService.deleteOvertimes(ids);
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", true);
        return ResponseEntity.ok(response);
    }

    // 审批加班
    @PostMapping("/approve/{id}")
    public ResponseEntity<Overtime> approveOvertime(@PathVariable Integer id,
                                                    @RequestParam boolean approved,
                                                    @RequestParam(required = false) String remarks) {
        Overtime overtime = overtimeService.approveOvertime(id, remarks, approved);
        if (overtime == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(overtime);
    }

    // 获取待审批的加班记录
    @GetMapping("/pending")
    public ResponseEntity<List<Overtime>> getPendingOvertimes() {
        return ResponseEntity.ok(overtimeService.getPendingOvertimes());
    }

    // 根据员工ID获取加班记录
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Overtime>> getOvertimesByEmployeeId(@PathVariable Integer employeeId) {
        return ResponseEntity.ok(overtimeService.getOvertimesByEmployeeId(employeeId));
    }

    // 根据日期范围获取加班记录
    @GetMapping("/date-range")
    public ResponseEntity<List<Overtime>> getOvertimesByDateRange(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") Date startDate,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") Date endDate) {
        return ResponseEntity.ok(overtimeService.getOvertimesByDateRange(startDate, endDate));
    }
}