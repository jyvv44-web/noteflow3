// NoteFlow - 강의 필기본/녹음본 마켓플레이스 JS
// 2026131545 서어서문학과 조예원

// -------------------------------------------------------------------------
// [하이브리드 통신 레이어]
// 서버 연결 상태를 확인하고, 서버가 구동 중이지 않은 경우 로컬 브라우저 시뮬레이션으로 자동 전환합니다.
// -------------------------------------------------------------------------
let isServerConnected = false;
const API_BASE = ""; 

// 현재 로그인한 사용자 정보 (초기화는 비어있는 상태)
let currentUser = null;

// 가상 유저 데이터베이스 (오프라인 모드 시 회원가입 및 로그인을 시뮬레이션하기 위함)
let localUsersDatabase = {
    "student_buyer": {
        "id": "student_buyer",
        "name": "조예원 (구매자)",
        "points": 5000,
        "university": "서울대학교",
        "department": "서어서문학과"
    },
    "seller_kim": {
        "id": "seller_kim",
        "name": "김철수 (판매자)",
        "points": 1200,
        "university": "서울대학교",
        "department": "컴퓨터공학과"
    },
    "seller_lee": {
        "id": "seller_lee",
        "name": "이영희 (판매자)",
        "points": 800,
        "university": "서울대학교",
        "department": "경영학과"
    }
};

// 전체 자료 리스트 (PRD: all_notes = [])
let allNotes = [];

// 내 포인트 거래 및 이용 내역 리스트
let transactionHistory = [];

