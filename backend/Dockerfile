FROM node:20-alpine

# Node.js environment variables are evaluated at runtime
ENV MONGODB_URI=your_mongodb_connection_string_here
ENV NODE_ENV=development
ENV PORT=4000
ENV CORS_ORIGIN=http://localhost:3000
ENV ACCESS_TOKEN_SECRET=your_access_token_secret_here
ENV REFRESH_TOKEN_SECRET=your_refresh_token_secret_here
ENV OPENAI_API_KEY=your_openai_api_key_here

WORKDIR /app

# install dependencies
COPY package*.json ./
RUN npm install

# copy source to container
COPY . .

# build backend
RUN npm run build

# export backend port
EXPOSE 4000

# start backend server
CMD ["npm", "run", "start"]
