# Single image for hosting: builds the Angular app and the NestJS API,
# and serves both from one Node process (see backend/src/serve-frontend.ts).
FROM node:22-alpine AS frontend
WORKDIR /fe
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM node:22-alpine AS backend
WORKDIR /be
COPY backend/package*.json ./
RUN npm ci
COPY backend/ .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production STATIC_DIR=/app/public
COPY --from=backend /be/node_modules ./node_modules
COPY --from=backend /be/dist ./dist
COPY backend/package*.json ./
COPY --from=frontend /fe/dist/frontend/browser ./public
USER node
EXPOSE 3000
CMD ["node", "dist/main"]
