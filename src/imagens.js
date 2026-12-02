// Fotos de produto enviadas pelo painel (PNG, JPG ou WEBP, até 2 MB).
// São guardadas na tabela "imagens" do banco e servidas em /imagens/<id>.
const { ErroHttp } = require('./erros');

const TAMANHO_MAX = 2 * 1024 * 1024;
const TIPOS = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

// Confere os primeiros bytes do arquivo, não só o tipo informado pelo navegador
function detectarTipo(buf) {
  if (buf.length > 8 && buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return 'png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Valida uma imagem em "data URL" (base64) e devolve { tipo, dados }. */
function lerImagemEnviada(dataUrl) {
  const m = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) throw new ErroHttp(400, 'Imagem inválida. Use um arquivo PNG, JPG ou WEBP.');
  const dados = Buffer.from(m[2], 'base64');
  if (dados.length > TAMANHO_MAX) throw new ErroHttp(400, 'A imagem deve ter no máximo 2 MB.');
  const tipo = detectarTipo(dados);
  if (!tipo) throw new ErroHttp(400, 'O arquivo enviado não é uma imagem PNG, JPG ou WEBP válida.');
  return { tipo: TIPOS[tipo], dados };
}

/**
 * Decide a imagem do produto: a foto enviada agora (gravada no banco)
 * ou, na edição, a imagem que o produto já tem. Chamar dentro da transação.
 */
async function resolverImagem(cliente, body, imagemAtual, usuarioId) {
  if (body.imagem_upload) {
    const { tipo, dados } = lerImagemEnviada(body.imagem_upload);
    const { rows } = await cliente.query(
      'INSERT INTO imagens (tipo, dados, tamanho, enviado_por) VALUES ($1, $2, $3, $4) RETURNING id',
      [tipo, dados, dados.length, usuarioId]
    );
    return `/imagens/${rows[0].id}`;
  }
  if (imagemAtual) return imagemAtual;
  throw new ErroHttp(400, 'Todo produto precisa ter uma foto. Envie uma imagem PNG, JPG ou WEBP de até 2 MB.');
}

module.exports = { lerImagemEnviada, resolverImagem };
