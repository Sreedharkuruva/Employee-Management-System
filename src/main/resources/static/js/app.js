const API = {
  employees: "/api/employees",
  departments: "/api/departments"
};

const state = {
  employees: [],
  allEmployees: [],
  departments: [],
  search: "",
  editingDepartmentId: null,
  toastTimer: null
};

const elements = {
  dashboardRows: document.querySelector("#dashboard-employee-rows"),
  directoryRows: document.querySelector("#directory-employee-rows"),
  dashboardSearch: document.querySelector("#dashboard-search"),
  directorySearch: document.querySelector("#directory-search"),
  dashboardTableMeta: document.querySelector("#dashboard-table-meta"),
  dashboardFooterCount: document.querySelector("#dashboard-footer-count"),
  directoryCount: document.querySelector("#directory-count"),
  employeeCount: document.querySelector("#employee-count"),
  departmentCount: document.querySelector("#department-count"),
  monthlyPayroll: document.querySelector("#monthly-payroll"),
  departmentList: document.querySelector("#department-list"),
  departmentListCount: document.querySelector("#department-list-count"),
  departmentForm: document.querySelector("#department-form"),
  departmentName: document.querySelector("#department-name"),
  departmentDescription: document.querySelector("#department-description"),
  departmentFormHeading: document.querySelector("#department-form-heading"),
  saveDepartmentButton: document.querySelector("#save-department-button"),
  cancelDepartmentEdit: document.querySelector("#cancel-department-edit"),
  employeeDialog: document.querySelector("#employee-dialog"),
  employeeForm: document.querySelector("#employee-form"),
  employeeFormTitle: document.querySelector("#employee-form-title"),
  employeeFormError: document.querySelector("#employee-form-error"),
  saveEmployeeButton: document.querySelector("#save-employee-button"),
  employeeDepartment: document.querySelector("#employee-department"),
  toast: document.querySelector("#toast"),
  breadcrumb: document.querySelector("#breadcrumb-current")
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function initials(employee) {
  return `${employee.firstName?.trim().charAt(0) ?? ""}${employee.lastName?.trim().charAt(0) ?? ""}`.toUpperCase();
}

function showToast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.classList.toggle("toast-error", isError);
  elements.toast.classList.add("visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => elements.toast.classList.remove("visible"), 3500);
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });
  const body = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const validationMessages = body?.validationErrors
      ? Object.values(body.validationErrors).join(". ")
      : "";
    throw new Error(validationMessages || body?.message || `Request failed (${response.status})`);
  }
  return body;
}

function employeeRows(employees, includeActions) {
  if (!employees.length) {
    const colspan = includeActions ? 8 : 6;
    return `<tr><td colspan="${colspan}" class="table-message"><span class="empty-title">No employees found</span>Try another search or add your first employee.</td></tr>`;
  }

  return employees.map(employee => `
    <tr>
      <td><div class="employee-cell"><span class="employee-avatar">${escapeHtml(initials(employee))}</span><span class="employee-name">${escapeHtml(employee.firstName)} ${escapeHtml(employee.lastName)}</span></div></td>
      <td><span class="department-name"><span class="department-dot"></span>${escapeHtml(employee.departmentName)}</span></td>
      <td><span class="role-pill">${escapeHtml(employee.jobRole)}</span></td>
      <td><span class="employee-email">${escapeHtml(employee.email)}</span></td>
      ${includeActions ? `<td>${escapeHtml(employee.phoneNumber)}</td><td>${escapeHtml(formatCurrency(employee.salary))}</td>` : ""}
      <td>${escapeHtml(formatDate(employee.joiningDate))}</td>
      ${includeActions ? `<td><div class="row-actions">
        <button class="icon-button" type="button" data-action="edit-employee" data-id="${employee.id}" aria-label="Edit ${escapeHtml(employee.firstName)} ${escapeHtml(employee.lastName)}">✎</button>
        <button class="icon-button danger" type="button" data-action="delete-employee" data-id="${employee.id}" aria-label="Delete ${escapeHtml(employee.firstName)} ${escapeHtml(employee.lastName)}">×</button>
      </div></td>` : ""}
    </tr>`).join("");
}

