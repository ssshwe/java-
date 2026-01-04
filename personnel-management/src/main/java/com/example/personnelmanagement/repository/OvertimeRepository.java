package com.example.personnelmanagement.repository;

import com.example.personnelmanagement.entity.Overtime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.Date;
import java.util.List;

@Repository
public interface OvertimeRepository extends JpaRepository<Overtime, Integer>, JpaSpecificationExecutor<Overtime> {

    List<Overtime> findByEmployeeId(Integer employeeId);

    List<Overtime> findByOvertimeDateBetween(Date startDate, Date endDate);

    List<Overtime> findByEmployeeIdAndOvertimeDateBetween(Integer employeeId, Date startDate, Date endDate);

    List<Overtime> findByStatus(String status);
}