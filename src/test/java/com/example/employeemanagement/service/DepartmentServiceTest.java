package com.example.employeemanagement.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.employeemanagement.entity.Department;
import com.example.employeemanagement.exception.DepartmentInUseException;
import com.example.employeemanagement.repository.DepartmentRepository;
import com.example.employeemanagement.repository.EmployeeRepository;

@ExtendWith(MockitoExtension.class)
class DepartmentServiceTest {

	@Mock
	private DepartmentRepository departmentRepository;

	@Mock
	private EmployeeRepository employeeRepository;

	@Mock
	private Department department;

	private DepartmentService departmentService;

	@BeforeEach
	void setUp() {
		departmentService = new DepartmentService(departmentRepository, employeeRepository);
	}

	@Test
	void deleteRejectsDepartmentWithEmployees() {
		when(departmentRepository.findById(7L)).thenReturn(Optional.of(department));
		when(employeeRepository.existsByDepartmentId(7L)).thenReturn(true);

		assertThrows(DepartmentInUseException.class, () -> departmentService.delete(7L));

		verify(departmentRepository, never()).delete(department);
	}
}
