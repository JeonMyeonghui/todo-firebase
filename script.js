class SimpleTodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.editingId = null;
        this.initializeElements();
        this.bindEvents();
        this.render();
    }

    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.totalCount = document.getElementById('totalCount');
        this.completedCount = document.getElementById('completedCount');
        this.remainingCount = document.getElementById('remainingCount');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 키보드 단축키
        document.addEventListener('keydown', (e) => {
            // Ctrl + N: 새 할일 추가 (입력 필드에 포커스)
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.todoInput.focus();
            }
            // Escape: 편집 취소
            if (e.key === 'Escape' && this.editingId) {
                this.cancelEdit();
            }
            // Ctrl + A: 모든 할일 선택/해제
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.toggleAllTodos();
            }
        });
    }

    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) {
            alert('할일을 입력해주세요!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.todoInput.value = '';
        this.saveTodos();
        this.render();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            this.editingId = id;
            this.render();
            
            // 편집 모드로 전환 후 입력 필드에 포커스
            setTimeout(() => {
                const editInput = document.querySelector(`[data-id="${id}"] .edit-input`);
                if (editInput) {
                    editInput.focus();
                    editInput.select();
                }
            }, 100);
        }
    }

    saveEdit(id, newText) {
        const todo = this.todos.find(t => t.id === id);
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            this.editingId = null;
            this.saveTodos();
            this.render();
        } else if (!newText.trim()) {
            alert('할일 내용을 입력해주세요!');
        }
    }

    cancelEdit() {
        this.editingId = null;
        this.render();
    }

    deleteTodo(id) {
        if (confirm('정말로 이 할일을 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.render();
        }
    }

    render() {
        if (this.todos.length === 0) {
            this.todoList.innerHTML = '<p style="text-align: center; color: #666;">할일이 없습니다.</p>';
        } else {
            this.todoList.innerHTML = this.todos.map(todo => {
                const isEditing = this.editingId === todo.id;
                return `
                    <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''} 
                               onchange="app.toggleTodo(${todo.id})">
                        <div class="todo-text ${isEditing ? 'editing' : ''}" 
                             onclick="${!isEditing ? `app.editTodo(${todo.id})` : ''}">
                            ${isEditing ? 
                                `<input type="text" class="edit-input" value="${this.escapeHtml(todo.text)}" 
                                        maxlength="100" onkeypress="if(event.key==='Enter') app.saveEdit(${todo.id}, this.value)"
                                        onblur="app.saveEdit(${todo.id}, this.value)">` : 
                                this.escapeHtml(todo.text)
                            }
                        </div>
                        <div class="action-buttons">
                            ${isEditing ? 
                                `<button class="save-btn" onclick="app.saveEdit(${todo.id}, document.querySelector('[data-id=\\'${todo.id}\\'] .edit-input').value)">저장</button>
                                 <button class="cancel-btn" onclick="app.cancelEdit()">취소</button>` :
                                `<button class="edit-btn" onclick="app.editTodo(${todo.id})">수정</button>
                                 <button class="duplicate-btn" onclick="app.duplicateTodo(${todo.id})" style="background: #6f42c1; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; font-size: 12px;">복사</button>
                                 <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">삭제</button>`
                            }
                        </div>
                    </div>
                `;
            }).join('');
        }
        this.updateStats();
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const remaining = total - completed;

        this.totalCount.textContent = `총 ${total}개`;
        this.completedCount.textContent = `완료 ${completed}개`;
        this.remainingCount.textContent = `남은 일 ${remaining}개`;
    }

    toggleAllTodos() {
        const allCompleted = this.todos.every(t => t.completed);
        this.todos.forEach(todo => {
            todo.completed = !allCompleted;
        });
        this.saveTodos();
        this.render();
    }

    clearCompleted() {
        if (confirm('완료된 할일을 모두 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveTodos();
            this.render();
        }
    }

    duplicateTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            const newTodo = {
                id: Date.now(),
                text: todo.text + ' (복사본)',
                completed: false,
                createdAt: new Date().toISOString()
            };
            this.todos.unshift(newTodo);
            this.saveTodos();
            this.render();
        }
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 앱 초기화
const app = new SimpleTodoApp();

