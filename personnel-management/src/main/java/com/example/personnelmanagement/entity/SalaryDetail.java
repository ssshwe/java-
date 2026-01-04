package com.example.personnelmanagement.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.Date;

@Entity
@Table(name = "salary_detail")
public class SalaryDetail {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @Column(name = "salary_month", nullable = false)
    @JsonFormat(pattern = "yyyy-MM")
    private Date salaryMonth;

    @Column(name = "base_salary", precision = 10, scale = 2)
    private BigDecimal baseSalary;

    @Column(name = "position_allowance", precision = 10, scale = 2)
    private BigDecimal positionAllowance;

    @Column(name = "performance_bonus", precision = 10, scale = 2)
    private BigDecimal performanceBonus;

    @Column(name = "overtime_pay", precision = 10, scale = 2)
    private BigDecimal overtimePay;

    @Column(name = "attendance_deduction", precision = 10, scale = 2)
    private BigDecimal attendanceDeduction;

    @Column(name = "other_deduction", precision = 10, scale = 2)
    private BigDecimal otherDeduction;

    @Column(name = "total_salary", precision = 10, scale = 2)
    private BigDecimal totalSalary;

    @Column(precision = 10, scale = 2)
    private BigDecimal tax;

    @Column(name = "net_salary", precision = 10, scale = 2)
    private BigDecimal netSalary;

    @Column(name = "payment_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date paymentDate;

    @Column(length = 200)
    private String remarks;

    @Column(name = "create_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date createTime;

    @Column(name = "update_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date updateTime;

    // Getter和Setter方法
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Employee getEmployee() { return employee; }
    public void setEmployee(Employee employee) { this.employee = employee; }

    public Date getSalaryMonth() { return salaryMonth; }
    public void setSalaryMonth(Date salaryMonth) { this.salaryMonth = salaryMonth; }

    public BigDecimal getBaseSalary() { return baseSalary; }
    public void setBaseSalary(BigDecimal baseSalary) { this.baseSalary = baseSalary; }

    public BigDecimal getPositionAllowance() { return positionAllowance; }
    public void setPositionAllowance(BigDecimal positionAllowance) { this.positionAllowance = positionAllowance; }

    public BigDecimal getPerformanceBonus() { return performanceBonus; }
    public void setPerformanceBonus(BigDecimal performanceBonus) { this.performanceBonus = performanceBonus; }

    public BigDecimal getOvertimePay() { return overtimePay; }
    public void setOvertimePay(BigDecimal overtimePay) { this.overtimePay = overtimePay; }

    public BigDecimal getAttendanceDeduction() { return attendanceDeduction; }
    public void setAttendanceDeduction(BigDecimal attendanceDeduction) { this.attendanceDeduction = attendanceDeduction; }

    public BigDecimal getOtherDeduction() { return otherDeduction; }
    public void setOtherDeduction(BigDecimal otherDeduction) { this.otherDeduction = otherDeduction; }

    public BigDecimal getTotalSalary() { return totalSalary; }
    public void setTotalSalary(BigDecimal totalSalary) { this.totalSalary = totalSalary; }

    public BigDecimal getTax() { return tax; }
    public void setTax(BigDecimal tax) { this.tax = tax; }

    public BigDecimal getNetSalary() { return netSalary; }
    public void setNetSalary(BigDecimal netSalary) { this.netSalary = netSalary; }

    public Date getPaymentDate() { return paymentDate; }
    public void setPaymentDate(Date paymentDate) { this.paymentDate = paymentDate; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }

    public Date getUpdateTime() { return updateTime; }
    public void setUpdateTime(Date updateTime) { this.updateTime = updateTime; }

    @PrePersist
    protected void onCreate() {
        createTime = new Date();
        updateTime = new Date();

        // 计算应发工资和实发工资
        if (totalSalary == null) {
            calculateTotalSalary();
        }
        if (netSalary == null) {
            calculateNetSalary();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updateTime = new Date();
    }

    private void calculateTotalSalary() {
        totalSalary = BigDecimal.ZERO
                .add(baseSalary != null ? baseSalary : BigDecimal.ZERO)
                .add(positionAllowance != null ? positionAllowance : BigDecimal.ZERO)
                .add(performanceBonus != null ? performanceBonus : BigDecimal.ZERO)
                .add(overtimePay != null ? overtimePay : BigDecimal.ZERO)
                .subtract(attendanceDeduction != null ? attendanceDeduction : BigDecimal.ZERO)
                .subtract(otherDeduction != null ? otherDeduction : BigDecimal.ZERO);
    }

    private void calculateNetSalary() {
        netSalary = totalSalary.subtract(tax != null ? tax : BigDecimal.ZERO);
    }
}