document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initScrollAnimations();
    initSmoothScrolling();
    initVideoHandling();
    initVideoControlsVisibility(); // Initialize video controls auto-hide
    initContactAnimations();
    initHeaderAnimations();
    initMiniHeader();
    initProjectSwitcher();
    
    // Ultra-fast thumbnail generation (reduced from 100ms to 50ms)
    setTimeout(() => {
        loadAllThumbnailsFromVideos();
    }, 50);
    
    // console.log('Portfolio website loaded successfully!');
});

// ========================================
// MINI HEADER FUNCTIONALITY
// ========================================

function initMiniHeader() {
    const miniHeader = document.querySelector('.header-mini');
    
    if (!miniHeader) return;
    
    // Mini header is always visible now
    miniHeader.style.transform = 'translateY(0)';
    miniHeader.style.opacity = '1';
    
    // Add smooth transition for hover effects
    miniHeader.style.transition = 'all 0.3s ease';
}

// ========================================
// SCROLL ANIMATIONS
// ========================================

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Add staggered animation for project items
                if (entry.target.classList.contains('project-item')) {
                    const techSpans = entry.target.querySelectorAll('.tech-used span');
                    techSpans.forEach((span, index) => {
                        setTimeout(() => {
                            span.style.animationDelay = `${index * 0.1}s`;
                            span.classList.add('fade-in-up');
                        }, 400 + (index * 100));
                    });
                }
                
                // Animate contact info items
                if (entry.target.classList.contains('info-item')) {
                    entry.target.style.animationDelay = `${Math.random() * 0.3}s`;
                    entry.target.classList.add('fade-in-up');
                }
            }
        });
    }, observerOptions);

    // Observe about me section
    const aboutImage = document.querySelector('.about-image');
    const aboutText = document.querySelector('.about-text');
    if (aboutImage) observer.observe(aboutImage);
    if (aboutText) observer.observe(aboutText);

    // Observe project sections
    const projectSections = document.querySelectorAll('.project-section');
    projectSections.forEach(item => observer.observe(item));

    // Observe contact items
    const contactItems = document.querySelectorAll('.info-item');
    contactItems.forEach(item => observer.observe(item));
}

// ========================================
// SMOOTH SCROLLING
// ========================================

function initSmoothScrolling() {
    // Add smooth scroll behavior to any anchor links (if you add navigation later)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ========================================
// VIDEO HANDLING
// ========================================

function initVideoHandling() {
    const videos = document.querySelectorAll('video');
    
    videos.forEach(video => {
        // Ensure videos play when in viewport
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.play();
                } else {
                    entry.target.pause();
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(video);
        
        // Handle video load errors gracefully
        video.addEventListener('error', function() {
            const placeholder = this.nextElementSibling;
            if (placeholder && placeholder.classList.contains('video-placeholder')) {
                placeholder.style.display = 'flex';
            }
        });
        
        // Hide placeholder when video loads successfully
        video.addEventListener('loadeddata', function() {
            const placeholder = this.nextElementSibling;
            if (placeholder && placeholder.classList.contains('video-placeholder')) {
                placeholder.style.display = 'none';
            }
        });
    });
}

// ========================================
// VIDEO CONTROLS VISIBILITY & AUTO-HIDE
// ========================================

// Store timeout IDs for each video container
const videoControlsTimeouts = new Map();

// Initialize video controls visibility tracking
function initVideoControlsVisibility() {
    const videoContainers = document.querySelectorAll('.main-video-container');
    
    videoContainers.forEach(container => {
        const videoControls = container.querySelector('.video-controls');
        const pauseOverlay = container.querySelector('.video-pause-overlay');
        
        if (!videoControls || !pauseOverlay) return;
        
        // Set initial state: controls hidden
        videoControls.classList.add('hidden');
        pauseOverlay.classList.add('hidden');
        
        // Show controls on hover
        container.addEventListener('mouseenter', () => {
            showVideoControls(container);
        });
        
        // Hide controls when mouse leaves
        container.addEventListener('mouseleave', () => {
            hideVideoControls(container);
        });
        
        // Toggle controls on tap/click (mobile friendly)
        container.addEventListener('click', (e) => {
            // Don't toggle if clicking on controls themselves
            if (e.target.closest('.video-controls') || e.target.closest('.video-pause-overlay')) {
                return;
            }
            
            // Toggle visibility
            if (videoControls.classList.contains('hidden')) {
                showVideoControls(container);
            } else {
                hideVideoControls(container);
            }
        });
        
        // For desktop: Keep controls visible while interacting with them
        videoControls.addEventListener('mouseenter', () => {
            clearControlsTimeout(container);
        });
        
        videoControls.addEventListener('mouseleave', () => {
            startControlsAutoHide(container);
        });
        
        // On mobile: touching controls should keep them visible but reset timer
        videoControls.addEventListener('touchstart', (e) => {
            e.stopPropagation(); // Prevent container click
            startControlsAutoHide(container);
        }, { passive: true });
    });
}

function showVideoControls(container) {
    const videoControls = container.querySelector('.video-controls');
    const pauseOverlay = container.querySelector('.video-pause-overlay');
    
    if (videoControls) videoControls.classList.remove('hidden');
    if (pauseOverlay) pauseOverlay.classList.remove('hidden');
    
    // Start auto-hide timer (2 seconds)
    startControlsAutoHide(container);
}

function hideVideoControls(container) {
    const videoControls = container.querySelector('.video-controls');
    const pauseOverlay = container.querySelector('.video-pause-overlay');
    
    if (videoControls) videoControls.classList.add('hidden');
    if (pauseOverlay) pauseOverlay.classList.add('hidden');
    
    // Clear any existing timeout
    clearControlsTimeout(container);
}

function startControlsAutoHide(container) {
    // Clear any existing timeout first
    clearControlsTimeout(container);
    
    // Set new timeout to hide after 2 seconds
    const timeoutId = setTimeout(() => {
        hideVideoControls(container);
    }, 2000);
    
    videoControlsTimeouts.set(container, timeoutId);
}

function clearControlsTimeout(container) {
    const timeoutId = videoControlsTimeouts.get(container);
    if (timeoutId) {
        clearTimeout(timeoutId);
        videoControlsTimeouts.delete(container);
    }
}

// Volume Control Functions
function toggleMute(videoId, event) {
    const video = document.getElementById(videoId);
    const volumeBtn = video.parentElement.querySelector('.volume-btn i');
    const volumeSlider = video.parentElement.querySelector('.volume-slider');
    const container = video.closest('.main-video-container');
    
    // Stop event propagation to prevent container click
    if (event) event.stopPropagation();
    
    if (video.muted) {
        video.muted = false;
        video.volume = volumeSlider.value / 100;
        updateVolumeIcon(video, volumeBtn);
    } else {
        video.muted = true;
        volumeBtn.className = 'fas fa-volume-mute';
    }
    
    // Reset auto-hide timer when interacting
    if (container) startControlsAutoHide(container);
}

// Play/Pause Toggle Function
function togglePlayPause(videoId, event) {
    const video = document.getElementById(videoId);
    const pauseOverlay = video.parentElement.querySelector('.video-pause-overlay i');
    const container = video.closest('.main-video-container');
    
    // Stop event propagation to prevent container click
    if (event) event.stopPropagation();
    
    if (video.paused) {
        video.play();
        pauseOverlay.className = 'fas fa-pause';
    } else {
        video.pause();
        pauseOverlay.className = 'fas fa-play';
    }
    
    // Reset auto-hide timer when interacting
    if (container) startControlsAutoHide(container);
}

function changeVolume(videoId, value, event) {
    const video = document.getElementById(videoId);
    const volumeBtn = video.parentElement.querySelector('.volume-btn i');
    const container = video.closest('.main-video-container');
    
    // Stop event propagation to prevent container click
    if (event) event.stopPropagation();
    
    video.volume = value / 100;
    video.muted = false;
    
    updateVolumeIcon(video, volumeBtn);
    
    // Reset auto-hide timer when interacting
    if (container) startControlsAutoHide(container);
}

function updateVolumeIcon(video, volumeBtn) {
    if (video.muted || video.volume == 0) {
        volumeBtn.className = 'fas fa-volume-mute';
    } else if (video.volume < 0.5) {
        volumeBtn.className = 'fas fa-volume-down';
    } else {
        volumeBtn.className = 'fas fa-volume-up';
    }
}

// ========================================
// CONTACT ANIMATIONS
// ========================================

function initContactAnimations() {
    const downloadBtn = document.querySelector('.download-btn');
    const infoItems = document.querySelectorAll('.info-item');
    
    // Download button animation
    if (downloadBtn) {
        downloadBtn.addEventListener('click', function(e) {
            // Create ripple effect
            const ripple = document.createElement('div');
            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(13, 17, 100, 0.3);
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            
            this.style.position = 'relative';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    }
    
    // Info items hover effects
    infoItems.forEach((item, index) => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(-3px) scale(1)';
        });
    });
}

