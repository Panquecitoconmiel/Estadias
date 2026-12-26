# Imagen del backend para publicarlo en la nube. El frontend se publica aparte.
FROM node:22-slim
WORKDIR /app
RUN npm install -g pnpm@10.28.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN pnpm install --frozen-lockfile --filter os-backend
COPY backend backend
RUN pnpm --filter os-backend build
ENV NODE_ENV=production
USER node
WORKDIR /app/backend
CMD ["node", "dist/server.js"]