// 13종의 고품질 강의 자료 더미 데이터 구성 (2종 기존 + 10종 추가)
const localDummyNotes = [
    {
        id: 101,
        university: "서울대학교",
        department: "서어서문학과",
        subject: "스페인문학개론",
        week: "3주차",
        title: "[필기본] 3주차 돈키호테 작품분석 및 시대적 배경 정리",
        file: "spanish_lit_week3.pdf",
        price: 1000,
        seller_id: "seller_lee",
        seller_name: "이영희",
        downloads: 14,
        description: "돈키호테 1부 1장~5장까지의 핵심 내용 요약 및 교수님 설명 추가 필기본입니다. A+ 학점 취득 자료."
    },
    {
        id: 102,
        university: "서울대학교",
        department: "컴퓨터공학과",
        subject: "컴퓨팅 사고",
        week: "5주차",
        title: "[필기본] 컴퓨팅 사고 - 제어문(If-Else)과 반복문(For) 기초 실습 정리",
        file: "computing_thinking_week5.pdf",
        price: 1500,
        seller_id: "seller_kim",
        seller_name: "김철수",
        downloads: 28,
        description: "파이썬 기초 제어문과 자료구조 단원 요약 정리본입니다. 개념도와 예제 코드가 함께 포함되어 이해하기 쉽습니다."
    },
    {
        id: 103,
        university: "서울대학교",
        department: "서어서문학과",
        subject: "초급스페인어회화",
        week: "7주차",
        title: "[녹음본] 7주차 중간고사 직전 원어민 교수님 회화 표현 패턴 정리",
        file: "spanish_conv_week7.mp3",
        price: 2000,
        seller_id: "seller_lee",
        seller_name: "이영희",
        downloads: 9,
        description: "중간고사 말하기 시험에 나오는 15가지 대화 패턴 원어민 발음 녹음본 및 텍스트 족보입니다."
    },
    {
        id: 104,
        university: "서울대학교",
        department: "경영학과",
        subject: "미시경제학",
        week: "4주차",
        title: "[필기본] 미시경제학 - 소비자 선택 이론 및 한계효용 분석",
        file: "microeconomics_week4.pdf",
        price: 1200,
        seller_id: "seller_lee",
        seller_name: "이영희",
        downloads: 15,
        description: "소비자 균형 조건과 무차별곡선, 예산선 분석 필기본입니다. 수식 유도 과정이 꼼꼼하게 정리되어 있습니다."
    },
    {
        id: 105,
        university: "서울대학교",
        department: "화학과",
        subject: "일반화학1",
        week: "10주차",
        title: "[필기본] 일반화학1 - 화학 결합과 분자 구조 (VSEPR 이론 요약)",
        file: "chemistry_week10.pdf",
        price: 800,
        seller_id: "seller_kim",
        seller_name: "김철수",
        downloads: 22,
        description: "VSEPR 모형을 통한 분자 기하구조 예측 및 루이스 구조식 핵심 정리 노트입니다."
    },
    {
        id: 106,
        university: "서울대학교",
        department: "심리학과",
        subject: "심리학개론",
        week: "6주차",
        title: "[요약본] 심리학개론 - 인지 및 발달 심리학 핵심 단원 요약",
        file: "psychology_week6.pdf",
        price: 1000,
        seller_id: "seller_lee",
        seller_name: "이영희",
        downloads: 11,
        description: "피아제의 인지발달 단계 및 앳킨슨-쉬프린 기억 모델(감각, 단기, 장기 기억) 요약정리본입니다."
    },
    {
        id: 107,
        university: "서울대학교",
        department: "컴퓨터공학과",
        subject: "자료구조",
        week: "8주차",
        title: "[필기본] 자료구조 - 트리(Tree) 및 이진 탐색 트리(BST) 연산 정리",
        file: "datastructure_week8.pdf",
        price: 1800,
        seller_id: "seller_kim",
        seller_name: "김철수",
        downloads: 35,
        description: "이진 트리의 순회(전위, 중위, 후위) 알고리즘과 BST 삽입/삭제 핵심 로직 손글씨 필기본입니다."
    },
    {
        id: 108,
        university: "서울대학교",
        department: "서어서문학과",
        subject: "스페인어학개론",
        week: "12주차",
        title: "[필기본] 스페인어학개론 - 통사론(Sintaxis) 문장 구조 분석 및 수형도 그리기",
        file: "spanish_syntax_week12.pdf",
        price: 1500,
        seller_id: "seller_lee",
        seller_name: "이영희",
        downloads: 6,
        description: "스페인어 문장 수형도(Árbol sintáctico) 작성법 및 격이론 분석 요약본입니다."
    },
    {
        id: 109,
        university: "서울대학교",
        department: "고고미술사학과",
        subject: "서양미술사",
        week: "5주차",
        title: "[요약본] 서양미술사 - 르네상스 3대 거장(다빈치, 미켈란젤로, 라파엘로) 비교",
        file: "art_history_week5.pdf",
        price: 900,
        seller_id: "seller_lee",
        seller_name: "이영희",
        downloads: 18,
        description: "르네상스 전성기 미술 기법(스푸마토, 키아로스쿠로) 및 주요 작품 도판 해설집입니다."
    },
    {
        id: 110,
        university: "서울대학교",
        department: "영어영문학과",
        subject: "영어학개론",
        week: "3주차",
        title: "[필기본] 영어학개론 - 음운론 자음과 모음 조음 음성학 분석",
        file: "english_ling_week3.pdf",
        price: 1000,
        seller_id: "seller_kim",
        seller_name: "김철수",
        downloads: 12,
        description: "영어 자음의 조음 위치(Place) 및 조음 방법(Manner) 분류표와 조음 음성학 기초 핵심 정리입니다."
    },
    {
        id: 111,
        university: "서울대학교",
        department: "경영학과",
        subject: "마케팅원론",
        week: "11주차",
        title: "[요약본] 마케팅원론 - STP 전략과 4P 마케팅 믹스 기업 사례 모음",
        file: "marketing_week11.pdf",
        price: 1300,
        seller_id: "seller_lee",
        seller_name: "이영희",
        downloads: 27,
        description: "시장 세분화, 타겟팅, 포지셔닝 개념과 최신 글로벌 기업의 4P 전략 사례 분석본입니다."
    },
    {
        id: 112,
        university: "서울대학교",
        department: "언론정보학과",
        subject: "영화의 이해",
        week: "2주차",
        title: "[녹음본+필기] 영화의 이해 - 몽타주 기법의 역사와 쿨레쇼프 효과 실습",
        file: "movie_understanding_week2.pdf",
        price: 1500,
        seller_id: "seller_kim",
        seller_name: "김철수",
        downloads: 14,
        description: "러시아 몽타주 이론(에이젠슈타인) 및 현대 영화 편집에서의 적용 기법 강의 필기자료입니다."
    },
    {
        id: 113,
        university: "서울대학교",
        department: "물리천문학부",
        subject: "일반물리학1",
        week: "9주차",
        title: "[필기본] 일반물리학1 - 회전 운동과 각운동량 보존 법칙 문제 풀이",
        file: "physics_week9.pdf",
        price: 1000,
        seller_id: "seller_kim",
        seller_name: "김철수",
        downloads: 20,
        description: "관성모멘트 계산 공식 유도 및 회전 강체 동역학 주요 예제 풀이가 수록된 시험 대비 필기본입니다."
    }
];

// -------------------------------------------------------------------------
// 앱 초기화 및 서버 연결 시도
// -------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", async () => {
    // 1. 테마 로드
    initTheme();
    
    // 2. 서버 연결 테스트
    await checkServerConnection();

    // 3. 데이터 로딩
    if (isServerConnected) {
        showToast("💡 Flask API 서버와 실시간 연동 중입니다.", "success");
        await loadNotesFromServer();
    } else {
        showToast("🖥️ 오프라인 모드(로컬 시뮬레이션)로 작동합니다. 가입 정보는 브라우저에 저장됩니다.", "info");
        loadLocalData();
    }
    
    // 4. 세션 복구 및 로그인 체크
    checkUserSession();

    // 5. UI 렌더링 및 이벤트 바인딩
    initEventHandlers();
});

// 서버 통신 체크
async function checkServerConnection() {
    try {
        const res = await fetch("/api/user/student_buyer");
        if (res.ok) {
            isServerConnected = true;
        }
    } catch (e) {
        isServerConnected = false;
    }
}

async function loadNotesFromServer() {
    try {
        const res = await fetch("/api/search");
        const data = await res.json();
        if (data.success) {
            allNotes = data.notes;
        }
    } catch (e) {
        console.error("자료 목록 로드 실패:", e);
    }
}

