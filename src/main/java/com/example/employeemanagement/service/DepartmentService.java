package com.example.employeemanagement.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.employeemanagement.dto.DepartmentRequest;
import com.example.employeemanagement.dto.DepartmentResponse;
import com.example.employeemanagement.entity.Department;
import com.example.employeemanagement.exception.DepartmentInUseException;
import com.example.employeemanagement.exception.DuplicateResourceException;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.repository.DepartmentRepository;
import com.example.employeemanagement.repository.EmployeeRepository;

@Service
@Transactional
public class DepartmentService {

	private final DepartmentRepository departmentRepository;
	private final EmployeeRepository employeeRepository;

	public DepartmentService(DepartmentRepository departmentRepository, EmployeeRepository employeeRepository) {
		this.departmentRepository = departmentRepository;
		this.employeeRepository = employeeRepository;
	}

	@Transactional(readOnly = true)
	public List<DepartmentResponse> findAll() {
		return departmentRepository.findAll().stream().map(this::toResponse).toList();
	}

	public DepartmentResponse create(DepartmentRequest request) {
		String name = request.name().trim();
		if (departmentRepository.existsByNameIgnoreCase(name)) {
			throw new DuplicateResourceException("A department named " + name + " already exists");
		}
		return toResponse(departmentRepository.save(new Department(name, normalizeDescription(request.description()))));
	}

	public DepartmentResponse update(Long id, DepartmentRequest request) {
		Department department = getDepartment(id);
		String name = request.name().trim();
		if (departmentRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
			throw new DuplicateResourceException("A department named " + name + " already exists");
		}
		department.setName(name);
		department.setDescription(normalizeDescription(request.description()));
		return toResponse(departmentRepository.save(department));
	}

	public void delete(Long id) {
		Department department = getDepartment(id);
		if (employeeRepository.existsByDepartmentId(id)) {
			throw new DepartmentInUseException(id);
		}
		departmentRepository.delete(department);
	}

	private Department getDepartment(Long id) {
		return departmentRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Department", id));
	}

	private DepartmentResponse toResponse(Department department) {
		return new DepartmentResponse(
				department.getId(),
				department.getName(),
				department.getDescription(),
				employeeRepository.countByDepartmentId(department.getId()));
	}

	private String normalizeDescription(String description) {
		return description == null || description.isBlank() ? null : description.trim();
	}
}
