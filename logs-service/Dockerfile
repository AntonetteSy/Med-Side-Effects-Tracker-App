FROM node:22-alpine

WORKDIR /home/node/app

COPY package*.json ./
RUN npm install

COPY . .

USER node

ENV NODE_ENV=production

EXPOSE 5002

CMD ["node", "index.js"]