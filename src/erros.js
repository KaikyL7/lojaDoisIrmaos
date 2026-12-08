class ErroHttp extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

function texto(valor, campo, { obrigatorio = false, max = 255 } = {}) {
  const v = valor === undefined || valor === null ? '' : String(valor).trim();
  if (obrigatorio && !v) throw new ErroHttp(400, `O campo "${campo}" é obrigatório.`);
  if (v.length > max) throw new ErroHttp(400, `O campo "${campo}" aceita no máximo ${max} caracteres.`);
  return v;
}

function inteiro(valor, campo, { min = 0, max = 1_000_000 } = {}) {
  const n = Number(valor);
  if (valor === '' || valor === null || !Number.isInteger(n) || n < min || n > max) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser um número inteiro entre ${min} e ${max}.`);
  }
  return n;
}

/** Converte "38,90", "1.234,56" ou 38.9 em centavos (3890). */
function dinheiroEmCentavos(valor, campo) {
  let s = String(valor ?? '').trim().replace(/^R\$\s*/, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = s === '' ? NaN : Number(s);
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser um valor em reais válido.`);
  }
  return Math.round(n * 100);
}

const soNumeros = (valor) => String(valor ?? '').replace(/\D/g, '');

function cpf(valor, { obrigatorio = false } = {}) {
  const n = soNumeros(valor);
  if (!n) {
    if (obrigatorio) throw new ErroHttp(400, 'O campo "CPF" é obrigatório.');
    return '';
  }
  const invalido = new ErroHttp(400, n.length !== 11
    ? 'CPF incompleto: informe os 11 números, no formato xxx.xxx.xxx-xx.'
    : 'CPF inválido. Confira os números digitados.');
  if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) throw invalido;
  for (const tamanho of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(n[i]) * (tamanho + 1 - i);
    if (((soma * 10) % 11) % 10 !== Number(n[tamanho])) throw invalido;
  }
  return n;
}

function telefone(valor, { obrigatorio = false } = {}) {
  let n = soNumeros(valor);
  if (n.length === 13 && n.startsWith('55')) n = n.slice(2); // com o código do país (+55)
  if (!n && obrigatorio) throw new ErroHttp(400, 'O campo "telefone" é obrigatório.');
  if (n && n.length !== 11) {
    throw new ErroHttp(400, 'Telefone incompleto: informe DDD + 9 dígitos, no formato (xx) xxxxx-xxxx.');
  }
  return n;
}

function cep(valor, { obrigatorio = false } = {}) {
  const n = soNumeros(valor);
  if (!n) {
    if (obrigatorio) throw new ErroHttp(400, 'O campo "CEP" é obrigatório.');
    return '';
  }
  if (n.length !== 8) throw new ErroHttp(400, 'CEP incompleto: informe os 8 números, no formato xxxxx-xxx.');
  return n;
}

const formatarCpf = (n) => (n ? n.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4') : '');
const formatarTelefone = (n) => (n ? n.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3') : '');
const formatarCep = (n) => (n ? n.replace(/^(\d{5})(\d{3})$/, '$1-$2') : '');

function id(valor, campo = 'id') {
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0 || n > 2_147_483_647) throw new ErroHttp(400, `${campo} inválido.`);
  return n;
}

// O Express só trata como tratador de erros a função com 4 parâmetros
function tratarErros(erro, req, res, next) {
  if (erro instanceof ErroHttp) {
    return res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes });
  }
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Os dados enviados são grandes demais (máx. 4 MB).' });
  }
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido.' });
  }
  // Restrições do banco que escaparam da validação
  if (erro.code === '23505') return res.status(409).json({ erro: 'Já existe um registro com esse valor.' });
  if (erro.code === '23514') return res.status(409).json({ erro: 'A operação viola uma regra do estoque.' });
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno no servidor. Tente novamente.' });
}

module.exports = {
  ErroHttp, texto, inteiro, dinheiroEmCentavos, id, tratarErros, cpf, telefone, formatarCpf, formatarTelefone, cep, formatarCep,
};
