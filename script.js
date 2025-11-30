// ======================= CONSTANTS & BASIC HELPERS =======================

const ACTIVATION_KEY = "7922691122691179";
const LICENSE_STORAGE_KEY = "TB_QP_LICENSE_V1";

const MM_TO_PX = 3.78;

const qs = sel => document.querySelector(sel);
const qsa = sel => Array.from(document.querySelectorAll(sel));

let currentLanguage = "en";
let questions = [];

const translations = {
    en: {
        questionType: 'Question Type',
        mcq: 'MCQ',
        fillBlanks: 'Fill in the Blanks',
        trueFalse: 'True/False',
        descriptive: 'Descriptive'
    },
    hi: {
        questionType: 'प्रश्न प्रकार',
        mcq: 'बहुविकल्पीय',
        fillBlanks: 'रिक्त स्थान भरें',
        trueFalse: 'सत्य/असत्य',
        descriptive: 'वर्णनात्मक'
    },
    ka: {
        questionType: 'ಪ್ರಶ್ನೆ ಪ್ರಕಾರ',
        mcq: 'ಬಹು-ಆಯ್ಕೆ',
        fillBlanks: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿಸಿ',
        trueFalse: 'ಸತ್ಯ/ಸುಳ್ಳು',
        descriptive: 'ವರ್ಣನಾತ್ಮಕ'
    },
    ta: {
        questionType: 'கேள்வி வகை',
        mcq: 'பல தேர்வு',
        fillBlanks: 'வெற்றிடங்களை நிரப்பவும்',
        trueFalse: 'உண்மை/பொய்',
        descriptive: 'விளக்கமான'
    },
    te: {
        questionType: 'ప్రశ్న రకం',
        mcq: 'బహువికల్ప ప్రశ్న',
        fillBlanks: 'ఖాళీలను నింపండి',
        trueFalse: 'నిజం/అబద్ధం',
        descriptive: 'వర్ణనాత్మక'
    }
};

function todayISO() {
    return new Date().toISOString().split("T")[0];
}

// ======================= ACTIVATION / LICENSE =======================

function loadLicense() {
    try {
        const txt = localStorage.getItem(LICENSE_STORAGE_KEY);
        if (!txt) return null;
        return JSON.parse(txt);
    } catch {
        return null;
    }
}

function saveLicense(license) {
    localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(license));
}

function isLicenseValid(license) {
    if (!license || !license.expiresOn) return false;
    const today = new Date();
    const expiry = new Date(license.expiresOn);
    return today <= expiry;
}

function showActivationScreen() {
    qs("#activationOverlay").style.display = "flex";
    qs("#appRoot").classList.add("hidden");
}

function showApp() {
    qs("#activationOverlay").style.display = "none";
    qs("#appRoot").classList.remove("hidden");
}

function handleActivation() {
    const input = qs("#activationKeyInput").value.trim();
    const msg = qs("#activationMessage");

    if (input === ACTIVATION_KEY) {
        const now = new Date();
        const expiry = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

        const license = {
            key: ACTIVATION_KEY,
            activatedOn: now.toISOString(),
            expiresOn: expiry.toISOString()
        };

        saveLicense(license);

        msg.textContent = 'Welcome to TrueBits. You have subscribed 1 Year Subscription.';
        msg.classList.remove("error");
        msg.classList.add("success");

        setTimeout(() => {
            showApp();
        }, 700);
    } else {
        msg.textContent = 'Activation failed. Please contact +91 9036301914 – TrueBits Admin "SRINIVAS K V".';
        msg.classList.remove("success");
        msg.classList.add("error");
    }
}

// ======================= PAGE SETUP =======================

const pageSizesMM = {
    A4: { w: 210, h: 297 },
    A5: { w: 148, h: 210 },
    A3: { w: 297, h: 420 },
    Letter: { w: 216, h: 279 },
    Legal: { w: 216, h: 356 }
};

