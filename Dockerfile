# Image de production (PostgreSQL). Construction : docker build -t veilleuse .
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SITE_URL=https://www.exemple.fr
ARG NEXT_PUBLIC_BRAND_NAME=Veilleuse
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_BRAND_NAME=$NEXT_PUBLIC_BRAND_NAME NEXT_TELEMETRY_DISABLED=1
RUN npm run build:pg

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 UPLOAD_DIR=/data/uploads
RUN addgroup -S app && adduser -S app -G app && mkdir -p /data/uploads && chown -R app:app /data
COPY --from=build --chown=app:app /app ./
USER app
EXPOSE 3000
# Applique les migrations puis démarre le serveur
CMD ["sh", "-c", "npx prisma migrate deploy --schema prisma/postgres/schema.prisma && npx next start -p 3000"]
