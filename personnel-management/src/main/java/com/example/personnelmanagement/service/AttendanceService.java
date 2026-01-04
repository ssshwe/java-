package com.example.personnelmanagement.service;

import com.example.personnelmanagement.entity.Attendance;
import com.example.personnelmanagement.entity.Employee;
import com.example.personnelmanagement.repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.Calendar;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private EmployeeService employeeService;

    // 获取所有考勤记录
    public List<Attendance> getAllAttendances() {
        return attendanceRepository.findAll();
    }

    // 根据ID获取考勤记录
    public Attendance getAttendanceById(Integer id) {
        return attendanceRepository.findById(id).orElse(null);
    }

    // 保存考勤记录
    public Attendance saveAttendance(Attendance attendance) {
        // 关联员工
        if (attendance.getEmployee() != null && attendance.getEmployee().getId() != null) {
            Employee employee = employeeService.getEmployeeById(attendance.getEmployee().getId());
            attendance.setEmployee(employee);
        }

        // 计算工作小时数
        if (attendance.getCheckInTime() != null && attendance.getCheckOutTime() != null) {
            calculateWorkHours(attendance);
        }

        // 自动设置考勤状态
        if (attendance.getStatus() == null) {
            attendance.setStatus("正常");
        }

        return attendanceRepository.save(attendance);
    }

    // 删除考勤记录
    public void deleteAttendance(Integer id) {
        attendanceRepository.deleteById(id);
    }

    // 批量删除考勤记录
    public void deleteAttendances(List<Integer> ids) {
        for (Integer id : ids) {
            attendanceRepository.deleteById(id);
        }
    }

    // 根据员工ID获取考勤记录
    public List<Attendance> getAttendancesByEmployeeId(Integer employeeId) {
        return attendanceRepository.findByEmployeeId(employeeId);
    }

    // 根据日期范围获取考勤记录
    public List<Attendance> getAttendancesByDateRange(Date startDate, Date endDate) {
        return attendanceRepository.findByAttendanceDateBetween(startDate, endDate);
    }

    // 打卡上班
    public Attendance checkIn(Integer employeeId) {
        Employee employee = employeeService.getEmployeeById(employeeId);
        if (employee == null) {
            return null;
        }

        Date today = new Date();
        Calendar cal = Calendar.getInstance();
        cal.setTime(today);
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        Date attendanceDate = cal.getTime();

        // 检查是否已有今天的考勤记录
        Attendance attendance = attendanceRepository.findByEmployeeIdAndAttendanceDate(employeeId, attendanceDate);
        if (attendance == null) {
            attendance = new Attendance();
            attendance.setEmployee(employee);
            attendance.setAttendanceDate(attendanceDate);
        }

        attendance.setCheckInTime(new Date());

        // 判断是否迟到（9:00以后算迟到）
        cal.set(Calendar.HOUR_OF_DAY, 9);
        cal.set(Calendar.MINUTE, 0);
        Date standardCheckInTime = cal.getTime();

        if (attendance.getCheckInTime().after(standardCheckInTime)) {
            attendance.setStatus("迟到");

            // 计算迟到分钟数
            long diff = attendance.getCheckInTime().getTime() - standardCheckInTime.getTime();
            long diffMinutes = diff / (60 * 1000);
            attendance.setRemarks("迟到" + diffMinutes + "分钟");
        } else {
            attendance.setStatus("正常");
        }

        return attendanceRepository.save(attendance);
    }

    // 打卡下班
    public Attendance checkOut(Integer employeeId) {
        Employee employee = employeeService.getEmployeeById(employeeId);
        if (employee == null) {
            return null;
        }

        Date today = new Date();
        Calendar cal = Calendar.getInstance();
        cal.setTime(today);
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        Date attendanceDate = cal.getTime();

        // 获取今天的考勤记录
        Attendance attendance = attendanceRepository.findByEmployeeIdAndAttendanceDate(employeeId, attendanceDate);
        if (attendance == null) {
            attendance = new Attendance();
            attendance.setEmployee(employee);
            attendance.setAttendanceDate(attendanceDate);
        }

        attendance.setCheckOutTime(new Date());

        // 如果已经设置了上班时间，计算工作小时数
        if (attendance.getCheckInTime() != null) {
            calculateWorkHours(attendance);

            // 判断是否早退（18:00以前算早退）
            cal.set(Calendar.HOUR_OF_DAY, 18);
            cal.set(Calendar.MINUTE, 0);
            Date standardCheckOutTime = cal.getTime();

            if (attendance.getCheckOutTime().before(standardCheckOutTime)) {
                if ("迟到".equals(attendance.getStatus())) {
                    attendance.setStatus("迟到早退");
                } else {
                    attendance.setStatus("早退");
                }

                // 计算早退分钟数
                long diff = standardCheckOutTime.getTime() - attendance.getCheckOutTime().getTime();
                long diffMinutes = diff / (60 * 1000);
                attendance.setRemarks(attendance.getRemarks() + "，早退" + diffMinutes + "分钟");
            }
        }

        return attendanceRepository.save(attendance);
    }

    // 计算工作小时数
    private void calculateWorkHours(Attendance attendance) {
        if (attendance.getCheckInTime() != null && attendance.getCheckOutTime() != null) {
            long diff = attendance.getCheckOutTime().getTime() - attendance.getCheckInTime().getTime();
            double hours = diff / (1000.0 * 60 * 60);
            attendance.setWorkHours(BigDecimal.valueOf(hours));
        }
    }
}