package com.example.employeemanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.employeemanagement.entity.Employee;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

	boolean existsByEmailIgnoreCase(String email);

	boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

	boolean existsByDepartmentId(Long departmentId);

	long countByDepartmentId(Long departmentId);

	@Query("""
			select e from Employee e
			where lower(concat(e.firstName, ' ', e.lastName)) like lower(concat('%', :name, '%'))
			   or lower(e.firstName) like lower(concat('%', :name, '%'))
			   or lower(e.lastName) like lower(concat('%', :name, '%'))
			order by e.lastName, e.firstName
			""")
	List<Employee> searchByName(@Param("name") String name);
}
