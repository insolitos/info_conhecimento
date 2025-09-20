// Dados do quiz
const quizData = [
    {
        tipo: "multipla_escolha",
        pergunta: "Qual das seguintes afirmações define melhor 'informação'?",
        opcoes: [
            "Dados processados e aplicados na prática",
            "Dados organizados que têm significado",
            "Experiência adquirida ao longo do tempo",
            "Capacidade de resolver problemas complexos"
        ],
        resposta_correta: 1,
        explicacao: "Informação são dados organizados e contextualizados que têm significado, mas ainda não foram processados através da experiência."
    },
    {
        tipo: "verdadeiro_falso",
        pergunta: "Ter acesso a muita informação garante que uma pessoa se torna mais sábia.",
        resposta_correta: false,
        explicacao: "Não. Sabedoria e conhecimento requerem processar, compreender e aplicar a informação, não apenas ter acesso a ela."
    },
    {
        tipo: "multipla_escolha",
        pergunta: "Qual é o primeiro passo para transformar informação em conhecimento?",
        opcoes: ["Aplicar", "Questionar", "Memorizar", "Partilhar"],
        resposta_correta: 1,
        explicacao: "Questionar é o primeiro passo - devemos perguntar 'porquê?' e 'como?' em vez de aceitar informação passivamente."
    },
    {
        tipo: "multipla_escolha",
        pergunta: "Qual destas situações representa melhor 'conhecimento'?",
        opcoes: [
            "Saber que Lisboa é a capital de Portugal",
            "Decorar todas as capitais europeias",
            "Compreender como a localização geográfica influencia o desenvolvimento das cidades",
            "Memorizar dados sobre população urbana"
        ],
        resposta_correta: 2,
        explicacao: "Conhecimento envolve compreensão profunda e capacidade de relacionar conceitos, não apenas memorizar factos."
    },
    {
        tipo: "verdadeiro_falso",
        pergunta: "A informação pode ser facilmente transmitida de pessoa para pessoa, mas o conhecimento requer experiência pessoal.",
        resposta_correta: true,
        explicacao: "Correto! A informação pode ser partilhada diretamente, mas o conhecimento desenvolve-se através da reflexão e aplicação pessoal."
    }
];

// Estado da aplicação
let currentQuestionIndex = 0;
let quizScore = 0;
let selectedAnswer = null;
let draggedElement = null;

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeDragAndDrop();
    initializeQuiz();
    
    // Carregar progresso guardado (se existir)
    loadProgress();
});

// === NAVEGAÇÃO ===
function initializeNavigation() {
    // Navegação suave ao clicar nos links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            navegarPara(targetId);
        });
    });
    
    // Destacar seção ativa na navegação
    window.addEventListener('scroll', debounce(updateActiveNavLink, 100));
}

function navegarPara(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const navbarHeight = document.querySelector('.nav-bar').offsetHeight;
        const targetPosition = section.offsetTop - navbarHeight - 20;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
        
        // Atualizar link ativo imediatamente
        updateActiveNavLink(sectionId);
    }
}

function updateActiveNavLink(forcedId = null) {
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (forcedId) {
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${forcedId}`) {
                link.classList.add('active');
            }
        });
        return;
    }
    
    // Determinar seção ativa baseada no scroll
    const sections = document.querySelectorAll('.section');
    const navbarHeight = document.querySelector('.nav-bar').offsetHeight;
    let activeSection = '';
    
    sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const adjustedTop = rect.top - navbarHeight;
        
        if (adjustedTop <= 50 && rect.bottom > navbarHeight + 50) {
            activeSection = section.id;
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${activeSection}`) {
            link.classList.add('active');
        }
    });
}

// Função utilitária debounce
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// === ATIVIDADE DE CLASSIFICAÇÃO ===
function initializeDragAndDrop() {
    const draggableItems = document.querySelectorAll('.draggable-item');
    const dropZones = document.querySelectorAll('.drop-zone');
    
    // Configurar itens arrastáveis
    draggableItems.forEach(item => {
        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragend', handleDragEnd);
        
        // Adicionar suporte para toque/clique em dispositivos móveis
        item.addEventListener('click', handleItemClick);
        item.setAttribute('tabindex', '0');
        
        item.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleItemClick.call(this, e);
            }
        });
    });
    
    // Configurar zonas de drop
    dropZones.forEach(zone => {
        zone.addEventListener('dragover', handleDragOver);
        zone.addEventListener('drop', handleDrop);
        zone.addEventListener('dragenter', handleDragEnter);
        zone.addEventListener('dragleave', handleDragLeave);
        
        // Adicionar suporte para clique em dispositivos móveis
        zone.addEventListener('click', handleZoneClick);
    });
}

