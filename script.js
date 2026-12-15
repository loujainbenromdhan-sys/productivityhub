document.addEventListener('DOMContentLoaded', function() {
    // 1. Horloge en temps réel (Dashboard)
    if (document.getElementById('live-clock')) {
        function updateClock() {
            const now = new Date();
            document.getElementById('live-clock').textContent = now.toLocaleTimeString('fr-FR');
            document.getElementById('live-date').textContent = now.toLocaleDateString('fr-FR', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            });
        }
        setInterval(updateClock, 1000);
        updateClock();

        const quotes = [
            "La productivité est la clé du succès. - Confucius",
            "Planifiez votre travail, travaillez votre plan. - Proverbe",
            "Petits pas chaque jour mènent à de grands résultats. - Inconnu",
            "Le temps perdu ne se rattrape jamais. - Proverbe français",
            "Faites de chaque jour votre chef-d'œuvre. - John Wooden"
        ];
        const quoteEl = document.getElementById('daily-quote');
        if (quoteEl) quoteEl.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    }

    // 2. Mode Sombre (appliqué globalement)
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    if (darkModeToggle) {
        darkModeToggle.checked = savedDarkMode;
        if (savedDarkMode) document.body.classList.add('dark-mode');
        darkModeToggle.addEventListener('change', function() {
            document.body.classList.toggle('dark-mode', this.checked);
            localStorage.setItem('darkMode', this.checked);
        });
    } else {
        if (savedDarkMode) document.body.classList.add('dark-mode');
    }

    // 3. To-Do List
    if (document.getElementById('task-list')) {
        const taskList = document.getElementById('task-list');
        const newTaskInput = document.getElementById('new-task');
        const addTaskBtn = document.getElementById('add-task');
        const clearCompletedBtn = document.getElementById('clear-completed');
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

        function renderTasks() {
            taskList.innerHTML = '';
            tasks.forEach((task, index) => {
                const li = document.createElement('li');
                li.className = `list-group-item d-flex justify-content-between align-items-center ${task.completed ? 'text-decoration-line-through text-muted' : ''}`;
                li.innerHTML = `
                    <div class="form-check mb-0">
                        <input class="form-check-input task-checkbox" type="checkbox" ${task.completed ? 'checked' : ''} data-index="${index}">
                        <label class="form-check-label">${task.text}</label>
                    </div>
                    <button class="btn btn-sm btn-danger delete-task" data-index="${index}">
                        <i class="bi bi-trash"></i>
                    </button>
                `;
                taskList.appendChild(li);
            });
            localStorage.setItem('tasks', JSON.stringify(tasks));
        }

        addTaskBtn.addEventListener('click', () => {
            const text = newTaskInput.value.trim();
            if (text) {
                tasks.push({ text, completed: false });
                newTaskInput.value = '';
                renderTasks();
            }
        });
        newTaskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTaskBtn.click(); });
        
        taskList.addEventListener('click', (e) => {
            if (e.target.classList.contains('task-checkbox')) {
                tasks[e.target.dataset.index].completed = e.target.checked;
                renderTasks();
            }
            if (e.target.classList.contains('delete-task') || e.target.closest('.delete-task')) {
                const index = e.target.closest('.delete-task').dataset.index;
                tasks.splice(index, 1);
                renderTasks();
            }
        });
        clearCompletedBtn.addEventListener('click', () => {
            tasks = tasks.filter(task => !task.completed);
            renderTasks();
        });
        renderTasks();
    }

    // 4. Pomodoro Timer
    if (document.getElementById('timer-display')) {
        let timer;
        let timeLeft = 25 * 60;
        const display = document.getElementById('timer-display');
        const progress = document.getElementById('timer-progress');
        const startBtn = document.getElementById('start-btn');
        const resetBtn = document.getElementById('reset-btn');

        function updateDisplay() {
            const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
            const secs = (timeLeft % 60).toString().padStart(2, '0');
            display.textContent = `${mins}:${secs}`;
            if (progress) progress.style.width = `${(timeLeft / (25 * 60)) * 100}%`;
        }

        function startTimer() {
            if (timer) return;
            startBtn.innerHTML = '<i class="bi bi-pause-fill"></i> Pause';
            timer = setInterval(() => {
                if (timeLeft <= 0) {
                    clearInterval(timer);
                    timer = null;
                    startBtn.innerHTML = '<i class="bi bi-play-fill"></i> Démarrer';
                    new Audio('https://www.soundjay.com/buttons/sounds/button-09.mp3').play();
                    return;
                }
                timeLeft--;
                updateDisplay();
            }, 1000);
        }

        startBtn.addEventListener('click', () => {
            if (timer) {
                clearInterval(timer);
                timer = null;
                startBtn.innerHTML = '<i class="bi bi-play-fill"></i> Démarrer';
            } else {
                startTimer();
            }
        });

        resetBtn.addEventListener('click', () => {
            clearInterval(timer);
            timer = null;
            const activeBtn = document.querySelector('.btn.active[data-minutes]');
            timeLeft = activeBtn ? parseInt(activeBtn.dataset.minutes) * 60 : 25 * 60;
            updateDisplay();
            if (progress) progress.style.width = '100%';
            startBtn.innerHTML = '<i class="bi bi-play-fill"></i> Démarrer';
        });

        document.querySelectorAll('[data-minutes]').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('[data-minutes]').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                resetBtn.click();
            });
        });
        updateDisplay();

        // ==================== 5. AUDIO PLAYER LOGIC ====================
        const audioSources = {
            jazz: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
            quran1: 'https://server8.mp3quran.net/afs/055.mp3',
            quran2: 'https://server8.mp3quran.net/afs/036.mp3',
            quran3: 'https://server8.mp3quran.net/afs/067.mp3',
            classical: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
            ambient: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
            piano: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
        };

        const audioNames = {
            none: 'Sans son',
            jazz: '🎷 Jazz',
            quran1: '📖 Sourate Ar-Rahman - Al-Afasy',
            quran2: '📖 Sourate Ya-Sin - Al-Afasy',
            quran3: '📖 Sourate Al-Mulk - Al-Afasy',
            classical: '🎼 Musique classique',
            ambient: '🌌 Ambient',
            piano: '🎹 Piano'
        };

        const audioPlayBtn = document.getElementById('audio-play-btn');
        const audioSelect = document.getElementById('audio-select');
        const volumeSlider = document.getElementById('volume-slider');
        const nowPlaying = document.getElementById('now-playing');
        const nowPlayingText = document.getElementById('now-playing-text');

        if (audioPlayBtn && audioSelect) {
            let bgAudio = new Audio();
            bgAudio.loop = true;
            bgAudio.volume = (localStorage.getItem('audioVolume') || 50) / 100;
            if (volumeSlider) volumeSlider.value = bgAudio.volume * 100;

            const savedAudio = localStorage.getItem('audioChoice') || 'none';
            audioSelect.value = savedAudio;
            if (savedAudio !== 'none') bgAudio.src = audioSources[savedAudio];

            audioPlayBtn.addEventListener('click', () => {
                if (bgAudio.paused) {
                    if (audioSelect.value === 'none') {
                        alert('⚠️ Veuillez choisir un son dans la liste !');
                        return;
                    }
                    bgAudio.src = audioSources[audioSelect.value];
                    bgAudio.play().then(() => {
                        audioPlayBtn.innerHTML = '<i class="bi bi-pause-fill"></i>';
                        audioPlayBtn.classList.add('playing');
                        if (nowPlaying) {
                            nowPlaying.style.display = 'flex';
                            nowPlayingText.textContent = audioNames[audioSelect.value];
                        }
                    }).catch(err => {
                        console.error("Erreur de lecture audio:", err);
                        alert('❌ Erreur de lecture. Essayez un autre son.');
                    });
                } else {
                    bgAudio.pause();
                    audioPlayBtn.innerHTML = '<i class="bi bi-play-fill"></i>';
                    audioPlayBtn.classList.remove('playing');
                    if (nowPlaying) nowPlaying.style.display = 'none';
                }
            });

            audioSelect.addEventListener('change', () => {
                localStorage.setItem('audioChoice', audioSelect.value);
                if (audioSelect.value === 'none') {
                    bgAudio.pause();
                    audioPlayBtn.innerHTML = '<i class="bi bi-play-fill"></i>';
                    audioPlayBtn.classList.remove('playing');
                    if (nowPlaying) nowPlaying.style.display = 'none';
                } else {
                    bgAudio.src = audioSources[audioSelect.value];
                    if (!bgAudio.paused) {
                        bgAudio.play();
                        if (nowPlaying) nowPlayingText.textContent = audioNames[audioSelect.value];
                    }
                }
            });

            if (volumeSlider) {
                volumeSlider.addEventListener('input', () => {
                    bgAudio.volume = volumeSlider.value / 100;
                    localStorage.setItem('audioVolume', volumeSlider.value);
                });
            }
        }
    }

    // 6. Quick Notes
    if (document.getElementById('notes-container')) {
        const notesContainer = document.getElementById('notes-container');
        const addNoteBtn = document.getElementById('add-note');
        const noteTemplate = document.getElementById('note-template');
        let notes = JSON.parse(localStorage.getItem('notes')) || [];

        function renderNotes() {
            notesContainer.innerHTML = '';
            notes.forEach((note, index) => {
                const noteEl = noteTemplate.content.cloneNode(true);
                const titleInput = noteEl.querySelector('.note-title');
                const contentInput = noteEl.querySelector('.note-content');
                const deleteBtn = noteEl.querySelector('.delete-note');
                
                titleInput.value = note.title || '';
                contentInput.value = note.content || '';
                deleteBtn.dataset.index = index;
                
                titleInput.addEventListener('input', () => saveNote(index, 'title', titleInput.value));
                contentInput.addEventListener('input', () => saveNote(index, 'content', contentInput.value));
                notesContainer.appendChild(noteEl);
            });
        }

        function saveNote(index, field, value) {
            notes[index][field] = value;
            localStorage.setItem('notes', JSON.stringify(notes));
        }

        addNoteBtn.addEventListener('click', () => {
            notes.push({ title: '', content: '' });
            localStorage.setItem('notes', JSON.stringify(notes));
            renderNotes();
            notesContainer.lastElementChild.scrollIntoView({ behavior: 'smooth' });
        });

        notesContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-note') || e.target.closest('.delete-note')) {
                const index = e.target.closest('.delete-note').dataset.index;
                notes.splice(index, 1);
                localStorage.setItem('notes', JSON.stringify(notes));
                renderNotes();
            }
        });
        renderNotes();
    }

    // 7. Sauvegarder le nom d'utilisateur
    if (document.getElementById('save-username')) {
        const usernameInput = document.getElementById('username');
        const saveBtn = document.getElementById('save-username');
        const status = document.getElementById('username-status');
        const savedName = localStorage.getItem('username');
        if (savedName) usernameInput.value = savedName;

        saveBtn.addEventListener('click', () => {
            const name = usernameInput.value.trim();
            if (name) {
                localStorage.setItem('username', name);
                status.textContent = '✅ Nom enregistré !';
                status.className = 'form-text text-success';
                setTimeout(() => status.textContent = '', 2000);
            }
        });
    }
});