// Proxy do `ng serve`: encaminha /api para a TaskHub API, para o navegador falar com uma origem só
// (a API não habilita CORS). O destino padrão é http://localhost:8080; para outra porta:
//
//   API_URL=http://localhost:8180 npm start
export default {
  '/api': {
    target: process.env['API_URL'] ?? 'http://localhost:8080',
    secure: false,
    changeOrigin: true,
  },
};
