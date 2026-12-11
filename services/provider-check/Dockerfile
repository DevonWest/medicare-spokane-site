FROM node:24-bookworm-slim
WORKDIR /app
ENV PLAYWRIGHT_BROWSERS_PATH=/opt/playwright NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && \
    node node_modules/playwright-core/cli.js install --with-deps --only-shell chromium && \
    rm -rf /var/lib/apt/lists/* /root/.npm
COPY server.mjs humana.mjs humana-api-check.mjs kaiser.mjs check.html ./
USER node
CMD ["node","server.mjs"]