// [로컬 데이터 로드 - localStorage 백업]
function loadLocalData() {
    // 유저 DB 로드
    const savedUsers = localStorage.getItem("noteflow_users");
    if (savedUsers) {
        localUsersDatabase = JSON.parse(savedUsers);
    } else {
        localStorage.setItem("noteflow_users", JSON.stringify(localUsersDatabase));
    }

    // 자료 리스트 로드
    const savedNotes = localStorage.getItem("noteflow_all_notes");
    if (savedNotes) {
        allNotes = JSON.parse(savedNotes);
    } else {
        allNotes = [...localDummyNotes];
        localStorage.setItem("noteflow_all_notes", JSON.stringify(allNotes));
    }

    // 내 거래 내역 로드
    const savedHistory = localStorage.getItem("noteflow_history");
    if (savedHistory) {
        transactionHistory = JSON.parse(savedHistory);
    } else {
        transactionHistory = [
            { id: 1, type: "charge", amount: 5000, detail: "가입 축하금 포인트 충전", date: "2026-06-14 12:00" }
        ];
        localStorage.setItem("noteflow_history", JSON.stringify(transactionHistory));
    }
}

// 로컬 변경 저장
function saveLocalState() {
    if (!isServerConnected) {
        localStorage.setItem("noteflow_all_notes", JSON.stringify(allNotes));
        localStorage.setItem("noteflow_users", JSON.stringify(localUsersDatabase));
        localStorage.setItem("noteflow_history", JSON.stringify(transactionHistory));
        if (currentUser) {
            localStorage.setItem("noteflow_current_user_session", JSON.stringify(currentUser));
        }
    }
}

// 세션 복구 및 로그인 화면 처리
function checkUserSession() {
    const sessionUser = localStorage.getItem("noteflow_current_user_session");
    if (sessionUser) {
        const parsedUser = JSON.parse(sessionUser);
        
        // 서버 연결된 경우 최신 포인트 조회를 위해 세션을 다시 로그인 시도함
        if (isServerConnected) {
            verifyUserFromServer(parsedUser.id);
        } else {
            // 로컬 모드는 저장된 정보로 바로 로그인 처리
            if (localUsersDatabase[parsedUser.id]) {
                loginUser(localUsersDatabase[parsedUser.id]);
            } else {
                loginUser(parsedUser);
            }
        }
    } else {
        // 로그인 되어있지 않은 경우 메인 화면 차단 유지
        showLoginOverlay();
    }
}

// 서버 세션 동기화 로그인
async function verifyUserFromServer(userId) {
    try {
        const res = await fetch(`/api/user/${userId}`);
        const data = await res.json();
        if (data.success) {
            loginUser(data.user);
        } else {
            showLoginOverlay();
        }
    } catch (e) {
        showLoginOverlay();
    }
}

function showLoginOverlay() {
    document.getElementById("authOverlay").classList.add("active");
    const appWrapper = document.getElementById("mainAppWrapper");
    appWrapper.style.filter = "blur(10px)";
    appWrapper.style.pointerEvents = "none";
    document.getElementById("logoutBtn").style.display = "none";
}

function loginUser(user) {
    currentUser = user;
    localStorage.setItem("noteflow_current_user_session", JSON.stringify(currentUser));
    
    // UI 동적 업데이트
    document.getElementById("userNameDisplay").innerText = currentUser.name;
    document.getElementById("userAvatar").innerText = currentUser.name.charAt(0);
    document.getElementById("heroGreeting").innerText = `반갑습니다, ${currentUser.name.split(" ")[0]}님! 👋`;
    
    // 로컬 모드일 때 로컬 DB의 포인트와 동기화
    if (!isServerConnected && localUsersDatabase[currentUser.id]) {
        currentUser.points = localUsersDatabase[currentUser.id].points;
    }

    updatePointsUI();
    renderNotesGrid(allNotes);
    renderTransactionHistory();

    // 메인 화면 잠금 해제
    const appWrapper = document.getElementById("mainAppWrapper");
    appWrapper.style.filter = "none";
    appWrapper.style.pointerEvents = "auto";
    
    // 로그아웃 버튼 노출
    document.getElementById("logoutBtn").style.display = "block";
    
    // 로그인 창 페이드아웃
    document.getElementById("authOverlay").classList.remove("active");
}

// -------------------------------------------------------------------------
// [UI 업데이트 함수군]
// -------------------------------------------------------------------------
function updatePointsUI() {
    if (!currentUser) return;
    const pStr = currentUser.points.toLocaleString();
    document.getElementById("userPointsDisplay").innerText = pStr;
    document.getElementById("userPointsBigDisplay").innerText = pStr;
    document.getElementById("statMyPoints").innerText = pStr + " P";
    document.getElementById("statTotalNotes").innerText = allNotes.length + "개";
}