let selectedItemForMove = null;

function handleItemClick(e) {
    e.stopPropagation();
    
    // Se já há um item selecionado e este é diferente, trocar seleção
    if (selectedItemForMove && selectedItemForMove !== this) {
        selectedItemForMove.classList.remove('selected');
    }
    
    if (selectedItemForMove === this) {
        // Desselecionar
        this.classList.remove('selected');
        selectedItemForMove = null;
    } else {
        // Selecionar este item
        this.classList.add('selected');
        selectedItemForMove = this;
        
        // Destacar zonas de drop disponíveis
        document.querySelectorAll('.drop-zone').forEach(zone => {
            zone.classList.add('highlight-zone');
        });
    }
}

function handleZoneClick(e) {
    if (selectedItemForMove && !this.contains(selectedItemForMove)) {
        // Mover o item selecionado para esta zona
        this.appendChild(selectedItemForMove);
        selectedItemForMove.classList.remove('selected');
        selectedItemForMove = null;
        
        // Remover destaque das zonas
        document.querySelectorAll('.drop-zone').forEach(zone => {
            zone.classList.remove('highlight-zone');
        });
        
        e.stopPropagation();
    }
}

function handleDragStart(e) {
    draggedElement = this;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.outerHTML);
    this.classList.add('dragging');
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    draggedElement = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    e.preventDefault();
    this.classList.add('drag-over');
}

function handleDragLeave(e) {
    if (!this.contains(e.relatedTarget)) {
        this.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    if (draggedElement && !this.contains(draggedElement)) {
        this.appendChild(draggedElement);
    }
}

function resetClassification() {
    const itemsContainer = document.querySelector('.items-container');
    const dropZones = document.querySelectorAll('.drop-zone');
    const feedbackContainer = document.getElementById('classification-feedback');
    
    // Limpar seleção
    selectedItemForMove = null;
    
    // Limpar feedback
    feedbackContainer.classList.add('hidden');
    feedbackContainer.classList.remove('success', 'error');
    
    // Limpar destaques
    document.querySelectorAll('.drop-zone').forEach(zone => {
        zone.classList.remove('highlight-zone');
    });
    
    // Limpar zonas de drop
    dropZones.forEach(zone => {
        const items = zone.querySelectorAll('.draggable-item');
        items.forEach(item => item.remove());
    });
    
    // Recriar itens originais
    const originalItems = [
        { texto: "O Tejo é o maior rio de Portugal", tipo: "informacao" },
        { texto: "Compreender como os rios influenciam o desenvolvimento das cidades", tipo: "conhecimento" },
        { texto: "Paris é a capital de França", tipo: "informacao" },
        { texto: "Saber orientar-se numa cidade desconhecida", tipo: "conhecimento" },
        { texto: "H2O é a fórmula química da água", tipo: "informacao" },
        { texto: "Compreender o ciclo da água e a sua importância", tipo: "conhecimento" }
    ];
    
    itemsContainer.innerHTML = '';
    originalItems.forEach(item => {
        const div = document.createElement('div');
        div.className = 'draggable-item';
        div.draggable = true;
        div.dataset.type = item.tipo;
        div.textContent = item.texto;
        div.setAttribute('tabindex', '0');
        
        div.addEventListener('dragstart', handleDragStart);
        div.addEventListener('dragend', handleDragEnd);
        div.addEventListener('click', handleItemClick);
        div.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleItemClick.call(this, e);
            }
        });
        
        itemsContainer.appendChild(div);
    });
}

function checkClassification() {
    const dropZones = document.querySelectorAll('.drop-zone');
    const feedbackContainer = document.getElementById('classification-feedback');
    let correct = 0;
    let total = 0;
    let feedback = '';
    
    dropZones.forEach(zone => {
        const category = zone.dataset.category;
        const items = zone.querySelectorAll('.draggable-item');
        
        items.forEach(item => {
            total++;
            const itemType = item.dataset.type;
            if (itemType === category) {
                correct++;
                item.classList.add('correct-placement');
            } else {
                item.classList.add('incorrect-placement');
            }
        });
    });
    
    if (total === 0) {
        feedback = 'Por favor, coloca os itens nas categorias antes de verificar as respostas.';
        feedbackContainer.className = 'feedback-container error';
    } else {
        const percentage = Math.round((correct / total) * 100);
        
        if (percentage === 100) {
            feedback = `🎉 Parabéns! Classificaste corretamente todos os ${total} itens!`;
            feedbackContainer.className = 'feedback-container success';
        } else if (percentage >= 70) {
            feedback = `👍 Bem! Classificaste corretamente ${correct} de ${total} itens (${percentage}%). Continua a praticar!`;
            feedbackContainer.className = 'feedback-container success';
        } else {
            feedback = `📚 Classificaste corretamente ${correct} de ${total} itens (${percentage}%). Revê os conceitos e tenta novamente!`;
            feedbackContainer.className = 'feedback-container error';
        }
        
        // Guardar progresso
        saveProgress('classification', { correct, total, percentage });
    }
    
    feedbackContainer.innerHTML = feedback;
    feedbackContainer.classList.remove('hidden');
}