function applyPageSetup() {
    const sizeKey = qs("#pageSizeSelect").value || "A4";
    const orientation = qs("#pageOrientationSelect").value || "portrait";
    const mt = Number(qs("#marginTopInput").value) || 15;
    const mb = Number(qs("#marginBottomInput").value) || 15;
    const ml = Number(qs("#marginLeftInput").value) || 15;
    const mr = Number(qs("#marginRightInput").value) || 15;

    const ps = pageSizesMM[sizeKey];
    if (!ps) return;

    let w = ps.w;
    let h = ps.h;
    if (orientation === "landscape") {
        [w, h] = [h, w];
    }

    const preview = qs("#previewContent");
    const wrapper = qs("#previewWrapper");

    const widthPx = w * MM_TO_PX;
    const heightPx = h * MM_TO_PX;

    // Set wrapper scrollable and center page
    wrapper.style.justifyContent = "center";
    preview.style.width = widthPx + "px";
    preview.style.minHeight = heightPx + "px";

    // Margins as padding
    preview.style.paddingTop = mt + "mm";
    preview.style.paddingBottom = mb + "mm";
    preview.style.paddingLeft = ml + "mm";
    preview.style.paddingRight = mr + "mm";
}

function resetPageSetup() {
    qs("#pageSizeSelect").value = "A4";
    qs("#pageOrientationSelect").value = "portrait";
    qs("#marginTopInput").value = 15;
    qs("#marginBottomInput").value = 15;
    qs("#marginLeftInput").value = 15;
    qs("#marginRightInput").value = 15;
    applyPageSetup();
}

// ======================= TEMPLATE LIBRARY =======================

