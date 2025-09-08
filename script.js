// 学生积分管理系统 JavaScript

class StudentManager {
    constructor() {
        this.students = [];
        this.currentEditId = null;
        this.currentPointsId = null;
        this.sortField = null;
        this.sortDirection = 'asc';
        this.init();
    }

    // 初始化系统
    init() {
        this.loadStudents();
        this.renderStudents();
        this.updateStats();
        this.setupEventListeners();
    }

    // 设置事件监听器
    setupEventListeners() {
        // 学生表单提交
        document.getElementById('studentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleStudentSubmit();
        });

        // 模态框点击外部关闭
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeAllModals();
            }
        });

        // ESC键关闭模态框
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    // 从localStorage加载学生数据
    loadStudents() {
        try {
            const savedStudents = localStorage.getItem('students');
            if (savedStudents) {
                this.students = JSON.parse(savedStudents);
            } else {
                // 如果没有数据，创建一些示例数据
                this.students = [
                    { id: '2023001', name: '张三', points: 100 },
                    { id: '2023002', name: '李四', points: 85 },
                    { id: '2023003', name: '王五', points: 92 },
                    { id: '2023004', name: '赵六', points: 78 },
                    { id: '2023005', name: '钱七', points: 95 }
                ];
                this.saveStudents();
            }
        } catch (error) {
            console.error('加载学生数据失败:', error);
            this.showMessage('加载数据失败', 'error');
        }
    }

    // 保存学生数据到localStorage
    saveStudents() {
        try {
            localStorage.setItem('students', JSON.stringify(this.students));
        } catch (error) {
            console.error('保存学生数据失败:', error);
            this.showMessage('保存数据失败', 'error');
        }
    }

    // 添加学生
    addStudent(studentData) {
        // 检查学号是否已存在
        if (this.students.find(s => s.id === studentData.id)) {
            this.showMessage('学号已存在，请使用其他学号', 'error');
            return false;
        }

        const newStudent = {
            id: studentData.id.trim(),
            name: studentData.name.trim(),
            points: parseInt(studentData.points) || 0
        };

        this.students.push(newStudent);
        this.saveStudents();
        this.renderStudents();
        this.updateStats();
        this.showMessage('学生添加成功', 'success');
        return true;
    }

    // 更新学生信息
    updateStudent(studentData) {
        const oldId = this.currentEditId;
        const index = this.students.findIndex(s => s.id === oldId);
        if (index === -1) {
            this.showMessage('学生不存在', 'error');
            return false;
        }

        // 检查新学号是否与其他学生冲突
        if (studentData.id !== oldId && 
            this.students.find(s => s.id === studentData.id)) {
            this.showMessage('学号已存在，请使用其他学号', 'error');
            return false;
        }

        // 更新学生信息
        this.students[index] = {
            id: studentData.id.trim(),
            name: studentData.name.trim(),
            points: parseInt(studentData.points) || 0
        };

        this.saveStudents();
        this.renderStudents();
        this.updateStats();
        this.showMessage('学生信息更新成功', 'success');
        return true;
    }

    // 删除学生
    deleteStudent(studentId) {
        if (confirm('确定要删除这个学生吗？此操作不可撤销。')) {
            const index = this.students.findIndex(s => s.id === studentId);
            if (index !== -1) {
                this.students.splice(index, 1);
                this.saveStudents();
                this.renderStudents();
                this.updateStats();
                this.showMessage('学生删除成功', 'success');
            }
        }
    }

    // 调整积分
    adjustPoints(studentId, pointsChange) {
        const student = this.students.find(s => s.id === studentId);
        if (student) {
            const newPoints = student.points + pointsChange;
            student.points = newPoints;
            this.saveStudents();
            this.renderStudents();
            this.updateStats();
            this.showMessage(`积分调整成功，当前积分：${newPoints}`, 'success');
        }
    }

    // 渲染学生列表
    renderStudents(studentsToRender = null) {
        const tbody = document.getElementById('studentsTableBody');
        const students = studentsToRender || this.students;

        if (students.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; padding: 40px; color: #a0aec0;">
                        <i class="fas fa-users" style="font-size: 48px; margin-bottom: 15px; display: block;"></i>
                        暂无学生数据
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td class="points-display">
                    <div class="points-container">
                        <span class="points-value" id="points-${student.id}">${student.points}</span>
                        <div class="custom-points-input">
                            <input type="number" 
                                   class="points-input" 
                                   id="input-${student.id}" 
                                   placeholder="分数" 
                                   onkeypress="handlePointsInputKeypress(event, '${student.id}')">
                            <button class="quick-btn quick-add" onclick="customAdjustPoints('${student.id}', 'add')" title="加分">
                                <i class="fas fa-plus"></i>
                            </button>
                            <button class="quick-btn quick-subtract" onclick="customAdjustPoints('${student.id}', 'subtract')" title="减分">
                                <i class="fas fa-minus"></i>
                            </button>
                        </div>
                    </div>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit-btn" onclick="showEditStudentModal('${student.id}')">
                            <i class="fas fa-edit"></i> 编辑
                        </button>
                        <button class="action-btn points-btn" onclick="showPointsModal('${student.id}')">
                            <i class="fas fa-star"></i> 积分
                        </button>
                        <button class="action-btn delete-btn" onclick="deleteStudentById('${student.id}')">
                            <i class="fas fa-trash"></i> 删除
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // 更新统计信息
    updateStats() {
        const totalStudents = this.students.length;
        const totalPoints = this.students.reduce((sum, student) => sum + student.points, 0);
        const averagePoints = totalStudents > 0 ? Math.round(totalPoints / totalStudents) : 0;

        document.getElementById('totalStudents').textContent = totalStudents;
        document.getElementById('totalPoints').textContent = totalPoints;
        document.getElementById('averagePoints').textContent = averagePoints;
    }

    // 搜索学生
    searchStudents(query) {
        if (!query.trim()) {
            this.renderStudents();
            return;
        }

        const filteredStudents = this.students.filter(student => 
            student.name.toLowerCase().includes(query.toLowerCase()) ||
            student.id.toLowerCase().includes(query.toLowerCase())
        );

        this.renderStudents(filteredStudents);
    }

    // 排序学生
    sortStudents(field) {
        if (this.sortField === field) {
            // 如果点击同一个字段，切换排序方向
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            // 如果点击不同字段，设置新的排序字段和方向
            this.sortField = field;
            this.sortDirection = 'asc';
        }

        // 执行排序
        this.students.sort((a, b) => {
            let aValue = a[field];
            let bValue = b[field];

            // 如果是学号，按字符串排序
            if (field === 'id') {
                aValue = aValue.toString();
                bValue = bValue.toString();
            } else if (field === 'points') {
                // 如果是积分，按数字排序
                aValue = parseInt(aValue) || 0;
                bValue = parseInt(bValue) || 0;
            }

            if (this.sortDirection === 'asc') {
                return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
            } else {
                return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
            }
        });

        // 更新排序指示器
        this.updateSortIndicators();
        
        // 重新渲染学生列表
        this.renderStudents();
    }

    // 更新排序指示器
    updateSortIndicators() {
        // 清除所有排序指示器
        document.querySelectorAll('.sort-indicator i').forEach(icon => {
            icon.className = 'fas fa-sort sort-icon';
        });

        // 设置当前排序字段的指示器
        if (this.sortField) {
            const currentSortIcon = document.querySelector(`[data-sort="${this.sortField}"] .sort-indicator i`);
            if (currentSortIcon) {
                if (this.sortDirection === 'asc') {
                    currentSortIcon.className = 'fas fa-sort-up sort-icon active';
                } else {
                    currentSortIcon.className = 'fas fa-sort-down sort-icon active';
                }
            }
        }
    }

    // 处理学生表单提交
    handleStudentSubmit() {
        const formData = {
            id: document.getElementById('studentId').value,
            name: document.getElementById('studentName').value,
            points: document.getElementById('studentPoints').value
        };

        // 验证表单数据
        if (!formData.id.trim() || !formData.name.trim()) {
            this.showMessage('请填写完整的学号和姓名', 'error');
            return;
        }

        let success = false;
        if (this.currentEditId) {
            success = this.updateStudent(formData);
        } else {
            success = this.addStudent(formData);
        }

        if (success) {
            document.getElementById('studentModal').style.display = 'none';
            this.resetForm();
        }
    }

    // 重置表单
    resetForm() {
        document.getElementById('studentForm').reset();
        this.currentEditId = null;
        document.getElementById('modalTitle').textContent = '添加学生';
    }

    // 显示消息
    showMessage(message, type = 'info') {
        // 移除现有消息
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // 创建新消息
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            ${message}
        `;

        // 插入到容器顶部
        const container = document.querySelector('.container');
        container.insertBefore(messageDiv, container.firstChild);

        // 3秒后自动移除
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 3000);
    }

    // 关闭所有模态框
    closeAllModals() {
        document.getElementById('studentModal').style.display = 'none';
        document.getElementById('pointsModal').style.display = 'none';
        document.getElementById('importModal').style.display = 'none';
        this.resetForm();
    }

    // 导出数据
    exportData() {
        if (this.students.length === 0) {
            this.showMessage('没有数据可导出', 'error');
            return;
        }

        try {
            // 创建CSV内容
            const headers = ['学号', '姓名', '积分'];
            const csvContent = [
                headers.join(','),
                ...this.students.map(student => [student.id, student.name, student.points].join(','))
            ].join('\n');

            // 创建下载链接
            const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `学生积分数据_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            this.showMessage('数据导出成功', 'success');
        } catch (error) {
            console.error('导出数据失败:', error);
            this.showMessage('导出数据失败', 'error');
        }
    }

    // 导入数据
    importStudents(importData) {
        if (!Array.isArray(importData) || importData.length === 0) {
            this.showMessage('导入数据格式错误', 'error');
            return;
        }

        let successCount = 0;
        let errorCount = 0;
        const errors = [];

        importData.forEach((row, index) => {
            if (!row.id || !row.name) {
                errors.push(`第${index + 1}行：学号和姓名不能为空`);
                errorCount++;
                return;
            }

            // 检查学号是否已存在
            if (this.students.find(s => s.id === row.id)) {
                errors.push(`第${index + 1}行：学号${row.id}已存在`);
                errorCount++;
                return;
            }

            const newStudent = {
                id: row.id.trim(),
                name: row.name.trim(),
                points: parseInt(row.points) || 0
            };

            this.students.push(newStudent);
            successCount++;
        });

        if (successCount > 0) {
            this.saveStudents();
            this.renderStudents();
            this.updateStats();
        }

        if (errors.length > 0) {
            this.showMessage(`导入完成：成功${successCount}条，失败${errorCount}条。错误详情：${errors.join('; ')}`, 'error');
        } else {
            this.showMessage(`成功导入${successCount}条学生数据`, 'success');
        }
    }
}