// 자료 리스트 그리드 렌더링
function renderNotesGrid(notesList) {
    const grid = document.getElementById("notesGridContainer");
    grid.innerHTML = "";

    if (notesList.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1; padding: 60px 0;">
                <p style="font-size: 32px; margin-bottom: 12px;">🔍</p>
                <p>일치하는 강의 자료를 찾을 수 없습니다.</p>
                <p style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">다른 검색어를 입력하시거나 필터를 해제해 보세요.</p>
            </div>
        `;
        return;
    }

    notesList.forEach(note => {
        const card = document.createElement("div");
        card.className = "note-card";
        card.setAttribute("data-id", note.id);

        const isAudio = note.file.endsWith(".mp3");
        const fileIcon = isAudio ? "🎵 녹음본" : "📄 필기본";

        card.innerHTML = `
            <div class="card-header">
                <div class="meta-tags">
                    <span class="tag-dept">${note.department}</span>
                    <span class="tag-week">${note.week}</span>
                </div>
                <div class="price-badge">
                    <span>💎</span> ${note.price.toLocaleString()} P
                </div>
            </div>
            <div class="card-body">
                <h3 class="note-title" onclick="openPreviewModal(${note.id})">${note.title}</h3>
                <p class="note-desc">${note.description}</p>
                <div class="note-info">
                    <div class="note-seller">
                        <div class="seller-avatar-mini">${note.seller_name.charAt(0)}</div>
                        <span>${note.seller_name}</span>
                    </div>
                    <div>다운로드 ${note.downloads}회</div>
                </div>
            </div>
            <div class="card-footer">
                <button class="btn btn-secondary" onclick="openPreviewModal(${note.id})">미리보기</button>
                <button class="btn btn-primary" onclick="handleDownloadClick(${note.id})">${fileIcon} 다운</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 거래 내역 렌더링
function renderTransactionHistory(filterType = "all") {
    const container = document.getElementById("transactionHistoryList");
    container.innerHTML = "";

    // 내림차순 정렬 (최신 순)
    let filtered = transactionHistory;
    
    // 오프라인의 경우 현재 사용자 아이디로 필터링
    if (!isServerConnected && currentUser) {
        filtered = transactionHistory.filter(h => h.userId === currentUser.id || !h.userId);
    }

    if (filterType === "purchased") {
        filtered = filtered.filter(h => h.type === "purchase");
    } else if (filterType === "uploaded") {
        filtered = filtered.filter(h => h.type === "charge" && h.detail.includes("판매"));
    }

    if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-state">내역이 없습니다.</div>`;
        return;
    }

    [...filtered].reverse().forEach(item => {
        const isMinus = item.amount < 0;
        const valClass = isMinus ? "value-minus" : "value-plus";
        const sign = isMinus ? "" : "+";
        
        const div = document.createElement("div");
        div.className = "history-item";
        div.innerHTML = `
            <div class="history-item-info">
                <span class="history-item-title">${item.detail}</span>
                <span class="history-item-meta">${item.date}</span>
            </div>
            <div class="history-item-value ${valClass}">
                ${sign}${item.amount.toLocaleString()} P
            </div>
        `;
        container.appendChild(div);
    });
}

// -------------------------------------------------------------------------
// [이벤트 핸들러 설정]
// -------------------------------------------------------------------------
function initEventHandlers() {
    // 1. 로그인 / 회원가입 양식 전환 단추
    document.getElementById("tabLoginBtn").addEventListener("click", () => {
        document.getElementById("tabLoginBtn").classList.add("active");
        document.getElementById("tabSignupBtn").classList.remove("active");
        document.getElementById("loginForm").classList.add("active");
        document.getElementById("signupForm").classList.remove("active");
    });

    document.getElementById("tabSignupBtn").addEventListener("click", () => {
        document.getElementById("tabSignupBtn").classList.add("active");
        document.getElementById("tabLoginBtn").classList.remove("active");
        document.getElementById("signupForm").classList.add("active");
        document.getElementById("loginForm").classList.remove("active");
    });

    // 2. 로그인 제출
    document.getElementById("loginForm").addEventListener("submit", handleLoginSubmit);

    // 3. 회원가입 제출
    document.getElementById("signupForm").addEventListener("submit", handleSignupSubmit);

    // 4. 로그아웃 클릭
    document.getElementById("logoutBtn").addEventListener("click", handleLogout);

    // 5. 네비게이션 메인 탭 전환
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
            document.querySelectorAll(".view-panel").forEach(p => p.classList.remove("active"));
            
            btn.classList.add("active");
            const targetId = btn.getAttribute("data-target");
            document.getElementById(targetId).classList.add("active");
        });
    });

    // 6. 거래 내역 서브 탭 전환
    document.querySelectorAll(".sub-tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".sub-tab-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            renderTransactionHistory(btn.getAttribute("data-filter"));
        });
    });

    // 7. 실시간 키워드 검색 (PRD: 과목명 및 키워드 검색 연동)
    const searchInput = document.getElementById("noteSearchInput");
    searchInput.addEventListener("input", performSearch);
    
    document.getElementById("uniFilter").addEventListener("change", performSearch);
    document.getElementById("deptFilter").addEventListener("change", performSearch);

    // 8. 업로드 파일 끌어다 놓기 (Drag & Drop) 효과
    const dropArea = document.getElementById("fileDropArea");
    const fileInput = document.getElementById("uploadFile");
    const fileInfo = document.getElementById("selectedFileInfo");
    const fileNameSpan = document.getElementById("selectedFileName");

    dropArea.addEventListener("click", () => fileInput.click());
    
    dropArea.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropArea.classList.add("dragover");
    });

    dropArea.addEventListener("dragleave", () => {
        dropArea.classList.remove("dragover");
    });

    dropArea.addEventListener("drop", (e) => {
        e.preventDefault();
        dropArea.classList.remove("dragover");
        if (e.dataTransfer.files.length > 0) {
            fileInput.files = e.dataTransfer.files;
            handleFileSelect(fileInput.files[0]);
        }
    });

    fileInput.addEventListener("change", () => {
        if (fileInput.files.length > 0) {
            handleFileSelect(fileInput.files[0]);
        }
    });

    function handleFileSelect(file) {
        fileInfo.style.display = "flex";
        fileNameSpan.innerText = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
        showToast(`📎 파일이 선택되었습니다: ${file.name}`, "info");
    }

    // 9. [PRD 기능] 강의 자료 업로드 완료 버튼
    const uploadForm = document.getElementById("uploadNoteForm");
    uploadForm.addEventListener("submit", handleNoteUploadSubmit);

    // 10. 포인트 금액 충전 프리셋 단추 선택
    document.querySelectorAll(".preset-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
        });
    });

    // 11. 포인트 충전 실행
    document.getElementById("chargePointsBtn").addEventListener("click", handlePointRecharge);

    // 12. 모달 제어 단추들
    document.getElementById("modalCloseBtn").addEventListener("click", closePreviewModal);
    document.getElementById("modalCancelBtn").addEventListener("click", closePreviewModal);
    
    // 테마 토글 단추
    document.getElementById("themeToggleBtn").addEventListener("click", toggleTheme);
}

