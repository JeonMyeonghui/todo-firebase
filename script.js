class SimpleTodoApp {
    constructor() {
        this.todos = [];
        this.filteredTodos = [];
        this.editingId = null;
        this.db = null; // Firebase Firestore 참조 (나중에 설정)
        this.unsubscribe = null; // 실시간 리스너 구독 해제용
        this.isFirebaseReady = false;
        this.currentSort = 'createdAt-desc';
        this.currentFilter = 'all';
        this.initializeElements();
        this.bindEvents();
        this.waitForFirebase();
    }

    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.todoList = document.getElementById('todoList');
        this.totalCount = document.getElementById('totalCount');
        this.completedCount = document.getElementById('completedCount');
        this.remainingCount = document.getElementById('remainingCount');
        this.connectionStatus = document.getElementById('connectionStatus');
        this.statusText = document.getElementById('statusText');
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

    // Firebase 준비 대기
    waitForFirebase() {
        console.log('⏳ Firebase 연결 대기 중...');
        this.showConnectionStatus('연결 중...', '#ffc107');
        
        // Firebase가 이미 준비된 경우
        if (window.db) {
            this.initializeFirebase();
            return;
        }

        // Firebase 준비 이벤트 대기
        window.addEventListener('firebaseReady', () => {
            console.log('✅ Firebase 준비 완료, 앱 초기화 시작');
            this.initializeFirebase();
        });

        // Firebase 오류 이벤트 처리
        window.addEventListener('firebaseError', (event) => {
            console.error('❌ Firebase 연결 실패:', event.detail);
            this.showConnectionStatus('연결 실패', '#dc3545');
            this.showError('Firebase 연결에 실패했습니다. 페이지를 새로고침해주세요.');
        });

        // 타임아웃 설정 (10초)
        setTimeout(() => {
            if (!this.isFirebaseReady) {
                console.error('❌ Firebase 연결 타임아웃');
                this.showConnectionStatus('연결 타임아웃', '#dc3545');
                this.showError('Firebase 연결 시간이 초과되었습니다. 인터넷 연결을 확인해주세요.');
            }
        }, 10000);
    }

    // Firebase 초기화
    initializeFirebase() {
        this.db = window.db;
        this.isFirebaseReady = true;
        this.showConnectionStatus('연결됨', '#28a745');
        console.log('🔥 Firebase 초기화 완료, 데이터베이스:', this.db);
        this.setupRealtimeListener();
    }

    // 연결 상태 표시
    showConnectionStatus(message, color) {
        if (this.connectionStatus && this.statusText) {
            this.connectionStatus.style.display = 'block';
            this.connectionStatus.style.backgroundColor = color;
            this.connectionStatus.style.color = 'white';
            this.statusText.textContent = `Firebase: ${message}`;
            
            // 연결 성공 시 3초 후 숨기기
            if (color === '#28a745') {
                setTimeout(() => {
                    this.connectionStatus.style.display = 'none';
                }, 3000);
            }
        }
    }

    // Firebase Firestore 실시간 리스너 설정
    async setupRealtimeListener() {
        if (!this.db) {
            console.error('❌ Firestore 데이터베이스가 초기화되지 않았습니다.');
            this.showError('데이터베이스 연결이 실패했습니다.');
            return;
        }

        try {
            console.log('🔄 실시간 리스너 설정 중...');
            this.showLoading(true);
            const { collection, query, orderBy, onSnapshot } = await import("https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js");
            const todosRef = collection(this.db, 'todos');
            const q = query(todosRef, orderBy('createdAt', 'desc'));
            
            // 실시간 리스너 설정
            this.unsubscribe = onSnapshot(q, (snapshot) => {
                console.log('📊 할일 목록 업데이트:', snapshot.docs.length, '개');
                
                // 데이터 변환 및 정리
                this.todos = snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        _id: doc.id,
                        title: data.title || '제목 없음',
                        description: data.description || '',
                        priority: data.priority || 'medium',
                        tags: data.tags || [],
                        completed: data.completed || false,
                        dueDate: data.dueDate || null,
                        createdAt: data.createdAt,
                        updatedAt: data.updatedAt
                    };
                });
                
                console.log('📋 처리된 할일 목록:', this.todos);
                this.applyFiltersAndSort();
                this.render();
                this.updateStats();
                this.showLoading(false);
            }, (error) => {
                console.error('❌ 실시간 리스너 오류:', error);
                this.showError(`데이터베이스 연결 오류: ${error.message}`);
                this.showLoading(false);
            });
            
            console.log('✅ 실시간 리스너 설정 완료');
        } catch (error) {
            console.error('❌ 실시간 리스너 설정 오류:', error);
            this.showError(`데이터베이스 오류: ${error.message}`);
            this.showLoading(false);
        }
    }

    // 데이터 검증 함수
    validateTodoData(todoData) {
        const errors = [];
        
        if (!todoData.title || typeof todoData.title !== 'string') {
            errors.push('제목은 필수입니다.');
        } else if (todoData.title.trim().length === 0) {
            errors.push('제목은 비어있을 수 없습니다.');
        } else if (todoData.title.length > 100) {
            errors.push('제목은 100자 이하여야 합니다.');
        }
        
        if (todoData.priority && !['low', 'medium', 'high'].includes(todoData.priority)) {
            errors.push('우선순위는 low, medium, high 중 하나여야 합니다.');
        }
        
        if (todoData.completed !== undefined && typeof todoData.completed !== 'boolean') {
            errors.push('완료 상태는 true 또는 false여야 합니다.');
        }
        
        if (todoData.tags && !Array.isArray(todoData.tags)) {
            errors.push('태그는 배열이어야 합니다.');
        }
        
        if (todoData.dueDate && !this.isValidDate(todoData.dueDate)) {
            errors.push('마감일이 올바르지 않습니다.');
        }
        
        return errors;
    }

    // 날짜 유효성 검사
    isValidDate(dateString) {
        if (!dateString) return true; // 선택사항이므로 빈 값은 허용
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
    }

    // 데이터 저장 함수 (Firebase Firestore)
    async saveTodoToFirebase(todoData) {
        if (!this.isFirebaseReady || !this.db) {
            throw new Error('Firebase가 준비되지 않았습니다.');
        }

        // 데이터 검증
        const validationErrors = this.validateTodoData(todoData);
        if (validationErrors.length > 0) {
            throw new Error('데이터 검증 실패: ' + validationErrors.join(', '));
        }

        try {
            const { collection, addDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js");
            const todosRef = collection(this.db, 'todos');
            
            const dataToSave = {
                title: todoData.title.trim(),
                description: todoData.description || '',
                priority: todoData.priority || 'medium',
                tags: todoData.tags || [],
                completed: todoData.completed || false,
                dueDate: todoData.dueDate || null,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

            const docRef = await addDoc(todosRef, dataToSave);
            console.log('✅ 할일 저장 성공:', docRef.id);
            return docRef.id;
        } catch (error) {
            console.error('❌ 할일 저장 실패:', error);
            throw error;
        }
    }

    // 데이터 업데이트 함수 (Firebase Firestore)
    async updateTodoInFirebase(todoId, updateData) {
        if (!this.isFirebaseReady || !this.db) {
            throw new Error('Firebase가 준비되지 않았습니다.');
        }

        if (!todoId || typeof todoId !== 'string') {
            throw new Error('유효하지 않은 할일 ID입니다.');
        }

        // 업데이트할 데이터 검증
        if (updateData.title !== undefined) {
            if (typeof updateData.title !== 'string' || updateData.title.trim().length === 0) {
                throw new Error('제목은 비어있을 수 없습니다.');
            }
            if (updateData.title.length > 100) {
                throw new Error('제목은 100자 이하여야 합니다.');
            }
        }

        if (updateData.priority !== undefined && !['low', 'medium', 'high'].includes(updateData.priority)) {
            throw new Error('우선순위는 low, medium, high 중 하나여야 합니다.');
        }

        if (updateData.completed !== undefined && typeof updateData.completed !== 'boolean') {
            throw new Error('완료 상태는 true 또는 false여야 합니다.');
        }

        try {
            const { doc, updateDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js");
            const todoRef = doc(this.db, 'todos', todoId);
            
            const dataToUpdate = {
                ...updateData,
                updatedAt: serverTimestamp()
            };

            // 제목이 있는 경우 trim 처리
            if (dataToUpdate.title) {
                dataToUpdate.title = dataToUpdate.title.trim();
            }

            await updateDoc(todoRef, dataToUpdate);
            console.log('✅ 할일 업데이트 성공:', todoId);
        } catch (error) {
            console.error('❌ 할일 업데이트 실패:', error);
            throw error;
        }
    }

    // 데이터 삭제 함수 (Firebase Firestore)
    async deleteTodoFromFirebase(todoId) {
        if (!this.isFirebaseReady || !this.db) {
            throw new Error('Firebase가 준비되지 않았습니다.');
        }

        if (!todoId || typeof todoId !== 'string') {
            throw new Error('유효하지 않은 할일 ID입니다.');
        }

        try {
            const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js");
            const todoRef = doc(this.db, 'todos', todoId);
            
            await deleteDoc(todoRef);
            console.log('✅ 할일 삭제 성공:', todoId);
        } catch (error) {
            console.error('❌ 할일 삭제 실패:', error);
            throw error;
        }
    }

    // 여러 데이터 일괄 삭제 함수
    async deleteMultipleTodosFromFirebase(todoIds) {
        if (!this.isFirebaseReady || !this.db) {
            throw new Error('Firebase가 준비되지 않았습니다.');
        }

        if (!Array.isArray(todoIds) || todoIds.length === 0) {
            throw new Error('삭제할 할일 ID 목록이 비어있습니다.');
        }

        // 모든 ID가 유효한지 검증
        const invalidIds = todoIds.filter(id => !id || typeof id !== 'string');
        if (invalidIds.length > 0) {
            throw new Error('유효하지 않은 할일 ID가 포함되어 있습니다.');
        }

        try {
            const { writeBatch, doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js");
            const batch = writeBatch(this.db);
            
            todoIds.forEach(todoId => {
                const todoRef = doc(this.db, 'todos', todoId);
                batch.delete(todoRef);
            });

            await batch.commit();
            console.log('✅ 여러 할일 삭제 성공:', todoIds.length, '개');
        } catch (error) {
            console.error('❌ 여러 할일 삭제 실패:', error);
            throw error;
        }
    }

    // 컴포넌트 정리 (페이지 언로드 시 리스너 해제)
    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }


    showLoading(show) {
        const loadingElement = document.getElementById('loading');
        if (loadingElement) {
            loadingElement.style.display = show ? 'block' : 'none';
        }
    }

    showError(message) {
        // 더 나은 오류 표시를 위한 토스트 스타일 알림
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #dc3545;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            max-width: 400px;
            font-family: Arial, sans-serif;
            font-size: 14px;
            animation: slideIn 0.3s ease-out;
        `;
        
        // CSS 애니메이션 추가
        if (!document.getElementById('error-animation-style')) {
            const style = document.createElement('style');
            style.id = 'error-animation-style';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
        
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        
        // 5초 후 자동 제거
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
        
        // 클릭으로 제거 가능
        errorDiv.addEventListener('click', () => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        });
    }

    showSuccess(message) {
        // 성공 메시지 표시
        const successDiv = document.createElement('div');
        successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            max-width: 400px;
            font-family: Arial, sans-serif;
            font-size: 14px;
            animation: slideIn 0.3s ease-out;
        `;
        
        successDiv.textContent = message;
        document.body.appendChild(successDiv);
        
        // 3초 후 자동 제거
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.parentNode.removeChild(successDiv);
            }
        }, 3000);
    }

    async addTodo() {
        if (!this.isFirebaseReady) {
            this.showError('Firebase가 아직 준비되지 않았습니다. 잠시 후 다시 시도해주세요.');
            return;
        }

        const text = this.todoInput.value.trim();
        if (!text) {
            this.showError('할일을 입력해주세요!');
            this.todoInput.focus();
            return;
        }

        if (text.length > 100) {
            this.showError('할일은 100자 이하로 입력해주세요!');
            this.todoInput.focus();
            return;
        }

        try {
            console.log('📝 할일 추가 시도:', text);
            
            const todoData = {
                title: text,
                description: '',
                priority: this.prioritySelect.value,
                tags: [],
                completed: false,
                dueDate: this.dueDateInput.value || null
            };

            await this.saveTodoToFirebase(todoData);
            console.log('✅ 할일 추가 성공');
            this.showSuccess('할일이 성공적으로 추가되었습니다!');
            this.todoInput.value = '';
            this.dueDateInput.value = '';
            // 실시간 리스너가 자동으로 UI를 업데이트하므로 별도 로드 불필요
        } catch (error) {
            console.error('❌ 할일 추가 오류:', error);
            this.showError(`할일 추가 오류: ${error.message}`);
        }
    }

    async toggleTodo(id) {
        try {
            const todo = this.todos.find(t => t._id === id);
            if (!todo) return;

            await this.updateTodoInFirebase(id, {
                completed: !todo.completed
            });

            this.showSuccess(todo.completed ? '할일이 미완료로 변경되었습니다.' : '할일이 완료되었습니다!');
            // 실시간 리스너가 자동으로 UI를 업데이트
        } catch (error) {
            console.error('할일 토글 오류:', error);
            this.showError(`할일 토글 오류: ${error.message}`);
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t._id === id);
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

    async saveEdit(id, newText) {
        if (!newText.trim()) {
            this.showError('할일 내용을 입력해주세요!');
            return;
        }

        if (newText.trim().length > 100) {
            this.showError('할일은 100자 이하로 입력해주세요!');
            return;
        }

        try {
            await this.updateTodoInFirebase(id, {
                title: newText.trim()
            });

            this.editingId = null;
            this.showSuccess('할일이 성공적으로 수정되었습니다!');
            // 실시간 리스너가 자동으로 UI를 업데이트
        } catch (error) {
            console.error('할일 수정 오류:', error);
            this.showError(`할일 수정 오류: ${error.message}`);
        }
    }

    cancelEdit() {
        this.editingId = null;
        this.render();
    }

    async deleteTodo(id) {
        if (confirm('정말로 이 할일을 삭제하시겠습니까?')) {
            try {
                await this.deleteTodoFromFirebase(id);
                this.showSuccess('할일이 성공적으로 삭제되었습니다.');
                // 실시간 리스너가 자동으로 UI를 업데이트
            } catch (error) {
                console.error('할일 삭제 오류:', error);
                this.showError(`할일 삭제 오류: ${error.message}`);
            }
        }
    }

    render() {
        console.log('🎨 렌더링 시작, 할일 개수:', this.filteredTodos.length);
        
        if (this.filteredTodos.length === 0) {
            this.todoList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #666; background: #f8f9fa; border-radius: 8px; margin: 20px 0;">
                    <div style="font-size: 48px; margin-bottom: 15px;">📝</div>
                    <h3 style="margin: 0 0 10px 0; color: #495057;">할일이 없습니다</h3>
                    <p style="font-size: 14px; margin: 0; color: #6c757d;">위의 입력창에서 새 할일을 추가해보세요!</p>
                </div>
            `;
        } else {
            this.todoList.innerHTML = this.filteredTodos.map(todo => {
                const isEditing = this.editingId === todo._id;
                const priorityClass = todo.priority === 'high' ? 'priority-high' : 
                                    todo.priority === 'low' ? 'priority-low' : 'priority-medium';
                const priorityText = todo.priority === 'high' ? '높음' : 
                                   todo.priority === 'low' ? '낮음' : '보통';
                
                // 생성 시간 포맷팅
                const createdAt = todo.createdAt ? this.formatDate(todo.createdAt) : '시간 정보 없음';
                
                // 마감일 포맷팅
                const dueDate = todo.dueDate ? this.formatDate(new Date(todo.dueDate)) : null;
                const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date() && !todo.completed;
                
                return `
                    <div class="todo-item ${todo.completed ? 'completed' : ''} ${priorityClass}" data-id="${todo._id}">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''} 
                               onchange="app.toggleTodo('${todo._id}')">
                        <div class="todo-content">
                            <div class="todo-text ${isEditing ? 'editing' : ''}" 
                                 onclick="${!isEditing ? `app.editTodo('${todo._id}')` : ''}">
                                ${isEditing ? 
                                    `<input type="text" class="edit-input" value="${this.escapeHtml(todo.title)}" 
                                            maxlength="100" onkeypress="if(event.key==='Enter') app.saveEdit('${todo._id}', this.value)"
                                            onblur="app.saveEdit('${todo._id}', this.value)">` : 
                                    `<span class="todo-title">${this.escapeHtml(todo.title)}</span>`
                                }
                            </div>
                            <div class="todo-meta">
                                <span class="priority-badge ${priorityClass}">${priorityText}</span>
                                <span class="created-at">${createdAt}</span>
                                ${dueDate ? `<span class="due-date ${isOverdue ? 'overdue' : ''}">마감: ${dueDate}</span>` : ''}
                            </div>
                        </div>
                        <div class="action-buttons">
                            ${isEditing ? 
                                `<button class="save-btn" onclick="app.saveEdit('${todo._id}', document.querySelector('[data-id=\\'${todo._id}\\'] .edit-input').value)">저장</button>
                                 <button class="cancel-btn" onclick="app.cancelEdit()">취소</button>` :
                                `<button class="edit-btn" onclick="app.editTodo('${todo._id}')">수정</button>
                                 <button class="duplicate-btn" onclick="app.duplicateTodo('${todo._id}')">복사</button>
                                 <button class="delete-btn" onclick="app.deleteTodo('${todo._id}')">삭제</button>`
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
        const overdue = this.todos.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && !t.completed).length;

        this.totalCount.textContent = `총 ${total}개`;
        this.completedCount.textContent = `완료 ${completed}개`;
        this.remainingCount.textContent = `남은 일 ${remaining}개${overdue > 0 ? ` (지남 ${overdue}개)` : ''}`;
    }

    async toggleAllTodos() {
        try {
            const { writeBatch, doc, updateDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js");
            const batch = writeBatch(this.db);
            
            const pendingTodos = this.todos.filter(t => !t.completed);
            const shouldComplete = pendingTodos.length > 0;
            
            // 모든 할일을 한 번에 업데이트
            for (const todo of this.todos) {
                const todoRef = doc(this.db, 'todos', todo._id);
                batch.update(todoRef, {
                    completed: shouldComplete,
                    updatedAt: serverTimestamp()
                });
            }
            
            await batch.commit();
            console.log('✅ 전체 할일 토글 성공');
            // 실시간 리스너가 자동으로 UI를 업데이트
        } catch (error) {
            console.error('전체 토글 오류:', error);
            this.showError(`전체 토글 오류: ${error.message}`);
        }
    }

    async clearCompleted() {
        if (confirm('완료된 할일을 모두 삭제하시겠습니까?')) {
            try {
                const completedTodos = this.todos.filter(t => t.completed);
                const completedIds = completedTodos.map(t => t._id);
                
                if (completedIds.length > 0) {
                    await this.deleteMultipleTodosFromFirebase(completedIds);
                    console.log('✅ 완료된 할일 삭제 성공:', completedIds.length, '개');
                }
                // 실시간 리스너가 자동으로 UI를 업데이트
            } catch (error) {
                console.error('완료된 할일 삭제 오류:', error);
                this.showError(`완료된 할일 삭제 오류: ${error.message}`);
            }
        }
    }

    async duplicateTodo(id) {
        const todo = this.todos.find(t => t._id === id);
        if (todo) {
            try {
                const duplicateData = {
                    title: todo.title + ' (복사본)',
                    description: todo.description || '',
                    priority: todo.priority || 'medium',
                    tags: todo.tags || [],
                    completed: false,
                    dueDate: todo.dueDate || null
                };

                await this.saveTodoToFirebase(duplicateData);
                console.log('✅ 할일 복사 성공');
                // 실시간 리스너가 자동으로 UI를 업데이트
            } catch (error) {
                console.error('할일 복사 오류:', error);
                this.showError(`할일 복사 오류: ${error.message}`);
            }
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 필터링 및 정렬 적용
    applyFiltersAndSort() {
        // 필터링
        this.filteredTodos = this.todos.filter(todo => {
            switch (this.currentFilter) {
                case 'pending':
                    return !todo.completed;
                case 'completed':
                    return todo.completed;
                case 'overdue':
                    return todo.dueDate && new Date(todo.dueDate) < new Date() && !todo.completed;
                case 'due-today':
                    if (!todo.dueDate) return false;
                    const today = new Date();
                    const dueDate = new Date(todo.dueDate);
                    return dueDate.toDateString() === today.toDateString();
                case 'due-tomorrow':
                    if (!todo.dueDate) return false;
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    const dueDate2 = new Date(todo.dueDate);
                    return dueDate2.toDateString() === tomorrow.toDateString();
                default:
                    return true;
            }
        });

        // 정렬
        this.filteredTodos.sort((a, b) => {
            switch (this.currentSort) {
                case 'createdAt-desc':
                    return this.compareTimestamps(b.createdAt, a.createdAt);
                case 'createdAt-asc':
                    return this.compareTimestamps(a.createdAt, b.createdAt);
                case 'dueDate-asc':
                    return this.compareDueDates(a.dueDate, b.dueDate);
                case 'dueDate-desc':
                    return this.compareDueDates(b.dueDate, a.dueDate);
                case 'priority-desc':
                    return this.comparePriorities(b.priority, a.priority);
                case 'priority-asc':
                    return this.comparePriorities(a.priority, b.priority);
                default:
                    return 0;
            }
        });
    }

    // 타임스탬프 비교
    compareTimestamps(a, b) {
        if (!a && !b) return 0;
        if (!a) return 1;
        if (!b) return -1;
        
        const dateA = a.toDate ? a.toDate() : new Date(a);
        const dateB = b.toDate ? b.toDate() : new Date(b);
        return dateA - dateB;
    }

    // 마감일 비교
    compareDueDates(a, b) {
        if (!a && !b) return 0;
        if (!a) return 1;
        if (!b) return -1;
        
        const dateA = new Date(a);
        const dateB = new Date(b);
        return dateA - dateB;
    }

    // 우선순위 비교
    comparePriorities(a, b) {
        const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
        return (priorityOrder[a] || 0) - (priorityOrder[b] || 0);
    }

    // 정렬 변경
    sortTodos() {
        const sortSelect = document.getElementById('sortSelect');
        this.currentSort = sortSelect.value;
        this.applyFiltersAndSort();
        this.render();
    }

    // 필터 변경
    filterTodos() {
        const filterSelect = document.getElementById('filterSelect');
        this.currentFilter = filterSelect.value;
        this.applyFiltersAndSort();
        this.render();
    }

    // 날짜 포맷팅 함수
    formatDate(timestamp) {
        if (!timestamp) return '시간 정보 없음';
        
        try {
            // Firestore Timestamp 객체인 경우
            if (timestamp.toDate) {
                const date = timestamp.toDate();
                return date.toLocaleString('ko-KR', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            }
            
            // 일반 Date 객체인 경우
            if (timestamp instanceof Date) {
                return timestamp.toLocaleString('ko-KR', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            }
            
            // 숫자 타임스탬프인 경우
            if (typeof timestamp === 'number') {
                const date = new Date(timestamp);
                return date.toLocaleString('ko-KR', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            }
            
            return '시간 정보 없음';
        } catch (error) {
            console.error('날짜 포맷팅 오류:', error);
            return '시간 정보 없음';
        }
    }
}

// 앱 초기화
const app = new SimpleTodoApp();

// 페이지 언로드 시 리스너 정리
window.addEventListener('beforeunload', () => {
    if (app && app.destroy) {
        app.destroy();
    }
});

