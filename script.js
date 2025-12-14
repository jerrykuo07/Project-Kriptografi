// Hill Cipher 2x2 Implementation

// Fungsi untuk menghitung GCD (Greatest Common Divisor)
function gcd(a, b) {
    while (b !== 0) {
        let temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}

// Fungsi untuk menghitung modular inverse
function modInverse(a, m) {
    a = ((a % m) + m) % m;
    for (let x = 1; x < m; x++) {
        if ((a * x) % m === 1) {
            return x;
        }
    }
    return null;
}

// Fungsi untuk menghitung determinan matriks 2x2
function determinant(matrix) {
    return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
}

// Fungsi untuk menghitung inverse matriks 2x2 mod 26
function inverseMatrix(matrix) {
    const det = determinant(matrix);
    const detMod = ((det % 26) + 26) % 26;
    
    // Cek apakah determinan relatif prima dengan 26
    if (gcd(detMod, 26) !== 1) {
        return null;
    }
    
    const detInv = modInverse(detMod, 26);
    
    // Matriks adjugate
    const inverse = [
        [matrix[1][1], -matrix[0][1]],
        [-matrix[1][0], matrix[0][0]]
    ];
    
    // Kalikan dengan determinan inverse dan mod 26
    for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
            inverse[i][j] = ((inverse[i][j] * detInv) % 26 + 26) % 26;
        }
    }
    
    return inverse;
}

// Fungsi untuk validasi kunci
function validateKey(matrix) {
    const det = determinant(matrix);
    const detMod = ((det % 26) + 26) % 26;
    return gcd(detMod, 26) === 1;
}

// Fungsi untuk membersihkan teks (hanya huruf dan spasi)
function cleanText(text) {
    return text.toUpperCase().replace(/[^A-Z ]/g, '');
}

// Fungsi enkripsi Hill Cipher
function encrypt(plaintext, keyMatrix) {
    const clean = cleanText(plaintext);
    let result = '';
    let steps = [];
    
    steps.push({
        title: 'Teks yang dibersihkan',
        content: `Plaintext: ${clean}`
    });
    
    steps.push({
        title: 'Matriks Kunci',
        content: `K = [[${keyMatrix[0][0]}, ${keyMatrix[0][1]}], [${keyMatrix[1][0]}, ${keyMatrix[1][1]}]]`
    });
    
    // Pisahkan per kata (berdasarkan spasi)
    const words = clean.split(' ');
    let blockCounter = 0;
    
    for (let wordIndex = 0; wordIndex < words.length; wordIndex++) {
        let word = words[wordIndex];
        
        if (word.length === 0) continue;
        
        steps.push({
            title: `Kata ${wordIndex + 1}: "${word}"`,
            content: `Memproses kata: ${word}`
        });
        
        // Padding jika panjang kata ganjil
        if (word.length % 2 !== 0) {
            word += 'X';
            steps.push({
                title: `Padding kata ${wordIndex + 1}`,
                content: `Kata memiliki panjang ganjil, ditambahkan 'X': ${word}`
            });
        }
        
        let encryptedWord = '';
        
        // Proses per 2 karakter dalam kata
        for (let i = 0; i < word.length; i += 2) {
            blockCounter++;
            const p1 = word.charCodeAt(i) - 65;
            const p2 = word.charCodeAt(i + 1) - 65;
            
            // Perkalian matriks
            const c1 = (keyMatrix[0][0] * p1 + keyMatrix[0][1] * p2) % 26;
            const c2 = (keyMatrix[1][0] * p1 + keyMatrix[1][1] * p2) % 26;
            
            encryptedWord += String.fromCharCode(c1 + 65);
            encryptedWord += String.fromCharCode(c2 + 65);
            
            steps.push({
                title: `Blok ${blockCounter}: ${word[i]}${word[i+1]}`,
                content: `P = [${p1}, ${p2}]<br>` +
                         `C = K × P mod 26<br>` +
                         `C[0] = (${keyMatrix[0][0]}×${p1} + ${keyMatrix[0][1]}×${p2}) mod 26 = ${c1}<br>` +
                         `C[1] = (${keyMatrix[1][0]}×${p1} + ${keyMatrix[1][1]}×${p2}) mod 26 = ${c2}<br>` +
                         `Hasil: ${String.fromCharCode(c1 + 65)}${String.fromCharCode(c2 + 65)}`
            });
        }
        
        result += encryptedWord;
        
        // Tambahkan spasi setelah kata (kecuali kata terakhir)
        if (wordIndex < words.length - 1) {
            result += ' ';
        }
        
        steps.push({
            title: `Hasil enkripsi kata ${wordIndex + 1}`,
            content: `"${words[wordIndex]}" → "${encryptedWord}"`
        });
    }
    
    steps.push({
        title: 'Hasil Akhir',
        content: `Ciphertext: ${result}`
    });
    
    return { result, steps };
}