// ========================================
// HEADER ANIMATIONS
// ========================================

function initHeaderAnimations() {
    const miniAvatar = document.querySelector('.mini-avatar');
    
    // Add subtle hover animation to mini avatar
    if (miniAvatar) {
        miniAvatar.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1) rotate(5deg)';
        });
        
        miniAvatar.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    }
}

// ========================================
// SCROLL PROGRESS INDICATOR (Optional)
// ========================================

function initScrollProgress() {
    // Create progress bar element
    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 0%;
        height: 4px;
        background: linear-gradient(90deg, #2AE6FF, #0D1164);
        z-index: 9999;
        transition: width 0.3s ease;
    `;
    document.body.appendChild(progressBar);
    
    // Update progress on scroll
    window.addEventListener('scroll', () => {
        const scrolled = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        progressBar.style.width = scrolled + '%';
    });
}

// ========================================
// DYNAMIC CSS ANIMATIONS
// ========================================

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-12px); }
    }
    
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .profile-image img {
        animation: float 4s ease-in-out infinite;
    }
    
    .tech-used span {
        transform: translateY(20px);
        opacity: 0;
        transition: all 0.4s ease;
    }
    
    .tech-used span.fade-in-up {
        transform: translateY(0);
        opacity: 1;
    }
    
    .info-item {
        transform: translateY(30px);
        opacity: 0;
        transition: all 0.6s ease;
    }
    
    .info-item.fade-in-up {
        transform: translateY(0);
        opacity: 1;
    }
    
    .about-image, .about-text {
        transform: translateY(50px);
        opacity: 0;
        transition: all 0.8s ease;
    }
    
    .about-image.visible, .about-text.visible {
        transform: translateY(0);
        opacity: 1;
    }
    
    .skill-item {
        animation: countUp 2s ease-out;
    }
    
    @keyframes countUp {
        from { transform: scale(0.5); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
    }
`;
document.head.appendChild(style);

// ========================================
// DOWNLOAD CV FUNCTION
// ========================================

function downloadCV() {
    // Download the actual CV PDF file
    const link = document.createElement('a');
    link.href = './assets/Hoang-CV.pdf';
    link.download = 'Hoang-CV.pdf';
    link.target = '_blank'; // Open in new tab as fallback
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show success message
    showNotification('CV đã được tải xuống thành công!');
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #2AE6FF;
        color: #0D1164;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        font-weight: 600;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========================================
// PROJECT SWITCHER FUNCTIONALITY
// ========================================

function initProjectSwitcher() {
    // Handle each project section separately
    for (let i = 1; i <= 4; i++) {
        const projectThumbnails = document.querySelectorAll(`[data-project="${i}"]`);
        const mainVideo = document.querySelector(`#mainVideo${i}`);
        const mainTitle = document.querySelector(`#mainTitle${i}`);
        const mainDescription = document.querySelector(`#mainDescription${i}`);
        const mainRole = document.querySelector(`#mainRole${i}`);
        const mainTech = document.querySelector(`#mainTech${i}`);
        
        if (!projectThumbnails.length || !mainVideo) continue;
        
        projectThumbnails.forEach(thumbnail => {
            thumbnail.addEventListener('click', function() {
                // Remove active class from all thumbnails in this project
                projectThumbnails.forEach(item => item.classList.remove('active'));
                
                // Add active class to clicked thumbnail
                this.classList.add('active');
                
                // Get data attributes
                const videoSrc = this.getAttribute('data-video');
                const title = this.getAttribute('data-title');
                const description = this.getAttribute('data-description');
                const role = this.getAttribute('data-role');
                const techArray = JSON.parse(this.getAttribute('data-tech'));
                
                // Update main video with fade effect
                mainVideo.style.opacity = '0.5';
                
                setTimeout(() => {
                    mainVideo.src = videoSrc;
                    mainVideo.load();
                    mainVideo.play().catch(e => console.log('Auto-play blocked:', e));
                    mainVideo.style.opacity = '1';
                    
                    // Reset video controls to muted state
                    mainVideo.muted = true;
                    const volumeSlider = mainVideo.parentElement.querySelector('.volume-slider');
                    const volumeBtn = mainVideo.parentElement.querySelector('.volume-btn i');
                    if (volumeSlider) volumeSlider.value = 0;
                    if (volumeBtn) volumeBtn.className = 'fas fa-volume-mute';
                }, 300);
                
                // Update content with animation
                const contentElements = [mainTitle, mainDescription, mainRole, mainTech];
                
                contentElements.forEach(el => {
                    if (el) el.style.opacity = '0.3';
                });
                
                setTimeout(() => {
                    // Update title
                    if (mainTitle) {
                        mainTitle.textContent = title;
                        mainTitle.style.opacity = '1';
                    }
                    
                    // Update description
                    if (mainDescription) {
                        mainDescription.textContent = description;
                        mainDescription.style.opacity = '1';
                    }
                    
                    // Update role
                    if (mainRole) {
                        mainRole.innerHTML = `<strong>${role}</strong>`;
                        mainRole.style.opacity = '1';
                    }
                    
                    // Update tech stack
                    if (mainTech && techArray) {
                        mainTech.innerHTML = '';
                        techArray.forEach((tech, index) => {
                            const span = document.createElement('span');
                            span.textContent = tech;
                            span.style.opacity = '0';
                            span.style.transform = 'translateY(10px)';
                            mainTech.appendChild(span);
                            
                            // Animate each tech tag
                            setTimeout(() => {
                                span.style.transition = 'all 0.3s ease';
                                span.style.opacity = '1';
                                span.style.transform = 'translateY(0)';
                            }, index * 100);
                        });
                        mainTech.style.opacity = '1';
                    }
                }, 200);
                
                // Add click animation
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 150);
                
                // Auto scroll to main video on mobile devices
                if (window.innerWidth <= 768) {
                    setTimeout(() => {
                        // Tính toán vị trí scroll tối ưu
                        const videoRect = mainVideo.getBoundingClientRect();
                        const viewportHeight = window.innerHeight;
                        const headerHeight = 80; // Chiều cao header mini
                        
                        // Scroll để video nằm ở vị trí tối ưu (1/3 từ trên xuống)
                        const targetY = window.scrollY + videoRect.top - (viewportHeight / 3) - headerHeight;
                        
                        window.scrollTo({
                            top: Math.max(0, targetY),
                            behavior: 'smooth'
                        });
                        
                        // console.log(`📱 Auto scroll to video position: ${targetY}px`);
                    }, 500); // Tăng delay để đợi animation hoàn thành
                }
            });
        });
    }
}

function generateSimpleThumbnail(videoSrc, callback) {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.preload = 'metadata';
    video.playsInline = true;
    
    let processed = false;
    let timeoutId = null;
    
    video.addEventListener('loadedmetadata', function() {
        if (processed) return;
        // Seek to 0.3 second for even faster thumbnail generation (reduced from 0.5)
        const seekTime = Math.min(0.3, video.duration * 0.1);
        video.currentTime = seekTime;
    });
    
    video.addEventListener('seeked', function() {
        if (processed) return;
        processed = true;
        
        if (timeoutId) clearTimeout(timeoutId);
        
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d', { 
                alpha: false,
                willReadFrequently: false,
                desynchronized: true // Enable faster rendering
            });
            
            // Even smaller canvas for project 3 optimization (200x112 instead of 240x135)
            canvas.width = 200;
            canvas.height = 112;
            
            // Calculate aspect ratio
            const videoRatio = video.videoWidth / video.videoHeight;
            const canvasRatio = canvas.width / canvas.height;
            
            let drawWidth, drawHeight, offsetX, offsetY;
            
            if (videoRatio > canvasRatio) {
                // Video is wider - fit to width
                drawWidth = canvas.width;
                drawHeight = canvas.width / videoRatio;
                offsetX = 0;
                offsetY = (canvas.height - drawHeight) / 2;
            } else {
                // Video is taller - fit to height
                drawHeight = canvas.height;
                drawWidth = canvas.height * videoRatio;
                offsetX = (canvas.width - drawWidth) / 2;
                offsetY = 0;
            }
            
            // Fill background with dark color
            ctx.fillStyle = '#0D1164';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw video frame
            ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
            
            // Convert to data URL with very low quality for maximum speed (0.4 instead of 0.5)
            const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.4);
            callback(thumbnailUrl);
        } catch (error) {
            console.error('Error generating thumbnail:', error);
            callback(null);
        }
        
        // Cleanup immediately
        video.src = '';
        video.load();
    });
    
    video.addEventListener('error', function(e) {
        if (processed) return;
        processed = true;
        if (timeoutId) clearTimeout(timeoutId);
        console.error('Video loading error for:', videoSrc, e);
        callback(null);
    });
    
    // Set video source
    video.src = videoSrc;
    
    // Reduce timeout to 1 second for ultra-fast fail (reduced from 1.5s)
    timeoutId = setTimeout(() => {
        if (processed) return;
        processed = true;
        console.warn('Thumbnail generation timeout for:', videoSrc);
        callback(null);
    }, 1000);
}

