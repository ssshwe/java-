// 在 main.js 中添加以下内容

// 全局变量
let currentPage = 'employee';
let employees = []; // 存储所有员工数据，用于下拉框

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    loadDepartments();
    loadEmployees();
    // 初始化加载所有员工数据到内存中
    loadAllEmployees();
    // 默认显示员工页面
    showEmployeePage();
});

// 加载所有员工数据（用于下拉框）
async function loadAllEmployees() {
    try {
        const response = await fetch('/api/employees');
        employees = await response.json();
        populateEmployeeSelects();
    } catch (error) {
        console.error('加载员工数据失败:', error);
    }
}

// 填充所有员工选择框
function populateEmployeeSelects() {
    // 考勤页面选择框
    populateSelect('attendance-employee', employees);
    populateSelect('attendance-employee-select', employees);
    populateSelect('check-in-employee', employees);
    populateSelect('check-out-employee', employees);

    // 加班页面选择框
    populateSelect('overtime-employee', employees);
    populateSelect('overtime-employee-select', employees);

    // 薪酬页面选择框
    populateSelect('salary-employee', employees);
    populateSelect('salary-employee-select', employees);
}

// 通用函数：填充选择框
function populateSelect(selectId, dataList) {
    const select = document.getElementById(selectId);
    if (!select) return;

    // 保存当前选中的值
    const currentValue = select.value;

    // 清空选项（保留第一个选项）
    const firstOption = select.options[0];
    select.innerHTML = firstOption ? firstOption.outerHTML : '<option value="">请选择</option>';

    // 添加新的选项
    dataList.forEach(item => {
        const option = document.createElement('option');
        option.value = item.id;
        option.textContent = `${item.name} (${item.id})`;
        select.appendChild(option);
    });

    // 恢复选中的值（如果存在）
    if (currentValue) {
        select.value = currentValue;
    }
}

// 页面切换函数
function showAttendancePage() {
    hideAllPages();
    document.getElementById('attendance-page').style.display = 'block';
    currentPage = 'attendance';
    loadAttendances();
}

function showOvertimePage() {
    hideAllPages();
    document.getElementById('overtime-page').style.display = 'block';
    currentPage = 'overtime';
    loadOvertimes();
}

function showSalaryPage() {
    hideAllPages();
    document.getElementById('salary-page').style.display = 'block';
    currentPage = 'salary';
    loadSalaryDetails();
}

function hideAllPages() {
    document.getElementById('employee-page').style.display = 'none';
    document.getElementById('department-page').style.display = 'none';
    document.getElementById('attendance-page').style.display = 'none';
    document.getElementById('overtime-page').style.display = 'none';
    document.getElementById('salary-page').style.display = 'none';
}

// ==================== 考勤管理功能 ====================

// 加载考勤记录
async function loadAttendances(searchParams = {}) {
    try {
        let url = '/api/attendances';

        if (searchParams.employeeId || searchParams.startDate || searchParams.endDate) {
            const params = new URLSearchParams();
            if (searchParams.employeeId) params.append('employeeId', searchParams.employeeId);
            if (searchParams.startDate) params.append('startDate', searchParams.startDate);
            if (searchParams.endDate) params.append('endDate', searchParams.endDate);
            url = `/api/attendances/date-range?${params.toString()}`;
        }

        const response = await fetch(url);
        const attendances = await response.json();
        renderAttendanceTable(attendances);
    } catch (error) {
        showAttendanceMessage('加载考勤数据失败: ' + error.message, 'error');
    }
}

// 搜索考勤记录
function searchAttendances() {
    const employeeId = document.getElementById('attendance-employee').value;
    const startDate = document.getElementById('attendance-start-date').value;
    const endDate = document.getElementById('attendance-end-date').value;

    const searchParams = {
        employeeId: employeeId || null,
        startDate: startDate || null,
        endDate: endDate || null
    };

    loadAttendances(searchParams);
}