// 创建全局实例
const studentManager = new StudentManager();

// 全局函数
function showAddStudentModal() {
    studentManager.resetForm();
    document.getElementById('modalTitle').textContent = '添加学生';
    document.getElementById('studentModal').style.display = 'block';
}

function showEditStudentModal(studentId) {
    const student = studentManager.students.find(s => s.id === studentId);
    if (student) {
        studentManager.currentEditId = studentId;
        document.getElementById('modalTitle').textContent = '编辑学生';
        document.getElementById('studentId').value = student.id;
        document.getElementById('studentName').value = student.name;
        document.getElementById('studentPoints').value = student.points;
        document.getElementById('studentModal').style.display = 'block';
    }
}

function closeModal() {
    document.getElementById('studentModal').style.display = 'none';
    studentManager.resetForm();
}

function deleteStudentById(studentId) {
    studentManager.deleteStudent(studentId);
}

function showPointsModal(studentId) {
    const student = studentManager.students.find(s => s.id === studentId);
    if (student) {
        studentManager.currentPointsId = studentId;
        document.getElementById('pointsStudentId').textContent = student.id;
        document.getElementById('pointsStudentName').textContent = student.name;
        document.getElementById('currentPoints').textContent = student.points;
        document.getElementById('pointsModal').style.display = 'block';
    }
}

