// ===================================
// ⚙️ CONFIGURAÇÕES DO PROJETO
// ===================================

const CONFIG = {
    // Sua chave pública do EmailJS
    EMAILJS_PUBLIC_KEY: "-SuxekgL7NMVOreKe",
    
    // ID do seu serviço de email
    EMAILJS_SERVICE_ID: "NetoSilva18",
    
    // ID do template de email
    EMAILJS_TEMPLATE_ID: "agendamento_nanda",
    
    // Email para receber agendamentos
    ADMIN_EMAIL: "netopa2008@hotmail.com",
    
    // Credenciais de login
    ADMIN_USER: "admin",
    ADMIN_PASSWORD: "1234"
};

// Inicializar EmailJS
if (CONFIG.EMAILJS_PUBLIC_KEY !== "-SuxekgL7NMVOreKe") {
    emailjs.init(CONFIG.EMAILJS_PUBLIC_KEY);
}