// Function to generate thumbnail from video with smart frame detection
function generateThumbnail(videoSrc, callback) {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Simplified time points - fewer options but more reliable
    const timePoints = [3.0, 5.0, 2.0, 7.0, 1.0];
    let currentTimeIndex = 0;
    
    video.addEventListener('loadeddata', function() {
        // Tăng kích thước canvas để có độ phân giải cao hơn
        const targetWidth = 400;  // Tăng độ phân giải cho rõ nét hơn
        const targetHeight = 225; // Tỷ lệ 16:9 chuẩn
        
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        
        // Removed isFrameGood function - always accept any frame from video
        
        function tryNextTimePoint() {
            const timePoint = timePoints[currentTimeIndex] || 2.0; // Default 2 giây nếu hết timePoints
            
            // Đảm bảo timePoint không vượt quá duration
            const safeTimePoint = Math.min(timePoint, video.duration * 0.5);
            // console.log(`🎯 Trying timePoint: ${safeTimePoint}s (duration: ${video.duration}s)`);
            
            video.currentTime = safeTimePoint;
        }
        
        function generateFinalThumbnail() {
            // Tính toán tỷ lệ để hiển thị đầy đủ video (contain mode)
            const videoRatio = video.videoWidth / video.videoHeight;
            const canvasRatio = targetWidth / targetHeight;
            
            let drawWidth, drawHeight, offsetX, offsetY;
            
            if (videoRatio > canvasRatio) {
                // Video rộng hơn, fit theo chiều rộng
                drawWidth = targetWidth;
                drawHeight = targetWidth / videoRatio;
                offsetX = 0;
                offsetY = (targetHeight - drawHeight) / 2;
            } else {
                // Video cao hơn, fit theo chiều cao
                drawHeight = targetHeight;
                drawWidth = targetHeight * videoRatio;
                offsetX = (targetWidth - drawWidth) / 2;
                offsetY = 0;
            }
            
            // Tô background đen trước
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, targetWidth, targetHeight);
            
            // Vẽ video với tỷ lệ chính xác (contain mode)
            ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
            
            // Convert canvas to image data URL với chất lượng cao nhất
            const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.98);
            callback(thumbnailUrl);
        }
        
        // Start trying different time points
        tryNextTimePoint();
    });
    
    video.addEventListener('seeked', function() {
        // Tính toán tỷ lệ để hiển thị đầy đủ video (contain mode)
        const videoRatio = video.videoWidth / video.videoHeight;
        const canvasRatio = canvas.width / canvas.height;
        
        let drawWidth, drawHeight, offsetX, offsetY;
        
        if (videoRatio > canvasRatio) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / videoRatio;
            offsetX = 0;
            offsetY = (canvas.height - drawHeight) / 2;
        } else {
            drawHeight = canvas.height;
            drawWidth = canvas.height * videoRatio;
            offsetX = (canvas.width - drawWidth) / 2;
            offsetY = 0;
        }
        
        // Clear canvas và tô background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Vẽ frame hiện tại
        ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
        
        // Kiểm tra chất lượng frame
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.95);
        callback(thumbnailUrl);
    });
    
    video.addEventListener('error', function(e) {
        // console.error('Error loading video for thumbnail:', videoSrc, e);
        
        // Tạo placeholder thumbnail nếu không load được video
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 400;
        ctx.fillStyle = '#2AE6FF';
        ctx.fillRect(0, 0, 400, 225);
        
        // Thêm icon play
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('▶', 200, 130);
        
        const placeholderUrl = canvas.toDataURL('image/jpeg', 0.9);
        callback(placeholderUrl);
    });
    
    video.crossOrigin = 'anonymous';
    video.src = videoSrc;
    
    // Shorter timeout - nếu không tạo được thumbnail trong 5 giây
    setTimeout(() => {
        // console.warn('⏰ Thumbnail generation timeout, forcing frame capture');
        
        // Thử capture frame hiện tại ngay lập tức
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 400;
            canvas.height = 225;
            
            // Set video to middle of duration
            video.currentTime = video.duration / 2;
            
            setTimeout(() => {
                if (video.videoWidth > 0) {
                    // Calculate video scaling
                    const videoRatio = video.videoWidth / video.videoHeight;
                    const canvasRatio = 400 / 225;
                    
                    let drawWidth, drawHeight, offsetX, offsetY;
                    if (videoRatio > canvasRatio) {
                        drawWidth = 400;
                        drawHeight = 400 / videoRatio;
                        offsetX = 0;
                        offsetY = (225 - drawHeight) / 2;
                    } else {
                        drawHeight = 225;
                        drawWidth = 225 * videoRatio;
                        offsetX = (400 - drawWidth) / 2;
                        offsetY = 0;
                    }
                    
                    ctx.fillStyle = '#000000';
                    ctx.fillRect(0, 0, 400, 225);
                    ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
                    
                    // Enhance the captured frame
                    const timeoutUrl = canvas.toDataURL('image/jpeg', 0.9);
                    callback(timeoutUrl);
                } else {
                    // Final fallback
                    const gradient = ctx.createLinearGradient(0, 0, 400, 225);
                    gradient.addColorStop(0, '#2AE6FF');
                    gradient.addColorStop(1, '#0D1164');
                    ctx.fillStyle = gradient;
                    ctx.fillRect(0, 0, 400, 225);
                    ctx.fillStyle = 'white';
                    ctx.font = '16px Inter';
                    ctx.textAlign = 'center';
                    ctx.fillText('Video Thumbnail', 200, 120);
                    callback(ctx.canvas.toDataURL('image/jpeg', 0.9));
                }
            }, 500);
        } catch (e) {
            // console.error('Timeout fallback error:', e);
            callback(null);
        }
    }, 5000);
}

