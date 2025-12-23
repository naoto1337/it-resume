document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const resumesList = document.getElementById('resumesList');
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const addResumeBtn = document.getElementById('addResumeBtn');
    const resumeModal = document.getElementById('resumeModal');
    const viewModal = document.getElementById('viewModal');
    const resumeForm = document.getElementById('resumeForm');
    const noResumesMessage = document.getElementById('noResumesMessage');
    const totalResumesEl = document.getElementById('totalResumes');
    const activeResumesEl = document.getElementById('activeResumes');
    
    // Элементы для фото
    const photoInput = document.getElementById('photo');
    const selectPhotoBtn = document.getElementById('selectPhotoBtn');
    const removePhotoBtn = document.getElementById('removePhotoBtn');
    const photoPreview = document.getElementById('photoPreview');
    
    // Текущее редактируемое резюме
    let currentEditId = null;
    let currentViewId = null;
    let currentPhotoData = null;
    
    // Категории с русскими названиями
    const categoryNames = {
        'frontend': 'Frontend разработчик',
        'backend': 'Backend разработчик',
        'fullstack': 'Fullstack разработчик',
        'devops': 'DevOps инженер',
        'data': 'Data Scientist',
        'mobile': 'Mobile разработчик',
        'qa': 'QA инженер'
    };
    
    // Статусы с русскими названиями
    const statusNames = {
        'active': 'Активно ищу работу',
        'passive': 'Рассматриваю предложения',
        'hired': 'Нанят'
    };
    
    // Инициализация
    loadResumes();
    setupPhotoUpload();
    
    // Настройка загрузки фото
    function setupPhotoUpload() {
        selectPhotoBtn.addEventListener('click', () => {
            photoInput.click();
        });
        
        removePhotoBtn.addEventListener('click', () => {
            currentPhotoData = null;
            photoPreview.innerHTML = '<i class="fas fa-user-circle"></i><span>Фото не выбрано</span>';
            removePhotoBtn.style.display = 'none';
        });
        
        photoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                // Проверка размера файла (2MB максимум)
                if (file.size > 2 * 1024 * 1024) {
                    alert('Файл слишком большой. Максимальный размер: 2MB.');
                    return;
                }
                
                // Проверка типа файла
                if (!file.type.match('image.*')) {
                    alert('Пожалуйста, выберите изображение.');
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = function(e) {
                    currentPhotoData = e.target.result;
                    photoPreview.innerHTML = `<img src="${currentPhotoData}" alt="Предпросмотр фото">`;
                    removePhotoBtn.style.display = 'flex';
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    // События поиска и фильтрации
    searchInput.addEventListener('input', filterResumes);
    categoryFilter.addEventListener('change', filterResumes);
    
    // Кнопка добавления резюме
    addResumeBtn.addEventListener('click', () => {
        currentEditId = null;
        currentPhotoData = null;
        document.getElementById('modalTitle').textContent = 'Добавить новое резюме';
        resetForm();
        resumeModal.style.display = 'flex';
    });
    
    // Закрытие модальных окон
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            resumeModal.style.display = 'none';
        });
    });
    
    document.querySelector('.close-view-modal').addEventListener('click', () => {
        viewModal.style.display = 'none';
    });
    
    // Закрытие по клику вне окна
    window.addEventListener('click', (e) => {
        if (e.target === resumeModal) resumeModal.style.display = 'none';
        if (e.target === viewModal) viewModal.style.display = 'none';
    });
    
    // Обработка формы
    resumeForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveResume();
    });
    
    // Функция загрузки резюме
    function loadResumes() {
        const resumes = getResumesFromStorage();
        displayResumes(resumes);
        updateStats(resumes);
    }
    
    // Функция отображения резюме
    function displayResumes(resumes) {
        resumesList.innerHTML = '';
        
        if (resumes.length === 0) {
            noResumesMessage.style.display = 'block';
            return;
        }
        
        noResumesMessage.style.display = 'none';
        
        resumes.forEach(resume => {
            const resumeCard = createResumeCard(resume);
            resumesList.appendChild(resumeCard);
        });
    }
    
    // Создание карточки резюме
    function createResumeCard(resume) {
        const card = document.createElement('div');
        card.className = 'resume-card';
        card.dataset.id = resume.id;
        card.dataset.category = resume.category;
        
        // Форматирование навыков
        const skillsArray = resume.skills.split(',').map(skill => skill.trim());
        const skillsHtml = skillsArray.slice(0, 5).map(skill => 
            `<span class="skill-tag">${skill}</span>`
        ).join('');
        
        // Определение класса статуса
        const statusClass = `status-${resume.status}`;
        
        // Ссылка на резюме, если есть
        let resumeLinkHtml = '';
        if (resume.resumeLink) {
            resumeLinkHtml = `
                <a href="${resume.resumeLink}" target="_blank" class="resume-link">
                    <i class="fas fa-external-link-alt"></i> Резюме
                </a>
            `;
        }
        
        card.innerHTML = `
            <div class="resume-header">
                <div class="resume-photo">
                    ${resume.photo ? `<img src="${resume.photo}" alt="${resume.name}">` : '<i class="fas fa-user-circle"></i>'}
                </div>
                <div class="resume-info">
                    <div class="resume-title">
                        <h3>${resume.name}</h3>
                        <span class="category-badge">${categoryNames[resume.category]}</span>
                    </div>
                    <div class="resume-age">${resume.age} лет</div>
                    <div class="resume-email">
                        <i class="fas fa-envelope"></i> ${resume.email}
                    </div>
                </div>
            </div>
            <div class="resume-body">
                <div class="resume-skills">
                    <p><strong>Навыки:</strong></p>
                    <div class="skills-container">
                        ${skillsHtml}
                        ${skillsArray.length > 5 ? '<span class="skill-tag">...</span>' : ''}
                    </div>
                </div>
                <p><strong>Образование:</strong> ${resume.education}</p>
                <p><strong>Опыт:</strong> ${resume.experience} лет</p>
                ${resume.description ? `<p><strong>О себе:</strong> ${truncateText(resume.description, 100)}</p>` : ''}
                <div class="resume-extra">
                    ${resumeLinkHtml}
                    <span class="status-badge ${statusClass}">${statusNames[resume.status]}</span>
                </div>
            </div>
            <div class="resume-footer">
                <button class="btn-view view-resume-btn">Подробнее</button>
            </div>
        `;
        
        // Добавляем обработчик для кнопки просмотра
        card.querySelector('.view-resume-btn').addEventListener('click', () => {
            viewResume(resume.id);
        });
        
        return card;
    }
    
    // Функция для обрезки текста
    function truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
    
    // Просмотр резюме
    function viewResume(id) {
        const resumes = getResumesFromStorage();
        const resume = resumes.find(r => r.id === id);
        
        if (!resume) return;
        
        currentViewId = id;
        
        // Устанавливаем фото
        const viewPhoto = document.getElementById('viewPhoto');
        if (resume.photo) {
            viewPhoto.innerHTML = `<img src="${resume.photo}" alt="${resume.name}">`;
        } else {
            viewPhoto.innerHTML = '<i class="fas fa-user-circle"></i>';
        }
        
        // Заполняем данные в модальном окне
        document.getElementById('viewName').textContent = resume.name;
        document.getElementById('viewAge').textContent = `${resume.age} лет`;
        document.getElementById('viewCategory').textContent = categoryNames[resume.category];
        document.getElementById('viewCategory').className = `category-badge ${resume.category}`;
        document.getElementById('viewExperience').textContent = `${resume.experience} лет`;
        document.getElementById('viewSkills').textContent = resume.skills;
        document.getElementById('viewEducation').textContent = resume.education;
        document.getElementById('viewDescription').textContent = resume.description || 'Не указано';
        document.getElementById('viewSalary').textContent = resume.salary ? '$' + resume.salary : 'Не указана';
        document.getElementById('viewEmail').textContent = resume.email;
        
        // Ссылка на резюме
        const resumeLinkItem = document.getElementById('resumeLinkItem');
        const viewResumeLink = document.getElementById('viewResumeLink');
        if (resume.resumeLink) {
            resumeLinkItem.style.display = 'flex';
            viewResumeLink.href = resume.resumeLink;
            viewResumeLink.textContent = resume.resumeLink.length > 50 ? 
                resume.resumeLink.substring(0, 50) + '...' : resume.resumeLink;
        } else {
            resumeLinkItem.style.display = 'none';
        }
        
        const statusEl = document.getElementById('viewStatus');
        statusEl.textContent = statusNames[resume.status];
        statusEl.className = `status-badge status-${resume.status}`;
        
        document.getElementById('viewDate').textContent = new Date(resume.date).toLocaleDateString('ru-RU');
        
        // Настройка кнопок
        document.getElementById('editResumeBtn').onclick = () => {
            viewModal.style.display = 'none';
            editResume(id);
        };
        
        document.getElementById('deleteResumeBtn').onclick = () => {
            if (confirm('Вы уверены, что хотите удалить это резюме?')) {
                deleteResume(id);
                viewModal.style.display = 'none';
            }
        };
        
        viewModal.style.display = 'flex';
    }
    
    // Редактирование резюме
    function editResume(id) {
        const resumes = getResumesFromStorage();
        const resume = resumes.find(r => r.id === id);
        
        if (!resume) return;
        
        currentEditId = id;
        currentPhotoData = resume.photo || null;
        
        document.getElementById('modalTitle').textContent = 'Редактировать резюме';
        
        // Заполняем форму
        document.getElementById('name').value = resume.name;
        document.getElementById('category').value = resume.category;
        document.getElementById('experience').value = resume.experience;
        document.getElementById('age').value = resume.age;
        document.getElementById('education').value = resume.education;
        document.getElementById('skills').value = resume.skills;
        document.getElementById('resumeLink').value = resume.resumeLink || '';
        document.getElementById('description').value = resume.description || '';
        document.getElementById('salary').value = resume.salary || '';
        document.getElementById('email').value = resume.email;
        document.getElementById('status').value = resume.status;
        
        // Устанавливаем фото предпросмотр
        if (resume.photo) {
            photoPreview.innerHTML = `<img src="${resume.photo}" alt="Предпросмотр фото">`;
            removePhotoBtn.style.display = 'flex';
        } else {
            photoPreview.innerHTML = '<i class="fas fa-user-circle"></i><span>Фото не выбрано</span>';
            removePhotoBtn.style.display = 'none';
        }
        
        resumeModal.style.display = 'flex';
    }
    
    // Сохранение резюме
    function saveResume() {
        const resume = {
            id: currentEditId || Date.now().toString(),
            name: document.getElementById('name').value.trim(),
            category: document.getElementById('category').value,
            experience: parseInt(document.getElementById('experience').value),
            age: parseInt(document.getElementById('age').value),
            education: document.getElementById('education').value.trim(),
            skills: document.getElementById('skills').value.trim(),
            resumeLink: document.getElementById('resumeLink').value.trim() || null,
            description: document.getElementById('description').value.trim() || null,
            salary: document.getElementById('salary').value ? parseInt(document.getElementById('salary').value) : null,
            email: document.getElementById('email').value.trim(),
            status: document.getElementById('status').value,
            photo: currentPhotoData,
            date: currentEditId ? new Date().toISOString() : new Date().toISOString()
        };
        
        let resumes = getResumesFromStorage();
        
        if (currentEditId) {
            // Обновляем существующее резюме
            const index = resumes.findIndex(r => r.id === currentEditId);
            if (index !== -1) {
                // Сохраняем старую дату создания
                resume.date = resumes[index].date;
                resumes[index] = resume;
            }
        } else {
            // Добавляем новое резюме
            resumes.push(resume);
        }
        
        saveResumesToStorage(resumes);
        loadResumes();
        
        resumeModal.style.display = 'none';
        resetForm();
        
        alert(currentEditId ? 'Резюме обновлено!' : 'Резюме добавлено!');
    }
    
    // Удаление резюме
    function deleteResume(id) {
        let resumes = getResumesFromStorage();
        resumes = resumes.filter(r => r.id !== id);
        saveResumesToStorage(resumes);
        loadResumes();
    }
    
    // Фильтрация резюме
    function filterResumes() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedCategory = categoryFilter.value;
        
        let resumes = getResumesFromStorage();
        
        // Применяем фильтры
        let filtered = resumes.filter(resume => {
            const matchesSearch = searchTerm === '' || 
                resume.name.toLowerCase().includes(searchTerm) ||
                resume.skills.toLowerCase().includes(searchTerm) ||
                resume.description?.toLowerCase().includes(searchTerm) ||
                resume.education.toLowerCase().includes(searchTerm);
            
            const matchesCategory = selectedCategory === 'all' || resume.category === selectedCategory;
            
            return matchesSearch && matchesCategory;
        });
        
        displayResumes(filtered);
        updateStats(filtered);
    }
    
    // Обновление статистики
    function updateStats(resumes) {
        totalResumesEl.textContent = resumes.length;
        
        const activeCount = resumes.filter(r => r.status === 'active').length;
        activeResumesEl.textContent = activeCount;
    }
    
    // Сброс формы
    function resetForm() {
        resumeForm.reset();
        currentEditId = null;
        currentPhotoData = null;
        photoPreview.innerHTML = '<i class="fas fa-user-circle"></i><span>Фото не выбрано</span>';
        removePhotoBtn.style.display = 'none';
        photoInput.value = '';
    }
    
    // Работа с localStorage
    function getResumesFromStorage() {
        const resumesJSON = localStorage.getItem('itResumes');
        if (!resumesJSON) {
            // Создаем тестовые данные при первом запуске
            const sampleResumes = createSampleResumes();
            saveResumesToStorage(sampleResumes);
            return sampleResumes;
        }
        return JSON.parse(resumesJSON);
    }
    
    function saveResumesToStorage(resumes) {
        localStorage.setItem('itResumes', JSON.stringify(resumes));
    }
    
    // Создание тестовых данных
    function createSampleResumes() {
        return [
            {
                id: '1',
                name: 'Иванов Алексей Петрович',
                category: 'frontend',
                experience: 3,
                age: 28,
                skills: 'JavaScript, React, Redux, TypeScript, HTML5, CSS3, Webpack',
                education: 'МГТУ им. Баумана, Компьютерные науки',
                resumeLink: 'https://linkedin.com/in/alexey-ivanov',
                description: 'Frontend разработчик с 3-летним опытом создания SPA приложений на React. Участвовал в разработке крупного интернет-магазина. Знаю современный стек фронтенд технологий.',
                salary: 1500,
                email: 'alexey.ivanov@example.com',
                status: 'active',
                photo: null,
                date: '2024-01-15T10:30:00Z'
            },
            {
                id: '2',
                name: 'Смирнова Мария Сергеевна',
                category: 'data',
                experience: 5,
                age: 32,
                skills: 'Python, Pandas, NumPy, Scikit-learn, TensorFlow, SQL, Data Visualization',
                education: 'МГУ, Факультет вычислительной математики и кибернетики',
                resumeLink: 'https://github.com/maria-smirnova',
                description: 'Специалист по машинному обучению и анализу данных с 5-летним опытом. Работала в fintech проектах, создавала модели для прогнозирования и классификации.',
                salary: 2500,
                email: 'maria.smirnova@example.com',
                status: 'passive',
                photo: null,
                date: '2024-01-20T14:45:00Z'
            },
            {
                id: '3',
                name: 'Петров Дмитрий Игоревич',
                category: 'backend',
                experience: 7,
                age: 35,
                skills: 'Java, Spring Boot, Hibernate, PostgreSQL, Docker, Kubernetes, AWS',
                education: 'СПбГУ, Прикладная математика',
                resumeLink: 'https://drive.google.com/file/d/example',
                description: 'Senior Java разработчик с 7-летним опытом. Специализируюсь на архитектуре микросервисов и облачных технологиях. Имею опыт работы с высоконагруженными системами.',
                salary: 3500,
                email: 'dmitry.petrov@example.com',
                status: 'active',
                photo: null,
                date: '2024-01-25T09:15:00Z'
            }
        ];
    }
});