function renderEmployees() {
  const employees = state.employees;
  const allEmployees = state.allEmployees;
  const recentEmployees = employees.slice(0, 5);
  elements.dashboardRows.innerHTML = employeeRows(recentEmployees, false);
  elements.directoryRows.innerHTML = employeeRows(employees, true);
  elements.employeeCount.textContent = String(allEmployees.length);
  elements.directoryCount.textContent = String(employees.length);
  elements.dashboardTableMeta.textContent = `${employees.length} ${employees.length === 1 ? "person" : "people"}`;
  elements.dashboardFooterCount.textContent = `Showing ${recentEmployees.length} of ${employees.length} employees`;
  const totalSalary = allEmployees.reduce((total, employee) => total + Number(employee.salary || 0), 0);
  elements.monthlyPayroll.textContent = formatCurrency(totalSalary);
}

function renderDepartments() {
  elements.departmentCount.textContent = String(state.departments.length);
  elements.departmentListCount.textContent = String(state.departments.length);

  if (!state.departments.length) {
    elements.departmentList.innerHTML = `<div class="table-message"><span class="empty-title">No departments yet</span>Add a department before creating employees.</div>`;
  } else {
    elements.departmentList.innerHTML = state.departments.map(department => `
      <article class="department-row">
        <span class="department-symbol" aria-hidden="true">▦</span>
        <div class="department-info">
          <strong>${escapeHtml(department.name)}</strong>
          <span>${escapeHtml(department.description || "No description")}</span>
        </div>
        <span class="department-members">${department.employeeCount} ${department.employeeCount === 1 ? "member" : "members"}</span>
        <div class="department-actions">
          <button class="icon-button" type="button" data-action="edit-department" data-id="${department.id}" aria-label="Edit ${escapeHtml(department.name)}">✎</button>
          <button class="icon-button danger" type="button" data-action="delete-department" data-id="${department.id}" aria-label="Delete ${escapeHtml(department.name)}">×</button>
        </div>
      </article>`).join("");
  }

  const selectedDepartment = elements.employeeDepartment.value;
  elements.employeeDepartment.innerHTML = `<option value="">Select a department</option>` +
    state.departments.map(department =>
      `<option value="${department.id}">${escapeHtml(department.name)}</option>`
    ).join("");
  if (state.departments.some(department => String(department.id) === selectedDepartment)) {
    elements.employeeDepartment.value = selectedDepartment;
  }
}

async function loadDepartments() {
  state.departments = await request(API.departments);
  renderDepartments();
}

async function loadEmployees(search = "") {
  const query = search.trim();
  const path = query
    ? `${API.employees}/search?name=${encodeURIComponent(query)}`
    : API.employees;
  const [employees, allEmployees] = query
    ? await Promise.all([request(path), request(API.employees)])
    : [await request(path), null];
  state.employees = employees;
  if (allEmployees) state.allEmployees = allEmployees;
  else state.allEmployees = employees;
  renderEmployees();
}

async function refreshWorkspace(search = state.search) {
  state.search = search;
  const results = await Promise.allSettled([loadDepartments(), loadEmployees(search)]);
  const [departmentResult, employeeResult] = results;

  if (departmentResult.status === "rejected") {
    showToast(departmentResult.reason.message || "Could not load departments.", true);
    if (!state.departments.length) {
      elements.departmentList.innerHTML = `<div class="table-message">Could not load departments. Check that the application and database are running.</div>`;
    }
  }
  if (employeeResult.status === "rejected") {
    showToast(employeeResult.reason.message || "Could not load employees.", true);
    if (!state.employees.length) {
      elements.dashboardRows.innerHTML = `<tr><td colspan="6" class="table-message">Could not load employees. Check that the application and database are running.</td></tr>`;
      elements.directoryRows.innerHTML = `<tr><td colspan="8" class="table-message">Could not load employees. Check that the application and database are running.</td></tr>`;
    }
  }
}