function closePointsModal() {
    document.getElementById('pointsModal').style.display = 'none';
    studentManager.currentPointsId = null;
}

function adjustPoints(pointsChange) {
    if (studentManager.currentPointsId) {
        studentManager.adjustPoints(studentManager.currentPointsId, pointsChange);
        // 更新当前积分显示
        const student = studentManager.students.find(s => s.id === studentManager.currentPointsId);
        if (student) {
            document.getElementById('currentPoints').textContent = student.points;
        }
    }
}

function adjustCustomPoints() {
    const customPoints = parseInt(document.getElementById('customPoints').value);
    if (isNaN(customPoints)) {
        studentManager.showMessage('请输入有效的积分数值', 'error');
        return;
    }

    if (studentManager.currentPointsId) {
        const student = studentManager.students.find(s => s.id === studentManager.currentPointsId);
        if (student) {
            const newPoints = customPoints;
            student.points = newPoints;
            studentManager.saveStudents();
            studentManager.renderStudents();
            studentManager.updateStats();
            document.getElementById('currentPoints').textContent = newPoints;
            document.getElementById('customPoints').value = '';
            studentManager.showMessage(`积分已设置为：${newPoints}`, 'success');
        }
    }
}

function filterStudents() {
    const query = document.getElementById('searchInput').value;
    studentManager.searchStudents(query);
}

