// =========================================================================
// الخطوة 2: الكبسلة وحماية البيانات (Classes & Encapsulation)
// =========================================================================
class Student {
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, g1, g2, g3, attendance) {
        if (!name || name.trim() === "") {
            throw new Error("يرجى إدخال اسم الطالب؛ لا يمكن ترك حقل الاسم فارغاً.");
        }
        this.name = name.trim();
        this.grade1 = g1;
        this.grade2 = g2;
        this.grade3 = g3;
        this.attendance = attendance;
    }

    // دالة داخلية للتحقق من صحة الدرجات ونسبة الحضور
    #validateNumber(value, fieldLabel) {
        if (value === "" || value === null || value === undefined || isNaN(value)) {
            throw new Error(`حقل "${fieldLabel}" فارغ! يرجى إدخال قيمة رقمية صحيحة.`);
        }
        const numericValue = Number(value);
        if (numericValue < 0 || numericValue > 100) {
            throw new Error(`قيمة "${fieldLabel}" (${numericValue}) غير صالحة! يجب أن تكون بين 0 و 100.`);
        }
        return numericValue;
    }

    // دوال set و get لحماية الحقول المخفية (#)
    set grade1(value) {
        this.#grade1 = this.#validateNumber(value, "درجة المادة الأولى");
    }
    get grade1() {
        return this.#grade1;
    }

    set grade2(value) {
        this.#grade2 = this.#validateNumber(value, "درجة المادة الثانية");
    }
    get grade2() {
        return this.#grade2;
    }

    set grade3(value) {
        this.#grade3 = this.#validateNumber(value, "درجة المادة الثالثة");
    }
    get grade3() {
        return this.#grade3;
    }

    set attendance(value) {
        this.#attendance = this.#validateNumber(value, "نسبة الحضور");
    }
    get attendance() {
        return this.#attendance;
    }

    // حساب متوسط درجات الطالب
    getAverage() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }
}

// =========================================================================
// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء (DOM & Try/Catch)
// =========================================================================
const studentsList = [];

// الإمساك بجميع عناصر الشاشة باستخدام getElementById
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const demoDataBtn = document.getElementById("demoDataBtn");

const errorBox = document.getElementById("errorBox");
const errorText = document.getElementById("errorText");
const successToast = document.getElementById("successToast");
const studentsListBox = document.getElementById("studentsListBox");
const mercyReportBox = document.getElementById("mercyReportBox");

// عناصر الإحصائيات
const totalStudentsCount = document.getElementById("totalStudentsCount");
const passedStudentsCount = document.getElementById("passedStudentsCount");
const mercyCandidatesCount = document.getElementById("mercyCandidatesCount");

// تحديث الإحصائيات العلوية
function updateStats() {
    totalStudentsCount.textContent = studentsList.length;

    const passed = studentsList.filter(s => s.getAverage() >= 50).length;
    const mercyCandidates = studentsList.filter(s => {
        const avg = s.getAverage();
        return avg >= 40 && avg <= 49;
    }).length;

    passedStudentsCount.textContent = passed;
    mercyCandidatesCount.textContent = mercyCandidates;
}

