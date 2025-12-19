# Stage 1 — build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --production=false
COPY . .
# ensure React build uses relative asset paths:
ENV PUBLIC_URL=.
RUN npm run build

# Stage 2 — serve with nginx and custom config
FROM nginx:alpine
# remove default html
RUN rm -rf /usr/share/nginx/html/*
# copy built files
COPY --from=builder /app/build /usr/share/nginx/html
# copy custom nginx conf
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
