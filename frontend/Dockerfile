FROM node:20-alpine

# Vite embeds environment variables at build time
# thus these must be set before build starts
ENV VITE_APP_URL=http://localhost:4000/api
ENV VITE_SOCKET_URL=http://localhost:4000
ENV VITE_GOOGLE_MAPS_API_KEY=AIzaSyAltEuTTP6MOB69x3n234qknSAnakrnka0
ENV VITE_GOOGLE_MAPS_MAP_ID=1085473f24433b55

WORKDIR /app

# install dependencies
COPY package*.json ./
RUN npm install

# copy source to container
COPY . .

# build frontend
RUN npm run build

# export frontend port
EXPOSE 3000

# start frontend server
CMD ["npm", "run", "start"]