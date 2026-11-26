package com.example.employeemanagement.exception;

public class DepartmentInUseException extends RuntimeException {

	public DepartmentInUseException(Long id) {
		super("Department with ID " + id + " cannot be deleted while employees are assigned to it");
	}
}