function showImportModal() {
    document.getElementById('importModal').style.display = 'block';
    document.getElementById('importPreview').innerHTML = '';
}

function closeImportModal() {
    document.getElementById('importModal').style.display = 'none';
    document.getElementById('fileInput').value = '';
    document.getElementById('importPreview').innerHTML = '';
}

function handleFileImport() {
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = e.target.result;
            let importData = [];

            if (file.name.endsWith('.csv')) {
                // 处理CSV文件
                importData = parseCSV(data);
            } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
                // 处理Excel文件
                importData = parseExcel(data);
            } else {
                studentManager.showMessage('不支持的文件格式，请上传CSV或Excel文件', 'error');
                return;
            }

            if (importData.length > 0) {
                showImportPreview(importData);
            } else {
                studentManager.showMessage('文件中没有有效数据', 'error');
            }
        } catch (error) {
            console.error('文件解析失败:', error);
            studentManager.showMessage('文件解析失败，请检查文件格式', 'error');
        }
    };

    reader.readAsBinaryString(file);
}

function parseCSV(data) {
    const lines = data.split('\n');
    const result = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line) {
            const columns = line.split(',').map(col => col.trim().replace(/"/g, ''));
            if (columns.length >= 2) {
                result.push({
                    id: columns[0],
                    name: columns[1],
                    points: columns[2] || 0
                });
            }
        }
    }

    return result;
}

function parseExcel(data) {
    try {
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        const result = [];
        for (let i = 0; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (row && row.length >= 2) {
                result.push({
                    id: String(row[0] || '').trim(),
                    name: String(row[1] || '').trim(),
                    points: parseInt(row[2]) || 0
                });
            }
        }

        return result;
    } catch (error) {
        console.error('Excel解析失败:', error);
        throw error;
    }
}

