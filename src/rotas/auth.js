const express = require('express');
const { consultarUm, consultar } = require('../db');
const { ErroHttp, texto } = require('../erros');
const {
  conferirSenha, gerarToken,
  loginBloqueado, registrarFalhaLogin, limparFalhasLogin,
} = require('../seguranca');
const { criarSessao, opcoesCookie, exigirLogin, tokenDaRequisicao, NOME_COOKIE } = require('../autenticacao');

const rotas = express.Router();

rotas.post('/login', async (req, res) => {
  const ip = req.ip;
  if (loginBloqueado(ip)) {
    throw new ErroHttp(429, 'Muitas tentativas de login. Aguarde 10 minutos e tente novamente.');
  }
  const login = texto(req.body.login, 'usuário', { obrigatorio: true, max: 50 }).toLowerCase();
  const senha = String(req.body.senha || '');

  const u = await consultarUm('SELECT id, nome, login, perfil, senha_hash, ativo FROM usuarios WHERE login = $1', [login]);
  if (!u || !u.ativo || !conferirSenha(senha, u.senha_hash)) {
    registrarFalhaLogin(ip);
    throw new ErroHttp(401, 'Usuário ou senha incorretos.');
  }
  limparFalhasLogin(ip);

  const token = gerarToken();
  await criarSessao(u.id, token);
  res.cookie(NOME_COOKIE, token, opcoesCookie());
  res.json({ usuario: { id: u.id, nome: u.nome, login: u.login, perfil: u.perfil } });
});

rotas.post('/logout', async (req, res) => {
  const token = tokenDaRequisicao(req);
  if (token) await consultar('DELETE FROM sessoes WHERE token = $1', [token]);
  res.clearCookie(NOME_COOKIE, { ...opcoesCookie(), maxAge: undefined });
  res.json({ ok: true });
});

rotas.get('/eu', exigirLogin, (req, res) => {
  res.json({ usuario: req.usuario });
});

module.exports = rotas;
