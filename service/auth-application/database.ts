import { MongoClient } from 'mongodb';
import { default as logger } from './logger';
import { default as configuration } from './configuration';
import { default as secret } from './secret';

// Check if the database name is defined
if (configuration.authDatabaseName === undefined) {
  logger.debug(`configuration.authDatabaseName: ${configuration.authDatabaseName}`);
  throw new Error('DATABASE_NAME is not defined');
}

// Check if the database URI is defined
if (configuration.authDatabaseUri === undefined) {
  logger.debug(`configuration.authDatabaseUri: ${configuration.authDatabaseUri}`);
  throw new Error('DATABASE_URI is not defined');
}

// Create a database connection
export const mongoClient = new MongoClient(configuration.authDatabaseUri, {
  auth: {
    password: secret.authDatabasePassword,
    username: secret.authDatabaseUser,
  },
});

// Connect to the database
export const db = mongoClient.db(configuration.authDatabaseName);
