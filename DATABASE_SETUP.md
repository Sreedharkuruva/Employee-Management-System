# MySQL database setup

## Create the database

1. Open MySQL Workbench and connect to the running MySQL 8.4 server.
2. Open `src/main/resources/db/create_database.sql` in a query tab.
3. Execute the script. It creates the `employee_management` database if it does not already exist.
4. In the SCHEMAS panel, refresh and confirm that `employee_management` appears.

The database has a schema (a named container for related tables). Hibernate creates or updates the `employees` and `departments` tables from the Java entities when the application starts. The employee table has a unique email constraint and a foreign key to the department table.

## Connect Spring Boot without saving a password

`src/main/resources/application.properties` reads the database URL, username, and password from environment variables:

- `DB_URL` defaults to `jdbc:mysql://localhost:3306/employee_management`.
- `DB_USERNAME` defaults to `root`.
- `DB_PASSWORD` has an empty default. Set it in the terminal before starting Spring Boot; do not put the password in this project or commit it to GitHub.

For a PowerShell terminal session, enter:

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
```

Then start the application from that same terminal. The secure prompt hides the password while you type. Spring Boot needs the password as a process environment variable, so it is available to the application for that terminal session; it is not written to a project file.

## How JPA reaches MySQL

Spring Boot reads the datasource settings and uses the MySQL Connector/J driver to connect. Spring Data JPA uses Hibernate to translate Java entity operations into SQL. The current development setting `spring.jpa.hibernate.ddl-auto=update` lets Hibernate create or update tables from entities; it does not create the database itself. The SQL script creates the database, and the employee entity will be added in a later step.

`spring.jpa.show-sql=true` prints generated SQL in the application log to help with learning and debugging. This application is currently a local development project and does not include administrator login/authentication; do not expose it to an untrusted network.
