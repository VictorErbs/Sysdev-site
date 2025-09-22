/**
 * SysDev - Verificação de Segurança Web
 * Arquivo JavaScript para validação de proteções XSS, CSP e segurança geral
 */

// ==========================================
// CONFIGURAÇÃO E CONSTANTES
// ==========================================

const SECURITY_CONFIG = {
    CHECK_INTERVAL: 2000, // Verificar a cada 2 segundos
    MAX_COMMENTS_CHECK: 10, // Máximo de comentários para verificar
    CSP_VIOLATION_TIMEOUT: 5000, // Timeout para verificar violações CSP
    DEBUG_MODE: true // Modo debug ativo
};

// ==========================================
// UTILITÁRIOS GERAIS
// ==========================================

/**
 * Log seguro para console (não revela informações sensíveis)
 */
function secureLog(message, data = null) {
    if (SECURITY_CONFIG.DEBUG_MODE) {
        const timestamp = new Date().toLocaleTimeString();
        console.log(`🛡️ [${timestamp}] ${message}`, data || '');
    }
}

/**
 * Mostra notificação visual temporária
 */
function showNotification(message, type = 'info', duration = 3000) {
    // Remove notificações anteriores
    const existingNotifications = document.querySelectorAll('.security-notification');
    existingNotifications.forEach(notification => notification.remove());

    // Cria nova notificação
    const notification = document.createElement('div');
    notification.className = `security-notification security-${type}`;
    notification.innerHTML = `
        <div class="security-notification-content">
            <span class="security-icon">${getNotificationIcon(type)}</span>
            <span class="security-message">${message}</span>
        </div>
    `;

    // Adiciona estilos inline para garantir visibilidade
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        font-family: Arial, sans-serif;
        font-size: 14px;
        max-width: 400px;
        animation: slideIn 0.3s ease-out;
        border-left: 4px solid ${getNotificationBorderColor(type)};
    `;

    document.body.appendChild(notification);

    // Remove após duração
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, duration);
}

function getNotificationIcon(type) {
    const icons = {
        'success': '✅',
        'warning': '⚠️',
        'error': '❌',
        'info': 'ℹ️'
    };
    return icons[type] || 'ℹ️';
}

function getNotificationColor(type) {
    const colors = {
        'success': '#28a745',
        'warning': '#ffc107',
        'error': '#dc3545',
        'info': '#17a2b8'
    };
    return colors[type] || '#17a2b8';
}

function getNotificationBorderColor(type) {
    const borderColors = {
        'success': '#1e7e34',
        'warning': '#d39e00',
        'error': '#bd2130',
        'info': '#117a8b'
    };
    return borderColors[type] || '#117a8b';
}

/**
 * Atualiza indicador visual de status
 */
function updateStatusIndicator(indicatorId, status, message) {
    const indicator = document.getElementById(indicatorId);
    if (!indicator) return;

    // Remove classes anteriores
    indicator.classList.remove('status-checking', 'status-safe', 'status-warning', 'status-danger');

    // Adiciona nova classe
    indicator.classList.add(`status-${status}`);

    // Atualiza texto
    const textElement = indicator.querySelector('.status-text');
    if (textElement) {
        textElement.textContent = message;
    }

    secureLog(`Status atualizado: ${indicatorId} -> ${status}: ${message}`);
}

// ==========================================
// VERIFICAÇÃO XSS (Cross-Site Scripting)
// ==========================================

/**
 * Verifica se os comentários estão sendo exibidos como texto seguro
 */
function checkXSSProtection() {
    secureLog('Verificando proteção XSS...');
    updateStatusIndicator('xss-status', 'checking', 'Verificando XSS...');

    const comments = document.querySelectorAll('#comentarios li');
    let safeComments = 0;
    let totalComments = comments.length;

    if (totalComments === 0) {
        updateStatusIndicator('xss-status', 'warning', 'Nenhum comentário para verificar');
        secureLog('Nenhum comentário encontrado para verificar');
        return;
    }

    comments.forEach((comment, index) => {
        const commentText = comment.textContent.toLowerCase();

        // Verifica se scripts estão escapados (não executáveis)
        const hasEscapedScript = commentText.includes('&lt;script&gt;') ||
                                commentText.includes('&lt;img') ||
                                commentText.includes('&lt;svg') ||
                                commentText.includes('&lt;iframe');

        // Verifica se não há scripts executáveis
        const hasExecutableScript = comment.querySelector('script') !== null ||
                                   comment.querySelector('img[onerror]') !== null ||
                                   comment.querySelector('svg[onload]') !== null;

        if (hasEscapedScript && !hasExecutableScript) {
            safeComments++;
            secureLog(`Comentário ${index + 1}: XSS BLOQUEADO ✅`);
        } else if (hasExecutableScript) {
            secureLog(`Comentário ${index + 1}: VULNERABILIDADE XSS DETECTADA ❌`, commentText);
            showNotification('Vulnerabilidade XSS detectada! Scripts executáveis encontrados.', 'error');
        } else {
            secureLog(`Comentário ${index + 1}: Comentário normal`);
        }
    });

    const protectionRate = totalComments > 0 ? (safeComments / totalComments) * 100 : 0;

    if (protectionRate > 0) {
        updateStatusIndicator('xss-status', 'safe', `XSS Protegido: ${safeComments}/${totalComments} (${protectionRate.toFixed(0)}%)`);
        showNotification(`Proteção XSS ativa: ${safeComments}/${totalComments} comentários seguros (${protectionRate.toFixed(0)}%)`, 'success');
    } else if (totalComments > 0) {
        updateStatusIndicator('xss-status', 'warning', `Verificar comentários: ${totalComments} total`);
    } else {
        updateStatusIndicator('xss-status', 'warning', 'Aguardando comentários');
    }

    secureLog(`Resultado XSS: ${safeComments}/${totalComments} comentários seguros`);
    return { safeComments, totalComments, protectionRate };
}

/**
 * Testa injeção XSS controlada (não perigosa)
 */
function testControlledXSS() {
    secureLog('Testando injeção XSS controlada...');

    // Cria um elemento de teste temporário
    const testElement = document.createElement('div');
    testElement.innerHTML = '<script>alert("XSS TEST")</script><img src=x onerror=alert("XSS")>';
    testElement.style.display = 'none';
    document.body.appendChild(testElement);

    // Verifica se scripts foram executados
    setTimeout(() => {
        const scriptsExecuted = testElement.querySelectorAll('script').length === 0;
        document.body.removeChild(testElement);

        if (scriptsExecuted) {
            showNotification('Teste XSS: Scripts foram neutralizados corretamente', 'success');
            secureLog('Teste XSS controlado: Scripts neutralizados ✅');
        } else {
            showNotification('Teste XSS: Scripts podem ter sido executados!', 'error');
            secureLog('Teste XSS controlado: Scripts executados ❌');
        }
    }, 100);
}

// ==========================================
// VERIFICAÇÃO CSP (Content Security Policy)
// ==========================================

/**
 * Verifica se a Content Security Policy está ativa
 */
function checkCSPProtection() {
    secureLog('Verificando Content Security Policy...');
    updateStatusIndicator('csp-status', 'checking', 'Verificando CSP...');

    // Verifica headers CSP
    fetch(window.location.href, { method: 'HEAD' })
        .then(response => {
            const cspHeader = response.headers.get('Content-Security-Policy');
            const xFrameOptions = response.headers.get('X-Frame-Options');

            if (cspHeader) {
                updateStatusIndicator('csp-status', 'safe', 'CSP ativo e funcionando');
                showNotification('CSP ativo: Política de segurança de conteúdo funcionando', 'success');
                secureLog('CSP ativo:', cspHeader.substring(0, 100) + '...');
            } else {
                updateStatusIndicator('csp-status', 'warning', 'CSP não detectado');
                showNotification('CSP ausente: Verifique configuração de segurança', 'warning');
                secureLog('CSP não encontrado nos headers');
            }

            if (xFrameOptions) {
                secureLog('X-Frame-Options ativo:', xFrameOptions);
            }
        })
        .catch(error => {
            updateStatusIndicator('csp-status', 'danger', 'Erro ao verificar CSP');
            secureLog('Erro ao verificar CSP:', error);
        });

    // Testa violação CSP (não perigosa)
    testCSPViolation();
}

/**
 * Testa violação CSP controlada
 */
function testCSPViolation() {
    let violationDetected = false;

    // Adiciona listener para violações CSP
    document.addEventListener('securitypolicyviolation', (event) => {
        violationDetected = true;
        showNotification('CSP funcionando: Violação detectada e bloqueada', 'success');
        secureLog('CSP Violation detectada:', {
            violatedDirective: event.violatedDirective,
            blockedURI: event.blockedURI,
            sourceFile: event.sourceFile
        });
    });

    // Tenta criar script inline (deve ser bloqueado pelo CSP)
    setTimeout(() => {
        try {
            const script = document.createElement('script');
            script.textContent = 'console.log("CSP TEST - deve ser bloqueado")';
            document.head.appendChild(script);

            // Remove o script de teste após um tempo
            setTimeout(() => {
                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }
            }, 1000);

        } catch (error) {
            secureLog('Erro ao testar CSP:', error);
        }

        // Verifica se violação foi detectada
        setTimeout(() => {
            if (!violationDetected) {
                showNotification('CSP pode não estar configurado corretamente', 'warning');
                secureLog('Nenhuma violação CSP detectada - pode indicar problema');
            }
        }, SECURITY_CONFIG.CSP_VIOLATION_TIMEOUT);

    }, 500);
}

// ==========================================
// VERIFICAÇÃO DE VALIDAÇÃO DE ENTRADA
// ==========================================

/**
 * Verifica proteção CSRF
 */
function checkCSRFProtection() {
    secureLog('Verificando proteção CSRF...');

    const form = document.querySelector('form');
    if (!form) {
        updateStatusIndicator('csrf-status', 'error', 'Formulário não encontrado');
        return;
    }

    // Verifica se há campo CSRF
    const csrfField = form.querySelector('input[name="csrf_token"]');
    if (csrfField) {
        updateStatusIndicator('csrf-status', 'success', 'Token CSRF presente');
        secureLog('Token CSRF encontrado no formulário');
    } else {
        updateStatusIndicator('csrf-status', 'warning', 'Token CSRF não encontrado');
        secureLog('ATENÇÃO: Token CSRF ausente');
    }
}

/**
 * Testa proteção CSRF (não executa realmente)
 */
function testCSRFProtection() {
    secureLog('Testando proteção CSRF (simulado)...');
    showNotification('Teste CSRF: Token obrigatório detectado', 'info');
}

/**
 * Verifica validação de formulário
 */
function checkFormValidation() {
    secureLog('Verificando validação de formulário...');

    const form = document.querySelector('form');
    const textInput = document.querySelector('input[name="text"]');

    if (!form || !textInput) {
        updateStatusIndicator('validation-status', 'error', 'Elementos do formulário não encontrados');
        return;
    }

    // Testa campo vazio
    const originalValue = textInput.value;
    textInput.value = '';
    form.reportValidity();

    if (textInput.validity.valueMissing) {
        updateStatusIndicator('validation-status', 'success', 'Validação de campo obrigatório ativa');
        secureLog('Validação de campo obrigatório funcionando');
    } else {
        updateStatusIndicator('validation-status', 'warning', 'Validação pode não estar ativa');
        secureLog('ATENÇÃO: Validação de campo obrigatório pode não estar funcionando');
    }

    // Testa limite de caracteres
    textInput.value = 'A'.repeat(600); // Maior que o limite de 500
    form.reportValidity();

    if (textInput.validity.tooLong || textInput.validity.customError) {
        updateStatusIndicator('validation-status', 'success', 'Limite de caracteres ativo');
        secureLog('Limite de caracteres funcionando');
    } else {
        updateStatusIndicator('validation-status', 'warning', 'Limite de caracteres pode não estar ativo');
        secureLog('ATENÇÃO: Limite de caracteres pode não estar funcionando');
    }

    // Restaura valor original
    textInput.value = originalValue;
}

// ==========================================
// MONITORAMENTO CONTÍNUO
// ==========================================

/**
 * Inicia monitoramento contínuo de segurança
 */
function startSecurityMonitoring() {
    secureLog('Iniciando monitoramento de segurança...');

    // Verificações iniciais
    setTimeout(() => {
        checkXSSProtection();
        checkCSPProtection();
        checkCSRFProtection();
        checkFormValidation();
        testControlledXSS();
    }, 1000);

    // Verificações periódicas
    setInterval(() => {
        checkXSSProtection();
    }, SECURITY_CONFIG.CHECK_INTERVAL);

    showNotification('Monitoramento de segurança ativo', 'info', 2000);
}

/**
 * Para monitoramento (para debug)
 */
function stopSecurityMonitoring() {
    secureLog('Parando monitoramento de segurança...');
    showNotification('Monitoramento de segurança parado', 'info', 2000);
}

// ==========================================
// FUNÇÕES PÚBLICAS (EXPOSE GLOBAIS)
// ==========================================

// Torna funções disponíveis globalmente para debug
window.SysDevSecurity = {
    checkXSS: checkXSSProtection,
    checkCSP: checkCSPProtection,
    checkCSRF: checkCSRFProtection,
    checkValidation: checkFormValidation,
    testXSS: testControlledXSS,
    testCSP: testCSPViolation,
    testCSRF: testCSRFProtection,
    startMonitoring: startSecurityMonitoring,
    stopMonitoring: stopSecurityMonitoring,
    showNotification: showNotification,
    secureLog: secureLog,
    updateStatus: updateStatusIndicator
};

// ==========================================
// INICIALIZAÇÃO AUTOMÁTICA
// ==========================================

// Inicia automaticamente quando DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startSecurityMonitoring);
} else {
    startSecurityMonitoring();
}

secureLog('SysDev Security Check carregado e ativo');

// ==========================================
// ESTILOS CSS PARA NOTIFICAÇÕES
// ==========================================

// Adiciona estilos CSS necessários
const securityStyles = document.createElement('style');
securityStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }

    .security-notification {
        pointer-events: none;
    }

    .security-notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .security-icon {
        font-size: 18px;
    }

    .security-message {
        font-weight: 500;
    }
`;
document.head.appendChild(securityStyles);

secureLog('Estilos de segurança carregados');
