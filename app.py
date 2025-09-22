# Importações necessárias para Flask, segurança, formulários, banco de dados e sanitização
from flask import Flask, render_template, request, redirect, url_for  # Framework web Flask para rotas e templates
from flask_talisman import Talisman  # Biblioteca para adicionar cabeçalhos de segurança HTTP
from flask_wtf import FlaskForm  # Extensão para formulários com proteção CSRF
from wtforms import StringField, SubmitField  # Campos de formulário
from wtforms.validators import DataRequired, Length  # Validadores para entrada obrigatória e comprimento
from markupsafe import escape  # Função para escapar HTML e prevenir XSS
from sqlalchemy import create_engine, Column, Integer, String  # ORM para banco de dados
from sqlalchemy.orm import DeclarativeBase  # Base declarativa para modelos SQLAlchemy 2.0
from sqlalchemy.orm import sessionmaker  # Gerenciador de sessões de banco

# Inicialização da aplicação Flask
app = Flask(__name__)  # Cria instância da app Flask
app.secret_key = 'chave-secreta-muito-segura-123456789'  # Chave secreta para sessões e CSRF (use variável de ambiente em produção)

# Configurações de segurança com Talisman (adiciona CSP, HSTS, X-Frame-Options)
talisman = Talisman(app, content_security_policy={
    'default-src': "'self'",  # Permite recursos apenas do próprio domínio
    'script-src': "'self'",  # Bloqueia scripts inline para prevenir XSS
    'style-src': "'self' 'unsafe-inline'",  # Permite estilos inline se necessário
}, force_https=False, strict_transport_security=True, frame_options='DENY')  # Habilita HSTS e bloqueia frames

# Configuração do banco de dados SQLite
engine = create_engine('sqlite:///comments.db')  # Cria engine para banco SQLite local

# Classe base para modelos SQLAlchemy
class Base(DeclarativeBase):
    pass  # Base declarativa para herança de modelos

# Modelo de dados para comentários
class Comment(Base):
    __tablename__ = 'comments'  # Nome da tabela no banco
    id = Column(Integer, primary_key=True)  # Chave primária autoincrementada
    text = Column(String)  # Coluna para texto do comentário

Base.metadata.create_all(engine)  # Cria tabelas no banco se não existirem
Session = sessionmaker(bind=engine)  # Fábrica de sessões para interagir com o banco

# Classe do formulário com validação WTForms
class CommentForm(FlaskForm):
    text = StringField('Comentário', validators=[DataRequired(), Length(min=1, max=500)])  # Campo texto com validação
    submit = SubmitField('Enviar')  # Botão de submissão

# Rota principal para GET e POST
@app.route('/', methods=['GET', 'POST'])
def index():
    form = CommentForm(request.form)  # Instancia o formulário com dados do request
    session = Session()  # Cria sessão de banco

    if request.method == 'POST':
        print(f"DEBUG: POST request received")
        print(f"DEBUG: Form data: {request.form}")
        print(f"DEBUG: Form validation result: {form.validate()}")

        if not form.validate():
            print(f"DEBUG: Form validation failed: {form.errors}")
            session.close()
            return render_template('index.html', form=form, comments=session.query(Comment).all())

    if form.validate_on_submit():  # Se formulário válido e submetido
        print(f"DEBUG: Form validated successfully, processing comment")
        # Validação e sanitização: escapa HTML para prevenir XSS
        sanitized_text = escape(form.text.data)  # Sanitiza entrada removendo tags HTML perigosas
        comment = Comment(text=sanitized_text)  # Cria objeto comentário
        session.add(comment)  # Adiciona à sessão
        session.commit()  # Salva no banco
        print(f"DEBUG: Comment added: {sanitized_text}")  # Debug
        session.close()
        return redirect(url_for('index'))  # Redireciona para evitar reenvio

    comments = session.query(Comment).all()  # Busca todos comentários
    print(f"DEBUG: Retrieved {len(comments)} comments")  # Debug
    session.close()  # Fecha sessão
    return render_template('index.html', form=form, comments=comments)  # Renderiza template com dados

# Execução da aplicação se arquivo for executado diretamente
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)  # Inicia servidor Flask em todas interfaces na porta 5000