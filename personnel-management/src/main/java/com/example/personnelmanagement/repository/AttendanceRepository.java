package com.example.personnelmanagement.repository;

import com.example.personnelmanagement.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.Date;
import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Integer>, JpaSpecificationExecutor<Attendance> {

    List<Attendance> findByEmployeeId(Integer employeeId);

    List<Attendance> findByAttendanceDateBetween(Date startDate, Date endDate);

    List<Attendance> findByEmployeeIdAndAttendanceDateBetween(Integer employeeId, Date startDate, Date endDate);

    Attendance findByEmployeeIdAndAttendanceDate(Integer employeeId, Date attendanceDate);
}