import { resolve } from 'node:path';
import { default as express } from 'express';
import { getAdminStack } from './route/admin/get';
import { optionsAdminStack } from './route/admin/options';
import { getAdminDashboardStack } from './route/admin/dashboard/get';
import { optionsAdminDashboardStack } from './route/admin/dashboard/options';
import { default as configuration } from './configuration';
import { default as logger } from './logger';

const app = express();

// Routes - /admin
app.get('/admin', ...getAdminStack);
app.options('/admin', ...optionsAdminStack);

// Routes - /admin/dashboard
app.get('/admin/dashboard', ...getAdminDashboardStack);
app.options('/admin/dashboard', ...optionsAdminDashboardStack);

// Static files
app.use('/admin', express.static(resolve(__dirname, 'public')));

// Start the server
app.listen(
  configuration.authServiceAdminServerPort,
  () => logger.info(`service is running on port ${configuration.authServiceAdminServerPort}`)
);