// -------------------------------------------------------------------------
// [로그인 및 회원가입 비즈니스 로직]
// -------------------------------------------------------------------------
async function handleLoginSubmit(e) {
    e.preventDefault();
    const username = document.getElementById("loginUsername").value.trim();
    
    if (isServerConnected) {
        try {
            const res = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: username })
            });
            const data = await res.json();
            if (data.success) {
                loginUser(data.user);
                document.getElementById("loginForm").reset();
            } else {
                showToast(data.message, "error");
            }
        } catch (e) {
            showToast("서버와 통신하는 도중 에러가 발생했습니다.", "error");
        }
    } else {
        // 로컬 모드: 가상 가입 데이터베이스 순회 검사
        const user = localUsersDatabase[username];
        if (user) {
            loginUser(user);
            document.getElementById("loginForm").reset();
        } else {
            showToast("❌ 존재하지 않는 아이디입니다. (체험 아이디: student_buyer)", "error");
        }
    }
}

async function handleSignupSubmit(e) {
    e.preventDefault();
    const username = document.getElementById("signupUsername").value.trim();
    const name = document.getElementById("signupName").value.trim();
    const university = document.getElementById("signupUni").value.trim();
    const department = document.getElementById("signupDept").value.trim();

    if (isServerConnected) {
        try {
            const res = await fetch("/api/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: username,
                    name: name,
                    university: university,
                    department: department
                })
            });
            const data = await res.json();
            if (data.success) {
                showToast(data.message, "success");
                
                // 가입 즉시 로그인 처리
                loginUser(data.user);
                document.getElementById("signupForm").reset();
            } else {
                showToast(data.message, "error");
            }
        } catch (e) {
            showToast("회원가입 요청 중 에러가 발생했습니다.", "error");
        }
    } else {
        // 로컬 가입
        if (localUsersDatabase[username]) {
            showToast("⚠️ 이미 존재하는 아이디입니다.", "error");
            return;
        }

        const newUser = {
            id: username,
            name: `${name} (가입자)`,
            points: 5000, // 회원가입 시 5,000P 보너스 제공
            university: university,
            department: department
        };

        // 로컬 DB 갱신
        localUsersDatabase[username] = newUser;
        
        // 가입 완료 거래 내역 기록
        const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
        transactionHistory.push({
            id: transactionHistory.length + 1,
            userId: username,
            type: "charge",
            amount: 5000,
            detail: "회원가입 기념 보너스 포인트 적립",
            date: dateStr
        });

        saveLocalState();
        loginUser(newUser);
        
        showToast("🎉 [로컬 회원가입] 5,000P 웰컴 포인트가 가입 보너스로 지급되었습니다!", "success");
        document.getElementById("signupForm").reset();
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem("noteflow_current_user_session");
    
    // UI 리셋
    document.getElementById("userNameDisplay").innerText = "비로그인";
    document.getElementById("userAvatar").innerText = "🔒";
    
    showLoginOverlay();
    showToast("🔓 로그아웃되었습니다. 편안한 하루 되세요!", "info");
}

// -------------------------------------------------------------------------
// [PRD 요구사항 구현 2-(2)] 과목명 및 키워드 검색 로직
// -------------------------------------------------------------------------
async function performSearch() {
    const query = document.getElementById("noteSearchInput").value.trim();
    const uni = document.getElementById("uniFilter").value;
    const dept = document.getElementById("deptFilter").value;

    if (isServerConnected) {
        try {
            const url = `/api/search?query=${encodeURIComponent(query)}&university=${encodeURIComponent(uni)}&department=${encodeURIComponent(dept)}`;
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) {
                renderNotesGrid(data.notes);
            }
        } catch (e) {
            console.error("서버 검색 중 에러:", e);
        }
    } else {
        // 로컬 시뮬레이션 모드: 순수 자바스크립트의 For/If를 이용한 PRD 로직 구동
        const results = [];
        
        // 처음부터 끝까지 찾기 (반복문)
        for (let i = 0; i < allNotes.length; i++) {
            const note = allNotes[i];
            let isMatch = true;

            // 단어 비교하기 (조건문)
            if (query) {
                const keyword = query.toLowerCase();
                const inTitle = note.title.toLowerCase().includes(keyword);
                const inSubject = note.subject.toLowerCase().includes(keyword);
                
                if (!(inTitle || inSubject)) {
                    isMatch = false;
                }
            }

            if (uni && note.university !== uni) {
                isMatch = false;
            }

            if (dept && note.department !== dept) {
                isMatch = false;
            }

            // 조건이 맞는 자료들만 따로 리스트에 보관
            if (isMatch) {
                results.push(note);
            }
        }

        renderNotesGrid(results);
    }
}

