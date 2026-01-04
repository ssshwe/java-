package com.example.personnelmanagement.repository;

import com.example.personnelmanagement.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Date;
import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Integer>, JpaSpecificationExecutor<Employee> {

    // 根据姓名模糊查询
    List<Employee> findByNameContaining(String name);

    // 根据性别查询
    List<Employee> findByGender(String gender);

    // 根据入职时间范围查询
    @Query("SELECT e FROM Employee e WHERE e.hireDate BETWEEN :startDate AND :endDate")
    List<Employee> findByHireDateBetween(@Param("startDate") Date startDate,
                                         @Param("endDate") Date endDate);

    // 组合查询
    @Query("SELECT e FROM Employee e WHERE " +
            "(:name IS NULL OR e.name LIKE %:name%) AND " +
            "(:gender IS NULL OR e.gender = :gender) AND " +
            "(:startDate IS NULL OR e.hireDate >= :startDate) AND " +
            "(:endDate IS NULL OR e.hireDate <= :endDate)")
    List<Employee> findByConditions(@Param("name") String name,
                                    @Param("gender") String gender,
                                    @Param("startDate") Date startDate,
                                    @Param("endDate") Date endDate);
}