const templates = {

    // 1) Annual Examination
    annual: {
        header: {
            examType: "ANNUAL EXAMINATION - 2025",
            instructions: `1. Answer all questions.\n2. Internal choice is given where applicable.\n3. Write answers neatly and clearly.\n4. Begin each section on a new page.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "100"
        },
        sections: [
            { title: "SECTION A – Objective Type Questions", marksInfo: "(10 × 1 = 10 marks)" },
            { title: "SECTION B – Very Short Answers", marksInfo: "(5 × 2 = 10 marks)" },
            { title: "SECTION C – Short Answers", marksInfo: "(6 × 3 = 18 marks)" },
            { title: "SECTION D – Long Answers", marksInfo: "(4 × 5 = 20 marks)" },
            { title: "SECTION E – Essay / Extended Response", marksInfo: "(2 × 8 = 16 marks)" }
        ]
    },

    // 2) Mid-Term / Unit Test
    midterm: {
        header: {
            examType: "MID-TERM / UNIT TEST",
            instructions: `1. Answer all questions.\n2. Each question carries equal marks.\n3. No additional sheets allowed.`,
            classLevel: "",
            subject: "",
            duration: "60",
            maxMarks: "40"
        },
        sections: [
            { title: "PART A – Objective Questions", marksInfo: "(10 × 1 = 10 marks)" },
            { title: "PART B – Short Answers", marksInfo: "(5 × 2 = 10 marks)" },
            { title: "PART C – Long Answers", marksInfo: "(2 × 10 = 20 marks)" }
        ]
    },

    // 3) Quarterly Examination
    quarterly: {
        header: {
            examType: "QUARTERLY EXAMINATION - 2025",
            instructions: `1. Attempt all questions.\n2. Section-wise internal choice available.\n3. Diagrams must be drawn wherever necessary.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "80"
        },
        sections: [
            { title: "SECTION A – MCQ", marksInfo: "(10 × 1 = 10 marks)" },
            { title: "SECTION B – Fill in the Blanks / Match the Following", marksInfo: "(10 × 1 = 10 marks)" },
            { title: "SECTION C – Short Answers", marksInfo: "(6 × 3 = 18 marks)" },
            { title: "SECTION D – Long Answers", marksInfo: "(4 × 5 = 20 marks)" },
            { title: "SECTION E – Map / Diagram Questions", marksInfo: "(2 × 6 = 12 marks)" }
        ]
    },

    // 4) Half-Yearly Examination
    halfyearly: {
        header: {
            examType: "HALF-YEARLY EXAMINATION - 2025",
            instructions: `1. Answer all questions.\n2. Write answers to the point.\n3. Follow the word-limit strictly.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "100"
        },
        sections: [
            { title: "PART A – Objective Section", marksInfo: "(20 marks)" },
            { title: "PART B – Short Answers", marksInfo: "(30 marks)" },
            { title: "PART C – Long Answers", marksInfo: "(50 marks)" }
        ]
    },

    // 5) Practical Theory Support
    practical: {
        header: {
            examType: "PRACTICAL THEORY SUPPORT PAPER",
            instructions: `1. Answer all practical-based questions.\n2. Draw diagrams wherever needed.\n3. Use pencil for diagrams only.`,
            classLevel: "",
            subject: "",
            duration: "90",
            maxMarks: "30"
        },
        sections: [
            { title: "SECTION A – Experiment Based Questions", marksInfo: "(10 marks)" },
            { title: "SECTION B – Viva Questions", marksInfo: "(10 marks)" },
            { title: "SECTION C – Record / Observation Questions", marksInfo: "(10 marks)" }
        ]
    },

    // 6) Internal Assessment
    internal: {
        header: {
            examType: "INTERNAL ASSESSMENT TEST",
            instructions: `1. Attempt all questions.\n2. No negative marking.\n3. Calculator not allowed.`,
            classLevel: "",
            subject: "",
            duration: "40",
            maxMarks: "20"
        },
        sections: [
            { title: "PART A – One Mark Questions", marksInfo: "(5 × 1 = 5 marks)" },
            { title: "PART B – Two Mark Questions", marksInfo: "(3 × 2 = 6 marks)" },
            { title: "PART C – Five Mark Questions", marksInfo: "(1 × 5 = 5 marks)" }
        ]
    },

    // 7) Monthly MCQ Test
    monthly: {
        header: {
            examType: "MONTHLY MCQ PRACTICE TEST",
            instructions: `1. Choose the correct answer.\n2. Each question carries one mark.\n3. No negative marking.`,
            classLevel: "",
            subject: "",
            duration: "45",
            maxMarks: "25"
        },
        sections: [
            { title: "OBJECTIVE TYPE – MCQs", marksInfo: "(25 × 1 = 25 marks)" }
        ]
    },

    // 8) Language Paper
    language: {
        header: {
            examType: "LANGUAGE PAPER – (ENGLISH / KANNADA / HINDI)",
            instructions: `1. Answer all questions.\n2. Grammar questions must follow proper rules.\n3. Write essays neatly.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "80"
        },
        sections: [
            { title: "SECTION A – Reading Comprehension", marksInfo: "" },
            { title: "SECTION B – Grammar", marksInfo: "" },
            { title: "SECTION C – Literature (Prose / Poem)", marksInfo: "" },
            { title: "SECTION D – Writing Skills (Essay / Letter)", marksInfo: "" }
        ]
    },

    // 9) Mathematics Paper
    maths: {
        header: {
            examType: "MATHEMATICS – THEORY EXAMINATION",
            instructions: `1. Figures must be drawn accurately.\n2. Use geometry instruments.\n3. Show all steps clearly.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "80"
        },
        sections: [
            { title: "SECTION A – One Mark Questions", marksInfo: "" },
            { title: "SECTION B – Two Mark Questions", marksInfo: "" },
            { title: "SECTION C – Four Mark Questions", marksInfo: "" },
            { title: "SECTION D – Six Mark Questions", marksInfo: "" }
        ]
    },

    // 10) Science Paper
    science: {
        header: {
            examType: "GENERAL SCIENCE – THEORY",
            instructions: `1. Draw labelled diagrams.\n2. Support your answers with explanation.\n3. Internal choices provided.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "80"
        },
        sections: [
            { title: "SECTION A – Physics", marksInfo: "" },
            { title: "SECTION B – Chemistry", marksInfo: "" },
            { title: "SECTION C – Biology", marksInfo: "" },
            { title: "SECTION D – Diagram Questions", marksInfo: "" }
        ]
    },

    // 11) Social Science
    social: {
        header: {
            examType: "SOCIAL SCIENCE – THEORY PAPER",
            instructions: `1. Attempt all questions.\n2. Map work must be neat.\n3. Write answers point-wise.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "80"
        },
        sections: [
            { title: "SECTION A – History", marksInfo: "" },
            { title: "SECTION B – Civics / Political Science", marksInfo: "" },
            { title: "SECTION C – Geography", marksInfo: "" },
            { title: "SECTION D – Map Work", marksInfo: "" }
        ]
    },

    // 12) Blueprint-Based
    blueprint: {
        header: {
            examType: "BLUEPRINT-BASED QUESTION PAPER",
            instructions: `1. Questions selected according to official blueprint.\n2. Difficulty level distributed as per norms.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "100"
        },
        sections: [
            { title: "SECTION A – Easy Level", marksInfo: "" },
            { title: "SECTION B – Average Level", marksInfo: "" },
            { title: "SECTION C – Difficult Level", marksInfo: "" },
            { title: "SECTION D – Extended Response", marksInfo: "" }
        ]
    },

    // 13) Objective Only
    objective: {
        header: {
            examType: "OBJECTIVE PRACTICE PAPER",
            instructions: `1. Choose the correct option.\n2. No negative marking unless specified.`,
            classLevel: "",
            subject: "",
            duration: "60",
            maxMarks: "50"
        },
        sections: [
            { title: "MCQ SECTION – 50 Questions", marksInfo: "(50 × 1 = 50 marks)" }
        ]
    },

    // 14) Descriptive Only
    descriptive: {
        header: {
            examType: "DESCRIPTIVE ANSWER PRACTICE PAPER",
            instructions: `1. Write answers in your own words.\n2. Follow the word limit strictly.`,
            classLevel: "",
            subject: "",
            duration: "180",
            maxMarks: "50"
        },
        sections: [
            { title: "SECTION A – Long Answer Questions", marksInfo: "" },
            { title: "SECTION B – Essay / Extended Response", marksInfo: "" }
        ]
    },

    // 15) Project / Assignment Sheet
    assignment: {
        header: {
            examType: "PROJECT / ASSIGNMENT QUESTION SHEET",
            instructions: `1. Complete the project before the due date.\n2. Attach photographs / diagrams if required.\n3. Submission after deadline will be penalised.`,
            classLevel: "",
            subject: "",
            duration: "",
            maxMarks: ""
        },
        sections: [
            { title: "PROJECT TITLE", marksInfo: "" },
            { title: "OBJECTIVES OF THE PROJECT", marksInfo: "" },
            { title: "TASK / PROJECT DESCRIPTION", marksInfo: "" },
            { title: "MARKING SCHEME", marksInfo: "" }
        ]
    }
};

