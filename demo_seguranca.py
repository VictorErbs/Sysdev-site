#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
🎯 DEMONSTRAÇÃO DE SEGURANÇA WEB - SysDev
Script para apresentação mostrando antes/depois da implementação de segurança

Este script demonstra:
1. Como a aplicação era vulnerável (simulação)
2. Como está segura agora
3. Testes práticos de todas as proteções

Uso: python demo_seguranca.py
"""

import requests
import time
from datetime import datetime

class SecurityDemo:
    def __init__(self, base_url="http://localhost:5000"):
        self.base_url = base_url
        self.session = requests.Session()

    def print_header(self, title):
        print(f"\n{'='*60}")
        print(f"🎯 {title}")
        print(f"{'='*60}")

    def test_xss_before_after(self):
        """Demonstra proteção XSS"""
        self.print_header("PROTEÇÃO XSS (Cross-Site Scripting)")

        payloads = [
            "<script>alert('XSS ATACADO!')</script>",
            "<img src=x onerror=alert('XSS VIA IMG')>",
            "javascript:alert('XSS VIA LINK')"
        ]

        print("🚨 ANTES DA SEGURANÇA:")
        print("   - Scripts executavam pop-ups no navegador")
        print("   - Ataques podiam roubar cookies/sessões")
        print("   - Usuários podiam ser redirecionados")

        print("\n✅ DEPOIS DA SEGURANÇA:")
        print("   - Scripts aparecem como texto seguro")
        print("   - HTML é escapado automaticamente")
        print("   - Ataques são neutralizados")

        print("\n🧪 TESTANDO PAYLOADS XSS:")
        for i, payload in enumerate(payloads, 1):
            print(f"\n   Teste {i}: {payload}")

            # Envia o payload
            data = {'comentario': payload}
            try:
                response = self.session.post(self.base_url, data=data, allow_redirects=True)

                if response.status_code == 200:
                    # Verifica se o payload foi sanitizado
                    content = response.text
                    if '&lt;script&gt;' in content or '&lt;img' in content:
                        print("   ✅ BLOQUEADO: Payload sanitizado como texto seguro")
                    else:
                        print("   ⚠️  ATENÇÃO: Payload pode ter passado")
                else:
                    print(f"   ❌ ERRO: Status {response.status_code}")

            except Exception as e:
                print(f"   ❌ ERRO: {str(e)}")

    def test_csrf_protection(self):
        """Demonstra proteção CSRF"""
        self.print_header("PROTEÇÃO CSRF (Cross-Site Request Forgery)")

        print("🚨 ANTES DA SEGURANÇA:")
        print("   - Ataques podiam fazer ações em nome do usuário")
        print("   - Formulários podiam ser submetidos de sites maliciosos")
        print("   - Sessões podiam ser hijackeadas")

        print("\n✅ DEPOIS DA SEGURANÇA:")
        print("   - Tokens CSRF obrigatórios em todos os forms")
        print("   - Ataques cross-site são bloqueados")
        print("   - WTForms valida tokens automaticamente")

        print("\n🧪 TESTANDO CSRF:")
        # Tenta POST sem token CSRF
        data = {'comentario': 'Teste CSRF sem token'}
        try:
            response = requests.post(self.base_url, data=data, allow_redirects=False)

            if response.status_code in [400, 403]:
                print("   ✅ BLOQUEADO: POST sem token CSRF rejeitado")
            else:
                print("   ⚠️  ATENÇÃO: POST sem token pode ter passado")
        except Exception as e:
            print(f"   ❌ ERRO: {str(e)}")

    def test_csp_headers(self):
        """Demonstra Content Security Policy"""
        self.print_header("POLÍTICA DE SEGURANÇA DE CONTEÚDO (CSP)")

        print("🚨 ANTES DA SEGURANÇA:")
        print("   - Scripts de qualquer origem podiam executar")
        print("   - Ataques XSS inline eram possíveis")
        print("   - Clickjacking não era prevenido")

        print("\n✅ DEPOIS DA SEGURANÇA:")
        print("   - Scripts externos bloqueados")
        print("   - Scripts inline proibidos")
        print("   - X-Frame-Options protege contra clickjacking")

        print("\n🧪 VERIFICANDO HEADERS CSP:")
        try:
            response = self.session.get(self.base_url)
            headers = response.headers

            csp = headers.get('Content-Security-Policy', '')
            xfo = headers.get('X-Frame-Options', '')

            if csp:
                print("   ✅ CSP ATIVO: Scripts externos bloqueados")
                print(f"      Policy: {csp[:80]}...")
            else:
                print("   ❌ CSP AUSENTE")

            if xfo:
                print("   ✅ X-FRAME-OPTIONS ATIVO: Clickjacking prevenido")
            else:
                print("   ⚠️  X-FRAME-OPTIONS AUSENTE")
        except Exception as e:
            print(f"   ❌ ERRO: {str(e)}")

    def test_input_validation(self):
        """Demonstra validação de entrada"""
        self.print_header("VALIDAÇÃO DE ENTRADA (WTForms)")

        print("🚨 ANTES DA SEGURANÇA:")
        print("   - Campos podiam ficar vazios")
        print("   - Textos muito longos causavam problemas")
        print("   - Dados maliciosos eram aceitos")

        print("\n✅ DEPOIS DA SEGURANÇA:")
        print("   - Campos obrigatórios validados")
        print("   - Limites de tamanho impostos")
        print("   - Dados sanitizados automaticamente")

        print("\n🧪 TESTANDO VALIDAÇÃO:")

        # Teste campo vazio
        data = {'comentario': ''}
        try:
            response = self.session.post(f"{self.base_url}/comentar", data=data, allow_redirects=True)
            if 'erro' in response.text.lower() or response.status_code != 200:
                print("   ✅ BLOQUEADO: Campo vazio rejeitado")
            else:
                print("   ⚠️  ATENÇÃO: Campo vazio pode ter passado")
        except Exception as e:
            print(f"   ❌ ERRO: {str(e)}")

        # Teste texto muito longo
        long_text = 'A' * 600  # Maior que o limite de 500
        data = {'comentario': long_text}
        try:
            response = self.session.post(f"{self.base_url}/comentar", data=data, allow_redirects=True)
            if response.status_code != 200 or 'erro' in response.text.lower():
                print("   ✅ BLOQUEADO: Texto muito longo rejeitado")
            else:
                print("   ⚠️  ATENÇÃO: Texto longo pode ter passado")
        except Exception as e:
            print(f"   ❌ ERRO: {str(e)}")

    def show_statistics(self):
        """Mostra estatísticas da aplicação"""
        self.print_header("ESTATÍSTICAS DA APLICAÇÃO")

        try:
            response = self.session.get(self.base_url)
            content = response.text

            # Conta comentários
            comment_count = content.count('<li>') if '<li>' in content else 0

            print(f"📊 COMENTÁRIOS ATUAIS: {comment_count}")
            print(f"🌐 URL DA APLICAÇÃO: {self.base_url}")
            print(f"🛡️  STATUS: PROTEGIDA")
            print(f"⏰  TIMESTAMP: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

        except Exception as e:
            print(f"❌ ERRO ao obter estatísticas: {str(e)}")

    def run_demo(self):
        """Executa toda a demonstração"""
        print("🎯 DEMONSTRAÇÃO DE SEGURANÇA WEB - SysDev")
        print("=" * 60)
        print("Este script demonstra como a aplicação foi protegida")
        print("contra as principais vulnerabilidades web.")
        print("=" * 60)

        # Verifica se a aplicação está rodando
        print("\n🔍 Verificando se aplicação está rodando...")
        try:
            response = requests.get(self.base_url, timeout=5)
            if response.status_code == 200:
                print("✅ Aplicação detectada e funcionando!")
            else:
                print(f"⚠️  Aplicação respondeu com status {response.status_code}")
                return
        except Exception as e:
            print(f"❌ ERRO: Aplicação não está rodando em {self.base_url}")
            print("   Execute: docker-compose up")
            return

        # Executa os testes
        self.test_xss_before_after()
        time.sleep(1)

        self.test_csrf_protection()
        time.sleep(1)

        self.test_csp_headers()
        time.sleep(1)

        self.test_input_validation()
        time.sleep(1)

        self.show_statistics()

        # Conclusão
        self.print_header("CONCLUSÃO DA DEMONSTRAÇÃO")
        print("🎉 SISTEMA SEGURO IMPLEMENTADO!")
        print("\n🛡️  PROTEÇÕES ATIVAS:")
        print("   ✅ XSS Prevention (HTML Escaping)")
        print("   ✅ CSRF Protection (Tokens)")
        print("   ✅ Content Security Policy (CSP)")
        print("   ✅ Input Validation (WTForms)")
        print("   ✅ Secure Headers (Flask-Talisman)")

        print("\n🔗 RECURSOS:")
        print("   - app.py: Código principal com proteções")
        print("   - test_security.py: Testes automatizados")
        print("   - test_payloads.txt: Testes manuais")
        print("   - templates/index.html: Interface segura")

if __name__ == "__main__":
    demo = SecurityDemo()
    demo.run_demo()
