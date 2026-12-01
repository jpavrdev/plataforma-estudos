import { env } from "./src/config/env.ts";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/auth.routes.ts";
import userRoutes from "./src/routes/user.routes.ts";
import trailRoutes from "./src/routes/trail.routes.ts";
import practiceExamRoutes from "./src/routes/practiceExam.routes.ts";
import challengeRoutes from "./src/routes/challenge.routes.ts";
import adminRoutes from "./src/routes/admin.routes.ts";
import roadmapRoutes from "./src/routes/roadmap.routes.ts";
import flashcardRoutes from "./src/routes/flashcard.routes.ts";
import interviewRoutes from "./src/routes/interview.routes.ts";
import announcementRoutes from "./src/routes/announcement.routes.ts";
import raffleRoutes from "./src/routes/raffle.routes.ts";
import certificateRoutes from "./src/routes/certificate.routes.ts";
import supportRoutes from "./src/routes/support.routes.ts";
import communityRoutes from "./src/routes/community.routes.ts";
import labRoutes from "./src/routes/lab.routes.ts";
import atsRoutes from "./src/routes/ats.routes.ts";
import healthRoutes from "./src/routes/health.routes.ts";
import sprintRoutes from "./src/routes/sprint.routes.ts";
import { errorMiddleware } from "./src/middlewares/error.ts";
import { locale } from "./src/middlewares/locale.ts";
import { apiLimiter } from "./src/middlewares/rateLimit.ts";
import helmet from "helmet";
import cors from "cors";
import { UPLOADS_DIR } from "./src/config/paths.ts";

export const app = express();

app.set("trust proxy", 1);

// First of all, so every answer below (including body parsing errors) leaves in
// the language of the request.
app.use(locale);
app.use(cookieParser());
// Corpo comprimido recebe 415: o front nunca envia, e a descompressão do
// body-parser podia derrubar o processo com um corpo malformado (GHSA-27r3-jxmh-p828).
const json = (limit?: string) => express.json({ inflate: false, ...(limit ? { limit } : {}) });
// Uploads de imagem trafegam como data URL (base64) em JSON e precisam de um
// limite maior que o padrao. Aplicado so nessas rotas; o json global segue enxuto.
app.use("/me/avatar", json("6mb"));
app.use("/me/cover", json("6mb"));
app.use("/me/fundo", json("14mb"));
app.use("/comunidade/imagem", json("6mb"));
app.use("/curriculo/analises", json("8mb"));
app.use(json());
app.use(helmet({ frameguard: { action: "deny" } }));
// Refletir a origem que chega, junto com credentials, deixaria qualquer site
// chamar a API autenticado como quem estivesse logado.
const ORIGENS =
    env.NODE_ENV === "production"
        ? [env.FRONTEND_URL]
        : [env.FRONTEND_URL, /^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/];

app.use(cors({ origin: ORIGENS, credentials: true, exposedHeaders: ["Content-Disposition"] }));

// Imagens enviadas pelos usuarios. Libera o carregamento cross-origin para o
// front (em dev fica em outra origem que o backend).
app.use(
    "/uploads",
    (_req, res, next) => {
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
        next();
    },
    express.static(UPLOADS_DIR),
);

app.use(authRoutes);
app.use(apiLimiter);
app.use(userRoutes);
app.use(trailRoutes);
app.use(practiceExamRoutes);
app.use(challengeRoutes);
app.use(roadmapRoutes);
app.use(flashcardRoutes);
app.use(interviewRoutes);
app.use(announcementRoutes);
app.use(raffleRoutes);
app.use(certificateRoutes);
app.use(supportRoutes);
app.use(communityRoutes);
app.use(labRoutes);
app.use(atsRoutes);
app.use(adminRoutes);
app.use(healthRoutes);
app.use(sprintRoutes);

app.use(errorMiddleware);
