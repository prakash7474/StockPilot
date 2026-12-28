FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

EXPOSE 5173

ENV NODE_ENV=production
ENV VITE_API_URL=http://localhost:8000/api/v1

CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "5173"]
