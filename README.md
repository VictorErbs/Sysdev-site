# SysDev - Aplicação Web Segura

## Descrição
Aplicação Flask para demonstração de medidas de segurança contra XSS e outras vulnerabilidades web.

## Funcionalidades de Segurança Implementadas

### 1. Sanitização de Entrada (XSS Prevention)
- Uso de `markupsafe.escape()` para escapar HTML perigoso
- Previne execução de scripts maliciosos

### 2. Política de Segurança de Conteúdo (CSP)
- Configurado via Flask-Talisman
- Bloqueia scripts inline e externos não autorizados
- Protege contra injeção de código

### 3. Proteção CSRF
- Implementada automaticamente pelo Flask-WTF
- Tokens secretos em formulários

### 4. Validação de Formulários
- WTForms com validação de comprimento e obrigatoriedade
- Previne entradas malformadas

### 5. Cabeçalhos de Segurança
- HSTS (HTTP Strict Transport Security)
- X-Frame-Options (protege contra clickjacking)

## Como Executar

### Pré-requisitos
- Docker e Docker Compose instalados

### Passos
1. Clone/baixe os arquivos
2. Execute: `docker-compose up --build`
3. Acesse: http://localhost:5000

### Testes de Segurança
Execute o script de teste:
```bash
python test_security.py
```

### Demonstração Interativa:
```bash
python demo_seguranca.py
```

Ou manualmente:
- Abra `test_payloads.txt` para exemplos de ataques
- Tente inserir comentários como `<script>alert('XSS')</script>`
- Observe que aparecem como texto sanitizado

## Arquivos
- `app.py`: Aplicação principal com comentários explicativos
- `templates/index.html`: Template HTML com CSS responsivo
- `static/styles.css`: Estilos para apresentação
- `test_security.py`: Script automatizado de testes
- `demo_seguranca.py`: **NOVO** - Demonstração interativa de segurança
- `test_payloads.txt`: **NOVO** - Casos de teste manuais intuitivos
- `APRESENTACAO_SEGURANCA.md`: **NOVO** - Guia completo para apresentação
- `requirements.txt`: Dependências Python
- `dockerfile`: Configuração Docker
- `docker-compose.yml`: Orquestração de containers

## Demonstração para Faculdade
1. Mostre o código comentado em `app.py`
2. Execute `docker-compose up`
3. Rode `python demo_seguranca.py` para demonstração completa
4. Execute `python test_security.py` para testes automatizados
5. Use `test_payloads.txt` para testes manuais no navegador
6. Consulte `APRESENTACAO_SEGURANCA.md` para roteiro detalhado
7. Mostre os cabeçalhos de segurança no DevTools

## Vulnerabilidades Verificadas
- ✅ XSS: Protegido por sanitização e CSP
- ✅ CSRF: Protegido por tokens WTForms
- ✅ SQL Injection: Prevenido pelo uso de ORM
- ✅ Clickjacking: Bloqueado por X-Frame-Options
- ⚠️  Secret Key: Hardcoded (usar variáveis de ambiente em produção)

## Melhorias Futuras
- Usar HTTPS obrigatório
- Armazenar secrets em variáveis de ambiente
- Adicionar rate limiting
- Implementar logging de segurança
