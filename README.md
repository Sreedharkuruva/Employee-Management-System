# Employee Management System

A Spring Boot and MySQL employee directory with a responsive HTML, CSS, and JavaScript admin dashboard.

## Requirements

- Java 21
- MySQL 8.4
- MySQL Workbench (optional; useful for creating and inspecting the database)
- VS Code (optional)

The project includes the Maven Wrapper, so you can build it with `mvnw.cmd` without installing Maven globally.

## Database setup

1. Start the MySQL 8.4 Windows service.
2. Connect to the local server using MySQL Workbench.
3. Run [`src/main/resources/db/create_database.sql`](src/main/resources/db/create_database.sql).
4. Confirm the `employee_management` database appears in Workbench.

The database script creates the database only. Hibernate creates or updates the `employees` and `departments` tables from the Java entities when the application starts.

## Start the application (PowerShell)

Open a terminal in the project directory. Set the database password securely in that terminal:

```powershell
$env:DB_USERNAME = 'root'
$securePassword = Read-Host 'Enter your MySQL password' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
    $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
}
.\mvnw.cmd spring-boot:run
```

The terminal session needs permission to use Maven's wrapper and download Maven dependencies the first time. Open [http://localhost:8080](http://localhost:8080) to use the dashboard. The password is only passed to the application as an environment variable; do not put it in project files or GitHub.

To package the application:

```powershell
.\mvnw.cmd package
```

To run the backend unit tests:

```powershell
.\mvnw.cmd test
```

## REST API

Employee endpoints return JSON:

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/employees` | List employees |
| `GET` | `/api/employees/{id}` | Get one employee |
| `GET` | `/api/employees/search?name=Alice` | Search first and last names |
| `POST` | `/api/employees` | Create an employee (`201 Created`) |
| `PUT` | `/api/employees/{id}` | Update an employee |
| `DELETE` | `/api/employees/{id}` | Delete an employee (`204 No Content`) |

Department endpoints:

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/departments` | List departments and employee counts |
| `POST` | `/api/departments` | Create a department (`201 Created`) |
| `PUT` | `/api/departments/{id}` | Update a department |
| `DELETE` | `/api/departments/{id}` | Delete an unused department (`204 No Content`) |

Create a department before adding employees. Each employee must reference an existing department. Emails and department names must be unique. Deleting a department that still has employees returns a conflict response.

Example employee request:

```json
{
  "firstName": "Asha",
  "lastName": "Sharma",
  "email": "asha.sharma@example.com",
  "phoneNumber": "+91 98765 43210",
  "departmentId": 1,
  "jobRole": "Software Engineer",
  "salary": 75000.00,
  "joiningDate": "2025-01-15"
}
```

Invalid input, duplicate values, missing records, and database conflicts return JSON error details with the appropriate HTTP status.

## Notes

- `application.properties` reads the datasource URL and credentials from environment variables. Defaults are provided for the local URL and root username; the password has no project-file value.
- The dashboard is a local development interface and currently has no administrator login/authentication. Do not expose it to an untrusted network.
- The React frontend is intentionally not used; the dashboard uses the requested HTML, CSS, and JavaScript stack.

