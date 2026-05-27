FROM node:25-slim

WORKDIR /app

COPY package.json package.json
COPY src src
COPY docs docs
COPY sql sql
COPY README.md README.md
COPY AGENTS.md AGENTS.md

ENV HOST=0.0.0.0
ENV PORT=3000
ENV DATA_FILE=/app/data/dev-db.json

RUN mkdir -p /app/data

EXPOSE 3000

CMD ["npm", "start"]
