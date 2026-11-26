package com.example.employeemanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.employeemanagement.dto.EmployeeRequest;
import com.example.employeemanagement.dto.EmployeeResponse;
import com.example.employeemanagement.entity.Department;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.exception.DuplicateResourceException;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.repository.DepartmentRepository;
import com.example.employeemanagement.repository.EmployeeRepository;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

	@Mock
	private EmployeeRepository employeeRepository;

	@Mock
	private DepartmentRepository departmentRepository;

	@Mock
	private Department department;

	private EmployeeService employeeService;

	@BeforeEach
	void setUp() {
		employeeService = new EmployeeService(employeeRepository, departmentRepository);
	}

	@Test
	void createTrimsNameAndNormalizesEmail() {
		EmployeeRequest request = request("  Alice ", "  ALICE@example.com  ", 7L);
		when(department.getId()).thenReturn(7L);
		when(department.getName()).thenReturn("Engineering");
		when(employeeRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(false);
		when(departmentRepository.findById(7L)).thenReturn(Optional.of(department));
		when(employeeRepository.save(any(Employee.class))).thenAnswer(invocation -> invocation.getArgument(0));

		EmployeeResponse response = employeeService.create(request);

		assertEquals("Alice", response.firstName());
		assertEquals("alice@example.com", response.email());
		assertEquals(7L, response.departmentId());
		verify(employeeRepository).save(any(Employee.class));
	}

	@Test
	void createRejectsDuplicateEmail() {
		when(employeeRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(true);

		assertThrows(DuplicateResourceException.class,
				() -> employeeService.create(request("Alice", "ALICE@example.com", 7L)));

		verify(employeeRepository, never()).save(any(Employee.class));
	}

	@Test
	void createRejectsUnknownDepartment() {
		when(employeeRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(false);
		when(departmentRepository.findById(7L)).thenReturn(Optional.empty());

		assertThrows(ResourceNotFoundException.class,
				() -> employeeService.create(request("Alice", "alice@example.com", 7L)));

		verify(employeeRepository, never()).save(any(Employee.class));
	}

	private EmployeeRequest request(String firstName, String email, Long departmentId) {
		return new EmployeeRequest(
				firstName,
				"Smith",
				email,
				"+1 555 123 4567",
				departmentId,
				"Software Engineer",
				new BigDecimal("75000.00"),
				LocalDate.of(2024, 1, 15));
	}
}
