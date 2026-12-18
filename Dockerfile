FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Public RevenueCat Web Billing key, embedded in the browser bundle. Leave empty to ship the
# web app without purchases (the free version then stays limited to 3 habits).
ARG EXPO_PUBLIC_REVENUECAT_WEB_KEY=""
ENV EXPO_PUBLIC_REVENUECAT_WEB_KEY=${EXPO_PUBLIC_REVENUECAT_WEB_KEY}

RUN npx expo export --platform web

FROM nginx:1.29-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