// Fungsi dekripsi Hill Cipher
function decrypt(ciphertext, keyMatrix) {
    const clean = cleanText(ciphertext);
    let result = '';
    let steps = [];
    
    const invMatrix = inverseMatrix(keyMatrix);
    
    if (!invMatrix) {
        return { 
            result: 'Error: Matriks tidak dapat diinversi', 
            steps: [{ 
                title: 'Error', 
                content: 'Matriks kunci tidak memiliki inverse modulo 26' 
            }] 
        };
    }
    
    steps.push({
        title: 'Teks yang dibersihkan',
        content: `Ciphertext: ${clean}`
    });
    
    steps.push({
        title: 'Matriks Kunci',
        content: `K = [[${keyMatrix[0][0]}, ${keyMatrix[0][1]}], [${keyMatrix[1][0]}, ${keyMatrix[1][1]}]]`
    });
    
    steps.push({
        title: 'Inverse Matriks Kunci',
        content: `K⁻¹ = [[${invMatrix[0][0]}, ${invMatrix[0][1]}], [${invMatrix[1][0]}, ${invMatrix[1][1]}]]`
    });
    
    // Pisahkan per kata (berdasarkan spasi)
    const words = clean.split(' ');
    let blockCounter = 0;
    
    for (let wordIndex = 0; wordIndex < words.length; wordIndex++) {
        const word = words[wordIndex];
        
        if (word.length === 0) continue;
        
        steps.push({
            title: `Kata ${wordIndex + 1}: "${word}"`,
            content: `Memproses kata: ${word}`
        });
        
        let decryptedWord = '';
        
        // Proses per 2 karakter dalam kata
        for (let i = 0; i < word.length; i += 2) {
            if (i + 1 >= word.length) break;
            
            blockCounter++;
            const c1 = word.charCodeAt(i) - 65;
            const c2 = word.charCodeAt(i + 1) - 65;
            
            // Perkalian dengan inverse matrix
            const p1 = (invMatrix[0][0] * c1 + invMatrix[0][1] * c2) % 26;
            const p2 = (invMatrix[1][0] * c1 + invMatrix[1][1] * c2) % 26;
            
            decryptedWord += String.fromCharCode(p1 + 65);
            decryptedWord += String.fromCharCode(p2 + 65);
            
            steps.push({
                title: `Blok ${blockCounter}: ${word[i]}${word[i+1]}`,
                content: `C = [${c1}, ${c2}]<br>` +
                         `P = K⁻¹ × C mod 26<br>` +
                         `P[0] = (${invMatrix[0][0]}×${c1} + ${invMatrix[0][1]}×${c2}) mod 26 = ${p1}<br>` +
                         `P[1] = (${invMatrix[1][0]}×${c1} + ${invMatrix[1][1]}×${c2}) mod 26 = ${p2}<br>` +
                         `Hasil: ${String.fromCharCode(p1 + 65)}${String.fromCharCode(p2 + 65)}`
            });
        }
        
        result += decryptedWord;
        
        // Tambahkan spasi setelah kata (kecuali kata terakhir)
        if (wordIndex < words.length - 1) {
            result += ' ';
        }
        
        steps.push({
            title: `Hasil dekripsi kata ${wordIndex + 1}`,
            content: `"${word}" → "${decryptedWord}"`
        });
    }
    
    steps.push({
        title: 'Hasil Akhir',
        content: `Plaintext: ${result}`
    });
    
    return { result, steps };
}

