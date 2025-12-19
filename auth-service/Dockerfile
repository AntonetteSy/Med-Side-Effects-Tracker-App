FROM node:22-alpine

WORKDIR /home/node/app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --production

# Copy app source code
COPY . .

# Use non-root user
USER node

ENV NODE_ENV=production

EXPOSE 5000

CMD ["node", "index.js"]

