FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --include=dev --no-audit --no-fund

COPY . .

EXPOSE 5175

CMD ["npm", "run", "dev"]