import {onRequest} from "firebase-functions/https";
import {setGlobalOptions} from "firebase-functions";
import * as logger from "firebase-functions/logger";

// Configuração global para controlar custos
setGlobalOptions({maxInstances: 10});

// Função simples para testar
export const nextjsFunc = onRequest({
  region: "us-central1",
  memory: "1GiB",
  timeoutSeconds: 60,
}, async (req, res) => {
  try {
    res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Chá de Panela</title>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body>
          <h1>Chá de Panela</h1>
          <p>Função Firebase funcionando!</p>
          <p>Rota: ${req.url}</p>
        </body>
      </html>
    `);
  } catch (error) {
    logger.error("Erro na função:", error);
    res.status(500).send("Erro interno do servidor");
  }
});
