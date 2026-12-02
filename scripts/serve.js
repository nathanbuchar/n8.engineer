import 'dotenv/config';

import express from 'express';

import { dist } from '#lib/utils/paths.js';
import { createDebug } from '#lib/utils/debug.js';

const debug = createDebug('server');

const serve = (port = 3000) => {
  const app = express();

  // Support giscus (giscus.app) cross-origin requests.
  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', 'https://giscus.app');
    res.set('Access-Control-Allow-Private-Network', 'true');

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204)
    };

    next();
  });

  // Express middleware.
  app.use(
    express.static(dist(), {
      dotfiles: 'allow',
    }),
  );

  // Start the Express server.
  app.listen(port, () => {
    debug('Listening on port %d...', port);
  });

  return app;
};

serve();