// ========================================
// RENDER THUMBNAILS TO IMAGES
// ========================================

// Function to render all thumbnails and download them as images
function renderThumbnailsToImages() {
    // console.log('🎨 Bắt đầu render thumbnails thành ảnh...');
    
    const projectVideos = {
        1: [
            './assets/MINH TUẤN MOBILE/M1.mp4',
            './assets/MINH TUẤN MOBILE/M2.mp4',
            './assets/MINH TUẤN MOBILE/M3.mp4'
        ],
        2: [
            './assets/GENZVIET/G1.mp4',
            './assets/GENZVIET/G2.mp4',
            './assets/GENZVIET/G3.mp4'
        ],
        3: [
            './assets/CHILLCUNGLGTV/C1.mp4',
            './assets/CHILLCUNGLGTV/C2.mp4',
            './assets/CHILLCUNGLGTV/C3.mp4',
            './assets/CHILLCUNGLGTV/C4.mp4'
        ],
        4: [
            './assets/THEGIOIIMPLANT/T1.mp4',
            './assets/THEGIOIIMPLANT/T2.mp4',
            './assets/THEGIOIIMPLANT/T3.mp4'
        ]
    };
    
    let totalRendered = 0;
    const totalImages = 12; // 4 projects x 3 images each
    
    Object.keys(projectVideos).forEach((projectNum, projectIndex) => {
        setTimeout(() => {
            // console.log(`🎨 Rendering Project ${projectNum} thumbnails...`);
            
            projectVideos[projectNum].forEach((videoSrc, videoIndex) => {
                setTimeout(() => {
                    renderSingleThumbnail(videoSrc, projectNum, videoIndex + 1, function(success) {
                        totalRendered++;
                        if (totalRendered === totalImages) {
                            // console.log('✅ Tất cả thumbnails đã được render xong!');
                            showNotification('Tất cả thumbnails đã được tải xuống!');
                        }
                    });
                }, videoIndex * 1000); // 1s delay between videos
            });
        }, projectIndex * 2000); // 2s delay between projects
    });
}

