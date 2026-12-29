FROM node:24-alpine
WORKDIR /app
COPY server.mjs ./
COPY public/ ./public/
ENV PORT=8000 NODE_ENV=production
USER node
EXPOSE 8000
CMD ["node","--max-old-space-size=128","server.mjs"]
