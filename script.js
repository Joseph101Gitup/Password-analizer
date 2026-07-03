document.addEventListener('DOMContentLoaded', () => {
    const passwordInput = document.getElementById('password-input');
    const toggleBtn = document.getElementById('toggle-password');
    const entropyValue = document.getElementById('entropy-value');
    const entropyProgress = document.getElementById('entropy-progress');
    const poolValue = document.getElementById('pool-value');
    const poolChipsContainer = document.getElementById('pool-chips');
    
    const timePC = document.getElementById('time-pc');
    const timeGPU = document.getElementById('time-gpu');
    const timeSuper = document.getElementById('time-super');

    const characterPools = [
        { name: 'Lowercase', regex: /[a-z]/, size: 26, label: 'abc' },
        { name: 'Uppercase', regex: /[A-Z]/, size: 26, label: 'ABC' },
        { name: 'Numbers', regex: /[0-9]/, size: 10, label: '123' },
        { name: 'Symbols', regex: /[^a-zA-Z0-9\s]/, size: 32, label: '!@#' },
        { name: 'Spaces', regex: /\s/, size: 1, label: '␣' }
    ];

    // Initialize chips
    characterPools.forEach(pool => {
        const chip = document.createElement('div');
        chip.className = 'chip';
        chip.textContent = pool.label;
        chip.id = `chip-${pool.name.toLowerCase()}`;
        poolChipsContainer.appendChild(chip);
    });

    toggleBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
    });

    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        updateAnalysis(password);
    });

    function updateAnalysis(password) {
        if (!password) {
            resetUI();
            return;
        }

        let totalPoolSize = 0;
        characterPools.forEach(pool => {
            const chip = document.getElementById(`chip-${pool.name.toLowerCase()}`);
            if (pool.regex.test(password)) {
                totalPoolSize += pool.size;
                chip.classList.add('active');
            } else {
                chip.classList.remove('active');
            }
        });

        // Entropy Formula: H = L * log2(N)
        const length = password.length;
        const entropy = totalPoolSize > 0 ? (length * Math.log2(totalPoolSize)) : 0;
        
        entropyValue.innerHTML = `${Math.floor(entropy)} <small>bits</small>`;
        poolValue.innerHTML = `${totalPoolSize} <small>chars</small>`;

        // Update progress bar color and width
        const percentage = Math.min((entropy / 128) * 100, 100);
        entropyProgress.style.width = `${percentage}%`;
        
        if (entropy < 40) entropyProgress.style.background = '#f85149'; // Danger
        else if (entropy < 80) entropyProgress.style.background = '#d29922'; // Warning
        else entropyProgress.style.background = '#3fb950'; // Success

        updateCrackTimes(entropy);
    }

    function updateCrackTimes(entropy) {
        const combinations = Math.pow(2, entropy);
        
        const hashesPerSec = {
            pc: 1e7,        // 10 Million h/s
            gpu: 1e11,      // 100 Billion h/s
            super: 1e13     // 10 Trillion h/s
        };

        timePC.textContent = formatTime(combinations / hashesPerSec.pc);
        timeGPU.textContent = formatTime(combinations / hashesPerSec.gpu);
        timeSuper.textContent = formatTime(combinations / hashesPerSec.super);
    }

    function formatTime(seconds) {
        if (seconds < 1) return 'Instant';
        if (seconds < 60) return `${Math.floor(seconds)}s`;
        
        const minutes = seconds / 60;
        if (minutes < 60) return `${Math.floor(minutes)}m`;
        
        const hours = minutes / 60;
        if (hours < 24) return `${Math.floor(hours)}h`;
        
        const days = hours / 24;
        if (days < 365) return `${Math.floor(days)}d`;
        
        const years = days / 365;
        if (years < 1e6) return `${Math.floor(years)}y`;
        if (years < 1e9) return `${Math.floor(years / 1e6)}M years`;
        return 'Centuries';
    }

    function resetUI() {
        entropyValue.innerHTML = `0 <small>bits</small>`;
        poolValue.innerHTML = `0 <small>chars</small>`;
        entropyProgress.style.width = '0%';
        document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        timePC.textContent = 'Instant';
        timeGPU.textContent = 'Instant';
        timeSuper.textContent = 'Instant';
    }
});
