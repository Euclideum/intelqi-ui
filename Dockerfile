# The docs site (ui.intelqi.com), built and served as static files.
# Cloud Run: gcloud run deploy intelqi-ui-docs --source . (see deploy/README.md)

FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV CYPRESS_INSTALL_BINARY=0
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --ignore-engines --network-timeout 600000
COPY . .
RUN NODE_OPTIONS=--max-old-space-size=6144 VITEPRESS_BASE=/ VITEPRESS_LAST_UPDATED=false yarn docs:build

FROM nginx:1.27-alpine
# Cloud Run tells the container its port in $PORT (8080 unless set); the
# image's entrypoint fills the template in at start.
ENV PORT=8080
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/docs/.vitepress/dist /usr/share/nginx/html
EXPOSE 8080