// Fungsi untuk menampilkan langkah-langkah
function displaySteps(steps) {
    const stepsContent = document.getElementById('stepsContent');
    const stepsSection = document.getElementById('stepsSection');
    
    stepsContent.innerHTML = '';
    
    steps.forEach((step, index) => {
        const stepDiv = document.createElement('div');
        stepDiv.className = 'step-item';
        stepDiv.innerHTML = `
            <div class="step-number">${index + 1}</div>
            <div class="step-content">
                <h4>${step.title}</h4>
                <p>${step.content}</p>
            </div>
        `;
        stepsContent.appendChild(stepDiv);
    });
    
    stepsSection.style.display = 'block';
    
    // Re-render MathJax jika ada
    if (typeof MathJax !== 'undefined') {
        MathJax.Hub.Queue(["Typeset", MathJax.Hub, stepsContent]);
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    const plaintextInput = document.getElementById('plaintext');
    const outputTextarea = document.getElementById('output');
    const encryptBtn = document.getElementById('encryptBtn');
    const decryptBtn = document.getElementById('decryptBtn');
    const validateBtn = document.getElementById('validateKey');
    const copyBtn = document.getElementById('copyBtn');
    const keyStatus = document.getElementById('keyStatus');
    const themeToggle = document.getElementById('themeToggle');
    
    // Fungsi untuk mendapatkan matriks kunci dari input
    function getKeyMatrix() {
        return [
            [
                parseInt(document.getElementById('k11').value) || 0,
                parseInt(document.getElementById('k12').value) || 0
            ],
            [
                parseInt(document.getElementById('k21').value) || 0,
                parseInt(document.getElementById('k22').value) || 0
            ]
        ];
    }
    
    // Validasi kunci
    validateBtn.addEventListener('click', function() {
        const matrix = getKeyMatrix();
        const isValid = validateKey(matrix);
        const det = determinant(matrix);
        const detMod = ((det % 26) + 26) % 26;
        
        if (isValid) {
            keyStatus.innerHTML = `
                <span style="color: #10b981;">✓ Kunci Valid!</span><br>
                Determinan: ${det} (mod 26 = ${detMod})<br>
                GCD(${detMod}, 26) = ${gcd(detMod, 26)}
            `;
            keyStatus.className = 'status-message success';
        } else {
            keyStatus.innerHTML = `
                <span style="color: #ef4444;">✗ Kunci Tidak Valid!</span><br>
                Determinan: ${det} (mod 26 = ${detMod})<br>
                GCD(${detMod}, 26) = ${gcd(detMod, 26)} ≠ 1<br>
                Matriks tidak dapat diinversi.
            `;
            keyStatus.className = 'status-message error';
        }
    });
    
    // Enkripsi
    encryptBtn.addEventListener('click', function() {
        const plaintext = plaintextInput.value;
        const matrix = getKeyMatrix();
        
        if (!plaintext) {
            alert('Masukkan plaintext terlebih dahulu!');
            return;
        }
        
        if (!validateKey(matrix)) {
            alert('Kunci tidak valid! Pastikan determinan relatif prima dengan 26.');
            return;
        }
        
        const { result, steps } = encrypt(plaintext, matrix);
        outputTextarea.value = result;
        displaySteps(steps);
    });
    
    // Dekripsi
    decryptBtn.addEventListener('click', function() {
        const ciphertext = plaintextInput.value;
        const matrix = getKeyMatrix();
        
        if (!ciphertext) {
            alert('Masukkan ciphertext terlebih dahulu!');
            return;
        }
        
        if (!validateKey(matrix)) {
            alert('Kunci tidak valid! Pastikan determinan relatif prima dengan 26.');
            return;
        }
        
        const { result, steps } = decrypt(ciphertext, matrix);
        outputTextarea.value = result;
        displaySteps(steps);
    });
    
    // Copy hasil
    copyBtn.addEventListener('click', function() {
        outputTextarea.select();
        document.execCommand('copy');
        
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Tersalin!';
        
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 2000);
    });
    
    // Theme toggle
    themeToggle.addEventListener('click', function() {
        document.body.classList.toggle('dark-theme');
        localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
    });
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
    }
});