document.addEventListener('DOMContentLoaded', () => {
    /* ============================
       Side Tab (Sidebar) Logic
       ============================ */
    const hamburger = document.querySelector('.hamburger-menu');
    const sideTab = document.querySelector('.side-tab');
    const sideTabOverlay = document.querySelector('.side-tab-overlay');
    const closeSideTab = document.querySelector('.close-side-tab');
    const sideLinks = document.querySelectorAll('.side-link');

    function openSideTab() {
        if (sideTab) sideTab.classList.add('active');
        if (sideTabOverlay) sideTabOverlay.classList.add('active');
    }

    function closeSideTabFunc() {
        if (sideTab) sideTab.classList.remove('active');
        if (sideTabOverlay) sideTabOverlay.classList.remove('active');
    }

    if (hamburger) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            openSideTab();
        });
    }

    if (closeSideTab) {
        closeSideTab.addEventListener('click', closeSideTabFunc);
    }

    if (sideTabOverlay) {
        sideTabOverlay.addEventListener('click', closeSideTabFunc);
    }

    // Close sidebar when a link is clicked
    sideLinks.forEach(link => {
        link.addEventListener('click', closeSideTabFunc);
    });

    /* ============================
       Profile Dropdown Logic
       ============================ */
    const userProfile = document.querySelector('.user-profile');
    const profileDropdown = document.querySelector('.profile-dropdown-menu');
    const dropdownArrow = document.querySelector('.dropdown-arrow');

    if (userProfile && profileDropdown) {
        userProfile.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdown.classList.toggle('active');
            
            // Optional: Rotate arrow
            if (dropdownArrow) {
                if (profileDropdown.classList.contains('active')) {
                    dropdownArrow.style.transform = 'rotate(180deg)';
                } else {
                    dropdownArrow.style.transform = 'rotate(0deg)';
                }
            }
        });
    }

    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        // Close profile dropdown if clicked outside
        if (profileDropdown && profileDropdown.classList.contains('active')) {
            if (!userProfile.contains(e.target)) {
                profileDropdown.classList.remove('active');
                if (dropdownArrow) dropdownArrow.style.transform = 'rotate(0deg)';
            }
        }
        
        // Close sidebar if clicked outside (already handled by overlay, but just in case)
        if (sideTab && sideTab.classList.contains('active') && !sideTab.contains(e.target) && !hamburger.contains(e.target)) {
             // This is mostly handled by overlay, but good backup
        }
    });

    /* ============================
       Smooth Scrolling (Existing)
       ============================ */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || !targetId.startsWith('#')) return; // Allow normal links if any
            
            e.preventDefault();
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    /* ============================
       Cloud Animation (Existing)
       ============================ */
    const clouds = document.querySelectorAll('.cloud');
    clouds.forEach(cloud => {
        cloud.addEventListener('animationiteration', () => {
            const newOpacity = Math.random() * 0.5 + 0.4;
            cloud.style.opacity = newOpacity;
        });
    });

    /* ============================
       Illustration Tilt (Existing)
       ============================ */
    const circle = document.querySelector('.illustration-circle');
    if (circle) {
        circle.addEventListener('mousemove', (e) => {
            const rect = circle.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const xPct = x / rect.width - 0.5;
            const yPct = y / rect.height - 0.5;
            
            circle.style.transform = `perspective(1000px) rotateY(${xPct * 10}deg) rotateX(${-yPct * 10}deg)`;
        });

        circle.addEventListener('mouseleave', () => {
            circle.style.transform = 'none';
        });
    }

    /* ============================
       Character Interaction (Bounce & Drag)
       ============================ */
    const characterContainer = document.getElementById('character-container');
    const illustrationCircle = document.querySelector('.illustration-circle');

    if (characterContainer && illustrationCircle) {
        // Physics state
        let posX = 0;
        let posY = 0;
        let velX = (Math.random() - 0.5) * 4; // Random speed
        let velY = (Math.random() - 0.5) * 4;
        let isDragging = false;
        let dragStartX = 0;
        let dragStartY = 0;
        let initialPosX = 0;
        let initialPosY = 0;
        
        // Constants
        const circleRadius = 250; // Half of 500px
        const charRadius = 75;    // Half of 150px
        const boundaryRadius = circleRadius - charRadius;
        const bounceDamping = 1.0; // Perfectly elastic collision

        // Game Loop
        function animate() {
            if (!isDragging) {
                // Update position
                posX += velX;
                posY += velY;

                // Collision Detection
                const dist = Math.sqrt(posX * posX + posY * posY);
                
                if (dist >= boundaryRadius) {
                    // Normalize position vector (Normal vector at collision point)
                    const nx = posX / dist;
                    const ny = posY / dist;

                    // Reflect velocity vector: V_new = V - 2(V dot N)N
                    const dotProduct = velX * nx + velY * ny;
                    
                    // Only reflect if moving towards the wall (dotProduct > 0)
                    if (dotProduct > 0) {
                        velX = (velX - 2 * dotProduct * nx) * bounceDamping;
                        velY = (velY - 2 * dotProduct * ny) * bounceDamping;
                        
                        // Push back inside to prevent sticking
                        posX = nx * boundaryRadius;
                        posY = ny * boundaryRadius;
                    }
                }
            }

            // Apply transform
            // -50% -50% is handled by CSS to center the element, we just add the offset
            characterContainer.style.transform = `translate(calc(-50% + ${posX}px), calc(-50% + ${posY}px))`;
            
            requestAnimationFrame(animate);
        }

        // Start animation
        animate();

        // Drag Logic
        characterContainer.addEventListener('mousedown', (e) => {
            isDragging = true;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            initialPosX = posX;
            initialPosY = posY;
            characterContainer.style.cursor = 'grabbing';
            e.stopPropagation(); // Prevent tilt effect while dragging
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            const deltaX = e.clientX - dragStartX;
            const deltaY = e.clientY - dragStartY;

            posX = initialPosX + deltaX;
            posY = initialPosY + deltaY;

            // Clamp to circle boundary
            const dist = Math.sqrt(posX * posX + posY * posY);
            if (dist > boundaryRadius) {
                const angle = Math.atan2(posY, posX);
                posX = Math.cos(angle) * boundaryRadius;
                posY = Math.sin(angle) * boundaryRadius;
            }
        });

        window.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                characterContainer.style.cursor = 'grab';
                
                // Add a little "throw" momentum (optional, just randomize for now or keep zero)
                // For simplicity, let's just give it a random push if it was stopped
                if (Math.abs(velX) < 0.1 && Math.abs(velY) < 0.1) {
                    velX = (Math.random() - 0.5) * 5;
                    velY = (Math.random() - 0.5) * 5;
                }
            }
        });
    }
});