// عرض قائمة الطلاب المسجلين على الشاشة
function renderStudentsList() {
    updateStats();

    if (studentsList.length === 0) {
        studentsListBox.innerHTML = `
            <div class="empty-state text-center py-4 text-muted">
                <i class="bi bi-inbox fs-1 d-block mb-2 opacity-50"></i>
                <p class="mb-0">لا يوجد طلاب مسجلون حالياً. ابدأ بإضافة طالب أو اضغط على "إدراج بيانات تجريبية".</p>
            </div>
        `;
        return;
    }

    studentsListBox.innerHTML = studentsList.map((student, index) => {
        const avg = student.getAverage();
        let statusClass = "status-fail";
        let badgeHTML = `<span class="badge bg-danger-subtle text-danger rounded-pill">راسب (${avg.toFixed(1)})</span>`;

        if (avg >= 50) {
            statusClass = "status-pass";
            badgeHTML = `<span class="badge bg-success-subtle text-success rounded-pill">ناجح (${avg.toFixed(1)})</span>`;
        } else if (avg >= 40 && avg <= 49) {
            statusClass = "status-mercy";
            badgeHTML = `<span class="badge bg-warning-subtle text-dark rounded-pill">مرشح للرأفة (${avg.toFixed(1)})</span>`;
        }

        return `
            <div class="student-item ${statusClass} d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <div class="fw-bold fs-6 text-dark">${index + 1}. ${student.name}</div>
                    <div class="small text-muted mt-1">
                        الدرجات: [<strong>${student.grade1}</strong> , <strong>${student.grade2}</strong> , <strong>${student.grade3}</strong>]
                        &nbsp;|&nbsp; الحضور: <strong>${student.attendance}%</strong>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    ${badgeHTML}
                    <button type="button" class="btn btn-sm btn-outline-danger border-0" title="حذف الطالب" onclick="deleteStudent(${index})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

// حذف طالب عند الحاجة
window.deleteStudent = function(index) {
    studentsList.splice(index, 1);
    renderStudentsList();
};

// إخفاء التنبيهات
function hideAlerts() {
    errorBox.classList.add("d-none");
    errorBox.classList.remove("d-flex");
    successToast.classList.add("d-none");
    successToast.classList.remove("d-flex");
}

// عند الضغط على زر "إضافة طالب"
addStudentBtn.onclick = function () {
    hideAlerts();

    try {
        // إنشاء كائن جديد من كلاس Student (حارس الأمان سيفحص القيم)
        const newStudent = new Student(
            studentNameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        // إضافة الكائن إلى مصفوفة studentsList
        studentsList.push(newStudent);

        // تحديث الشاشة
        renderStudentsList();

        // تفريغ حقول الإدخال
        studentNameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";
        studentNameInput.focus();

        // إظهار رسالة نجاح لطيفة
        successToast.classList.remove("d-none");
        successToast.classList.add("d-flex");
        setTimeout(() => {
            successToast.classList.add("d-none");
            successToast.classList.remove("d-flex");
        }, 2500);

    } catch (error) {
        // التقاط الخطأ وعرضه في صندوق رسائل الخطأ باللون الأحمر
        errorText.textContent = error.message;
        errorBox.classList.remove("d-none");
        errorBox.classList.add("d-flex");
    }
};

// =========================================================================
// الخطوة 4: لجنة الرأفة (Array Methods & Template Literals)
// =========================================================================
mercyBtn.onclick = function () {
    hideAlerts();

    // 1. Filter: استخراج الطلاب الذين يقع متوسط درجاتهم بين 40 و 49
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    // منع القسمة على صفر إذا لم يكن هناك طلاب متعثرون
    if (strugglingStudents.length === 0) {
        mercyReportBox.innerHTML = `
            <div class="alert alert-info d-flex align-items-center gap-2 mb-0 rounded-3">
                <i class="bi bi-info-circle-fill fs-5"></i>
                <div>لا يوجد طلاب متعثرون (متوسط درجاتهم بين 40 و 49) يستحقون درجات الرأفة حالياً.</div>
            </div>
        `;
        return;
    }

    // 2. Map: إضافة 5 درجات رأفة لمتوسط كل طالب تم استخراجه
    const boostedStudents = strugglingStudents.map(student => {
        const oldAvg = student.getAverage();
        const newAvg = oldAvg + 5;
        return {
            name: student.name,
            oldAvg: oldAvg.toFixed(2),
            newAvg: newAvg
        };
    });

    // 3. Reduce: جمع المتوسطات الجديدة وحساب المتوسط العام بعد الرأفة
    const sumOfNewAverages = boostedStudents.reduce((acc, item) => acc + item.newAvg, 0);
    const overallAverageAfterMercy = (sumOfNewAverages / boostedStudents.length).toFixed(2);

    // 4. الطباعة على الشاشة باستخدام قوالب النصوص ${}
    const studentsDetailsHTML = boostedStudents.map(item => `
        <li class="list-group-item bg-transparent d-flex justify-content-between align-items-center px-0">
            <span><i class="bi bi-person-check-fill text-success me-2"></i><strong>${item.name}</strong></span>
            <span>
                <span class="text-muted text-decoration-line-through me-2">${item.oldAvg}</span>
                <span class="badge bg-success fs-6">${item.newAvg.toFixed(2)}</span>
            </span>
        </li>
    `).join("");

    mercyReportBox.innerHTML = `
        <div class="mercy-summary-card">
            <div class="d-flex justify-content-between align-items-center border-bottom border-warning pb-2 mb-3">
                <span class="fw-bold text-dark fs-5">
                    <i class="bi bi-check2-all text-success me-1"></i> نتيجة أعمال لجنة الرأفة
                </span>
                <span class="badge bg-dark rounded-pill px-3 py-2">
                    عدد المستفيدين: ${boostedStudents.length} طلاب
                </span>
            </div>

            <p class="fw-bold mb-2 text-secondary">الطلاب المشمولون بالرأفة (+5 درجات للمتوسط):</p>
            <ul class="list-group list-group-flush mb-3">
                ${studentsDetailsHTML}
            </ul>

            <div class="bg-white rounded-3 p-3 border border-warning d-flex justify-content-between align-items-center">
                <span class="fw-bold text-dark">المتوسط العام لدرجاتهم بعد التعديل:</span>
                <span class="fs-4 fw-extrabold text-primary">${overallAverageAfterMercy}</span>
            </div>
        </div>
    `;
};

// زر مساعد لإدراج بيانات تجريبية جاهزة لاختبار النظام بضغطة واحدة
demoDataBtn.onclick = function () {
    hideAlerts();
    const samples = [
        new Student("أحمد محمود حسن", 85, 90, 88, 95),
        new Student("سارة إبراهيم علي", 42, 45, 48, 82),
        new Student("عمر خالد سعيد", 40, 41, 43, 76),
        new Student("مريم طارق محمد", 30, 35, 32, 60)
    ];
    studentsList.push(...samples);
    renderStudentsList();
};