// -------------------------------------------------------------------------
// [PRD 요구사항 구현 2-(1)] 강의 자료 업로드 처리
// -------------------------------------------------------------------------
async function handleNoteUploadSubmit(e) {
    e.preventDefault();
    if (!currentUser) {
        showToast("로그인 후 이용할 수 있습니다.", "error");
        return;
    }

    const title = document.getElementById("uploadTitle").value.trim();
    const price = parseInt(document.getElementById("uploadPrice").value);
    const university = document.getElementById("uploadUni").value.trim();
    const department = document.getElementById("uploadDept").value.trim();
    const subject = document.getElementById("uploadSubject").value.trim();
    const week = document.getElementById("uploadWeek").value;
    const fileInput = document.getElementById("uploadFile");
    
    if (!fileInput.files || fileInput.files.length === 0) {
        showToast("⚠️ 업로드할 파일(필기본 또는 녹음본)을 첨부해 주세요.", "error");
        return;
    }

    const file = fileInput.files[0];

    if (isServerConnected) {
        const formData = new FormData();
        formData.append("title", title);
        formData.append("price", price);
        formData.append("university", university);
        formData.append("department", department);
        formData.append("subject", subject);
        formData.append("week", week);
        formData.append("file", file);
        formData.append("seller_id", currentUser.id);

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData
            });
            const data = await res.json();
            if (data.success) {
                showToast(data.message, "success");
                await loadNotesFromServer();
                document.getElementById("uploadNoteForm").reset();
                document.getElementById("selectedFileInfo").style.display = "none";
                updatePointsUI();
                
                document.querySelector('[data-target="marketplacePanel"]').click();
            }
        } catch (e) {
            showToast("업로드 중 문제가 발생했습니다.", "error");
        }
    } else {
        const newNoteId = allNotes.length > 0 ? Math.max(...allNotes.map(n => n.id)) + 1 : 200;
        
        // upload_note(title, file, price) 함수 실행에 해당하는 로직
        const newNote = {
            id: newNoteId,
            university: university,
            department: department,
            subject: subject,
            week: week,
            title: title,
            file: file.name,
            price: price,
            seller_id: currentUser.id,
            seller_name: currentUser.name.split(" ")[0],
            downloads: 0,
            description: `${university} ${department} ${subject}의 ${week} 강의 자료입니다.`
        };

        allNotes.push(newNote);
        
        saveLocalState();
        updatePointsUI();
        performSearch();
        
        showToast("🎉 [로컬 모드] 강의 자료가 성공적으로 등록되었습니다!", "success");
        
        document.getElementById("uploadNoteForm").reset();
        document.getElementById("selectedFileInfo").style.display = "none";
        
        document.querySelector('[data-target="marketplacePanel"]').click();
    }
}

// -------------------------------------------------------------------------
// [PRD 요구사항 구현 2-(3)] 포인트 확인 및 결제 / 다운로드 로직
// -------------------------------------------------------------------------
let selectedNoteForModal = null; 

function handleDownloadClick(noteId) {
    const note = allNotes.find(n => n.id === noteId);
    if (!note) return;
    
    selectedNoteForModal = note;
    executePaymentAndDownload();
}

