import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import router from "./routes";
import { logger } from "./lib/logger";
import { networkStatusRouter } from "./lib/network-status";
import { splitPath, localizedPath, pageFile, pageFor, routeKind } from "../../next-football/seo/routes.mjs";

const app: Express = express();

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test semplice per verificare Railway, dominio e porta.
app.get("/health", (_req, res) => {
  res.status(200).send("NextFootball API online");
});

// API backend.
app.use("/api", networkStatusRouter);
app.use("/api", router);
app.use("/api", (_req,res) => { res.status(404).json({error:"Not found"}); });

// Cartella del frontend React compilato.
const frontendDirectory = path.resolve(
  currentDirectory,
  "../../next-football/dist/public",
);

// Vite assets and generated sitemap stay publicly accessible. Route-specific HTML is
// kept outside the public directory to avoid duplicate /index.html URLs.
const seoDirectory = path.resolve(frontendDirectory, "../seo");
app.get("/index.html", (_req,res) => { res.redirect(301,"/"); });
app.use(express.static(frontendDirectory, {index:false,redirect:false}));
app.get("/{*splat}", (req,res,next) => {
  const {lang,path:route} = splitPath(req.path);
  const kind = routeKind(route);
  const canonicalPath = localizedPath(lang,route);
  if(kind !== "missing" && req.path !== canonicalPath && !req.path.startsWith("//")) {
    const query = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
    res.redirect(301,canonicalPath+query); return;
  }
  const page=pageFor(lang,route);
  if(kind !== "public" || page?.noindex) res.set("X-Robots-Tag","noindex, follow");
  if(kind === "missing") res.status(404);
  const file=kind === "public" ? pageFile(lang,route) : `${lang}/_${kind}.html`;
  res.sendFile(file,{root:seoDirectory},error=>{
    if(error) next(error);
  });
});

export default app;
