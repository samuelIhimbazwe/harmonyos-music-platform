FROM node:18-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --only=production

COPY src ./src

EXPOSE 4000

CMD ["node", "src/server.js"]


