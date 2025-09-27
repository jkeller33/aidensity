const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

class LabSimulation {
    constructor() {
        this.trial = 1;
        this.step = 1;
        this.emptyMass = 0;
        this.filledMass = 0;
        this.volume = 0;
        this.pipetFilled = false;
        this.waterInCylinder = false;
        this.scaleReading = 0;
        this.cylinderVolume = 0;
        this.trialsData = [];
        this.feedback = '';
        
        canvas.addEventListener('click', (e) => this.handleClick(e));
        document.getElementById('density-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') submitDensity();
        });
    }

    drawPipet() {
        ctx.fillStyle = '#808080';
        ctx.fillRect(150, 200, 20, 150);
        ctx.fillRect(155, 350, 10, 30);
        
        if (this.pipetFilled && this.step === 2) {
            ctx.fillStyle = '#0064c8';
            ctx.fillRect(152, 220, 16, 120);
        }
    }

    drawScale() {
        ctx.fillStyle = '#000';
        ctx.fillRect(80, 480, 160, 20);
        ctx.fillRect(155, 420, 10, 60);
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(100, 430);
        ctx.lineTo(220, 430);
        ctx.stroke();
        
        ctx.fillStyle = '#808080';
        ctx.beginPath();
        ctx.ellipse(105, 430, 15, 5, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(215, 430, 15, 5, 0, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(105, 425);
        ctx.lineTo(105, 430);
        ctx.moveTo(215, 425);
        ctx.lineTo(215, 430);
        ctx.stroke();
        
        ctx.fillStyle = '#000';
        ctx.fillRect(130, 450, 60, 25);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(132, 452, 56, 21);
        
        ctx.fillStyle = '#000';
        ctx.font = '16px Arial';
        ctx.fillText(`${this.scaleReading.toFixed(2)}g`, 135, 465);
    }

    drawCylinder() {
        ctx.strokeStyle = '#808080';
        ctx.lineWidth = 3;
        ctx.strokeRect(400, 200, 60, 200);
        
        ctx.fillStyle = '#808080';
        ctx.beginPath();
        ctx.ellipse(430, 400, 35, 10, 0, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.strokeStyle = '#808080';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(450, 205, 15, 0, Math.PI/2);
        ctx.stroke();
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 20; i++) {
            const y = 380 - i * 9;
            if (i % 5 === 0) {
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(400, y);
                ctx.lineTo(415, y);
                ctx.stroke();
                
                ctx.fillStyle = '#000';
                ctx.font = '14px Arial';
                ctx.fillText(i.toString(), 470, y + 4);
            } else {
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(400, y);
                ctx.lineTo(410, y);
                ctx.stroke();
            }
        }
        
        ctx.fillStyle = '#000';
        ctx.font = '14px Arial';
        ctx.fillText('mL', 475, 185);
        
        if (this.waterInCylinder) {
            const waterHeight = this.cylinderVolume * 9;
            ctx.fillStyle = '#add8e6';
            ctx.fillRect(403, 380 - waterHeight, 54, waterHeight);
        }
    }

    drawUI() {
        ctx.fillStyle = '#000';
        ctx.font = '24px Arial';
        ctx.fillText(`Trial ${this.trial} - Step ${this.step}`, 20, 40);
        
        const instructions = [
            "Step 1: Click pipet on scale to weigh empty",
            "Step 2: Click water tap, then pipet on scale to weigh filled",
            "Step 3: Click pipet over cylinder, then read volume",
            "Step 4: Calculate density and enter answer"
        ];
        
        ctx.font = '16px Arial';
        ctx.fillText(instructions[this.step - 1], 20, 70);
        
        let yPos = 100;
        if (this.emptyMass > 0) {
            ctx.fillText(`Empty pipet mass: ${this.emptyMass.toFixed(2)} g`, 20, yPos);
            yPos += 25;
        }
        
        if (this.filledMass > 0) {
            ctx.fillText(`Filled pipet mass: ${this.filledMass.toFixed(2)} g`, 20, yPos);
            yPos += 25;
        }
        
        if (this.volume > 0) {
            ctx.fillText(`Water volume: ${this.volume.toFixed(1)} mL`, 20, yPos);
            yPos += 25;
        }
        
        if (this.step === 4) {
            ctx.fillText("Enter calculated density (g/mL):", 20, yPos);
            document.getElementById('input-container').style.display = 'block';
        } else {
            document.getElementById('input-container').style.display = 'none';
        }
        
        ctx.fillStyle = '#0064c8';
        ctx.fillRect(300, 150, 30, 20);
        ctx.fillStyle = '#000';
        ctx.fillText('Water', 290, 145);
        
        if (this.trialsData.length > 0) {
            ctx.fillText('Completed Trials:', 600, 420);
            this.trialsData.forEach((data, i) => {
                ctx.fillText(`Trial ${i + 1}: ${data.toFixed(3)} g/mL`, 600, 445 + i * 25);
            });
        }
    }

    handleClick(event) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        if (this.step === 1) {
            if (x >= 100 && x <= 220 && y >= 200 && y <= 530) {
                this.emptyMass = Math.round((2.15 + (this.hashCode(this.trial.toString()) % 100) / 1000) * 100) / 100;
                this.scaleReading = this.emptyMass;
                this.step = 2;
            }
        } else if (this.step === 2) {
            if (x >= 300 && x <= 330 && y >= 150 && y <= 170) {
                this.pipetFilled = true;
            }
            
            if (this.pipetFilled && x >= 100 && x <= 220 && y >= 200 && y <= 530) {
                const waterMass = 10.2 + (this.hashCode((this.trial * 2).toString()) % 50) / 100;
                this.filledMass = Math.round((this.emptyMass + waterMass) * 100) / 100;
                this.scaleReading = this.filledMass;
                this.step = 3;
            }
        } else if (this.step === 3) {
            if (x >= 400 && x <= 460 && y >= 200 && y <= 400) {
                this.waterInCylinder = true;
                this.pipetFilled = false;
                this.cylinderVolume = Math.round((this.filledMass - this.emptyMass) * 1.02 * 10) / 10;
                this.volume = this.cylinderVolume;
                this.scaleReading = this.emptyMass;
                this.step = 4;
            }
        }
    }

    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash);
    }

    checkDensity(userVal) {
        const waterMass = this.filledMass - this.emptyMass;
        const correctDensity = waterMass / this.volume;
        
        if (Math.abs(userVal - correctDensity) < 0.01) {
            this.feedback = `Correct! Density = ${correctDensity.toFixed(3)} g/mL`;
            this.trialsData.push(userVal);
            
            if (this.trial < 3) {
                this.trial++;
                this.resetTrial();
            } else {
                const avgDensity = this.trialsData.reduce((a, b) => a + b) / this.trialsData.length;
                this.feedback = `Lab complete! Average density: ${avgDensity.toFixed(3)} g/mL`;
            }
        } else {
            this.feedback = `Incorrect. Expected ~${correctDensity.toFixed(3)} g/mL`;
        }
        
        document.getElementById('feedback').textContent = this.feedback;
        document.getElementById('edit-btn').style.display = 'inline-block';
    }

    resetTrial() {
        this.step = 1;
        this.emptyMass = 0;
        this.filledMass = 0;
        this.volume = 0;
        this.pipetFilled = false;
        this.waterInCylinder = false;
        this.scaleReading = 0;
        this.cylinderVolume = 0;
        this.feedback = '';
        document.getElementById('density-input').value = '';
        document.getElementById('feedback').textContent = '';
        document.getElementById('edit-btn').style.display = 'none';
    }

    draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.drawPipet();
        this.drawScale();
        this.drawCylinder();
        this.drawUI();
    }
}

const lab = new LabSimulation();

function submitDensity() {
    const input = document.getElementById('density-input');
    const userVal = parseFloat(input.value);
    
    if (!isNaN(userVal)) {
        lab.checkDensity(userVal);
    }
}

function editAnswer() {
    document.getElementById('density-input').value = '';
    document.getElementById('feedback').textContent = '';
    document.getElementById('edit-btn').style.display = 'none';
    lab.feedback = '';
}

function animate() {
    lab.draw();
    requestAnimationFrame(animate);
}

animate();
