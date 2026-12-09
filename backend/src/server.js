import { providerConfig } from './config/providers.js';
import { createApp } from './app.js';

const app = createApp({ providerConfig });

app.listen(providerConfig.port, () => console.log(`Analyzer API listening on http://localhost:${providerConfig.port}`));
