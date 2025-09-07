// Script principal

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar loader
    initLoadingScreen();
});

// Inicializar loader (2.5 segundos)
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    setTimeout(() => {
        loadingScreen.style.display = 'none';
        document.getElementById('mainContainer').style.display = 'block';
        
        // Inicializar los demás componentes después de que se muestre el contenido
        setTimeout(() => {
            initMagicButton();
            initMusicPlayer();
            initMiniGame();
        }, 100);
        
    }, 2500);
}

// Inicializar botón mágico
function initMagicButton() {
    const magicButton = document.getElementById('magicButton');
    
    if (magicButton) {
        magicButton.addEventListener('click', function() {
            // Crear efecto de confeti
            createConfetti();
            
            // Mostrar mensaje especial "me encantas"
            setTimeout(() => {
                showMessage('Me Encantas 💕');
            }, 1000);
        });
    }
}

// Inicializar reproductor de música
function initMusicPlayer() {
    const audio = document.getElementById('backgroundMusic');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const stopBtn = document.getElementById('stopBtn');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const volumeSlider = document.getElementById('volumeSlider');
    const songItems = document.querySelectorAll('.song-item');
    const currentSongTitle = document.getElementById('currentSongTitle');
    const currentSongArtist = document.getElementById('currentSongArtist');
    
    // Elementos de la barra de progreso
    const progressBar = document.querySelector('.progress-bar');
    const progressFill = document.getElementById('progressFill');
    const progressHandle = document.getElementById('progressHandle');
    const currentTimeDisplay = document.getElementById('currentTime');
    const durationDisplay = document.getElementById('duration');
    const seekBackBtn = document.getElementById('seekBackBtn');
    const seekForwardBtn = document.getElementById('seekForwardBtn');
    
    if (!audio || !playPauseBtn) return;
    
    let isPlaying = false;
    let currentSongIndex = 0;
    let songsArray = Array.from(songItems);
    
    // Establecer volumen inicial
    audio.volume = 0.7;
    
    // Actualizar duración de la canción
    function updateDuration() {
        if (audio.duration && durationDisplay) {
            const minutes = Math.floor(audio.duration / 60);
            const seconds = Math.floor(audio.duration % 60);
            durationDisplay.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
        }
    }
    
    // Actualizar tiempo actual
    function updateTime() {
        if (audio.currentTime && currentTimeDisplay) {
            const minutes = Math.floor(audio.currentTime / 60);
            const seconds = Math.floor(audio.currentTime % 60);
            currentTimeDisplay.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
            
            // Actualizar progreso
            if (audio.duration) {
                const percent = (audio.currentTime / audio.duration) * 100;
                if (progressFill) progressFill.style.width = `${percent}%`;
                if (progressHandle) progressHandle.style.left = `${percent}%`;
            }
        }
    }
    
    // Evento para cuando cambia el tiempo
    audio.addEventListener('timeupdate', updateTime);
    
    // Evento para cuando se carga la metadata
    audio.addEventListener('loadedmetadata', updateDuration);
    
    // Evento para cuando termina la canción
    audio.addEventListener('ended', function() {
        if (songsArray.length > 0) {
            currentSongIndex = (currentSongIndex + 1) % songsArray.length;
            playSong(songsArray[currentSongIndex]);
        }
    });
    
    // Evento para la barra de progreso
    if (progressBar) {
        progressBar.addEventListener('click', function(e) {
            const rect = progressBar.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            if (audio.duration) {
                audio.currentTime = percent * audio.duration;
                if (progressFill) progressFill.style.width = `${percent * 100}%`;
                if (progressHandle) progressHandle.style.left = `${percent * 100}%`;
            }
        });
    }
    
    // Evento para el control del manejador de progreso
    if (progressHandle) {
        progressHandle.addEventListener('mousedown', function(e) {
            e.preventDefault();
            const rect = progressBar.getBoundingClientRect();
            
            function handleMouseMove(e) {
                const currentX = e.clientX;
                const currentPercent = Math.max(0, Math.min(1, (currentX - rect.left) / rect.width));
                
                if (audio.duration) {
                    audio.currentTime = currentPercent * audio.duration;
                    if (progressFill) progressFill.style.width = `${currentPercent * 100}%`;
                    progressHandle.style.left = `${currentPercent * 100}%`;
                }
            }
            
            function handleMouseUp() {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            }
            
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        });
    }
    
    // Evento para los botones de búsqueda
    if (seekBackBtn) {
        seekBackBtn.addEventListener('click', function() {
            audio.currentTime = Math.max(0, audio.currentTime - 10);
        });
    }
    
    if (seekForwardBtn) {
        seekForwardBtn.addEventListener('click', function() {
            if (audio.duration) {
                audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
            }
        });
    }
    
    // Evento para los botones de reproducción/pausa
    playPauseBtn.addEventListener('click', function() {
        if (audio.src) {
            if (isPlaying) {
                audio.pause();
                playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
                isPlaying = false;
            } else {
                audio.play().catch(function(error) {
                    console.log('Error al reproducir:', error);
                });
                playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
                isPlaying = true;
            }
        } else {
            if (songsArray.length > 0) {
                playSong(songsArray[0]);
            }
        }
    });
    
    // Evento para el botón de stop
    if (stopBtn) {
        stopBtn.addEventListener('click', function() {
            audio.pause();
            audio.currentTime = 0;
            playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            isPlaying = false;
        });
    }
    
    // Evento para el botón anterior
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (songsArray.length > 0) {
                currentSongIndex = (currentSongIndex - 1 + songsArray.length) % songsArray.length;
                playSong(songsArray[currentSongIndex]);
            }
        });
    }
    
    // Evento para el botón siguiente
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            if (songsArray.length > 0) {
                currentSongIndex = (currentSongIndex + 1) % songsArray.length;
                playSong(songsArray[currentSongIndex]);
            }
        });
    }
    
    // Evento para el control de volumen
    if (volumeSlider) {
        volumeSlider.addEventListener('input', function() {
            audio.volume = parseFloat(this.value);
        });
    }
    
    // Evento para seleccionar canciones
    songItems.forEach((song, index) => {
        song.addEventListener('click', function() {
            currentSongIndex = index;
            playSong(this);
        });
    });
    
    // Función para reproducir una canción
    function playSong(songElement) {
        const src = songElement.getAttribute('data-src');
        const title = songElement.getAttribute('data-title');
        const artist = songElement.getAttribute('data-artist');
        
        // Actualizar información de la canción
        if (currentSongTitle) currentSongTitle.textContent = title;
        if (currentSongArtist) currentSongArtist.textContent = artist;
        
        // Actualizar fuente del audio
        audio.src = src;
        
        // Reproducir la canción
        audio.load();
        audio.play().catch(function(error) {
            console.log('Error al reproducir:', error);
        });
        
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        isPlaying = true;
        
        // Marcar la canción como activa
        songItems.forEach(item => item.classList.remove('active'));
        songElement.classList.add('active');
        
        // Actualizar duración y tiempo
        setTimeout(() => {
            updateDuration();
            updateTime();
        }, 100);
    }
    
    // Reproducir la primera canción automáticamente al cargar
    setTimeout(() => {
        if (songsArray.length > 0) {
            playSong(songsArray[0]);
        }
    }, 1000);
}