// === CENÁRIOS ===
function showModelAnswer(scenarioIndex) {
    const scenarios = document.querySelectorAll('.scenario-card');
    if (scenarios[scenarioIndex]) {
        const modelAnswer = scenarios[scenarioIndex].querySelector('.model-answer');
        const button = scenarios[scenarioIndex].querySelector('.show-model-btn');
        
        if (modelAnswer.classList.contains('hidden')) {
            modelAnswer.classList.remove('hidden');
            modelAnswer.classList.add('fade-in');
            button.textContent = 'Ocultar Resposta Modelo';
        } else {
            modelAnswer.classList.add('hidden');
            button.textContent = 'Ver Resposta Modelo';
        }
    }
}

// === QUIZ ===
function initializeQuiz() {
    currentQuestionIndex = 0;
    quizScore = 0;
    selectedAnswer = null;
    
    updateQuizProgress();
    showCurrentQuestion();
}

function showCurrentQuestion() {
    const questionContainer = document.getElementById('question-container');
    const currentQuestion = quizData[currentQuestionIndex];
    
    let questionHTML = `
        <div class="question-card">
            <div class="question-text">${currentQuestion.pergunta}</div>
            <div class="answer-options">
    `;
    
    if (currentQuestion.tipo === 'multipla_escolha') {
        currentQuestion.opcoes.forEach((opcao, index) => {
            questionHTML += `
                <div class="answer-option" onclick="selectAnswer(${index})" data-answer="${index}" tabindex="0">
                    ${opcao}
                </div>
            `;
        });
    } else if (currentQuestion.tipo === 'verdadeiro_falso') {
        questionHTML += `
            <div class="answer-option" onclick="selectAnswer(true)" data-answer="true" tabindex="0">
                Verdadeiro
            </div>
            <div class="answer-option" onclick="selectAnswer(false)" data-answer="false" tabindex="0">
                Falso
            </div>
        `;
    }
    
    questionHTML += `
            </div>
        </div>
    `;
    
    questionContainer.innerHTML = questionHTML;
    
    // Adicionar eventos de teclado às opções
    document.querySelectorAll('.answer-option').forEach(option => {
        option.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
    
    // Reset botões
    document.getElementById('submit-answer').classList.remove('hidden');
    document.getElementById('next-question').classList.add('hidden');
    selectedAnswer = null;
}

function selectAnswer(answer) {
    // Remover seleção anterior
    document.querySelectorAll('.answer-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    // Selecionar nova resposta
    const clickedOption = event.currentTarget;
    clickedOption.classList.add('selected');
    selectedAnswer = answer;
}

function submitAnswer() {
    if (selectedAnswer === null) {
        alert('Por favor, seleciona uma resposta antes de continuar.');
        return;
    }
    
    const currentQuestion = quizData[currentQuestionIndex];
    let isCorrect = false;
    
    if (currentQuestion.tipo === 'verdadeiro_falso') {
        isCorrect = selectedAnswer === currentQuestion.resposta_correta;
    } else {
        isCorrect = selectedAnswer === currentQuestion.resposta_correta;
    }
    
    if (isCorrect) {
        quizScore++;
    }
    
    // Mostrar feedback visual
    document.querySelectorAll('.answer-option').forEach(option => {
        const answerValue = option.dataset.answer;
        let optionAnswer;
        
        if (currentQuestion.tipo === 'verdadeiro_falso') {
            optionAnswer = answerValue === 'true';
        } else {
            optionAnswer = parseInt(answerValue);
        }
        
        if (optionAnswer === currentQuestion.resposta_correta) {
            option.classList.add('correct');
        } else if (optionAnswer === selectedAnswer && !isCorrect) {
            option.classList.add('incorrect');
        }
    });
    
    // Mostrar explicação
    const questionContainer = document.getElementById('question-container');
    const feedbackHTML = `
        <div class="quiz-feedback fade-in">
            <strong>${isCorrect ? '✅ Correto!' : '❌ Incorreto'}</strong><br>
            ${currentQuestion.explicacao}
        </div>
    `;
    questionContainer.innerHTML += feedbackHTML;
    
    // Atualizar botões
    document.getElementById('submit-answer').classList.add('hidden');
    document.getElementById('next-question').classList.remove('hidden');
    
    // Atualizar pontuação
    document.getElementById('score').textContent = quizScore;
    
    // Guardar progresso
    saveProgress('quiz', { 
        currentQuestion: currentQuestionIndex + 1, 
        score: quizScore,
        totalQuestions: quizData.length 
    });
}

function nextQuestion() {
    currentQuestionIndex++;
    
    if (currentQuestionIndex < quizData.length) {
        updateQuizProgress();
        showCurrentQuestion();
    } else {
        showQuizResults();
    }
}

function updateQuizProgress() {
    const progressFill = document.getElementById('progress-fill');
    const currentQuestionSpan = document.getElementById('current-question');
    const totalQuestionsSpan = document.getElementById('total-questions');
    
    const progress = ((currentQuestionIndex + 1) / quizData.length) * 100;
    progressFill.style.width = `${progress}%`;
    
    currentQuestionSpan.textContent = currentQuestionIndex + 1;
    totalQuestionsSpan.textContent = quizData.length;
}

function showQuizResults() {
    const questionContainer = document.getElementById('question-container');
    const quizControls = document.querySelector('.quiz-controls');
    const quizResults = document.getElementById('quiz-results');
    const finalScoreSpan = document.getElementById('final-score');
    
    questionContainer.style.display = 'none';
    quizControls.style.display = 'none';
    quizResults.classList.remove('hidden');
    quizResults.classList.add('fade-in');
    
    finalScoreSpan.textContent = quizScore;
    
    // Guardar resultado final
    saveProgress('quiz_completed', { 
        finalScore: quizScore,
        totalQuestions: quizData.length,
        percentage: Math.round((quizScore / quizData.length) * 100)
    });
}

function restartQuiz() {
    const questionContainer = document.getElementById('question-container');
    const quizControls = document.querySelector('.quiz-controls');
    const quizResults = document.getElementById('quiz-results');
    
    // Reset estado
    currentQuestionIndex = 0;
    quizScore = 0;
    selectedAnswer = null;
    
    // Reset interface
    questionContainer.style.display = 'block';
    quizControls.style.display = 'flex';
    quizResults.classList.add('hidden');
    
    document.getElementById('score').textContent = '0';
    
    updateQuizProgress();
    showCurrentQuestion();
}

// === SISTEMA DE PROGRESSO ===
function saveProgress(activity, data) {
    try {
        const progress = JSON.parse(sessionStorage.getItem('learningProgress') || '{}');
        progress[activity] = {
            ...data,
            timestamp: new Date().toISOString()
        };
        sessionStorage.setItem('learningProgress', JSON.stringify(progress));
    } catch (error) {
        console.log('Não foi possível guardar o progresso:', error);
    }
}

function loadProgress() {
    try {
        const progress = JSON.parse(sessionStorage.getItem('learningProgress') || '{}');
        
        if (Object.keys(progress).length > 0) {
            console.log('Progresso carregado:', progress);
        }
    } catch (error) {
        console.log('Não foi possível carregar o progresso:', error);
    }
}

// === EVENTOS GLOBAIS ===
// Limpar seleções ao clicar fora
document.addEventListener('click', function(e) {
    if (!e.target.closest('.classification-game')) {
        if (selectedItemForMove) {
            selectedItemForMove.classList.remove('selected');
            selectedItemForMove = null;
            document.querySelectorAll('.drop-zone').forEach(zone => {
                zone.classList.remove('highlight-zone');
            });
        }
    }
});

// Navegação com teclado
document.addEventListener('keydown', function(e) {
    // Navegação do quiz com setas
    if (document.querySelector('#quiz').getBoundingClientRect().top <= 100 && 
        document.querySelector('#quiz').getBoundingClientRect().bottom >= 0) {
        
        if (e.key === 'ArrowRight' && !document.getElementById('next-question').classList.contains('hidden')) {
            nextQuestion();
        }
        
        if (e.key === 'Enter' && !document.getElementById('submit-answer').classList.contains('hidden')) {
            submitAnswer();
        }
    }
});

// === INICIALIZAÇÃO FINAL ===
window.addEventListener('load', function() {
    // Adicionar animação de entrada às seções
    const sections = document.querySelectorAll('.section');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    sections.forEach(section => {
        observer.observe(section);
    });
    
    console.log('Aplicação "Informação vs Conhecimento" carregada com sucesso!');
});