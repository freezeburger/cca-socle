# syntax=docker/dockerfile:1
#
# Image du frontend Next.js, en trois étapes :
#   1. deps    : installe les dépendances (couche réutilisée tant que package-lock.json ne change pas) ;
#   2. build   : `next build` en mode `output: "standalone"` ;
#   3. runtime : ne reçoit que le serveur autonome (server.js + modules réellement utilisés).
# L'image finale ne contient ni le code source, ni les dépendances de développement
# (TypeScript, ESLint…), ni le cache npm.

ARG NODE_IMAGE=node:24-alpine

# ---------------------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# `npm ci` : installation exacte du package-lock.json, reproductible.
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

# ---------------------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Aucun appel au backend pendant le build (voir les fiches produits sans generateStaticParams) :
# l'image se construit sans que l'API soit démarrée, et API_URL n'est lu qu'à l'exécution.
RUN npm run build

# ---------------------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=6030 \
    HOSTNAME=0.0.0.0

# L'image node fournit déjà un utilisateur sans privilèges : « node ».
COPY --from=build --chown=node:node /app/.next/standalone ./
# Le serveur autonome ne copie pas les fichiers statiques : ils sont ajoutés à la main.
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node

EXPOSE 6030

# Sain = le frontend répond ET joint le backend (/api/health renvoie 503 sinon).
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://localhost:6030/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# `node server.js`, et non `next start` : le mode standalone n'embarque pas la CLI Next.js.
CMD ["node", "server.js"]