// Function to render a single thumbnail and download it
function renderSingleThumbnail(videoSrc, projectNum, videoIndex, callback) {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    
    video.addEventListener('loadeddata', function() {
        video.currentTime = 2.0; // Lấy frame ở giây thứ 2
    });
    
    video.addEventListener('seeked', function() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // High resolution canvas
        canvas.width = 800;  // 2x resolution for crisp images
        canvas.height = 450; // 16:9 ratio
        
        // Calculate video scaling (contain mode)
        const videoRatio = video.videoWidth / video.videoHeight;
        const canvasRatio = canvas.width / canvas.height;
        
        let drawWidth, drawHeight, offsetX, offsetY;
        if (videoRatio > canvasRatio) {
            drawWidth = 800;
            drawHeight = 800 / videoRatio;
            offsetX = 0;
            offsetY = (450 - drawHeight) / 2;
        } else {
            drawHeight = 450;
            drawWidth = 450 * videoRatio;
            offsetX = (800 - drawWidth) / 2;
            offsetY = 0;
        }
        
        // Fill black background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw video frame
        ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
        
        // Convert to blob and download
        canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `project${projectNum}_thumbnail${videoIndex}.jpg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            // console.log(`✅ Downloaded: project${projectNum}_thumbnail${videoIndex}.jpg`);
            callback(true);
        }, 'image/jpeg', 0.95);
    });
    
    video.addEventListener('error', function(e) {
        // console.error('Error loading video for render:', videoSrc, e);
        callback(false);
    });
    
    video.src = videoSrc;
    
    // Timeout fallback
    setTimeout(() => {
        // console.warn('Render timeout for:', videoSrc);
        callback(false);
    }, 10000);
}

// Function to use pre-rendered images instead of generating from video
function usePreRenderedThumbnails() {
    // console.log('🖼️ Switching to pre-rendered thumbnail images...');
    
    const projectThumbnails = {
        1: ['project1_thumbnail1.jpg', 'project1_thumbnail2.jpg', 'project1_thumbnail3.jpg'],
        2: ['project2_thumbnail1.jpg', 'project2_thumbnail2.jpg', 'project2_thumbnail3.jpg'],
        3: ['project3_thumbnail1.jpg', 'project3_thumbnail2.jpg', 'project3_thumbnail3.jpg'],
        4: ['project4_thumbnail1.jpg', 'project4_thumbnail2.jpg', 'project4_thumbnail3.jpg']
    };
    
    Object.keys(projectThumbnails).forEach(projectNum => {
        const thumbnails = document.querySelectorAll(`[data-project="${projectNum}"] .thumbnail-img`);
        
        projectThumbnails[projectNum].forEach((imageName, index) => {
            if (thumbnails[index]) {
                // Set image source to pre-rendered file
                thumbnails[index].src = `./assets/thumbnails/${imageName}`;
                thumbnails[index].style.opacity = '1';
                thumbnails[index].style.filter = 'brightness(1.1)';
                
                // console.log(`✅ Loaded pre-rendered: ${imageName}`);
            }
        });
    });
}

// Function to create thumbnail folder structure guide
function createThumbnailFolderGuide() {
    const guide = `
📁 HƯỚNG DẪN TẠO THƯ MỤC THUMBNAILS:

1. Tạo thư mục: ./assets/thumbnails/

2. Chạy lệnh: debugThumbnails.renderAll()

3. Tải xuống tất cả ảnh thumbnail

4. Đặt ảnh vào thư mục ./assets/thumbnails/ với tên:
   - project1_thumbnail1.jpg
   - project1_thumbnail2.jpg
   - project1_thumbnail3.jpg
   - project2_thumbnail1.jpg
   - ... (tương tự cho project 2, 3, 4)

5. Chạy lệnh: debugThumbnails.useImages()

✨ Lợi ích: Load nhanh hơn, không cần render từ video mỗi lần!
`;
    
    // console.log(guide);
    return guide;
}

// ========================================
// THUMBNAIL UTILITIES
// ========================================

// Function to manually regenerate thumbnails for a specific project
function regenerateProjectThumbnails(projectNum) {
    // console.log(`🔄 Regenerating thumbnails for Project ${projectNum}...`);
    
    const projectVideos = {
        1: [
            './assets/MINH TUẤN MOBILE/M1.mp4',
            './assets/MINH TUẤN MOBILE/M2.mp4',
            './assets/MINH TUẤN MOBILE/M3.mp4'
        ],
        2: [
            './assets/GENZVIET/G1.mp4',
            './assets/GENZVIET/G2.mp4',
            './assets/GENZVIET/G3.mp4'
        ],
        3: [
            './assets/CHILLCUNGLGTV/C1.mp4',
            './assets/CHILLCUNGLGTV/C2.mp4',
            './assets/CHILLCUNGLGTV/C3.mp4',
            './assets/CHILLCUNGLGTV/C4.mp4'
        ],
        4: [
            './assets/THEGIOIIMPLANT/T1.mp4',
            './assets/THEGIOIIMPLANT/T2.mp4',
            './assets/THEGIOIIMPLANT/T3.mp4'
        ]
    };
    
    const thumbnails = document.querySelectorAll(`[data-project="${projectNum}"] .thumbnail-img`);
    const videos = projectVideos[projectNum];
    
    if (videos && thumbnails.length > 0) {
        videos.forEach((videoSrc, index) => {
            if (thumbnails[index]) {
                generateThumbnail(videoSrc, function(thumbnailUrl) {
                    if (thumbnailUrl) {
                        thumbnails[index].src = thumbnailUrl;
                        // console.log(`✅ Regenerated thumbnail ${index + 1} for Project ${projectNum}`);
                    }
                });
            }
        });
    }
}

// Function to check thumbnail quality and regenerate if needed
function checkThumbnailQuality() {
    // console.log('🔍 Checking thumbnail quality...');
    
    for (let projectNum = 1; projectNum <= 4; projectNum++) {
        const thumbnails = document.querySelectorAll(`[data-project="${projectNum}"] .thumbnail-img`);
        
        thumbnails.forEach((thumbnail, index) => {
            if (!thumbnail.src || thumbnail.src.includes('placeholder') || thumbnail.naturalWidth === 0) {
                // console.log(`⚠️ Poor quality thumbnail detected: Project ${projectNum}, Thumbnail ${index + 1}`);
                setTimeout(() => regenerateProjectThumbnails(projectNum), index * 500);
            }
        });
    }
}

// ========================================
// AUTO QUALITY CHECK
// ========================================

// Disable auto quality check to speed up loading
// window.addEventListener('load', function() {
//     setTimeout(() => {
//         console.log('🔍 Auto-checking thumbnail quality after page load...');
//         checkThumbnailQuality();
//     }, 3000);
// });

// Add intersection observer to regenerate thumbnails when they come into view
function initThumbnailObserver() {
    const thumbnailObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const thumbnail = entry.target;
                // Check if thumbnail needs regeneration
                if (!thumbnail.src || thumbnail.src.includes('data:') === false) {
                    const projectNum = thumbnail.closest('[data-project]')?.getAttribute('data-project');
                    if (projectNum) {
                        // console.log(`🔄 Regenerating visible thumbnail for Project ${projectNum}`);
                        setTimeout(() => regenerateProjectThumbnails(projectNum), 200);
                    }
                }
            }
        });
    }, {
        rootMargin: '50px'
    });
    
    // Observe all thumbnail images
    document.querySelectorAll('.thumbnail-img').forEach(img => {
        thumbnailObserver.observe(img);
    });
}

// Disable thumbnail observer to speed up loading
// document.addEventListener('DOMContentLoaded', function() {
//     setTimeout(initThumbnailObserver, 1000);
// });

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Set initial volume slider values and sync with video state
    const videos = ['mainVideo1', 'mainVideo2', 'mainVideo3', 'mainVideo4'];
    
    videos.forEach(videoId => {
        const video = document.getElementById(videoId);
        if (video) {
            const volumeSlider = video.parentElement.querySelector('.volume-slider');
            if (volumeSlider) {
                // Since videos start muted, set slider to 0
                volumeSlider.value = 0;
                video.volume = 0;
            }
        }
    });
    
    // Generate thumbnails immediately, don't wait for main videos
    // console.log('⚡ Starting fast thumbnail generation...');
    setTimeout(generateAllThumbnails, 500); // Chỉ đợi 500ms thôi
});

// ========================================
// ERROR HANDLING
// ========================================

window.addEventListener('error', function(e) {
    // console.error('JavaScript Error:', e.error);
    // You could send this to an error tracking service
});

// ========================================
// PERFORMANCE MONITORING
// ========================================

// Log performance metrics
window.addEventListener('load', function() {
    setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0];
        // console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
    }, 0);
});

// Add console commands for debugging (accessible via browser console)
window.debugThumbnails = {
    regenerateAll: generateAllThumbnails,
    regenerateProject: regenerateProjectThumbnails,
    forceRegenerate: forceRegenerateAllThumbnails,
    fastGenerate: function() {
        document.querySelectorAll('.thumbnail-img').forEach((img, index) => {
            const projectEl = img.closest('[data-project]');
            if (projectEl) {
                const videoSrc = img.parentElement.getAttribute('data-video');
                if (videoSrc) {
                    setTimeout(() => {
                        generateSimpleThumbnail(videoSrc, function(url) {
                            if (url) {
                                img.src = url;
                                img.style.opacity = '1';
                                img.style.filter = 'brightness(1.1)';
                            }
                        });
                    }, index * 50);
                }
            }
        });
    },
    simpleGenerate: function() {
        document.querySelectorAll('.thumbnail-img').forEach((img, index) => {
            const projectEl = img.closest('[data-project]');
            if (projectEl) {
                const videoSrc = img.parentElement.getAttribute('data-video');
                if (videoSrc) {
                    img.style.opacity = '0.4';
                    img.style.filter = 'brightness(0.6)';
                    
                    generateSimpleThumbnail(videoSrc, function(url) {
                        if (url) {
                            img.src = url;
                            img.style.opacity = '1';
                            img.style.filter = 'brightness(1.15) contrast(1.1)';
                        } else {
                            img.style.opacity = '1';
                            img.style.filter = 'brightness(1)';
                        }
                    });
                }
            }
        });
    },
    
    fixBlackThumbnails: function() {
        document.querySelectorAll('.thumbnail-img').forEach((img, index) => {
            if (!img.src || img.src.includes('data:image') === false) {
                const projectEl = img.closest('[data-project]');
                if (projectEl) {
                    const projectNum = projectEl.getAttribute('data-project');
                    
                    setTimeout(() => {
                        debugThumbnails.regenerateProject(parseInt(projectNum));
                    }, index * 200);
                }
            }
        });
    },
    checkQuality: checkThumbnailQuality,
    renderAll: renderThumbnailsToImages,
    useImages: usePreRenderedThumbnails,
    folderGuide: createThumbnailFolderGuide,
    help: function() {
        // Silent help - no logs
        return 'Debug commands available: fastGenerate, regenerateAll, simpleGenerate, fixBlackThumbnails, forceRegenerate, regenerateProject, checkQuality, renderAll, useImages, folderGuide';
    }
};



// console.log('%c🎯 DEBUG COMMANDS LOADED', 'color: #2AE6FF; font-size: 14px; font-weight: bold;');
// console.log('%cType debugThumbnails.help() in console for thumbnail debug commands', 'color: #D9E0FF; font-size: 12px;');

// ========================================
// THUMBNAIL GENERATION
// ========================================

// Function to generate all thumbnails for all projects
function generateAllThumbnails() {
    // console.log('⚡ Fast generating all thumbnails...');
    
    const projectVideos = {
        1: [
            './assets/MINH TUẤN MOBILE/M1.mp4',
            './assets/MINH TUẤN MOBILE/M2.mp4',
            './assets/MINH TUẤN MOBILE/M3.mp4'
        ],
        2: [
            './assets/GENZVIET/G1.mp4',
            './assets/GENZVIET/G2.mp4',
            './assets/GENZVIET/G3.mp4'
        ],
        3: [
            './assets/CHILLCUNGLGTV/C1.mp4',
            './assets/CHILLCUNGLGTV/C2.mp4',
            './assets/CHILLCUNGLGTV/C3.mp4',
            './assets/CHILLCUNGLGTV/C4.mp4'
        ],
        4: [
            './assets/THEGIOIIMPLANT/T1.mp4',
            './assets/THEGIOIIMPLANT/T2.mp4',
            './assets/THEGIOIIMPLANT/T3.mp4'
        ]
    };
    
    let totalGenerated = 0;
    let totalFailed = 0;
    const totalThumbnails = 13; // Updated to 13 (3+3+4+3)
    
    // Generate thumbnails for each project (parallel for faster loading)
    Object.keys(projectVideos).forEach((projectNum, projectIndex) => {
        const thumbnails = document.querySelectorAll(`[data-project="${projectNum}"] .thumbnail-img`);
        const videos = projectVideos[projectNum];
        
        videos.forEach((videoSrc, videoIndex) => {
            if (thumbnails[videoIndex]) {
                // Add loading effect
                thumbnails[videoIndex].style.opacity = '0.5';
                thumbnails[videoIndex].style.filter = 'brightness(0.6)';
                
                // Ultra-fast stagger: only 50ms between thumbnails (reduced from 150ms)
                setTimeout(() => {
                    generateSimpleThumbnail(videoSrc, function(thumbnailUrl) {
                        totalGenerated++;
                        
                        if (thumbnailUrl) {
                            thumbnails[videoIndex].src = thumbnailUrl;
                            thumbnails[videoIndex].style.opacity = '1';
                            thumbnails[videoIndex].style.filter = 'brightness(1.1) contrast(1.05)';
                            // console.log(`✅ Generated thumbnail ${videoIndex + 1} for Project ${projectNum} (${totalGenerated}/${totalThumbnails})`);
                        } else {
                            totalFailed++;
                            // console.warn(`❌ Failed thumbnail ${videoIndex + 1} for Project ${projectNum} (${totalGenerated}/${totalThumbnails})`);
                            // Reset loading state
                            thumbnails[videoIndex].style.opacity = '1';
                            thumbnails[videoIndex].style.filter = 'brightness(1)';
                        }
                        
                        // Check if all thumbnails are processed
                        if (totalGenerated >= totalThumbnails) {
                            // console.log(`🎉 Thumbnail generation complete! ✅ ${totalThumbnails - totalFailed}/${totalThumbnails} successful`);
                        }
                    });
                }, (projectIndex * 2 + videoIndex) * 50); // Ultra-fast: 50ms delay between each thumbnail
            }
        });
    });
}

// Function to force regenerate all thumbnails with enhanced settings
function forceRegenerateAllThumbnails() {
    // console.log('🔥 Force regenerating ALL thumbnails with enhanced settings...');
    
    document.querySelectorAll('.thumbnail-img').forEach((img, globalIndex) => {
        const projectEl = img.closest('[data-project]');
        if (projectEl) {
            const projectNum = projectEl.getAttribute('data-project');
            const videoSrc = img.parentElement.getAttribute('data-video');
            
            if (videoSrc) {
                // Add enhanced loading effect
                img.style.opacity = '0.4';
                img.style.filter = 'brightness(0.5) blur(1px)';
                img.style.transform = 'scale(0.95)';
                
                setTimeout(() => {
                    generateSimpleThumbnail(videoSrc, function(thumbnailUrl) {
                        if (thumbnailUrl) {
                            img.src = thumbnailUrl;
                            img.style.opacity = '1';
                            img.style.filter = 'brightness(1.2) contrast(1.1) saturate(1.05)';
                            img.style.transform = 'scale(1)';
                            // console.log(`🔥 Force regenerated thumbnail for Project ${projectNum}`);
                        } else {
                            // console.error(`💥 Force regeneration failed for Project ${projectNum}`);
                            img.style.opacity = '1';
                            img.style.filter = 'brightness(1)';
                            img.style.transform = 'scale(1)';
                        }
                    });
                }, globalIndex * 300); // Stagger the regeneration
            }
        }
    });
}

// Fix black thumbnail for THEGIOIIMPLANT 3rd video
window.addEventListener('load', function() {
    setTimeout(() => {
        const thirdThumbnail = document.querySelector('[data-project="4"] .thumbnail-item:nth-child(3) .thumbnail-img');
        if (thirdThumbnail && thirdThumbnail.src.includes('data:image')) {
            const videoSrc = './assets/THEGIOIIMPLANT/T3.mp4';
            
            // Try multiple time points to avoid black frames
            const video = document.createElement('video');
            video.crossOrigin = 'anonymous';
            video.muted = true;
            
            video.addEventListener('loadeddata', function() {
                // Try 30% into the video instead of start
                video.currentTime = Math.min(video.duration * 0.3, 5);
            });
            
            video.addEventListener('seeked', function() {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = 400;
                canvas.height = 225;
                
                const videoRatio = video.videoWidth / video.videoHeight;
                const canvasRatio = 400 / 225;
                
                let drawWidth, drawHeight, offsetX, offsetY;
                if (videoRatio > canvasRatio) {
                    drawWidth = 400;
                    drawHeight = 400 / videoRatio;
                    offsetX = 0;
                    offsetY = (225 - drawHeight) / 2;
                } else {
                    drawHeight = 225;
                    drawWidth = 225 * videoRatio;
                    offsetX = (400 - drawWidth) / 2;
                    offsetY = 0;
                }
                
                // Use gradient background
                const gradient = ctx.createLinearGradient(0, 0, 400, 225);
                gradient.addColorStop(0, '#0D1164');
                gradient.addColorStop(1, '#2AE6FF');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, 400, 225);
                
                ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
                
                const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.95);
                thirdThumbnail.src = thumbnailUrl;
                thirdThumbnail.style.opacity = '1';
                thirdThumbnail.style.filter = 'brightness(1.1) contrast(1.05)';
                
                video.src = '';
                video.load();
            });
            
            video.src = videoSrc;
        }
    }, 2000); // Wait 2 seconds after page load
});

// ========================================
// AUTO-LOAD ALL THUMBNAILS FROM VIDEOS
// ========================================

function loadAllThumbnailsFromVideos() {
    console.log('🎬 Loading thumbnails from videos...');
    
    // Get all thumbnail items
    const allThumbnailItems = document.querySelectorAll('.thumbnail-item');
    let loadedCount = 0;
    let errorCount = 0;
    const totalCount = allThumbnailItems.length;
    
    // Prioritize visible thumbnails first (lazy loading with optimized margin)
    const observerOptions = {
        root: null,
        rootMargin: '200px', // Increased from 100px for much earlier loading
        threshold: 0.01
    };
    
    const thumbnailObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const thumbnailItem = entry.target;
                const img = thumbnailItem.querySelector('.thumbnail-img');
                const videoSrc = thumbnailItem.getAttribute('data-video');
                
                // Only load if not already loaded
                if (img && videoSrc && img.src.includes('data:image/gif')) {
                    // Show minimal loading state (reduced blur for faster perceived performance)
                    img.style.opacity = '0.5';
                    img.style.filter = 'blur(1px)';
                    thumbnailItem.style.cursor = 'wait';
                    
                    // Generate thumbnail from video
                    generateSimpleThumbnail(videoSrc, function(thumbnailUrl) {
                        if (thumbnailUrl) {
                            img.src = thumbnailUrl;
                            img.style.opacity = '1';
                            img.style.filter = 'brightness(1.1) contrast(1.05)';
                            thumbnailItem.style.cursor = 'pointer';
                            loadedCount++;
                            console.log(`✅ Loaded thumbnail ${loadedCount}/${totalCount}: ${videoSrc.split('/').pop()}`);
                            
                            // When all loaded, show success message
                            if (loadedCount + errorCount === totalCount) {
                                console.log(`🎉 Finished loading thumbnails! Success: ${loadedCount}, Failed: ${errorCount}`);
                            }
                        } else {
                            // Fallback: keep the placeholder but indicate error
                            img.style.opacity = '0.6';
                            img.style.filter = 'grayscale(1) brightness(0.8)';
                            thumbnailItem.style.cursor = 'not-allowed';
                            errorCount++;
                            console.warn(`⚠️ Failed to load thumbnail ${loadedCount + errorCount}/${totalCount}: ${videoSrc.split('/').pop()}`);
                            
                            if (loadedCount + errorCount === totalCount) {
                                console.log(`🎉 Finished loading thumbnails! Success: ${loadedCount}, Failed: ${errorCount}`);
                            }
                        }
                    });
                    
                    // Stop observing after loading
                    thumbnailObserver.unobserve(thumbnailItem);
                }
            }
        });
    }, observerOptions);
    
    // Observe all thumbnail items
    allThumbnailItems.forEach(item => {
        thumbnailObserver.observe(item);
    });
}
