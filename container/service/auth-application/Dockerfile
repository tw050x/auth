
# Build Image
FROM node:23 AS build

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /build
COPY . /build

## Install all dependencies
RUN yarn install --immutable
RUN npm install -g @tailwindcss/cli tailwindcss

## Build the project
RUN cd ./service/auth-application && npx @tailwindcss/cli --input ./style.css --output ./public/stylesheet.css --minify
RUN ls -al ./service/auth-application/public
RUN yarn workspace auth-application run js:compile

# Dendencies Image
FROM node:23 AS dependencies
WORKDIR /dependencies
COPY . /dependencies

## Install production dependencies
RUN yarn workspace auth-application install --immutable

# Final Image
FROM node:23.6.1-alpine3.20
RUN npm install -g tsx --production --no-optional && npm cache clean --force
WORKDIR /srv
COPY --from=build /build/artifact/service/auth-application /srv/
COPY --from=build /build/service/auth-application/public /srv/public
COPY --from=build /build/service/auth-application/template /srv/template
COPY --from=dependencies /dependencies/service/auth-application/node_modules /srv/node_modules

## Set the start command
CMD [ "node", "serve.js" ]
