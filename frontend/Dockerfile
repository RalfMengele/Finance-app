FROM node:26.15.1-slim AS source
WORKDIR /srv
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .

FROM source AS test
CMD ["npm", "test"]

FROM source AS build
# Set only for tests.
ARG COVERAGE=
RUN npm run build

FROM nginx:1.31.11-alpine AS app
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /srv/dist /usr/share/nginx/html
COPY start.sh /start.sh
HEALTHCHECK --interval=3s --timeout=3s --retries=20 CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/"]
ENTRYPOINT ["sh", "/start.sh"]
