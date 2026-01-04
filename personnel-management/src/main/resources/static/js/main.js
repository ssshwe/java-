// ==================== 全局变量 ====================
let currentPage = 'employee';
let departments = [];
let employees = [];

// ==================== 页面初始化 ====================
// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    console.log('人事管理系统初始化...');

    // 初始加载数据
    loadDepartments();
    loadEmployees();
    loadAllEmployeesForSelects();

    // 默认显示员工页面
    showEmployeePage();

    // 添加页面切换调试
    document.querySelectorAll('.nav button').forEach(button => {
        button.addEventListener('click', function() {
            console.log('点击按钮:', this.textContent);
        });
    });
});

// ==================== 通用工具函数 ====================

// 格式化日期（YYYY-MM-DD）
function formatDate(dateString) {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    } catch (error) {
        return '-';
    }
}

// 格式化日期时间（YYYY-MM-DD HH:mm:ss）
function formatDateTime(dateString) {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    } catch (error) {
        return '-';
    }
}

// 格式化日期为输入框格式（YYYY-MM-DD）
function formatDateForInput(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch (error) {
        return '';
    }
}

// 格式化日期时间为输入框格式（YYYY-MM-DDTHH:mm）
function formatDateTimeForInput(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        return date.toISOString().slice(0, 16);
    } catch (error) {
        return '';
    }
}

// 格式化月份（YYYY-MM）
function formatMonth(dateString) {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    } catch (error) {
        return '-';
    }
}

// 格式化货币
function formatCurrency(amount) {
    if (!amount) return '¥0.00';
    try {
        return '¥' + parseFloat(amount).toFixed(2);
    } catch (error) {
        return '¥0.00';
    }
}

// 显示消息
function showMessage(message, type, messageDivId = 'message') {
    const messageDiv = document.getElementById(messageDivId);
    if (!messageDiv) return;

    messageDiv.innerHTML = `<div class="message ${type}">${message}</div>`;

    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 3000);
}

// ==================== 页面切换函数 ====================

// 员工管理页面
function showEmployeePage() {
    console.log('切换到员工管理页面');
    hideAllPages();
    document.getElementById('employee-page').style.display = 'block';
    currentPage = 'employee';
    loadEmployees();
}

// 部门管理页面
function showDepartmentPage() {
    console.log('切换到部门管理页面');
    hideAllPages();
    document.getElementById('department-page').style.display = 'block';
    currentPage = 'department';
    loadDepartmentsTable();
}

// 考勤管理页面
function showAttendancePage() {
    console.log('切换到考勤管理页面');
    hideAllPages();
    document.getElementById('attendance-page').style.display = 'block';
    currentPage = 'attendance';
    loadAllEmployeesForSelects();
    loadAttendances();
}

// 加班管理页面
function showOvertimePage() {
    console.log('切换到加班管理页面');
    hideAllPages();
    document.getElementById('overtime-page').style.display = 'block';
    currentPage = 'overtime';
    loadAllEmployeesForSelects();
    loadOvertimes();
}

// 薪酬管理页面
function showSalaryPage() {
    console.log('切换到薪酬管理页面');
    hideAllPages();
    document.getElementById('salary-page').style.display = 'block';
    currentPage = 'salary';
    loadAllEmployeesForSelects();
    loadSalaryDetails();
}

// 隐藏所有页面
function hideAllPages() {
    const pages = ['employee-page', 'department-page', 'attendance-page', 'overtime-page', 'salary-page'];
    pages.forEach(pageId => {
        const page = document.getElementById(pageId);
        if (page) {
            page.style.display = 'none';
        }
    });
}

// ==================== 员工管理功能 ====================

// 加载部门数据（用于员工表单）
async function loadDepartments() {
    try {
        const response = await fetch('/api/departments');
        departments = await response.json();
        populateDepartmentSelect();
    } catch (error) {
        console.error('加载部门数据失败:', error);
        showMessage('加载部门数据失败', 'error');
    }
}

// 填充部门选择框
function populateDepartmentSelect() {
    const select = document.getElementById('employee-department');
    if (!select) return;

    select.innerHTML = '<option value="">请选择部门</option>';

    departments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept.id;
        option.textContent = dept.name;
        select.appendChild(option);
    });
}

// 加载所有员工数据（用于所有页面的下拉框）
async function loadAllEmployeesForSelects() {
    try {
        const response = await fetch('/api/employees');
        employees = await response.json();
        populateAllEmployeeSelects();
    } catch (error) {
        console.error('加载员工数据失败:', error);
    }
}

// 填充所有员工选择框
function populateAllEmployeeSelects() {
    const selectIds = [
        'attendance-employee', 'attendance-employee-select',
        'check-in-employee', 'check-out-employee',
        'overtime-employee', 'overtime-employee-select',
        'salary-employee', 'salary-employee-select'
    ];

    selectIds.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            populateEmployeeSelect(select);
        }
    });
}

// 填充单个员工选择框
function populateEmployeeSelect(selectElement) {
    if (!selectElement) return;

    // 保存当前选中的值
    const currentValue = selectElement.value;

    // 清空选项（保留第一个选项）
    const firstOption = selectElement.options[0];
    selectElement.innerHTML = firstOption ? firstOption.outerHTML : '<option value="">请选择员工</option>';

    // 添加员工选项
    if (employees && employees.length > 0) {
        employees.forEach(employee => {
            const option = document.createElement('option');
            option.value = employee.id;
            option.textContent = `${employee.name} (${employee.department ? employee.department.name : '无部门'})`;
            selectElement.appendChild(option);
        });

        // 恢复选中的值
        if (currentValue) {
            selectElement.value = currentValue;
        }
    }
}

