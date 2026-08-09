# El build de producción genera un Worker de Cloudflare (worker-entry.js), que
# necesita workerd/wrangler para ejecutarse — no sirve `node dist/...`.
# Para uso local en la iglesia servimos con el dev server de Vite: es lo mismo
# que se usa hoy, arranca solo y no agrega piezas nuevas que puedan fallar
# un domingo en la mañana.
FROM node:22-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 8080
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