// 渲染考勤表格
function renderAttendanceTable(attendances) {
    const tbody = document.getElementById('attendance-table-body');
    tbody.innerHTML = '';

    if (attendances.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">暂无数据</td></tr>';
        return;
    }

    let serialNumber = 1;
    attendances.forEach(attendance => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="attendance-checkbox" value="${attendance.id}"></td>
            <td>${serialNumber}</td>
            <td>${attendance.employee ? attendance.employee.name : '-'}</td>
            <td>${formatDate(attendance.attendanceDate)}</td>
            <td>${attendance.checkInTime ? formatDateTime(attendance.checkInTime) : '-'}</td>
            <td>${attendance.checkOutTime ? formatDateTime(attendance.checkOutTime) : '-'}</td>
            <td>${attendance.workHours || '-'}</td>
            <td><span class="status-${attendance.status}">${attendance.status || '-'}</span></td>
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
        showAttendanceMessage('加载考勤信息失败: ' + error.message, 'error');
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
        showAttendanceMessage('请填写必填字段', 'error');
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
            showAttendanceMessage('保存成功', 'success');
        } else {
            const error = await response.text();
            showAttendanceMessage('保存失败: ' + error, 'error');
        }
    } catch (error) {
        showAttendanceMessage('保存失败: ' + error.message, 'error');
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
        showAttendanceMessage('请选择员工', 'error');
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
            showAttendanceMessage('打卡上班成功', 'success');
        } else {
            const error = await response.text();
            showAttendanceMessage('打卡失败: ' + error, 'error');
        }
    } catch (error) {
        showAttendanceMessage('打卡失败: ' + error.message, 'error');
    }
}

// 打卡下班
async function checkOut() {
    const employeeId = document.getElementById('check-out-employee').value;
    if (!employeeId) {
        showAttendanceMessage('请选择员工', 'error');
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
            showAttendanceMessage('打卡下班成功', 'success');
        } else {
            const error = await response.text();
            showAttendanceMessage('打卡失败: ' + error, 'error');
        }
    } catch (error) {
        showAttendanceMessage('打卡失败: ' + error.message, 'error');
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
            showAttendanceMessage('删除成功', 'success');
        }
    } catch (error) {
        showAttendanceMessage('删除失败: ' + error.message, 'error');
    }
}

// 批量删除考勤记录
async function batchDeleteAttendances() {
    const checkboxes = document.querySelectorAll('.attendance-checkbox:checked');
    if (checkboxes.length === 0) {
        showAttendanceMessage('请选择要删除的考勤记录', 'error');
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
            showAttendanceMessage('批量删除成功', 'success');
        }
    } catch (error) {
        showAttendanceMessage('批量删除失败: ' + error.message, 'error');
    }
}