// 加载员工数据
async function loadEmployees(searchParams = {}) {
    try {
        let url = '/api/employees';

        // 如果有搜索参数，使用搜索接口
        if (Object.keys(searchParams).length > 0) {
            const params = new URLSearchParams();
            for (const key in searchParams) {
                if (searchParams[key]) {
                    params.append(key, searchParams[key]);
                }
            }
            url = `/api/employees/search?${params.toString()}`;
        }

        const response = await fetch(url);
        const employees = await response.json();
        renderEmployeeTable(employees);
    } catch (error) {
        console.error('加载员工数据失败:', error);
        showMessage('加载员工数据失败: ' + error.message, 'error');
    }
}

// 搜索员工
function searchEmployees() {
    const searchParams = {
        name: document.getElementById('search-name').value,
        gender: document.getElementById('search-gender').value,
        hireDateStart: document.getElementById('search-hireDateStart').value,
        hireDateEnd: document.getElementById('search-hireDateEnd').value
    };

    loadEmployees(searchParams);
}

// 重置搜索
function resetSearch() {
    document.getElementById('search-name').value = '';
    document.getElementById('search-gender').value = '';
    document.getElementById('search-hireDateStart').value = '';
    document.getElementById('search-hireDateEnd').value = '';
    loadEmployees();
}