function showView(viewName) {
  document.querySelectorAll(".view").forEach(view => {
    view.hidden = view.id !== `${viewName}-view`;
  });
  document.querySelectorAll(".nav-link").forEach(link => {
    const active = link.dataset.view === viewName;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  elements.breadcrumb.textContent = viewName.charAt(0).toUpperCase() + viewName.slice(1);
}

function openEmployeeForm(employee = null) {
  elements.employeeForm.reset();
  elements.employeeFormError.hidden = true;
  elements.employeeFormError.textContent = "";
  elements.employeeFormTitle.textContent = employee ? "Edit employee" : "Add employee";
  elements.saveEmployeeButton.textContent = employee ? "Save changes" : "Save employee";
  document.querySelector("#employee-id").value = employee?.id ?? "";
  if (employee) {
    document.querySelector("#first-name").value = employee.firstName;
    document.querySelector("#last-name").value = employee.lastName;
    document.querySelector("#employee-email").value = employee.email;
    document.querySelector("#phone-number").value = employee.phoneNumber;
    elements.employeeDepartment.value = String(employee.departmentId);
    document.querySelector("#job-role").value = employee.jobRole;
    document.querySelector("#salary").value = employee.salary;
    document.querySelector("#joining-date").value = employee.joiningDate;
  }
  elements.employeeDialog.showModal();
}

function closeEmployeeForm() {
  elements.employeeDialog.close();
}

function employeePayload(form) {
  const values = new FormData(form);
  return {
    firstName: values.get("firstName").trim(),
    lastName: values.get("lastName").trim(),
    email: values.get("email").trim(),
    phoneNumber: values.get("phoneNumber").trim(),
    departmentId: Number(values.get("departmentId")),
    jobRole: values.get("jobRole").trim(),
    salary: Number(values.get("salary")),
    joiningDate: values.get("joiningDate")
  };
}

async function saveEmployee(event) {
  event.preventDefault();
  if (!elements.employeeForm.reportValidity()) return;
  if (!state.departments.length) {
    elements.employeeFormError.textContent = "Add a department before creating an employee.";
    elements.employeeFormError.hidden = false;
    return;
  }

  const id = document.querySelector("#employee-id").value;
  const button = elements.saveEmployeeButton;
  button.disabled = true;
  button.textContent = "Saving...";
  try {
    await request(id ? `${API.employees}/${id}` : API.employees, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(employeePayload(elements.employeeForm))
    });
    closeEmployeeForm();
    showToast(id ? "Employee updated successfully." : "Employee added successfully.");
    await refreshWorkspace(state.search);
  } catch (error) {
    elements.employeeFormError.textContent = error.message;
    elements.employeeFormError.hidden = false;
  } finally {
    button.disabled = false;
    button.textContent = id ? "Save changes" : "Save employee";
  }
}

async function editEmployee(id) {
  try {
    const employee = await request(`${API.employees}/${id}`);
    openEmployeeForm(employee);
  } catch (error) {
    showToast(error.message, true);
  }
}

async function deleteEmployee(id) {
  const employee = state.employees.find(item => item.id === Number(id));
  const name = employee ? `${employee.firstName} ${employee.lastName}` : "this employee";
  if (!window.confirm(`Delete ${name}? This action cannot be undone.`)) return;
  try {
    await request(`${API.employees}/${id}`, { method: "DELETE" });
    showToast("Employee deleted successfully.");
    await refreshWorkspace(state.search);
  } catch (error) {
    showToast(error.message, true);
  }
}

function resetDepartmentForm() {
  state.editingDepartmentId = null;
  elements.departmentForm.reset();
  elements.departmentFormHeading.textContent = "Add a department";
  elements.saveDepartmentButton.textContent = "Add department";
  elements.cancelDepartmentEdit.hidden = true;
}

function editDepartment(id) {
  const department = state.departments.find(item => item.id === Number(id));
  if (!department) {
    showToast("Department was not found. Refresh and try again.", true);
    return;
  }
  state.editingDepartmentId = department.id;
  elements.departmentName.value = department.name;
  elements.departmentDescription.value = department.description || "";
  elements.departmentFormHeading.textContent = "Edit department";
  elements.saveDepartmentButton.textContent = "Save changes";
  elements.cancelDepartmentEdit.hidden = false;
  elements.departmentName.focus();
}

async function saveDepartment(event) {
  event.preventDefault();
  if (!elements.departmentForm.reportValidity()) return;
  const id = state.editingDepartmentId;
  const button = elements.saveDepartmentButton;
  button.disabled = true;
  button.textContent = "Saving...";
  try {
    const values = new FormData(elements.departmentForm);
    await request(id ? `${API.departments}/${id}` : API.departments, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify({
        name: values.get("name").trim(),
        description: values.get("description").trim() || null
      })
    });
    resetDepartmentForm();
    showToast(id ? "Department updated successfully." : "Department added successfully.");
    await refreshWorkspace(state.search);
  } catch (error) {
    showToast(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = state.editingDepartmentId ? "Save changes" : "Add department";
  }
}

async function deleteDepartment(id) {
  const department = state.departments.find(item => item.id === Number(id));
  if (!department) return;
  const question = department.employeeCount
    ? `${department.name} has ${department.employeeCount} assigned employee(s) and cannot be deleted until they are reassigned.`
    : `Delete the ${department.name} department?`;
  if (!window.confirm(question)) return;
  try {
    await request(`${API.departments}/${id}`, { method: "DELETE" });
    showToast("Department deleted successfully.");
    await refreshWorkspace(state.search);
  } catch (error) {
    showToast(error.message, true);
  }
}

function handleSearch(value) {
  state.search = value;
  if (elements.dashboardSearch.value !== value) elements.dashboardSearch.value = value;
  if (elements.directorySearch.value !== value) elements.directorySearch.value = value;
  window.clearTimeout(state.searchTimer);
  state.searchTimer = window.setTimeout(() => {
    loadEmployees(state.search).catch(error => showToast(error.message, true));
  }, 250);
}

document.addEventListener("click", event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    showView(viewButton.dataset.view);
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const { action, id } = actionButton.dataset;
  if (action === "add-employee") {
    if (!state.departments.length) {
      showView("departments");
      showToast("Create a department before adding your first employee.");
      return;
    }
    openEmployeeForm();
  } else if (action === "close-dialog") {
    closeEmployeeForm();
  } else if (action === "edit-employee") {
    editEmployee(id);
  } else if (action === "delete-employee") {
    deleteEmployee(id);
  } else if (action === "edit-department") {
    editDepartment(id);
  } else if (action === "delete-department") {
    deleteDepartment(id);
  }
});

elements.employeeForm.addEventListener("submit", saveEmployee);
elements.departmentForm.addEventListener("submit", saveDepartment);
elements.cancelDepartmentEdit.addEventListener("click", resetDepartmentForm);
elements.dashboardSearch.addEventListener("input", event => handleSearch(event.target.value));
elements.directorySearch.addEventListener("input", event => handleSearch(event.target.value));
elements.employeeDialog.addEventListener("click", event => {
  if (event.target === elements.employeeDialog) closeEmployeeForm();
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    const currentView = document.querySelector(".view:not([hidden])");
    const search = currentView?.querySelector('input[type="search"]');
    search?.focus();
  }
});

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric"
}).format(new Date()).toUpperCase();

refreshWorkspace();