async function executePaymentAndDownload() {
    if (!currentUser) {
        showToast("로그인이 필요합니다.", "error");
        return;
    }
    if (!selectedNoteForModal) return;

    const note = selectedNoteForModal;

    if (isServerConnected) {
        try {
            const res = await fetch("/api/download", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    buyer_id: currentUser.id,
                    note_id: note.id
                })
            });
            const data = await res.json();
            
            if (data.success) {
                currentUser.points = data.buyer_points;
                updatePointsUI();
                closePreviewModal();
                showToast(data.message, "success");
                
                triggerFileDownload(note.file);
                
                await verifyUserFromServer(currentUser.id);
                await loadNotesFromServer();
                performSearch();
            } else {
                if (data.error_type === "insufficient_points") {
                    showToast(`⚠️ 포인트가 부족합니다. 충전 후 이용해주세요! (필요: ${note.price}P / 보유: ${data.buyer_points}P)`, "error");
                    closePreviewModal();
                    document.querySelector('[data-target="pointsPanel"]').click();
                } else {
                    showToast(data.message, "error");
                }
            }
        } catch (e) {
            showToast("결제 연동 과정에 문제가 생겼습니다.", "error");
        }
    } else {
        // 로컬 모드: PRD 구현 (If-Else문 분기)
        const myPoints = currentUser.points;
        const price = note.price;
        
        // -----------------------------------------------------------------
        // 조건에 따른 분기 (If-Else문)
        // -----------------------------------------------------------------
        if (myPoints >= price) {
            // [경우 1 - 포인트 충분]
            // 1. 내 포인트에서 자료 가격만큼 빼기(-) 연산
            currentUser.points -= price;
            localUsersDatabase[currentUser.id].points = currentUser.points;

            // 판매자 포인트 가산(+) 연산
            if (localUsersDatabase[note.seller_id]) {
                localUsersDatabase[note.seller_id].points += price;
            }
            
            // 2. 내 거래 내역 기록
            const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
            transactionHistory.push({
                id: transactionHistory.length + 1,
                userId: currentUser.id,
                type: "purchase",
                amount: -price,
                detail: `[구매] ${note.subject} (${note.week}) 자료`,
                date: dateStr
            });
            
            // 다운로드 횟수 임시 증가
            note.downloads += 1;
            
            saveLocalState();
            updatePointsUI();
            closePreviewModal();
            performSearch();
            renderTransactionHistory();
            
            showToast(`🎉 '${note.title}' 결제가 승인되어 다운로드를 개시합니다!`, "success");
            
            // 3. 파일 다운로드 링크 활성화
            triggerFileDownload(note.file);
        } else {
            // [경우 2 - 포인트 부족]
            // 결제 실패 메시지 출력 + 포인트 충전 페이지로 이동
            showToast(`❌ 포인트가 부족합니다! (자료 가격: ${price.toLocaleString()}P / 보유: ${myPoints.toLocaleString()}P)`, "error");
            closePreviewModal();
            
            // 포인트 충전 탭으로 자동 이동
            document.querySelector('[data-target="pointsPanel"]').click();
        }
    }
}

// 모의 파일 다운로드 트리거
function triggerFileDownload(fileName) {
    const a = document.createElement("a");
    a.href = "#";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    setTimeout(() => {
        showToast(`📥 파일 다운로드 완료: ${fileName}`, "success");
    }, 1500);
}

// -------------------------------------------------------------------------
// [포인트 충전 로직]
// -------------------------------------------------------------------------
async function handlePointRecharge() {
    if (!currentUser) return;
    
    const activePreset = document.querySelector(".preset-btn.active");
    if (!activePreset) {
        showToast("충전할 금액 Presets를 선택해주세요.", "error");
        return;
    }

    const amount = parseInt(activePreset.getAttribute("data-amount"));

    if (isServerConnected) {
        try {
            const res = await fetch("/api/recharge", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    buyer_id: currentUser.id,
                    amount: amount
                })
            });
            const data = await res.json();
            if (data.success) {
                currentUser.points = data.points;
                updatePointsUI();
                showToast(data.message, "success");
                
                await verifyUserFromServer(currentUser.id);
            }
        } catch (e) {
            showToast("포인트 충전 중 에러가 발생했습니다.", "error");
        }
    } else {
        // 로컬 충전
        currentUser.points += amount;
        localUsersDatabase[currentUser.id].points = currentUser.points;
        
        const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
        transactionHistory.push({
            id: transactionHistory.length + 1,
            userId: currentUser.id,
            type: "charge",
            amount: amount,
            detail: "포인트 충전 (신용카드 결제)",
            date: dateStr
        });

        saveLocalState();
        updatePointsUI();
        renderTransactionHistory();
        
        showToast(`💳 [로컬 모드] ${amount.toLocaleString()} 포인트가 성공적으로 충전되었습니다!`, "success");
    }
}

// -------------------------------------------------------------------------
// [미리보기 모달 연동 및 시뮬레이터 구성]
// -------------------------------------------------------------------------
let audioInterval = null; 

