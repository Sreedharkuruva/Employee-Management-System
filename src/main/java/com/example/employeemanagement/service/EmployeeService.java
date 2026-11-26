package com.example.employeemanagement.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.employeemanagement.dto.EmployeeRequest;
import com.example.employeemanagement.dto.EmployeeResponse;
import com.example.employeemanagement.entity.Department;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.exception.DuplicateResourceException;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.repository.DepartmentRepository;
import com.example.employeemanagement.repository.EmployeeRepository;

@Service
@Transactional
public class EmployeeService {

	private final EmployeeRepository employeeRepository;
	private final DepartmentRepository departmentRepository;

	public EmployeeService(EmployeeRepository employeeRepository, DepartmentRepository departmentRepository) {
		this.employeeRepository = employeeRepository;
		this.departmentRepository = departmentRepository;
	}

	@Transactional(readOnly = true)
	public List<EmployeeResponse> findAll() {
		return employeeRepository.findAll(Sort.by("lastName").ascending().and(Sort.by("firstName").ascending()))
				.stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public EmployeeResponse findById(Long id) {
		return toResponse(getEmployee(id));
	}

	@Transactional(readOnly = true)
	public List<EmployeeResponse> searchByName(String name) {
		return employeeRepository.searchByName(name.trim()).stream().map(this::toResponse).toList();
	}

	public EmployeeResponse create(EmployeeRequest request) {
		String email = normalizeEmail(request.email());
		if (employeeRepository.existsByEmailIgnoreCase(email)) {
			throw new DuplicateResourceException("An employee with email " + email + " already exists");
		}

		Department department = getDepartment(request.departmentId());
		Employee employee = new Employee(
				request.firstName().trim(),
				request.lastName().trim(),
				email,
				request.phoneNumber().trim(),
				department,
				request.jobRole().trim(),
				request.salary(),
				request.joiningDate());
		return toResponse(employeeRepository.save(employee));
	}

	public EmployeeResponse update(Long id, EmployeeRequest request) {
		Employee employee = getEmployee(id);
		String email = normalizeEmail(request.email());
		if (employeeRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
			throw new DuplicateResourceException("An employee with email " + email + " already exists");
		}

		employee.setFirstName(request.firstName().trim());
		employee.setLastName(request.lastName().trim());
		employee.setEmail(email);
		employee.setPhoneNumber(request.phoneNumber().trim());
		employee.setDepartment(getDepartment(request.departmentId()));
		employee.setJobRole(request.jobRole().trim());
		employee.setSalary(request.salary());
		employee.setJoiningDate(request.joiningDate());
		return toResponse(employeeRepository.save(employee));
	}

	public void delete(Long id) {
		employeeRepository.delete(getEmployee(id));
	}

	private Employee getEmployee(Long id) {
		return employeeRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Employee", id));
	}

	private Department getDepartment(Long id) {
		return departmentRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Department", id));
	}

	private EmployeeResponse toResponse(Employee employee) {
		Department department = employee.getDepartment();
		return new EmployeeResponse(
				employee.getId(),
				employee.getFirstName(),
				employee.getLastName(),
				employee.getEmail(),
				employee.getPhoneNumber(),
				department.getId(),
				department.getName(),
				employee.getJobRole(),
				employee.getSalary(),
				employee.getJoiningDate());
	}

	private String normalizeEmail(String email) {
		return email.trim().toLowerCase(java.util.Locale.ROOT);
	}
}
