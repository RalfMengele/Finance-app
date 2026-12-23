FROM mcr.microsoft.com/playwright:v1.66.1-noble
WORKDIR /srv
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY playwright.config.ts ./
COPY tests tests
CMD ["npx", "playwright", "test"]
