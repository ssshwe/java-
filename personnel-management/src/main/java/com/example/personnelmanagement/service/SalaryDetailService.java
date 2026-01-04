package com.example.personnelmanagement.service;

import com.example.personnelmanagement.entity.SalaryDetail;
import com.example.personnelmanagement.entity.Employee;
import com.example.personnelmanagement.repository.SalaryDetailRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.Calendar;

@Service
public class SalaryDetailService {

    @Autowired
    private SalaryDetailRepository salaryDetailRepository;

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private OvertimeService overtimeService;

    // 获取所有薪酬明细
    public List<SalaryDetail> getAllSalaryDetails() {
        return salaryDetailRepository.findAll();
    }

    // 根据ID获取薪酬明细
    public SalaryDetail getSalaryDetailById(Integer id) {
        return salaryDetailRepository.findById(id).orElse(null);
    }

    // 保存薪酬明细
    public SalaryDetail saveSalaryDetail(SalaryDetail salaryDetail) {
        // 关联员工
        if (salaryDetail.getEmployee() != null && salaryDetail.getEmployee().getId() != null) {
            Employee employee = employeeService.getEmployeeById(salaryDetail.getEmployee().getId());
            salaryDetail.setEmployee(employee);
        }

        // 自动计算应发工资和实发工资
        calculateSalary(salaryDetail);

        return salaryDetailRepository.save(salaryDetail);
    }

    // 删除薪酬明细
    public void deleteSalaryDetail(Integer id) {
        salaryDetailRepository.deleteById(id);
    }

    // 批量删除薪酬明细
    public void deleteSalaryDetails(List<Integer> ids) {
        for (Integer id : ids) {
            salaryDetailRepository.deleteById(id);
        }
    }

    // 根据员工ID获取薪酬明细
    public List<SalaryDetail> getSalaryDetailsByEmployeeId(Integer employeeId) {
        return salaryDetailRepository.findByEmployeeId(employeeId);
    }

    // 根据月份获取薪酬明细
    public List<SalaryDetail> getSalaryDetailsByMonth(Date month) {
        return salaryDetailRepository.findBySalaryMonth(month);
    }

    // 自动生成薪酬明细
    public SalaryDetail generateSalaryDetail(Integer employeeId, Date salaryMonth) {
        Employee employee = employeeService.getEmployeeById(employeeId);
        if (employee == null) {
            return null;
        }

        // 检查是否已存在该月的薪酬记录
        List<SalaryDetail> existingRecords = salaryDetailRepository.findByEmployeeIdAndSalaryMonth(employeeId, salaryMonth);
        if (!existingRecords.isEmpty()) {
            return existingRecords.get(0); // 返回第一条记录
        }

        SalaryDetail salaryDetail = new SalaryDetail();
        salaryDetail.setEmployee(employee);
        salaryDetail.setSalaryMonth(salaryMonth);

        // 设置基本工资（从员工表获取）
        salaryDetail.setBaseSalary(employee.getSalary());

        // 计算加班费
        BigDecimal overtimePay = overtimeService.calculateOvertimePay(employeeId, salaryMonth);
        salaryDetail.setOvertimePay(overtimePay);

        // 设置其他字段（这里可以根据具体业务逻辑设置）
        salaryDetail.setPositionAllowance(new BigDecimal("500")); // 岗位津贴
        salaryDetail.setPerformanceBonus(new BigDecimal("1000")); // 绩效奖金

        // 计算考勤扣款（这里需要根据考勤记录计算）
        salaryDetail.setAttendanceDeduction(calculateAttendanceDeduction(employeeId, salaryMonth));

        // 计算个人所得税（简化的计算方式）
        salaryDetail.setTax(calculateTax(salaryDetail));

        // 保存并自动计算总工资和实发工资
        return saveSalaryDetail(salaryDetail);
    }

    // 计算考勤扣款
    private BigDecimal calculateAttendanceDeduction(Integer employeeId, Date month) {
        // 这里可以实现具体的考勤扣款逻辑
        // 例如：迟到早退扣款、缺勤扣款等
        // 暂时返回0
        return BigDecimal.ZERO;
    }

    // 计算个人所得税（简化的计算方式）
    private BigDecimal calculateTax(SalaryDetail salaryDetail) {
        // 简化的个税计算：超过5000部分按10%计算
        BigDecimal totalSalary = salaryDetail.getBaseSalary()
                .add(salaryDetail.getPositionAllowance() != null ? salaryDetail.getPositionAllowance() : BigDecimal.ZERO)
                .add(salaryDetail.getPerformanceBonus() != null ? salaryDetail.getPerformanceBonus() : BigDecimal.ZERO)
                .add(salaryDetail.getOvertimePay() != null ? salaryDetail.getOvertimePay() : BigDecimal.ZERO);

        BigDecimal threshold = new BigDecimal("5000");
        if (totalSalary.compareTo(threshold) > 0) {
            BigDecimal taxable = totalSalary.subtract(threshold);
            return taxable.multiply(new BigDecimal("0.1"));
        }

        return BigDecimal.ZERO;
    }

    // 自动计算工资
    private void calculateSalary(SalaryDetail salaryDetail) {
        // 计算应发工资
        BigDecimal totalSalary = BigDecimal.ZERO
                .add(salaryDetail.getBaseSalary() != null ? salaryDetail.getBaseSalary() : BigDecimal.ZERO)
                .add(salaryDetail.getPositionAllowance() != null ? salaryDetail.getPositionAllowance() : BigDecimal.ZERO)
                .add(salaryDetail.getPerformanceBonus() != null ? salaryDetail.getPerformanceBonus() : BigDecimal.ZERO)
                .add(salaryDetail.getOvertimePay() != null ? salaryDetail.getOvertimePay() : BigDecimal.ZERO)
                .subtract(salaryDetail.getAttendanceDeduction() != null ? salaryDetail.getAttendanceDeduction() : BigDecimal.ZERO)
                .subtract(salaryDetail.getOtherDeduction() != null ? salaryDetail.getOtherDeduction() : BigDecimal.ZERO);

        salaryDetail.setTotalSalary(totalSalary);

        // 计算实发工资
        BigDecimal netSalary = totalSalary.subtract(salaryDetail.getTax() != null ? salaryDetail.getTax() : BigDecimal.ZERO);
        salaryDetail.setNetSalary(netSalary);
    }
}