function showImportPreview(data) {
    const preview = document.getElementById('importPreview');
    
    if (data.length === 0) {
        preview.innerHTML = '<p style="color: #a0aec0; text-align: center;">没有数据可预览</p>';
        return;
    }

    const table = `
        <h4>预览数据 (共${data.length}条记录)</h4>
        <table>
            <thead>
                <tr>
                    <th>学号</th>
                    <th>姓名</th>
                    <th>积分</th>
                </tr>
            </thead>
            <tbody>
                ${data.slice(0, 10).map(row => `
                    <tr>
                        <td>${row.id}</td>
                        <td>${row.name}</td>
                        <td>${row.points}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        ${data.length > 10 ? `<p style="color: #a0aec0; text-align: center;">... 还有${data.length - 10}条记录</p>` : ''}
        <div style="margin-top: 20px; text-align: center;">
            <button class="btn btn-primary" onclick="confirmImport()">确认导入</button>
            <button class="btn btn-secondary" onclick="closeImportModal()">取消</button>
        </div>
    `;

    preview.innerHTML = table;
    
    // 保存导入数据到全局变量
    window.importData = data;
}

function confirmImport() {
    if (window.importData) {
        studentManager.importStudents(window.importData);
        closeImportModal();
        window.importData = null;
    }
}

function exportData() {
    studentManager.exportData();
}

// 排序功能
function sortStudents(field) {
    studentManager.sortStudents(field);
}

// 积分清零功能
function clearStudentPoints() {
    if (studentManager.currentPointsId) {
        const student = studentManager.students.find(s => s.id === studentManager.currentPointsId);
        if (student) {
            if (confirm(`确定要将 ${student.name} 的积分清零吗？`)) {
                student.points = 0;
                studentManager.saveStudents();
                studentManager.renderStudents();
                studentManager.updateStats();
                
                // 更新当前积分显示
                document.getElementById('currentPoints').textContent = 0;
                
                // 显示成功消息
                studentManager.showMessage(`${student.name} 的积分已清零`, 'success');
            }
        }
    }
}


// 自定义分数调整功能
function customAdjustPoints(studentId, operation) {
    const inputElement = document.getElementById(`input-${studentId}`);
    const points = parseInt(inputElement.value);
    
    if (isNaN(points) || points === 0) {
        studentManager.showMessage('请输入有效的分数', 'error');
        return;
    }
    
    const student = studentManager.students.find(s => s.id === studentId);
    if (student) {
        let pointsChange = points;
        if (operation === 'subtract') {
            pointsChange = -points;
        }
        
        const newPoints = student.points + pointsChange;
        student.points = newPoints;
        studentManager.saveStudents();
        
        // 更新积分显示
        const pointsElement = document.getElementById(`points-${studentId}`);
        if (pointsElement) {
            pointsElement.textContent = newPoints;
            
            // 添加动画效果
            pointsElement.style.transform = 'scale(1.2)';
            pointsElement.style.color = pointsChange > 0 ? '#48bb78' : '#f56565';
            setTimeout(() => {
                pointsElement.style.transform = 'scale(1)';
                pointsElement.style.color = '#4a5568';
            }, 300);
        }
        
        // 清空输入框
        inputElement.value = '';
        
        // 更新统计信息
        studentManager.updateStats();
        
        // 显示调整提示
        const changeText = pointsChange > 0 ? `+${pointsChange}` : `${pointsChange}`;
        studentManager.showMessage(`${student.name} 积分${changeText}，当前积分：${newPoints}`, 'success');
    }
}

// 处理输入框回车键事件
function handlePointsInputKeypress(event, studentId) {
    if (event.key === 'Enter') {
        const inputElement = document.getElementById(`input-${studentId}`);
        const points = parseInt(inputElement.value);
        
        if (isNaN(points) || points === 0) {
            studentManager.showMessage('请输入有效的分数', 'error');
            return;
        }
        
        // 根据正负数决定是加分还是减分
        if (points > 0) {
            customAdjustPoints(studentId, 'add');
        } else {
            customAdjustPoints(studentId, 'subtract');
        }
    }
}