// ======================= TEMPLATE HANDLER =======================

function loadTemplate() {
    const key = qs("#templateSelector").value;
    if (!key) return;
    const temp = templates[key];
    if (!temp) return;

    // Fill core header-level fields
    // class, subject, duration, instructions (school/board remain user's)
    if (temp.header.classLevel !== undefined) {
        qs("#classLevel").value = temp.header.classLevel || "";
    }
    if (temp.header.subject !== undefined) {
        qs("#subject").value = temp.header.subject || "";
    }
    if (temp.header.duration !== undefined) {
        qs("#duration").value = temp.header.duration || "";
    }
    if (temp.header.instructions) {
        qs("#instructions").value = temp.header.instructions;
    }

    // Build questions = sections as headings
    questions = [];
    temp.sections.forEach((section, i) => {
        questions.push({
            id: Date.now() + i,
            text: section.title + (section.marksInfo ? " " + section.marksInfo : ""),
            marks: 0,
            type: "descriptive",
            options: []
        });
    });

    renderQuestions();
    generatePaper();
}

// ======================= LANGUAGE HANDLER =======================

function changeLanguage(lang, btn) {
    currentLanguage = lang;
    qsa(".lang-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    // We keep labels English-only in UI, but questions remain as entered.
    renderQuestions();
}

// ======================= QUESTIONS – INPUT SIDE =======================

function addQuestion() {
    const question = {
        id: Date.now(),
        text: '',
        marks: 1,
        type: 'descriptive',
        options: ['Option A', 'Option B', 'Option C', 'Option D']
    };
    questions.push(question);
    renderQuestions();
}

function renderQuestions() {
    const container = qs('#questionsContainer');
    container.innerHTML = '';

    questions.forEach((q, index) => {
        const div = document.createElement("div");
        div.className = "question-input-group";
        div.innerHTML = `
            <div class="question-header">
                <input type="text" placeholder="Question ${index + 1}" value="${q.text}"
                    onchange="updateQuestion(${q.id}, 'text', this.value)">
                <input type="number" class="marks-input" placeholder="Marks" min="0" value="${q.marks}"
                    onchange="updateQuestion(${q.id}, 'marks', this.value)">
            </div>

            <select onchange="updateQuestion(${q.id}, 'type', this.value)" style="margin-bottom: 8px;">
                <option value="mcq" ${q.type === 'mcq' ? 'selected' : ''}>MCQ</option>
                <option value="fillBlanks" ${q.type === 'fillBlanks' ? 'selected' : ''}>Fill Blanks</option>
                <option value="trueFalse" ${q.type === 'trueFalse' ? 'selected' : ''}>True/False</option>
                <option value="descriptive" ${q.type === 'descriptive' ? 'selected' : ''}>Descriptive</option>
            </select>

            ${q.type === 'mcq' ? `
                <div style="font-size: 11px; font-weight: 600; margin-bottom: 5px; color: #666;">Options:</div>
                ${q.options.map((opt, i) => `
                    <input type="text" placeholder="Option ${String.fromCharCode(65 + i)}" value="${opt}"
                        onchange="updateQuestionOption(${q.id}, ${i}, this.value)" style="font-size: 12px; margin-bottom: 3px;">
                `).join('')}
            ` : ''}

            <button class="btn btn-danger" style="width: 100%; margin-top: 5px;" onclick="removeQuestion(${q.id})">
                Remove
            </button>
        `;
        container.appendChild(div);
    });
}

function updateQuestion(id, field, value) {
    const q = questions.find(q => q.id === id);
    if (!q) return;
    if (field === 'marks') {
        q.marks = parseInt(value || '0', 10);
    } else {
        q[field] = value;
    }
}

function updateQuestionOption(id, optIndex, value) {
    const q = questions.find(q => q.id === id);
    if (!q) return;
    q.options[optIndex] = value;
}

function removeQuestion(id) {
    questions = questions.filter(q => q.id !== id);
    renderQuestions();
}

function clearAllQuestions() {
    if (confirm('Are you sure? This will delete all questions.')) {
        questions = [];
        renderQuestions();
        qs("#previewContent").innerHTML = `
            <div class="empty-state">
                <div style="font-size: 48px; margin-bottom: 10px;">📄</div>
                <div>Your Question Paper will appear here</div>
                <div style="font-size: 12px; color: #ccc; margin-top: 10px;">
                    Add questions and click "Generate Paper"
                </div>
            </div>
        `;
    }
}

// ======================= PAPER GENERATION =======================

function generatePaper() {
    if (!questions.length) {
        alert('Please add at least one question first!');
        return;
    }

    const schoolName = qs('#schoolName').value;
    const board = qs('#board').value;
    const classLevel = qs('#classLevel').value;
    const subject = qs('#subject').value;
    const examDate = qs('#examDate').value;
    const duration = qs('#duration').value;
    const teacherName = qs('#teacherName').value;
    const instructions = qs('#instructions').value;

    let totalMarks = 0;
    questions.forEach(q => totalMarks += parseInt(q.marks || 0, 10));

    let html = `
        <div class="govt-header">
            <div class="govt-header-top">GOVERNMENT OF KARNATAKA</div>
            <div class="school-name">${schoolName || "SCHOOL / COLLEGE NAME"}</div>
            <div style="font-size: 12px; color: #666;">${board || ""}</div>
        </div>

        <div class="exam-details">
            <div class="exam-detail-item">
                <div class="exam-detail-label">Class/Grade</div>
                <div class="exam-detail-value">${classLevel || "-"}</div>
            </div>
            <div class="exam-detail-item">
                <div class="exam-detail-label">Subject</div>
                <div class="exam-detail-value">${subject || "-"}</div>
            </div>
            <div class="exam-detail-item">
                <div class="exam-detail-label">Total Marks</div>
                <div class="exam-detail-value">${totalMarks}</div>
            </div>
        </div>

        <div class="exam-details" style="margin-top: 10px;">
            <div class="exam-detail-item">
                <div class="exam-detail-label">Duration</div>
                <div class="exam-detail-value">${duration || '—'} Minutes</div>
            </div>
            <div class="exam-detail-item">
                <div class="exam-detail-label">Date</div>
                <div class="exam-detail-value">${examDate || 'N/A'}</div>
            </div>
            <div class="exam-detail-item">
                <div class="exam-detail-label">Set by</div>
                <div class="exam-detail-value">${teacherName || 'Teacher'}</div>
            </div>
        </div>

        <div class="instructions-section">
            <div class="instructions-title">INSTRUCTIONS:</div>
            <div class="instructions-text">${(instructions || '').split('\n').join('<br>')}</div>
        </div>

        <div class="questions-section">
    `;

    questions.forEach((q, index) => {
        html += `
            <div class="question-item">
                <div style="margin-bottom: 8px; overflow: hidden;">
                    <span class="question-number">Q${index + 1}.</span>
                    <span class="question-text">${q.text || ''}</span>
                    <span class="question-marks">[${q.marks || 0}]</span>
                </div>
        `;

        if (q.type === 'mcq') {
            html += `<div style="margin-left: 30px; margin-top: 8px;">`;
            q.options.forEach((opt, i) => {
                html += `<div class="option-item">(${String.fromCharCode(65 + i)}) ${opt}</div>`;
            });
            html += `</div>`;
        } else if (q.type === 'fillBlanks') {
            html += `<div class="option-item" style="margin-top: 8px;">Answer: _________________________________</div>`;
        } else if (q.type === 'trueFalse') {
            html += `<div class="option-item" style="margin-top: 8px;">(A) True &nbsp;&nbsp;&nbsp; (B) False</div>`;
        } else if (q.type === 'descriptive') {
            html += `<div class="option-item" style="margin-top: 8px; color: #999;">[Space for answer in actual exam]</div>`;
        }

        html += `</div>`;
    });

    html += `
        </div>
        <div class="footer-section">
            <div>Total Questions: ${questions.length}</div>
            <div class="total-marks">Total Marks: ${totalMarks}</div>
        </div>
    `;

    qs('#previewContent').innerHTML = html;
    applyPageSetup();
}

// ======================= SAMPLE DATA =======================

function loadSamplePaper() {
    questions = [
        { id: 1, text: 'What is the capital of India?', marks: 1, type: 'mcq', options: ['Delhi', 'Mumbai', 'Bangalore', 'Chennai'] },
        { id: 2, text: 'The formula for area of circle is ___________', marks: 2, type: 'fillBlanks', options: [] },
        { id: 3, text: 'Water boils at 100°C. True or False?', marks: 1, type: 'trueFalse', options: [] },
        { id: 4, text: 'Explain the process of photosynthesis in plants.', marks: 3, type: 'descriptive', options: [] }
    ];
    renderQuestions();
    generatePaper();
}

// ======================= SAVE / LOAD JSON =======================

function downloadJSON() {
    const data = {
        school: qs('#schoolName').value,
        board: qs('#board').value,
        class: qs('#classLevel').value,
        subject: qs('#subject').value,
        examDate: qs('#examDate').value,
        duration: qs('#duration').value,
        teacherName: qs('#teacherName').value,
        instructions: qs('#instructions').value,
        questions: questions
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Question_Paper_${data.subject || 'Subject'}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function loadJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            qs('#schoolName').value = data.school || '';
            qs('#board').value = data.board || 'KARNATAKA BOARD';
            qs('#classLevel').value = data.class || '';
            qs('#subject').value = data.subject || '';
            qs('#examDate').value = data.examDate || '';
            qs('#duration').value = data.duration || '180';
            qs('#teacherName').value = data.teacherName || '';
            qs('#instructions').value = data.instructions || '';
            questions = data.questions || [];
            renderQuestions();
            generatePaper();
        } catch (err) {
            alert('Error loading file: ' + err.message);
        }
    };
    reader.readAsText(file);
}

// ======================= INIT =======================

document.addEventListener("DOMContentLoaded", () => {
    // Activation
    const license = loadLicense();
    if (!isLicenseValid(license)) {
        showActivationScreen();
    } else {
        showApp();
    }

    qs("#activationSubmitBtn").addEventListener("click", handleActivation);
    qs("#activationKeyInput").addEventListener("keyup", e => {
        if (e.key === "Enter") handleActivation();
    });

    // Basic setup
    applyPageSetup();
    renderQuestions();
});
