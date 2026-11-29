FROM node:20-alpine
WORKDIR /app

# No npm dependencies: package.json has none, so nothing to install.
COPY package.json ./
COPY . .

ENV PORT=3000
ENV HOST=0.0.0.0
EXPOSE 3000

# Healthcheck is optional; keep the container simple.
CMD ["node", "server.js"]