// 考勤全选
function selectAllAttendances() {
    const selectAll = document.getElementById('attendance-select-all');
    const checkboxes = document.querySelectorAll('.attendance-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 关闭考勤模态框
function closeAttendanceModal() {
    document.getElementById('attendance-modal').style.display = 'none';
}

function closeCheckInModal() {
    document.getElementById('check-in-modal').style.display = 'none';
}

function closeCheckOutModal() {
    document.getElementById('check-out-modal').style.display = 'none';
}

// 显示考勤消息
function showAttendanceMessage(message, type) {
    const messageDiv = document.getElementById('attendance-message');
    messageDiv.innerHTML = `<div class="message ${type}">${message}</div>`;

    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 3000);
}

// ==================== 加班管理功能 ====================

// 加载加班记录
async function loadOvertimes(searchParams = {}) {
    try {
        let url = '/api/overtimes';
        const params = new URLSearchParams();

        if (searchParams.employeeId) params.append('employeeId', searchParams.employeeId);
        if (searchParams.startDate) params.append('startDate', searchParams.startDate);
        if (searchParams.endDate) params.append('endDate', searchParams.endDate);

        if (params.toString()) {
            url = `/api/overtimes/date-range?${params.toString()}`;
        } else if (searchParams.status) {
            if (searchParams.status === '待审批') {
                url = '/api/overtimes/pending';
            } else {
                // 可以添加按状态过滤的逻辑
            }
        }

        const response = await fetch(url);
        const overtimes = await response.json();
        renderOvertimeTable(overtimes);
    } catch (error) {
        showOvertimeMessage('加载加班数据失败: ' + error.message, 'error');
    }
}

// 搜索加班记录
function searchOvertimes() {
    const employeeId = document.getElementById('overtime-employee').value;
    const startDate = document.getElementById('overtime-start-date').value;
    const endDate = document.getElementById('overtime-end-date').value;
    const status = document.getElementById('overtime-status').value;

    const searchParams = {
        employeeId: employeeId || null,
        startDate: startDate || null,
        endDate: endDate || null,
        status: status || null
    };

    loadOvertimes(searchParams);
}

// 渲染加班表格
function renderOvertimeTable(overtimes) {
    const tbody = document.getElementById('overtime-table-body');
    tbody.innerHTML = '';

    if (overtimes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align: center;">暂无数据</td></tr>';
        return;
    }

    let serialNumber = 1;
    overtimes.forEach(overtime => {
        const statusClass = overtime.status === '已批准' ? 'status-approved' :
            overtime.status === '已拒绝' ? 'status-rejected' :
                'status-pending';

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
            <td><span class="${statusClass}">${overtime.status || '-'}</span></td>
            <td>${overtime.approvalRemarks || '-'}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editOvertime(${overtime.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="deleteOvertime(${overtime.id})">删除</button>
                ${overtime.status === '待审批' ?
            `<button class="action-btn approve-btn" onclick="showApproveOvertimeModal(${overtime.id})" style="background-color: #f39c12;">审批</button>` :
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
        showOvertimeMessage('加载加班信息失败: ' + error.message, 'error');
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
        showOvertimeMessage('请填写所有必填字段', 'error');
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
            showOvertimeMessage('保存成功', 'success');
        } else {
            const error = await response.text();
            showOvertimeMessage('保存失败: ' + error, 'error');
        }
    } catch (error) {
        showOvertimeMessage('保存失败: ' + error.message, 'error');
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
        showOvertimeMessage('请选择要审批的加班申请', 'error');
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
            showOvertimeMessage('审批完成', 'success');
        } else {
            const error = await response.text();
            showOvertimeMessage('审批失败: ' + error, 'error');
        }
    } catch (error) {
        showOvertimeMessage('审批失败: ' + error.message, 'error');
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
            showOvertimeMessage('删除成功', 'success');
        }
    } catch (error) {
        showOvertimeMessage('删除失败: ' + error.message, 'error');
    }
}

// 批量删除加班记录
async function batchDeleteOvertimes() {
    const checkboxes = document.querySelectorAll('.overtime-checkbox:checked');
    if (checkboxes.length === 0) {
        showOvertimeMessage('请选择要删除的加班记录', 'error');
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
            showOvertimeMessage('批量删除成功', 'success');
        }
    } catch (error) {
        showOvertimeMessage('批量删除失败: ' + error.message, 'error');
    }
}

// 加班全选
function selectAllOvertimes() {
    const selectAll = document.getElementById('overtime-select-all');
    const checkboxes = document.querySelectorAll('.overtime-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 关闭加班模态框
function closeOvertimeModal() {
    document.getElementById('overtime-modal').style.display = 'none';
}

function closeApproveOvertimeModal() {
    document.getElementById('approve-overtime-modal').style.display = 'none';
}

// 显示加班消息
function showOvertimeMessage(message, type) {
    const messageDiv = document.getElementById('overtime-message');
    messageDiv.innerHTML = `<div class="message ${type}">${message}</div>`;

    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 3000);
}

// ==================== 薪酬管理功能 ====================

// 加载薪酬明细
async function loadSalaryDetails(searchParams = {}) {
    try {
        let url = '/api/salary-details';

        if (searchParams.employeeId || searchParams.month) {
            if (searchParams.month) {
                url = `/api/salary-details/month?month=${searchParams.month}`;
            }
            // 可以添加按员工过滤的逻辑
        }

        const response = await fetch(url);
        const salaryDetails = await response.json();
        renderSalaryTable(salaryDetails);
    } catch (error) {
        showSalaryMessage('加载薪酬数据失败: ' + error.message, 'error');
    }
}

// 搜索薪酬明细
function searchSalaryDetails() {
    const employeeId = document.getElementById('salary-employee').value;
    const month = document.getElementById('salary-month').value;

    const searchParams = {
        employeeId: employeeId || null,
        month: month || null
    };

    loadSalaryDetails(searchParams);
}

// 渲染薪酬表格
function renderSalaryTable(salaryDetails) {
    const tbody = document.getElementById('salary-table-body');
    tbody.innerHTML = '';

    if (salaryDetails.length === 0) {
        tbody.innerHTML = '<tr><td colspan="15" style="text-align: center;">暂无数据</td></tr>';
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
        showSalaryMessage('加载薪酬信息失败: ' + error.message, 'error');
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
        showSalaryMessage('请填写必填字段', 'error');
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
            showSalaryMessage('保存成功', 'success');
        } else {
            const error = await response.text();
            showSalaryMessage('保存失败: ' + error, 'error');
        }
    } catch (error) {
        showSalaryMessage('保存失败: ' + error.message, 'error');
    }
}

// 生成薪酬
async function generateSalary() {
    const employeeId = document.getElementById('salary-employee').value;
    const month = document.getElementById('salary-month').value;

    if (!employeeId || !month) {
        showSalaryMessage('请选择员工和发薪月份', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/salary-details/generate?employeeId=${employeeId}&salaryMonth=${month}`, {
            method: 'POST'
        });

        if (response.ok) {
            const salaryDetail = await response.json();
            loadSalaryDetails();
            showSalaryMessage('薪酬生成成功', 'success');
        } else {
            const error = await response.text();
            showSalaryMessage('生成失败: ' + error, 'error');
        }
    } catch (error) {
        showSalaryMessage('生成失败: ' + error.message, 'error');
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
            showSalaryMessage('删除成功', 'success');
        }
    } catch (error) {
        showSalaryMessage('删除失败: ' + error.message, 'error');
    }
}

// 批量删除薪酬明细
async function batchDeleteSalaryDetails() {
    const checkboxes = document.querySelectorAll('.salary-checkbox:checked');
    if (checkboxes.length === 0) {
        showSalaryMessage('请选择要删除的薪酬明细', 'error');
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
            showSalaryMessage('批量删除成功', 'success');
        }
    } catch (error) {
        showSalaryMessage('批量删除失败: ' + error.message, 'error');
    }
}

// 薪酬全选
function selectAllSalaryDetails() {
    const selectAll = document.getElementById('salary-select-all');
    const checkboxes = document.querySelectorAll('.salary-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 关闭薪酬模态框
function closeSalaryModal() {
    document.getElementById('salary-modal').style.display = 'none';
}

// 显示薪酬消息
function showSalaryMessage(message, type) {
    const messageDiv = document.getElementById('salary-message');
    messageDiv.innerHTML = `<div class="message ${type}">${message}</div>`;

    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 3000);
}

// ==================== 工具函数 ====================

// 格式化日期为YYYY-MM格式（用于month输入）
function formatMonth(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

// 格式化日期为YYYY-MM格式（用于month输入）
function formatMonthForInput(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

// 格式化货币
function formatCurrency(amount) {
    if (!amount) return '¥0.00';
    return '¥' + parseFloat(amount).toFixed(2);
}

// 格式化日期时间为本地格式（用于datetime-local输入）
function formatDateTimeForInput(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
}