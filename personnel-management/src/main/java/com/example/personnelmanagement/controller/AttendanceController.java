package com.example.personnelmanagement.controller;

import com.example.personnelmanagement.entity.Attendance;
import com.example.personnelmanagement.service.AttendanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendances")
@CrossOrigin(origins = "*")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    // 获取所有考勤记录
    @GetMapping
    public ResponseEntity<List<Attendance>> getAllAttendances() {
        return ResponseEntity.ok(attendanceService.getAllAttendances());
    }

    // 根据ID获取考勤记录
    @GetMapping("/{id}")
    public ResponseEntity<Attendance> getAttendanceById(@PathVariable Integer id) {
        Attendance attendance = attendanceService.getAttendanceById(id);
        if (attendance == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(attendance);
    }

    // 创建考勤记录
    @PostMapping
    public ResponseEntity<Attendance> createAttendance(@RequestBody Attendance attendance) {
        return ResponseEntity.ok(attendanceService.saveAttendance(attendance));
    }

    // 更新考勤记录
    @PutMapping("/{id}")
    public ResponseEntity<Attendance> updateAttendance(@PathVariable Integer id,
                                                       @RequestBody Attendance attendance) {
        Attendance existingAttendance = attendanceService.getAttendanceById(id);
        if (existingAttendance == null) {
            return ResponseEntity.notFound().build();
        }
        attendance.setId(id);
        return ResponseEntity.ok(attendanceService.saveAttendance(attendance));
    }

    // 删除考勤记录
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Boolean>> deleteAttendance(@PathVariable Integer id) {
        Attendance attendance = attendanceService.getAttendanceById(id);
        if (attendance == null) {
            Map<String, Boolean> response = new HashMap<>();
            response.put("deleted", false);
            return ResponseEntity.ok(response);
        }

        attendanceService.deleteAttendance(id);
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", true);
        return ResponseEntity.ok(response);
    }

    // 批量删除考勤记录
    @PostMapping("/batch-delete")
    public ResponseEntity<Map<String, Boolean>> batchDeleteAttendances(@RequestBody List<Integer> ids) {
        attendanceService.deleteAttendances(ids);
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", true);
        return ResponseEntity.ok(response);
    }

    // 根据员工ID获取考勤记录
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Attendance>> getAttendancesByEmployeeId(@PathVariable Integer employeeId) {
        return ResponseEntity.ok(attendanceService.getAttendancesByEmployeeId(employeeId));
    }

    // 根据日期范围获取考勤记录
    @GetMapping("/date-range")
    public ResponseEntity<List<Attendance>> getAttendancesByDateRange(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") Date startDate,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") Date endDate) {
        return ResponseEntity.ok(attendanceService.getAttendancesByDateRange(startDate, endDate));
    }

    // 打卡上班
    @PostMapping("/check-in/{employeeId}")
    public ResponseEntity<Attendance> checkIn(@PathVariable Integer employeeId) {
        Attendance attendance = attendanceService.checkIn(employeeId);
        if (attendance == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(attendance);
    }

    // 打卡下班
    @PostMapping("/check-out/{employeeId}")
    public ResponseEntity<Attendance> checkOut(@PathVariable Integer employeeId) {
        Attendance attendance = attendanceService.checkOut(employeeId);
        if (attendance == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(attendance);
    }
}