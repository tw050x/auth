# auth

This package provides the authentication and authorization capabilities for other services. It includes the following exports:

* Authorization verification middleware

## Installation

> Originally this package was distributed and installable. This repo is now a DEMO and so we no longer have a need to describe how to install this package.

<!-- ```bash
yarn add auth
```

## Usage
```typescript
import { verifyAuthMiddleware } from 'auth';
import { default as secret } from '../secret';
import { default as settings } from '../settings';

...

export const serviceStack: Array<RequestHandler> = [
  verifyAuthMiddleware({
    key: secret.jwtSecretKey
    settings
  }),
  getPrivatePageResponseMiddleware(),
]
``` -->