// 渲染员工表格
function renderEmployeeTable(employees) {
    const tbody = document.getElementById('employee-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">暂无员工数据</td></tr>';
        return;
    }

    employees.forEach(employee => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="employee-checkbox" value="${employee.id}"></td>
            <td>${employee.id}</td>
            <td>${employee.name}</td>
            <td>${employee.gender}</td>
            <td>${employee.department ? employee.department.name : '-'}</td>
            <td>${employee.position || '-'}</td>
            <td>${formatDate(employee.hireDate)}</td>
            <td>${employee.salary ? '¥' + employee.salary : '-'}</td>
            <td>${formatDateTime(employee.updateTime)}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editEmployee(${employee.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="deleteEmployee(${employee.id})">删除</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// 显示添加员工模态框
async function showAddEmployeeModal() {
    console.log('打开新增员工模态框');

    // 重新加载部门数据
    await loadDepartments();

    document.getElementById('modal-title').textContent = '新增员工';
    document.getElementById('employee-id').value = '';
    document.getElementById('employee-name').value = '';
    document.getElementById('employee-gender').value = '';
    document.getElementById('employee-department').value = '';
    document.getElementById('employee-position').value = '';
    document.getElementById('employee-hireDate').value = '';
    document.getElementById('employee-salary').value = '';
    document.getElementById('employee-modal').style.display = 'block';
}

// 编辑员工
async function editEmployee(id) {
    try {
        // 重新加载部门数据
        await loadDepartments();

        const response = await fetch(`/api/employees/${id}`);
        const employee = await response.json();

        document.getElementById('modal-title').textContent = '编辑员工';
        document.getElementById('employee-id').value = employee.id;
        document.getElementById('employee-name').value = employee.name;
        document.getElementById('employee-gender').value = employee.gender;
        document.getElementById('employee-department').value = employee.department ? employee.department.id : '';
        document.getElementById('employee-position').value = employee.position || '';
        document.getElementById('employee-hireDate').value = formatDateForInput(employee.hireDate);
        document.getElementById('employee-salary').value = employee.salary || '';

        document.getElementById('employee-modal').style.display = 'block';
    } catch (error) {
        console.error('加载员工信息失败:', error);
        showMessage('加载员工信息失败: ' + error.message, 'error');
    }
}

// 保存员工
async function saveEmployee() {
    const employeeData = {
        id: document.getElementById('employee-id').value || null,
        name: document.getElementById('employee-name').value,
        gender: document.getElementById('employee-gender').value,
        department: { id: parseInt(document.getElementById('employee-department').value) },
        position: document.getElementById('employee-position').value,
        hireDate: document.getElementById('employee-hireDate').value,
        salary: parseFloat(document.getElementById('employee-salary').value) || null
    };

    // 验证必填字段
    if (!employeeData.name || !employeeData.gender || !employeeData.department.id) {
        showMessage('请填写必填字段', 'error');
        return;
    }

    try {
        const url = employeeData.id ? `/api/employees/${employeeData.id}` : '/api/employees';
        const method = employeeData.id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(employeeData)
        });

        if (response.ok) {
            closeEmployeeModal();
            loadEmployees();
            showMessage('保存成功', 'success');
        } else {
            const error = await response.text();
            showMessage('保存失败: ' + error, 'error');
        }
    } catch (error) {
        console.error('保存员工失败:', error);
        showMessage('保存失败: ' + error.message, 'error');
    }
}

// 删除员工
async function deleteEmployee(id) {
    if (!confirm('确定要删除该员工吗？')) {
        return;
    }

    try {
        const response = await fetch(`/api/employees/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadEmployees();
            showMessage('删除成功', 'success');
        }
    } catch (error) {
        console.error('删除员工失败:', error);
        showMessage('删除失败: ' + error.message, 'error');
    }
}

// 批量删除员工
async function batchDelete() {
    const checkboxes = document.querySelectorAll('.employee-checkbox:checked');
    if (checkboxes.length === 0) {
        showMessage('请选择要删除的员工', 'error');
        return;
    }

    if (!confirm(`确定要删除选中的 ${checkboxes.length} 个员工吗？`)) {
        return;
    }

    const ids = Array.from(checkboxes).map(cb => parseInt(cb.value));

    try {
        const response = await fetch('/api/employees/batch-delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(ids)
        });

        if (response.ok) {
            loadEmployees();
            showMessage('批量删除成功', 'success');
        }
    } catch (error) {
        console.error('批量删除失败:', error);
        showMessage('批量删除失败: ' + error.message, 'error');
    }
}

// 员工全选
function selectAll() {
    const selectAll = document.getElementById('select-all');
    const checkboxes = document.querySelectorAll('.employee-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 关闭员工模态框
function closeEmployeeModal() {
    document.getElementById('employee-modal').style.display = 'none';
}

// ==================== 部门管理功能 ====================

// 加载部门表格数据
async function loadDepartmentsTable() {
    try {
        const response = await fetch('/api/departments');
        const departments = await response.json();
        renderDepartmentTable(departments);
    } catch (error) {
        console.error('加载部门数据失败:', error);
        showMessage('加载部门数据失败: ' + error.message, 'error', 'department-message');
    }
}

// 渲染部门表格
function renderDepartmentTable(departments) {
    const tbody = document.getElementById('department-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (departments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">暂无部门数据</td></tr>';
        return;
    }

    departments.forEach(dept => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${dept.id}</td>
            <td>${dept.name}</td>
            <td>${dept.description || '-'}</td>
            <td>${formatDateTime(dept.createTime)}</td>
            <td>${formatDateTime(dept.updateTime)}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editDepartment(${dept.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="deleteDepartment(${dept.id})">删除</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// 显示添加部门模态框
function showAddDepartmentModal() {
    document.getElementById('department-modal-title').textContent = '新增部门';
    document.getElementById('department-id').value = '';
    document.getElementById('department-name').value = '';
    document.getElementById('department-description').value = '';
    document.getElementById('department-modal').style.display = 'block';
}

// 编辑部门
async function editDepartment(id) {
    try {
        const response = await fetch(`/api/departments/${id}`);
        const department = await response.json();

        document.getElementById('department-modal-title').textContent = '编辑部门';
        document.getElementById('department-id').value = department.id;
        document.getElementById('department-name').value = department.name;
        document.getElementById('department-description').value = department.description || '';

        document.getElementById('department-modal').style.display = 'block';
    } catch (error) {
        console.error('加载部门信息失败:', error);
        showMessage('加载部门信息失败: ' + error.message, 'error', 'department-message');
    }
}

// 保存部门
async function saveDepartment() {
    const departmentData = {
        id: document.getElementById('department-id').value || null,
        name: document.getElementById('department-name').value,
        description: document.getElementById('department-description').value
    };

    if (!departmentData.name) {
        showMessage('部门名称不能为空', 'error', 'department-message');
        return;
    }

    try {
        const url = departmentData.id ? `/api/departments/${departmentData.id}` : '/api/departments';
        const method = departmentData.id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(departmentData)
        });

        if (response.ok) {
            closeDepartmentModal();
            loadDepartmentsTable();
            // 重新加载部门选择框
            loadDepartments();
            showMessage('保存成功', 'success', 'department-message');
        } else {
            const error = await response.text();
            showMessage('保存失败: ' + error, 'error', 'department-message');
        }
    } catch (error) {
        console.error('保存部门失败:', error);
        showMessage('保存失败: ' + error.message, 'error', 'department-message');
    }
}

// 删除部门
async function deleteDepartment(id) {
    if (!confirm('确定要删除该部门吗？删除后该部门下的员工将没有部门信息。')) {
        return;
    }

    try {
        const response = await fetch(`/api/departments/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadDepartmentsTable();
            // 重新加载部门选择框
            loadDepartments();
            showMessage('删除成功', 'success', 'department-message');
        } else {
            const error = await response.text();
            showMessage('删除失败: ' + error, 'error', 'department-message');
        }
    } catch (error) {
        console.error('删除部门失败:', error);
        showMessage('删除失败: ' + error.message, 'error', 'department-message');
    }
}

// 关闭部门模态框
function closeDepartmentModal() {
    document.getElementById('department-modal').style.display = 'none';
}

// ==================== 考勤管理功能 ====================

// 加载考勤记录
async function loadAttendances(searchParams = {}) {
    try {
        let url = '/api/attendances';

        // 构建查询参数
        const params = new URLSearchParams();
        if (searchParams.employeeId) params.append('employeeId', searchParams.employeeId);
        if (searchParams.startDate) params.append('startDate', searchParams.startDate);
        if (searchParams.endDate) params.append('endDate', searchParams.endDate);

        if (params.toString()) {
            url = `/api/attendances/date-range?${params.toString()}`;
        }

        const response = await fetch(url);
        const attendances = await response.json();
        renderAttendanceTable(attendances);
    } catch (error) {
        console.error('加载考勤数据失败:', error);
        showMessage('加载考勤数据失败: ' + error.message, 'error', 'attendance-message');
    }
}

// 搜索考勤记录
function searchAttendances() {
    const employeeId = document.getElementById('attendance-employee').value;
    const startDate = document.getElementById('attendance-start-date').value;
    const endDate = document.getElementById('attendance-end-date').value;

    loadAttendances({
        employeeId: employeeId || null,
        startDate: startDate || null,
        endDate: endDate || null
    });
}

// 渲染考勤表格
function renderAttendanceTable(attendances) {
    const tbody = document.getElementById('attendance-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (attendances.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">暂无考勤数据</td></tr>';
        return;
    }

    let serialNumber = 1;
    attendances.forEach(attendance => {
        // 根据状态添加CSS类
        let statusClass = '';
        if (attendance.status === '正常') statusClass = 'status-normal';
        else if (attendance.status === '迟到') statusClass = 'status-late';
        else if (attendance.status === '早退') statusClass = 'status-leave-early';
        else if (attendance.status === '迟到早退') statusClass = 'status-late-leave-early';
        else if (attendance.status === '请假') statusClass = 'status-leave';
        else if (attendance.status === '旷工') statusClass = 'status-absent';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="attendance-checkbox" value="${attendance.id}"></td>
            <td>${serialNumber}</td>
            <td>${attendance.employee ? attendance.employee.name : '-'}</td>
            <td>${formatDate(attendance.attendanceDate)}</td>
            <td>${attendance.checkInTime ? formatDateTime(attendance.checkInTime) : '-'}</td>
            <td>${attendance.checkOutTime ? formatDateTime(attendance.checkOutTime) : '-'}</td>
            <td>${attendance.workHours || '-'}</td>
            <td><span class="status-tag ${statusClass}">${attendance.status || '-'}</span></td>
            <td>${attendance.remarks || '-'}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editAttendance(${attendance.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="deleteAttendance(${attendance.id})">删除</button>
            </td>
        `;
        tbody.appendChild(row);
        serialNumber++;
    });
}

// 显示添加考勤模态框
function showAddAttendanceModal() {
    document.getElementById('attendance-modal-title').textContent = '新增考勤记录';
    document.getElementById('attendance-id').value = '';
    document.getElementById('attendance-date').value = '';
    document.getElementById('attendance-check-in').value = '';
    document.getElementById('attendance-check-out').value = '';
    document.getElementById('attendance-status').value = '正常';
    document.getElementById('attendance-remarks').value = '';
    document.getElementById('attendance-modal').style.display = 'block';
}

// 编辑考勤记录
async function editAttendance(id) {
    try {
        const response = await fetch(`/api/attendances/${id}`);
        const attendance = await response.json();

        document.getElementById('attendance-modal-title').textContent = '编辑考勤记录';
        document.getElementById('attendance-id').value = attendance.id;
        document.getElementById('attendance-employee-select').value = attendance.employee ? attendance.employee.id : '';
        document.getElementById('attendance-date').value = formatDateForInput(attendance.attendanceDate);
        document.getElementById('attendance-check-in').value = formatDateTimeForInput(attendance.checkInTime);
        document.getElementById('attendance-check-out').value = formatDateTimeForInput(attendance.checkOutTime);
        document.getElementById('attendance-status').value = attendance.status || '正常';
        document.getElementById('attendance-remarks').value = attendance.remarks || '';

        document.getElementById('attendance-modal').style.display = 'block';
    } catch (error) {
        console.error('加载考勤信息失败:', error);
        showMessage('加载考勤信息失败: ' + error.message, 'error', 'attendance-message');
    }
}

// 保存考勤记录
async function saveAttendance() {
    const attendanceData = {
        id: document.getElementById('attendance-id').value || null,
        employee: { id: parseInt(document.getElementById('attendance-employee-select').value) },
        attendanceDate: document.getElementById('attendance-date').value,
        checkInTime: document.getElementById('attendance-check-in').value,
        checkOutTime: document.getElementById('attendance-check-out').value,
        status: document.getElementById('attendance-status').value,
        remarks: document.getElementById('attendance-remarks').value
    };

    if (!attendanceData.employee.id || !attendanceData.attendanceDate) {
        showMessage('请填写必填字段', 'error', 'attendance-message');
        return;
    }

    try {
        const url = attendanceData.id ? `/api/attendances/${attendanceData.id}` : '/api/attendances';
        const method = attendanceData.id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(attendanceData)
        });

        if (response.ok) {
            closeAttendanceModal();
            loadAttendances();
            showMessage('保存成功', 'success', 'attendance-message');
        } else {
            const error = await response.text();
            showMessage('保存失败: ' + error, 'error', 'attendance-message');
        }
    } catch (error) {
        console.error('保存考勤记录失败:', error);
        showMessage('保存失败: ' + error.message, 'error', 'attendance-message');
    }
}

// 显示打卡上班模态框
function showCheckInModal() {
    document.getElementById('check-in-modal').style.display = 'block';
}

// 显示打卡下班模态框
function showCheckOutModal() {
    document.getElementById('check-out-modal').style.display = 'block';
}

// 打卡上班
async function checkIn() {
    const employeeId = document.getElementById('check-in-employee').value;
    if (!employeeId) {
        showMessage('请选择员工', 'error', 'attendance-message');
        return;
    }

    try {
        const response = await fetch(`/api/attendances/check-in/${employeeId}`, {
            method: 'POST'
        });

        if (response.ok) {
            const attendance = await response.json();
            closeCheckInModal();
            loadAttendances();
            showMessage('打卡上班成功', 'success', 'attendance-message');
        } else {
            const error = await response.text();
            showMessage('打卡失败: ' + error, 'error', 'attendance-message');
        }
    } catch (error) {
        console.error('打卡上班失败:', error);
        showMessage('打卡失败: ' + error.message, 'error', 'attendance-message');
    }
}

// 打卡下班
async function checkOut() {
    const employeeId = document.getElementById('check-out-employee').value;
    if (!employeeId) {
        showMessage('请选择员工', 'error', 'attendance-message');
        return;
    }

    try {
        const response = await fetch(`/api/attendances/check-out/${employeeId}`, {
            method: 'POST'
        });

        if (response.ok) {
            const attendance = await response.json();
            closeCheckOutModal();
            loadAttendances();
            showMessage('打卡下班成功', 'success', 'attendance-message');
        } else {
            const error = await response.text();
            showMessage('打卡失败: ' + error, 'error', 'attendance-message');
        }
    } catch (error) {
        console.error('打卡下班失败:', error);
        showMessage('打卡失败: ' + error.message, 'error', 'attendance-message');
    }
}

// 删除考勤记录
async function deleteAttendance(id) {
    if (!confirm('确定要删除该考勤记录吗？')) {
        return;
    }

    try {
        const response = await fetch(`/api/attendances/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadAttendances();
            showMessage('删除成功', 'success', 'attendance-message');
        }
    } catch (error) {
        console.error('删除考勤记录失败:', error);
        showMessage('删除失败: ' + error.message, 'error', 'attendance-message');
    }
}

// 批量删除考勤记录
async function batchDeleteAttendances() {
    const checkboxes = document.querySelectorAll('.attendance-checkbox:checked');
    if (checkboxes.length === 0) {
        showMessage('请选择要删除的考勤记录', 'error', 'attendance-message');
        return;
    }

    if (!confirm(`确定要删除选中的 ${checkboxes.length} 条考勤记录吗？`)) {
        return;
    }

    const ids = Array.from(checkboxes).map(cb => parseInt(cb.value));

    try {
        const response = await fetch('/api/attendances/batch-delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(ids)
        });

        if (response.ok) {
            loadAttendances();
            showMessage('批量删除成功', 'success', 'attendance-message');
        }
    } catch (error) {
        console.error('批量删除考勤记录失败:', error);
        showMessage('批量删除失败: ' + error.message, 'error', 'attendance-message');
    }
}

// 考勤全选
function selectAllAttendances() {
    const selectAll = document.getElementById('attendance-select-all');
    if (!selectAll) return;

    const checkboxes = document.querySelectorAll('.attendance-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 关闭考勤相关模态框
function closeAttendanceModal() {
    document.getElementById('attendance-modal').style.display = 'none';
}

function closeCheckInModal() {
    document.getElementById('check-in-modal').style.display = 'none';
}

function closeCheckOutModal() {
    document.getElementById('check-out-modal').style.display = 'none';
}

// ==================== 加班管理功能 ====================

// 加载加班记录
async function loadOvertimes(searchParams = {}) {
    try {
        let url = '/api/overtimes';

        // 构建查询参数
        const params = new URLSearchParams();
        if (searchParams.employeeId) params.append('employeeId', searchParams.employeeId);
        if (searchParams.startDate) params.append('startDate', searchParams.startDate);
        if (searchParams.endDate) params.append('endDate', searchParams.endDate);
        if (searchParams.status) params.append('status', searchParams.status);

        if (params.toString()) {
            url = `/api/overtimes/date-range?${params.toString()}`;
        } else if (searchParams.status === '待审批') {
            url = '/api/overtimes/pending';
        }

        const response = await fetch(url);
        const overtimes = await response.json();
        renderOvertimeTable(overtimes);
    } catch (error) {
        console.error('加载加班数据失败:', error);
        showMessage('加载加班数据失败: ' + error.message, 'error', 'overtime-message');
    }
}

// 搜索加班记录
function searchOvertimes() {
    const employeeId = document.getElementById('overtime-employee').value;
    const startDate = document.getElementById('overtime-start-date').value;
    const endDate = document.getElementById('overtime-end-date').value;
    const status = document.getElementById('overtime-status').value;

    loadOvertimes({
        employeeId: employeeId || null,
        startDate: startDate || null,
        endDate: endDate || null,
        status: status || null
    });
}

// 渲染加班表格
function renderOvertimeTable(overtimes) {
    const tbody = document.getElementById('overtime-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (overtimes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align: center;">暂无加班数据</td></tr>';
        return;
    }

    let serialNumber = 1;
    overtimes.forEach(overtime => {
        // 根据状态添加CSS类
        let statusClass = '';
        if (overtime.status === '已批准') statusClass = 'status-approved';
        else if (overtime.status === '待审批') statusClass = 'status-pending';
        else if (overtime.status === '已拒绝') statusClass = 'status-rejected';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="overtime-checkbox" value="${overtime.id}"></td>
            <td>${serialNumber}</td>
            <td>${overtime.employee ? overtime.employee.name : '-'}</td>
            <td>${formatDate(overtime.overtimeDate)}</td>
            <td>${formatDateTime(overtime.startTime)}</td>
            <td>${formatDateTime(overtime.endTime)}</td>
            <td>${overtime.overtimeHours || '-'}</td>
            <td>${overtime.reason || '-'}</td>
            <td><span class="status-tag ${statusClass}">${overtime.status || '-'}</span></td>
            <td>${overtime.approvalRemarks || '-'}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editOvertime(${overtime.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="deleteOvertime(${overtime.id})">删除</button>
                ${overtime.status === '待审批' ?
            `<button class="action-btn approve-btn" onclick="showApproveOvertimeModal(${overtime.id})">审批</button>` :
            ''}
            </td>
        `;
        tbody.appendChild(row);
        serialNumber++;
    });
}

// 显示添加加班模态框
function showAddOvertimeModal() {
    document.getElementById('overtime-modal-title').textContent = '申请加班';
    document.getElementById('overtime-id').value = '';
    document.getElementById('overtime-date').value = '';
    document.getElementById('overtime-start-time').value = '';
    document.getElementById('overtime-end-time').value = '';
    document.getElementById('overtime-reason').value = '';
    document.getElementById('overtime-modal').style.display = 'block';
}

// 编辑加班记录
async function editOvertime(id) {
    try {
        const response = await fetch(`/api/overtimes/${id}`);
        const overtime = await response.json();

        document.getElementById('overtime-modal-title').textContent = '编辑加班申请';
        document.getElementById('overtime-id').value = overtime.id;
        document.getElementById('overtime-employee-select').value = overtime.employee ? overtime.employee.id : '';
        document.getElementById('overtime-date').value = formatDateForInput(overtime.overtimeDate);
        document.getElementById('overtime-start-time').value = formatDateTimeForInput(overtime.startTime);
        document.getElementById('overtime-end-time').value = formatDateTimeForInput(overtime.endTime);
        document.getElementById('overtime-reason').value = overtime.reason || '';

        document.getElementById('overtime-modal').style.display = 'block';
    } catch (error) {
        console.error('加载加班信息失败:', error);
        showMessage('加载加班信息失败: ' + error.message, 'error', 'overtime-message');
    }
}

// 保存加班记录
async function saveOvertime() {
    const overtimeData = {
        id: document.getElementById('overtime-id').value || null,
        employee: { id: parseInt(document.getElementById('overtime-employee-select').value) },
        overtimeDate: document.getElementById('overtime-date').value,
        startTime: document.getElementById('overtime-start-time').value,
        endTime: document.getElementById('overtime-end-time').value,
        reason: document.getElementById('overtime-reason').value
    };

    if (!overtimeData.employee.id || !overtimeData.overtimeDate ||
        !overtimeData.startTime || !overtimeData.endTime || !overtimeData.reason) {
        showMessage('请填写所有必填字段', 'error', 'overtime-message');
        return;
    }

    try {
        const url = overtimeData.id ? `/api/overtimes/${overtimeData.id}` : '/api/overtimes';
        const method = overtimeData.id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(overtimeData)
        });

        if (response.ok) {
            closeOvertimeModal();
            loadOvertimes();
            showMessage('保存成功', 'success', 'overtime-message');
        } else {
            const error = await response.text();
            showMessage('保存失败: ' + error, 'error', 'overtime-message');
        }
    } catch (error) {
        console.error('保存加班记录失败:', error);
        showMessage('保存失败: ' + error.message, 'error', 'overtime-message');
    }
}

// 显示审批加班模态框
function showApproveOvertimeModal(id) {
    document.getElementById('approve-overtime-id').value = id;
    document.getElementById('approve-result').value = 'true';
    document.getElementById('approve-remarks').value = '';
    document.getElementById('approve-overtime-modal').style.display = 'block';
}

// 审批加班
async function approveOvertime() {
    const id = document.getElementById('approve-overtime-id').value;
    const approved = document.getElementById('approve-result').value === 'true';
    const remarks = document.getElementById('approve-remarks').value;

    if (!id) {
        showMessage('请选择要审批的加班申请', 'error', 'overtime-message');
        return;
    }

    try {
        const params = new URLSearchParams();
        params.append('approved', approved);
        if (remarks) params.append('remarks', remarks);

        const response = await fetch(`/api/overtimes/approve/${id}?${params.toString()}`, {
            method: 'POST'
        });

        if (response.ok) {
            closeApproveOvertimeModal();
            loadOvertimes();
            showMessage('审批完成', 'success', 'overtime-message');
        } else {
            const error = await response.text();
            showMessage('审批失败: ' + error, 'error', 'overtime-message');
        }
    } catch (error) {
        console.error('审批加班失败:', error);
        showMessage('审批失败: ' + error.message, 'error', 'overtime-message');
    }
}

// 删除加班记录
async function deleteOvertime(id) {
    if (!confirm('确定要删除该加班记录吗？')) {
        return;
    }

    try {
        const response = await fetch(`/api/overtimes/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadOvertimes();
            showMessage('删除成功', 'success', 'overtime-message');
        }
    } catch (error) {
        console.error('删除加班记录失败:', error);
        showMessage('删除失败: ' + error.message, 'error', 'overtime-message');
    }
}

// 批量删除加班记录
async function batchDeleteOvertimes() {
    const checkboxes = document.querySelectorAll('.overtime-checkbox:checked');
    if (checkboxes.length === 0) {
        showMessage('请选择要删除的加班记录', 'error', 'overtime-message');
        return;
    }

    if (!confirm(`确定要删除选中的 ${checkboxes.length} 条加班记录吗？`)) {
        return;
    }

    const ids = Array.from(checkboxes).map(cb => parseInt(cb.value));

    try {
        const response = await fetch('/api/overtimes/batch-delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(ids)
        });

        if (response.ok) {
            loadOvertimes();
            showMessage('批量删除成功', 'success', 'overtime-message');
        }
    } catch (error) {
        console.error('批量删除加班记录失败:', error);
        showMessage('批量删除失败: ' + error.message, 'error', 'overtime-message');
    }
}

// 加班全选
function selectAllOvertimes() {
    const selectAll = document.getElementById('overtime-select-all');
    if (!selectAll) return;

    const checkboxes = document.querySelectorAll('.overtime-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 关闭加班相关模态框
function closeOvertimeModal() {
    document.getElementById('overtime-modal').style.display = 'none';
}

function closeApproveOvertimeModal() {
    document.getElementById('approve-overtime-modal').style.display = 'none';
}

// ==================== 薪酬管理功能 ====================

// 加载薪酬明细
async function loadSalaryDetails(searchParams = {}) {
    try {
        let url = '/api/salary-details';

        // 构建查询参数
        const params = new URLSearchParams();
        if (searchParams.employeeId) params.append('employeeId', searchParams.employeeId);
        if (searchParams.month) params.append('month', searchParams.month);

        if (params.toString()) {
            url = `/api/salary-details/month?${params.toString()}`;
        }

        const response = await fetch(url);
        const salaryDetails = await response.json();
        renderSalaryTable(salaryDetails);
    } catch (error) {
        console.error('加载薪酬数据失败:', error);
        showMessage('加载薪酬数据失败: ' + error.message, 'error', 'salary-message');
    }
}

// 搜索薪酬明细
function searchSalaryDetails() {
    const employeeId = document.getElementById('salary-employee').value;
    const month = document.getElementById('salary-month').value;

    loadSalaryDetails({
        employeeId: employeeId || null,
        month: month || null
    });
}

// 渲染薪酬表格
function renderSalaryTable(salaryDetails) {
    const tbody = document.getElementById('salary-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (salaryDetails.length === 0) {
        tbody.innerHTML = '<tr><td colspan="15" style="text-align: center;">暂无薪酬数据</td></tr>';
        return;
    }

    let serialNumber = 1;
    salaryDetails.forEach(salary => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="salary-checkbox" value="${salary.id}"></td>
            <td>${serialNumber}</td>
            <td>${salary.employee ? salary.employee.name : '-'}</td>
            <td>${formatMonth(salary.salaryMonth)}</td>
            <td>${formatCurrency(salary.baseSalary)}</td>
            <td>${formatCurrency(salary.positionAllowance)}</td>
            <td>${formatCurrency(salary.performanceBonus)}</td>
            <td>${formatCurrency(salary.overtimePay)}</td>
            <td>${formatCurrency(salary.attendanceDeduction)}</td>
            <td>${formatCurrency(salary.otherDeduction)}</td>
            <td>${formatCurrency(salary.totalSalary)}</td>
            <td>${formatCurrency(salary.tax)}</td>
            <td><strong>${formatCurrency(salary.netSalary)}</strong></td>
            <td>${salary.paymentDate ? formatDate(salary.paymentDate) : '-'}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editSalaryDetail(${salary.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="deleteSalaryDetail(${salary.id})">删除</button>
            </td>
        `;
        tbody.appendChild(row);
        serialNumber++;
    });
}

// 显示添加薪酬模态框
function showAddSalaryModal() {
    document.getElementById('salary-modal-title').textContent = '新增薪酬明细';
    document.getElementById('salary-id').value = '';
    document.getElementById('salary-month-input').value = '';
    document.getElementById('salary-base').value = '';
    document.getElementById('salary-allowance').value = '';
    document.getElementById('salary-bonus').value = '';
    document.getElementById('salary-overtime-pay').value = '';
    document.getElementById('salary-attendance-deduction').value = '';
    document.getElementById('salary-other-deduction').value = '';
    document.getElementById('salary-tax').value = '';
    document.getElementById('salary-payment-date').value = '';
    document.getElementById('salary-remarks').value = '';
    document.getElementById('salary-modal').style.display = 'block';
}

// 编辑薪酬明细
async function editSalaryDetail(id) {
    try {
        const response = await fetch(`/api/salary-details/${id}`);
        const salaryDetail = await response.json();

        document.getElementById('salary-modal-title').textContent = '编辑薪酬明细';
        document.getElementById('salary-id').value = salaryDetail.id;
        document.getElementById('salary-employee-select').value = salaryDetail.employee ? salaryDetail.employee.id : '';
        document.getElementById('salary-month-input').value = formatMonthForInput(salaryDetail.salaryMonth);
        document.getElementById('salary-base').value = salaryDetail.baseSalary || '';
        document.getElementById('salary-allowance').value = salaryDetail.positionAllowance || '';
        document.getElementById('salary-bonus').value = salaryDetail.performanceBonus || '';
        document.getElementById('salary-overtime-pay').value = salaryDetail.overtimePay || '';
        document.getElementById('salary-attendance-deduction').value = salaryDetail.attendanceDeduction || '';
        document.getElementById('salary-other-deduction').value = salaryDetail.otherDeduction || '';
        document.getElementById('salary-tax').value = salaryDetail.tax || '';
        document.getElementById('salary-payment-date').value = formatDateForInput(salaryDetail.paymentDate);
        document.getElementById('salary-remarks').value = salaryDetail.remarks || '';

        document.getElementById('salary-modal').style.display = 'block';
    } catch (error) {
        console.error('加载薪酬信息失败:', error);
        showMessage('加载薪酬信息失败: ' + error.message, 'error', 'salary-message');
    }
}

// 保存薪酬明细
async function saveSalaryDetail() {
    const salaryData = {
        id: document.getElementById('salary-id').value || null,
        employee: { id: parseInt(document.getElementById('salary-employee-select').value) },
        salaryMonth: document.getElementById('salary-month-input').value,
        baseSalary: parseFloat(document.getElementById('salary-base').value) || null,
        positionAllowance: parseFloat(document.getElementById('salary-allowance').value) || null,
        performanceBonus: parseFloat(document.getElementById('salary-bonus').value) || null,
        overtimePay: parseFloat(document.getElementById('salary-overtime-pay').value) || null,
        attendanceDeduction: parseFloat(document.getElementById('salary-attendance-deduction').value) || null,
        otherDeduction: parseFloat(document.getElementById('salary-other-deduction').value) || null,
        tax: parseFloat(document.getElementById('salary-tax').value) || null,
        paymentDate: document.getElementById('salary-payment-date').value,
        remarks: document.getElementById('salary-remarks').value
    };

    if (!salaryData.employee.id || !salaryData.salaryMonth) {
        showMessage('请填写必填字段', 'error', 'salary-message');
        return;
    }

    try {
        const url = salaryData.id ? `/api/salary-details/${salaryData.id}` : '/api/salary-details';
        const method = salaryData.id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(salaryData)
        });

        if (response.ok) {
            closeSalaryModal();
            loadSalaryDetails();
            showMessage('保存成功', 'success', 'salary-message');
        } else {
            const error = await response.text();
            showMessage('保存失败: ' + error, 'error', 'salary-message');
        }
    } catch (error) {
        console.error('保存薪酬明细失败:', error);
        showMessage('保存失败: ' + error.message, 'error', 'salary-message');
    }
}

// 生成薪酬
async function generateSalary() {
    const employeeId = document.getElementById('salary-employee').value;
    const month = document.getElementById('salary-month').value;

    if (!employeeId || !month) {
        showMessage('请选择员工和发薪月份', 'error', 'salary-message');
        return;
    }

    try {
        const response = await fetch(`/api/salary-details/generate?employeeId=${employeeId}&salaryMonth=${month}`, {
            method: 'POST'
        });

        if (response.ok) {
            const salaryDetail = await response.json();
            loadSalaryDetails();
            showMessage('薪酬生成成功', 'success', 'salary-message');
        } else {
            const error = await response.text();
            showMessage('生成失败: ' + error, 'error', 'salary-message');
        }
    } catch (error) {
        console.error('生成薪酬失败:', error);
        showMessage('生成失败: ' + error.message, 'error', 'salary-message');
    }
}

// 删除薪酬明细
async function deleteSalaryDetail(id) {
    if (!confirm('确定要删除该薪酬明细吗？')) {
        return;
    }

    try {
        const response = await fetch(`/api/salary-details/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadSalaryDetails();
            showMessage('删除成功', 'success', 'salary-message');
        }
    } catch (error) {
        console.error('删除薪酬明细失败:', error);
        showMessage('删除失败: ' + error.message, 'error', 'salary-message');
    }
}

// 批量删除薪酬明细
async function batchDeleteSalaryDetails() {
    const checkboxes = document.querySelectorAll('.salary-checkbox:checked');
    if (checkboxes.length === 0) {
        showMessage('请选择要删除的薪酬明细', 'error', 'salary-message');
        return;
    }

    if (!confirm(`确定要删除选中的 ${checkboxes.length} 条薪酬明细吗？`)) {
        return;
    }

    const ids = Array.from(checkboxes).map(cb => parseInt(cb.value));

    try {
        const response = await fetch('/api/salary-details/batch-delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(ids)
        });

        if (response.ok) {
            loadSalaryDetails();
            showMessage('批量删除成功', 'success', 'salary-message');
        }
    } catch (error) {
        console.error('批量删除薪酬明细失败:', error);
        showMessage('批量删除失败: ' + error.message, 'error', 'salary-message');
    }
}

// 薪酬全选
function selectAllSalaryDetails() {
    const selectAll = document.getElementById('salary-select-all');
    if (!selectAll) return;

    const checkboxes = document.querySelectorAll('.salary-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 关闭薪酬模态框
function closeSalaryModal() {
    document.getElementById('salary-modal').style.display = 'none';
}

// ==================== 辅助函数 ====================

// 格式化月份为输入框格式（YYYY-MM）
function formatMonthForInput(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    } catch (error) {
        return '';
    }
}

// ==================== 初始化测试 ====================

// 测试函数是否正确定义
console.log('main.js加载完成，可用函数:');
console.log('- showEmployeePage:', typeof showEmployeePage);
console.log('- showDepartmentPage:', typeof showDepartmentPage);
console.log('- showAttendancePage:', typeof showAttendancePage);
console.log('- showOvertimePage:', typeof showOvertimePage);
console.log('- showSalaryPage:', typeof showSalaryPage);