// Mostrar mensaje especial
function showMessage(message) {
    // Crear overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 2000;
        opacity: 0;
        transition: opacity 0.5s ease;
    `;
    
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 40px;
        border-radius: 20px;
        text-align: center;
        font-size: 2.5rem;
        font-weight: bold;
        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
        transform: scale(0.5);
        transition: transform 0.5s ease;
        max-width: 80%;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        font-family: 'Dancing Script', cursive;
    `;
    
    messageDiv.textContent = message;
    overlay.appendChild(messageDiv);
    document.body.appendChild(overlay);
    
    // Animar entrada
    setTimeout(() => {
        overlay.style.opacity = '1';
        messageDiv.style.transform = 'scale(1)';
    }, 100);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        overlay.style.opacity = '0';
        messageDiv.style.transform = 'scale(0.5)';
        setTimeout(() => {
            overlay.remove();
        }, 500);
    }, 3000);
}

// Crear confeti mágico
function createConfetti() {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
    const container = document.body;
    
    for (let i = 0; i < 150; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: ${Math.random() * 10 + 5}px;
            height: ${Math.random() * 10 + 5}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            left: ${Math.random() * 100}vw;
            top: -20px;
            z-index: 1000;
            pointer-events: none;
            opacity: ${Math.random() * 0.5 + 0.5};
        `;
        
        container.appendChild(confetti);
        
        // Animación
        const animation = confetti.animate([
            { 
                transform: `translate(0, 0) rotate(0deg)`,
                opacity: confetti.style.opacity
            },
            { 
                transform: `translate(${Math.random() * 100 - 50}px, ${window.innerHeight + 50}px) rotate(${Math.random() * 720}deg)`,
                opacity: 0
            }
        ], {
            duration: Math.random() * 3000 + 2000,
            easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)'
        });
        
        animation.onfinish = () => confetti.remove();
    }
}

// Inicializar mini juego
function initMiniGame() {
    const startButton = document.getElementById('startGame');
    const restartButton = document.getElementById('restartGame');
    
    if (!startButton || !restartButton) return; // Verificar que los elementos existan
    
    const gameArea = document.getElementById('gameArea');
    const gameBoard = document.getElementById('gameBoard');
    const gameOver = document.getElementById('gameOver');
    const scoreElement = document.getElementById('score');
    const timerElement = document.getElementById('timer');
    const finalScoreElement = document.getElementById('finalScore');
    const specialMessageElement = document.getElementById('specialMessage');
    const gameMessages = document.getElementById('gameMessages');
    
    let score = 0;
    let timeLeft = 10;
    let gameInterval;
    let timerInterval;
    let stars = [];
    
    // Mensajes especiales que aparecen al hacer clic en estrellas
    const specialMessages = [
        "🌟 ¡Eres increíblemente talentosa!",
        "✨ Tu sonrisa ilumina todo!",
        "💫 Tienes un corazón maravilloso!",
        "💖 Eres única en el mundo!",
        "🌈 Tu creatividad es asombrosa!",
        "⭐ Tu bondad brilla intensamente!",
        "🎊 Eres una estrella de verdad!",
        "🌠 Tu presencia es mágica!",
        "🎀 Eres especial de una manera única!",
        "🎀 Tienes un espíritu maravilloso!"
    ];
    
    // Mensajes finales según puntuación
    const finalMessages = [
        { min: 0, max: 5, message: "✨ Cada estrella que encontraste representa una cualidad especial tuya. ¡Eres maravillosa!" },
        { min: 6, max: 15, message: "🌟 ¡Increíble! Has encontrado muchas estrellas, igual que las cualidades increíbles que tienes!" },
        { min: 16, max: 30, message: "💫 ¡Eres una verdadera estrella fugaz! Tu magia brilla intensamente en este juego y en la vida." },
        { min: 31, max: 100, message: "✨✨✨ ¡ERES UNA SUPERESTRELLA! Tu energía y entusiasmo son contagiosos. ¡Eres simplemente increíble!" }
    ];
    
    startButton.addEventListener('click', startGame);
    restartButton.addEventListener('click', startGame);
    
    function startGame() {
        // Resetear valores
        score = 0;
        timeLeft = 10;
        if (scoreElement) scoreElement.textContent = score;
        if (timerElement) timerElement.textContent = timeLeft;
        if (gameMessages) gameMessages.textContent = "";
        
        // Mostrar área de juego
        document.querySelector('.game-intro').style.display = 'none';
        if (gameArea) gameArea.style.display = 'block';
        if (gameOver) gameOver.style.display = 'none';
        if (gameBoard) gameBoard.innerHTML = '';
        stars = [];
        
        // Iniciar juego
        createStars();
        startTimer();
        gameInterval = setInterval(createStars, 1000);
    }
    
    function createStars() {
        if (timeLeft <= 0 || !gameBoard) return;
        
        // Crear 1-3 estrellas
        const starCount = Math.floor(Math.random() * 3) + 1;
        
        for (let i = 0; i < starCount; i++) {
            setTimeout(() => {
                if (timeLeft <= 0) return;
                
                const star = document.createElement('div');
                star.className = 'game-star';
                star.innerHTML = '⭐';
                
                // Posición aleatoria
                const x = Math.random() * (gameBoard.offsetWidth - 50);
                const y = Math.random() * (gameBoard.offsetHeight - 50);
                
                star.style.left = x + 'px';
                star.style.top = y + 'px';
                star.style.animationDelay = Math.random() * 2 + 's';
                
                // Evento de clic
                star.addEventListener('click', function() {
                    collectStar(this);
                });
                
                gameBoard.appendChild(star);
                stars.push(star);
                
                // Remover estrella después de 3 segundos si no se recoge
                setTimeout(() => {
                    if (star.parentNode) {
                        star.remove();
                        stars = stars.filter(s => s !== star);
                    }
                }, 3000);
            }, i * 500);
        }
    }
    
    function collectStar(star) {
        // Aumentar puntuación
        score += 1;
        if (scoreElement) scoreElement.textContent = score;
        
        // Mostrar mensaje en el área de mensajes
        if (gameMessages) {
            const randomMessage = specialMessages[Math.floor(Math.random() * specialMessages.length)];
            gameMessages.textContent = randomMessage;
        }
        
        // Animación de recogida
        star.style.transform = 'scale(2) rotate(720deg)';
        star.style.opacity = '0';
        
        setTimeout(() => {
            if (star.parentNode) {
                star.remove();
                stars = stars.filter(s => s !== star);
            }
        }, 500);
    }
    
    function startTimer() {
        timerInterval = setInterval(() => {
            timeLeft--;
            if (timerElement) timerElement.textContent = timeLeft;
            
            if (timeLeft <= 0) {
                endGame();
            }
        }, 1000);
    }
    
    function endGame() {
        // Limpiar intervalos
        clearInterval(gameInterval);
        clearInterval(timerInterval);
        
        // Remover todas las estrellas
        stars.forEach(star => {
            if (star.parentNode) {
                star.remove();
            }
        });
        stars = [];
        
        // Mostrar pantalla final
        if (finalScoreElement) finalScoreElement.textContent = score;
        
        // Determinar mensaje final
        const message = finalMessages.find(m => score >= m.min && score <= m.max) || finalMessages[finalMessages.length - 1];
        if (specialMessageElement) specialMessageElement.textContent = message.message;
        
        if (gameArea) gameArea.style.display = 'none';
        if (gameOver) gameOver.style.display = 'block';
    }
}