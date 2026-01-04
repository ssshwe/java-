package com.example.personnelmanagement.repository;

import com.example.personnelmanagement.entity.SalaryDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.Date;
import java.util.List;

@Repository
public interface SalaryDetailRepository extends JpaRepository<SalaryDetail, Integer>, JpaSpecificationExecutor<SalaryDetail> {

    List<SalaryDetail> findByEmployeeId(Integer employeeId);

    List<SalaryDetail> findBySalaryMonth(Date salaryMonth);

    List<SalaryDetail> findByEmployeeIdAndSalaryMonth(Integer employeeId, Date salaryMonth);

    List<SalaryDetail> findByPaymentDateBetween(Date startDate, Date endDate);
}