function openPreviewModal(noteId) {
    const note = allNotes.find(n => n.id === noteId);
    if (!note) return;

    selectedNoteForModal = note;
    
    document.getElementById("modalNoteTitle").innerText = note.title;
    document.getElementById("modalUni").innerText = note.university;
    document.getElementById("modalDept").innerText = note.department;
    document.getElementById("modalSubject").innerText = note.subject;
    document.getElementById("modalWeek").innerText = note.week;
    document.getElementById("modalSeller").innerText = note.seller_name;
    document.getElementById("modalPrice").innerText = note.price.toLocaleString() + " P";
    
    document.getElementById("modalPurchaseBtn").innerHTML = `💎 ${note.price.toLocaleString()} P 결제 및 다운로드`;
    
    const contentBox = document.getElementById("previewContentBox");
    contentBox.innerHTML = "";
    
    if (audioInterval) {
        clearInterval(audioInterval);
        audioInterval = null;
    }

    const isAudio = note.file.endsWith(".mp3");
    
    if (isAudio) {
        contentBox.innerHTML = `
            <div class="audio-player-mock" id="audioPlayerMock">
                <div class="audio-player-visualizer">
                    <div class="bar" style="height: 30px;"></div>
                    <div class="bar" style="height: 15px;"></div>
                    <div class="bar" style="height: 45px;"></div>
                    <div class="bar" style="height: 60px;"></div>
                    <div class="bar" style="height: 25px;"></div>
                    <div class="bar" style="height: 50px;"></div>
                    <div class="bar" style="height: 10px;"></div>
                    <div class="bar" style="height: 35px;"></div>
                    <div class="bar" style="height: 40px;"></div>
                    <div class="bar" style="height: 20px;"></div>
                </div>
                <div class="audio-controls">
                    <button class="audio-btn" id="audioPlayBtn">▶️</button>
                    <div style="flex-grow: 1; min-width: 200px;">
                        <div class="audio-progress-bar" id="audioProgressBar">
                            <div class="audio-progress" id="audioProgressVal" style="width: 0%;"></div>
                        </div>
                        <div class="audio-time">
                            <span id="audioTimeCurrent">0:00</span>
                            <span>2:45</span>
                        </div>
                    </div>
                </div>
                <p style="font-size: 11px; color: var(--text-muted); text-align: center;">🎵 이 녹음본의 30초 미리듣기 셰어링 데모입니다.</p>
            </div>
        `;
        
        setTimeout(initAudioPlayerDemo, 100);
    } else {
        contentBox.innerHTML = `
            <div class="pdf-viewer-mock">
                <div class="pdf-page-sheet">
                    <div class="pdf-mock-heading"></div>
                    <div class="pdf-mock-line"></div>
                    <div class="pdf-mock-line"></div>
                    <div class="pdf-mock-line short"></div>
                    <div style="height: 12px;"></div>
                    <div class="pdf-mock-line"></div>
                    <div class="pdf-mock-line short"></div>
                    
                    <div class="pdf-page-blur-overlay">
                        <span class="pdf-page-blur-text">🔒 자료 구매 시 전체 필기본 열람 가능</span>
                    </div>
                </div>
                <p style="font-size: 11px; color: var(--text-secondary);">총 6페이지 중 1페이지 미리보기만 제공됩니다.</p>
            </div>
        `;
    }
    
    document.getElementById("modalPurchaseBtn").onclick = executePaymentAndDownload;
    document.getElementById("previewModal").classList.add("active");
}

function closePreviewModal() {
    document.getElementById("previewModal").classList.remove("active");
    if (audioInterval) {
        clearInterval(audioInterval);
        audioInterval = null;
    }
}

function initAudioPlayerDemo() {
    const playBtn = document.getElementById("audioPlayBtn");
    const playerMock = document.getElementById("audioPlayerMock");
    const progressVal = document.getElementById("audioProgressVal");
    const timeCurrent = document.getElementById("audioTimeCurrent");
    
    let isPlaying = false;
    let currentSeconds = 0;
    const maxSeconds = 30; 

    playBtn.addEventListener("click", () => {
        isPlaying = !isPlaying;
        
        if (isPlaying) {
            playBtn.innerText = "⏸️";
            playerMock.classList.add("playing");
            
            audioInterval = setInterval(() => {
                currentSeconds++;
                if (currentSeconds > maxSeconds) {
                    isPlaying = false;
                    playBtn.innerText = "▶️";
                    playerMock.classList.remove("playing");
                    currentSeconds = 0;
                    progressVal.style.width = "0%";
                    timeCurrent.innerText = "0:00";
                    clearInterval(audioInterval);
                    showToast("🔉 30초 미리듣기 재생이 종료되었습니다.", "info");
                    return;
                }
                
                const pct = (currentSeconds / maxSeconds) * 100;
                progressVal.style.width = `${pct}%`;
                
                const m = Math.floor(currentSeconds / 60);
                const s = currentSeconds % 60;
                timeCurrent.innerText = `${m}:${s < 10 ? '0' + s : s}`;
                
                document.querySelectorAll(".audio-player-visualizer .bar").forEach(bar => {
                    const rndH = Math.floor(Math.random() * 60) + 10;
                    bar.style.height = `${rndH}px`;
                });
            }, 1000);
        } else {
            playBtn.innerText = "▶️";
            playerMock.classList.remove("playing");
            clearInterval(audioInterval);
        }
    });
}

// -------------------------------------------------------------------------
// [테마 토글 제어]
// -------------------------------------------------------------------------
function initTheme() {
    const savedTheme = localStorage.getItem("noteflow_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeButtonText(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const targetTheme = currentTheme === "dark" ? "light" : "dark";
    
    document.documentElement.setAttribute("data-theme", targetTheme);
    localStorage.setItem("noteflow_theme", targetTheme);
    updateThemeButtonText(targetTheme);
    showToast(`🎨 ${targetTheme === "dark" ? "다크" : "라이트"} 모드로 변경되었습니다.`, "info");
}

function updateThemeButtonText(theme) {
    const btnText = document.getElementById("themeToggleText");
    if (theme === "dark") {
        btnText.innerText = "☀️ Light Mode";
    } else {
        btnText.innerText = "🌙 Dark Mode";
    }
}

// -------------------------------------------------------------------------
// [커스텀 토스트 알림 함수]
// -------------------------------------------------------------------------
function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "💡";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "❌";
    
    toast.innerHTML = `
        <div style="font-size: 16px;">${icon}</div>
        <div class="toast-message">${message}</div>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = "slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards";
        toast.addEventListener("animationend", () => {
            toast.remove();
        });
    }, 3500);
}
