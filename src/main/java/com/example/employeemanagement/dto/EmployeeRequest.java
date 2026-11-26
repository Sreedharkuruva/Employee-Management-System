package com.example.employeemanagement.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record EmployeeRequest(
		@NotBlank @Size(max = 60) String firstName,
		@NotBlank @Size(max = 60) String lastName,
		@NotBlank @Email @Size(max = 254) String email,
		@NotBlank @Pattern(regexp = "^[+]?[0-9\\s().-]{7,25}$", message = "must be a valid phone number") String phoneNumber,
		@NotNull Long departmentId,
		@NotBlank @Size(max = 100) String jobRole,
		@NotNull @DecimalMin(value = "0.0", inclusive = false) @Digits(integer = 10, fraction = 2) BigDecimal salary,
		@NotNull LocalDate joiningDate) {
}
