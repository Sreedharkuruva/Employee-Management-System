package com.example.employeemanagement.dto;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

import org.junit.jupiter.api.Test;

import jakarta.validation.Validation;
import jakarta.validation.Validator;

class EmployeeRequestValidationTest {

	private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

	@Test
	void rejectsMissingFieldsInvalidEmailAndNonPositiveSalary() {
		EmployeeRequest request = new EmployeeRequest(
				" ",
				"Sharma",
				"not-an-email",
				"123",
				null,
				"Engineer",
				BigDecimal.ZERO,
				null);

		Set<String> invalidFields = validator.validate(request).stream()
				.map(violation -> violation.getPropertyPath().toString())
				.collect(java.util.stream.Collectors.toSet());

		assertTrue(invalidFields.containsAll(Set.of("firstName", "email", "phoneNumber", "departmentId", "salary",
				"joiningDate")));
	}

	@Test
	void acceptsValidEmployeeDetails() {
		EmployeeRequest request = new EmployeeRequest(
				"Asha",
				"Sharma",
				"asha@example.com",
				"+91 98765 43210",
				1L,
				"Software Engineer",
				new BigDecimal("75000.00"),
				LocalDate.of(2025, 1, 15));

		assertTrue(validator.validate(request).isEmpty());
	}
}
