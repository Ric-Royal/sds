FROM node:24-alpine
WORKDIR /app
# Pinned PDF.js, no install scripts, remote scripts or runtime CDN.
ADD https://registry.npmjs.org/pdfjs-dist/-/pdfjs-dist-6.5.438.tgz /tmp/pdfjs.tgz
RUN node -e "if(require('node:crypto').createHash('sha512').update(require('node:fs').readFileSync('/tmp/pdfjs.tgz')).digest('base64')!=='vg8Pw1x+AFKy4AMDvhuWl5cOYV8d698UoEANoFFhc79hqXDnZQqnOXoxw3HG907WHOg1JYOvLhP756boddFxpA==')process.exit(1)" \
    && mkdir -p ./node_modules/pdfjs-dist \
    && tar xzf /tmp/pdfjs.tgz -C ./node_modules/pdfjs-dist --strip-components=1 package/build/pdf.mjs package/build/pdf.worker.mjs package/LICENSE
COPY server.mjs ./
COPY public/ ./public/
ENV PORT=8000 NODE_ENV=production
USER node
EXPOSE 8000
CMD ["node","--max-old-space-size=128","server.mjs"]
