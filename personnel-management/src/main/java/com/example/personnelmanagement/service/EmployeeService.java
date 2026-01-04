package com.example.personnelmanagement.service;

import com.example.personnelmanagement.entity.Employee;
import com.example.personnelmanagement.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import jakarta.persistence.criteria.Predicate;  // 这里从 javax.persistence.criteria 改为 jakarta.persistence.criteria
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private DepartmentService departmentService;

    // 获取所有员工
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // 根据ID获取员工
    public Employee getEmployeeById(Integer id) {
        return employeeRepository.findById(id).orElse(null);
    }

    // 保存员工
    public Employee saveEmployee(Employee employee) {
        if (employee.getDepartment() != null && employee.getDepartment().getId() != null) {
            employee.setDepartment(departmentService.getDepartmentById(employee.getDepartment().getId()));
        }
        return employeeRepository.save(employee);
    }

    // 删除员工
    public void deleteEmployee(Integer id) {
        employeeRepository.deleteById(id);
    }

    // 批量删除员工
    public void deleteEmployees(List<Integer> ids) {
        for (Integer id : ids) {
            employeeRepository.deleteById(id);
        }
    }

    // 高级查询
    public List<Employee> searchEmployees(String name, String gender, Date hireDateStart, Date hireDateEnd) {
        return employeeRepository.findByConditions(name, gender, hireDateStart, hireDateEnd);
    }

    // 使用Specification进行动态查询
    public List<Employee> searchEmployeesDynamic(String name, String gender, Date hireDateStart, Date hireDateEnd) {
        Specification<Employee> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (name != null && !name.trim().isEmpty()) {
                predicates.add(cb.like(root.get("name"), "%" + name + "%"));
            }

            if (gender != null && !gender.trim().isEmpty()) {
                predicates.add(cb.equal(root.get("gender"), gender));
            }

            if (hireDateStart != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("hireDate"), hireDateStart));
            }

            if (hireDateEnd != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("hireDate"), hireDateEnd));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return employeeRepository.findAll(spec);
    }
}