package com.example.personnelmanagement.service;

import com.example.personnelmanagement.entity.Overtime;
import com.example.personnelmanagement.entity.Employee;
import com.example.personnelmanagement.repository.OvertimeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.Calendar;

@Service
public class OvertimeService {

    @Autowired
    private OvertimeRepository overtimeRepository;

    @Autowired
    private EmployeeService employeeService;

    // 获取所有加班记录
    public List<Overtime> getAllOvertimes() {
        return overtimeRepository.findAll();
    }

    // 根据ID获取加班记录
    public Overtime getOvertimeById(Integer id) {
        return overtimeRepository.findById(id).orElse(null);
    }

    // 保存加班记录
    public Overtime saveOvertime(Overtime overtime) {
        // 关联员工
        if (overtime.getEmployee() != null && overtime.getEmployee().getId() != null) {
            Employee employee = employeeService.getEmployeeById(overtime.getEmployee().getId());
            overtime.setEmployee(employee);
        }

        // 计算加班小时数
        if (overtime.getStartTime() != null && overtime.getEndTime() != null) {
            calculateOvertimeHours(overtime);
        }

        // 设置默认状态
        if (overtime.getStatus() == null) {
            overtime.setStatus("待审批");
        }

        return overtimeRepository.save(overtime);
    }

    // 删除加班记录
    public void deleteOvertime(Integer id) {
        overtimeRepository.deleteById(id);
    }

    // 批量删除加班记录
    public void deleteOvertimes(List<Integer> ids) {
        for (Integer id : ids) {
            overtimeRepository.deleteById(id);
        }
    }

    // 审批加班
    public Overtime approveOvertime(Integer id, String approvalRemarks, boolean approved) {
        Overtime overtime = getOvertimeById(id);
        if (overtime == null) {
            return null;
        }

        if (approved) {
            overtime.setStatus("已批准");
        } else {
            overtime.setStatus("已拒绝");
        }

        overtime.setApprovalRemarks(approvalRemarks);
        return overtimeRepository.save(overtime);
    }

    // 获取待审批的加班记录
    public List<Overtime> getPendingOvertimes() {
        return overtimeRepository.findByStatus("待审批");
    }

    // 根据员工ID获取加班记录
    public List<Overtime> getOvertimesByEmployeeId(Integer employeeId) {
        return overtimeRepository.findByEmployeeId(employeeId);
    }

    // 根据日期范围获取加班记录
    public List<Overtime> getOvertimesByDateRange(Date startDate, Date endDate) {
        return overtimeRepository.findByOvertimeDateBetween(startDate, endDate);
    }

    // 计算加班小时数
    private void calculateOvertimeHours(Overtime overtime) {
        if (overtime.getStartTime() != null && overtime.getEndTime() != null) {
            long diff = overtime.getEndTime().getTime() - overtime.getStartTime().getTime();
            double hours = diff / (1000.0 * 60 * 60);
            overtime.setOvertimeHours(BigDecimal.valueOf(hours));
        }
    }

    // 计算员工某月的加班费
    public BigDecimal calculateOvertimePay(Integer employeeId, Date month) {
        Calendar cal = Calendar.getInstance();
        cal.setTime(month);
        cal.set(Calendar.DAY_OF_MONTH, 1);
        Date startDate = cal.getTime();

        cal.add(Calendar.MONTH, 1);
        cal.add(Calendar.DAY_OF_MONTH, -1);
        Date endDate = cal.getTime();

        List<Overtime> overtimes = overtimeRepository.findByEmployeeIdAndOvertimeDateBetween(employeeId, startDate, endDate);

        BigDecimal totalOvertimeHours = BigDecimal.ZERO;
        for (Overtime overtime : overtimes) {
            if ("已批准".equals(overtime.getStatus()) && overtime.getOvertimeHours() != null) {
                totalOvertimeHours = totalOvertimeHours.add(overtime.getOvertimeHours());
            }
        }

        // 假设每小时加班费为50元
        BigDecimal hourlyRate = new BigDecimal("50");
        return totalOvertimeHours.multiply(hourlyRate);
    }
}